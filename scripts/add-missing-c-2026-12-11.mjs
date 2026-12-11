/**
 * ============ القطع الناقصة — الدفعة ج: المبرّدات (10 قطع) — 2026-12-11 ============
 *
 * من جدول _preview/missing-parts-2026-11-30.md (١١ مبرّداً) بطلب نوّاف «ج» — بالطريقة نفسها التي أذن بها للدفعة ب
 * (أمازون عبر Scrape.do). أُعيد فحص التوفّر قبل الإضافة: **متوفّر** في متجرين يُسحبان آليّاً.
 * سقط ٤ من ١١، وأُضيف لونٌ ثانٍ لثلاثة (HydroShift OLED وPrime LC وA13 240) لأنّ كلّ لونٍ نجح وحده:
 *   - Corsair Nautilus 360 RS LCD: نافدٌ في مايكرولس ولا متجر مجّانيّ آخر.
 *   - Noctua NH-D15S: لا يظهر في أيّ متجرٍ مجّانيّ.
 *   - Lian Li Galahad II Trinity 360 الأسود: أمازون يبيع نسخة SL-INF (GA2T36INB) وحدها، ونسخة
 *     GA2T36B العاديّة في مايكرولس وحده.
 *   - Cooler Master MasterAir MA620M: متوفّر في متجرين، لكن **لا صفحة له** في موقع Cooler Master
 *     (البحث «MasterAir» يعيد MA824 Stealth وحده؛ والروابط القديمة 404) ⇐ يُشال بشرط الصفحة الرسميّة.
 *
 * التحقّق (2026-12-11):
 *   - أمازون عبر Scrape.do: زرّ الشراء والعنوان، والطراز/اللون حيث التبس: B09LHLS4V4 = «AX120 R SE ARGB»
 *     (الأبيض ASIN آخر)، B0DM4CBKFY = Black/A13 240 (عنوانه يذكر «3 مراوح» خطأً)، B08JLKL3GN = Part Number
 *     90RC0101-B0EAY0، B0FD76FHXT (Trofeo أبيض، 1280×480 كصفحة الشركة — لا B0FD75H1D6 الذي يذكر 2400×1080).
 *     تُرك أمازون للـPrime LC الأبيض: SKU البائع 90RC0192 لا 90RC0102 — ويكفيه مايكرولس وإنفيني آرك.
 *     وتُرك ريد زون للـPrime LC الأسود: صفحته لا تذكر اللون.
 *   - مايكرولس/إنفيني آرك/كازاسوق/ريد زون: readProductPage (JSON-LD) = متوفّر، واللون/الرمز في الرابط.
 *   - المواصفات من صفحات الشركات: Thermalright (WebFetch + لوحة المتصفّح للأبيض وصورة PS120 Digital)،
 *     Lian Li (hs2-oled-curved)، ASUS techspec، MSI Specification (لوحة المتصفّح — 403 للخادم).
 *   - ما لا تذكره الشركة لا يُكتب: Thermalright لا تذكر TDP ولا عدد مراوح Wonder Vision، ولا مواصفات
 *     الشاشة الرقميّة لـPhantom Spirit Digital؛ MSI لا تذكر سرعة مراوح A13 ولا الضمان.
 *
 *   node scripts/add-missing-c-2026-12-11.mjs           # عرض
 *   node scripts/add-missing-c-2026-12-11.mjs --apply   # تنفيذ
 */
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { writeFileSync } from 'node:fs';
import 'dotenv/config';

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
const apply = process.argv.includes('--apply');

const A = (asin) => ({ store: 'amazon', url: `https://www.amazon.sa/dp/${asin}` });
const U = (store, url) => ({ store, url });
const ML = (slug) => U('microless', `https://saudi.microless.com/product/${slug}/`);

const ALT = {
  AXW: ['Thermalright', 'Assassin X 120 Refined SE ARGB White'],
  PSEVO: ['Thermalright', 'Phantom Spirit 120 EVO'],
  TUFLCDW: ['ASUS', 'TUF Gaming LC III 360 ARGB LCD White'],
  AQUA360: ['Thermalright', 'Aqua Elite 360 V3'],
  AQUA360W: ['Thermalright', 'Aqua Elite 360 V3 White'],
  HSLCD: ['Lian Li', 'HydroShift II LCD-C 360CL'],
  GALW: ['Lian Li', 'Galahad II Trinity SL-INF 360 White'],
  E240: ['MSI', 'MAG CoreLiquid E240'],
  E240W: ['MSI', 'MAG CoreLiquid E240 White'],
};
const altIds = {};
const alt = (k, ...why) => `---\nبإمكانك التوجه إلى [${ALT[k][0]} ${ALT[k][1]}](/components/@@${k}@@) إذا كان توجهك يتركز على الآتي:\n${why.map((w) => `* ${w}`).join('\n')}`;

const S_TR_AIR = 'AM5/AM4/LGA1851/LGA1700/LGA1200/LGA115X';
const S_TR_AIO = 'AM5/AM4/LGA1851/LGA1700/LGA1200/LGA115X/LGA2066/LGA2011';

/* ---- نصّ مشترك بين لونَي القطعة الواحدة ---- */
const hydroBody = (colorAr) => `مبرّد مائيّ 360 ملم من Lian Li بشاشة **OLED منحنية مقاس 6.67 بوصة** على المضخّة، بنسخة 360TL (ثلاث مراوح UNI FAN TL Flex) باللون ${colorAr}. للتجميعات الاستعراضيّة الرائدة التي تكون الشاشة فيها جزءاً من شكل الجهاز، مع معالج مثل Ryzen 9 أو Core Ultra 9.

**التقنيات الأساسية المدعومة:**

[green]شاشة OLED منحنية 6.67 بوصة بدقّة 2288×1048:[/green] بسطوع 500 شمعة، وتتحرّك زاويتها بمحرّك أفقيّاً وعموديّاً، والوحدة مغناطيسيّة تُفكّ وتُركّب والجهاز يعمل — بحسب Lian Li.

[green]مراوح UNI FAN TL Flex بسماكة 28 ملم:[/green] حتى 2600 دورة/د وتدفّق 90.1 CFM وضغط 3.97 ملم ماء — ضغطٌ عالٍ مناسب للرادياتير.

[green]مضخّة حتى 2400 دورة/د، و2800 في وضع Turbo:[/green] بضجيجٍ لا يتجاوز 30 ديسيبل بحسب Lian Li.

[green]ضمان 6 سنوات لنظام التبريد:[/green] و3 سنوات للشاشة و3 للمراوح.

[green]تحكّم بالإضاءة والمراوح من L-Connect 3:[/green] لاسلكيّاً، أو مزامنة ARGB من اللوحة الأمّ بمنفذ 5V بثلاث سنون.

[yellow]مدعوم جزئياً أو ليس الأفضل فيه:[/yellow]

* ⚠️ رادياتير 400 ملم طولاً ومراوح بسماكة 28 ملم — تأكّد أنّ كيسك يقبل رادياتير 360 بهذه السماكة (نحو 52 ملم مع المراوح).
* المقابس الرسميّة AM4 وAM5 وLGA1700 وLGA1851 فقط — لا LGA1200 ولا الأقدم.
* سعره أعلى بكثير من مبرّدات 360 بلا شاشة بتبريدٍ قريب — أغلب الثمن للشاشة.

[red]غير مدعوم أو ليس من مزاياه الرئيسية:[/red]

* لا تذكر Lian Li قدرة تبديدٍ حراريّ (TDP) رسميّة.`;

const primeBody = (colorAr) => `مبرّد مائيّ 360 ملم من سلسلة Prime الجديدة عند ASUS باللون ${colorAr}، بمضخّة عليها **عدسة مرآة لا نهائيّة** قابلة للتبديل ومراوح ARGB مدمجة بكابلٍ واحد. خيارٌ متوسّط السعر لمعالج مثل Ryzen 7 أو Core i7/Ultra 7.

**التقنيات الأساسية المدعومة:**

[green]كابل واحد للمراوح والإضاءة:[/green] مراوح PRIME LC 36025 مدمجة في وحدةٍ واحدة، فيقلّ عدد الكابلات من ستّة إلى واحد بحسب ASUS.

[green]لوحة نحاسيّة بقنوات دقيقة ومضخّة ثلاثيّة الأطوار:[/green] منطقة تلامس أوسع مع المعالج، ومحمل خزفيّ وغلاف مضخّة من PPS.

[green]مراوح 120 ملم حتى 2200 دورة/د:[/green] تدفّق 75.7 CFM وضغط 3.2 ملم ماء، بضجيجٍ أقصى 34 ديسيبل.

[green]ضمان 6 سنوات:[/green] بحسب صفحة ASUS.

[green]يدعم كلّ المقابس الحاليّة:[/green] AM5 وAM4 وLGA1851 وLGA1700 وLGA1200 و115x، مع معجون حراريّ مطبّق مسبقاً، ومزامنة AURA.

[yellow]مدعوم جزئياً أو ليس الأفضل فيه:[/yellow]

* ⚠️ المراوح مدمجة في وحدةٍ واحدة — إن تعطّلت مروحة فقد لا تُستبدل بمروحة 120 ملم عاديّة.
* أنابيب 400 ملم — كافية لأغلب الكيسات، لكنها ليست الأطول.
* لا تذكر ASUS سرعة المضخّة ولا قدرة تبديدٍ رسميّة (TDP).

[red]غير مدعوم أو ليس من مزاياه الرئيسية:[/red]

* لا شاشة على المضخّة — نسخة Prime LC 360 ARGB LCD منفصلة وأغلى.`;

const a13Body = (colorAr) => `مبرّد مائيّ 240 ملم اقتصاديّ من MSI باللون ${colorAr}، بمضخّة مضيئة ومروحتين ARGB. يناسب معالجاً متوسّطاً مثل Ryzen 5/7 أو Core i5 لمن يريد مبرّداً مائيّاً بسعر مبرّد هوائيّ جيّد.

**التقنيات الأساسية المدعومة:**

[green]مضخّة 3800 دورة/د بضجيج 20 ديسيبل:[/green] متوسّط الضجيج بحسب MSI، وعمرها المتوقّع 25 ألف ساعة.

[green]قاعدة نحاسيّة وإضاءة ARGB Gen2:[/green] على المضخّة والمروحتين، بمنفذ 5V بثلاث سنون.

[green]مروحتان 120 ملم بتدفّق 62.6 CFM:[/green] بضجيج 31.1 ديسيبل، وتحكّم PWM.

[green]يدعم مقبس Intel القادم LGA1954:[/green] إلى جانب LGA1851 وLGA1700 وAM5 وAM4 — بحسب صفحة MSI.

[yellow]مدعوم جزئياً أو ليس الأفضل فيه:[/yellow]

* ⚠️ رادياتير 240 ملم: يكفي المعالجات المتوسّطة، لكنه ليس للمعالجات الأعلى حرارةً مثل Core i9/Ultra 9 تحت حملٍ طويل.
* مراوح بمحمل rifle (عمرها المتوقّع 40 ألف ساعة) — دون المحامل الكرويّة أو FDB.
* المضخّة تتّصل بمنفذ 3 سنون — اضبط سرعتها من BIOS إن أردت.
* لا تذكر MSI سرعة المراوح القصوى ولا مدّة الضمان.

[red]غير مدعوم أو ليس من مزاياه الرئيسية:[/red]

* لا شاشة ولا برنامج تحكّم مخصّص.`;

const PARTS = [
  /* ============================== Thermalright Assassin X 120 Refined SE ARGB (أسود) ============================== */
  {
    brand: 'Thermalright', name: 'Assassin X 120 Refined SE ARGB', tdpWattage: 0, performanceTier: 2,
    imageUrl: 'https://m.media-amazon.com/images/I/61I6Y12EXFL._AC_SL1500_.jpg',
    specs: { rgb: 'Yes', type: 'Air', color: 'Black', sizeMm: '148', fanSize: '120mm', sockets: S_TR_AIR, fanCount: '1' },
    offers: [
      A('B09LHLS4V4'),
      ML('thermalright-assassin-x-120-refined-se-argb-cpu-air-cooler-single-tower-4x6mm-heatpipes-120mm-argb-fan-1550rpm-66-17cfm-25-6db-s-fdb-bearing-black-assassin-x-120'),
      U('infiniarc', 'https://www.infiniarc.com/shop/cooler/assassin-x-120-refined-se-argb-thermalright-assassin-x-120-refined-se-argb-single-tower-cpu-black-air-cooler-13772'),
    ],
    description: `### Thermalright Assassin X 120 Refined SE ARGB — أسود

من أرخص المبرّدات الهوائيّة التي تستحقّ الشراء بدل مبرّد المعالج الأصليّ: برج واحد بأربعة أنابيب حراريّة ومروحة ARGB، بارتفاع 148 ملم يركب في أغلب الكيسات. لمعالج مثل Ryzen 5 7600 أو Core i5-14400F.

**التقنيات الأساسية المدعومة:**

[green]أربعة أنابيب حراريّة 6 ملم:[/green] تكفي المعالجات الاقتصاديّة والمتوسّطة في الألعاب.

[green]مروحة TL-C12C-S بمحمل S-FDB:[/green] 1550 دورة/د وتدفّق 66.17 CFM بضجيجٍ أقصى 25.6 ديسيبل — هادئة.

[green]ارتفاع 148 ملم ووزن 630 غراماً:[/green] يركب في أغلب الكيسات المتوسّطة والصغيرة.

[green]إضاءة ARGB:[/green] بمنفذ 5V بثلاث سنون تتزامن مع اللوحة الأمّ.

[green]يدعم المقابس الحاليّة:[/green] AM5 وAM4 وLGA1851 وLGA1700 وLGA1200 و115x بحسب Thermalright.

[yellow]مدعوم جزئياً أو ليس الأفضل فيه:[/yellow]

* ⚠️ برج واحد ومروحة واحدة: ليس لمعالجات الفئة العليا (Ryzen 9 أو Core i7/i9) تحت حملٍ طويل.
* تنبّه Thermalright إلى ترك مسافة للرامات الطويلة — تحقّق مع رامات بمشتّتٍ عالٍ.
* لا تذكر Thermalright قدرة تبديدٍ رسميّة (TDP) ولا مدّة الضمان في صفحة المنتج.

[red]غير مدعوم أو ليس من مزاياه الرئيسية:[/red]

* لا مروحة ثانية ولا برج مزدوج.

${alt('AXW', 'المبرّد نفسه باللون الأبيض لتجميعةٍ بيضاء.')}
https://www.thermalright.com/product/assassin-x-120-refined-se-argb/`,
  },

  /* ============================== Thermalright Phantom Spirit 120 Digital EVO ============================== */
  {
    brand: 'Thermalright', name: 'Phantom Spirit 120 Digital EVO', tdpWattage: 0, performanceTier: 4,
    imageUrl: 'https://m.media-amazon.com/images/I/71ChBlj8IKL._SL1500_.jpg',
    specs: { rgb: 'Yes', type: 'Air', color: 'Black', sizeMm: '160', fanSize: '120mm', sockets: S_TR_AIR, fanCount: '2', features: ['شاشة رقميّة على الغطاء تعرض حرارة المعالج'] },
    offers: [
      A('B0FHPQBMMD'),
      ML('thermalright-phantom-spirit-120-digital-evo-cpu-air-cooler-6mm-x-7-heat-pipes-c1100-pure-copper-pwm-fan-connector-2150-rpm-69-cfm-airflow-27-dba-noise-level-black-ps120digitalevo'),
    ],
    description: `### Thermalright Phantom Spirit 120 Digital EVO

نسخة من Phantom Spirit 120 EVO مع **شاشة رقميّة على الغطاء** تعرض حرارة المعالج وتردّده واستهلاكه. برجان وسبعة أنابيب حراريّة، لمعالج مثل Ryzen 7 9800X3D أو Core i7-14700K.

**التقنيات الأساسية المدعومة:**

[green]برجان وسبعة أنابيب حراريّة 6 ملم:[/green] على قاعدة من النحاس النقيّ C1100 المطليّ بالنيكل.

[green]شاشة رقميّة على الغطاء:[/green] تتّصل بمنفذ USB داخليّ (9 سنون) في اللوحة الأمّ، وتعرض في صور Thermalright حرارة المعالج وتردّده واستهلاكه بالواط ونسبة الاستخدام.

[green]مراوح TL-K12 بمحمل S-FDB V2:[/green] حتى 2150 دورة/د وتدفّق 69 CFM وضغط 2.87 ملم ماء، بضجيج 27 ديسيبل.

[green]إضاءة ARGB:[/green] بمنفذ 5V بثلاث سنون.

[green]يدعم المقابس الحاليّة:[/green] AM5 وAM4 وLGA1851 وLGA1700 وLGA1200 و115x.

[yellow]مدعوم جزئياً أو ليس الأفضل فيه:[/yellow]

* ⚠️ ارتفاعه 160 ملم وعرضه 135 ملم — تأكّد من ارتفاع المبرّد الذي يقبله كيسك ومن المسافة فوق الرامات.
* الشاشة تحتاج منفذ USB داخليّاً فارغاً في اللوحة الأمّ.
* لا تذكر Thermalright حجم الشاشة ولا قدرة التبديد (TDP) ولا الضمان في صفحة المنتج.

[red]غير مدعوم أو ليس من مزاياه الرئيسية:[/red]

* الشاشة لا تحسّن التبريد — الأداء نفسه تقريباً من دونها.

${alt('PSEVO', 'المبرّد نفسه بلا شاشة رقميّة وبسعرٍ أقلّ.')}
https://www.thermalright.com/product/phantom-spirit-120-digital-evo/`,
  },

  /* ============================== Thermalright Trofeo Vision 360 ARGB White ============================== */
  {
    brand: 'Thermalright', name: 'Trofeo Vision 360 ARGB White', tdpWattage: 0, performanceTier: 4,
    imageUrl: 'https://m.media-amazon.com/images/I/51Z0hWzg4wL._SL1500_.jpg',
    specs: { rgb: 'Yes', type: 'AIO', color: 'White', sizeMm: '360', fanSize: '120mm', sockets: S_TR_AIO, fanCount: '3', features: ['شاشة LCD مقاس 6.86 بوصة بدقّة 1280×480'] },
    offers: [
      A('B0FD76FHXT'),
      U('redzone', 'https://redzzone.com/products/thermalright-trofeo-vision-360-argb-white-air-cooler'),
    ],
    description: `### Thermalright Trofeo Vision 360 ARGB — أبيض

مبرّد مائيّ 360 ملم أبيض من Thermalright بـ**شاشة LCD عريضة مقاس 6.86 بوصة** على المضخّة. لتجميعةٍ بيضاء استعراضيّة بمعالج مثل Ryzen 7 أو Core Ultra 7.

**التقنيات الأساسية المدعومة:**

[green]شاشة 6.86 بوصة بدقّة 1280×480:[/green] شاشة مستطيلة طويلة على المضخّة.

[green]مضخّة حتى 6400 دورة/د:[/green] بتحكّم PWM بأربع سنون.

[green]ثلاث مراوح TL-UB36W بمحمل S-FDB V2:[/green] حتى 2150 دورة/د وتدفّق 69 CFM للمروحة وضغط 2.87 ملم ماء، بضجيجٍ أقصى 27 ديسيبل.

[green]ضمان 6 سنوات:[/green] بحسب صفحة Thermalright.

[green]يدعم مقابس كثيرة:[/green] AM5 وAM4 وLGA1851 وLGA1700 وLGA1200 و115x، وحتى LGA2066 وLGA2011.

[yellow]مدعوم جزئياً أو ليس الأفضل فيه:[/yellow]

* ⚠️ المضخّة كبيرة (187 × 82 × 81 ملم) لأنّها تحمل الشاشة — تحقّق من المسافة إلى زجاج الكيس الجانبيّ وفوق الرامات.
* رادياتير ألمنيوم بطول 403 ملم وسماكة 27 ملم.
* بعض إعلانات المتاجر تذكر دقّة 2400×1080 — صفحة Thermalright تقول 1280×480.

[red]غير مدعوم أو ليس من مزاياه الرئيسية:[/red]

* لا تذكر Thermalright قدرة تبديدٍ رسميّة (TDP) — وأغلب ثمنه للشاشة لا للتبريد.

${alt('TUFLCDW', 'مبرّد 360 أبيض بشاشة أصغر (2.8 بوصة) وسعرٍ أقلّ.')}
https://www.thermalright.com/product/trofeo-vision-360-argb-white/`,
  },

  /* ============================== Thermalright Wonder Vision 360 Turbo ARGB (أسود) ============================== */
  {
    brand: 'Thermalright', name: 'Wonder Vision 360 Turbo ARGB', tdpWattage: 0, performanceTier: 4,
    imageUrl: 'https://m.media-amazon.com/images/I/61FvNoFHGSL._SL1500_.jpg',
    specs: { rgb: 'Yes', type: 'AIO', color: 'Black', sizeMm: '360', fanSize: '120mm', sockets: S_TR_AIO, fanCount: '3', features: ['شاشة منحنية مقاس 6.67 بوصة بدقّة 2400×1080'] },
    offers: [
      A('B0FQ5M5RDX'),
      ML('thermalright-wonder-vision-360-turbo-argb-liquid-cpu-cooler-360mm-6-67-screen-size-3000rpm-rated-speed-44-7dba-noise-level-120-38cfm-air-flow-dual-ball-bearing-black-wv-360-turbo'),
    ],
    description: `### Thermalright Wonder Vision 360 Turbo ARGB — أسود

مبرّد مائيّ 360 ملم بـ**شاشة منحنية 6.67 بوصة** على المضخّة ومراوح «Turbo» سريعة جدّاً (3000 دورة/د). للتجميعات الاستعراضيّة بمعالج حارّ مثل Core i9-14900K أو Ryzen 9، لمن لا يمانع ضجيج المراوح تحت الحمل.

**التقنيات الأساسية المدعومة:**

[green]شاشة منحنية 6.67 بوصة بدقّة 2400×1080:[/green] على المضخّة.

[green]مراوح TL-K12-X28 Turbo بسماكة 28 ملم:[/green] حتى 3000 دورة/د وتدفّق 120.38 CFM وضغط 4.93 ملم ماء، بمحملين كرويّين.

[green]مضخّة حتى 6400 دورة/د:[/green] بتحكّم PWM بأربع سنون.

[green]ضمان 6 سنوات:[/green] بحسب صفحة Thermalright.

[green]يدعم مقابس كثيرة:[/green] AM5 وAM4 وLGA1851 وLGA1700 وLGA1200 و115x وLGA2066 وLGA2011.

[yellow]مدعوم جزئياً أو ليس الأفضل فيه:[/yellow]

* ⚠️ **ضجيج المراوح يصل 44.7 ديسيبل** بأقصى سرعة — عالٍ بوضوح، فاضبط منحنى المراوح من BIOS إن أردت الهدوء.
* مراوح بسماكة 28 ملم ورادياتير بسماكة 27 — تأكّد أنّ كيسك يقبل نحو 55 ملم في مكان الرادياتير.
* لا تذكر Thermalright عدد المراوح ولا قدرة التبديد (TDP) في صفحة المنتج.

[red]غير مدعوم أو ليس من مزاياه الرئيسية:[/red]

* ليس للتجميعات الهادئة — مراوح Turbo مصمّمة للأداء لا للصمت.

${alt('AQUA360', 'مبرّد مائيّ 360 من Thermalright نفسها بلا شاشة وبسعرٍ أقلّ بكثير.')}
https://www.thermalright.com/product/wonder-vision-360-turbo-argb/`,
  },

  /* ============================== Lian Li HydroShift II OLED Curved 360TL (أسود/أبيض) ============================== */
  {
    brand: 'Lian Li', name: 'HydroShift II OLED Curved 360TL', tdpWattage: 0, performanceTier: 4,
    imageUrl: 'https://m.media-amazon.com/images/I/710oP24p-ZL._SL1500_.jpg',
    specs: { rgb: 'Yes', type: 'AIO', color: 'Black', sizeMm: '360', fanSize: '120mm', sockets: 'AM5/AM4/LGA1851/LGA1700', fanCount: '3', features: ['شاشة OLED منحنية مقاس 6.67 بوصة بدقّة 2288×1048'] },
    offers: [
      A('B0H2VV9X54'),
      U('cazasouq', 'https://www.cazasouq.com/product/lian-li-hydroshift-ii-oled-curved-360tl-aio-liquid-cpu-cooler-black'),
    ],
    description: `### Lian Li HydroShift II OLED Curved 360TL — أسود

${hydroBody('الأسود')}

${alt('HSLCD', 'المبرّد من السلسلة نفسها بشاشة IPS دائريّة أصغر (2.1 بوصة) وسعرٍ أقلّ بكثير.')}
https://lian-li.com/product/hs2-oled-curved/`,
  },
  {
    brand: 'Lian Li', name: 'HydroShift II OLED Curved 360TL White', tdpWattage: 0, performanceTier: 4,
    imageUrl: 'https://m.media-amazon.com/images/I/61un25mOUqL._SL1500_.jpg',
    specs: { rgb: 'Yes', type: 'AIO', color: 'White', sizeMm: '360', fanSize: '120mm', sockets: 'AM5/AM4/LGA1851/LGA1700', fanCount: '3', features: ['شاشة OLED منحنية مقاس 6.67 بوصة بدقّة 2288×1048'] },
    offers: [
      A('B0H2VK27PH'),
      ML('lian-li-hydroshift-ii-oled-curved-liquid-cpu-cooler-360mm-radiator-3x-uni-fan-tl-flex-fans-6-67-2k-60hz-curved-oled-display-2600-rpm-fan-speed-white-ghs2oldc36tw'),
      U('cazasouq', 'https://www.cazasouq.com/product/lian-li-hydroshift-ii-oled-curved-360tl-aio-liquid-cpu-cooler-white'),
    ],
    description: `### Lian Li HydroShift II OLED Curved 360TL — أبيض

${hydroBody('الأبيض')}

${alt('GALW', 'مبرّد 360 أبيض من Lian Li بلا شاشة كبيرة وبسعرٍ أقلّ بكثير.')}
https://lian-li.com/product/hs2-oled-curved/`,
  },

  /* ============================== ASUS Prime LC 360 ARGB (أسود/أبيض) ============================== */
  {
    brand: 'ASUS', name: 'Prime LC 360 ARGB', tdpWattage: 0, performanceTier: 4,
    imageUrl: 'https://m.media-amazon.com/images/I/713guAw3qWL._SL1500_.jpg',
    specs: { rgb: 'Yes', type: 'AIO', color: 'Black', sizeMm: '360', fanSize: '120mm', sockets: S_TR_AIR, fanCount: '3', features: ['عدسة مرآة لا نهائيّة قابلة للتبديل على المضخّة'] },
    offers: [
      A('B08JLKL3GN'),
      ML('asus-prime-lc-360-argb-liquid-cpu-cooler-360mm-radiator-prime-lc-36025-integrated-fan-2200-rpm-fan-speed-75-7-cfm-airflow-400mm-sleeved-rubber-tube-black-90rc0101-b0eay0'),
    ],
    description: `### ASUS Prime LC 360 ARGB — أسود

${primeBody('الأسود')}

${alt('AQUA360', 'مبرّد مائيّ 360 بمراوح عاديّة قابلة للاستبدال وبسعرٍ أقلّ.')}
https://www.asus.com/motherboards-components/cooling/prime/prime-lc-360-argb/`,
  },
  {
    brand: 'ASUS', name: 'Prime LC 360 ARGB White', tdpWattage: 0, performanceTier: 4,
    imageUrl: 'https://m.media-amazon.com/images/I/71dfKxmp+nL._SL1500_.jpg',
    specs: { rgb: 'Yes', type: 'AIO', color: 'White', sizeMm: '360', fanSize: '120mm', sockets: S_TR_AIR, fanCount: '3', features: ['عدسة مرآة لا نهائيّة قابلة للتبديل على المضخّة'] },
    offers: [
      ML('asus-prime-lc-360-argb-liquid-cpu-cooler-360mm-radiator-3x-prime-lc-36025-integrated-fan-2200-rpm-fan-speed-75-7-cfm-airflow-400mm-sleeved-rubber-white-90rc0102-b0eay0'),
      U('infiniarc', 'https://www.infiniarc.com/shop/cooler/90rc0102-b0eay0-asus-prime-lc-360-cpu-liquid-cooler-argb-white-edition-9022'),
    ],
    description: `### ASUS Prime LC 360 ARGB White Edition

${primeBody('الأبيض (White Edition)')}

${alt('AQUA360W', 'مبرّد مائيّ 360 أبيض بمراوح عاديّة قابلة للاستبدال وبسعرٍ أقلّ.')}
https://www.asus.com/motherboards-components/cooling/prime/prime-lc-360-argb-white-edition/`,
  },

  /* ============================== MSI MAG CoreLiquid A13 240 (أسود/أبيض) ============================== */
  {
    brand: 'MSI', name: 'MAG CoreLiquid A13 240', tdpWattage: 0, performanceTier: 3,
    imageUrl: 'https://m.media-amazon.com/images/I/61W6A4Ugj5L._SL1500_.jpg',
    specs: { rgb: 'Yes', type: 'AIO', color: 'Black', sizeMm: '240', fanSize: '120mm', sockets: 'AM5/AM4/LGA1954/LGA1851/LGA1700', fanCount: '2' },
    offers: [
      A('B0DM4CBKFY'),
      ML('msi-mag-coreliquid-a13-240-liquid-cpu-cooler-240mm-radiator-size-2x-pre-installed-fans-3800-rpm-pump-speed-62-6-cfm-fan-airflow-rifle-bearing-fan-type-black-306-7zwca11-l80'),
    ],
    description: `### MSI MAG CORELIQUID A13 240 — أسود

${a13Body('الأسود')}

${alt('E240', 'أخوه من فئة MAG CoreLiquid E بالحجم نفسه، إن وجدته بسعرٍ قريب.')}
https://www.msi.com/Liquid-Cooling/MAG-CORELIQUID-A13-240/Specification`,
  },
  {
    brand: 'MSI', name: 'MAG CoreLiquid A13 240 White', tdpWattage: 0, performanceTier: 3,
    imageUrl: 'https://m.media-amazon.com/images/I/61V74xT8hiL._AC_SL1500_.jpg',
    specs: { rgb: 'Yes', type: 'AIO', color: 'White', sizeMm: '240', fanSize: '120mm', sockets: 'AM5/AM4/LGA1954/LGA1851/LGA1700', fanCount: '2' },
    offers: [
      A('B0DM4HXBXM'),
      ML('msi-mag-coreliquid-a13-240-liquid-cpu-cooler-240mm-radiator-size-2x-pre-installed-fans-3800-rpm-pump-speed-62-6-cfm-fan-airflow-rifle-bearing-fan-type-white-306-7zwca21-l80'),
      U('cazasouq', 'https://www.cazasouq.com/product/msi-mag-coreliquid-a13-240-cpu-liquid-cooler-white'),
    ],
    description: `### MSI MAG CORELIQUID A13 240 — أبيض

${a13Body('الأبيض')}

${alt('E240W', 'أخوه الأبيض من فئة MAG CoreLiquid E بالحجم نفسه، إن وجدته بسعرٍ قريب.')}
https://www.msi.com/Liquid-Cooling/MAG-CORELIQUID-A13-240/Specification`,
  },
];

// ---------------------------------------------------------------- التنفيذ

const COOLER = (await prisma.category.findFirst({ where: { name: 'Cooler' }, select: { id: true } })).id;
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
  p.categoryId = COOLER;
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
writeFileSync(`backups/added-missing-c-${stamp}.json`, JSON.stringify({ PARTS }, null, 2));
console.log(`\nنسخة احتياطية: backups/added-missing-c-${stamp}.json`);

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
