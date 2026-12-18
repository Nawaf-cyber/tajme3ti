/**
 * ============ القطع الناقصة — الدفعة و: ١٥ مبرّداً مائيّاً — 2026-12-18 ============
 *
 * تكملة الدفعة الأولى من _preview/missing-parts-2026-12-17.md بطلب نوّاف «ابدأ وتأكد من المعلومات التقنية كاملة +
 * الصورة واضحة». الشرط: **متوفّرة** في متجرين يُسحبان آليّاً، بالطراز واللون نفسيهما، ولا نسخة منها عندنا.
 *
 * التحقّق (2026-12-18):
 *   - أمازون (Scrape.do بإذن نوّاف): زرّ الشراء والتوفّر ورقم الطراز من جدول التفاصيل: CW-9061023-WW،
 *     L-S360A-DM3M-G0K، 306-7ZWDA21-L80، 306-7ZW4R14-813، AQUA ELITE 240 V3 D6، AE240 WHITE V3 D6، FI240 BLACK،
 *     FI240 WHITE-D1، FI360 BLACK، FI360 WHITE D6، FN360 BLACK ARGB، FN 360 WHITE ARGB، BW013.
 *   - كازاسوق: صفّ المنتج من واجهتهم (Supabase) — الباركود يطابق EAN الشركة: LD240 6933412728719،
 *     LD360 WH 6933412728740، Pure Loop 2 FX 240 4260052189023 (be quiet!)؛ ومخزونٌ > 0.
 *   - مايكرولس/ريدزون/كازاسوق: readProductPage = متوفّر، والطراز واللون في العنوان والرابط؛ وصور مايكرولس
 *     فُتحت بالعين للّون (أسود/أبيض).
 *   - الصور: MAIN من صفحة أمازون نفسها (1500 بكسل) وفُتحت كلّها؛ LD240 وLD360 White ليستا في أمازون ⇐ صورة
 *     DeepCool الرسميّة (800 بكسل) قُصّت حوافّها البيضاء إلى public/images/parts.
 *   - المواصفات من صفحات الشركات: Corsair وTRYX (shop.tryx.com، MPN مطابق) وMSI Specification وThermalright
 *     وbe quiet! (الصفحة القديمة legacy فيها الجدول كاملاً) وDeepCool.
 *
 *   أُسقطتا:
 *   - TRYX PANORAMA 360 White: باركود كازاسوق 6977029650315 لا يطابق نسخة أمازون (6977029650018)، ولأمازون نسختان
 *     (G0W وG1W «Asetek 8th Gen V2») — لا يُعرف أيّهما في كازاسوق.
 *   - Thermalright Peerless Assassin 120 Digital: مايكرولس يكتب «Black» في العنوان و«White» في المواصفات وصورته
 *     بيضاء، ونسخة أمازون سوداء.
 *
 *   node scripts/add-missing-f-2026-12-18.mjs           # عرض
 *   node scripts/add-missing-f-2026-12-18.mjs --apply   # تنفيذ
 */
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { writeFileSync, existsSync } from 'node:fs';
import 'dotenv/config';

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
const apply = process.argv.includes('--apply');

const A = (asin) => ({ store: 'amazon', url: `https://www.amazon.sa/dp/${asin}` });
const U = (store, url) => ({ store, url });
const ML = (slug) => U('microless', `https://saudi.microless.com/product/${slug}/`);
const CZ = (slug) => U('cazasouq', `https://www.cazasouq.com/product/${slug}`);
const IMG = (id) => `https://m.media-amazon.com/images/I/${id}._SL1500_.jpg`;

const TR = (slug) => `https://www.thermalright.com/product/${slug}/`;
const SOCK = 'AM5/AM4/LGA1851/LGA1700/LGA1200/LGA115X';

// البدائل: موجودة في القاعدة، أو من هذه الدفعة نفسها (تُربط بعد الإنشاء)
const ALT = {
  KRAKEN360: ['NZXT', 'Kraken Elite 360 RGB'],
  STAGEW: ['TRYX', 'STAGE 360 ARGB White'],
  A13240W: ['MSI', 'MAG CoreLiquid A13 240 White'],
  A13240: ['MSI', 'MAG CoreLiquid A13 240'],
  AE360: ['Thermalright', 'Aqua Elite 360 V3'],
  AE360W: ['Thermalright', 'Aqua Elite 360 V3 White'],
  AE240: ['Thermalright', 'Aqua Elite 240 V3'],
  FI360: ['Thermalright', 'Frozen Infinity 360'],
  FI360W: ['Thermalright', 'Frozen Infinity 360 White'],
  FN360B: ['Thermalright', 'Frozen Notte 360 Black ARGB V2'],
  FN360W: ['Thermalright', 'Frozen Notte 360 White ARGB V2'],
  FN240W: ['Thermalright', 'Frozen Notte 240 White ARGB V2'],
  LT240: ['DeepCool', 'LT240 ARGB'],
  LT360W: ['DeepCool', 'LT360 ARGB White'],
};
const altIds = {};
const alt = (k, ...why) => `---\nبإمكانك التوجه إلى [${ALT[k][0]} ${ALT[k][1]}](/components/@@${k}@@) إذا كان توجهك يتركز على الآتي:\n${why.map((w) => `* ${w}`).join('\n')}`;

// ---------------------------------------------------------------- Thermalright: قوالب مشتركة بين اللونين
const aquaElite240 = (white) => `### Thermalright Aqua Elite 240 V3${white ? ' White' : ''}

مبرّد مائيّ 240 مم من أرخص المبرّدات المائيّة المضيئة${white ? '، بنسخةٍ **بيضاء** كاملة: الرادييتر والمراوح والأنابيب' : ' بلونٍ أسود'}. لمعالجات الفئة المتوسّطة مثل Ryzen 5 9600X وCore Ultra 5 245K، ولمن يريد شكل التبريد المائيّ بسعر مبرّدٍ هوائيّ جيّد.

**التقنيات الأساسية المدعومة:**

[green]مضخّة 2800 دورة بإضاءة ARGB:[/green] رأسٌ مقاس 62×62×53 مم بموصّل PWM، وضجيجها حتى 23 ديسيبل بحسب Thermalright.

[green]مروحتا ${white ? 'TL-C12W-S' : 'TL-C12B-S'} V2 مقاس 120 مم:[/green] حتى 1500 دورة بتدفّق 66.17 CFM وضجيجٍ أقصاه 25.6 ديسيبل، بمحامل S-FDB وإضاءة ARGB.

[green]تتحكّم بها اللوحة الأمّ مباشرةً:[/green] موصّلات PWM بأربع سنون وARGB بثلاث سنون (5 فولت) — لا برنامج إضافيّ.

[green]يدعم المقابس الحاليّة والقديمة:[/green] AM5 وAM4، وLGA1851 وLGA1700 وLGA1200 و115X.

[yellow]مدعوم جزئياً أو ليس الأفضل فيه:[/yellow]

* ⚠️ المراوح بطيئة (1500 دورة) وضغط هوائها 1.53 ملم ماء فقط — تكفي معالجاً متوسّطاً، وتتعب مع Ryzen 9 وCore Ultra 9 تحت الحمل الطويل.
* الضمان ثلاث سنوات، أقلّ من خمس سنوات في Frozen Notte وFrozen Infinity من الشركة نفسها.
* عمر المضخّة المُعلن 40 ألف ساعة.

[red]غير مدعوم أو ليس من مزاياه الرئيسية:[/red]

* لا شاشة ولا برنامج تحكّم — الإضاءة والسرعة من اللوحة الأمّ.

${alt(white ? 'AE360W' : 'AE360', `رادييتر 360 مم من السلسلة نفسها${white ? ' وباللون الأبيض' : ''} لمعالجٍ أعلى استهلاكاً.`)}
${TR(white ? 'aqua-elite-240-white-v3' : 'aqua-elite-240-v3')}`;

const frozenInfinity = (size, white) => `### Thermalright Frozen Infinity ${size}${white ? ' White' : ''}

مبرّد مائيّ ${size} مم بتصميم **«المرآة اللانهائيّة»** في رأس المضخّة والمراوح: إضاءةٌ تتكرّر في العمق فتبدو كأنها نفق${white ? '، بنسخةٍ **بيضاء**' : ''}. ${size === 360 ? 'لمعالجات قويّة مثل Ryzen 7 9800X3D وCore Ultra 7 265K' : 'لمعالجات الفئة المتوسّطة مثل Ryzen 5 9600X وCore Ultra 5 245K'}، ولمن يهمّه شكل التجميعة.

**التقنيات الأساسية المدعومة:**

[green]${size === 360 ? 'ثلاث مراوح' : 'مروحتا'} ${white ? 'TL-M12W' : 'TL-M12'} بإضاءة ARGB:[/green] حتى 2000 دورة بتدفّق 68.9 CFM وضغط 2.21 ملم ماء، وضجيجٍ أقصاه 28.2 ديسيبل، بمحامل S-FDB.

[green]رادييتر ألومنيوم ${size === 360 ? '397' : '277'}×120×27 مم:[/green] ورأس مضخّة 63×63×60 مم بموصّل PWM.

[green]ضمان خمس سنوات:[/green] بحسب Thermalright.

[green]يدعم المقابس الحاليّة والقديمة:[/green] AM5 وAM4، وLGA1851 وLGA1700 وLGA1200 و115X — والإضاءة والسرعة من اللوحة الأمّ (ARGB بثلاث سنون 5 فولت).

[yellow]مدعوم جزئياً أو ليس الأفضل فيه:[/yellow]

* ⚠️ إطار المروحة **124 مم** لا 120 (124×120×25) — تأكّد من مساحة سقف الكيس أو واجهته قبل الشراء.
* المروحة ثقيلة نسبيّاً (175 غراماً)، وThermalright لا تذكر سرعة المضخّة لهذا الطراز.
${size === 360 ? '* الرادييتر 360 مم يحتاج كيساً يقبل هذا المقاس في السقف أو الواجهة.' : '* 240 مم لا يكفي معالجات Ryzen 9 وCore Ultra 9 تحت الحمل الطويل.'}

[red]غير مدعوم أو ليس من مزاياه الرئيسية:[/red]

* لا شاشة حرارة ولا برنامج تحكّم خاصّ.

${size === 240
    ? alt(white ? 'FI360W' : 'FI360', `النسخة 360 مم من التصميم نفسه${white ? ' بالأبيض' : ''} لمعالجٍ أقوى.`)
    : alt(white ? 'FN360W' : 'FN360B', 'مبرّد 360 مم من Thermalright بمضخّة 5300 دورة ومراوح أعلى تدفّقاً (72.37 CFM)، بلا تصميم المرآة.')}
${TR(`frozen-infinity-${size}${white ? '-white' : ''}`)}`;

const frozenNotte360 = (white) => `### Thermalright Frozen Notte 360 ${white ? 'White' : 'Black'} ARGB V2

مبرّد مائيّ 360 مم من Thermalright بسعرٍ قريب من مبرّدات 240${white ? '، بنسخةٍ **بيضاء**' : ''}. مضخّة سريعة وثلاث مراوح بإضاءة ARGB، لمعالجات مثل Ryzen 7 9800X3D وCore Ultra 7 265K.

**التقنيات الأساسية المدعومة:**

[green]مضخّة 5300 دورة:[/green] برأس 72×72×54 مم وموصّل PWM، وقدرةٍ لا تتجاوز 1.5 واط.

[green]ثلاث مراوح ${white ? 'TL-E12W-S' : 'TL-E12B-S'} مقاس 120 مم:[/green] حتى 2000 دورة بتدفّق 72.37 CFM وضغط 2.87 ملم ماء، وضجيجٍ أقصاه 27.7 ديسيبل، بمحامل S-FDB.

[green]ضمان خمس سنوات:[/green] بحسب Thermalright، ورادييتر ألومنيوم.

[green]يدعم المقابس الحاليّة والقديمة:[/green] AM5 وAM4، وLGA1851 وLGA1700 وLGA1200 و115X — والإضاءة من اللوحة الأمّ (ARGB بثلاث سنون 5 فولت).

[yellow]مدعوم جزئياً أو ليس الأفضل فيه:[/yellow]

* ⚠️ ضجيج المضخّة حتى 28 ديسيبل بحسب Thermalright — أعلى من مضخّات أهدأ مثل Aqua Elite (23)، وتُسمع في جهازٍ هادئ إن تُركت على أقصى سرعة.
* عمر المضخّة المُعلن 40 ألف ساعة.
* الرادييتر 360 مم يحتاج كيساً يقبل هذا المقاس في السقف أو الواجهة.

[red]غير مدعوم أو ليس من مزاياه الرئيسية:[/red]

* لا شاشة حرارة ولا برنامج تحكّم خاصّ.

${white
    ? alt('FN240W', 'النسخة 240 مم البيضاء من السلسلة نفسها لكيسٍ لا يتّسع لـ360.')
    : alt('FI360', 'مبرّد 360 مم من Thermalright بتصميم «المرآة اللانهائيّة» لمن يهمّه الشكل أكثر.')}
${TR(`frozen-notte-360-${white ? 'white' : 'black'}-argb-v2`)}`;

const ldDeep = (size, white) => `### DeepCool LD${size}${white ? ' White' : ''}

مبرّد مائيّ ${size} مم من DeepCool بشاشة **رقميّة** على رأس المضخّة تعرض حرارة المعالج واستهلاكه بالواط ونسبة استخدامه${white ? '، بنسخةٍ **بيضاء** كاملة' : ''}. ${size === 360 ? 'لمعالجات قويّة مثل Ryzen 7 9800X3D وCore Ultra 7 265K' : 'لمعالجات الفئة المتوسّطة مثل Ryzen 5 9600X وCore Ultra 5 245K'}.

**التقنيات الأساسية المدعومة:**

[green]شاشة حالة المعالج:[/green] أرقام كبيرة تُقرأ من خلف زجاج الكيس، تعمل عبر منفذ USB 2.0 داخليّ وبرنامج DeepCool على Windows 10 و11.

[green]${size === 360 ? 'ثلاث مراوح' : 'مروحتا'} FD12 ARGB${white ? ' WH' : ''}:[/green] من 600 إلى 2400 دورة بتدفّق 72.04 CFM وضغط 3.48 ملم ماء، بمحامل Hydro.

[green]مضخّة 3400 دورة:[/green] برأس 89×78×53 مم، ورادييتر ألومنيوم ${size === 360 ? '402' : '282'}×120×27 مم وأنابيب 410 مم.

[green]يدعم المقابس الحاليّة والقديمة:[/green] AM5 وAM4، وLGA1851 وLGA1700 وLGA1200 و115X، والمعجون موضوعٌ مسبقاً.

[yellow]مدعوم جزئياً أو ليس الأفضل فيه:[/yellow]

* ⚠️ المراوح تصل إلى 38.7 ديسيبل على أقصى سرعة — قويّة لكنها تُسمع؛ اضبط منحنى السرعة من اللوحة الأمّ.
* الشاشة تحتاج منفذ USB 2.0 فارغاً في اللوحة والبرنامج شغّالاً لتعرض الأرقام.
* المضخّة بموصّل ثلاث سنون بلا PWM، فتعمل غالباً بسرعةٍ ثابتة.

[red]غير مدعوم أو ليس من مزاياه الرئيسية:[/red]

* الشاشة أرقامٌ فقط — لا صور ولا صور متحرّكة مثل مبرّدات شاشات LCD.

${white
    ? alt('LT360W', 'مبرّد DeepCool أبيض بمقاس 360 مم بلا شاشة الحالة.')
    : alt('LT240', 'مبرّد DeepCool بمقاس 240 مم بلا شاشة الحالة.')}
${size === 360
    ? 'https://www.deepcool.com/products/Cooling/cpuliquidcoolers/LD360-WH-360mm-Liquid-Cooler-With-Status-Display-1851-1700-AM5/2024/18651.shtml'
    : 'https://www.deepcool.com/products/Cooling/cpuliquidcoolers/LD240-Liquid-Cooler-with-a-Multi-Line-Display-1851-1700-AM5/2024/18030.shtml'}`;

const aioSpecs = (size, fans, color, extra = {}) => ({ rgb: 'Yes', type: 'AIO', color, sizeMm: String(size), fanSize: '120mm', sockets: SOCK, fanCount: String(fans), ...extra });

const PARTS = [
  /* ============================== Corsair iCUE LINK TITAN 360 RX LCD ============================== */
  {
    cat: 'Cooler', brand: 'Corsair', name: 'iCUE LINK TITAN 360 RX LCD', tdpWattage: 0, performanceTier: 5,
    imageUrl: IMG('718andDifNL'),
    specs: { ...aioSpecs(360, 3, 'Black'), sockets: 'AM5/AM4/LGA1851/LGA1700', features: ['شاشة IPS مقاس 2.1 بوصة'] },
    offers: [
      A('B0DF7CZ9D8'),
      ML('corsair-icue-link-titan-360-rx-lcd-aio-liquid-cpu-cooler-customizable-lcd-screen-compatible-with-intel-socket-lga-1851-1700-amd-am5-am4-addressable-rgb-extreme-cooling-black-cw-9061023-ww'),
      U('redzone', 'https://redzzone.com/products/%D9%85%D8%A8%D8%B1%D8%AF-%D9%85%D8%A7%D8%A6%D9%8A-%D9%84%D9%84%D9%85%D8%B9%D8%A7%D9%84%D8%AC-%D9%83%D9%88%D8%B1%D8%B3%D9%8A%D8%B1-corsair-icue-link-titan-360-rx-lcd-rgb-cw-9061023-ww'),
    ],
    description: `### Corsair iCUE LINK TITAN 360 RX LCD

مبرّد Corsair المائيّ الرائد بمقاس 360 مم وشاشة LCD دائريّة على رأس المضخّة. لمعالجات قويّة مثل Core Ultra 9 285K وRyzen 9 9950X3D، ولمن يبني على نظام iCUE LINK (كابلٌ واحد يربط المراوح والمضخّة ببعضها).

**التقنيات الأساسية المدعومة:**

[green]شاشة IPS مقاس 2.1 بوصة بدقّة 480×480:[/green] تعرض الحرارة أو صوراً وصوراً متحرّكة من برنامج iCUE (مع مكتبة GIPHY).

[green]مضخّة FlowDrive بمحرّكٍ ثلاثيّ الأطوار:[/green] وقاعدة نحاسيّة عليها معجون Corsair XTM70 موضوعٌ مسبقاً، وحول المضخّة 44 ضوء RGB.

[green]ثلاث مراوح RX120 RGB:[/green] من 300 إلى 2100 دورة، بتدفّق حتى 73.5 CFM وضغط حتى 4.33 ملم ماء، وضجيجٍ من 10 إلى 36 ديسيبل.

[green]الموزّع iCUE LINK System Hub في العلبة:[/green] وغطاء المضخّة قابلٌ للتبديل بنظام CapSwap، وأنابيب 450 مم، وضمان ستّ سنوات.

[yellow]مدعوم جزئياً أو ليس الأفضل فيه:[/yellow]

* ⚠️ الشاشة والإضاءة والسرعة كلّها عبر برنامج iCUE — لا تحكّم من اللوحة الأمّ.
* السعر أعلى بكثير من مبرّدات 360 بلا شاشة، والتبريد نفسه لا يزيد بالشاشة.
* Corsair تذكر AM5 وAM4 وLGA1851 وLGA1700 فقط.

[red]غير مدعوم أو ليس من مزاياه الرئيسية:[/red]

* مراوح iCUE LINK لا تعمل إلا مع موزّع Corsair — لا تُركّب على منافذ المراوح في اللوحة.

${alt('KRAKEN360', 'مبرّد 360 مم بشاشةٍ أكبر (2.72 بوصة) من NZXT.')}
https://www.corsair.com/us/en/p/cpu-coolers/cw-9061023-ww/icue-link-titan-360-rx-lcd-liquid-cpu-cooler-black-cw-9061023-ww`,
  },

  /* ============================== TRYX STAGE 360 ARGB (أسود) ============================== */
  {
    cat: 'Cooler', brand: 'TRYX', name: 'STAGE 360 ARGB', tdpWattage: 0, performanceTier: 5,
    imageUrl: IMG('616mM58oh1L'),
    specs: { ...aioSpecs(360, 3, 'Black'), sockets: 'AM5/AM4/LGA1851/LGA1700', tdpRating: '280', features: ['شاشتان IPS مقاس 4 بوصات'] },
    offers: [
      A('B0G6K8XFC8'),
      ML('tryx-stage-360-argb-360mm-aio-liquid-cpu-cooler-dual-4-inch-ips-display-asetek-7th-gen-v2-pump-280w-tdp-65-64-cfm-high-airflow-argb-gaming-cooler-black-l-s360a-dm3m-g0k'),
      CZ('tryx-stage-argb-360mm-liquid-cooler-black'),
    ],
    description: `### TRYX STAGE 360 ARGB

مبرّد مائيّ 360 مم بلونٍ أسود، على رأسه **شاشتان** IPS مقاس 4 بوصات على شكل مكعّب، تعرضان الحرارة أو الصور. لمعالجات قويّة مثل Ryzen 7 9800X3D وCore Ultra 7 265K، ولمن يريد الرأس قطعةً تُرى من خلف الزجاج.

**التقنيات الأساسية المدعومة:**

[green]شاشتان IPS مقاس 4 بوصات:[/green] بدقّة 720p وكثافة 254 نقطة في البوصة وتحديث 60 هرتز.

[green]مضخّة Asetek من الجيل السابع (V2):[/green] من 800 إلى 2800 دورة، وقدرة تبريد 280 واط بحسب TRYX.

[green]ثلاث مراوح ARGB مقاس 120 مم:[/green] من 500 إلى 1850 دورة، بتدفّق 65.64 CFM وضغط 2.49 ملم ماء، وضجيجٍ حتى 28.87 ديسيبل.

[green]ضمان ستّ سنوات للمبرّد:[/green] وثلاث سنوات للشاشتين.

[yellow]مدعوم جزئياً أو ليس الأفضل فيه:[/yellow]

* ⚠️ الرأس كبير (125×104×91 مم) — تأكّد أنه لا يصطدم بزجاج الكيس أو بأنابيب أخرى.
* الشاشتان ترفعان السعر كثيراً، والتبريد نفسه متاحٌ بأقلّ من نصفه.
* المراوح أبطأ (1850 دورة) من مراوح مبرّدات الأداء.

[red]غير مدعوم أو ليس من مزاياه الرئيسية:[/red]

* لا يُنصح به لمن لا يهمّه الشكل والشاشات.

${alt('STAGEW', 'المبرّد نفسه بنسخته البيضاء.')}
https://shop.tryx.com/products/tryx-stage360`,
  },

  /* ============================== MSI MAG CORELIQUID A13 360 WHITE ============================== */
  {
    cat: 'Cooler', brand: 'MSI', name: 'MAG CoreLiquid A13 360 White', tdpWattage: 0, performanceTier: 4,
    imageUrl: IMG('61VaUzSHTVL'),
    specs: { ...aioSpecs(360, 3, 'White'), sockets: 'AM5/AM4/LGA1851/LGA1700' },
    offers: [
      A('B0BSLS6YRG'),
      ML('msi-mag-coreliquid-a13-360-liquid-cpu-cooler-360mm-radiator-size-3x-pre-installed-fans-3800-pump-speed-62-6-cfm-airflow-rifle-bearing-fan-type-white-306-7zwda21-l80'),
      CZ('msi-mag-coreliquid-a13-360-cpu-liquid-cooler-white'),
    ],
    description: `### MSI MAG CORELIQUID A13 360 WHITE

مبرّد مائيّ 360 مم **أبيض** من MSI بسعرٍ قريب من مبرّدات 240. لمن يبني تجميعةً بيضاء بمعالج مثل Ryzen 7 9800X3D أو Core Ultra 7 265K ويريد رادييتر كبيراً بلا مبالغة في السعر.

**التقنيات الأساسية المدعومة:**

[green]مضخّة 3800 دورة:[/green] برأس 70.9×69.3×57 مم وقاعدة نحاسيّة، وضجيجٍ متوسّطه 20 ديسيبل بحسب MSI.

[green]ثلاث مراوح 120 مم بإضاءة ARGB Gen2:[/green] بتدفّق 62.6 CFM وضجيج 31.1 ديسيبل، بمحامل Rifle وتحكّم PWM — والرأس مضيءٌ أيضاً.

[green]رادييتر ألومنيوم 394×119.6×27.2 مم:[/green] وأنابيب EPDM بطول 390 مم.

[green]يدعم المقابس الحاليّة:[/green] AM5 وAM4، وLGA1851 وLGA1700 (وMSI تذكر LGA1954 القادم)، والمعجون في العلبة.

[yellow]مدعوم جزئياً أو ليس الأفضل فيه:[/yellow]

* ⚠️ عمر المضخّة المُعلن **25 ألف ساعة** فقط — أقلّ بكثير من 40 ألفاً إلى 100 ألف في مبرّدات أخرى.
* المراوح متوسّطة التدفّق (62.6 CFM)، فالرادييتر الكبير هو ما يصنع الفرق لا المراوح.
* الرادييتر 360 مم يحتاج كيساً يقبل هذا المقاس.

[red]غير مدعوم أو ليس من مزاياه الرئيسية:[/red]

* لا شاشة حرارة ولا برنامج تحكّم خاصّ.

${alt('A13240W', 'النسخة 240 مم البيضاء نفسها لكيسٍ لا يتّسع لـ360 ومعالجٍ أخفّ.')}
https://www.msi.com/Liquid-Cooling/MAG-CORELIQUID-A13-360/Specification`,
  },

  /* ============================== MSI MAG CORELIQUID M240 ============================== */
  {
    cat: 'Cooler', brand: 'MSI', name: 'MAG CoreLiquid M240', tdpWattage: 0, performanceTier: 3,
    imageUrl: IMG('712VnLqc1cL'),
    specs: aioSpecs(240, 2, 'Black'),
    offers: [
      A('B0C4WJ8C9X'),
      CZ('msi-mag-coreliquid-m240-cpu-liquid-cooler'),
    ],
    description: `### MSI MAG CORELIQUID M240

مبرّد مائيّ 240 مم أسود من MSI بمراوح قويّة التدفّق وإضاءة ARGB. لمعالجات الفئة المتوسّطة مثل Ryzen 5 9600X وCore Ultra 5 245K وCore i5-14600K.

**التقنيات الأساسية المدعومة:**

[green]مروحتان 120 مم بتدفّق حتى 78.73 CFM:[/green] بمحامل كرويّة مزدوجة وعمرٍ مُعلن 70 ألف ساعة، وتحكّم PWM وإضاءة ARGB.

[green]مضخّة 3100 دورة بعمر 100 ألف ساعة:[/green] برأس 67.3×60×55.9 مم وضجيجٍ 20 ديسيبل بحسب MSI.

[green]رادييتر ألومنيوم 277×120×27 مم:[/green] بمقاس 240 الذي يدخل أغلب الكيسات.

[green]يدعم المقابس الحاليّة والقديمة:[/green] AM5 وAM4، وLGA1851 وLGA1700 وLGA1200 و115X، وLGA2011 و2066.

[yellow]مدعوم جزئياً أو ليس الأفضل فيه:[/yellow]

* ⚠️ 240 مم لا يكفي معالجات Ryzen 9 وCore Ultra 9 تحت الحمل الطويل.
* المراوح بمحامل كرويّة — تدوم طويلاً لكنها أعلى صوتاً عادةً من محامل الزيت والمغناطيس على السرعة نفسها، وMSI لا تذكر ضجيجها.
* القاعدة نحاسٌ مع بلاستيك بحسب MSI.

[red]غير مدعوم أو ليس من مزاياه الرئيسية:[/red]

* لا شاشة حرارة ولا برنامج تحكّم خاصّ — الإضاءة والسرعة من اللوحة الأمّ.

${alt('A13240', 'مبرّد MSI بمقاس 240 مم نفسه وبسعرٍ أقلّ.')}
https://www.msi.com/Liquid-Cooling/MAG-CORELIQUID-M240/Specification`,
  },

  /* ============================== Thermalright Aqua Elite 240 V3 (أسود/أبيض) ============================== */
  {
    cat: 'Cooler', brand: 'Thermalright', name: 'Aqua Elite 240 V3', tdpWattage: 0, performanceTier: 3,
    imageUrl: IMG('51QyT7RIwuL'),
    specs: aioSpecs(240, 2, 'Black'),
    offers: [
      A('B0CCP7F5Z8'),
      ML('thermalright-aqua-elite-240-v3-cpu-liquid-cooler-240mm-radiator-dual-120mm-pwm-fans-argb-lighting-s-fdb-bearing-intel-lga-1700-1851-amd-am4-am5-black-aqua-elite-240-v3'),
    ],
    description: aquaElite240(false),
  },
  {
    cat: 'Cooler', brand: 'Thermalright', name: 'Aqua Elite 240 V3 White', tdpWattage: 0, performanceTier: 3,
    imageUrl: IMG('61ldKN+x8lL'),
    specs: aioSpecs(240, 2, 'White'),
    offers: [
      A('B0CDPG992C'),
      ML('thermalright-aqua-elite-240-v3-cpu-liquid-cooler-240mm-radiator-dual-120mm-pwm-fans-argb-lighting-s-fdb-bearing-intel-lga-1700-1851-amd-am4-am5-white-aqua-elite-240-v3'),
    ],
    description: aquaElite240(true),
  },

  /* ============================== Thermalright Frozen Infinity 240/360 (أسود/أبيض) ============================== */
  {
    cat: 'Cooler', brand: 'Thermalright', name: 'Frozen Infinity 240', tdpWattage: 0, performanceTier: 3,
    imageUrl: IMG('61UnRqH3B8L'),
    specs: aioSpecs(240, 2, 'Black'),
    offers: [
      A('B0D73BKGXL'),
      ML('thermalright-frozen-infinity-240-liquid-cpu-cooler-240mm-2x-120mm-argb-fans-2000rpm-68-9cfm-s-fdb-bearing-pwm-intel-lga1851-1700-2066-amd-am5-am4-black-frozen-inf-240'),
    ],
    description: frozenInfinity(240, false),
  },
  {
    cat: 'Cooler', brand: 'Thermalright', name: 'Frozen Infinity 240 White', tdpWattage: 0, performanceTier: 3,
    imageUrl: IMG('61CHe59SIVL'),
    specs: aioSpecs(240, 2, 'White'),
    offers: [
      A('B0D73BNJ2N'),
      ML('thermalright-frozen-infinity-240-liquid-cpu-cooler-240mm-2x-120mm-argb-fans-2000rpm-68-9cfm-s-fdb-bearing-pwm-intel-lga1851-1700-2066-amd-am5-am4-white-frozen-inf-240'),
    ],
    description: frozenInfinity(240, true),
  },
  {
    cat: 'Cooler', brand: 'Thermalright', name: 'Frozen Infinity 360', tdpWattage: 0, performanceTier: 4,
    imageUrl: IMG('610sEITGP9L'),
    specs: aioSpecs(360, 3, 'Black'),
    offers: [
      A('B0D73CDLK5'),
      ML('thermalright-frozen-infinity-360-liquid-cpu-cooler-360mm-3x-120mm-argb-fans-2000rpm-68-9cfm-s-fdb-bearing-pwm-intel-lga1851-1700-2066-amd-am5-am4-black-frozen-inf-360'),
    ],
    description: frozenInfinity(360, false),
  },
  {
    cat: 'Cooler', brand: 'Thermalright', name: 'Frozen Infinity 360 White', tdpWattage: 0, performanceTier: 4,
    imageUrl: IMG('619tcNmm-CL'),
    specs: aioSpecs(360, 3, 'White'),
    offers: [
      A('B0D72CMRT1'),
      ML('thermalright-frozen-infinity-360-liquid-cpu-cooler-360mm-3x-120mm-argb-fans-2000rpm-68-9cfm-s-fdb-bearing-pwm-intel-lga1851-1700-2066-amd-am5-am4-white-frozen-inf-360'),
    ],
    description: frozenInfinity(360, true),
  },

  /* ============================== Thermalright Frozen Notte 360 ARGB V2 (أسود/أبيض) ============================== */
  {
    cat: 'Cooler', brand: 'Thermalright', name: 'Frozen Notte 360 Black ARGB V2', tdpWattage: 0, performanceTier: 4,
    imageUrl: IMG('61C9UD7CQ9L'),
    specs: aioSpecs(360, 3, 'Black'),
    offers: [
      A('B0D3DYRCMG'),
      ML('thermalright-frozen-notte-360-argb-v2-liquid-cpu-cooler-360mm-radiator-5300rpm-pump-rated-speed-28dba-noise-level-72-37cfm-air-flow-s-fdb-bearing-aluminum-radiator-black-frozen-nt-360v2'),
    ],
    description: frozenNotte360(false),
  },
  {
    cat: 'Cooler', brand: 'Thermalright', name: 'Frozen Notte 360 White ARGB V2', tdpWattage: 0, performanceTier: 4,
    imageUrl: IMG('61UwCC+HQML'),
    specs: aioSpecs(360, 3, 'White'),
    offers: [
      A('B0D3DZK6WP'),
      ML('thermalright-frozen-notte-360-argb-v2-liquid-cpu-cooler-360mm-radiator-5300rpm-pump-rated-speed-28dba-noise-level-72-37cfm-air-flow-s-fdb-bearing-aluminum-radiator-white-frozen-nt-360v2'),
    ],
    description: frozenNotte360(true),
  },

  /* ============================== be quiet! Pure Loop 2 FX 240 ============================== */
  {
    cat: 'Cooler', brand: 'be quiet!', name: 'Pure Loop 2 FX 240', tdpWattage: 0, performanceTier: 3,
    imageUrl: IMG('71m3rg2XYzL'),
    specs: aioSpecs(240, 2, 'Black'),
    offers: [
      A('B0B7NSKYTZ'),
      CZ('be-quiet-pure-loop-2-fx-240mm-liquid-cooler'),
    ],
    description: `### be quiet! Pure Loop 2 FX 240

مبرّد مائيّ 240 مم من be quiet! بمراوح Light Wings المضيئة، **وهدوءٌ** هو ما تُعرف به الشركة. لمعالجات الفئة المتوسّطة مثل Ryzen 5 9600X وCore Ultra 5 245K، ولمن يضع الجهاز قريباً منه.

**التقنيات الأساسية المدعومة:**

[green]ضجيجٌ منخفض:[/green] 16.7 ديسيبل على نصف السرعة، و26.3 على 75٪، و32.3 على أقصاها — بحسب be quiet!.

[green]مضخّة مزدوجة العزل حتى 5500 دورة:[/green] تُضبط بين 4000 و5500 عبر PWM، وقاعدة نحاسيّة مطليّة بالنيكل.

[green]مروحتا Light Wings 120 مم عالية السرعة:[/green] حتى 2500 دورة بضغط 2.6 ملم ماء، بمحامل Rifle وعمرٍ 60 ألف ساعة، وإضاءة ARGB.

[green]منفذ لإعادة تعبئة السائل:[/green] وقارورة سائل 100 مل في العلبة، وموزّع ARGB-PWM يجمع حتى ستّ قطع، وأنابيب 400 مم.

[green]يدعم المقابس الحاليّة والقديمة:[/green] AM5 وAM4، وLGA1851 وLGA1700 وLGA1200 و115X و2066.

[yellow]مدعوم جزئياً أو ليس الأفضل فيه:[/yellow]

* ⚠️ تدفّق المراوح 52.3 CFM فقط — أقلّ من مبرّدات 240 أخرى، فهو للهدوء لا لأقصى تبريد.
* 240 مم لا يكفي معالجات Ryzen 9 وCore Ultra 9 تحت الحمل الطويل.
* الضمان ثلاث سنوات.

[red]غير مدعوم أو ليس من مزاياه الرئيسية:[/red]

* لا شاشة حرارة، والإضاءة من موزّع ARGB أو اللوحة الأمّ لا من برنامجٍ خاصّ.

${alt('AE240', 'مبرّد 240 مم مضيء بسعرٍ أقلّ بكثير إن لم يكن الهدوء أولويّتك.')}
https://www.bequiet.com/en/watercooler/3745`,
  },

  /* ============================== DeepCool LD240 / LD360 White ============================== */
  {
    cat: 'Cooler', brand: 'DeepCool', name: 'LD240', tdpWattage: 0, performanceTier: 3,
    imageUrl: '/images/parts/deepcool-ld240.jpg',
    specs: aioSpecs(240, 2, 'Black', { features: ['شاشة رقميّة لحرارة المعالج واستهلاكه'] }),
    offers: [
      ML('deepcool-ld240-optimized-240mm-liquid-cpu-cooler-with-multiline-led-digital-display-real-time-cpu-status-2x-120mm-fd12-argb-fans-2400-rpm-fan-speed-72-04-cfm-airflow-black-r-ld240-bkmsn-g-1'),
      CZ('deepcool-aio-liquid-cooler-ld240-digital-lcd-black'),
    ],
    description: ldDeep(240, false),
  },
  {
    cat: 'Cooler', brand: 'DeepCool', name: 'LD360 White', tdpWattage: 0, performanceTier: 4,
    imageUrl: '/images/parts/deepcool-ld360-white.jpg',
    specs: aioSpecs(360, 3, 'White', { features: ['شاشة رقميّة لحرارة المعالج واستهلاكه'] }),
    offers: [
      ML('deepcool-ld360-optimized-360mm-liquid-cpu-cooler-with-multiline-led-digital-display-real-time-cpu-status-3x-120mm-fd12-argb-fans-2400-rpm-fan-speed-72-04-cfm-airflow-white-r-ld360-whdmmn-g-1'),
      CZ('deepcool-aio-liquid-cooler-ld360-digital-a-rgb-led-display-white'),
    ],
    description: ldDeep(360, true),
  },
];

// ---------------------------------------------------------------- التنفيذ

const cats = Object.fromEntries((await prisma.category.findMany({ select: { id: true, name: true } })).map((c) => [c.name, c.id]));
const stores = Object.fromEntries(
  (await prisma.store.findMany({ select: { id: true, slug: true } })).map((s) => [s.slug, s.id]),
);

let blocked = false;
const bad = (m) => { console.log(`    ⛔ ${m}`); blocked = true; };

const newAlts = new Set();
for (const [k, [brand, name]] of Object.entries(ALT)) {
  const c = await prisma.component.findFirst({ where: { brand, name }, select: { id: true } });
  if (c) altIds[k] = c.id;
  else if (PARTS.some((p) => p.brand === brand && p.name === name)) newAlts.add(k);
  else bad(`البديل ${brand} ${name} غير موجود`);
}
console.log(`بدائل من القاعدة: ${Object.keys(altIds).length} · من هذه الدفعة: ${[...newAlts].join(', ') || '—'}`);

const seenUrls = new Set();
for (const p of PARTS) {
  p.categoryId = cats[p.cat];
  if (!p.categoryId) bad(`لا فئة ${p.cat}`);
  p.description = p.description.replace(/@@(\w+)@@/g, (m, k) => altIds[k] ?? (newAlts.has(k) ? m : `MISSING-${k}`));
  console.log(`\n=== ${p.brand} ${p.name}  (${p.cat} t${p.performanceTier}) · ${p.description.length} حرفاً`);
  console.log(`    ${Object.entries(p.specs).map(([k, v]) => `${k}=${v}`).join(' · ')}`);
  const dup = await prisma.component.findFirst({ where: { name: { equals: p.name, mode: 'insensitive' }, brand: { equals: p.brand, mode: 'insensitive' } } });
  if (dup) bad(`موجودة: ${dup.id}`);
  if (/MISSING-/.test(p.description)) bad('بديلٌ بلا معرّف');
  if (/\*\*\[(yellow|red|green)\]/.test(p.description)) bad('نجومٌ حول وسمٍ ملوّن');
  if (/\$\{|undefined/.test(p.description)) bad('قالبٌ لم يُملأ');
  if (!/^https:\/\/\S+$/.test(p.description.trim().split('\n').pop())) bad('آخر سطرٍ ليس رابط الصانع');
  if (p.description.length < 1100 || p.description.length > 1900) bad(`طول الوصف ${p.description.length}`);
  if (p.imageUrl.startsWith('/') && !existsSync(`public${p.imageUrl}`)) bad(`الصورة غير موجودة: ${p.imageUrl}`);
  if (new Set(p.offers.map((o) => o.store)).size < 2) bad('أقلّ من متجرين');
  for (const o of p.offers) {
    if (!stores[o.store]) { bad(`لا متجر «${o.store}»`); continue; }
    if (seenUrls.has(o.url)) bad(`رابط مكرّر في الدفعة: ${o.url}`);
    seenUrls.add(o.url);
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
writeFileSync(`backups/added-missing-f-${stamp}.json`, JSON.stringify({ PARTS }, null, 2));
console.log(`\nنسخة احتياطية: backups/added-missing-f-${stamp}.json`);

const ids = [];
for (const p of PARTS) {
  const { offers, cat, ...data } = p;
  const c = await prisma.component.create({ data: { ...data, price: 0 } });
  for (const o of offers) {
    await prisma.componentOffer.create({ data: { componentId: c.id, storeId: stores[o.store], url: o.url, inStock: true } });
  }
  p.id = c.id;
  ids.push(c.id);
  console.log(`✔ ${p.brand} ${p.name} → ${c.id}`);
}

// ربط البدائل التي أُنشئت في هذه الدفعة
for (const k of newAlts) altIds[k] = PARTS.find((p) => p.brand === ALT[k][0] && p.name === ALT[k][1]).id;
for (const p of PARTS) {
  if (!/@@\w+@@/.test(p.description)) continue;
  const description = p.description.replace(/@@(\w+)@@/g, (_, k) => altIds[k]);
  await prisma.component.update({ where: { id: p.id }, data: { description } });
  console.log(`  ↪ بديل ${p.name}`);
}
console.log(`\nالتالي (الأسعار):\n  npx tsx scripts/scrape-one.ts ${ids.join(' ')}`);
await prisma.$disconnect();
