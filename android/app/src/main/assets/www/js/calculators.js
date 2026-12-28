/* ================================================================
   DAR Design Studio — Architectural & Interior Calculators
   Paint, Flooring/Tiles, Lighting Lumens, Kitchen Triangle & BOQ
   ================================================================ */

window.DAR_CALC = (function () {
  function roomMetrics(room) {
    const L = Math.max(1, parseFloat(room.length) || 4);
    const W = Math.max(1, parseFloat(room.width) || 3.5);
    const H = Math.max(2.2, parseFloat(room.height) || 2.85);
    const doors = Math.max(0, parseInt(room.doors, 10) || 1);
    const windows = Math.max(0, parseInt(room.windows, 10) || 1);

    const floorArea = L * W;
    const perimeter = 2 * (L + W);
    const grossWallArea = perimeter * H;
    const openingsArea = doors * 1.9 + windows * 1.8;
    const netWallArea = Math.max(6, grossWallArea - openingsArea);

    const typeMeta = (DAR_DATA.roomTypes.find((r) => r.id === room.type) || DAR_DATA.roomTypes[0]);
    const wastePct = typeMeta.tileWaste || 10;
    const tilesFloorSqm = floorArea * (1 + wastePct / 100);
    const wallTilesSqm = (room.type === 'bathroom' || room.type === 'kitchen')
      ? netWallArea * (room.type === 'bathroom' ? 1.0 : 0.42) * (1 + wastePct / 100)
      : 0;

    // Paint calculation (2 coats + 1 primer coat; ~10 m² per liter per coat)
    const paintCoverage = room.type === 'bathroom' ? netWallArea * 0.25 : netWallArea; // ceiling + dry zone for bath
    const paintAreaTotal = paintCoverage + floorArea; // include ceiling
    const paintLiters = Math.max(2, Math.ceil((paintAreaTotal * 2) / 10));
    const paintBuckets9L = Math.ceil(paintLiters / 9);
    const primerLiters = Math.max(1, Math.ceil(paintAreaTotal / 12));

    // Lighting calculation (Target Lux * Floor Area = Required Lumens)
    const targetLux = typeMeta.targetLux || 180;
    const totalLumens = Math.round(floorArea * targetLux * 1.25); // 1.25 maintenance/color factor
    const spotlightLumens = 750; // typical 9W warm LED recessed spot
    const spotlightCount = Math.max(2, Math.ceil((totalLumens * 0.65) / spotlightLumens));
    const spotSpacingM = +(H * 0.52).toFixed(2);
    const ledStripMeters = +(perimeter * 0.9).toFixed(1);

    // Baseboard linear meters (excluding doors)
    const baseboardM = +(Math.max(0, perimeter - doors * 0.9)).toFixed(1);

    // Kitchen linear cabinet estimate
    const kitchenLinearM = room.type === 'kitchen'
      ? +(room.kitchenLayout === 'u' ? L + 2 * (W - 0.6) : room.kitchenLayout === 'l' ? L + W - 0.6 : room.kitchenLayout === 'galley' ? 2 * L : L).toFixed(1)
      : 0;

    return {
      L, W, H, doors, windows,
      floorArea: +floorArea.toFixed(2),
      perimeter: +perimeter.toFixed(2),
      netWallArea: +netWallArea.toFixed(2),
      wastePct,
      tilesFloorSqm: +tilesFloorSqm.toFixed(1),
      wallTilesSqm: +wallTilesSqm.toFixed(1),
      paintLiters,
      paintBuckets9L,
      primerLiters,
      targetLux,
      totalLumens,
      spotlightCount,
      spotSpacingM,
      ledStripMeters,
      baseboardM,
      kitchenLinearM
    };
  }

  function kitchenTriangle(items) {
    const sink = items.find((i) => i.role === 'sink');
    const stove = items.find((i) => i.role === 'stove');
    const fridge = items.find((i) => i.role === 'fridge');
    if (!sink || !stove || !fridge) return null;

    const dist = (a, b) => Math.hypot((a.x - b.x) / 100, (a.y - b.y) / 100);
    const d1 = +dist(sink, stove).toFixed(2);
    const d2 = +dist(stove, fridge).toFixed(2);
    const d3 = +dist(fridge, sink).toFixed(2);
    const total = +(d1 + d2 + d3).toFixed(2);

    const legsOk = [d1, d2, d3].every((d) => d >= 1.1 && d <= 2.9);
    const totalOk = total >= 3.8 && total <= 8.0;

    let status = 'optimal';
    let msg = `مثلث العمل مثالي (${total} م): حركة سلسة بين الحوض والبوتاجاز والثلاجة.`;
    if (!totalOk || !legsOk) {
      status = 'warn';
      if (total < 3.8) msg = `مثلث العمل ضيق نسبياً (${total} م) — حاول مباعدة الأجهزة لراحة أكبر أثناء الطبخ.`;
      else if (total > 8.0) msg = `مثلث العمل كبير (${total} م) — قد يزيد الجهد اليومي؛ يوصى بتقريب الحوض والثلاجة.`;
      else msg = `محيط المثلث جيد (${total} م) ولكن أحد الأضلاع خارج النطاق القياسي (1.2 – 2.7 م).`;
    }

    return { sink, stove, fridge, d1, d2, d3, total, status, msg };
  }

  function estimateRoomBOQ(room, currencyCode = 'EGP') {
    const m = roomMetrics(room);
    const curr = DAR_DATA.currencies[currencyCode] || DAR_DATA.currencies.EGP;
    const style = DAR_DATA.styles.find((s) => s.id === room.styleId) || DAR_DATA.styles[0];
    const mult = style.budgetMultiplier || 1;
    const rate = curr.rateFromUSD;

    const rows = [
      {
        cat: 'الدهانات والتأسيس',
        item: `دهان بلاستيك/حريري + سيلر (${style.finish})`,
        qty: `${m.paintLiters} لتر (${m.paintBuckets9L} جالون)`,
        usd: m.paintLiters * 6.5 * mult
      },
      {
        cat: 'الأرضيات والسيراميك',
        item: room.type === 'bathroom' ? 'بورسلين مضاد للانزلاق + هالك ' + m.wastePct + '%' : 'بورسلين / باركيه HDF + هالك ' + m.wastePct + '%',
        qty: `${m.tilesFloorSqm} م²`,
        usd: m.tilesFloorSqm * (room.type === 'bathroom' ? 24 : 28) * mult
      },
      {
        cat: 'الإضاءة والكهرباء',
        item: `سبوتات LED دافئة + بروفايل مخفي (${m.totalLumens} لومن)`,
        qty: `${m.spotlightCount} سبوت + ${m.ledStripMeters} م`,
        usd: m.spotlightCount * 14 + m.ledStripMeters * 8
      },
      {
        cat: 'الوزرات والتشطيبات',
        item: 'وزرة أرضية مقاومة للرطوبة / جبس بورد سقف',
        qty: `${m.baseboardM} م.ط`,
        usd: m.baseboardM * 9 * mult
      }
    ];

    if (m.wallTilesSqm > 0) {
      rows.push({
        cat: room.type === 'bathroom' ? 'تجليد حوائط الحمام' : 'باك سبلاش المطبخ',
        item: 'سيراميك / رخام حوائط مع عزل فواصل',
        qty: `${m.wallTilesSqm} م²`,
        usd: m.wallTilesSqm * 22 * mult
      });
    }

    if (room.type === 'kitchen') {
      const mat = DAR_DATA.kitchenMaterials.find((k) => k.id === room.kitchenMaterial) || DAR_DATA.kitchenMaterials[0];
      rows.push({
        cat: 'وحدات المطبخ والرخام',
        item: `مطبخ ${m.kitchenLinearM} م.ط + سطح ${mat.name}`,
        qty: `${m.kitchenLinearM} م.ط`,
        usd: m.kitchenLinearM * 290 * mult + m.kitchenLinearM * 0.65 * mat.priceSqmUSD
      });
    }

    // Furniture from planner items
    const items = room.planItems || [];
    const furnitureUSD = items.reduce((s, it) => s + (it.priceUSD || 0), 0);
    if (furnitureUSD > 0) {
      rows.push({
        cat: 'الفرش والأثاث',
        item: `قطع مختارة في المخطط (${items.length} قطعة)`,
        qty: `${items.length} قطعة`,
        usd: furnitureUSD * mult
      });
    }

    // Decor overlays
    const decorCount = (room.decorItems || []).length;
    if (decorCount > 0) {
      const decorUSD = (room.decorItems || []).reduce((s, d) => s + (d.priceUSD || 60), 0);
      rows.push({
        cat: 'الديكورات والتكسية',
        item: 'عناصر ديكورية مضافة من استوديو التصميم',
        qty: `${decorCount} عنصر`,
        usd: decorUSD
      });
    }

    const totalUSD = rows.reduce((s, r) => s + r.usd, 0);
    return {
      metrics: m,
      currency: curr,
      rows: rows.map((r) => ({ ...r, cost: Math.round(r.usd * rate) })),
      total: Math.round(totalUSD * rate),
      totalUSD: Math.round(totalUSD)
    };
  }

  function formatMoney(amount, currencyCode = 'EGP') {
    const curr = DAR_DATA.currencies[currencyCode] || DAR_DATA.currencies.EGP;
    return `${Number(amount || 0).toLocaleString('en-US')} ${curr.symbol}`;
  }

  return { roomMetrics, kitchenTriangle, estimateRoomBOQ, formatMoney };
})();
