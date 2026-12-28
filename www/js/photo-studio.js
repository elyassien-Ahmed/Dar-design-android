/* ================================================================
   DAR Design Studio — Interactive Photo Design & Before/After Engine
   Live Wall Painting, Kelvin Relighting, Vector Decor Overlays,
   Before/After Split Comparison & High-Res PNG Export
   ================================================================ */

window.DAR_PHOTO_STUDIO = (function () {
  let canvas, ctx;
  let maskCanvas, maskCtx;
  let baseImg = new Image();
  let imgLoaded = false;

  let state = {
    tool: 'compare', // 'compare' | 'paint' | 'erase' | 'move' | 'spot'
    comparePos: 0.52,
    wallColor: '#EFE5D6',
    wallTintStrength: 0.34,
    autoTint: true,
    brushSize: 38,
    kelvinTint: 'rgba(255, 206, 138, 0.16)',
    brightness: 1.0,
    contrast: 1.04,
    spots: [],       // [{x, y, r}] normalized 0..1
    decorItems: [],  // [{id, drawType, name, x, y, scale, priceUSD}]
    selectedDecorId: null
  };

  let dragging = null; // 'compare' | 'paint' | 'decor'
  let dragOffset = { x: 0, y: 0 };
  let onChangeCallback = null;

  function init(canvasEl, onChange) {
    canvas = canvasEl;
    ctx = canvas.getContext('2d');
    canvas.width = 960;
    canvas.height = 720;

    maskCanvas = document.createElement('canvas');
    maskCanvas.width = 960;
    maskCanvas.height = 720;
    maskCtx = maskCanvas.getContext('2d');

    onChangeCallback = onChange || null;
    bindEvents();
  }

  function loadImage(src) {
    return new Promise((resolve) => {
      imgLoaded = false;
      baseImg = new Image();
      baseImg.onload = () => {
        imgLoaded = true;
        render();
        resolve(true);
      };
      baseImg.onerror = () => {
        imgLoaded = false;
        resolve(false);
      };
      baseImg.src = src;
    });
  }

  function setState(patch, shouldRender = true) {
    Object.assign(state, patch);
    if (shouldRender) render();
  }

  function getState() {
    return state;
  }

  function clearPaintMask() {
    if (!maskCtx) return;
    maskCtx.clearRect(0, 0, maskCanvas.width, maskCanvas.height);
    render();
  }

  function addDecor(catalogItem) {
    const item = {
      uid: 'd_' + Date.now() + '_' + Math.floor(Math.random() * 999),
      drawType: catalogItem.drawType,
      name: catalogItem.name,
      x: 0.5 + (Math.random() - 0.5) * 0.16,
      y: catalogItem.drawType === 'pendant' ? 0.24 : catalogItem.drawType === 'plant' ? 0.72 : 0.44,
      scale: 1.0,
      priceUSD: catalogItem.pricePerUnitUSD || (catalogItem.pricePerSqmUSD ? catalogItem.pricePerSqmUSD * 3 : 60)
    };
    state.decorItems.push(item);
    state.selectedDecorId = item.uid;
    state.tool = 'move';
    render();
    emitChange();
    return item;
  }

  function scaleSelectedDecor(delta) {
    const it = state.decorItems.find((d) => d.uid === state.selectedDecorId);
    if (!it) return;
    it.scale = Math.max(0.45, Math.min(2.4, +(it.scale + delta).toFixed(2)));
    render();
    emitChange();
  }

  function removeSelectedDecor() {
    if (!state.selectedDecorId) return false;
    state.decorItems = state.decorItems.filter((d) => d.uid !== state.selectedDecorId);
    state.selectedDecorId = null;
    render();
    emitChange();
    return true;
  }

  function clearSpots() {
    state.spots = [];
    render();
    emitChange();
  }

  function emitChange() {
    if (onChangeCallback) onChangeCallback({ decorItems: state.decorItems, spots: state.spots, selectedDecorId: state.selectedDecorId });
  }

  function getPointer(e) {
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      nx: Math.max(0, Math.min(1, (clientX - rect.left) / rect.width)),
      ny: Math.max(0, Math.min(1, (clientY - rect.top) / rect.height)),
      cx: ((clientX - rect.left) / rect.width) * canvas.width,
      cy: ((clientY - rect.top) / rect.height) * canvas.height
    };
  }

  function hitTestDecor(cx, cy) {
    for (let i = state.decorItems.length - 1; i >= 0; i--) {
      const d = state.decorItems[i];
      const dx = cx - d.x * canvas.width;
      const dy = cy - d.y * canvas.height;
      const radius = 64 * d.scale;
      if (Math.hypot(dx, dy) <= radius) return d;
    }
    return null;
  }

  function paintAt(cx, cy, erase = false) {
    maskCtx.save();
    maskCtx.globalCompositeOperation = erase ? 'destination-out' : 'source-over';
    const r = state.brushSize;
    const g = maskCtx.createRadialGradient(cx, cy, r * 0.25, cx, cy, r);
    g.addColorStop(0, erase ? 'rgba(0,0,0,1)' : 'rgba(255,255,255,0.85)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    maskCtx.fillStyle = g;
    maskCtx.beginPath();
    maskCtx.arc(cx, cy, r, 0, Math.PI * 2);
    maskCtx.fill();
    maskCtx.restore();
  }

  function onDown(e) {
    const p = getPointer(e);

    if (state.tool === 'paint' || state.tool === 'erase') {
      dragging = state.tool;
      paintAt(p.cx, p.cy, state.tool === 'erase');
      render();
      return;
    }

    if (state.tool === 'spot') {
      state.spots.push({ x: p.nx, y: p.ny, r: 0.14 });
      render();
      emitChange();
      return;
    }

    if (state.tool === 'move') {
      const hit = hitTestDecor(p.cx, p.cy);
      if (hit) {
        state.selectedDecorId = hit.uid;
        dragging = 'decor';
        dragOffset.x = p.nx - hit.x;
        dragOffset.y = p.ny - hit.y;
        render();
        emitChange();
        return;
      } else {
        state.selectedDecorId = null;
        render();
        emitChange();
      }
    }

    // Default / compare mode drags the Before/After divider
    dragging = 'compare';
    state.comparePos = p.nx;
    render();
  }

  function onMove(e) {
    if (!dragging) return;
    e.preventDefault();
    const p = getPointer(e);
    if (dragging === 'compare') {
      state.comparePos = p.nx;
      render();
    } else if (dragging === 'paint' || dragging === 'erase') {
      paintAt(p.cx, p.cy, dragging === 'erase');
      render();
    } else if (dragging === 'decor') {
      const it = state.decorItems.find((d) => d.uid === state.selectedDecorId);
      if (it) {
        it.x = Math.max(0.05, Math.min(0.95, p.nx - dragOffset.x));
        it.y = Math.max(0.08, Math.min(0.94, p.ny - dragOffset.y));
        render();
      }
    }
  }

  function onUp() {
    if (dragging === 'decor') emitChange();
    dragging = null;
  }

  function bindEvents() {
    canvas.addEventListener('mousedown', onDown);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    canvas.addEventListener('touchstart', onDown, { passive: true });
    canvas.addEventListener('touchmove', onMove, { passive: false });
    window.addEventListener('touchend', onUp);
  }

  function drawCoverImage(targetCtx, img, w, h) {
    const ir = img.width / img.height;
    const cr = w / h;
    let dw = w, dh = h, dx = 0, dy = 0;
    if (ir > cr) { dw = h * ir; dx = (w - dw) / 2; }
    else { dh = w / ir; dy = (h - dh) / 2; }
    targetCtx.drawImage(img, dx, dy, dw, dh);
  }

  function drawDecorVector(c, item, w, h, isSelected) {
    const x = item.x * w;
    const y = item.y * h;
    const s = item.scale;
    c.save();
    c.translate(x, y);
    c.scale(s, s);

    if (item.drawType === 'wood_slats') {
      c.shadowColor = 'rgba(0,0,0,0.22)';
      c.shadowBlur = 10;
      c.fillStyle = '#533B27';
      c.fillRect(-62, -96, 124, 192);
      c.shadowBlur = 0;
      for (let sx = -58; sx <= 54; sx += 11) {
        const grad = c.createLinearGradient(sx, 0, sx + 7, 0);
        grad.addColorStop(0, '#A57B50');
        grad.addColorStop(1, '#735133');
        c.fillStyle = grad;
        c.fillRect(sx, -96, 7.5, 192);
      }
    } else if (item.drawType === 'marble_panel') {
      c.shadowColor = 'rgba(0,0,0,0.22)';
      c.shadowBlur = 12;
      c.fillStyle = '#F5F3EE';
      c.fillRect(-68, -94, 136, 188);
      c.shadowBlur = 0;
      c.strokeStyle = '#C9A255';
      c.lineWidth = 3;
      c.strokeRect(-68, -94, 136, 188);
      c.strokeStyle = 'rgba(130,122,110,0.34)';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(-64, -40); c.bezierCurveTo(-18, -10, 12, -55, 64, -22);
      c.moveTo(-58, 30); c.bezierCurveTo(-12, 10, 22, 62, 66, 44);
      c.stroke();
      c.strokeStyle = 'rgba(198,155,72,0.42)';
      c.lineWidth = 1.4;
      c.beginPath(); c.moveTo(-40, -90); c.bezierCurveTo(-5, -20, 20, 25, 48, 88); c.stroke();
    } else if (item.drawType === 'art_frame') {
      c.shadowColor = 'rgba(0,0,0,0.26)';
      c.shadowBlur = 14;
      c.fillStyle = '#FAF7F1';
      c.fillRect(-56, -70, 112, 140);
      c.shadowBlur = 0;
      c.strokeStyle = '#B99249';
      c.lineWidth = 5;
      c.strokeRect(-56, -70, 112, 140);
      c.fillStyle = '#D18965';
      c.beginPath(); c.arc(-10, -12, 28, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#586F5B';
      c.beginPath(); c.moveTo(-44, 56); c.quadraticCurveTo(0, -12, 44, 56); c.closePath(); c.fill();
      c.strokeStyle = '#24201C'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(-36, -42); c.quadraticCurveTo(18, -32, 34, 24); c.stroke();
    } else if (item.drawType === 'mirror') {
      const g = c.createRadialGradient(0, 0, 44, 0, 0, 74);
      g.addColorStop(0, 'rgba(255,228,162,0.68)');
      g.addColorStop(1, 'rgba(255,228,162,0)');
      c.fillStyle = g;
      c.beginPath(); c.arc(0, 0, 74, 0, Math.PI * 2); c.fill();
      const mg = c.createLinearGradient(-46, -46, 46, 46);
      mg.addColorStop(0, '#E8EFF2');
      mg.addColorStop(0.5, '#C5D4DB');
      mg.addColorStop(1, '#F2F6F8');
      c.fillStyle = mg;
      c.beginPath(); c.arc(0, 0, 50, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#FFF4D8'; c.lineWidth = 4; c.stroke();
      c.strokeStyle = 'rgba(255,255,255,0.65)'; c.lineWidth = 5;
      c.beginPath(); c.moveTo(-26, -24); c.lineTo(14, -36); c.stroke();
    } else if (item.drawType === 'pendant') {
      c.strokeStyle = '#2A2520'; c.lineWidth = 2.5;
      c.beginPath(); c.moveTo(0, -120); c.lineTo(0, -18); c.stroke();
      const glow = c.createRadialGradient(0, 20, 4, 0, 20, 96);
      glow.addColorStop(0, 'rgba(255,222,148,0.65)');
      glow.addColorStop(1, 'rgba(255,222,148,0)');
      c.fillStyle = glow;
      c.beginPath(); c.arc(0, 20, 96, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#C99C4F';
      c.beginPath(); c.moveTo(-36, 12); c.quadraticCurveTo(0, -24, 36, 12); c.closePath(); c.fill();
      c.fillStyle = '#FFF6D8';
      c.beginPath(); c.ellipse(0, 12, 34, 7, 0, 0, Math.PI * 2); c.fill();
    } else if (item.drawType === 'plant') {
      c.fillStyle = 'rgba(0,0,0,0.18)';
      c.beginPath(); c.ellipse(0, 74, 34, 8, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#B87250';
      c.beginPath(); c.moveTo(-24, 24); c.lineTo(24, 24); c.lineTo(18, 72); c.lineTo(-18, 72); c.closePath(); c.fill();
      c.fillStyle = '#9D5D3F'; c.fillRect(-26, 20, 52, 8);
      c.strokeStyle = '#4B3A2C'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(0, 20); c.lineTo(-4, -36); c.stroke();
      const leaves = [
        [-22, -16, -0.7, '#4F7252'], [22, -12, 0.7, '#5B805E'],
        [-28, -42, -0.4, '#608663'], [26, -38, 0.5, '#4A6B4D'],
        [0, -64, 0.05, '#6A916D'], [-14, 0, -0.9, '#3F5D42'], [16, 4, 0.85, '#4B6E4E']
      ];
      leaves.forEach(([lx, ly, rot, col]) => {
        c.save(); c.translate(lx, ly); c.rotate(rot);
        c.fillStyle = col;
        c.beginPath(); c.ellipse(0, 0, 22, 13, 0, 0, Math.PI * 2); c.fill();
        c.restore();
      });
    } else if (item.drawType === 'curtain') {
      const grad = c.createLinearGradient(-44, 0, 44, 0);
      grad.addColorStop(0, '#DFD7CB'); grad.addColorStop(0.25, '#F5F0E8');
      grad.addColorStop(0.5, '#D4CBBF'); grad.addColorStop(0.75, '#F5F0E8'); grad.addColorStop(1, '#CFC5B8');
      c.fillStyle = grad;
      c.fillRect(-44, -120, 88, 240);
      c.strokeStyle = '#B89249'; c.lineWidth = 4;
      c.beginPath(); c.moveTo(-54, -120); c.lineTo(54, -120); c.stroke();
    } else if (item.drawType === 'sconce') {
      const g1 = c.createRadialGradient(0, -48, 2, 0, -48, 56);
      g1.addColorStop(0, 'rgba(255,222,150,0.7)'); g1.addColorStop(1, 'rgba(255,222,150,0)');
      c.fillStyle = g1; c.beginPath(); c.arc(0, -48, 56, 0, Math.PI * 2); c.fill();
      const g2 = c.createRadialGradient(0, 48, 2, 0, 48, 56);
      g2.addColorStop(0, 'rgba(255,222,150,0.7)'); g2.addColorStop(1, 'rgba(255,222,150,0)');
      c.fillStyle = g2; c.beginPath(); c.arc(0, 48, 56, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#C99C4F';
      c.beginPath(); c.roundRect(-10, -28, 20, 56, 6); c.fill();
    } else if (item.drawType === 'shelf') {
      c.shadowColor = 'rgba(0,0,0,0.22)'; c.shadowBlur = 8;
      c.fillStyle = '#7C5A3B'; c.fillRect(-72, 10, 144, 12);
      c.shadowBlur = 0;
      c.fillStyle = '#EAE4DA'; c.beginPath(); c.roundRect(-48, -22, 22, 32, 6); c.fill();
      c.fillStyle = '#586F5B'; c.beginPath(); c.arc(16, -6, 16, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#B87B5A'; c.fillRect(38, -26, 18, 36);
    }

    if (isSelected) {
      c.strokeStyle = '#F0D298';
      c.lineWidth = 2.5 / s;
      c.setLineDash([6 / s, 4 / s]);
      c.strokeRect(-72, -98, 144, 196);
      c.setLineDash([]);
    }
    c.restore();
  }

  function renderDesignedLayer(w, h) {
    // 1. Base photo with lighting exposure & contrast
    ctx.save();
    ctx.filter = `brightness(${state.brightness}) contrast(${state.contrast})`;
    if (imgLoaded) drawCoverImage(ctx, baseImg, w, h);
    else { ctx.fillStyle = '#25201B'; ctx.fillRect(0, 0, w, h); }
    ctx.restore();

    // 2. Auto back-wall gentle architectural tint (gives immediate visual transformation)
    if (state.autoTint) {
      ctx.save();
      ctx.globalCompositeOperation = 'multiply';
      ctx.globalAlpha = state.wallTintStrength;
      ctx.fillStyle = state.wallColor;
      ctx.fillRect(0, 0, w, h * 0.69);
      ctx.restore();
    }

    // 3. Manual wall-paint brush mask tinted with chosen color
    const temp = document.createElement('canvas');
    temp.width = w; temp.height = h;
    const tctx = temp.getContext('2d');
    tctx.drawImage(maskCanvas, 0, 0);
    tctx.globalCompositeOperation = 'source-in';
    tctx.fillStyle = state.wallColor;
    tctx.fillRect(0, 0, w, h);
    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    ctx.globalAlpha = 0.85;
    ctx.drawImage(temp, 0, 0);
    ctx.restore();

    // 4. Kelvin Lighting Temperature Overlay
    ctx.save();
    ctx.fillStyle = state.kelvinTint;
    ctx.globalCompositeOperation = 'soft-light';
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 0.35;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();

    // 5. Interactive Spotlight Glows
    state.spots.forEach((sp) => {
      const sx = sp.x * w, sy = sp.y * h, sr = sp.r * w;
      const glow = ctx.createRadialGradient(sx, sy, 4, sx, sy, sr);
      glow.addColorStop(0, 'rgba(255, 240, 198, 0.78)');
      glow.addColorStop(0.35, 'rgba(255, 214, 140, 0.30)');
      glow.addColorStop(1, 'rgba(255, 214, 140, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFF9E8';
      ctx.beginPath();
      ctx.ellipse(sx, sy, 9, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    });

    // 6. Vector Architectural Decor Overlays
    state.decorItems.forEach((item) => {
      drawDecorVector(ctx, item, w, h, item.uid === state.selectedDecorId);
    });
  }

  function render() {
    if (!ctx) return;
    const w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Draw AFTER (Designed) full frame first
    renderDesignedLayer(w, h);

    // Clip and draw BEFORE (Original) on the left/right side based on comparePos
    const showCompare = state.tool === 'compare';
    const handle = document.getElementById('compareHandle');
    const labels = document.getElementById('compareLabels');

    if (showCompare) {
      const splitX = state.comparePos * w;
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, splitX, h);
      ctx.clip();
      if (imgLoaded) drawCoverImage(ctx, baseImg, w, h);
      else { ctx.fillStyle = '#25201B'; ctx.fillRect(0, 0, w, h); }
      ctx.restore();

      if (handle) { handle.style.display = 'block'; handle.style.left = (state.comparePos * 100) + '%'; }
      if (labels) labels.style.display = 'flex';
    } else {
      if (handle) handle.style.display = 'none';
      if (labels) labels.style.display = 'none';
    }
  }

  function exportSnapshot(includeCompare = false) {
    const prevTool = state.tool;
    const prevSel = state.selectedDecorId;
    state.selectedDecorId = null;
    if (!includeCompare) state.tool = 'move';
    render();
    const url = canvas.toDataURL('image/png');
    state.tool = prevTool;
    state.selectedDecorId = prevSel;
    render();
    return url;
  }

  return {
    init, loadImage, setState, getState, clearPaintMask,
    addDecor, scaleSelectedDecor, removeSelectedDecor, clearSpots,
    render, exportSnapshot
  };
})();
