/* ================================================================
   DAR Design Studio — Interactive 2D Scaled Floor Planner
   Exact cm scale, drag/rotate furniture, Kitchen Work Triangle,
   Bathroom Wet/Dry Zoning, Spotlight Grid & Clearance Warnings
   ================================================================ */

window.DAR_PLANNER = (function () {
  let canvas, ctx;
  let room = null;
  let selectedUid = null;
  let draggingUid = null;
  let dragOffset = { x: 0, y: 0 };
  let showSpotGrid = true;
  let showTriangle = true;
  let showFloorplanImg = true;
  let floorplanImageObj = null;
  let onUpdate = null;

  function init(canvasEl, callback) {
    canvas = canvasEl;
    ctx = canvas.getContext('2d');
    canvas.width = 960;
    canvas.height = 720;
    onUpdate = callback || null;
    bindEvents();
  }

  function setRoom(r) {
    room = r;
    if (room && room.floorplanImg) {
      floorplanImageObj = new Image();
      floorplanImageObj.onload = () => render();
      floorplanImageObj.src = room.floorplanImg;
    } else {
      floorplanImageObj = null;
    }
    selectedUid = null;
    render();
  }

  function setOverlays(opts) {
    if (typeof opts.showSpotGrid === 'boolean') showSpotGrid = opts.showSpotGrid;
    if (typeof opts.showTriangle === 'boolean') showTriangle = opts.showTriangle;
    if (typeof opts.showFloorplanImg === 'boolean') showFloorplanImg = opts.showFloorplanImg;
    render();
  }

  function getScaleTransform() {
    const L = Math.max(1.5, parseFloat(room.length) || 4.5) * 100; // cm
    const W = Math.max(1.5, parseFloat(room.width) || 3.8) * 100;  // cm
    const pad = 74;
    const availW = canvas.width - pad * 2;
    const availH = canvas.height - pad * 2;
    const scale = Math.min(availW / L, availH / W);
    const rw = L * scale;
    const rh = W * scale;
    const ox = (canvas.width - rw) / 2;
    const oy = (canvas.height - rh) / 2;
    return { L, W, scale, ox, oy, rw, rh };
  }

  function addItem(template) {
    if (!room) return;
    const L = (parseFloat(room.length) || 4.5) * 100;
    const W = (parseFloat(room.width) || 3.8) * 100;
    room.planItems = room.planItems || [];
    const item = {
      uid: 'p_' + Date.now() + '_' + Math.floor(Math.random() * 999),
      id: template.id,
      name: template.name,
      w: template.w,
      h: template.h,
      x: Math.round(L / 2),
      y: Math.round(W / 2),
      rot: 0,
      color: template.color,
      icon: template.icon,
      isFloor: !!template.isFloor,
      role: template.role || null,
      priceUSD: template.priceUSD || 0
    };
    room.planItems.push(item);
    selectedUid = item.uid;
    render();
    emit();
  }

  function rotateSelected() {
    if (!room || !selectedUid) return;
    const it = (room.planItems || []).find((i) => i.uid === selectedUid);
    if (!it) return;
    it.rot = ((it.rot || 0) + 90) % 360;
    render();
    emit();
  }

  function deleteSelected() {
    if (!room || !selectedUid) return;
    room.planItems = (room.planItems || []).filter((i) => i.uid !== selectedUid);
    selectedUid = null;
    render();
    emit();
  }

  function applyAutoLayout(presetName) {
    if (!room) return;
    const L = (parseFloat(room.length) || 4.5) * 100;
    const W = (parseFloat(room.width) || 3.8) * 100;
    const items = [];
    const mk = (id, name, w, h, x, y, color, rot = 0, extra = {}) => ({
      uid: 'auto_' + id + '_' + Math.random().toString(36).slice(2, 6),
      id, name, w, h, x: Math.round(x), y: Math.round(y), rot, color, ...extra
    });

    if (room.type === 'kitchen') {
      if (presetName === 'island') {
        items.push(mk('k_fridge', 'ثلاجة', 85, 72, 52, 42, '#B8BEC2', 0, { role: 'fridge', priceUSD: 680 }));
        items.push(mk('k_sink', 'حوض', 85, 60, L * 0.5, 34, '#6FA3BD', 0, { role: 'sink', priceUSD: 240 }));
        items.push(mk('k_stove', 'بوتاجاز', 90, 62, L - 58, 34, '#3F3C3A', 0, { role: 'stove', priceUSD: 490 }));
        items.push(mk('k_island', 'جزيرة مطبخ', Math.min(180, L * 0.48), 80, L * 0.5, W * 0.62, '#7D6B58', 0, { priceUSD: 620 }));
      } else if (presetName === 'u') {
        items.push(mk('k_fridge', 'ثلاجة', 85, 72, 45, W * 0.55, '#B8BEC2', 90, { role: 'fridge', priceUSD: 680 }));
        items.push(mk('k_sink', 'حوض', 85, 60, L * 0.5, 34, '#6FA3BD', 0, { role: 'sink', priceUSD: 240 }));
        items.push(mk('k_stove', 'بوتاجاز', 90, 62, L - 36, W * 0.52, '#3F3C3A', 90, { role: 'stove', priceUSD: 490 }));
        items.push(mk('k_counter', 'تخزين', 120, 60, L - 36, 98, '#9E8568', 90, { priceUSD: 340 }));
      } else {
        // L-shape
        items.push(mk('k_fridge', 'ثلاجة', 85, 72, 50, 40, '#B8BEC2', 0, { role: 'fridge', priceUSD: 680 }));
        items.push(mk('k_sink', 'حوض', 85, 60, L * 0.56, 34, '#6FA3BD', 0, { role: 'sink', priceUSD: 240 }));
        items.push(mk('k_stove', 'بوتاجاز', 90, 62, L - 35, W * 0.55, '#3F3C3A', 90, { role: 'stove', priceUSD: 490 }));
        items.push(mk('k_counter', 'تخزين', 120, 60, L - 35, 95, '#9E8568', 90, { priceUSD: 340 }));
      }
      room.kitchenLayout = presetName === 'u' ? 'u' : presetName === 'island' ? 'l' : 'l';
    } else if (room.type === 'bathroom') {
      if (presetName === 'tub') {
        items.push(mk('b_tub', 'بانيو مستقل', Math.min(165, L * 0.68), 76, L - 90, 44, '#D7E5EA', 0, { priceUSD: 590 }));
      } else {
        items.push(mk('b_shower', 'كابينة شاور', 100, 90, L - 55, 50, '#83B4CA', 0, { priceUSD: 460 }));
      }
      items.push(mk('b_vanity', 'وحدة حوض', 95, 50, 56, 32, '#8F7A65', 0, { priceUSD: 310 }));
      items.push(mk('b_wc', 'مرحاض معلق', 42, 58, 52, W - 40, '#E8EBEF', 0, { priceUSD: 290 }));
    } else if (room.type === 'bedroom') {
      items.push(mk('bed_king', 'سرير كينج', 190, 210, L * 0.5, 118, '#9D8C7A', 0, { priceUSD: 580 }));
      items.push(mk('nightstand', 'كومود', 52, 44, L * 0.5 - 128, 36, '#6E5A47', 0, { priceUSD: 75 }));
      items.push(mk('nightstand', 'كومود', 52, 44, L * 0.5 + 128, 36, '#6E5A47', 0, { priceUSD: 75 }));
      items.push(mk('wardrobe', 'دولاب ملابس', Math.min(220, L * 0.62), 60, L * 0.5, W - 36, '#5B4C3E', 0, { priceUSD: 640 }));
    } else {
      // Living / Dining
      items.push(mk('rug', 'سجادة', Math.min(280, L * 0.58), Math.min(190, W * 0.5), L * 0.5, W * 0.52, '#C9BEA9', 0, { isFloor: true, priceUSD: 165 }));
      items.push(mk('tv_unit', 'مكتبة TV', Math.min(210, L * 0.48), 42, L * 0.5, 28, '#4B3C30', 0, { priceUSD: 280 }));
      items.push(mk('sofa_3', 'كنبة 3 مقاعد', Math.min(230, L * 0.52), 92, L * 0.5, W - 76, '#8C7B6B', 0, { priceUSD: 520 }));
      items.push(mk('coffee_tbl', 'ترابيزة قهوة', 120, 62, L * 0.5, W * 0.56, '#5A4738', 0, { priceUSD: 145 }));
      if (L >= 420) items.push(mk('armchair', 'فوتيه', 80, 80, 68, W * 0.56, '#A68868', 0, { priceUSD: 190 }));
    }

    room.planItems = items;
    selectedUid = null;
    render();
    emit();
  }

  function itemDims(it) {
    const rotated = (it.rot || 0) % 180 !== 0;
    return { dw: rotated ? it.h : it.w, dh: rotated ? it.w : it.h };
  }

  function checkDiagnostics() {
    const warnings = [];
    if (!room) return warnings;
    const L = (parseFloat(room.length) || 4.5) * 100;
    const W = (parseFloat(room.width) || 3.8) * 100;
    const solids = (room.planItems || []).filter((i) => !i.isFloor);

    solids.forEach((it) => {
      const { dw, dh } = itemDims(it);
      if (it.x - dw / 2 < -2 || it.x + dw / 2 > L + 2 || it.y - dh / 2 < -2 || it.y + dh / 2 > W + 2) {
        warnings.push(`القطعة "${it.name}" خارج حدود الغرفة — يرجى سحبها للداخل أو تدويرها.`);
      }
    });

    for (let i = 0; i < solids.length; i++) {
      for (let j = i + 1; j < solids.length; j++) {
        const a = solids[i], b = solids[j];
        const da = itemDims(a), db = itemDims(b);
        const overlapX = Math.abs(a.x - b.x) < (da.dw + db.dw) / 2 - 6;
        const overlapY = Math.abs(a.y - b.y) < (da.dh + db.dh) / 2 - 6;
        if (overlapX && overlapY) {
          warnings.push(`تداخل محتمل بين "${a.name}" و"${b.name}" — اترك ممر حركة مريح (60–80 سم).`);
        }
      }
    }

    if (room.type === 'kitchen') {
      const tri = DAR_CALC.kitchenTriangle(room.planItems || []);
      if (tri) warnings.push({ type: tri.status === 'optimal' ? 'ok' : 'warn', text: tri.msg });
    }
    return warnings;
  }

  function getPointerCm(e) {
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    const cx = ((clientX - rect.left) / rect.width) * canvas.width;
    const cy = ((clientY - rect.top) / rect.height) * canvas.height;
    const { ox, oy, scale } = getScaleTransform();
    return { xCm: (cx - ox) / scale, yCm: (cy - oy) / scale };
  }

  function onDown(e) {
    if (!room) return;
    const pt = getPointerCm(e);
    const list = room.planItems || [];
    for (let i = list.length - 1; i >= 0; i--) {
      const it = list[i];
      const { dw, dh } = itemDims(it);
      if (Math.abs(pt.xCm - it.x) <= dw / 2 + 8 && Math.abs(pt.yCm - it.y) <= dh / 2 + 8) {
        selectedUid = it.uid;
        draggingUid = it.uid;
        dragOffset.x = pt.xCm - it.x;
        dragOffset.y = pt.yCm - it.y;
        render();
        emit();
        return;
      }
    }
    selectedUid = null;
    render();
    emit();
  }

  function onMove(e) {
    if (!draggingUid || !room) return;
    e.preventDefault();
    const pt = getPointerCm(e);
    const it = (room.planItems || []).find((i) => i.uid === draggingUid);
    if (!it) return;
    // Snap to 5cm architectural grid
    it.x = Math.round((pt.xCm - dragOffset.x) / 5) * 5;
    it.y = Math.round((pt.yCm - dragOffset.y) / 5) * 5;
    render();
  }

  function onUp() {
    if (draggingUid) emit();
    draggingUid = null;
  }

  function bindEvents() {
    canvas.addEventListener('mousedown', onDown);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    canvas.addEventListener('touchstart', onDown, { passive: true });
    canvas.addEventListener('touchmove', onMove, { passive: false });
    window.addEventListener('touchend', onUp);
  }

  function emit() {
    if (onUpdate) onUpdate({ selectedUid, warnings: checkDiagnostics(), count: (room?.planItems || []).length });
  }

  function render() {
    if (!ctx || !room) return;
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Subtle drafting background
    ctx.fillStyle = isDark ? '#171411' : '#FAF7F2';
    ctx.fillRect(0, 0, w, h);

    const { L, W, scale, ox, oy, rw, rh } = getScaleTransform();

    // Room fill
    ctx.fillStyle = isDark ? '#221E1A' : '#FFFFFF';
    ctx.fillRect(ox, oy, rw, rh);

    // Optional uploaded floor plan underlay
    if (showFloorplanImg && floorplanImageObj && floorplanImageObj.complete) {
      ctx.save();
      ctx.globalAlpha = 0.28;
      ctx.drawImage(floorplanImageObj, ox, oy, rw, rh);
      ctx.restore();
    }

    // 50cm architectural grid
    ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(28,24,20,0.07)';
    ctx.lineWidth = 1;
    for (let x = 50; x < L; x += 50) {
      const px = ox + x * scale;
      ctx.beginPath(); ctx.moveTo(px, oy); ctx.lineTo(px, oy + rh); ctx.stroke();
    }
    for (let y = 50; y < W; y += 50) {
      const py = oy + y * scale;
      ctx.beginPath(); ctx.moveTo(ox, py); ctx.lineTo(ox + rw, py); ctx.stroke();
    }

    // Wet zone shading for bathroom
    if (room.type === 'bathroom') {
      ctx.fillStyle = 'rgba(106, 167, 202, 0.14)';
      ctx.fillRect(ox + rw * 0.60, oy, rw * 0.40, rh * 0.48);
      ctx.fillStyle = '#3A6B88';
      ctx.font = 'bold 13px Cairo, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('منطقة رطبة (Wet Zone)', ox + rw * 0.80, oy + 22);
    }

    // Walls
    ctx.strokeStyle = isDark ? '#E8DFD2' : '#241F1A';
    ctx.lineWidth = 9;
    ctx.strokeRect(ox, oy, rw, rh);

    // Window indicator (top wall)
    const winW = Math.min(rw * 0.34, 150);
    ctx.fillStyle = '#7FB6D4';
    ctx.fillRect(ox + rw * 0.5 - winW / 2, oy - 5, winW, 10);

    // Door arc (bottom wall left)
    const doorW = 85 * scale;
    ctx.strokeStyle = '#B88A44';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(ox + 28, oy + rh);
    ctx.arc(ox + 28, oy + rh, doorW, -Math.PI / 2, 0);
    ctx.stroke();

    // Spotlight grid overlay
    if (showSpotGrid) {
      const m = DAR_CALC.roomMetrics(room);
      const cols = Math.max(2, Math.round(Math.sqrt(m.spotlightCount * (L / W))));
      const rows = Math.max(1, Math.ceil(m.spotlightCount / cols));
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const sx = ox + ((c + 0.5) / cols) * rw;
          const sy = oy + ((r + 0.5) / rows) * rh;
          const g = ctx.createRadialGradient(sx, sy, 2, sx, sy, 36);
          g.addColorStop(0, 'rgba(255, 206, 98, 0.36)');
          g.addColorStop(1, 'rgba(255, 206, 98, 0)');
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.arc(sx, sy, 36, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#D6A85E';
          ctx.beginPath(); ctx.arc(sx, sy, 5, 0, Math.PI * 2); ctx.fill();
        }
      }
    }

    // Draw floor items (rugs) first, then solid furniture
    const items = room.planItems || [];
    const sorted = [...items.filter((i) => i.isFloor), ...items.filter((i) => !i.isFloor)];
    sorted.forEach((it) => {
      const cx = ox + it.x * scale;
      const cy = oy + it.y * scale;
      const pw = it.w * scale;
      const ph = it.h * scale;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(((it.rot || 0) * Math.PI) / 180);

      if (!it.isFloor) {
        ctx.shadowColor = 'rgba(0,0,0,0.18)';
        ctx.shadowBlur = 8;
        ctx.shadowOffsetY = 3;
      }

      ctx.fillStyle = it.color || '#8C7B6B';
      ctx.globalAlpha = it.isFloor ? 0.55 : 0.94;
      ctx.beginPath();
      ctx.roundRect(-pw / 2, -ph / 2, pw, ph, it.isFloor ? 4 : 9);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1;

      ctx.strokeStyle = it.uid === selectedUid ? '#E5A93C' : 'rgba(255,255,255,0.45)';
      ctx.lineWidth = it.uid === selectedUid ? 4 : 1.8;
      ctx.stroke();

      // Label & dimension
      ctx.fillStyle = ['#E8EBEF', '#D7E5EA', '#C9BEA9', '#B8BEC2'].includes(it.color) ? '#1F1B18' : '#FFFFFF';
      ctx.font = 'bold 13px Cairo, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(it.name, 0, -6);
      ctx.font = '11px Cairo, sans-serif';
      ctx.globalAlpha = 0.85;
      ctx.fillText(`${it.w}×${it.h}`, 0, 12);
      ctx.restore();
    });

    // Kitchen work triangle overlay
    if (showTriangle && room.type === 'kitchen') {
      const tri = DAR_CALC.kitchenTriangle(items);
      if (tri) {
        const pts = [
          { x: ox + tri.sink.x * scale, y: oy + tri.sink.y * scale },
          { x: ox + tri.stove.x * scale, y: oy + tri.stove.y * scale },
          { x: ox + tri.fridge.x * scale, y: oy + tri.fridge.y * scale }
        ];
        const col = tri.status === 'optimal' ? '#4C9A63' : '#C95D3F';
        ctx.save();
        ctx.strokeStyle = col;
        ctx.lineWidth = 3;
        ctx.setLineDash([8, 6]);
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        ctx.lineTo(pts[1].x, pts[1].y);
        ctx.lineTo(pts[2].x, pts[2].y);
        ctx.closePath();
        ctx.stroke();
        ctx.setLineDash([]);
        [[0, 1, tri.d1], [1, 2, tri.d2], [2, 0, tri.d3]].forEach(([a, b, d]) => {
          const mx = (pts[a].x + pts[b].x) / 2;
          const my = (pts[a].y + pts[b].y) / 2;
          ctx.fillStyle = col;
          ctx.beginPath(); ctx.roundRect(mx - 24, my - 11, 48, 22, 8); ctx.fill();
          ctx.fillStyle = '#fff';
          ctx.font = 'bold 11px sans-serif';
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(`${d}m`, mx, my);
        });
        ctx.restore();
      }
    }

    // Exterior dimension labels
    ctx.fillStyle = isDark ? '#D6A85E' : '#8C6429';
    ctx.font = 'bold 16px Cairo, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`الطول: ${(L / 100).toFixed(2)} م`, ox + rw / 2, oy - 24);
    ctx.save();
    ctx.translate(ox - 28, oy + rh / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText(`العرض: ${(W / 100).toFixed(2)} م`, 0, 0);
    ctx.restore();

    // Scale footer note
    ctx.fillStyle = isDark ? 'rgba(245,239,230,0.6)' : 'rgba(28,24,20,0.55)';
    ctx.font = '12px Cairo, sans-serif';
    ctx.fillText(`المساحة: ${((L * W) / 10000).toFixed(2)} م²  •  المربع = 50 × 50 سم  •  اسحب أي قطعة للتعديل`, w / 2, h - 22);
  }

  function exportPNG() {
    render();
    return canvas.toDataURL('image/png');
  }

  return {
    init, setRoom, setOverlays, addItem, rotateSelected,
    deleteSelected, applyAutoLayout, checkDiagnostics, render, exportPNG
  };
})();
