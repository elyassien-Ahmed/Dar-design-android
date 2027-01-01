/* ================================================================
   DAR Design Studio — Interactive Pure-Canvas 3D Room Engine
   Works 100% Offline & Online at 60fps on Android WebView!
   True 3D perspective, 360° orbit, tilt, zoom, cutaway walls,
   extruded furniture from 2D planner, kitchen/bath 3D fixtures,
   gypsum ceiling spotlights, Kelvin lighting & night/day modes.
   ================================================================ */

window.DAR_3D = (function () {
  let canvas, ctx;
  let room = null;
  let animId = null;

  const cam = {
    yaw: -0.68,       // horizontal orbit angle (rad)
    pitch: 0.48,      // vertical tilt angle (rad)
    dist: 1.55,       // relative zoom distance
    targetYaw: -0.68,
    targetPitch: 0.48,
    targetDist: 1.55,
    autoRotate: false,
    nightMode: false,
    cutaway: true,
    showCeilingSpots: true,
    preset: 'iso'     // 'iso' | 'eye' | 'top' | 'ceil'
  };

  let dragging = false;
  let lastPtr = { x: 0, y: 0 };
  let lastPinchDist = null;

  function init(canvasEl) {
    canvas = canvasEl;
    ctx = canvas.getContext('2d');
    canvas.width = 960;
    canvas.height = 720;
    bindEvents();
  }

  function setRoom(r) {
    room = r;
    render();
  }

  function setPreset(name) {
    cam.preset = name;
    cam.autoRotate = false;
    if (name === 'iso') {
      cam.targetYaw = -0.68; cam.targetPitch = 0.48; cam.targetDist = 1.55; cam.cutaway = true;
    } else if (name === 'eye') {
      cam.targetYaw = 0.0; cam.targetPitch = 0.06; cam.targetDist = 0.92; cam.cutaway = true;
    } else if (name === 'top') {
      cam.targetYaw = 0.0; cam.targetPitch = 1.24; cam.targetDist = 1.62; cam.cutaway = true;
    } else if (name === 'ceil') {
      cam.targetYaw = 0.55; cam.targetPitch = -0.18; cam.targetDist = 1.38; cam.cutaway = true;
    }
    kickAnim();
  }

  function toggleAutoRotate() {
    cam.autoRotate = !cam.autoRotate;
    if (cam.autoRotate) kickAnim();
    return cam.autoRotate;
  }

  function toggleNight() {
    cam.nightMode = !cam.nightMode;
    render();
    return cam.nightMode;
  }

  function toggleCutaway() {
    cam.cutaway = !cam.cutaway;
    render();
    return cam.cutaway;
  }

  function zoom(delta) {
    cam.targetDist = Math.max(0.75, Math.min(2.6, cam.targetDist + delta));
    kickAnim();
  }

  function exportPNG() {
    render();
    return canvas.toDataURL('image/png');
  }

  // ---------------- Pointer & Touch Orbit ----------------
  function bindEvents() {
    canvas.addEventListener('mousedown', (e) => {
      dragging = true;
      cam.autoRotate = false;
      lastPtr = { x: e.clientX, y: e.clientY };
    });
    window.addEventListener('mousemove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastPtr.x;
      const dy = e.clientY - lastPtr.y;
      lastPtr = { x: e.clientX, y: e.clientY };
      cam.targetYaw += dx * 0.009;
      cam.targetPitch = Math.max(-0.26, Math.min(1.38, cam.targetPitch + dy * 0.008));
      kickAnim();
    });
    window.addEventListener('mouseup', () => { dragging = false; });

    canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      zoom(e.deltaY > 0 ? 0.14 : -0.14);
    }, { passive: false });

    canvas.addEventListener('touchstart', (e) => {
      cam.autoRotate = false;
      if (e.touches.length === 1) {
        dragging = true;
        lastPtr = { x: e.touches[0].clientX, y: e.touches[0].clientY };
        lastPinchDist = null;
      } else if (e.touches.length === 2) {
        dragging = false;
        lastPinchDist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
      }
    }, { passive: true });

    canvas.addEventListener('touchmove', (e) => {
      if (e.touches.length === 1 && dragging) {
        e.preventDefault();
        const dx = e.touches[0].clientX - lastPtr.x;
        const dy = e.touches[0].clientY - lastPtr.y;
        lastPtr = { x: e.touches[0].clientX, y: e.touches[0].clientY };
        cam.targetYaw += dx * 0.011;
        cam.targetPitch = Math.max(-0.26, Math.min(1.38, cam.targetPitch + dy * 0.009));
        kickAnim();
      } else if (e.touches.length === 2 && lastPinchDist !== null) {
        e.preventDefault();
        const d = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        cam.targetDist = Math.max(0.75, Math.min(2.6, cam.targetDist - (d - lastPinchDist) * 0.004));
        lastPinchDist = d;
        kickAnim();
      }
    }, { passive: false });

    window.addEventListener('touchend', () => { dragging = false; lastPinchDist = null; });
  }

  function kickAnim() {
    if (animId) return;
    const step = () => {
      if (cam.autoRotate) cam.targetYaw += 0.007;
      const dyaw = cam.targetYaw - cam.yaw;
      const dpitch = cam.targetPitch - cam.pitch;
      const ddist = cam.targetDist - cam.dist;
      cam.yaw += dyaw * 0.18;
      cam.pitch += dpitch * 0.18;
      cam.dist += ddist * 0.18;
      render();
      if (cam.autoRotate || Math.abs(dyaw) > 0.001 || Math.abs(dpitch) > 0.001 || Math.abs(ddist) > 0.001) {
        animId = requestAnimationFrame(step);
      } else {
        animId = null;
      }
    };
    animId = requestAnimationFrame(step);
  }

  // ---------------- Color Shading Helpers ----------------
  function hexToRgb(hex) {
    const clean = (hex || '#EFE5D6').replace('#', '');
    const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
    const num = parseInt(full, 16);
    if (isNaN(num)) return [220, 210, 195];
    return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
  }

  function shade(hex, factor) {
    const [r, g, b] = hexToRgb(hex);
    const night = cam.nightMode ? 0.68 : 1.0;
    const f = factor * night;
    return `rgb(${Math.min(255, Math.max(0, Math.round(r * f)))},${Math.min(255, Math.max(0, Math.round(g * f)))},${Math.min(255, Math.max(0, Math.round(b * f)))})`;
  }

  // ---------------- 3D Projection Math ----------------
  function makeProjector(L, W, H) {
    const maxDim = Math.max(L, W, H);
    const cosY = Math.cos(cam.yaw), sinY = Math.sin(cam.yaw);
    const cosP = Math.cos(cam.pitch), sinP = Math.sin(cam.pitch);
    const camZ = maxDim * cam.dist * 1.45;
    const fov = Math.min(canvas.width, canvas.height) * 0.92;
    const cx = canvas.width / 2;
    const cy = canvas.height / 2 + 26;

    return function project(wx, wy, wz) {
      // Center room around (0, H*0.42, 0)
      const x = wx - L / 2;
      const y = wy - H * 0.42;
      const z = wz - W / 2;

      // Rotate around Y (yaw)
      const rx = x * cosY - z * sinY;
      const rz = x * sinY + z * cosY;

      // Rotate around X (pitch)
      const ry = y * cosP - rz * sinP;
      const rz2 = y * sinP + rz * cosP + camZ;

      const s = fov / Math.max(0.35, rz2);
      return { x: cx + rx * s, y: cy - ry * s, z: rz2, s };
    };
  }

  function drawQuad(proj, pts3, fill, stroke, lw = 1, alpha = 1) {
    const p = pts3.map((pt) => proj(pt[0], pt[1], pt[2]));
    const depth = (p[0].z + p[1].z + p[2].z + p[3].z) / 4;
    return {
      depth,
      draw() {
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.moveTo(p[0].x, p[0].y);
        for (let i = 1; i < p.length; i++) ctx.lineTo(p[i].x, p[i].y);
        ctx.closePath();
        if (fill) { ctx.fillStyle = fill; ctx.fill(); }
        if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
        ctx.restore();
      }
    };
  }

  function pushBox(faces, proj, x0, x1, y0, y1, z0, z1, baseHex, label = '', alpha = 1, edgeCol = 'rgba(0,0,0,0.18)') {
    // Bottom shadow softly on floor when sitting on ground
    if (y0 <= 0.05 && alpha >= 0.8) {
      faces.push(drawQuad(proj, [
        [x0 - 0.06, 0.008, z0 - 0.06], [x1 + 0.06, 0.008, z0 - 0.06],
        [x1 + 0.06, 0.008, z1 + 0.06], [x0 - 0.06, 0.008, z1 + 0.06]
      ], 'rgba(0,0,0,0.14)', null, 0, 1));
    }

    // 6 faces with directional studio lighting
    faces.push(drawQuad(proj, [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], shade(baseHex, 1.08), edgeCol, 1, alpha)); // top
    faces.push(drawQuad(proj, [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], shade(baseHex, 0.90), edgeCol, 1, alpha)); // back
    faces.push(drawQuad(proj, [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], shade(baseHex, 0.82), edgeCol, 1, alpha)); // front
    faces.push(drawQuad(proj, [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], shade(baseHex, 0.76), edgeCol, 1, alpha)); // left
    faces.push(drawQuad(proj, [[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]], shade(baseHex, 0.96), edgeCol, 1, alpha)); // right

    if (label) {
      const tp = proj((x0 + x1) / 2, y1 + 0.08, (z0 + z1) / 2);
      faces.push({
        depth: tp.z - 0.08,
        draw() {
          ctx.save();
          ctx.font = 'bold 11px Cairo, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillStyle = cam.nightMode ? '#F5EFE6' : '#1C1814';
          ctx.shadowColor = cam.nightMode ? 'rgba(0,0,0,0.9)' : 'rgba(255,255,255,0.85)';
          ctx.shadowBlur = 4;
          ctx.fillText(label, tp.x, tp.y);
          ctx.restore();
        }
      });
    }
  }

  function furnitureHeight(item) {
    if (item.isFloor) return 0.025;
    const id = item.id || '';
    if (id.includes('wardrobe') || id.includes('fridge')) return 2.05;
    if (id.includes('shower')) return 2.10;
    if (id.includes('b_tub')) return 0.62;
    if (id.includes('b_vanity')) return 0.86;
    if (id.includes('b_wc')) return 0.56;
    if (id.includes('b_washer')) return 0.86;
    if (id.includes('sofa')) return 0.84;
    if (id.includes('armchair')) return 0.82;
    if (id.includes('coffee_tbl')) return 0.44;
    if (id.includes('tv_unit')) return 0.58;
    if (id.includes('bed')) return 0.65;
    if (id.includes('nightstand')) return 0.52;
    if (id.includes('dining')) return 0.78;
    if (id.includes('k_sink') || id.includes('k_stove') || id.includes('k_counter') || id.includes('k_island')) return 0.90;
    if (id.includes('desk')) return 0.76;
    if (id.includes('buffet') || id.includes('dresser')) return 0.88;
    return 0.72;
  }

  function render() {
    if (!ctx || !room) return;
    const w = canvas.width, h = canvas.height;
    const L = Math.max(1.8, parseFloat(room.length) || 4.5);
    const W = Math.max(1.8, parseFloat(room.width) || 3.8);
    const H = Math.max(2.3, parseFloat(room.height) || 2.85);
    const wallHex = room.wallColor || '#EFE5D6';
    const isNight = cam.nightMode;

    // Architectural studio backdrop gradient
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    if (isNight) {
      bg.addColorStop(0, '#0D0B0A');
      bg.addColorStop(1, '#1E1914');
    } else {
      bg.addColorStop(0, '#ECE5DA');
      bg.addColorStop(1, '#D9CFC0');
    }
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    const proj = makeProjector(L, W, H);
    const faces = [];

    // 1. Floor slab + outer plinth thickness
    const floorCol = room.type === 'bathroom' ? '#DCDAD5' : room.type === 'kitchen' ? '#D5CFC5' : '#C3AA8C';
    pushBox(faces, proj, -0.08, L + 0.08, -0.14, 0, -0.08, W + 0.08, isNight ? '#5C5248' : '#7E7266', '', 1, 'rgba(0,0,0,0.18)');
    faces.push(drawQuad(proj, [[0, 0.002, 0], [L, 0.002, 0], [L, 0.002, W], [0, 0.002, W]], shade(floorCol, 1.0), 'rgba(0,0,0,0.14)', 1));

    // Floor perspective tile / plank lines
    const tileStep = room.type === 'bathroom' ? 0.6 : 0.7;
    faces.push({
      depth: 99999, // drawn right after floor? Handle directly via high depth bias
      draw() {}
    });
    for (let x = tileStep; x < L; x += tileStep) {
      const a = proj(x, 0.006, 0), b = proj(x, 0.006, W);
      faces.push({
        depth: (a.z + b.z) / 2 + 12,
        draw() {
          ctx.strokeStyle = 'rgba(70,58,44,0.14)'; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      });
    }
    for (let z = tileStep; z < W; z += tileStep) {
      const a = proj(0, 0.006, z), b = proj(L, 0.006, z);
      faces.push({
        depth: (a.z + b.z) / 2 + 12,
        draw() {
          ctx.strokeStyle = 'rgba(70,58,44,0.14)'; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      });
    }

    // 2. Smart cutaway walls: hide the two walls closest to the camera so the interior is always clear!
    const eyeX = L / 2 - Math.sin(cam.yaw) * 10;
    const eyeZ = W / 2 + Math.cos(cam.yaw) * 10;
    const showBack = !cam.cutaway || eyeZ > W * 0.48;   // z = 0
    const showFront = !cam.cutaway || eyeZ <= W * 0.48; // z = W
    const showLeft = !cam.cutaway || eyeX > L * 0.48;   // x = 0
    const showRight = !cam.cutaway || eyeX <= L * 0.48; // x = L

    if (showBack) {
      faces.push(drawQuad(proj, [[0, 0, 0], [L, 0, 0], [L, H, 0], [0, H, 0]], shade(wallHex, 1.0), 'rgba(0,0,0,0.12)', 1.2));
      // Baseboard
      faces.push(drawQuad(proj, [[0, 0, 0.015], [L, 0, 0.015], [L, 0.12, 0.015], [0, 0.12, 0.015]], shade('#7B6854', 0.92), null, 0));
      // Feature Window on back wall
      const wx0 = L * 0.30, wx1 = L * 0.70, wy0 = H * 0.36, wy1 = H * 0.80;
      faces.push(drawQuad(proj, [[wx0, wy0, 0.02], [wx1, wy0, 0.02], [wx1, wy1, 0.02], [wx0, wy1, 0.02]], isNight ? '#1E2C42' : '#BCD9EA', '#FFFFFF', 3));
      // Center decor panel for living room (wood slats effect)
      if (room.type === 'living') {
        pushBox(faces, proj, L * 0.34, L * 0.66, 0.15, H * 0.88, 0.02, 0.07, '#8E6642', '', 0.98);
      }
      // Kitchen upper cabinets on back wall
      if (room.type === 'kitchen') {
        pushBox(faces, proj, 0.25, L - 0.25, H * 0.54, H * 0.86, 0.02, 0.38, '#E3DDD2', 'خزائن علوية', 0.98);
      }
      // Bathroom backlit mirror on back wall
      if (room.type === 'bathroom') {
        pushBox(faces, proj, L * 0.14, L * 0.44, 1.08, 1.92, 0.02, 0.05, '#DCE9EF', '', 0.98, '#FFEBB8');
      }
    }
    if (showFront) {
      faces.push(drawQuad(proj, [[0, 0, W], [L, 0, W], [L, H, W], [0, H, W]], shade(wallHex, 0.86), 'rgba(0,0,0,0.12)', 1.2, cam.cutaway ? 0.96 : 0.22));
      // Door on front wall
      faces.push(drawQuad(proj, [[0.35, 0, W - 0.02], [1.25, 0, W - 0.02], [1.25, 2.1, W - 0.02], [0.35, 2.1, W - 0.02]], shade('#6D523B', 1.0), '#4A3625', 2));
    }
    if (showLeft) {
      faces.push(drawQuad(proj, [[0, 0, 0], [0, 0, W], [0, H, W], [0, H, 0]], shade(wallHex, 0.89), 'rgba(0,0,0,0.12)', 1.2));
      faces.push(drawQuad(proj, [[0.015, 0, 0], [0.015, 0, W], [0.015, 0.12, W], [0.015, 0.12, 0]], shade('#7B6854', 0.88), null, 0));
    }
    if (showRight) {
      faces.push(drawQuad(proj, [[L, 0, 0], [L, 0, W], [L, H, W], [L, H, 0]], shade(wallHex, 0.94), 'rgba(0,0,0,0.12)', 1.2));
      faces.push(drawQuad(proj, [[L - 0.015, 0, 0], [L - 0.015, 0, W], [L - 0.015, 0.12, W], [L - 0.015, 0.12, 0]], shade('#7B6854', 0.9), null, 0));
      // Large modern window on right wall
      if (room.type !== 'bathroom') {
        faces.push(drawQuad(proj, [[L - 0.02, H * 0.28, W * 0.25], [L - 0.02, H * 0.28, W * 0.75], [L - 0.02, H * 0.84, W * 0.75], [L - 0.02, H * 0.84, W * 0.25]], isNight ? '#192638' : '#C5E0EE', '#FFFFFF', 3));
      }
    }

    // 3. Recessed Ceiling Wireframe & Spotlights (glow brightly at night!)
    if (cam.showCeilingSpots) {
      const m = DAR_CALC.roomMetrics(room);
      const cols = Math.max(2, Math.round(Math.sqrt(m.spotlightCount * (L / W))));
      const rows = Math.max(1, Math.ceil(m.spotlightCount / cols));
      const ceilCorners = [proj(0, H, 0), proj(L, H, 0), proj(L, H, W), proj(0, H, W)];
      faces.push({
        depth: 0.1,
        draw() {
          ctx.save();
          ctx.strokeStyle = isNight ? 'rgba(240,210,152,0.5)' : 'rgba(140,100,41,0.38)';
          ctx.lineWidth = 1.6;
          ctx.setLineDash([6, 5]);
          ctx.beginPath();
          ctx.moveTo(ceilCorners[0].x, ceilCorners[0].y);
          ceilCorners.forEach((c) => ctx.lineTo(c.x, c.y));
          ctx.closePath();
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.restore();
        }
      });

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const sx = ((c + 0.5) / cols) * L;
          const sz = ((r + 0.5) / rows) * W;
          const p = proj(sx, H - 0.02, sz);
          faces.push({
            depth: p.z - 0.2,
            draw() {
              const rad = isNight ? 46 : 26;
              const g = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, rad);
              g.addColorStop(0, isNight ? 'rgba(255,226,155,0.92)' : 'rgba(255,224,148,0.62)');
              g.addColorStop(1, 'rgba(255,224,148,0)');
              ctx.fillStyle = g;
              ctx.beginPath(); ctx.arc(p.x, p.y, rad, 0, Math.PI * 2); ctx.fill();
              ctx.fillStyle = '#FFF8DE';
              ctx.beginPath(); ctx.arc(p.x, p.y, 4.5, 0, Math.PI * 2); ctx.fill();
            }
          });
        }
      }
    }

    // 4. Extrude every furniture / kitchen / bathroom item from 2D planner into real 3D!
    const items = room.planItems || [];
    items.forEach((it) => {
      const rot = (it.rot || 0) % 180 !== 0;
      const dw = (rot ? it.h : it.w) / 100; // meters
      const dh = (rot ? it.w : it.h) / 100; // meters
      const cx = (it.x || 100) / 100;
      const cz = (it.y || 100) / 100;
      const x0 = cx - dw / 2, x1 = cx + dw / 2;
      const z0 = cz - dh / 2, z1 = cz + dh / 2;
      const heightM = furnitureHeight(it);
      const isGlass = (it.id || '').includes('shower');
      const alpha = isGlass ? 0.42 : 1.0;

      pushBox(faces, proj, x0, x1, 0, heightM, z0, z1, it.color || '#8C7B6B', it.isFloor ? '' : it.name, alpha);

      // Extra designer detail: Sofa backrest + Bed headboard + Kitchen countertop slab
      if ((it.id || '').includes('sofa')) {
        pushBox(faces, proj, x0, x1, heightM * 0.45, heightM * 1.15, z1 - 0.18, z1, '#6E5F52', '', 1);
      } else if ((it.id || '').includes('bed')) {
        pushBox(faces, proj, x0, x1, 0.55, 1.32, z0, z0 + 0.14, '#5E4B3B', '', 1);
        pushBox(faces, proj, x0 + 0.16, x0 + dw * 0.46, heightM, heightM + 0.15, z0 + 0.22, z0 + 0.56, '#F7F4EE', '', 1);
        pushBox(faces, proj, x0 + dw * 0.54, x1 - 0.16, heightM, heightM + 0.15, z0 + 0.22, z0 + 0.56, '#F7F4EE', '', 1);
      } else if ((it.id || '').startsWith('k_') && it.id !== 'k_fridge') {
        // White quartz countertop slab
        pushBox(faces, proj, x0 - 0.02, x1 + 0.02, heightM, heightM + 0.05, z0 - 0.02, z1 + 0.02, '#F4F2EE', '', 1);
      } else if (it.id === 'tv_unit') {
        // Flat TV screen mounted above TV unit
        pushBox(faces, proj, x0 + 0.25, x1 - 0.25, 0.92, 1.72, z0 + 0.06, z0 + 0.10, '#1D1C1B', '', 1, '#B88A44');
      }
    });

    // Painter's Algorithm sort back-to-front
    faces.sort((a, b) => b.depth - a.depth);
    faces.forEach((f) => f.draw());

    // Kelvin ambient lighting wash
    const lp = DAR_DATA.lightingPresets.find((p) => p.id === room.kelvinId) || DAR_DATA.lightingPresets[1];
    ctx.save();
    ctx.fillStyle = lp.tint;
    ctx.globalAlpha = isNight ? 0.36 : 0.16;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();

    // Subtle HUD watermark inside 3D view
    ctx.save();
    ctx.fillStyle = isNight ? 'rgba(245,239,230,0.72)' : 'rgba(28,24,20,0.68)';
    ctx.font = 'bold 13px Cairo, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`نموذج 3D • ${room.name} (${L.toFixed(2)}×${W.toFixed(2)}×${H.toFixed(2)} م)`, w - 18, 28);
    ctx.font = '11px Cairo, sans-serif';
    ctx.fillText('اسحب بإصبعك للدوران 360° • كبّر/صغّر بأصبعين', w - 18, 48);
    ctx.restore();
  }

  return {
    init, setRoom, setPreset, toggleAutoRotate,
    toggleNight, toggleCutaway, zoom, render, exportPNG
  };
})();
