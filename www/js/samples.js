/* ================================================================
   DAR Design Studio — Procedural Architectural Sample Rooms
   Offline high-craft room perspectives so users can test instantly
   before capturing/uploading their own apartment photos & videos.
   ================================================================ */

window.DAR_SAMPLES = (function () {
  function drawRoom(type, width = 960, height = 720) {
    const c = document.createElement('canvas');
    c.width = width;
    c.height = height;
    const ctx = c.getContext('2d');

    if (type === 'living') drawLiving(ctx, width, height);
    else if (type === 'kitchen') drawKitchen(ctx, width, height);
    else if (type === 'bathroom') drawBathroom(ctx, width, height);
    else drawBedroom(ctx, width, height);

    return c.toDataURL('image/jpeg', 0.88);
  }

  function poly(ctx, pts, fill, stroke, lw = 1) {
    ctx.beginPath();
    pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1])));
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
  }

  function drawBaseRoom(ctx, w, h, wallBack, wallSide, ceilCol, floorTop, floorBot) {
    const x1 = w * 0.16, y1 = h * 0.14, x2 = w * 0.84, y2 = h * 0.67;

    // Back wall
    const bg = ctx.createLinearGradient(0, y1, 0, y2);
    bg.addColorStop(0, wallBack[0]);
    bg.addColorStop(1, wallBack[1]);
    ctx.fillStyle = bg;
    ctx.fillRect(x1, y1, x2 - x1, y2 - y1);

    // Ceiling
    const cg = ctx.createLinearGradient(0, 0, 0, y1);
    cg.addColorStop(0, ceilCol[0]);
    cg.addColorStop(1, ceilCol[1]);
    poly(ctx, [[0, 0], [w, 0], [x2, y1], [x1, y1]], cg);

    // Left wall
    const lg = ctx.createLinearGradient(0, 0, x1, 0);
    lg.addColorStop(0, wallSide[0]);
    lg.addColorStop(1, wallSide[1]);
    poly(ctx, [[0, 0], [x1, y1], [x1, y2], [0, h]], lg);

    // Right wall
    const rg = ctx.createLinearGradient(w, 0, x2, 0);
    rg.addColorStop(0, wallSide[0]);
    rg.addColorStop(1, wallSide[1]);
    poly(ctx, [[w, 0], [x2, y1], [x2, y2], [w, h]], rg);

    // Floor
    const fg = ctx.createLinearGradient(0, y2, 0, h);
    fg.addColorStop(0, floorTop);
    fg.addColorStop(1, floorBot);
    poly(ctx, [[x1, y2], [x2, y2], [w, h], [0, h]], fg);

    // Subtle recessed gypsum ceiling border
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 4;
    ctx.strokeRect(x1 + 30, y1 - 36, x2 - x1 - 60, 12);

    // Ceiling spotlights
    for (let i = 0; i < 4; i++) {
      const sx = x1 + (x2 - x1) * (0.16 + i * 0.23);
      ctx.fillStyle = '#FFF9E8';
      ctx.beginPath();
      ctx.ellipse(sx, y1 * 0.56, 12, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      const glow = ctx.createRadialGradient(sx, y1 * 0.56, 2, sx, y1 * 0.56, 80);
      glow.addColorStop(0, 'rgba(255,244,210,0.42)');
      glow.addColorStop(1, 'rgba(255,244,210,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(sx, y1 * 0.56, 80, 0, Math.PI * 2);
      ctx.fill();
    }

    // Baseboard
    ctx.fillStyle = 'rgba(70,60,50,0.16)';
    ctx.fillRect(x1, y2 - 12, x2 - x1, 12);

    return { x1, y1, x2, y2 };
  }

  function drawLiving(ctx, w, h) {
    const { x1, y1, x2, y2 } = drawBaseRoom(
      ctx, w, h,
      ['#ECE6DC', '#DFD6C7'],
      ['#D6CCB9', '#E6DFD3'],
      ['#F8F5F0', '#EBE6DE'],
      '#C9B396', '#9D8262'
    );

    // Wood flooring lines
    ctx.strokeStyle = 'rgba(90,65,40,0.16)';
    ctx.lineWidth = 1.5;
    for (let i = 1; i < 10; i++) {
      const t = i / 10;
      const topX = x1 + (x2 - x1) * t;
      const botX = w * t;
      ctx.beginPath(); ctx.moveTo(topX, y2); ctx.lineTo(botX, h); ctx.stroke();
    }

    // Large right window with daylight
    poly(ctx, [[x2 + 24, y1 + 38], [w - 22, y1 - 8], [w - 22, h * 0.72], [x2 + 24, y2 - 18]], '#CFE1EB', '#FFFFFF', 6);
    const sunGrad = ctx.createLinearGradient(x2, y1, x2 - 260, h);
    sunGrad.addColorStop(0, 'rgba(255,250,235,0.34)');
    sunGrad.addColorStop(1, 'rgba(255,250,235,0)');
    poly(ctx, [[x2 + 24, y1 + 38], [x2 + 24, y2 - 18], [x1 + 120, h], [x1 + 80, y2]], sunGrad);

    // Subtle left wall frame moulding
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(x1 + 42, y1 + 46, 110, 175);
    ctx.strokeRect(x2 - 152, y1 + 46, 110, 175);

    // Feature panel center (neutral raw panel waiting for design)
    ctx.fillStyle = '#D5CCBE';
    ctx.fillRect(w * 0.34, y1 + 42, w * 0.32, y2 - y1 - 66);

    // Minimal Sofa
    const sx = w * 0.25, sy = y2 - 66, sw = w * 0.50;
    // shadow
    ctx.fillStyle = 'rgba(0,0,0,0.16)';
    ctx.beginPath();
    ctx.ellipse(w * 0.5, sy + 108, sw * 0.54, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    // Backrest
    ctx.fillStyle = '#CFC6BA';
    ctx.beginPath(); ctx.roundRect(sx, sy, sw, 68, 16); ctx.fill();
    // Seat cushions
    ctx.fillStyle = '#DDD5C9';
    ctx.beginPath(); ctx.roundRect(sx + 18, sy + 42, sw - 36, 48, 10); ctx.fill();
    // Armrests
    ctx.fillStyle = '#C4BAB0';
    ctx.beginPath(); ctx.roundRect(sx - 10, sy + 24, 34, 72, 12); ctx.fill();
    ctx.beginPath(); ctx.roundRect(sx + sw - 24, sy + 24, 34, 72, 12); ctx.fill();
    // Throw pillows
    ctx.fillStyle = '#B89B72';
    ctx.beginPath(); ctx.roundRect(sx + 34, sy + 16, 54, 42, 10); ctx.fill();
    ctx.fillStyle = '#7C8A7B';
    ctx.beginPath(); ctx.roundRect(sx + sw - 88, sy + 16, 54, 42, 10); ctx.fill();

    // Rug
    poly(ctx, [[w * 0.23, h * 0.77], [w * 0.77, h * 0.77], [w * 0.87, h * 0.96], [w * 0.13, h * 0.96]], '#E2D9CB', '#CFC3B1', 2);

    // Coffee table
    ctx.fillStyle = 'rgba(0,0,0,0.14)';
    ctx.beginPath(); ctx.ellipse(w * 0.5, h * 0.855, 118, 18, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#6C5642';
    ctx.fillRect(w * 0.39, h * 0.81, 16, 38);
    ctx.fillRect(w * 0.59, h * 0.81, 16, 38);
    ctx.fillStyle = '#8C7056';
    ctx.beginPath(); ctx.roundRect(w * 0.36, h * 0.775, w * 0.28, 36, 12); ctx.fill();
    ctx.fillStyle = '#EAE2D6';
    ctx.beginPath(); ctx.ellipse(w * 0.5, h * 0.785, 22, 6, 0, 0, Math.PI * 2); ctx.fill();
  }

  function drawKitchen(ctx, w, h) {
    const { x1, y1, x2, y2 } = drawBaseRoom(
      ctx, w, h,
      ['#EFECE6', '#DFDAD2'],
      ['#D8D3CA', '#EAE6DE'],
      ['#FAF8F5', '#ECEAE6'],
      '#D5CFC6', '#B3ACA2'
    );

    // Porcelain floor grid
    ctx.strokeStyle = 'rgba(80,75,68,0.14)';
    ctx.lineWidth = 1.5;
    for (let i = 1; i < 8; i++) {
      const t = i / 8;
      ctx.beginPath(); ctx.moveTo(x1 + (x2 - x1) * t, y2); ctx.lineTo(w * t, h); ctx.stroke();
    }
    for (let r = 1; r <= 4; r++) {
      const yy = y2 + (h - y2) * Math.pow(r / 4, 1.3);
      ctx.beginPath(); ctx.moveTo(0, yy); ctx.lineTo(w, yy); ctx.stroke();
    }

    // Upper cabinets
    ctx.fillStyle = '#E6E0D6';
    ctx.fillRect(x1 + 14, y1 + 36, x2 - x1 - 28, 122);
    ctx.strokeStyle = 'rgba(80,70,58,0.20)';
    ctx.lineWidth = 2;
    const doors = 5;
    const dw = (x2 - x1 - 28) / doors;
    for (let i = 0; i < doors; i++) {
      ctx.strokeRect(x1 + 14 + i * dw, y1 + 36, dw, 122);
    }

    // Under-cabinet warm glow
    const led = ctx.createLinearGradient(0, y1 + 158, 0, y1 + 215);
    led.addColorStop(0, 'rgba(255,222,155,0.45)');
    led.addColorStop(1, 'rgba(255,222,155,0)');
    ctx.fillStyle = led;
    ctx.fillRect(x1 + 14, y1 + 158, x2 - x1 - 28, 58);

    // Backsplash
    ctx.fillStyle = '#ECE9E4';
    ctx.fillRect(x1 + 14, y1 + 158, x2 - x1 - 28, 114);
    ctx.strokeStyle = 'rgba(130,120,108,0.18)';
    for (let y = y1 + 186; y < y1 + 272; y += 28) {
      ctx.beginPath(); ctx.moveTo(x1 + 14, y); ctx.lineTo(x2 - 14, y); ctx.stroke();
    }

    // Countertop & lower cabinets
    ctx.fillStyle = '#F7F5F2';
    ctx.fillRect(x1 + 8, y1 + 266, x2 - x1 - 16, 18);
    ctx.fillStyle = '#8F7A65';
    ctx.fillRect(x1 + 14, y1 + 284, x2 - x1 - 28, 108);
    ctx.strokeStyle = 'rgba(40,30,22,0.25)';
    for (let i = 0; i < doors; i++) {
      ctx.strokeRect(x1 + 14 + i * dw, y1 + 284, dw, 108);
      ctx.fillStyle = '#D6B06D';
      ctx.fillRect(x1 + 14 + i * dw + dw * 0.42, y1 + 298, dw * 0.16, 5);
    }

    // Hood / range area
    ctx.fillStyle = '#383430';
    ctx.fillRect(w * 0.44, y1 + 140, w * 0.12, 24);
    ctx.fillStyle = '#252321';
    ctx.fillRect(w * 0.44, y1 + 266, w * 0.12, 10);

    // Sink & faucet
    ctx.strokeStyle = '#B89B5E';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x1 + 135, y1 + 266);
    ctx.lineTo(x1 + 135, y1 + 232);
    ctx.arc(x1 + 148, y1 + 232, 13, Math.PI, 0);
    ctx.lineTo(x1 + 161, y1 + 242);
    ctx.stroke();

    // Foreground kitchen island
    poly(ctx, [[w * 0.25, h * 0.75], [w * 0.75, h * 0.75], [w * 0.8, h * 0.79], [w * 0.2, h * 0.79]], '#F8F6F2', '#CFCAC2', 2);
    ctx.fillStyle = '#6E5B49';
    ctx.fillRect(w * 0.21, h * 0.79, w * 0.58, h * 0.16);
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    for (let x = w * 0.23; x < w * 0.78; x += 22) {
      ctx.beginPath(); ctx.moveTo(x, h * 0.79); ctx.lineTo(x, h * 0.95); ctx.stroke();
    }
  }

  function drawBathroom(ctx, w, h) {
    const { x1, y1, x2, y2 } = drawBaseRoom(
      ctx, w, h,
      ['#F0EFEA', '#DFDDD6'],
      ['#D8D6D0', '#E8E6E0'],
      ['#FAF9F7', '#EBEAE6'],
      '#DBD8D2', '#B9B5AE'
    );

    // Large marble wall tiles with subtle veining
    ctx.strokeStyle = 'rgba(100,98,92,0.15)';
    ctx.lineWidth = 1.5;
    for (let x = x1; x <= x2; x += 130) {
      ctx.beginPath(); ctx.moveTo(x, y1); ctx.lineTo(x, y2); ctx.stroke();
    }
    for (let y = y1; y <= y2; y += 110) {
      ctx.beginPath(); ctx.moveTo(x1, y); ctx.lineTo(x2, y); ctx.stroke();
    }

    // Walk-in glass shower on right
    const shX = x2 - 220;
    ctx.fillStyle = 'rgba(180,214,228,0.22)';
    ctx.fillRect(shX, y1 + 12, 210, y2 - y1 - 12);
    ctx.strokeStyle = '#2B2825';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(shX, y1 + 12); ctx.lineTo(shX, y2);
    ctx.stroke();

    // Shower niche with warm LED
    ctx.fillStyle = '#B8AD9E';
    ctx.fillRect(shX + 75, y1 + 140, 74, 58);
    ctx.strokeStyle = '#F7DC9F';
    ctx.lineWidth = 3;
    ctx.strokeRect(shX + 75, y1 + 140, 74, 58);

    // Rain shower head
    ctx.strokeStyle = '#C69D52';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(shX + 115, y1 + 16); ctx.lineTo(shX + 115, y1 + 52); ctx.stroke();
    ctx.fillRect(shX + 95, y1 + 52, 40, 6);

    // LED Backlit Round Mirror
    const mx = x1 + 170, my = y1 + 128;
    const mg = ctx.createRadialGradient(mx, my, 52, mx, my, 92);
    mg.addColorStop(0, 'rgba(255,228,168,0.58)');
    mg.addColorStop(1, 'rgba(255,228,168,0)');
    ctx.fillStyle = mg;
    ctx.beginPath(); ctx.arc(mx, my, 92, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = '#DCE6EB';
    ctx.beginPath(); ctx.arc(mx, my, 62, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#FFF5DC';
    ctx.lineWidth = 4;
    ctx.stroke();

    // Floating Vanity Unit
    ctx.fillStyle = '#7E6852';
    ctx.beginPath(); ctx.roundRect(x1 + 56, y2 - 142, 228, 72, 8); ctx.fill();
    ctx.fillStyle = '#F6F4F0';
    ctx.fillRect(x1 + 50, y2 - 156, 240, 18);
    // Basin
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath(); ctx.roundRect(x1 + 115, y2 - 178, 110, 26, 8); ctx.fill();
    ctx.strokeStyle = '#CFCBC3'; ctx.lineWidth = 1.5; ctx.stroke();

    // Brass wall faucet
    ctx.fillStyle = '#C69D52';
    ctx.fillRect(mx - 4, y2 - 208, 8, 28);
    ctx.fillRect(mx - 12, y2 - 210, 24, 6);

    // Wall-hung smart WC subtle silhouette left
    ctx.fillStyle = '#F2F3F4';
    ctx.beginPath(); ctx.roundRect(x1 - 58, y2 - 70, 56, 62, 18); ctx.fill();

    // Plush bath mat
    poly(ctx, [[x1 + 100, h * 0.78], [x1 + 290, h * 0.78], [x1 + 310, h * 0.90], [x1 + 76, h * 0.90]], '#EAE4D8', '#D0C7B8', 2);
  }

  function drawBedroom(ctx, w, h) {
    const { x1, y1, x2, y2 } = drawBaseRoom(
      ctx, w, h,
      ['#ECE7DF', '#DED6CA'],
      ['#D6CEC0', '#E5DFD5'],
      ['#F9F6F2', '#EAE5DC'],
      '#C8B39A', '#9D8266'
    );

    // Floorboards
    ctx.strokeStyle = 'rgba(85,62,40,0.14)';
    ctx.lineWidth = 1.4;
    for (let i = 1; i < 10; i++) {
      const t = i / 10;
      ctx.beginPath(); ctx.moveTo(x1 + (x2 - x1) * t, y2); ctx.lineTo(w * t, h); ctx.stroke();
    }

    // Upholstered Headboard
    ctx.fillStyle = '#C8BEB0';
    ctx.beginPath(); ctx.roundRect(w * 0.30, y2 - 195, w * 0.40, 145, 18); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    for (let i = 1; i < 6; i++) {
      const lx = w * 0.30 + (w * 0.40 / 6) * i;
      ctx.beginPath(); ctx.moveTo(lx, y2 - 188); ctx.lineTo(lx, y2 - 60); ctx.stroke();
    }

    // Nightstands & lamps
    [w * 0.21, w * 0.72].forEach((nx) => {
      ctx.fillStyle = '#6D5844';
      ctx.beginPath(); ctx.roundRect(nx, y2 - 74, 72, 68, 8); ctx.fill();
      ctx.fillStyle = '#C9A255';
      ctx.fillRect(nx + 33, y2 - 112, 6, 38);
      ctx.fillStyle = '#F7F2E7';
      ctx.beginPath(); ctx.roundRect(nx + 18, y2 - 134, 36, 26, 6); ctx.fill();
      const lg = ctx.createRadialGradient(nx + 36, y2 - 122, 4, nx + 36, y2 - 122, 72);
      lg.addColorStop(0, 'rgba(255,220,145,0.52)');
      lg.addColorStop(1, 'rgba(255,220,145,0)');
      ctx.fillStyle = lg;
      ctx.beginPath(); ctx.arc(nx + 36, y2 - 122, 72, 0, Math.PI * 2); ctx.fill();
    });

    // Bed mattress & bedding
    poly(ctx, [[w * 0.30, y2 - 62], [w * 0.70, y2 - 62], [w * 0.80, h * 0.90], [w * 0.20, h * 0.90]], '#F7F4EE', '#DED8CC', 2);
    poly(ctx, [[w * 0.25, h * 0.67], [w * 0.75, h * 0.67], [w * 0.80, h * 0.90], [w * 0.20, h * 0.90]], '#B7A793', '#9D8D79', 1.5);
    // Bed frame bottom
    ctx.fillStyle = '#6E5A46';
    ctx.fillRect(w * 0.20, h * 0.90, w * 0.60, 28);
    // Pillows
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath(); ctx.roundRect(w * 0.32, y2 - 96, 155, 52, 14); ctx.fill();
    ctx.beginPath(); ctx.roundRect(w * 0.52, y2 - 96, 155, 52, 14); ctx.fill();
    ctx.fillStyle = '#8E9C8B';
    ctx.beginPath(); ctx.roundRect(w * 0.44, y2 - 80, 118, 42, 12); ctx.fill();
  }

  return { drawRoom };
})();
