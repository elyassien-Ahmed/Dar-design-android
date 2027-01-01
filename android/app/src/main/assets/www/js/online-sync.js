/* ================================================================
   DAR Design Studio — Online Sync, Self-Update & Gemini AI Module
   1. Connects to the internet to fetch fresh styles, paint palettes,
      decorations & trends (cached locally for offline use too!)
   2. Checks for newer APK versions & triggers in-app update banner
   3. Connects to Gemini AI API (when user adds a key in Settings)
      for bespoke room-by-room Arabic interior design proposals!
   ================================================================ */

window.DAR_ONLINE = (function () {
  const CATALOG_CACHE_KEY = 'dar_online_catalog_cache_v2';
  const VERSION_URL = 'https://raw.githubusercontent.com/elyassien-Ahmed/Dar-design-android/main/online/version.json';
  const DEFAULT_CATALOG_URL = 'https://raw.githubusercontent.com/elyassien-Ahmed/Dar-design-android/main/online/catalog.json';

  const FALLBACK_VERSION = { code: 3, name: '2.0.0' };

  function getLocalVersion() {
    try {
      if (window.AndroidBridge && typeof window.AndroidBridge.getAppVersionCode === 'function') {
        return {
          code: window.AndroidBridge.getAppVersionCode(),
          name: window.AndroidBridge.getAppVersionName()
        };
      }
    } catch (_) {}
    return FALLBACK_VERSION;
  }

  function isOnline() {
    try {
      if (window.AndroidBridge && typeof window.AndroidBridge.isNetworkAvailable === 'function') {
        return !!window.AndroidBridge.isNetworkAvailable();
      }
    } catch (_) {}
    return navigator.onLine !== false;
  }

  function openExternal(url) {
    try {
      if (window.AndroidBridge && typeof window.AndroidBridge.openExternalUrl === 'function') {
        window.AndroidBridge.openExternalUrl(url);
        return;
      }
    } catch (_) {}
    window.open(url, '_blank', 'noopener');
  }

  function mergeCatalog(cat) {
    if (!cat || typeof cat !== 'object' || !window.DAR_DATA) return 0;
    let added = 0;

    if (Array.isArray(cat.styles)) {
      cat.styles.forEach((st) => {
        if (st && st.id && !DAR_DATA.styles.some((x) => x.id === st.id)) {
          DAR_DATA.styles.push(st);
          added++;
        }
      });
    }
    if (Array.isArray(cat.paintSwatches)) {
      cat.paintSwatches.forEach((sw) => {
        if (sw && sw.code && !DAR_DATA.paintSwatches.some((x) => x.code === sw.code)) {
          DAR_DATA.paintSwatches.push(sw);
          added++;
        }
      });
    }
    if (Array.isArray(cat.palettes603010)) {
      cat.palettes603010.forEach((p) => {
        if (p && p.name && !DAR_DATA.palettes603010.some((x) => x.name === p.name)) {
          DAR_DATA.palettes603010.push(p);
          added++;
        }
      });
    }
    if (Array.isArray(cat.decorCatalog)) {
      cat.decorCatalog.forEach((d) => {
        if (d && d.id && !DAR_DATA.decorCatalog.some((x) => x.id === d.id)) {
          DAR_DATA.decorCatalog.push(d);
          added++;
        }
      });
    }
    if (Array.isArray(cat.lightingTips)) {
      cat.lightingTips.forEach((tip) => {
        if (typeof tip === 'string' && !DAR_DATA.lightingTips.includes(tip)) {
          DAR_DATA.lightingTips.push(tip);
          added++;
        }
      });
    }
    return added;
  }

  function loadCachedCatalog() {
    try {
      const raw = localStorage.getItem(CATALOG_CACHE_KEY);
      if (!raw) return null;
      const cat = JSON.parse(raw);
      mergeCatalog(cat);
      return cat;
    } catch (_) {
      return null;
    }
  }

  async function fetchJsonWithTimeout(url, timeoutMs = 8000) {
    const controller = new AbortController();
    const t = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const sep = url.includes('?') ? '&' : '?';
      const resp = await fetch(url + sep + 't=' + Date.now(), {
        method: 'GET',
        cache: 'no-store',
        signal: controller.signal
      });
      if (!resp.ok) throw new Error('HTTP ' + resp.status);
      return await resp.json();
    } finally {
      clearTimeout(t);
    }
  }

  async function syncCatalog(customUrl) {
    if (!isOnline()) {
      return { ok: false, offline: true, msg: 'لا يوجد اتصال بالإنترنت — تم استخدام الكتالوج المحفوظ محلياً.' };
    }
    try {
      const cat = await fetchJsonWithTimeout(customUrl || DEFAULT_CATALOG_URL);
      const added = mergeCatalog(cat);
      try { localStorage.setItem(CATALOG_CACHE_KEY, JSON.stringify(cat)); } catch (_) {}
      return {
        ok: true,
        added,
        version: cat.catalogVersion || 'online',
        announcement: cat.announcement || ''
      };
    } catch (err) {
      return { ok: false, error: err.message || 'fetch_failed', msg: 'تعذر جلب التحديثات أونلاين حالياً.' };
    }
  }

  async function checkForUpdate() {
    const local = getLocalVersion();
    if (!isOnline()) {
      return { ok: false, offline: true, local, hasUpdate: false };
    }
    try {
      const remote = await fetchJsonWithTimeout(VERSION_URL);
      const hasUpdate = Number(remote.versionCode || 0) > Number(local.code || 0);
      return { ok: true, local, remote, hasUpdate };
    } catch (err) {
      return { ok: false, local, hasUpdate: false, error: err.message };
    }
  }

  async function askGeminiDesigner(room, apiKey) {
    if (!apiKey) {
      return { ok: false, msg: 'أضف مفتاح Gemini API من نافذة الإعدادات أولاً.' };
    }
    if (!isOnline()) {
      return { ok: false, msg: 'لا يوجد اتصال بالإنترنت لاستخدام المصمم الذكي.' };
    }

    const typeObj = DAR_DATA.roomTypes.find((t) => t.id === room.type) || DAR_DATA.roomTypes[0];
    const styleObj = DAR_DATA.styles.find((s) => s.id === room.styleId) || DAR_DATA.styles[0];
    const prompt = [
      `أنت مهندس ديكور داخلي محترف تتحدث باللغة العربية المصرية المبسطة والراقية.`,
      `صمّم لي الغرفة التالية بالتفصيل العملي:`,
      `- اسم الغرفة: ${room.name} (${typeObj.name})`,
      `- المقاسات: طول ${room.length} م × عرض ${room.width} م × ارتفاع ${room.height} م`,
      `- النمط المفضل: ${styleObj.name}`,
      `- لون الحائط المختار: ${room.wallColor}`,
      `أريد منك: 1) فكرة توزيع الفرش، 2) أفضل ألوان دهانات متناسقة (60-30-10)، 3) خطة الإضاءة بالكلفن وعدد السبوتات، 4) ديكورات عصرية (بديل خشب/رخام/ستائر/مرايا)، 5) نصيحة خاصة لو مطبخ أو حمام. اجعل الرد منظم ومختصر في نقاط واضحة.`
    ].join('\n');

    try {
      const resp = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { temperature: 0.7, maxOutputTokens: 700 }
          })
        }
      );
      if (!resp.ok) throw new Error('HTTP ' + resp.status);
      const data = await resp.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      if (!text) throw new Error('empty_response');
      return { ok: true, text };
    } catch (err) {
      return { ok: false, msg: 'تعذر الاتصال بخدمة Gemini AI — تأكد من صحة المفتاح والإنترنت (' + err.message + ')' };
    }
  }

  return {
    getLocalVersion,
    isOnline,
    openExternal,
    loadCachedCatalog,
    syncCatalog,
    checkForUpdate,
    askGeminiDesigner
  };
})();
