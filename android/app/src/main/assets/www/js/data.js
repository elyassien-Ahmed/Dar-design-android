/* ================================================================
   DAR Design Studio — Designer Knowledge Base & Presets
   ================================================================ */

window.DAR_DATA = {
  currencies: {
    EGP: { code: 'EGP', symbol: 'ج.م', name: 'جنيه مصري', rateFromUSD: 49.5 },
    SAR: { code: 'SAR', symbol: 'ر.س', name: 'ريال سعودي', rateFromUSD: 3.75 },
    AED: { code: 'AED', symbol: 'د.إ', name: 'درهم إماراتي', rateFromUSD: 3.67 },
    USD: { code: 'USD', symbol: '$', name: 'دولار أمريكي', rateFromUSD: 1.0 }
  },

  roomTypes: [
    { id: 'living', name: 'ريسبشن / معيشة', icon: '🛋️', targetLux: 180, defaultL: 5.4, defaultW: 4.2, defaultH: 2.9, tileWaste: 10 },
    { id: 'bedroom', name: 'غرفة نوم ماستر', icon: '🛏️', targetLux: 140, defaultL: 4.5, defaultW: 3.8, defaultH: 2.85, tileWaste: 10 },
    { id: 'kitchen', name: 'مطبخ', icon: '🍳', targetLux: 380, defaultL: 3.8, defaultW: 2.8, defaultH: 2.8, tileWaste: 12 },
    { id: 'bathroom', name: 'حمام', icon: '🛁', targetLux: 260, defaultL: 2.6, defaultW: 2.1, defaultH: 2.75, tileWaste: 15 },
    { id: 'dining', name: 'سفرة / طعام', icon: '🍽️', targetLux: 220, defaultL: 4.0, defaultW: 3.6, defaultH: 2.9, tileWaste: 10 },
    { id: 'kids', name: 'غرفة أطفال', icon: '🧸', targetLux: 200, defaultL: 3.8, defaultW: 3.4, defaultH: 2.85, tileWaste: 10 }
  ],

  styles: [
    {
      id: 'modern_warm',
      name: 'مودرن دافئ',
      desc: 'خشب جوز، بيج دافئ، نحاس مصقول وإضاءة 3000K ناعمة',
      palette: ['#EFE8DC', '#8C6E54', '#C6964B', '#2E2620'],
      wallColor: '#EFE8DC',
      accentColor: '#8C6E54',
      metalColor: '#C6964B',
      kelvin: 3000,
      finish: 'مطفي حريري (Eggshell)',
      decorTips: ['بديل خشب طولي خلف التلفاز أو السرير', 'ستائر كتان من السقف للأرض بلون أبيض مكسور', 'إضاءة مخفية (LED Strip) داخل الجبس بورد'],
      budgetMultiplier: 1.0
    },
    {
      id: 'neoclassic',
      name: 'نيوكلاسيك فاخر',
      desc: 'بانوهات جدران، رخام كلكتا، تفاصيل ذهبية وثريات كريستال',
      palette: ['#F4F1EC', '#C9BFA9', '#B99249', '#24201C'],
      wallColor: '#F4F1EC',
      accentColor: '#D6CEBF',
      metalColor: '#B99249',
      kelvin: 3000,
      finish: 'نصف مطفي فاخر (Silk)',
      decorTips: ['بانوهات حوائط (Wall Moulding) متماثلة بعرض 4 سم', 'بديل رخام عروق ذهبية مع فواصل ستانلس', 'أباجورات جانبية وثريا مودرن كلاسيك بوسط السقف'],
      budgetMultiplier: 1.35
    },
    {
      id: 'minimal_japandi',
      name: 'جاباندي مينيمال',
      desc: 'هدوء بصري، بلوط فاتح، درجات الشوفان والزيتوني الخافت',
      palette: ['#EAE4DA', '#B8A890', '#6E7C6B', '#3B3630'],
      wallColor: '#EAE4DA',
      accentColor: '#C6B8A2',
      metalColor: '#6E7C6B',
      kelvin: 3000,
      finish: 'مطفي ناعم (Matte)',
      decorTips: ['تقليل القطع والاعتماد على خطوط منخفضة وأنيقة', 'نباتات داخلية مثل أوليف أو فيكس ليراتا', 'إضاءة دافئة موجهة غير مباشرة بدون وهج'],
      budgetMultiplier: 0.92
    },
    {
      id: 'industrial',
      name: 'إندستريال عصري',
      desc: 'ميكروسمنت رمادي، حديد أسود مطفي، خشب خام وإضاءة تراك',
      palette: ['#D7D5D0', '#7D7B78', '#B86A43', '#232325'],
      wallColor: '#C9C6C0',
      accentColor: '#5B5956',
      metalColor: '#2B2B2E',
      kelvin: 4000,
      finish: 'ملمس خرساني / مطفي (Microcement)',
      decorTips: ['قضبان إضاءة Track Light باللون الأسود المطفي', 'أرفف خشبية خام مع هياكل حديدية مفتوحة', 'لوحات تجريدية بمساحات جريئة وإطارات سوداء'],
      budgetMultiplier: 1.08
    },
    {
      id: 'coastal_sage',
      name: 'ساحلي زيتوني',
      desc: 'درجات السيج الأخضر مع أبيض رملي وروتان طبيعي منعش',
      palette: ['#F2EFE8', '#9BAE9E', '#C9A97E', '#3A4A3E'],
      wallColor: '#EDF0EA',
      accentColor: '#9BAE9E',
      metalColor: '#C9A97E',
      kelvin: 4000,
      finish: 'قابل للغسيل (Washable Eggshell)',
      decorTips: ['سجاد جوت أو منسوجات طبيعية خفيفة', 'ديكورات خوص أو روتان مع لمسات سيراميك مطفي', 'أقصى استغلال للإضاءة الطبيعية النهارية'],
      budgetMultiplier: 0.95
    },
    {
      id: 'royal_marble',
      name: 'رخامي ملكي',
      desc: 'تباين درامي بين الفحمي الداكن والرخام الأبيض والعسل الذهبي',
      palette: ['#2F2B28', '#ECE7DF', '#C99A4E', '#171513'],
      wallColor: '#E5DFD6',
      accentColor: '#3A3531',
      metalColor: '#C99A4E',
      kelvin: 2700,
      finish: 'ساتان فاخر (Satin)',
      decorTips: ['حائط رئيسي بورسلين أو بديل رخام مقاس كبير 120×240', 'بروفايل ليد عمودي جانبي يبرز الملمس', 'مرايا برونزية مدخنة تزيد من عمق الفراغ'],
      budgetMultiplier: 1.5
    }
  ],

  paintSwatches: [
    { name: 'أبيض ألاباستر', code: 'DAR-101', hex: '#F4F1EA', finish: 'مطفي', usage: 'جدران رئيسية' },
    { name: 'كريمي دافئ', code: 'DAR-104', hex: '#EFE5D6', finish: 'حريري', usage: 'معيشة ونوم' },
    { name: 'بيج شوفان', code: 'DAR-112', hex: '#E1D4C0', finish: 'حريري', usage: 'كل الغرف' },
    { name: 'جريج رملي', code: 'DAR-203', hex: '#CFC6B9', finish: 'مطفي', usage: 'نيوكلاسيك ومودرن' },
    { name: 'رمادي حمام', code: 'DAR-210', hex: '#B4B0A8', finish: 'مقاوم للرطوبة', usage: 'حمام ومطبخ' },
    { name: 'زيتوني هادئ', code: 'DAR-305', hex: '#8F9E8E', finish: 'حريري', usage: 'حائط مميز / مطبخ' },
    { name: 'تيراكوتا ناعم', code: 'DAR-408', hex: '#BE7A5F', finish: 'مطفي', usage: 'حائط مميز' },
    { name: 'أزرق سماوي', code: 'DAR-502', hex: '#8AA4B5', finish: 'قابل للغسيل', usage: 'حمام / أطفال' },
    { name: 'كافيه لاتيه', code: 'DAR-601', hex: '#A48D75', finish: 'ساتان', usage: 'غرفة نوم / سفرة' },
    { name: 'فحمي أنيق', code: 'DAR-709', hex: '#3D3935', finish: 'مطفي عميق', usage: 'أكسنت درامي' }
  ],

  palettes603010: [
    { name: 'دفء الصحراء', colors: ['#F2ECE1', '#BFA88B', '#B88A44'] },
    { name: 'هدوء الزيتون', colors: ['#F1F1EC', '#8FA08D', '#C17A54'] },
    { name: 'رخام كلكتا', colors: ['#F5F4F0', '#504C48', '#C9A155'] },
    { name: 'نسيم البحر', colors: ['#F4F6F7', '#7E9AAC', '#C99D6C'] },
    { name: 'شيكولاتة ونحاس', colors: ['#ECE4D9', '#6B5241', '#D0A259'] },
    { name: 'مينيمال حجر', colors: ['#EAE7E2', '#9A9690', '#2E2B28'] }
  ],

  lightingPresets: [
    { id: '2700k', name: 'دافئ رومانسي', kelvin: 2700, tint: 'rgba(255, 178, 92, 0.24)', desc: 'مثالي لغرف النوم والريسبشن المسائي' },
    { id: '3000k', name: 'ورم وايت (الأكثر طلباً)', kelvin: 3000, tint: 'rgba(255, 206, 138, 0.16)', desc: 'يبرز دفء الخشب والدهانات البيج' },
    { id: '4000k', name: 'نهاري متعادل', kelvin: 4000, tint: 'rgba(255, 248, 232, 0.08)', desc: 'مثالي للمطابخ والحمامات ومناطق العمل' },
    { id: '5000k', name: 'أبيض صافي', kelvin: 5000, tint: 'rgba(220, 238, 255, 0.12)', desc: 'إضاءة واضحة للمكاتب وغرف الملابس' },
    { id: '6500k', name: 'بارد قوي', kelvin: 6500, tint: 'rgba(182, 214, 255, 0.19)', desc: 'غير مفضل للصالات؛ للمخازن والخدمات' }
  ],

  decorCatalog: [
    { id: 'wood_slats', name: 'بديل خشب', emoji: '🪵', drawType: 'wood_slats', pricePerSqmUSD: 38 },
    { id: 'marble_panel', name: 'بديل رخام', emoji: '🪨', drawType: 'marble_panel', pricePerSqmUSD: 44 },
    { id: 'art_frame', name: 'لوحة فنية', emoji: '🖼️', drawType: 'art_frame', pricePerUnitUSD: 55 },
    { id: 'round_mirror', name: 'مرآة ليد', emoji: '🪞', drawType: 'mirror', pricePerUnitUSD: 95 },
    { id: 'pendant_light', name: 'نجفة معلقة', emoji: '💡', drawType: 'pendant', pricePerUnitUSD: 120 },
    { id: 'indoor_plant', name: 'نبات داخلي', emoji: '🌿', drawType: 'plant', pricePerUnitUSD: 35 },
    { id: 'curtain', name: 'ستارة كتان', emoji: '🪟', drawType: 'curtain', pricePerUnitUSD: 110 },
    { id: 'sconce', name: 'أبليك جداري', emoji: '🕯️', drawType: 'sconce', pricePerUnitUSD: 42 },
    { id: 'bookshelf', name: 'رف ديكوري', emoji: '📚', drawType: 'shelf', pricePerUnitUSD: 68 }
  ],

  furnitureLibrary: {
    living: [
      { id: 'sofa_3', name: 'كنبة 3 مقاعد', w: 220, h: 95, color: '#8C7B6B', icon: '🛋️', priceUSD: 520 },
      { id: 'sofa_l', name: 'ركنة L-Shape', w: 280, h: 175, color: '#7D6D5E', icon: '🛋️', priceUSD: 820 },
      { id: 'armchair', name: 'فوتيه', w: 80, h: 80, color: '#A68868', icon: '🪑', priceUSD: 190 },
      { id: 'coffee_tbl', name: 'ترابيزة قهوة', w: 120, h: 65, color: '#5A4738', icon: '☕', priceUSD: 145 },
      { id: 'tv_unit', name: 'مكتبة TV', w: 210, h: 42, color: '#4B3C30', icon: '📺', priceUSD: 280 },
      { id: 'rug', name: 'سجادة', w: 260, h: 180, color: '#C9BEA9', icon: '🧶', isFloor: true, priceUSD: 165 }
    ],
    bedroom: [
      { id: 'bed_king', name: 'سرير كينج', w: 195, h: 215, color: '#9D8C7A', icon: '🛏️', priceUSD: 580 },
      { id: 'nightstand', name: 'كومود', w: 52, h: 45, color: '#6E5A47', icon: '🧰', priceUSD: 75 },
      { id: 'wardrobe', name: 'دولاب ملابس', w: 220, h: 62, color: '#5B4C3E', icon: '🚪', priceUSD: 640 },
      { id: 'dresser', name: 'تسريحة', w: 120, h: 48, color: '#7E6A58', icon: '🪞', priceUSD: 240 },
      { id: 'bench', name: 'بانكيت', w: 140, h: 42, color: '#B09C85', icon: '🛋️', priceUSD: 130 }
    ],
    dining: [
      { id: 'dining_6', name: 'سفرة 6 أفراد', w: 190, h: 100, color: '#6D5542', icon: '🍽️', priceUSD: 610 },
      { id: 'dining_8', name: 'سفرة 8 أفراد', w: 240, h: 110, color: '#5D4635', icon: '🍽️', priceUSD: 790 },
      { id: 'buffet', name: 'بوفيه', w: 180, h: 48, color: '#4F3E30', icon: '🗄️', priceUSD: 340 }
    ],
    kids: [
      { id: 'bed_single', name: 'سرير فردي', w: 110, h: 200, color: '#8AA4B5', icon: '🛏️', priceUSD: 280 },
      { id: 'desk', name: 'مكتب مذاكرة', w: 120, h: 60, color: '#B8A084', icon: '📚', priceUSD: 175 },
      { id: 'wardrobe_s', name: 'دولاب أطفال', w: 150, h: 55, color: '#9CAE9D', icon: '🚪', priceUSD: 390 }
    ],
    kitchen: [
      { id: 'k_sink', name: 'حوض المطبخ', w: 85, h: 60, color: '#6FA3BD', icon: '🚰', role: 'sink', priceUSD: 240 },
      { id: 'k_stove', name: 'بوتاجاز / فرن', w: 90, h: 62, color: '#3F3C3A', icon: '🔥', role: 'stove', priceUSD: 490 },
      { id: 'k_fridge', name: 'ثلاجة', w: 85, h: 75, color: '#B8BEC2', icon: '🧊', role: 'fridge', priceUSD: 680 },
      { id: 'k_counter', name: 'وحدة تخزين', w: 120, h: 60, color: '#9E8568', icon: '🗄️', priceUSD: 340 },
      { id: 'k_island', name: 'جزيرة مطبخ', w: 170, h: 85, color: '#7D6B58', icon: '🏝️', priceUSD: 620 }
    ],
    bathroom: [
      { id: 'b_shower', name: 'كابينة شاور', w: 110, h: 90, color: '#83B4CA', icon: '🚿', priceUSD: 460 },
      { id: 'b_tub', name: 'بانيو مستقل', w: 165, h: 78, color: '#D7E5EA', icon: '🛁', priceUSD: 590 },
      { id: 'b_vanity', name: 'وحدة حوض', w: 95, h: 52, color: '#8F7A65', icon: '🧼', priceUSD: 310 },
      { id: 'b_wc', name: 'مرحاض معلق', w: 42, h: 60, color: '#E8EBEF', icon: '🚽', priceUSD: 290 },
      { id: 'b_washer', name: 'غسالة', w: 62, h: 62, color: '#C6CCD1', icon: '🧺', priceUSD: 420 }
    ]
  },

  kitchenMaterials: [
    { id: 'quartz', name: 'كوارتز صناعي فاخر', priceSqmUSD: 145, note: 'مضاد للبقع والخدش — الأفضل عملياً' },
    { id: 'granite', name: 'جرانيت طبيعي', priceSqmUSD: 95, note: 'يتحمل الحرارة العالية واقتصادي' },
    { id: 'marble', name: 'رخام طبيعي', priceSqmUSD: 165, note: 'فخامة عالية لكنه يحتاج عزل سنوي' },
    { id: 'corian', name: 'كوريان بدون فواصل', priceSqmUSD: 155, note: 'مظهر انسيابي مدمج مع الحوض' }
  ],

  bathroomSpecs: [
    { id: 'waterproof', text: 'عزل مائي أسمنتي/بيتوميني للأرضية وارتفاع 30 سم بالحوائط + اختبار غمر 48 ساعة' },
    { id: 'wet_dry', text: 'فصل المنطقة الرطبة (الشاور) بزجاج سيكوريت 10 مم أو درجة بسيطة 2 سم' },
    { id: 'slope', text: 'عمل ميول الأرضية بنسبة 1–1.5% باتجاه البيبة لمنع تجمع المياه' },
    { id: 'ip_light', text: 'استخدام كشافات وإضاءة مرآة مقاومة للرطوبة بمعيار IP44 على الأقل (IP65 داخل الشاور)' },
    { id: 'vent', text: 'تركيب شفاط مناسب للتهوية وتأمين ارتفاع الحوض 85 سم عن مستوى البلاط' },
    { id: 'niche', text: 'تنفيذ تجويف جداري (Niche) داخل الشاور مع شريط ليد ووتربروف خفي' }
  ],

  kitchenChecklist: [
    { id: 'triangle', text: 'ضبط مثلث العمل (حوض - بوتاجاز - ثلاجة) بمحيط مثالي بين 4 م و 7.9 م' },
    { id: 'counter_h', text: 'ارتفاع الكاونتر القياسي 90 سم وعمقه 60 سم وارتفاع الخزائن العلوية 55–60 سم أعلاه' },
    { id: 'under_led', text: 'تأسيس بروفايل ليد 4000K أسفل الوحدات العلوية لإضاءة منطقة التقطيع والطبخ' },
    { id: 'outlets', text: 'توزيع أفياش كهرباء محمية على ارتفاع 110–120 سم بعيداً عن الحوض بـ 60 سم' },
    { id: 'vent_hood', text: 'تمديد دكت الشفاط الخارجي بقطر 15 سم مع مراعاة قصر المسار لتقليل الضوضاء' }
  ],

  lightingTips: [
    'استخدم 3 طبقات إضاءة: عامة (سبوتات)، وظيفية (أبليكات/مطبخ)، ومزاجية (مخفية/نجف).',
    'المسافة المثالية بين السبوتات في السقف تساوي تقريباً نصف ارتفاع الغرفة (1.2 إلى 1.5 م).',
    'تجنب الإضاءة الزرقاء 6500K في غرف النوم والريسبشن لأنها تقلل الإحساس بالفخامة والراحة.',
    'في الحمامات والمطابخ اختر مؤشر وضوح ألوان CRI ≥ 90 لتظهر ألوان الرخام والدهانات بدقة.'
  ]
};
