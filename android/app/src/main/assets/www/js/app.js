/* ================================================================
   DAR Design Studio — Main Application Controller
   Navigation, State Persistence, Media/Video Capture,
   Server Sync, PWA Install & Full Studio Orchestration
   ================================================================ */

(function () {
  const STORAGE_KEY = 'dar_design_project_v1';
  let deferredInstallPrompt = null;
  let serverAvailable = false;
  let extractedFrames = [];
  let selectedFrameIdx = 0;

  // Initial default apartment project with 4 showcase rooms
  function createDefaultProject() {
    return {
      id: 'proj_' + Date.now(),
      name: 'شقة سكنية — التصميم الرئيسي',
      client: '',
      currency: 'EGP',
      theme: 'light',
      aiKey: '',
      activeRoomId: 'r_living',
      checklists: {},
      rooms: [
        {
          id: 'r_living',
          name: 'ريسبشن رئيسي',
          type: 'living',
          length: 5.4, width: 4.2, height: 2.9,
          doors: 1, windows: 2,
          styleId: 'modern_warm',
          wallColor: '#EFE5D6',
          wallTintStrength: 0.32,
          kelvinId: '3000k',
          kitchenMaterial: 'quartz',
          kitchenLayout: 'l',
          image: DAR_SAMPLES.drawRoom('living'),
          floorplanImg: null,
          decorItems: [],
          planItems: [
            { uid: 'p1', id: 'rug', name: 'سجادة', w: 260, h: 180, x: 270, y: 225, rot: 0, color: '#C9BEA9', isFloor: true, priceUSD: 165 },
            { uid: 'p2', id: 'tv_unit', name: 'مكتبة TV', w: 210, h: 42, x: 270, y: 26, rot: 0, color: '#4B3C30', priceUSD: 280 },
            { uid: 'p3', id: 'sofa_3', name: 'كنبة 3 مقاعد', w: 220, h: 95, x: 270, y: 340, rot: 0, color: '#8C7B6B', priceUSD: 520 },
            { uid: 'p4', id: 'coffee_tbl', name: 'ترابيزة قهوة', w: 120, h: 65, x: 270, y: 235, rot: 0, color: '#5A4738', priceUSD: 145 },
            { uid: 'p5', id: 'armchair', name: 'فوتيه', w: 80, h: 80, x: 75, y: 230, rot: 0, color: '#A68868', priceUSD: 190 }
          ]
        },
        {
          id: 'r_kitchen',
          name: 'مطبخ أمريكي',
          type: 'kitchen',
          length: 3.8, width: 2.8, height: 2.8,
          doors: 1, windows: 1,
          styleId: 'coastal_sage',
          wallColor: '#EDF0EA',
          wallTintStrength: 0.28,
          kelvinId: '4000k',
          kitchenMaterial: 'quartz',
          kitchenLayout: 'l',
          image: DAR_SAMPLES.drawRoom('kitchen'),
          floorplanImg: null,
          decorItems: [],
          planItems: [
            { uid: 'k1', id: 'k_fridge', name: 'ثلاجة', w: 85, h: 72, x: 50, y: 40, rot: 0, color: '#B8BEC2', role: 'fridge', priceUSD: 680 },
            { uid: 'k2', id: 'k_sink', name: 'حوض', w: 85, h: 60, x: 210, y: 34, rot: 0, color: '#6FA3BD', role: 'sink', priceUSD: 240 },
            { uid: 'k3', id: 'k_stove', name: 'بوتاجاز', w: 90, h: 62, x: 345, y: 155, rot: 90, color: '#3F3C3A', role: 'stove', priceUSD: 490 },
            { uid: 'k4', id: 'k_counter', name: 'تخزين', w: 120, h: 60, x: 345, y: 240, rot: 90, color: '#9E8568', priceUSD: 340 }
          ]
        },
        {
          id: 'r_bath',
          name: 'حمام رئيسي',
          type: 'bathroom',
          length: 2.6, width: 2.1, height: 2.75,
          doors: 1, windows: 1,
          styleId: 'neoclassic',
          wallColor: '#F4F1EC',
          wallTintStrength: 0.22,
          kelvinId: '4000k',
          kitchenMaterial: 'quartz',
          kitchenLayout: 'l',
          image: DAR_SAMPLES.drawRoom('bathroom'),
          floorplanImg: null,
          decorItems: [],
          planItems: [
            { uid: 'b1', id: 'b_shower', name: 'كابينة شاور', w: 100, h: 90, x: 205, y: 50, rot: 0, color: '#83B4CA', priceUSD: 460 },
            { uid: 'b2', id: 'b_vanity', name: 'وحدة حوض', w: 95, h: 50, x: 55, y: 32, rot: 0, color: '#8F7A65', priceUSD: 310 },
            { uid: 'b3', id: 'b_wc', name: 'مرحاض معلق', w: 42, h: 58, x: 52, y: 170, rot: 0, color: '#E8EBEF', priceUSD: 290 }
          ]
        },
        {
          id: 'r_bed',
          name: 'غرفة نوم ماستر',
          type: 'bedroom',
          length: 4.5, width: 3.8, height: 2.85,
          doors: 1, windows: 1,
          styleId: 'minimal_japandi',
          wallColor: '#EAE4DA',
          wallTintStrength: 0.30,
          kelvinId: '2700k',
          kitchenMaterial: 'quartz',
          kitchenLayout: 'l',
          image: DAR_SAMPLES.drawRoom('bedroom'),
          floorplanImg: null,
          decorItems: [],
          planItems: [
            { uid: 'm1', id: 'bed_king', name: 'سرير كينج', w: 190, h: 210, x: 225, y: 118, rot: 0, color: '#9D8C7A', priceUSD: 580 },
            { uid: 'm2', id: 'nightstand', name: 'كومود', w: 52, h: 44, x: 96, y: 34, rot: 0, color: '#6E5A47', priceUSD: 75 },
            { uid: 'm3', id: 'nightstand', name: 'كومود', w: 52, h: 44, x: 354, y: 34, rot: 0, color: '#6E5A47', priceUSD: 75 },
            { uid: 'm4', id: 'wardrobe', name: 'دولاب ملابس', w: 220, h: 60, x: 225, y: 344, rot: 0, color: '#5B4C3E', priceUSD: 640 }
          ]
        }
      ]
    };
  }

  let project = loadProject();

  function loadProject() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.rooms) && parsed.rooms.length > 0) return parsed;
      }
    } catch (_) {}
    return createDefaultProject();
  }

  function saveProject(silent = false) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(project));
    } catch (err) {
      if (!silent) toast('تم حفظ البيانات الأساسية (الصور الكبيرة قد تتجاوز سعة المتصفح)');
    }
    if (serverAvailable) {
      fetch('/api/project', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(project)
      }).catch(() => {});
    }
    if (!silent) toast('✓ تم حفظ المشروع بنجاح');
  }

  function activeRoom() {
    return project.rooms.find((r) => r.id === project.activeRoomId) || project.rooms[0];
  }

  function toast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.remove('show'), 2600);
  }

  // ---------------- Theme & Navigation ----------------
  function applyTheme(t) {
    project.theme = t;
    document.documentElement.setAttribute('data-theme', t);
    if (DAR_PLANNER) DAR_PLANNER.render();
  }

  function goScreen(name) {
    document.querySelectorAll('.screen').forEach((s) => s.classList.remove('active'));
    document.querySelectorAll('.nav-btn').forEach((b) => b.classList.remove('active'));
    const target = document.getElementById('screen-' + name);
    if (target) target.classList.add('active');
    const navBtn = document.querySelector(`.nav-btn[data-nav="${name}"]`);
    if (navBtn) navBtn.classList.add('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (name === 'home') renderHome();
    if (name === 'capture') renderCaptureForm();
    if (name === 'studio') syncStudioToRoom();
    if (name === 'planner') syncPlannerToRoom();
    if (name === 'boq') renderBOQ();
  }

  // ---------------- Home Screen ----------------
  function renderHome() {
    document.getElementById('projectNameLabel').textContent = project.name;
    document.getElementById('statRoomsCount').textContent = project.rooms.length;
    const totalArea = project.rooms.reduce((s, r) => s + DAR_CALC.roomMetrics(r).floorArea, 0);
    document.getElementById('statTotalArea').textContent = totalArea.toFixed(1) + ' م²';

    const strip = document.getElementById('homeRoomsStrip');
    strip.innerHTML = project.rooms.map((r) => {
      const m = DAR_CALC.roomMetrics(r);
      const tMeta = DAR_DATA.roomTypes.find((t) => t.id === r.type) || DAR_DATA.roomTypes[0];
      return `
        <div class="room-chip-card ${r.id === project.activeRoomId ? 'active' : ''}" data-pick-room="${r.id}">
          <img class="room-chip-thumb" src="${r.image}" alt="${r.name}" />
          <div class="room-chip-body">
            <div class="room-chip-name">${tMeta.icon} ${r.name}</div>
            <div class="room-chip-meta">${r.length}×${r.width} م • ${m.floorArea} م²</div>
          </div>
        </div>
      `;
    }).join('');

    strip.querySelectorAll('[data-pick-room]').forEach((el) => {
      el.addEventListener('click', () => {
        project.activeRoomId = el.getAttribute('data-pick-room');
        saveProject(true);
        goScreen('studio');
      });
    });

    const tip = DAR_DATA.lightingTips[Math.floor(Math.random() * DAR_DATA.lightingTips.length)];
    document.getElementById('designerTipBox').textContent = tip;
  }

  // ---------------- Capture & Measurements ----------------
  function initRoomTypeSelect() {
    const sel = document.getElementById('fRoomType');
    sel.innerHTML = DAR_DATA.roomTypes.map((t) => `<option value="${t.id}">${t.icon} ${t.name}</option>`).join('');
  }

  function renderCaptureForm() {
    const r = activeRoom();
    document.getElementById('fRoomName').value = r.name;
    document.getElementById('fRoomType').value = r.type;
    document.getElementById('fRoomL').value = r.length;
    document.getElementById('fRoomW').value = r.width;
    document.getElementById('fRoomH').value = r.height;
    document.getElementById('fRoomDoors').value = r.doors;
    document.getElementById('fRoomWindows').value = r.windows;
    updateLiveAreaBadge();
    renderRoomsList();
  }

  function updateLiveAreaBadge() {
    const L = parseFloat(document.getElementById('fRoomL').value) || 0;
    const W = parseFloat(document.getElementById('fRoomW').value) || 0;
    document.getElementById('liveAreaBadge').textContent = (L * W).toFixed(2) + ' م²';
  }

  function renderRoomsList() {
    document.getElementById('roomsListBadge').textContent = `${project.rooms.length} غرف`;
    const box = document.getElementById('roomsListContainer');
    box.innerHTML = project.rooms.map((r) => {
      const m = DAR_CALC.roomMetrics(r);
      const st = DAR_DATA.styles.find((s) => s.id === r.styleId) || DAR_DATA.styles[0];
      return `
        <div class="room-row" data-sel-room="${r.id}" style="${r.id === project.activeRoomId ? 'border-color:var(--gold);background:var(--gold-soft)' : ''}">
          <img src="${r.image}" alt="${r.name}" />
          <div class="room-row-info">
            <div class="room-row-title">${r.name}</div>
            <div class="room-row-meta">${m.floorArea} م² • ${st.name} • ارتفاع ${r.height} م</div>
          </div>
          ${project.rooms.length > 1 ? `<button class="icon-btn" data-del-room="${r.id}" title="حذف الغرفة" style="width:32px;height:32px">🗑</button>` : ''}
        </div>
      `;
    }).join('');

    box.querySelectorAll('[data-sel-room]').forEach((row) => {
      row.addEventListener('click', (e) => {
        if (e.target.closest('[data-del-room]')) return;
        project.activeRoomId = row.getAttribute('data-sel-room');
        saveProject(true);
        renderCaptureForm();
      });
    });

    box.querySelectorAll('[data-del-room]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.getAttribute('data-del-room');
        project.rooms = project.rooms.filter((r) => r.id !== id);
        if (project.activeRoomId === id) project.activeRoomId = project.rooms[0].id;
        saveProject(true);
        renderCaptureForm();
        toast('تم حذف الغرفة');
      });
    });
  }

  function resizeDataUrl(dataUrl, maxDim = 1100) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const c = document.createElement('canvas');
        c.width = width; c.height = height;
        c.getContext('2d').drawImage(img, 0, 0, width, height);
        resolve(c.toDataURL('image/jpeg', 0.84));
      };
      img.src = dataUrl;
    });
  }

  function handlePhotoFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (ev) => {
      const resized = await resizeDataUrl(ev.target.result);
      const r = activeRoom();
      r.image = resized;
      saveProject(true);
      renderCaptureForm();
      toast('✓ تم تحميل صورة الغرفة — افتح الاستوديو للتصميم!');
    };
    reader.readAsDataURL(file);
  }

  // Native Android MediaMetadataRetriever callbacks
  window.onNativeVideoFrames = function (frames) {
    const badge = document.getElementById('videoStatusBadge');
    if (Array.isArray(frames) && frames.length > 0) {
      extractedFrames = frames;
      selectedFrameIdx = 0;
      badge.textContent = `تم استخراج ${extractedFrames.length} لقطات بنجاح`;
      renderExtractedFrames();
      toast(`✓ تم استخراج ${extractedFrames.length} لقطات من الفيديو`);
    } else {
      badge.textContent = 'لم يتم استخراج لقطات';
      toast('لم نتمكن من استخراج صور من هذا الفيديو');
    }
  };

  window.onNativeVideoError = function (msg) {
    const badge = document.getElementById('videoStatusBadge');
    badge.textContent = msg || 'تعذر قراءة الفيديو';
    toast(msg || 'تعذر قراءة الفيديو — جرب فيديو آخر');
  };

  function handleVideoFile(file) {
    if (!file) return;
    const card = document.getElementById('videoExtractorCard');
    const badge = document.getElementById('videoStatusBadge');
    const strip = document.getElementById('videoFramesStrip');
    const vid = document.getElementById('hiddenVideoPlayer');

    card.classList.remove('hidden');
    badge.textContent = 'جاري استخراج اللقطات...';
    strip.innerHTML = '';
    extractedFrames = [];

    // Use native Android MediaMetadataRetriever when running inside the APK (handles H.265, 4K, MOV, MP4, 3GP)
    if (window.AndroidBridge && typeof window.AndroidBridge.extractVideoFrames === 'function') {
      try {
        if (typeof window.AndroidBridge.hasSelectedVideo !== 'function' || window.AndroidBridge.hasSelectedVideo()) {
          window.AndroidBridge.extractVideoFrames(6);
          return;
        }
      } catch (_) {}
    }

    // Fallback HTML5 decoder for desktop / mobile browser PWA
    const url = URL.createObjectURL(file);
    let finished = false;
    let started = false;

    const cleanup = () => {
      vid.onloadedmetadata = null;
      vid.onloadeddata = null;
      vid.onseeked = null;
      vid.onerror = null;
      try { URL.revokeObjectURL(url); } catch (_) {}
    };

    const runExtraction = async () => {
      if (started || finished) return;
      started = true;
      const dur = Math.max(0.5, Number.isFinite(vid.duration) && vid.duration > 0 ? vid.duration : 5);
      const count = 6;
      const canvas = document.createElement('canvas');
      canvas.width = 960;
      canvas.height = 720;
      const ctx = canvas.getContext('2d');

      for (let i = 0; i < count; i++) {
        const t = Math.min(Math.max(0.05, dur - 0.1), (dur / (count + 1)) * (i + 1));
        await new Promise((res) => {
          let done = false;
          const timer = setTimeout(() => {
            if (!done) { done = true; res(); }
          }, 3000);
          vid.onseeked = () => {
            if (done) return;
            done = true;
            clearTimeout(timer);
            setTimeout(() => {
              try {
                const vw = vid.videoWidth || 960;
                const vh = vid.videoHeight || 720;
                const vr = vw / vh;
                const cr = 960 / 720;
                let dw = 960, dh = 720, dx = 0, dy = 0;
                if (vr > cr) { dw = 720 * vr; dx = (960 - dw) / 2; }
                else { dh = 960 / vr; dy = (720 - dh) / 2; }
                ctx.fillStyle = '#110F0D';
                ctx.fillRect(0, 0, 960, 720);
                ctx.drawImage(vid, dx, dy, dw, dh);
                extractedFrames.push({ time: t.toFixed(1), dataUrl: canvas.toDataURL('image/jpeg', 0.82) });
              } catch (_) {}
              res();
            }, 80);
          };
          try { vid.currentTime = t; } catch (_) { clearTimeout(timer); res(); }
        });
      }

      finished = true;
      cleanup();
      if (extractedFrames.length > 0) {
        badge.textContent = `تم استخراج ${extractedFrames.length} لقطات`;
        selectedFrameIdx = 0;
        renderExtractedFrames();
        toast(`✓ تم استخراج ${extractedFrames.length} لقطات من الفيديو`);
      } else {
        badge.textContent = 'تعذر استخراج لقطات من هذا الفيديو';
        toast('جرب اختيار فيديو أقصر بصيغة MP4');
      }
    };

    vid.muted = true;
    vid.playsInline = true;
    vid.preload = 'auto';
    vid.onloadedmetadata = runExtraction;
    vid.onloadeddata = runExtraction;
    vid.onerror = () => {
      if (finished) return;
      finished = true;
      const code = vid.error ? ` (كود ${vid.error.code})` : '';
      cleanup();
      badge.textContent = 'تعذر قراءة صيغة الفيديو' + code;
      toast('يرجى اختيار فيديو بصيغة MP4 أو MOV أو WebM');
    };

    vid.src = url;
    try { vid.load(); } catch (_) {}
  }

  function renderExtractedFrames() {
    const strip = document.getElementById('videoFramesStrip');
    strip.innerHTML = extractedFrames.map((f, idx) => `
      <div class="video-frame-item ${idx === selectedFrameIdx ? 'selected' : ''}" data-fidx="${idx}">
        <img src="${f.dataUrl}" alt="لقطة ${idx + 1}" />
        <span class="video-frame-time">${f.time}s</span>
      </div>
    `).join('');
    strip.querySelectorAll('[data-fidx]').forEach((el) => {
      el.addEventListener('click', () => {
        selectedFrameIdx = parseInt(el.getAttribute('data-fidx'), 10);
        renderExtractedFrames();
      });
    });
  }

  function handleMeasurementsImport(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = String(ev.target.result || '').trim();
      try {
        if (file.name.endsWith('.json')) {
          const data = JSON.parse(text);
          const list = Array.isArray(data) ? data : data.rooms;
          if (!Array.isArray(list)) throw new Error('format');
          list.forEach((item) => {
            const type = DAR_DATA.roomTypes.some((t) => t.id === item.type) ? item.type : 'living';
            project.rooms.push({
              id: 'r_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
              name: item.name || 'غرفة مستوردة',
              type,
              length: parseFloat(item.length) || 4,
              width: parseFloat(item.width) || 3.5,
              height: parseFloat(item.height) || 2.85,
              doors: parseInt(item.doors, 10) || 1,
              windows: parseInt(item.windows, 10) || 1,
              styleId: 'modern_warm', wallColor: '#EFE5D6', wallTintStrength: 0.3, kelvinId: '3000k',
              kitchenMaterial: 'quartz', kitchenLayout: 'l',
              image: DAR_SAMPLES.drawRoom(type), floorplanImg: null, decorItems: [], planItems: []
            });
          });
        } else {
          // CSV: name,type,length,width,height
          const lines = text.split(/\r?\n/).filter(Boolean);
          lines.forEach((ln, idx) => {
            const parts = ln.split(',').map((s) => s.trim());
            if (idx === 0 && isNaN(parseFloat(parts[2]))) return; // skip header
            if (parts.length < 4) return;
            const type = DAR_DATA.roomTypes.some((t) => t.id === parts[1]) ? parts[1] : 'living';
            project.rooms.push({
              id: 'r_' + Date.now() + '_' + idx,
              name: parts[0] || `غرفة ${idx + 1}`,
              type,
              length: parseFloat(parts[2]) || 4,
              width: parseFloat(parts[3]) || 3.5,
              height: parseFloat(parts[4]) || 2.85,
              doors: 1, windows: 1,
              styleId: 'modern_warm', wallColor: '#EFE5D6', wallTintStrength: 0.3, kelvinId: '3000k',
              kitchenMaterial: 'quartz', kitchenLayout: 'l',
              image: DAR_SAMPLES.drawRoom(type), floorplanImg: null, decorItems: [], planItems: []
            });
          });
        }
        saveProject(true);
        renderRoomsList();
        toast('✓ تم استيراد المقاسات وإضافة الغرف بنجاح');
      } catch (_) {
        toast('تعذر قراءة الملف — الصيغة المدعومة: اسم,نوع,طول,عرض,ارتفاع');
      }
    };
    reader.readAsText(file);
  }

  // ---------------- Design Studio ----------------
  function initStudioControls() {
    // Swatches
    const swGrid = document.getElementById('paintSwatchesGrid');
    swGrid.innerHTML = DAR_DATA.paintSwatches.map((s) => `
      <button class="swatch-btn" data-hex="${s.hex}" title="${s.name} (${s.code}) - ${s.finish}">
        <span class="swatch-dot" style="background:${s.hex}"></span>
        <span class="swatch-name">${s.name}</span>
      </button>
    `).join('');
    swGrid.querySelectorAll('[data-hex]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const hex = btn.getAttribute('data-hex');
        const r = activeRoom();
        r.wallColor = hex;
        document.getElementById('inputCustomColor').value = hex;
        DAR_PHOTO_STUDIO.setState({ wallColor: hex });
        swGrid.querySelectorAll('.swatch-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        saveProject(true);
      });
    });

    // 60-30-10 Palettes
    const pGrid = document.getElementById('palettes603010Grid');
    pGrid.innerHTML = DAR_DATA.palettes603010.map((p, i) => `
      <div class="palette-card" data-pidx="${i}">
        <div class="palette-bar">
          <span style="background:${p.colors[0]}"></span>
          <span style="background:${p.colors[1]}"></span>
          <span style="background:${p.colors[2]}"></span>
        </div>
        <div class="palette-title">${p.name}</div>
      </div>
    `).join('');
    pGrid.querySelectorAll('[data-pidx]').forEach((el) => {
      el.addEventListener('click', () => {
        const pal = DAR_DATA.palettes603010[parseInt(el.getAttribute('data-pidx'), 10)];
        const r = activeRoom();
        r.wallColor = pal.colors[0];
        DAR_PHOTO_STUDIO.setState({ wallColor: pal.colors[0] });
        pGrid.querySelectorAll('.palette-card').forEach((c) => c.classList.remove('active'));
        el.classList.add('active');
        toast(`تم تطبيق باليت "${pal.name}" (60% رئيسي • 30% ثانوي • 10% أكسنت)`);
        saveProject(true);
      });
    });

    // Lighting presets
    const lBox = document.getElementById('lightingPresetsList');
    lBox.innerHTML = DAR_DATA.lightingPresets.map((lp) => `
      <div class="room-row" data-lid="${lp.id}" style="padding:8px 10px;margin-bottom:7px">
        <span style="width:28px;height:28px;border-radius:50%;background:${lp.tint};border:1.5px solid var(--line-strong);flex-shrink:0"></span>
        <div class="room-row-info">
          <div class="room-row-title" style="font-size:12.5px">${lp.name} <span class="muted">(${lp.kelvin}K)</span></div>
          <div class="room-row-meta">${lp.desc}</div>
        </div>
      </div>
    `).join('');
    lBox.querySelectorAll('[data-lid]').forEach((el) => {
      el.addEventListener('click', () => {
        const lp = DAR_DATA.lightingPresets.find((x) => x.id === el.getAttribute('data-lid'));
        activeRoom().kelvinId = lp.id;
        DAR_PHOTO_STUDIO.setState({ kelvinTint: lp.tint });
        toast(`إضاءة ${lp.name} (${lp.kelvin}K)`);
        saveProject(true);
      });
    });

    // Decor catalog
    const dGrid = document.getElementById('decorCatalogGrid');
    dGrid.innerHTML = DAR_DATA.decorCatalog.map((d) => `
      <button class="decor-item" data-did="${d.id}">
        <span class="decor-emoji">${d.emoji}</span>
        <span class="decor-lbl">${d.name}</span>
      </button>
    `).join('');
    dGrid.querySelectorAll('[data-did]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const d = DAR_DATA.decorCatalog.find((x) => x.id === btn.getAttribute('data-did'));
        DAR_PHOTO_STUDIO.addDecor(d);
        setStudioToolUI('move');
        toast(`أُضيف "${d.name}" — اسحبه إلى موضعه المثالي`);
      });
    });

    // Kitchen material & checklists
    const kMat = document.getElementById('selKitchenMat');
    kMat.innerHTML = DAR_DATA.kitchenMaterials.map((m) => `<option value="${m.id}">${m.name} — ${m.note}</option>`).join('');
    kMat.addEventListener('change', () => { activeRoom().kitchenMaterial = kMat.value; saveProject(true); });

    renderChecklist('kitchenChecklistBox', DAR_DATA.kitchenChecklist, 'k_');
    renderChecklist('bathChecklistBox', DAR_DATA.bathroomSpecs, 'b_');
  }

  function renderChecklist(containerId, items, prefix) {
    const box = document.getElementById(containerId);
    box.innerHTML = items.map((it) => {
      const key = prefix + it.id;
      const done = !!project.checklists[key];
      return `
        <label class="check-item ${done ? 'done' : ''}">
          <input type="checkbox" data-chk="${key}" ${done ? 'checked' : ''} />
          <span>${it.text}</span>
        </label>
      `;
    }).join('');
    box.querySelectorAll('[data-chk]').forEach((chk) => {
      chk.addEventListener('change', () => {
        project.checklists[chk.getAttribute('data-chk')] = chk.checked;
        chk.closest('.check-item').classList.toggle('done', chk.checked);
        saveProject(true);
      });
    });
  }

  function setStudioToolUI(tool) {
    document.querySelectorAll('[data-stool]').forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-stool') === tool);
    });
    DAR_PHOTO_STUDIO.setState({ tool });
  }

  function renderConceptsStrip() {
    const r = activeRoom();
    const strip = document.getElementById('conceptsStrip');
    strip.innerHTML = DAR_DATA.styles.map((st) => `
      <div class="concept-card ${r.styleId === st.id ? 'active' : ''}" data-stid="${st.id}">
        <div class="concept-swatch-strip">
          ${st.palette.map((c) => `<span style="background:${c}"></span>`).join('')}
        </div>
        <div class="concept-body">
          <div class="concept-name">${st.name}</div>
          <div class="concept-meta">${st.desc}</div>
        </div>
      </div>
    `).join('');
    strip.querySelectorAll('[data-stid]').forEach((el) => {
      el.addEventListener('click', () => {
        const st = DAR_DATA.styles.find((s) => s.id === el.getAttribute('data-stid'));
        r.styleId = st.id;
        r.wallColor = st.wallColor;
        const lp = DAR_DATA.lightingPresets.find((l) => l.kelvin === st.kelvin) || DAR_DATA.lightingPresets[1];
        r.kelvinId = lp.id;
        DAR_PHOTO_STUDIO.setState({ wallColor: st.wallColor, kelvinTint: lp.tint });
        renderConceptsStrip();
        document.getElementById('styleDecorTipsBox').innerHTML = `<div><strong>أفكار ستايل "${st.name}":</strong> ${st.decorTips.join(' • ')}</div>`;
        toast(`✨ تم تطبيق نمط "${st.name}"`);
        saveProject(true);
      });
    });
  }

  function syncStudioToRoom() {
    const r = activeRoom();
    const m = DAR_CALC.roomMetrics(r);
    const lp = DAR_DATA.lightingPresets.find((l) => l.id === r.kelvinId) || DAR_DATA.lightingPresets[1];
    const st = DAR_DATA.styles.find((s) => s.id === r.styleId) || DAR_DATA.styles[0];

    document.getElementById('studioRoomHeading').textContent = `استوديو التصميم — ${r.name}`;
    document.getElementById('selKitchenMat').value = r.kitchenMaterial || 'quartz';
    document.getElementById('paintCalcHint').innerHTML = `تقدير الدهان للغرفة (${m.floorArea} م²): تحتاج تقريباً <strong>${m.paintLiters} لتر (${m.paintBuckets9L} جالون 9 لتر)</strong> لوجهين + <strong>${m.primerLiters} لتر سيلر</strong>.`;
    document.getElementById('lightingCalcHint').innerHTML = `الإضاءة القياسية المطلوبة: <strong>${m.totalLumens} لومن</strong> (${m.targetLux} لوكس) ≈ <strong>${m.spotlightCount} سبوت 9W</strong> بمسافة توزيع ~${m.spotSpacingM} م + <strong>${m.ledStripMeters} م</strong> شريط ليد مخفي.`;
    document.getElementById('styleDecorTipsBox').innerHTML = `<div><strong>أفكار ستايل "${st.name}":</strong> ${st.decorTips.join(' • ')}</div>`;

    DAR_PHOTO_STUDIO.clearPaintMask();
    DAR_PHOTO_STUDIO.setState({
      wallColor: r.wallColor || st.wallColor,
      wallTintStrength: r.wallTintStrength || 0.32,
      kelvinTint: lp.tint,
      decorItems: r.decorItems || []
    }, false);
    DAR_PHOTO_STUDIO.loadImage(r.image);
    renderConceptsStrip();
  }

  // ---------------- 3D Studio & 2D Floor Planner ----------------
  let currentPlanMode = '3d';

  function setPlannerMode(mode) {
    currentPlanMode = mode;
    document.querySelectorAll('[data-pmode]').forEach((b) => b.classList.toggle('active', b.getAttribute('data-pmode') === mode));
    document.getElementById('view3dPanel').classList.toggle('hidden', mode !== '3d');
    document.getElementById('view2dPanel').classList.toggle('hidden', mode !== '2d');
    const r = activeRoom();
    if (mode === '3d') {
      DAR_3D.setRoom(r);
    } else {
      DAR_PLANNER.setRoom(r);
    }
  }

  function syncPlannerToRoom() {
    const r = activeRoom();
    document.getElementById('plannerRoomHeading').textContent = `استوديو 3D والمخطط — ${r.name} (${r.length}×${r.width} م)`;
    DAR_PLANNER.setRoom(r);
    DAR_3D.setRoom(r);
    setPlannerMode(currentPlanMode);

    // Auto layout buttons by room type
    const autoBox = document.getElementById('autoLayoutBtns');
    if (r.type === 'kitchen') {
      autoBox.innerHTML = `
        <button class="btn btn-outline btn-sm" data-auto="l">حرف L</button>
        <button class="btn btn-outline btn-sm" data-auto="u">حرف U</button>
        <button class="btn btn-outline btn-sm" data-auto="island">مع جزيرة وسطية</button>
      `;
    } else if (r.type === 'bathroom') {
      autoBox.innerHTML = `
        <button class="btn btn-outline btn-sm" data-auto="shower">كابينة شاور زجاج</button>
        <button class="btn btn-outline btn-sm" data-auto="tub">بانيو مستقل</button>
      `;
    } else if (r.type === 'bedroom') {
      autoBox.innerHTML = `<button class="btn btn-outline btn-sm" data-auto="bed">توزيع ماستر قياسي</button>`;
    } else {
      autoBox.innerHTML = `<button class="btn btn-outline btn-sm" data-auto="living">توزيع معيشة مثالي</button>`;
    }
    autoBox.querySelectorAll('[data-auto]').forEach((btn) => {
      btn.addEventListener('click', () => {
        DAR_PLANNER.applyAutoLayout(btn.getAttribute('data-auto'));
        DAR_3D.setRoom(r);
        renderPlannerDiagnostics();
        saveProject(true);
        toast('✓ تم تطبيق التوزيع الهندسي المقترح وتحديث الـ 3D');
      });
    });

    // Furniture library
    const libKey = DAR_DATA.furnitureLibrary[r.type] ? r.type : 'living';
    const items = DAR_DATA.furnitureLibrary[libKey];
    const libGrid = document.getElementById('furnitureLibraryGrid');
    libGrid.innerHTML = items.map((it) => `
      <button class="decor-item" data-fid="${it.id}">
        <span class="decor-emoji">${it.icon}</span>
        <span class="decor-lbl">${it.name}</span>
        <div class="muted" style="font-size:9.5px">${it.w}×${it.h} سم</div>
      </button>
    `).join('');
    libGrid.querySelectorAll('[data-fid]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tmpl = items.find((x) => x.id === btn.getAttribute('data-fid'));
        DAR_PLANNER.addItem(tmpl);
        DAR_3D.setRoom(r);
        saveProject(true);
        toast(`✓ أُضيف "${tmpl.name}" في الـ 3D والمخطط`);
      });
    });

    renderPlannerDiagnostics();
  }

  function renderPlannerDiagnostics() {
    const warnings = DAR_PLANNER.checkDiagnostics();
    const box = document.getElementById('plannerDiagnostics');
    if (!warnings.length) {
      box.innerHTML = `<div class="alert-box">✓ التوزيع متوازن ولا يوجد تداخل بين قطع الأثاث أو خروج عن حدود الغرفة.</div>`;
      return;
    }
    box.innerHTML = warnings.map((w) => {
      if (typeof w === 'object') {
        return `<div class="alert-box ${w.type === 'ok' ? '' : 'warn'}">${w.text}</div>`;
      }
      return `<div class="alert-box warn">⚠️ ${w}</div>`;
    }).join('');
  }

  // ---------------- BOQ & Report ----------------
  function renderBOQ() {
    const selCurr = document.getElementById('selCurrency');
    if (!selCurr.options.length) {
      selCurr.innerHTML = Object.values(DAR_DATA.currencies).map((c) => `<option value="${c.code}">${c.name} (${c.symbol})</option>`).join('');
    }
    selCurr.value = project.currency || 'EGP';

    const r = activeRoom();
    const boq = DAR_CALC.estimateRoomBOQ(r, project.currency);

    let totalArea = 0, totalPaint = 0, totalSpots = 0, grandTotal = 0;
    const projRowsHtml = project.rooms.map((rm) => {
      const b = DAR_CALC.estimateRoomBOQ(rm, project.currency);
      const st = DAR_DATA.styles.find((s) => s.id === rm.styleId) || DAR_DATA.styles[0];
      totalArea += b.metrics.floorArea;
      totalPaint += b.metrics.paintLiters;
      totalSpots += b.metrics.spotlightCount;
      grandTotal += b.total;
      return `
        <tr>
          <td><strong>${rm.name}</strong></td>
          <td>${st.name}</td>
          <td>${b.metrics.floorArea} م²</td>
          <td><strong>${DAR_CALC.formatMoney(b.total, project.currency)}</strong></td>
        </tr>
      `;
    }).join('');

    document.getElementById('boqKpiStrip').innerHTML = `
      <div class="kpi-card"><div class="kpi-lbl">إجمالي المساحة</div><div class="kpi-val">${totalArea.toFixed(1)} م²</div></div>
      <div class="kpi-card"><div class="kpi-lbl">إجمالي الدهانات</div><div class="kpi-val">${totalPaint} لتر</div></div>
      <div class="kpi-card"><div class="kpi-lbl">إجمالي السبوتات</div><div class="kpi-val">${totalSpots} سبوت</div></div>
      <div class="kpi-card"><div class="kpi-lbl">الميزانية التقديرية</div><div class="kpi-val gold">${DAR_CALC.formatMoney(grandTotal, project.currency)}</div></div>
    `;

    document.getElementById('boqActiveRoomTitle').textContent = `مقايسة: ${r.name}`;
    document.getElementById('boqActiveRoomMeta').textContent = `${r.length} × ${r.width} × ${r.height} م • ${project.client ? 'العميل: ' + project.client : project.name}`;
    document.getElementById('boqRoomTotalBadge').textContent = DAR_CALC.formatMoney(boq.total, project.currency);

    document.getElementById('boqTableBody').innerHTML = boq.rows.map((row) => `
      <tr>
        <td><strong>${row.cat}</strong></td>
        <td>${row.item}</td>
        <td>${row.qty}</td>
        <td>${DAR_CALC.formatMoney(row.cost, project.currency)}</td>
      </tr>
    `).join('') + `
      <tr class="boq-total-row">
        <td colspan="3">الإجمالي التقديري للغرفة</td>
        <td>${DAR_CALC.formatMoney(boq.total, project.currency)}</td>
      </tr>
    `;

    document.getElementById('boqProjectBody').innerHTML = projRowsHtml + `
      <tr class="boq-total-row">
        <td colspan="3">الإجمالي الكلي للشقة</td>
        <td>${DAR_CALC.formatMoney(grandTotal, project.currency)}</td>
      </tr>
    `;
  }

  // ---------------- Bind All Events ----------------
  function downloadDataUrl(url, filename) {
    const a = document.createElement('a');
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
  }

  function init() {
    applyTheme(project.theme || 'light');
    initRoomTypeSelect();

    DAR_PHOTO_STUDIO.init(document.getElementById('studioCanvas'), (info) => {
      activeRoom().decorItems = info.decorItems;
      saveProject(true);
    });

    DAR_PLANNER.init(document.getElementById('plannerCanvas'), () => {
      DAR_3D.setRoom(activeRoom());
      renderPlannerDiagnostics();
      saveProject(true);
    });

    DAR_3D.init(document.getElementById('studio3dCanvas'));

    // Load cached online decor catalog immediately (works offline!)
    DAR_ONLINE.loadCachedCatalog();
    initStudioControls();
    const localVer = DAR_ONLINE.getLocalVersion();
    const verEl = document.getElementById('appVersionBadge');
    if (verEl) verEl.textContent = `v${localVer.name}`;
    const statStylesEl = document.getElementById('statStylesCount');
    if (statStylesEl) statStylesEl.textContent = `${DAR_DATA.styles.length} أنماط`;

    // Navigation buttons
    document.querySelectorAll('[data-nav]').forEach((btn) => {
      btn.addEventListener('click', () => goScreen(btn.getAttribute('data-nav')));
    });
    document.querySelectorAll('[data-go]').forEach((btn) => {
      btn.addEventListener('click', () => goScreen(btn.getAttribute('data-go')));
    });

    // Top bar
    document.getElementById('btnTheme').addEventListener('click', () => {
      applyTheme(project.theme === 'dark' ? 'light' : 'dark');
      saveProject(true);
    });
    document.getElementById('btnSaveCloud').addEventListener('click', () => saveProject(false));

    // Settings modal
    const setModal = document.getElementById('settingsModal');
    document.getElementById('btnSettings').addEventListener('click', () => {
      document.getElementById('setProjectName').value = project.name || '';
      document.getElementById('setClientName').value = project.client || '';
      document.getElementById('setAiKey').value = project.aiKey || '';
      setModal.classList.add('open');
    });
    document.getElementById('btnCloseSettings').addEventListener('click', () => setModal.classList.remove('open'));
    document.getElementById('btnSaveSettings').addEventListener('click', () => {
      project.name = document.getElementById('setProjectName').value.trim() || project.name;
      project.client = document.getElementById('setClientName').value.trim();
      project.aiKey = document.getElementById('setAiKey').value.trim();
      document.getElementById('projectNameLabel').textContent = project.name;
      saveProject(false);
      setModal.classList.remove('open');
    });

    // APK Guide modal
    const apkModal = document.getElementById('apkModal');
    document.getElementById('btnOpenApkGuide').addEventListener('click', () => apkModal.classList.add('open'));
    document.getElementById('btnCloseApk').addEventListener('click', () => apkModal.classList.remove('open'));

    // Capture inputs
    document.getElementById('inputCameraPhoto').addEventListener('change', (e) => { handlePhotoFile(e.target.files[0]); e.target.value = ''; });
    document.getElementById('inputGalleryPhoto').addEventListener('change', (e) => { handlePhotoFile(e.target.files[0]); e.target.value = ''; });
    document.getElementById('inputCameraVideo').addEventListener('change', (e) => { handleVideoFile(e.target.files[0]); e.target.value = ''; });
    document.getElementById('inputGalleryVideo').addEventListener('change', (e) => { handleVideoFile(e.target.files[0]); e.target.value = ''; });
    document.getElementById('inputMeasureFile').addEventListener('change', (e) => handleMeasurementsImport(e.target.files[0]));
    document.getElementById('inputFloorplan').addEventListener('change', (e) => {
      const f = e.target.files[0];
      if (!f) return;
      const rd = new FileReader();
      rd.onload = async (ev) => {
        activeRoom().floorplanImg = await resizeDataUrl(ev.target.result, 960);
        saveProject(true);
        toast('✓ تم إرفاق المخطط الهندسي وسيظهر خلفية شفافة في شاشة المخطط ٢D');
      };
      rd.readAsDataURL(f);
    });

    document.getElementById('btnUseSelectedFrame').addEventListener('click', () => {
      if (!extractedFrames[selectedFrameIdx]) return;
      activeRoom().image = extractedFrames[selectedFrameIdx].dataUrl;
      saveProject(true);
      renderCaptureForm();
      toast('✓ تم اعتماد اللقطة للغرفة الحالية');
    });

    document.getElementById('btnAddFrameAsRoom').addEventListener('click', () => {
      if (!extractedFrames[selectedFrameIdx]) return;
      const newRoom = {
        id: 'r_' + Date.now(),
        name: `غرفة من فيديو ${project.rooms.length + 1}`,
        type: 'living', length: 4.5, width: 3.8, height: 2.85,
        doors: 1, windows: 1, styleId: 'modern_warm', wallColor: '#EFE5D6',
        wallTintStrength: 0.3, kelvinId: '3000k', kitchenMaterial: 'quartz', kitchenLayout: 'l',
        image: extractedFrames[selectedFrameIdx].dataUrl, floorplanImg: null, decorItems: [], planItems: []
      };
      project.rooms.push(newRoom);
      project.activeRoomId = newRoom.id;
      saveProject(true);
      renderCaptureForm();
      toast('✓ تمت إضافة اللقطة كغرفة جديدة');
    });

    ['fRoomL', 'fRoomW'].forEach((id) => document.getElementById(id).addEventListener('input', updateLiveAreaBadge));

    document.getElementById('btnSaveRoomMeasures').addEventListener('click', () => {
      const r = activeRoom();
      r.name = document.getElementById('fRoomName').value.trim() || r.name;
      r.type = document.getElementById('fRoomType').value;
      r.length = Math.max(1, parseFloat(document.getElementById('fRoomL').value) || 4);
      r.width = Math.max(1, parseFloat(document.getElementById('fRoomW').value) || 3.5);
      r.height = Math.max(2.2, parseFloat(document.getElementById('fRoomH').value) || 2.85);
      r.doors = parseInt(document.getElementById('fRoomDoors').value, 10) || 0;
      r.windows = parseInt(document.getElementById('fRoomWindows').value, 10) || 0;
      saveProject(false);
      renderRoomsList();
    });

    function createNewRoom() {
      const type = document.getElementById('fRoomType')?.value || 'living';
      const tm = DAR_DATA.roomTypes.find((t) => t.id === type) || DAR_DATA.roomTypes[0];
      const r = {
        id: 'r_' + Date.now(),
        name: `${tm.name} ${project.rooms.length + 1}`,
        type, length: tm.defaultL, width: tm.defaultW, height: tm.defaultH,
        doors: 1, windows: 1, styleId: 'modern_warm', wallColor: '#EFE5D6',
        wallTintStrength: 0.3, kelvinId: '3000k', kitchenMaterial: 'quartz', kitchenLayout: 'l',
        image: DAR_SAMPLES.drawRoom(type === 'dining' || type === 'kids' ? 'living' : type),
        floorplanImg: null, decorItems: [], planItems: []
      };
      project.rooms.push(r);
      project.activeRoomId = r.id;
      saveProject(true);
      return r;
    }

    document.getElementById('btnAddNewRoom').addEventListener('click', () => {
      createNewRoom();
      renderCaptureForm();
      toast('✓ تمت إضافة غرفة جديدة');
    });
    document.getElementById('btnQuickNewRoom').addEventListener('click', () => {
      createNewRoom();
      goScreen('capture');
      toast('أدخل مقاسات الغرفة أو التقط صورتها');
    });
    document.getElementById('btnOpenRoomInStudio').addEventListener('click', () => goScreen('studio'));

    // Studio tools & tabs
    document.querySelectorAll('[data-stool]').forEach((btn) => {
      btn.addEventListener('click', () => setStudioToolUI(btn.getAttribute('data-stool')));
    });
    document.querySelectorAll('[data-stab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-stab]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        ['paint', 'lighting', 'decor', 'kb'].forEach((t) => {
          document.getElementById('stab-' + t).classList.toggle('hidden', t !== btn.getAttribute('data-stab'));
        });
      });
    });

    document.getElementById('chkAutoTint').addEventListener('change', (e) => DAR_PHOTO_STUDIO.setState({ autoTint: e.target.checked }));
    document.getElementById('rngTintStrength').addEventListener('input', (e) => {
      const v = Number(e.target.value);
      document.getElementById('lblTintStrength').textContent = v + '%';
      activeRoom().wallTintStrength = v / 100;
      DAR_PHOTO_STUDIO.setState({ wallTintStrength: v / 100 });
    });
    document.getElementById('rngBrushSize').addEventListener('input', (e) => {
      const v = Number(e.target.value);
      document.getElementById('lblBrushSize').textContent = v;
      DAR_PHOTO_STUDIO.setState({ brushSize: v }, false);
    });
    document.getElementById('inputCustomColor').addEventListener('input', (e) => {
      activeRoom().wallColor = e.target.value;
      DAR_PHOTO_STUDIO.setState({ wallColor: e.target.value });
    });
    document.getElementById('btnClearPaint').addEventListener('click', () => { DAR_PHOTO_STUDIO.clearPaintMask(); toast('تم مسح ضربات الفرشاة'); });

    document.getElementById('rngBright').addEventListener('input', (e) => {
      const v = Number(e.target.value);
      document.getElementById('lblBright').textContent = v + '%';
      DAR_PHOTO_STUDIO.setState({ brightness: v / 100 });
    });
    document.getElementById('rngContrast').addEventListener('input', (e) => {
      const v = Number(e.target.value);
      document.getElementById('lblContrast').textContent = v + '%';
      DAR_PHOTO_STUDIO.setState({ contrast: v / 100 });
    });
    document.getElementById('btnSpotMode').addEventListener('click', () => { setStudioToolUI('spot'); toast('اضغط في أي مكان على الصورة لإضافة سبوت مضيء'); });
    document.getElementById('btnClearSpots').addEventListener('click', () => DAR_PHOTO_STUDIO.clearSpots());

    document.getElementById('btnDecorGrow').addEventListener('click', () => DAR_PHOTO_STUDIO.scaleSelectedDecor(0.15));
    document.getElementById('btnDecorShrink').addEventListener('click', () => DAR_PHOTO_STUDIO.scaleSelectedDecor(-0.15));
    document.getElementById('btnDecorDel').addEventListener('click', () => {
      if (!DAR_PHOTO_STUDIO.removeSelectedDecor()) toast('حدد عنصراً أولاً من الصورة');
    });

    document.getElementById('btnExportDesign').addEventListener('click', () => {
      const url = DAR_PHOTO_STUDIO.exportSnapshot(false);
      downloadDataUrl(url, `dar-design-${activeRoom().name}.png`);
      toast('✓ تم حفظ صورة التصميم بدقة عالية');
    });

    // Planner & 3D mode buttons
    document.querySelectorAll('[data-pmode]').forEach((btn) => {
      btn.addEventListener('click', () => setPlannerMode(btn.getAttribute('data-pmode')));
    });
    document.querySelectorAll('[data-cam]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-cam]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        DAR_3D.setPreset(btn.getAttribute('data-cam'));
      });
    });
    document.getElementById('btn3dRotate').addEventListener('click', (e) => {
      const on = DAR_3D.toggleAutoRotate();
      e.target.classList.toggle('active', on);
    });
    document.getElementById('btn3dNight').addEventListener('click', (e) => {
      const on = DAR_3D.toggleNight();
      e.target.classList.toggle('active', on);
    });
    document.getElementById('btn3dZoomIn').addEventListener('click', () => DAR_3D.zoom(-0.22));
    document.getElementById('btn3dZoomOut').addEventListener('click', () => DAR_3D.zoom(0.22));

    let spotsOn = true, triOn = true;
    document.getElementById('btnToggleSpots').addEventListener('click', (e) => {
      spotsOn = !spotsOn;
      e.target.classList.toggle('active', spotsOn);
      DAR_PLANNER.setOverlays({ showSpotGrid: spotsOn });
    });
    document.getElementById('btnToggleTriangle').addEventListener('click', (e) => {
      triOn = !triOn;
      e.target.classList.toggle('active', triOn);
      DAR_PLANNER.setOverlays({ showTriangle: triOn });
    });
    document.getElementById('btnRotatePlanItem').addEventListener('click', () => {
      DAR_PLANNER.rotateSelected();
      DAR_3D.setRoom(activeRoom());
    });
    document.getElementById('btnDeletePlanItem').addEventListener('click', () => {
      DAR_PLANNER.deleteSelected();
      DAR_3D.setRoom(activeRoom());
    });
    document.getElementById('btnExportPlan').addEventListener('click', () => {
      const url = currentPlanMode === '3d' ? DAR_3D.exportPNG() : DAR_PLANNER.exportPNG();
      downloadDataUrl(url, `dar-${currentPlanMode}-${activeRoom().name}.png`);
      toast(`✓ تم حفظ صورة ${currentPlanMode === '3d' ? 'المجسم 3D' : 'المخطط الهندسي'}`);
    });

    // Online Sync, Self-Update & Gemini AI Designer
    async function runCatalogSync(manual = false) {
      const badge = document.getElementById('onlineStatusBadge');
      const box = document.getElementById('onlineAnnouncementBox');
      if (manual) badge.textContent = 'جاري التحديث...';
      const res = await DAR_ONLINE.syncCatalog();
      if (res.ok) {
        badge.textContent = `متصل • كتالوج ${res.version}`;
        badge.className = 'badge sage';
        if (res.announcement) box.textContent = res.announcement;
        initStudioControls();
        renderConceptsStrip();
        const stEl = document.getElementById('statStylesCount');
        if (stEl) stEl.textContent = `${DAR_DATA.styles.length} أنماط`;
        if (manual) toast(res.added > 0 ? `✓ تمت إضافة ${res.added} تصميم وديكور جديد من الإنترنت!` : '✓ لديك أحدث ديكورات وتصاميم بالفعل');
      } else {
        badge.textContent = res.offline ? 'وضع بدون إنترنت' : 'تعذر التحديث';
        badge.className = 'badge terra';
        if (manual) toast(res.msg || 'تعذر الاتصال بالإنترنت');
      }
    }

    async function runUpdateCheck(manual = false) {
      const res = await DAR_ONLINE.checkForUpdate();
      if (!res.ok) {
        if (manual) toast('تعذر التحقق من التحديثات — تأكد من الاتصال بالإنترنت');
        return;
      }
      if (res.hasUpdate && res.remote) {
        const updModal = document.getElementById('updateModal');
        document.getElementById('updTitle').textContent = res.remote.title || `تحديث جديد v${res.remote.versionName}`;
        const notes = Array.isArray(res.remote.notes)
          ? res.remote.notes.map((n) => `<li>${n}</li>`).join('')
          : '';
        document.getElementById('updBody').innerHTML = `
          <p style="margin-top:0">إصدارك الحالي: <strong>v${res.local.name}</strong> ← الإصدار الجديد: <strong>v${res.remote.versionName}</strong></p>
          <ul style="padding-inline-start:18px;margin:8px 0">${notes}</ul>
        `;
        document.getElementById('btnDownloadUpdate').onclick = () => {
          DAR_ONLINE.openExternal(res.remote.apkDownloadUrl || 'https://github.com/elyassien-Ahmed/Dar-design-android/actions');
        };
        updModal.classList.add('open');
      } else if (manual) {
        toast(`✓ التطبيق محدث لأحدث إصدار (v${res.local.name})`);
      }
    }

    document.getElementById('btnSyncDecorOnline').addEventListener('click', () => runCatalogSync(true));
    document.getElementById('btnCheckAppUpdate').addEventListener('click', () => runUpdateCheck(true));
    document.getElementById('btnCloseUpdate').addEventListener('click', () => document.getElementById('updateModal').classList.remove('open'));

    document.getElementById('btnAskAiDesigner').addEventListener('click', async () => {
      const out = document.getElementById('aiDesignerResult');
      out.textContent = 'جاري التواصل مع مهندس الذكاء الاصطناعي عبر الإنترنت...';
      const res = await DAR_ONLINE.askGeminiDesigner(activeRoom(), project.aiKey);
      if (res.ok) {
        out.textContent = res.text;
        toast('✓ وصل اقتراح المصمم الذكي لغرفتك');
      } else {
        out.textContent = res.msg;
        toast(res.msg);
      }
    });

    // Run soft background sync & update check on launch
    runCatalogSync(false);
    setTimeout(() => runUpdateCheck(false), 1800);

    // BOQ actions
    document.getElementById('selCurrency').addEventListener('change', (e) => {
      project.currency = e.target.value;
      saveProject(true);
      renderBOQ();
    });
    document.getElementById('btnPrintReport').addEventListener('click', () => window.print());
    document.getElementById('btnExportJSON').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(project, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      downloadDataUrl(url, 'dar-design-project.json');
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      toast('✓ تم تصدير ملف المشروع');
    });
    document.getElementById('inputImportJSON').addEventListener('change', (e) => {
      const f = e.target.files[0];
      if (!f) return;
      const rd = new FileReader();
      rd.onload = (ev) => {
        try {
          const parsed = JSON.parse(ev.target.result);
          if (parsed && Array.isArray(parsed.rooms)) {
            project = parsed;
            saveProject(false);
            renderHome(); renderBOQ();
          }
        } catch (_) { toast('ملف JSON غير صالح'); }
      };
      rd.readAsText(f);
    });

    // Detect optional local Python server sync
    fetch('/api/health').then((r) => r.ok ? r.json() : null).then((data) => {
      if (data && data.ok) {
        serverAvailable = true;
        document.getElementById('serverSyncStatus').innerHTML = `وضع العمل: <strong>متصل بخادم دار ديزاين المحلي</strong> (حفظ تلقائي في SQLite + متاح لهاتف الأندرويد على Wi-Fi)`;
      }
    }).catch(() => {});

    // Register Service Worker for Android PWA offline install
    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredInstallPrompt = e;
      const btn = document.getElementById('btnInstallPwa');
      if (btn) {
        btn.style.display = 'inline-flex';
        btn.onclick = () => {
          deferredInstallPrompt.prompt();
          deferredInstallPrompt = null;
          btn.style.display = 'none';
        };
      }
    });

    renderHome();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
