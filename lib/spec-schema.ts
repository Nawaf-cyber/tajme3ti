/**
 * ============ ما الذي يجب أن تحمله كل قطعة؟ ============
 *
 * الكتالوج نما بلا عقدٍ مكتوب، فتفاوتت الفئات تفاوتاً حاداً:
 *
 *   التخزين  ٤٢ قطعة ·  ٦ مفاتيح · **٦ شاملة**   ← النموذج
 *   الكيس    ٢٧ قطعة · ٢٢ مفتاحاً · **٢ شاملان**  ← وثمانيةٌ على قطعةٍ واحدة
 *
 * والنتيجة أن جدول المقارنة يعرض قائمتين متجاورتين لا مقارنة. فهذا الملف
 * هو العقد: ما تلتزم به كل فئة، وما يبقى حرّاً.
 *
 * ============ المعيار: «هل تُقارَن؟» لا «هل مهمّة؟» ============
 *
 * الأخير ذوقيّ يُتجادل فيه كل مرّة. والأوّل يُحسم بسؤال: هل تملك كل قطعتين
 * في الفئة قيمةً لها، بنفس الوحدة، تجيب سؤالاً يسأله المفاضِل؟
 *
 *   maxCoolerHeight  ← كل كيس يملكه، بالمليمتر، ويجيب «هل يدخل مبرّدي؟»
 *   screen           ← كيسٌ واحد يملكه. عرضه يعطي «14.1 بوصة / — / —»
 *                      وهذا **إعلانٌ لا مقارنة**.
 *
 * ============ الطبقات الأربع ============
 *
 *   compat      إلزامي ويُرفض ما دونه — خطأٌ فيه يبني تجميعةً لا تُركَّب.
 *               ⚠️ وفراغه ليس حياداً: `psuFormFactor` فارغاً يعني للمحرّك
 *               «اقبل كل مزوّد»، فالنقص هنا يغيّر سلوك الفحص لا العرض.
 *   compare     إلزامي، يظهر في الجدول والمقارنة.
 *   conditional إلزامي **إن انطبق** — أنوية الكفاءة لمعالجات إنتل الهجينة
 *               وحدها، وفراغها عند AMD يعني «لا يوجد» وهو خبرٌ مفيد.
 *   (المزايا)   ما ليس في القوائم أعلاه: حرٌّ، ويظهر في صفحة القطعة فقط.
 *
 * ⚠️ الرمادية موسومة بـ`undecided` — لم تُحسم بعد، والمسح يعدّها ولا يطالب بها.
 */

export type CategorySchema = {
  compat: string[];
  compare: string[];
  conditional: string[];
  /** قيد القرار: تُقاس ولا تُفرض حتى نحسمها */
  undecided: string[];
};

export const SPEC_SCHEMA: Record<string, CategorySchema> = {
  /* المعالج — المقبس وحده يقرؤه المحرّك. وذاكرة L3 في المقارنة لأنها
     الفارق الحاسم في الألعاب (سلسلة X3D قائمة عليها). */
  CPU: {
    compat: ['socket'],
    /* `includedCooler` في المقارنة لا في المشروطة عمداً: الفراغ في المشروطة
       يعني «لا يوجد»، وهنا لا يُفرَّق بين «لا يأتي بمبرّد» و«لم نتحقّق» —
       وهو الفرق الذي يجعل المُجمّع يسكت حين يجب أن ينبّه. فيُملأ على كل
       معالج صراحةً: اسم المبرّد المرفق، أو «لا يوجد». */
    compare: ['cores', 'threads', 'baseClock', 'boostClock', 'l3Cache', 'architecture', 'includedCooler'],
    /* tdpW: القدرة الرسميّة — يقرؤها lib/fit · cpuPowerFitsBoard (scripts/fill-cpu-power-mem) */
    conditional: ['pCores', 'eCores', 'integratedGraphics', 'memorySupport', 'tdpW'],
    undecided: [],
  },

  /* الكرت — الطول يقرؤه المحرّك (يدخل الكيس أو لا).
     ⚠️ formFactor هنا مشروط لا إلزامي: قيمته «Low Profile» أو «2.5 Slot»
     أي أنها تصف الشاذّ لا القاعدة. وسُمك الكرت بالفتحات يستحقّ حقلاً
     مستقلّاً يوماً ما (كرتٌ بثلاث فتحات يحجب الفتحة تحته) — ولا قاعدة
     توافق تقرؤه اليوم، فلا يُفرض. */
  GPU: {
    compat: ['lengthMm'],
    compare: ['vram', 'memoryType', 'memoryBus', 'interface', 'powerConnectors', 'ports', 'architecture'],
    conditional: ['formFactor', 'includedAio'],
    /* على كرتين فقط — مزايا أكثر منها مقارنة؛ تُحسم لاحقاً */
    undecided: ['cudaCores', 'boostClock'],
  },

  Motherboard: {
    compat: ['socket', 'ramType', 'formFactor'],
    /* wifi على كلّ لوحة (scripts/fill-board-wifi) — والاسم لا ينفيه، فالحقل هو الحكم */
    compare: ['chipset', 'maxRam', 'memorySpeed', 'm2Slots', 'pcieVersion', 'wifi'],
    conditional: ['maxCpuTdpW', 'lan', 'color'],
    undecided: [],
  },

  /* الرام — `kit` رُفع إلى المقارنة: ٣٢ جيجابايت في شريحتين غير ٣٢ في
     واحدة (قناة مزدوجة)، وهو فرقٌ في الأداء لا في الشكل. */
  RAM: {
    compat: ['type'],
    /* heightMm: ارتفاع الشريحة بالمليمتر. حقلُ مقارنة لا توافق — لا فحصَ
       يقرؤه اليوم، والمبرّدات هي التي ستجعله توافقاً. و٢٧ من ٢٨ مأخوذةٌ من
       صفحات المصنّعين؛ Crucial وحدها لا تنشره فتبقى «غير معلن». */
    compare: ['capacity', 'kit', 'speed', 'casLatency', 'profile', 'rgb', 'heightMm'],
    conditional: ['color'],
    undecided: [],
  },

  /* التخزين — الفئة الوحيدة المكتملة أصلاً، وهي النموذج.
     ⚠️ `formFactor` مرشّحٌ ليصير مفتاح توافق: قرص 2.5 بوصة يحتاج منفذ
     SATA وخانةً في الكيس، وM.2 يحتاج فتحةً في اللوحة — ولا فحص لذلك بعد. */
  Storage: {
    compat: [],
    compare: ['type', 'capacity', 'interface', 'formFactor', 'readSpeed', 'writeSpeed'],
    /* لأقراص SSD وحدها — الميكانيكيّ لا يُقال له (scripts/fill-storage-dram-tbw) */
    conditional: ['dramCache', 'tbw'],
    undecided: [],
  },

  PSU: {
    compat: ['wattage', 'formFactor'],
    compare: ['rating', 'modularity'],
    /* تصنيف SPL — يغيب عمّا ليس في قائمتها الرئيسيّة (scripts/fill-psu-tier) */
    conditional: ['color', 'qualityTier'],
    undecided: [],
  },

  /* الكيس — الثلاثة الأولى يقرؤها المحرّك.
     و`includedFans` تبقى في المقارنة **نصّاً يُقرأ بلا نجمة**: قيمتها
     مركّبة («2x 160mm + 1x 140mm») لا تُقارَن رقمياً، وعدُّ المراوح ليس
     مقياس تبريد أصلاً — مروحتا ١٦٠ تدفعان أكثر من أربع ١٢٠. */
  Case: {
    compat: ['formFactor', 'maxGpuLength', 'psuFormFactor'],
    compare: ['maxCoolerHeight', 'radiatorSupport', 'includedFans'],
    conditional: ['dualChamber', 'verticalGpu', 'pcieRiser', 'screen', 'color'],
    undecided: [],
  },

  /* ============ المبرّد — نوعان في فئةٍ واحدة ============
   *
   * وهذا لبّ تصميمه: الهوائي يُقاس ارتفاعه مقابل `maxCoolerHeight`،
   * والمائي يُقاس رادييتره مقابل `radiatorSupport`. حقلان مختلفان في
   * الكيس، وقاعدتا فحصٍ مختلفتان.
   *
   * ⚠️ وبوّابتنا تسأل سؤالاً **مسطّحاً**: «هل كل مفاتيح compat موجودة؟».
   * لا تعرف أن تقول «إن كان هوائياً فالارتفاع إلزاميّ». فلو وُضع الحقلان
   * معاً لرُفض **كل** هوائيّ (لا رادييتر له) و**كل** مائيّ (لا ارتفاع له).
   * ولو لم يوضع أيٌّ منهما لَقُبل مبرّدٌ بلا مقاسٍ إطلاقاً — فيقول المحرّك
   * «يدخل كل كيس»، وهو أسوأ من الرفض لأنه يكذب بثقة.
   *
   * فالمقاس رقمٌ واحد `sizeMm`، و`type` يقرّر بأيّ عمودٍ يُقارَن. كلاهما
   * موجودٌ في كل مبرّدٍ بلا استثناء، فتبقى البوّابة مسطّحةً كما هي ولا
   * يتغيّر سطرٌ في الأماكن الأربعة التي تقرأ المخطّط.
   *
   *   type = Air  →  sizeMm يُقارن بـ maxCoolerHeight
   *   type = AIO  →  sizeMm يُقارن بـ radiatorSupport
   *
   * والدليل من كتالوجنا: Lian Li A4-H2O X5 ارتفاعه 55 ورادييتره 240 —
   * فـ NH-D15 (هوائي 165) لا يدخله، و LF III (مائي 240) يدخله. كيسٌ واحد
   * وحكمان متعاكسان، والفرق في **أيّ عمودٍ يُقاس عليه** لا في حجم الرقم.
   *
   * ⚠️ وثمنُ ذلك أن صفّ المقارنة يعرض 165 لهوائيّ و360 لمائيّ وهما شيئان
   * مختلفان فيزيائياً — يُعالَج بوضع «النوع» فوقه مباشرةً في `ORDER`.
   *
   * و`clearanceMm` (الخلوص فوق الرام) في `undecided` لا `conditional`:
   * كثيرٌ من المصنّعين لا ينشره، ففراغه «لم نعرف» لا «لا يوجد». ويكتمل
   * معناه حين تُقرأ `heightMm` على الرام — وهي مملوءةٌ الآن على ٢٧ من ٢٨.
   */
  Cooler: {
    compat: ['type', 'sizeMm', 'sockets'],
    compare: ['tdpRating', 'fanCount', 'fanSize', 'rgb'],
    conditional: ['color'],
    undecided: ['clearanceMm'],
  },

  /* الشاشة (2026-11) — ليست قطعة تجميعة بل اقتراحٌ بجانبها (lib/category-meta · isBuildCategory).
     «compat» هنا ما يقرؤه مُطابق الشاشة بالكرت: الدقّة والهرتز (من إطارات الكرت)، ونسختا
     المنفذين (من lib/gpu-display). ⚠️ ولا تُوسم في الجدول «توافقاً» (spec-labels · COMPAT_KEYS)
     حتى يقرأها المُطابق فعلاً.
     resolution بالبكسل «2560x1440» لا «1440p»: «1440p» لا تميّز العريضة (3440x1440)، والعرض
     يترجمها (spec-labels · VALUE_LABELS). وdpVersion «None» لشاشةٍ بلا DisplayPort.
     dpUhbr مشروط: سرعة DP 2.1 (UHBR13.5 / UHBR20) — تقرّر هل تصل 4K بـ240 بلا ضغط. */
  Monitor: {
    compat: ['resolution', 'refreshHz', 'dpVersion', 'hdmiVersion'],
    compare: ['sizeInch', 'panel', 'responseMs', 'hdr', 'vrr', 'curvature'],
    conditional: ['color', 'dpUhbr'],
    undecided: ['dsc', 'brightnessNits', 'usbC', 'speakers', 'responseType'],
  },
};

/* ============ ما نزل إلى «المزايا» ============
 *
 * ليست مفاتيح بعد اليوم — جُمَلٌ حرّة تظهر في صفحة القطعة وحدها:
 *
 *   frontPanel · sidePanel · cableManagement
 *
 * السبب واحد: تصف **مظهراً** لا بُعداً يُقاس. «Mesh» مقابل «Tempered Glass»
 * ليست أكبر ولا أصغر، و«RapidRoute» اسمٌ تجاريّ لا يعني شيئاً لمن لا يعرف
 * كورسير. وصفّها في المقارنة كان يمتلئ بالشرطات لأن سبعةً من ٢٧ تحمله.
 *
 * ============ `color` مشروط بقاعدة صريحة ============
 *
 * يُسجَّل **حين يكون غير الأسود**. جُرّب رفعه إلى المقارنة فتبيّن أن ثمنه
 * ٧٢ قيمة عبر ثلاث فئات، مقابل صفٍّ يقول «أسود / أسود» في أغلب الحالات.
 * وقيمته الحقيقية في **التصفية** لا المقارنة — والتصفية غير مبنيّة بعد.
 */

/* ============ المزايا ============
 *
 * كل ما ليس في الطبقات الأربع أعلاه يعيش هنا: قائمة **جُمَل** لا مفاتيح.
 *
 * ولماذا جُمَل: المفتاح يَعِد بالمقارنة ضمناً — فإن كتبنا `frontPanel` توقّع
 * الجدول صفّاً يقابله في كل قطعة، وسبعةٌ من ٢٧ تحمله فيمتلئ الصفّ بالشرطات.
 * والجملة لا تَعِد بشيء: تُقرأ حيث هي، ولا يُنتظر لها نظير.
 *
 * ⚠️ وهي المكان الذي يُغري بالفوضى: لو قبلت أزواج مفتاح/قيمة عدنا إلى
 * اثنين وعشرين مفتاحاً في دلوٍ آخر. فالنوع `string[]` عمداً — لا مفتاح
 * يُخترع، ولا توقّع بأنها تُقارَن.
 *
 * وتظهر في صفحة القطعة وحدها. و`isFeatureKey` هو الحارس: تستدعيه صفحة
 * المقارنة وجدول المواصفات ليُخرجاها من صفوفهما.
 */
export const FEATURES_KEY = 'features';

export const isFeatureKey = (key: string): boolean => key === FEATURES_KEY;

/** المزايا المسجّلة على قطعة — أو مصفوفة فارغة */
export const readFeatures = (specs: Record<string, unknown> | null | undefined): string[] => {
  const raw = specs?.[FEATURES_KEY];
  return Array.isArray(raw) ? raw.filter((x): x is string => typeof x === 'string' && x.trim() !== '') : [];
};

/* ============ الملاحظات — تحفّظٌ لا ميزة ============
 *
 * «المزايا» جُمَلٌ في صالح القطعة. وهناك ما يجب أن يعرفه المشتري وليس في
 * صالحها: أن الشركة أوقفت المبرّد المرفق، أو أن ما في العلبة اليوم غير ما
 * كان فيها أمس. ووضعُ ذلك تحت «مزايا إضافية» يقلب معناه، ودفنُه في الوصف
 * التسويقيّ يُضيعه.
 *
 * فهذه طبقةٌ ثالثة بجانب المواصفات والمزايا: خبرٌ عن القطعة لا يُقارَن ولا
 * يُفحص، ويُعرض بلونٍ يقول «انتبه» لا بلونٍ يقول «اشترِ».
 *
 * ⚠️ ولأنها مفتاحٌ داخل specs، وجب إدخالها في allowedKeys وإلّا ردّها
 * الاستيراد مفتاحاً دخيلاً — وهو ما تفعله البوّابة بحقّ بكل مفتاحٍ لا
 * يعرفه المخطّط.
 */
export const NOTES_KEY = 'notes';

export const isNoteKey = (key: string): boolean => key === NOTES_KEY;

export const readNotes = (specs: Record<string, unknown> | null | undefined): string[] => {
  const raw = specs?.[NOTES_KEY];
  return Array.isArray(raw) ? raw.filter((x): x is string => typeof x === 'string' && x.trim() !== '') : [];
};

/* ============ ملاحظةٌ على سطرٍ بعينه ============
 *
 * «الملاحظات» فوق تحفّظٌ على القطعة كلّها، يُعرض تحت الجدول. وهذه شرحٌ
 * لقيمةٍ واحدة لم تكتبها الشركة نصّاً بل استنتجناها من إعلانٍ آخر لها —
 * مثل «ضغط DSC: نعم» لشاشةٍ تعلن 360 هرتز على HDMI 2.1 (لا تصل إليها
 * إلّا بالضغط). فمكانها جنب السطر نفسه لا في الوصف، وإلّا قرأ الزائر
 * القيمة كأنها منقولة حرفيّاً من الشركة.
 *
 * الشكل: { مفتاح_المواصفة: "الشرح" }. لا تُقارَن ولا تُفحص.
 */
export const SPEC_NOTES_KEY = 'specNotes';

export const isSpecNotesKey = (key: string): boolean => key === SPEC_NOTES_KEY;

/** شروح الأسطر المسجّلة على قطعة — أو كائن فارغ */
export const readSpecNotes = (specs: Record<string, unknown> | null | undefined): Record<string, string> => {
  const raw = specs?.[SPEC_NOTES_KEY];
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  return Object.fromEntries(
    Object.entries(raw as Record<string, unknown>).filter(
      (e): e is [string, string] => typeof e[1] === 'string' && e[1].trim() !== '',
    ),
  );
};

/** ما يُفرض فعلاً: التوافق والمقارنة. المشروطة والرمادية تُقاس ولا تُطالَب. */
export const requiredKeys = (category: string): string[] => {
  const s = SPEC_SCHEMA[category];
  return s ? [...s.compat, ...s.compare] : [];
};

export const allKnownKeys = (category: string): string[] => {
  const s = SPEC_SCHEMA[category];
  return s ? [...s.compat, ...s.compare, ...s.conditional, ...s.undecided] : [];
};

/* ============ «غير معلن» — أساسٌ مبنيّ وعرضٌ مؤجَّل ============
 *
 * الفرق الذي لا يراه الزائر اليوم: `sortedSpecs` تمرّ على ما **يوجد** في
 * `specs`، فالمفتاح الناقص لا يُنتج صفّاً إطلاقاً. فلا يستطيع التفريق بين
 * «لا ارتفاع لهذه الرام» و«لم نُدرجه» — والصمت يُقرأ طمأنينةً.
 *
 * وهذه الدالّة تجيب: أيّ المفاتيح **الإلزامية** غائبةٌ عن هذه القطعة؟
 *
 * ⚠️ والتمييز بين الطبقتين هو لبّ الأمر:
 *   `compare`     إلزاميّ ⇒ غيابه **نقص** ⇒ «غير معلن»
 *   `conditional` اختياريّ ⇒ غيابه **معنى** ⇒ يبقى محذوفاً
 * ولو خُلطتا لظهر على ٢٣ كيساً عاديّاً «غير معلن: شاشة» و«غير معلن: حامل
 * عموديّ» — إنذارٌ كاذبٌ يُعلّم الزائر تجاهُل الإنذارات.
 *
 * ⏸️ **العرض مؤجَّل عمداً، والتأجيل قرارٌ لا نسيان.** المستهلك الأول
 * (`lib/import-specs.ts`) يستعملها الآن ليُبلّغ الرافع بما نقص. أمّا
 * المستهلكان المؤجَّلان فهما:
 *
 *   ١) `components/SpecSheet.tsx` — صفّ «غير معلن» في صفحة القطعة.
 *      مؤجَّل حتى يُراجَع أثره على الفئات السبع كلّها لا على الرام وحدها.
 *
 *   ٢) الباني و«تجميعاتي» — شارة «لا يمكن التحقّق».
 *      ⚠️ مؤجَّل **لسببٍ جوهريّ لا تنظيميّ**: لا فحصَ يقرأ `heightMm` اليوم،
 *      فالتحذير يُنذر من خطرٍ لا نُقيّمه. والتحذير الذي لا يترتّب عليه شيء
 *      يُعلّم المستخدم تجاهُله — فحين يأتي تحذيرٌ حقيقيّ يمرّ عليه. يُفعَّل
 *      **مع** دخول المبرّدات، حين يصير للنقص أثرٌ يُقاس.
 */
const isBlank = (v: unknown): boolean => String(v ?? '').trim() === '';

/** المفاتيح الإلزامية الغائبة — «غير معلن» لا «لا يوجد» */
export const unannouncedKeys = (
  category: string,
  specs: Record<string, unknown> | null | undefined,
): string[] => {
  const s = SPEC_SCHEMA[category];
  if (!s) return [];
  return s.compare.filter((k) => isBlank(specs?.[k]));
};
