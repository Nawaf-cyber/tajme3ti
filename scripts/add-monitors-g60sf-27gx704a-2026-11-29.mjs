/**
 * 2026-11-29 — شاشتان جديدتان يبيعهما جرير ومايكرولس (نوّاف: «سو من ١-٤»، البند ٣ «جرير لشاشتين»).
 * الشرط المطبَّق على الشاشات: متجران يُسحبان آليّاً — وهما هنا مايكرولس وجرير، والطراز مطابق في كليهما.
 *
 *   Samsung Odyssey OLED G6 G60SF   LS27FG602SMXU(E)
 *     مايكرولس 3,004.44 متوفّر (…-ls27fg602smxue) · جرير 678074 = 3,599 متوفّر (mpn LS27FG602SMXU)
 *     ⚠️ لا تُخلط بـG60F (LS27FG600EMXUE، IPS 350Hz) — عندنا cmwgr5bdh000z3oymps637e21.
 *   LG UltraGear 27GX704A-B
 *     مايكرولس 1,967.20 متوفّر (…-27gx704a-b) · جرير 681281 = 2,199 متوفّر (mpn 27GX704AB)
 *     ⚠️ ليست 27GX700A (إنفيني آرك، 280Hz) ولا 27GX790A (480Hz، عندنا).
 *
 * لم يُضف أمازون: للـLG عرضان مشكوكان — B0FNQ4B2Z2 «27GX704A-B.AUS» (نسخة أمريكيّة، بائعٌ ثالث،
 * العنوان رمز الطراز وحده، 1,749) وB0FTPCP6S1 (.AEU، أمازون ألمانيا مستورداً، 2,301.83). وG60SF غير موجودة
 * في أمازون السعوديّة. ولا كازاسوق ولا إنفيني آرك ولا ريد زون (بحث 2026-11-29).
 *
 * المواصفات من صفحتي الشركتين:
 *   https://www.samsung.com/sa_en/monitors/gaming/odyssey-oled-g6-g60sf-27-inch-500hz-oled-qhd-ls27fg602smxue/
 *     (QHD 500Hz، OLED + Quantum Dot Color، 300 نِت، True Black 500، HDR10+ Gaming، DCI 99%، 0.03ms GtG،
 *      DP 1.4 ×1 وHDMI 2.1 ×2، USB-A ×2، سمّاعة رأس، بلا USB-C وبلا سمّاعات، حامل 120مم وميل ودوران
 *      ±30 وعمودي ±92، فضّي، الاحتراق مشمولٌ بالضمان في الاستخدام العاديّ، Glare Free)
 *     DSC: دليل سامسونج الموحّد لـG60SF/G81SF يذكر «DSC mode at 2560 x 1440 @ 240 Hz or higher».
 *   https://www.lg.com/uk/monitors/gaming/27gx704a-b/  (الصفحة السعوديّة 404)
 *     (26.5" OLED 2560x1440 240Hz، 275 نِت، True Black 400، DCI-P3 98.5%، تباين 1.5M:1، 0.03ms GtG،
 *      لوحة لامعة «Glare panel»، 240Hz عبر HDMI 2.1 أيضاً، HDMI ×2 وDP 1.4 ×1، USB-A ×2، سمّاعة رأس،
 *      G-Sync Compatible وFreeSync Premium Pro وVESA AdaptiveSync، ميل/ارتفاع/التفاف/عمودي، جهاز تحكّم)
 *     DSC غير مذكور — يبقى الحقل فارغاً (undecided)، كما 27GS60QC.
 *
 *   node scripts/add-monitors-g60sf-27gx704a-2026-11-29.mjs           # عرض
 *   node scripts/add-monitors-g60sf-27gx704a-2026-11-29.mjs --apply   # تنفيذ ثمّ scrape-one لكلٍّ منهما
 */
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { writeFileSync } from 'node:fs';
import 'dotenv/config';

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
const apply = process.argv.includes('--apply');

/* الترتيب مهمّ: LG أوّلاً، لأنّها بديل G60SF */
const MONITORS = [
  {
    brand: 'LG',
    name: 'UltraGear 27GX704A-B',
    key: '27gx704a',
    specs: {
      sizeInch: '27', resolution: '2560x1440', refreshHz: '240', panel: 'OLED', responseMs: '0.03', responseType: 'GtG',
      hdr: 'DisplayHDR True Black 400', vrr: 'FreeSync Premium Pro · G-Sync Compatible · Adaptive-Sync',
      dpVersion: '1.4', hdmiVersion: '2.1', curvature: 'Flat', brightnessNits: '275', speakers: 'No', usbC: 'No',
    },
    imageUrl: '/images/parts/lg-ultragear-27gx704a-b.jpg', // من صفحة LG UK (نطاقها خارج IMAGE_HOSTS)
    offers: [
      { store: 'microless', url: 'https://saudi.microless.com/product/lg-27gx704a-ultragear-gaming-monitor-27-oled-display-qhd-resolution-240hz-refresh-rate-0-03ms-response-time-amd-freesync-premium-pro-nvidia-g-sync-compatible-black-27gx704a-b/' },
      { store: 'jarir', url: 'https://www.jarir.com/sa-en/lg-27gx704ab-lcd-monitors-681281.html' },
    ],
    alt: { brand: 'ASUS', name: 'ROG Strix OLED XG27AQWMG', why: 'بسعرٍ قريب تأخذ 280 هرتز بدل 240، وسطوعاً أعلى (335 نِت) مع DisplayHDR True Black 500، وسطحاً غير لامع يناسب الغرفة المضيئة.' },
    description: `### LG UltraGear 27GX704A-B

شاشة ألعاب 27 بوصة (26.5 فعلياً) بدقّة 1440p (QHD) ولوحة OLED من LG بتردّد 240 هرتز. مكانها مع كرتٍ متوسّطٍ إلى قويّ يعطي إطاراتٍ عالية في 1440p، لمن يبي سواد OLED وسرعته بأقلّ سعرٍ تقريباً في فئة 1440p.

**التقنيات الأساسية المدعومة:**

[green]OLED باستجابة 0.03ms (GtG):[/green] كلّ بكسل يضيء بنفسه، فالسواد حقيقيّ (تباين 1,500,000:1) والحركة بلا أثر ضبابيّ خلف الأجسام السريعة، وهذا أوضح فرقٍ عن شاشات IPS وVA.

[green]240 هرتز من DisplayPort وHDMI 2.1 معاً:[/green] LG تنصّ على أنّ الـ240 تعمل عبر HDMI 2.1 أيضاً، فتشبك الكمبيوتر على أيّ منفذ، ومنفذا HDMI يناسبان PS5 وXbox Series X.

[green]ألوان واسعة بعمق 10-bit:[/green] تغطية 98.5% من DCI-P3 و1.07 مليار لون، مع معايرة من المصنع، فالألوان مشبعة في الألعاب والأفلام دون ضبطٍ منك.

[green]G-Sync Compatible وFreeSync Premium Pro:[/green] مزامنة الإطارات تعمل مع كروت NVIDIA وAMD، فلا تتمزّق الصورة حين تنزل الإطارات تحت 240، وهذا يحدث في الألعاب الثقيلة.

[green]حاملٌ كامل الحركة وجهاز تحكّم:[/green] الحامل يرتفع وينخفض ويميل ويلتفّ ويدور عمودياً، ومعها جهاز تحكّم عن بعد لتغيير الإعدادات وتشغيل خصائص حماية اللوحة (OLED Care) دون قوائم الأزرار.

[yellow]مدعوم جزئياً أو ليس الأفضل فيه:[/yellow]

* ⚠️ **سطحٌ لامع:** LG تصف اللوحة بأنّها لامعة (Glare)، فالسواد أعمق في غرفةٍ مظلمة، لكنّها تعكس الإضاءة والنوافذ خلفك أكثر من الأسطح المطفأة.
* سطوعها المعتاد 275 نِت وشهادة HDR فيها True Black 400، وهذا يكفي لغرفةٍ عاديّة، لكن الـHDR فيها أهدأ من شاشات OLED الأعلى سطوعاً.
* احتراق اللوحة (Burn-in): LG نفسها تنبّه أنّه قد يحدث في وضع السطوع العالي مع الصور الثابتة الطويلة، وفيها خصائص تقلّله، لكنّه طبيعة OLED.

[red]غير مدعوم أو ليس من مزاياه الرئيسية:[/red]

* لا سمّاعات مدمجة ولا منفذ USB-C: الصوت عبر منفذ سمّاعة الرأس، ومنافذ USB فيها لنقل البيانات فقط.

https://www.lg.com/uk/monitors/gaming/27gx704a-b/`,
  },
  {
    brand: 'Samsung',
    name: 'Odyssey OLED G6 G60SF',
    key: 'ls27fg602smxu',
    specs: {
      sizeInch: '27', resolution: '2560x1440', refreshHz: '500', panel: 'QD-OLED', responseMs: '0.03', responseType: 'GtG',
      hdr: 'DisplayHDR True Black 500', vrr: 'FreeSync Premium Pro · G-Sync Compatible',
      dpVersion: '1.4', hdmiVersion: '2.1', curvature: 'Flat', brightnessNits: '300', speakers: 'No', usbC: 'No',
      dsc: 'Yes', color: 'Silver',
    },
    imageUrl: '/images/parts/samsung-odyssey-oled-g6-g60sf.jpg', // من صفحة سامسونج (نطاقها خارج IMAGE_HOSTS)
    offers: [
      { store: 'microless', url: 'https://saudi.microless.com/product/samsung-odyssey-g6-g60sf-gaming-monitor-27-qd-oled-display-qhd-resolution-500hz-refresh-rate-0-03ms-gtg-response-time-amd-freesync-premium-pro-g-sync-compatible-ls27fg602smxue/' },
      { store: 'jarir', url: 'https://www.jarir.com/sa-en/samsung-ls27fg602smxue-lcd-monitors-678074.html' },
    ],
    alt: { brand: 'LG', name: 'UltraGear 27GX704A-B', why: 'لو 240 هرتز تكفيك: OLED بالدقّة نفسها وبسعرٍ أقلّ بنحو ألف ريال، مع 240 هرتز عبر HDMI 2.1 أيضاً.' },
    description: `### Samsung Odyssey OLED G6 G60SF

شاشة ألعاب 27 بوصة بدقّة 1440p (QHD) ولوحة QD-OLED بتردّد 500 هرتز. مكانها مع كرتٍ قويّ جداً ومعالجٍ سريع، لمن يلعب ألعاب التصويب التنافسية ويبي أعلى سرعةٍ ممكنة مع صورة OLED.

**التقنيات الأساسية المدعومة:**

[green]500 هرتز على 1440p:[/green] كلّ إطار يبقى على الشاشة جزأين من الألف من الثانية، فتتبّع الخصم في الحركة السريعة أسهل وأنعم، بشرط أن يعطي جهازك إطاراتٍ قريبة من هذا الرقم.

[green]QD-OLED باستجابة 0.03ms (GtG):[/green] كلّ بكسل يضيء بنفسه، فالسواد حقيقيّ (تباين 1,000,000:1) والحركة بلا أثر ضبابيّ، مع طبقة Quantum Dot تعطي 99% من DCI-P3.

[green]DisplayHDR True Black 500 وHDR10+ Gaming:[/green] شهادة VESA الأعلى بين الشاشات المشابهة (أغلبها True Black 400)، وسطوعٌ معتاد 300 نِت.

[green]طبقة Glare Free:[/green] سامسونج تقول إنّها أقلّ لمعاناً بـ54% من طبقات منع الانعكاس المعتادة، فالإضاءة خلفك لا تزعجك كثيراً كما في الشاشات اللامعة.

[green]الاحتراق مشمولٌ بالضمان:[/green] صفحة سامسونج تنصّ على أنّ احتراق اللوحة في الاستخدام العاديّ يغطّيه الضمان (لا التجاريّ ولا سوء الاستخدام).

[green]حاملٌ كامل الحركة:[/green] يرتفع 120 مم ويميل ويلتفّ 30 درجة لكلّ جهة ويدور عمودياً، مع منفذَي USB-A للملحقات.

[yellow]مدعوم جزئياً أو ليس الأفضل فيه:[/yellow]

* ⚠️ **500 هرتز تحتاج جهازاً قوياً جداً:** في الألعاب الثقيلة على 1440p تعطي أغلب الكروت أقلّ من ذلك بكثير، فالاستفادة الكاملة في ألعاب التصويب الخفيفة أساساً.
* منفذ DisplayPort بنسخة 1.4: يبلغ 500 هرتز بالضغط (DSC)، وكروت الأجيال الحديثة تدعمه، لكن الكرت القديم جداً قد لا يبلغها.
* سعرها أعلى بكثير من شاشات OLED بـ240 هرتز، والفرق تحسّه في ألعاب المنافسة لا في ألعاب القصّة.

[red]غير مدعوم أو ليس من مزاياه الرئيسية:[/red]

* لا سمّاعات مدمجة ولا منفذ USB-C: تحتاج سمّاعاتٍ خارجية، ولا توصل لابتوب بكيبلٍ واحد.

https://www.samsung.com/sa_en/monitors/gaming/odyssey-oled-g6-g60sf-27-inch-500hz-oled-qhd-ls27fg602smxue/`,
  },
];

const stores = Object.fromEntries((await prisma.store.findMany({ select: { id: true, slug: true } })).map((s) => [s.slug, s.id]));
const cat = await prisma.category.findUnique({ where: { name: 'Monitor' }, select: { id: true } });
const problems = [];
for (const M of MONITORS) {
  if (/\*\*\[(green|yellow|red)\]|\[\/(green|yellow|red)\]\*\*/.test(M.description)) problems.push(`${M.name}: نجوم حول وسم لون`);
  if (await prisma.component.findFirst({ where: { brand: M.brand, name: M.name }, select: { id: true } })) problems.push(`${M.name} موجودة`);
  for (const o of M.offers) {
    if (!stores[o.store]) problems.push(`لا متجر ${o.store}`);
    const t = await prisma.componentOffer.findFirst({ where: { url: o.url }, select: { component: { select: { name: true } } } });
    if (t) problems.push(`${o.url} مستعمل لـ«${t.component.name}»`);
    if (!o.url.toLowerCase().replace(/-/g, '').includes(M.key.replace(/-/g, ''))) problems.push(`${M.name}: ${M.key} ليس في ${o.url}`);
  }
}
if (!cat || problems.length) { console.log('⛔', { cat: !!cat, problems }); await prisma.$disconnect(); process.exit(1); }
for (const M of MONITORS) console.log(`＋ ${M.brand} ${M.name} — ${M.offers.map((o) => o.store).join(' · ')} · بديل ${M.alt.brand} ${M.alt.name} (${M.description.length} حرفاً)`);
if (!apply) { console.log('(عرضٌ فقط — أضف --apply)'); await prisma.$disconnect(); process.exit(0); }

writeFileSync(`backups/monitors-g60sf-27gx704a-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}.json`, JSON.stringify(MONITORS, null, 1));
for (const M of MONITORS) {
  const alt = await prisma.component.findFirst({ where: { brand: M.alt.brand, name: M.alt.name }, select: { id: true } });
  if (!alt) throw new Error(`البديل ${M.alt.name} غير موجود`);
  const lines = M.description.trimEnd().split('\n');
  const url = lines.pop();
  const description = `${lines.join('\n').trimEnd()}\n\n---\nبإمكانك التوجه إلى [${M.alt.brand} ${M.alt.name}](/components/${alt.id}) إذا كان توجهك يتركز على الآتي:\n* ${M.alt.why}\n${url}`;
  const c = await prisma.component.create({ data: {
    brand: M.brand, name: M.name, categoryId: cat.id, price: 0, tdpWattage: 0, performanceTier: null,
    specs: M.specs, imageUrl: M.imageUrl, description,
  } });
  for (const o of M.offers) await prisma.componentOffer.create({ data: { componentId: c.id, storeId: stores[o.store], url: o.url, inStock: true } });
  console.log(`✔ ${M.brand} ${M.name} ${c.id}  ←  npx tsx scripts/scrape-one.ts ${c.id}`);
}
await prisma.$disconnect();
