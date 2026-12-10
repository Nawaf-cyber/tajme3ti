/**
 * ============ القطع الناقصة — الدفعة ب: مزوّدات الطاقة (9 قطع) — 2026-12-11 ============
 *
 * من جدول _preview/missing-parts-2026-11-30.md (١٦ مزوّداً) بطلب نوّاف «ايه ابدأ بالدفعة ب» ثمّ «1 اصرف من
 * الرصيد» (أمازون عبر Scrape.do، 2026-12-10). أُعيد فحص التوفّر كلّه قبل الإضافة بشرط الدفعات القديمة:
 * **متوفّرة** في متجرين يُسحبان آليّاً (لا «موجودة في نتائج البحث»). سقط ٦ من ١٥ (ROG Strix 1200P قائمٌ عندنا):
 *   - Corsair CX650 · Lian Li EDGE Gold 850 · MSI MPG A850G: نافدةٌ في كلّ المتاجر المجّانيّة.
 *   - DeepCool PQ850G/PQ1000G: مايكرولس وحده (نافدة في كازاسوق، ولا تظهر في أمازون).
 *   - Lian Li RS1200G الأسود: مايكرولس وحده — صفحة أمازون B0FGPDZ5M9 هي الأبيض (RS1200G.WH) القائم عندنا.
 *
 * التحقّق (2026-12-10/11):
 *   - أمازون: صفحة كلّ ASIN عبر Scrape.do (زرّ الشراء، Item model number، اللون): 90YE00U3-B0NA00،
 *     90YE00U2-B0NA00، 90YE00S1-B0NA00 (Black)، CP-9020296-UK، MPX-8505-AFAG-BUK، PS-TPT-0750FNFAGE-3،
 *     PA-8G2BW-UK، GP-AE1000PM PG5 UK، PA-5P1BB-UK.
 *   - مايكرولس/إنفيني آرك/ريد زون: readProductPage (JSON-LD) = متوفّر، ورمز الطراز في الرابط.
 *   - المواصفات من صفحات الشركات: ASUS techspec وCorsair وCooler Master (WebFetch)؛ Gigabyte وThermaltake
 *     (toughpower-gt-750w-atx31 — نسخة -3 لا -1) وNZXT (Tech Specs) بلوحة المتصفّح.
 *   - SPL: «Main List» نسخة 3.0 (2026-12-01) عبر gviz/tq (gid=1078495601). Toughpower GT 750W ليس فيها؛
 *     في «Full List» Version B (FNFAG*-3) = B-* بثقةٍ محدودة ⇐ لا qualityTier (كإخوته GT 850W/1000W Snow).
 *   - ما لا تذكره الشركة لا يُكتب: Corsair لا تذكر الحمايات في صفحة RM850e، وCooler Master لا تذكر OCP ولا
 *     إيقاف المروحة، وNZXT لا تذكر وضع إيقاف المروحة في C1500.
 *
 *   node scripts/add-missing-b-2026-12-11.mjs           # عرض
 *   node scripts/add-missing-b-2026-12-11.mjs --apply   # تنفيذ
 */
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { writeFileSync } from 'node:fs';
import 'dotenv/config';

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
const apply = process.argv.includes('--apply');

const PSU = 'cmpfziqh70002x4ym6ln587z2';

const A = (asin) => ({ store: 'amazon', url: `https://www.amazon.sa/dp/${asin}` });
const U = (store, url) => ({ store, url });

/* البدائل بالاسم — يُحلّ المعرّف وقت التشغيل ويتوقّف السكربت إن لم يوجد */
const ALT = {
  PRIME750B: ['ASUS', 'Prime 750W Bronze'],
  FOCUSGX850: ['Seasonic', 'Focus GX-850'],
  TUF1000W: ['ASUS', 'TUF Gaming 1000W Gold White'],
  RM850EW: ['Corsair', 'RM850e 850W ATX 3.1 Gold White'],
  ELITE1000: ['Cooler Master', 'Elite Gold 1000'],
  RM750E: ['Corsair', 'RM750e'],
  C850CORE: ['NZXT', 'C850 Gold Core'],
  C1000: ['NZXT', 'C1000 Gold ATX 3.1'],
  HX1500I: ['Corsair', 'HX1500i'],
};
const altIds = {};
const alt = (k, ...why) => `---\nبإمكانك التوجه إلى [${ALT[k][0]} ${ALT[k][1]}](/components/@@${k}@@) إذا كان توجهك يتركز على الآتي:\n${why.map((w) => `* ${w}`).join('\n')}`;

const SPL = 'قائمةٌ مستقلّة يُعدّها مراجعون متخصّصون لجودة المكوّنات والحمايات واستقرار الجهد';

const PARTS = [
  /* ============================== ASUS Prime 750W Gold ============================== */
  {
    categoryId: PSU, brand: 'ASUS', name: 'Prime 750W Gold', tdpWattage: 0, performanceTier: 3,
    imageUrl: 'https://m.media-amazon.com/images/I/81nEZFuuB2L._AC_SL1500_.jpg',
    specs: { color: 'Black', rating: '80+ Gold', wattage: '750', formFactor: 'ATX 3.1', modularity: 'Full', qualityTier: 'B+' },
    offers: [
      A('B0GFXFKSR1'),
      U('microless', 'https://saudi.microless.com/product/asus-prime-750g-atx-power-supply-750w-80-plus-gold-cybenetics-gold-full-modular-atx-3-1-pcie-5-1-16-pin-135mm-dual-ball-fan-ocp-ovp-scp-uvp-opp-black-90ye00u3-b0na00/'),
      U('infiniarc', 'https://www.infiniarc.com/shop/power/90ye00u3-b0na00-asus-prime-750w-gold-fully-modular-black-edition-psu-14302'),
    ],
    description: `### ASUS Prime 750W Gold (Black Edition)

مزوّد 750 واط بشهادة 80 Plus Gold من سلسلة Prime، معياريّ بالكامل وجاهز لكروت RTX 50 بكابل 12V-2x6 أصليّ. يناسب تجميعة ألعاب متوسّطة بكرت مثل RTX 5060 Ti أو RX 9060 XT ومعالج Ryzen 5 أو Core i5، بسعرٍ قريب من مزوّدات Bronze.

**التقنيات الأساسية المدعومة:**

[green]درجة B+ في تقييم SPL:[/green] ${SPL}، وB تعني «مناسب للتجميعات المتوسّطة» — وB+ أعلاها، أعلى من TUF Gaming Gold (B) في القائمة نفسها.

[green]ATX 3.1 وكابل 12V-2x6 أصليّ:[/green] يوصل كروت PCIe 5.1 بكابلٍ واحد بلا محوّل، ويتحمّل قفزات الطاقة القصيرة التي تسحبها الكروت الحديثة.

[green]معياريّ بالكامل:[/green] تركّب الكابلات التي تحتاجها فقط، فالكيس أنظف والهواء يمرّ أفضل.

[green]كفاءة Gold مرّتين:[/green] 80 Plus Gold، وCybenetics Gold على جهد 230 و115 فولت.

[green]مروحة 135 ملم بمحملين كرويّين وست حمايات:[/green] المحمل الكرويّ يعيش أطول من المحامل الانزلاقيّة، والحمايات OPP وOVP وUVP وSCP وOCP وOTP كلّها مذكورة.

[green]ضمان 8 سنوات:[/green] بحسب صفحة ASUS.

[yellow]مدعوم جزئياً أو ليس الأفضل فيه:[/yellow]

* ⚠️ موصّلان PCIe من نوع 6+2 فقط إلى جانب كابل 12V-2x6 — يكفي كرتاً واحداً، لا كرتاً يحتاج ثلاثة موصّلات 8 سنون.
* طوله 150 ملم، أطول قليلاً من المزوّدات المدمجة (140 ملم) — تأكّد من مساحة الكيس إن كان صغيراً.
* لا تذكر ASUS نوع المكثّفات سوى أنها «منخفضة المقاومة» (low-ESR).

[red]غير مدعوم أو ليس من مزاياه الرئيسية:[/red]

* لا وضع إيقاف للمروحة (0dB): تقول ASUS صراحةً إنه بلا هذه التقنية، فالمروحة تدور دائماً ولو بهدوء.

${alt('PRIME750B', 'النسخة Bronze من السلسلة نفسها بسعرٍ أقلّ، إن لم تحتج الكابلات المعياريّة ولا كفاءة Gold.')}
https://www.asus.com/motherboards-components/power-supply-units/prime/prime-750g/`,
  },

  /* ============================== ASUS Prime 850W Gold ============================== */
  {
    categoryId: PSU, brand: 'ASUS', name: 'Prime 850W Gold', tdpWattage: 0, performanceTier: 4,
    imageUrl: 'https://m.media-amazon.com/images/I/81nEZFuuB2L._AC_SL1500_.jpg',
    specs: { color: 'Black', rating: '80+ Gold', wattage: '850', formFactor: 'ATX 3.1', modularity: 'Full', qualityTier: 'B+' },
    offers: [
      A('B0GFXBW7YX'),
      U('infiniarc', 'https://www.infiniarc.com/shop/power/90ye00u2-b0na00-asus-prime-850w-gold-black-edition-psu-14301'),
    ],
    description: `### ASUS Prime 850W Gold (Black Edition)

مزوّد 850 واط Gold معياريّ بالكامل من سلسلة Prime، بكابل 12V-2x6 أصليّ لكروت RTX 50. يناسب تجميعة ألعاب قويّة بكرت مثل RTX 5070 أو RX 9070 XT ومعالج Ryzen 7، مع هامشٍ للترقية.

**التقنيات الأساسية المدعومة:**

[green]درجة B+ في تقييم SPL:[/green] ${SPL}، وB تعني «مناسب للتجميعات المتوسّطة»، وB+ أعلاها.

[green]ATX 3.1 وكابل 12V-2x6 أصليّ:[/green] بحسب ASUS يوصل حتى 600 واط لكروت PCIe 5.1، ويتحمّل قفزات الطاقة القصيرة في الكروت الحديثة.

[green]ثلاثة موصّلات PCIe 6+2 مع كابل 12V-2x6:[/green] تكفي كرتاً بموصّلات 8 سنون تقليديّة أيضاً، واثنان EPS 4+4 للمعالج.

[green]كفاءة 80 Plus Gold وCybenetics Gold:[/green] على جهد 230 و115 فولت.

[green]معياريّ بالكامل ومروحة 135 ملم بمحملين كرويّين:[/green] كابلاتٌ بقدر حاجتك، ومحملٌ أطول عمراً من الانزلاقيّ — مع الحمايات الستّ OPP وOVP وUVP وSCP وOCP وOTP.

[green]ضمان 8 سنوات:[/green] بحسب صفحة ASUS.

[yellow]مدعوم جزئياً أو ليس الأفضل فيه:[/yellow]

* ⚠️ درجة B+ تعني «للتجميعات المتوسّطة» في SPL — لكرت من فئة RTX 5080 فما فوق تُنصح القائمة بدرجة A.
* طوله 150 ملم — أطول قليلاً من المزوّدات المدمجة.
* لا تذكر ASUS نوع المكثّفات سوى أنها «منخفضة المقاومة» (low-ESR).

[red]غير مدعوم أو ليس من مزاياه الرئيسية:[/red]

* لا وضع إيقاف للمروحة (0dB): بحسب ASUS، فالمروحة تدور دائماً.

${alt('FOCUSGX850', 'مزوّد 850 Gold بدرجةٍ أعلى في SPL (A-) وضمان عشر سنوات.')}
https://www.asus.com/motherboards-components/power-supply-units/prime/prime-850g/`,
  },

  /* ============================== ASUS TUF Gaming 1000W Gold (أسود) ============================== */
  {
    categoryId: PSU, brand: 'ASUS', name: 'TUF Gaming 1000W Gold', tdpWattage: 0, performanceTier: 4,
    imageUrl: 'https://m.media-amazon.com/images/I/81zMntYgfOL._AC_SL1500_.jpg',
    specs: { color: 'Black', rating: '80+ Gold', wattage: '1000', formFactor: 'ATX 3.1', modularity: 'Full', qualityTier: 'B' },
    offers: [
      A('B0BK55S2T5'),
      U('microless', 'https://saudi.microless.com/product/asus-tuf-gaming-1000w-atx-power-supply-unit-80-plus-gold-certification-fully-modular-135mm-fan-dual-ball-fan-bearings-axial-tech-fan-design-military-grade-black-90ye00s1-b0na00/'),
    ],
    description: `### ASUS TUF Gaming 1000W Gold

النسخة **السوداء** من مزوّد TUF Gaming بقدرة 1000 واط وشهادة 80 Plus Gold. مبنيّ على فكرة سلسلة TUF: مكوّناتٌ «عسكريّة» وطلاءٌ يحمي اللوحة الإلكترونيّة، مع ضمان عشر سنوات — لتجميعةٍ قويّة بكرت مثل RTX 5070 Ti أو 5080.

**التقنيات الأساسية المدعومة:**

[green]ضمان 10 سنوات:[/green] بحسب صفحة ASUS — من أطول الضمانات في فئته.

[green]ATX 3.1 وكابل 16 سنّاً لكروت PCIe 5.1:[/green] يوصل حتى 600 واط لكرت RTX 50 بكابلٍ واحد، ومعه أربعة موصّلات PCIe بثمانية سنون للكروت التقليديّة.

[green]مكثّفات يابانيّة وطلاء للّوحة الإلكترونيّة:[/green] تذكر ASUS مكثّفاتٍ يابانيّة ومكثّفات TUF وملفّات خنق من فئة عسكريّة، وطلاءً يحمي من الرطوبة والغبار.

[green]مروحة 135 ملم بمحملين كرويّين وتعمل بصمت في الأحمال الخفيفة:[/green] بحسب ASUS تبقى المروحة متوقّفة افتراضيّاً ولا تدور إلا حين يبلغ الحمل حدّاً معيّناً.

[green]معياريّ بالكامل وست حمايات:[/green] OPP وOVP وUVP وSCP وOCP وOTP، واثنان EPS 4+4 للمعالج.

[yellow]مدعوم جزئياً أو ليس الأفضل فيه:[/yellow]

* ⚠️ **درجة B في تقييم SPL** (سلسلة TUF Gold 750–1200W): مناسبةٌ للتجميعات المتوسّطة، لكنها دون درجة A التي تنصح بها القائمة لكروت الفئة العليا رغم قدرة 1000 واط.
* طوله 150 ملم ووزنه نحو 2.5 كجم — أطول من المزوّدات المدمجة.
* لا زرّ لإيقاف وضع الصمت — يعمل تلقائيّاً بحسب ASUS.

[red]غير مدعوم أو ليس من مزاياه الرئيسية:[/red]

* ليس بكفاءة Platinum — وسلسلة TUF Platinum 1000W أعلى منه في SPL (A-).

${alt('TUF1000W', 'المزوّد نفسه باللون الأبيض لتجميعةٍ بيضاء.')}
https://www.asus.com/motherboards-components/power-supply-units/tuf-gaming/tuf-gaming-1000g/`,
  },

  /* ============================== Corsair RM850e (2025) أسود ============================== */
  {
    categoryId: PSU, brand: 'Corsair', name: 'RM850e 850W ATX 3.1 Gold', tdpWattage: 0, performanceTier: 4,
    imageUrl: 'https://m.media-amazon.com/images/I/71zib0yIvQL._AC_SL1500_.jpg',
    specs: { color: 'Black', rating: '80+ Gold', wattage: '850', formFactor: 'ATX 3.1', modularity: 'Full', qualityTier: 'B+' },
    offers: [
      A('B0DMTL43VR'),
      U('redzone', 'https://redzzone.com/products/%D9%85%D8%B2%D9%88%D8%AF-%D8%B7%D8%A7%D9%82%D8%A9-corsair-rme-series-rm850e-atx-31-%D9%82%D8%A7%D8%A8%D9%84-%D9%84%D9%84%D8%AA%D8%B9%D8%AF%D9%8A%D9%84-%D8%A8%D8%A7%D9%84%D9%83%D8%A7%D9%85%D9%84-cp-9020296-uk'),
    ],
    description: `### Corsair RM850e (2025) — أسود

النسخة **السوداء** من RM850e الجديد (CP-9020296) بقدرة 850 واط، معياريّ بالكامل وقصير (140 ملم) بكابل 12V-2x6 أصليّ. من أكثر المزوّدات انتشاراً لتجميعات الألعاب المتوسّطة والعالية بكرت مثل RTX 5070 أو 5070 Ti.

**التقنيات الأساسية المدعومة:**

[green]درجة B+ في تقييم SPL:[/green] ${SPL} — جيل RMe 2025 بدرجة B+، أي مناسبٌ للتجميعات المتوسّطة بأعلى درجاتها.

[green]ATX 3.1 وPCIe 5.1 وكابل 12V-2x6 أصليّ:[/green] شهادة Intel ATX 3.1 بحسب Corsair، فيوصل كروت RTX 50 مباشرةً.

[green]وضع Zero RPM وتصنيف ضجيج A:[/green] المروحة (120 ملم) تتوقّف في الأحمال الخفيفة، وتصنيف Cybenetics للضجيج A.

[green]قصير بطول 140 ملم:[/green] يركب في الكيسات الصغيرة ويترك مساحةً للكابلات.

[green]كفاءة Cybenetics Gold ودعم Modern Standby:[/green] مع مكثّفات صناعيّة بتحمّل 105 درجات، واثنين EPS 4+4 للمعالج.

[green]ضمان 7 سنوات:[/green] بحسب صفحة المنتج عند Corsair.

[yellow]مدعوم جزئياً أو ليس الأفضل فيه:[/yellow]

* ⚠️ مروحته بمحمل rifle (أقلّ عمراً من الكرويّ أو FDB)، وتذكر SPL استجابةً ضعيفة لخطّ 3.3 فولت في الأحمال المفاجئة — لذلك B+ لا A.
* لا تذكر Corsair قائمة الحمايات في صفحة المنتج.
* شهادة الكفاءة من Cybenetics (Gold) — لا تذكر الصفحة شهادة 80 Plus.

[red]غير مدعوم أو ليس من مزاياه الرئيسية:[/red]

* لا مراقبة رقميّة للاستهلاك (تلك في سلسلة RMi/HXi).

${alt('RM850EW', 'المزوّد نفسه باللون الأبيض لتجميعةٍ بيضاء.')}
https://www.corsair.com/us/en/p/psu/cp-9020296-na/rm850e-fully-modular-low-noise-atx-power-supply-cp-9020296-na`,
  },

  /* ============================== Cooler Master Elite Gold 850 ============================== */
  {
    categoryId: PSU, brand: 'Cooler Master', name: 'Elite Gold 850', tdpWattage: 0, performanceTier: 4,
    imageUrl: 'https://m.media-amazon.com/images/I/61SLZoepZBL._AC_SL1182_.jpg',
    specs: { color: 'Black', rating: '80+ Gold', wattage: '850', formFactor: 'ATX 3.1', modularity: 'Full', qualityTier: 'B+' },
    offers: [
      A('B0GSFYJM3W'),
      U('microless', 'https://saudi.microless.com/product/cooler-master-elite-gold-850-fully-modular-power-supply-850w-power-80-plus-gold-120mm-fan-size-rifle-bearing-fan-atx-3-1-pcie-gen-5-1-standard-black-mpx-8505-afag-buk/'),
    ],
    description: `### Cooler Master Elite Gold 850

مزوّد 850 واط Gold معياريّ بالكامل من سلسلة Elite Gold الجديدة (2026)، قصير بطول 140 ملم وبضمان عشر سنوات. من أرخص مزوّدات 850 Gold المعياريّة بكابل 12V-2x6 أصليّ — لتجميعة ألعاب بكرت مثل RTX 5070 أو RX 9070 XT.

**التقنيات الأساسية المدعومة:**

[green]درجة B+ في تقييم SPL، وأداء كهربائيّ بمستوى A:[/green] ${SPL}. وتقول القائمة إنّ أداءه الكهربائيّ من درجة A، وإنّ المروحة وحدها أنزلته إلى B+.

[green]ضمان 10 سنوات:[/green] بحسب صفحة Cooler Master.

[green]ATX 3.1 وPCIe 5.1 وكابل 12V-2x6 أصليّ:[/green] يوصل كروت RTX 50 بلا محوّل.

[green]قصير بطول 140 ملم وكابلات مسطّحة سوداء:[/green] معياريّ بالكامل، فيركب في الكيسات الصغيرة ويسهل ترتيبه.

[green]كفاءة 90% أو أكثر في الحمل المعتاد:[/green] مع زمن احتفاظ (Hold-up) لا يقلّ عن 11 ملّي ثانية، وموصّلا معالج (4+4 و8 سنون).

[yellow]مدعوم جزئياً أو ليس الأفضل فيه:[/yellow]

* ⚠️ مروحة 120 ملم بمحمل rifle — سبب نزوله إلى B+ في SPL، وقد تعلو مع الأحمال الطويلة.
* الحمايات المذكورة خمس: UVP وOVP وOPP وOTP وSCP — لا تذكر Cooler Master الحماية من التيّار الزائد (OCP).

[red]غير مدعوم أو ليس من مزاياه الرئيسية:[/red]

* لا تذكر Cooler Master وضع إيقاف المروحة في الأحمال الخفيفة.

${alt('ELITE1000', 'أخوه بقدرة 1000 واط من السلسلة نفسها لكرتٍ أقوى أو هامش ترقيةٍ أكبر.')}
https://www.coolermaster.com/en-global/products/elite-gold-850/`,
  },

  /* ============================== Thermaltake Toughpower GT 750W ============================== */
  {
    categoryId: PSU, brand: 'Thermaltake', name: 'Toughpower GT 750W', tdpWattage: 0, performanceTier: 3,
    imageUrl: 'https://m.media-amazon.com/images/I/715RGlyXHJL._AC_SL1500_.jpg',
    specs: { color: 'Black', rating: '80+ Gold', wattage: '750', formFactor: 'ATX 3.1', modularity: 'Full' },
    offers: [
      A('B0DD4B94MH'),
      U('microless', 'https://saudi.microless.com/product/thermaltake-toughpower-gt-750w-fully-modular-power-supply-80-plus-gold-efficiency-active-pfc-120mm-hydraulic-bearing-fan-pcie-gen-5-1-ready-atx-3-1-ready-black-ps-tpt-0750fnfagk-3/'),
    ],
    description: `### Thermaltake Toughpower GT 750W (ATX 3.1)

مزوّد 750 واط Gold معياريّ بالكامل من Thermaltake، بنسخته الجديدة المتوافقة مع ATX 3.1 (رمز ‎-3) وبكابل 12V-2x6 أصليّ. خيارٌ اقتصاديّ لتجميعة ألعاب متوسّطة بكرت مثل RTX 5060 Ti أو RX 9060 XT.

**التقنيات الأساسية المدعومة:**

[green]ATX 3.1 وPCIe 5.1 وكابل 12V-2x6 أصليّ:[/green] يوصل كروت RTX 50 بلا محوّل، ويتحمّل قفزات طاقة حتى ضعف قدرته بحسب Thermaltake.

[green]أربعة موصّلات PCIe 6+2 مع كابل 12V-2x6:[/green] واثنان ATX12V 4+4 للمعالج — كابلاتٌ أكثر من أغلب مزوّدات 750 واط.

[green]مروحة 120 ملم بمحمل هيدروليكيّ مع Smart Zero Fan:[/green] تخفّض السرعة أو تتوقّف لتقليل الضجيج.

[green]خطّ 12 فولت واحد بتصميم LLC وDC-DC:[/green] تنظيمٌ أثبت للجهد، مع الحمايات الستّ OCP وOVP وUVP وOPP وSCP وOTP.

[green]قصير بعمق 140 ملم وكابلات منخفضة مسطّحة:[/green] يركب في أغلب الكيسات، وزمن احتفاظ أكثر من 17 ملّي ثانية عند 80% من الحمل.

[yellow]مدعوم جزئياً أو ليس الأفضل فيه:[/yellow]

* ⚠️ **ليس في قائمة SPL الرئيسيّة:** في قائمتها الموسّعة نسخة «Version B» (‎-3) بدرجة B- بثقةٍ محدودة (من صور Thermaltake الداخليّة فقط، بلا مراجعة كهربائيّة).
* تقول Thermaltake إنّ لهذا الطراز نسختين أصليّتين داخليّاً (Version A وVersion B).
* ضمان 5 سنوات فقط — أقصر من أغلب مزوّدات Gold الحاليّة (7 إلى 10).
* لا تذكر Thermaltake نوع المكثّفات.

[red]غير مدعوم أو ليس من مزاياه الرئيسية:[/red]

* لا تقييم مستقلّاً لجودته بعد — إن كانت الجودة أولويّتك فاختر مزوّداً مقيّماً.

${alt('RM750E', 'مزوّد 750 Gold بدرجة B+ معروفة في SPL وضمان أطول.')}
https://thermaltake.com/products/toughpower-gt-750w-atx31`,
  },

  /* ============================== NZXT C850 Gold ATX 3.1 أبيض ============================== */
  {
    categoryId: PSU, brand: 'NZXT', name: 'C850 Gold ATX 3.1 White', tdpWattage: 0, performanceTier: 4,
    imageUrl: 'https://m.media-amazon.com/images/I/61cMn607drL._AC_SL1000_.jpg',
    specs: { color: 'White', rating: '80+ Gold', wattage: '850', formFactor: 'ATX 3.1', modularity: 'Full', qualityTier: 'A+' },
    offers: [
      A('B0DHVP1HW8'),
      U('microless', 'https://saudi.microless.com/product/nzxt-c850-80-plus-gold-fully-modular-power-supply-850w-power-atx12v-v3-1-fluid-dynamic-bearing-japanese-capacitors-active-pf-correction-matte-white-pa-8g2bw-uk/'),
    ],
    description: `### NZXT C850 Gold ATX 3.1 — أبيض

النسخة **البيضاء** من C850 Gold (2024، الرمز PA-8G2BW) — لا «C850 Gold Core» الأرخص. من أعلى مزوّدات 850 Gold تقييماً في قائمة SPL، بمكثّفات يابانيّة كلّها وضمان عشر سنوات — لتجميعةٍ بيضاء بكرت مثل RTX 5070 Ti أو 5080.

**التقنيات الأساسية المدعومة:**

[green]درجة A+ في تقييم SPL:[/green] ${SPL}، وA للتجميعات القويّة — وA+ أعلى درجاتها.

[green]ATX 3.1 وكابل 12V-2x6 أصليّ حتى 600 واط:[/green] يوصل كروت RTX 50 مباشرةً، ومعه ثلاثة موصّلات PCIe 6+2.

[green]مروحة 135 ملم FDB مع Zero Fan Mode:[/green] صامتةٌ تماماً تحت 50% من الحمل بحسب NZXT — وهذا معظم وقت الألعاب في تجميعةٍ متوسّطة.

[green]مكثّفات يابانيّة 100%:[/green] زمن احتفاظ أفضل وتموّج أقلّ بحسب NZXT.

[green]كفاءة 80 Plus Gold وCybenetics Gold:[/green] 91.7% عند نصف الحمل على 115 فولت، مع الحمايات الستّ OVP وUVP وSCP وOTP وOPP وOCP.

[green]ضمان 10 سنوات:[/green] بحسب صفحة NZXT.

[yellow]مدعوم جزئياً أو ليس الأفضل فيه:[/yellow]

* ⚠️ عمقه 160 ملم — أطول من المزوّدات المدمجة (140 ملم)، فتأكّد من مساحة الكيس.
* المتاجر تبيع باسم «C850 Gold» نسختين: هذه بعشر سنوات، وC850 Gold Core بسبع — طابق الرمز PA-8G2BW عند الشراء.

[red]غير مدعوم أو ليس من مزاياه الرئيسية:[/red]

* ليس بكفاءة Platinum.

${alt('C850CORE', 'النسخة السوداء «Core» الأرخص بدرجة A في SPL، إن لم يكن اللون الأبيض والضمان الأطول مهمّين لك.')}
https://nzxt.com/products/c850-gold-atx`,
  },

  /* ============================== Gigabyte AORUS Elite P1000W Platinum ============================== */
  {
    categoryId: PSU, brand: 'Gigabyte', name: 'AORUS Elite P1000W Platinum', tdpWattage: 0, performanceTier: 5,
    imageUrl: 'https://m.media-amazon.com/images/I/71aFi8u-umL._AC_SL1500_.jpg',
    specs: { color: 'Black', rating: '80+ Platinum', wattage: '1000', formFactor: 'ATX 3.0', modularity: 'Full', qualityTier: 'A' },
    offers: [
      A('B0DJFKBNGZ'),
      U('microless', 'https://saudi.microless.com/product/gigabyte-aorus-elite-p1000w-80-platinum-modular-pcie-5-0-power-supply-1000w-power-80-plus-platinum-efficiency-120mm-fluid-dynamic-bearing-fan-black-gp-ae1000pm-pg5/'),
    ],
    description: `### Gigabyte AORUS ELITE P1000W 80+ Platinum

مزوّد 1000 واط بشهادة 80 Plus **Platinum** من AORUS (الرمز GP-AE1000PM PG5)، قصيرٌ بطول 140 ملم رغم قدرته، بمكثّفات يابانيّة كلّها. لتجميعةٍ عالية بكرت مثل RTX 5080 ومعالج Ryzen 7 9800X3D أو Core Ultra 9.

**التقنيات الأساسية المدعومة:**

[green]درجة A في تقييم SPL:[/green] ${SPL}. وتصف القائمة أداءه الكهربائيّ وجودة مكوّناته بالجيّدة عموماً — وA للتجميعات القويّة.

[green]كفاءة 80 Plus Platinum:[/green] 92% عند نصف الحمل بحسب Gigabyte — حرارةٌ وضجيجٌ أقلّ من مزوّدات Gold.

[green]مكثّفات يابانيّة 100% ومروحة 120 ملم FDB تتوقّف تحت 50% من الحمل:[/green] صامتٌ في الاستعمال الخفيف والمتوسّط.

[green]قصير بطول 140 ملم:[/green] نادرٌ في مزوّدات 1000 واط، فيركب في الكيسات الصغيرة.

[green]كابلات كثيرة مسطّحة:[/green] كابل 16 سنّاً لكرت PCIe 5.0 حتى 600 واط، وستّة موصّلات PCIe 6+2، واثنان EPS 4+4، وثمانية SATA — مع الحمايات الستّ وخطّ 12 فولت واحد.

[green]لوحة AORUS مغناطيسيّة وضمان 10 سنوات:[/green] تُثبَّت على أيّ جهة، والضمان بحسب Gigabyte «يختلف بالمنطقة».

[yellow]مدعوم جزئياً أو ليس الأفضل فيه:[/yellow]

* ⚠️ هذه المراجعة 1.0: متوافقة مع ATX 3.0 (و«تتوافق» مع 3.1 بحسب Gigabyte) وكابلها 12VHPWR — المراجعة 1.1 استبدلته بالأحدث 12V-2x6. كلاهما يشغّل كروت RTX 50.
* الضمان الفعليّ في السعوديّة يحدّده الوكيل والمتجر — تقول Gigabyte صراحةً إنه يختلف بالمنطقة.

[red]غير مدعوم أو ليس من مزاياه الرئيسية:[/red]

* لا مراقبة رقميّة ولا إضاءة.

${alt('C1000', 'مزوّد 1000 واط Gold بدرجة A+ في SPL وضمان عشر سنوات، إن كان أرخص وقت شرائك.')}
https://www.gigabyte.com/Power-Supply/GP-AE1000PM-PG5-rev-10`,
  },

  /* ============================== NZXT C1500 Platinum ATX 3.1 ============================== */
  {
    categoryId: PSU, brand: 'NZXT', name: 'C1500 Platinum ATX 3.1', tdpWattage: 0, performanceTier: 5,
    imageUrl: 'https://m.media-amazon.com/images/I/61pIrirmY8L._AC_SL1000_.jpg',
    specs: { color: 'Black', rating: '80+ Platinum', wattage: '1500', formFactor: 'ATX 3.1', modularity: 'Full', qualityTier: 'A+' },
    offers: [
      A('B0D8B26FY1'),
      U('microless', 'https://saudi.microless.com/product/nzxt-c1500-platinum-atx-fully-modular-psu-80-plus-platinum-efficiency-1500w-power-dual-pcie-5-1-connectors-magnetic-levitation-bearing-fan-140mm-size-125-cfm-airflow-black-pa-5p1bb-uk/'),
    ],
    description: `### NZXT C1500 Platinum ATX 3.1

مزوّد 1500 واط Platinum بتحكّمٍ رقميّ و**كابلَي 12V-2x6** — للتجميعات الرائدة بكرت RTX 5090 ومعالج Ryzen 9 أو Core Ultra 9، أو لمن يريد هامشاً كبيراً لكرتين.

**التقنيات الأساسية المدعومة:**

[green]درجة A+ في تقييم SPL:[/green] ${SPL}، وA+ أعلى درجات «التجميعات القويّة».

[green]كابلا 12V-2x6 أصليّان:[/green] كلٌّ منهما لكرت RTX 50 حتى 600 واط بحسب NZXT، ومعهما ستّة موصّلات PCIe 6+2.

[green]كفاءة Platinum وتصنيف Cybenetics Titanium:[/green] نحو 94% عند 20% من الحمل على 115 فولت، وتصنيف ضجيج Cybenetics A-.

[green]تحكّمٌ رقميّ (Digital Power):[/green] تنظيمٌ أدقّ للجهد وتموّجٌ أقلّ بحسب NZXT.

[green]مروحة 140 ملم بمحمل مغناطيسيّ (Maglev):[/green] عمرٌ أطول وضجيجٌ أقلّ، ومكثّفات يابانيّة كلّها بتحمّل 105 درجات.

[green]ضمان 10 سنوات:[/green] مع الحمايات الستّ OVP وUVP وSCP وOTP وOPP وOCP.

[yellow]مدعوم جزئياً أو ليس الأفضل فيه:[/yellow]

* ⚠️ عمقه 180 ملم — يحتاج كيساً بمساحةٍ كافية خلف المزوّد للكابلات.
* تذكر SPL أنّ دفعةً أمريكيّة محدّدة (نسخة US) شُحنت بترتيب خاطئ لأطراف كابل SATA — النسخة المعروضة هنا UK (PA-5P1BB-UK).
* قدرة 1500 واط أكثر من حاجة أغلب التجميعات — حتى RTX 5090 يكفيها مزوّد 1000–1200 واط جيّد.

[red]غير مدعوم أو ليس من مزاياه الرئيسية:[/red]

* لا تذكر NZXT وضع إيقاف المروحة في الأحمال الخفيفة.

${alt('HX1500I', 'مزوّد 1500 واط Platinum بدرجة A+ أيضاً ومراقبة رقميّة للاستهلاك عبر برنامج iCUE.')}
https://nzxt.com/products/c1500-platinum`,
  },
];

// ---------------------------------------------------------------- التنفيذ

const stores = Object.fromEntries(
  (await prisma.store.findMany({ select: { id: true, slug: true } })).map((s) => [s.slug, s.id]),
);

let blocked = false;
const bad = (m) => { console.log(`    ⛔ ${m}`); blocked = true; };

for (const [k, [brand, name]] of Object.entries(ALT)) {
  const c = await prisma.component.findFirst({ where: { brand, name }, select: { id: true } });
  if (!c) bad(`البديل ${brand} ${name} غير موجود`);
  else altIds[k] = c.id;
}
for (const p of PARTS) {
  p.description = p.description.replace(/@@(\w+)@@/g, (_, k) => altIds[k] ?? `MISSING-${k}`);
  console.log(`\n=== ${p.brand} ${p.name}  (t${p.performanceTier}) · ${p.description.length} حرفاً`);
  console.log(`    ${Object.entries(p.specs).map(([k, v]) => `${k}=${v}`).join(' · ')}`);
  const dup = await prisma.component.findFirst({ where: { name: { equals: p.name, mode: 'insensitive' }, brand: { equals: p.brand, mode: 'insensitive' } } });
  if (dup) bad(`موجودة: ${dup.id}`);
  if (/MISSING-/.test(p.description)) bad('بديلٌ بلا معرّف');
  if (/\*\*\[(yellow|red|green)\]/.test(p.description)) bad('نجومٌ حول وسمٍ ملوّن');
  if (!/^https:\/\/\S+$/.test(p.description.trim().split('\n').pop())) bad('آخر سطرٍ ليس رابط الصانع');
  if (new Set(p.offers.map((o) => o.store)).size < 2) bad('أقلّ من متجرين');
  for (const o of p.offers) {
    if (!stores[o.store]) { bad(`لا متجر «${o.store}»`); continue; }
    const base = o.url.replace(/\/$/, '');
    const asin = (base.match(/\/dp\/([A-Z0-9]{10})$/) || [])[1];
    const taken = await prisma.componentOffer.findFirst({ where: { OR: [{ url: base }, { url: base + '/' }, { url: { startsWith: base + '?' } }, { url: { startsWith: base + '/?' } }, ...(asin ? [{ url: { contains: `/dp/${asin}` } }] : [])] }, select: { component: { select: { name: true } } } });
    if (taken) bad(`رابط ${o.store} مستعمل في: ${taken.component.name}`);
    else console.log(`    ✔ ${o.store}`);
  }
}

if (blocked) { console.log('\n⛔ متوقّف.'); await prisma.$disconnect(); process.exit(1); }
if (!apply) { console.log(`\n${PARTS.length} قطعة — (عرضٌ فقط — أضف --apply)`); await prisma.$disconnect(); process.exit(0); }

const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
writeFileSync(`backups/added-missing-b-${stamp}.json`, JSON.stringify({ PARTS }, null, 2));
console.log(`\nنسخة احتياطية: backups/added-missing-b-${stamp}.json`);

const ids = [];
for (const p of PARTS) {
  const { offers, ...data } = p;
  const c = await prisma.component.create({ data: { ...data, price: 0 } });
  for (const o of offers) {
    await prisma.componentOffer.create({ data: { componentId: c.id, storeId: stores[o.store], url: o.url, inStock: true } });
  }
  ids.push(c.id);
  console.log(`✔ ${p.brand} ${p.name} → ${c.id}`);
}
console.log(`\nالتالي (الأسعار):\n  npx tsx scripts/scrape-one.ts ${ids.join(' ')}`);
await prisma.$disconnect();
