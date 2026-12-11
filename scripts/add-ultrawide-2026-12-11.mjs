/**
 * ============ الشاشتان العريضتان (3440×1440) — 2026-12-11 ============
 *
 * من الدفعة د (scripts/add-missing-d-2026-12-11.mjs) عُلّقتا لأنّ lib/monitor-match كان يعدّ x1440 = 1440p
 * فيحكم بإطارات 2560×1440 (متفائل بنحو ٢٠٪). نوّاف «ايه ابدأ»: أُصلح الحساب أوّلاً (UW1440 — تقديرٌ من رقمَي
 * الكرت المقيسين 1440p و4K بعدد البكسلات، ولا تدخل الاقتراحات) ثمّ تُضاف هنا.
 *
 * التوفّر (2026-12-11): MSI — مايكرولس متوفّرة + أمازون B0GL9NWNTQ (Amazon US، Model Number «MPG 341CQR QD-OLED X36»).
 *   LG — مايكرولس متوفّرة + أمازون B0HMNXL5X1 (Model «34GX90SB-W.AMI») + جرير 684005 («Manufacturer No 34GX90SB»، Add to Cart).
 * الصور: عنصر MAIN في أمازون (لا أوّل hiRes) — رُوجعتا بالعين.
 * المواصفات: msi.com /Specification، وlg.com/uk (صفحة sa_en للطراز 404).
 *   ⚠️ MSI: لا تذكر DSC نصّاً، لكنّها تعلن «2x HDMI 2.1 (UWQHD@360Hz)» — وهذا لا يمرّ في HDMI 2.1 بلا ضغط
 *      (نحو ٤٤ جيجابت بعد التوقيت من ٤٢.٧ فعليّة) ⇒ dsc=Yes، كقاعدة portFit «تعلن وضعاً لا يحمله منفذها».
 *   ⚠️ LG: عنوان صفحة UK يقول «Black» والطراز ‎-W وصورته وكلّ المتاجر بيضاء ⇒ color=White.
 *      ونسخة HDMI من صورة المنافذ في صفحتها («HDMI 2.1») — الجدول يقول «YES(2ea)» بلا نسخة.
 *
 *   node scripts/add-ultrawide-2026-12-11.mjs           # عرض
 *   node scripts/add-ultrawide-2026-12-11.mjs --apply   # تنفيذ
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
  AW27: ['Dell', 'Alienware AW2725DF'],
  GX704: ['LG', 'UltraGear 27GX704A-B'],
};
const altIds = {};
const alt = (k, ...why) => `---\nبإمكانك التوجه إلى [${ALT[k][0]} ${ALT[k][1]}](/components/@@${k}@@) إذا كان توجهك يتركز على الآتي:\n${why.map((w) => `* ${w}`).join('\n')}`;

const PARTS = [
  /* ============================== MSI MPG 341CQR QD-OLED X36 ============================== */
  {
    brand: 'MSI', name: 'MPG 341CQR QD-OLED X36', tdpWattage: 0, performanceTier: null,
    imageUrl: 'https://m.media-amazon.com/images/I/81cbD+JxhbL._SL1500_.jpg',
    specs: { dsc: 'Yes', hdr: 'DisplayHDR True Black 500', vrr: 'G-Sync Compatible · FreeSync Premium Pro', usbC: 'Yes', panel: 'QD-OLED', sizeInch: '34', speakers: 'No', curvature: '1800R', dpVersion: '2.1', dpUhbr: 'UHBR13.5', refreshHz: '360', resolution: '3440x1440', responseMs: '0.03', hdmiVersion: '2.1', responseType: 'GtG', brightnessNits: '300' },
    offers: [
      A('B0GL9NWNTQ'),
      ML('msi-mpg-341cqr-qd-oled-x36-curved-gaming-monitor-34-uwqhd-display-360hz-refresh-rate-0-03ms-gtg-qd-oled-panel-type-1300-nits-displayhdr-true-black-500-98-adobe-rgb-black-9s6-3de29a-001'),
    ],
    description: `### MSI MPG 341CQR QD-OLED X36

شاشة ألعاب عريضة 34 بوصة (21:9) بلوحة QD-OLED منحنية 1800R ودقّة 3440×1440 بتردّد 360 هرتز واستجابة 0.03ms. لمن يبي مجال رؤية أوسع في ألعاب السباق والمحاكاة والقصّة مع سرعة OLED، ويملك كرتاً قوياً — فالعريضة أثقل على الكرت من 1440p العاديّة بنحو الخُمس.

**التقنيات الأساسية المدعومة:**

[green]360 هرتز و0.03ms (GtG):[/green] أعلى تردّدٍ في الشاشات العريضة، مع شهادة ClearMR 18000 لوضوح الحركة، وتوافق G-SYNC Compatible وFreeSync Premium Pro.

[green]لوحة QD-OLED بتباين 1,500,000:1:[/green] سوادٌ حقيقيّ وألوان 10 بت تغطّي 99% من DCI-P3 و98% من Adobe RGB، بسطحٍ مضادّ للانعكاس.

[green]DisplayHDR True Black 500:[/green] لمعانٌ يصل 1300 شمعة في المساحات الصغيرة في ألعاب HDR.

[green]DisplayPort 2.1a (UHBR13.5) ومنفذا HDMI 2.1:[/green] الـ360 هرتز كاملة على DisplayPort بلا ضغط مع كروت الجيل الحاليّ، وتوصل جهاز ألعاب على HDMI.

عن «ضغط DSC: نعم» في المواصفات: MSI ما تكتبه نصّاً، لكنها تعلن إن الشاشة توصل 360 هرتز بدقّة 3440×1440 على HDMI 2.1. هالوضع يحتاج قرابة 45 جيجابت في الثانية، وأقصى ما يحمله HDMI 2.1 فعلياً 42.7، فما يوصله إلا بضغط DSC؛ لذلك سجّلناه «نعم». وعلى DisplayPort 2.1 تشتغل الـ360 كاملة بدون ضغط، ومع كروت منفذها DisplayPort 1.4 (مثل RTX 40) نقول لك إنها توصلها بضغط DSC.

[green]USB-C بشحن 98 واط وKVM:[/green] توصل لابتوباً بكابل واحد للصورة والشحن، وتتحكّم بجهازين بنفس الكيبورد والماوس، مع منفذي USB وعرض صورتين معاً (PIP/PBP).

[green]ضمان 3 سنوات يشمل احتراق الشاشة (Burn-in):[/green] بحسب MSI.

[yellow]مدعوم جزئياً أو ليس الأفضل فيه:[/yellow]

* ⚠️ **سطوع الشاشة الكاملة 300 شمعة** (SDR): المشاهد الساطعة الواسعة أخفت من شاشات LCD، والـ1300 للنقاط الصغيرة فقط.
* ⚠️ **ليست كلّ الألعاب تدعم 21:9**: بعضها يعرض بأشرطة سوداء على الجانبين، وكثيرٌ من الألعاب التنافسيّة تقفل على 16:9.
* الحامل يرتفع 110 مم ويميل ويدور، والدوران العموديّ (Pivot) محدود (±10°).
* خطر الاحتراق المعتاد في OLED مع العناصر الثابتة — وإن كان الضمان يشمله.

[red]غير مدعوم أو ليس من مزاياه الرئيسية:[/red]

* لا سمّاعات مدمجة (منفذ سمّاعة رأس فقط).

${alt('AW27', 'لوحة QD-OLED بنفس التردّد (360 هرتز) في 27 بوصة 16:9 بنصف السعر تقريباً، وأخفّ على كرتك.')}
https://www.msi.com/Monitor/MPG-341CQR-QD-OLED-X36/Specification`,
  },

  /* ============================== LG UltraGear 34GX90SB-W ============================== */
  {
    brand: 'LG', name: 'UltraGear 34GX90SB-W', tdpWattage: 0, performanceTier: null,
    imageUrl: 'https://m.media-amazon.com/images/I/61s1Lf-OFIL._SL1500_.jpg',
    specs: { dsc: 'Yes', hdr: 'DisplayHDR True Black 400', vrr: 'G-Sync Compatible · FreeSync Premium Pro', usbC: 'Yes', panel: 'OLED', color: 'White', sizeInch: '34', speakers: 'Yes', curvature: '800R', dpVersion: '1.4', refreshHz: '240', resolution: '3440x1440', responseMs: '0.03', hdmiVersion: '2.1', responseType: 'GtG', brightnessNits: '275' },
    offers: [
      A('B0HMNXL5X1'),
      ML('lg-34gx90sb-w-ultragear-gx9s-gaming-monitor-34-curved-oled-display-wqhd-resolution-240hz-refresh-rate-0-03ms-response-time-alpha-8-ai-processor-4k-gen3-white-34gx90sb-w'),
      U('jarir', 'https://www.jarir.com/sa-en/lg-34gx90sb-lcd-monitors-684005.html'),
    ],
    description: `### LG UltraGear 34GX90SB-W

شاشة ألعاب عريضة 34 بوصة (21:9) بلوحة OLED منحنية 800R ودقّة 3440×1440 بتردّد 240 هرتز، باللون الأبيض، وفيها نظام webOS للبثّ والألعاب السحابيّة بدون كمبيوتر. لمن يبي شاشة عريضة للألعاب والترفيه معاً، ويملك كرتاً قوياً — فالعريضة أثقل على الكرت من 1440p العاديّة بنحو الخُمس.

**التقنيات الأساسية المدعومة:**

[green]240 هرتز و0.03ms (GtG):[/green] مع توافق G-SYNC Compatible وFreeSync Premium Pro.

[green]لوحة OLED بتقنية MLA+:[/green] سطوعٌ يصل 1300 شمعة في المساحات الصغيرة بحسب LG، وتباين 1.5M:1 وألوان 10 بت تغطّي 98.5% من DCI-P3، مع شهادة DisplayHDR True Black 400.

[green]انحناء 800R:[/green] أشدّ انحناءً من أغلب الشاشات العريضة، فتلفّك الصورة من الأطراف.

[green]webOS 26 مع ريموت:[/green] تطبيقات البثّ والألعاب السحابيّة (GeForce NOW وغيرها) تشتغل من الشاشة نفسها، مع تحسين الصورة والصوت بالذكاء الاصطناعيّ.

[green]منفذا HDMI 2.1 وDisplayPort 1.4 (DSC) وUSB-C بشحن 65 واط:[/green] مع سمّاعتين 5 واط، وحاملٍ يرتفع ويميل ويدور.

[yellow]مدعوم جزئياً أو ليس الأفضل فيه:[/yellow]

* ⚠️ **سطوع الشاشة الكاملة 275 شمعة** (SDR): المشاهد الساطعة الواسعة أخفت من شاشات LCD.
* ⚠️ **ليست كلّ الألعاب تدعم 21:9**: بعضها يعرض بأشرطة سوداء على الجانبين، وكثيرٌ من الألعاب التنافسيّة تقفل على 16:9.
* DisplayPort نسخة 1.4 تحتاج ضغط DSC للـ240 هرتز كاملة، وHDMI 2.1 يوصلها بلا ضغط.
* ميزات الإنترنت في webOS تحتاج حساب LG بحسب الشركة.
* خطر الاحتراق المعتاد في OLED مع العناصر الثابتة.

[red]غير مدعوم أو ليس من مزاياه الرئيسية:[/red]

* لا DisplayPort 2.1، ولا تدوير عموديّ (Pivot).

${alt('GX704', 'شاشة OLED من LG بنفس التردّد (240 هرتز) في 27 بوصة 16:9 بنصف السعر تقريباً، وأخفّ على كرتك.')}
https://www.lg.com/uk/monitors/gaming/34gx90sb-w/`,
  },
];

// ---------------------------------------------------------------- التنفيذ

const CAT = (await prisma.category.findFirst({ where: { name: 'Monitor' }, select: { id: true } })).id;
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
  p.categoryId = CAT;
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
writeFileSync(`backups/added-ultrawide-${stamp}.json`, JSON.stringify({ PARTS }, null, 2));
console.log(`\nنسخة احتياطية: backups/added-ultrawide-${stamp}.json`);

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
