/**
 * 2026-11-29 — جولة الشاهد الثاني (نوّاف: «سو من ١-٤»، البند ٤). بحثٌ مجّانيّ في المتاجر الأربعة
 * (`find-second-source.ts --microless|--cazasouq|--infiniarc|--redzone`، عرضٌ فقط) ثمّ مراجعةٌ يدويّة
 * لكلّ مرشّح (scratchpad ss-review.ts). القائمة كانت ٦٨ قطعة بمصدرٍ حيٍّ واحد.
 *
 * ✔ المقبول أدناه (رمز الطراز أو الباركود).
 * ✖ المرفوض — لا تُعِد بحثه بلا سبب جديد:
 *   - Corsair MP700 PRO 1TB Air Cooler ← مايكرولس CSSD-F1000GBMP700PNH (NH = بلا مشتّت، طرازٌ آخر)
 *   - Intel Core i5-12400F ← كازاسوق Tray فقط (والباقي تجميعات «Black Friday»)
 *   - Lian Li LANCOOL 217 (أسود، لا INF) ← المطابِق اختار «LANCOOL 217 INF Case - Black» — طرازٌ آخر
 *   - ASUS TUF Gaming A620M-Plus WiFi ← إنفيني آرك 90MB1MZ0-M0EAY0 = TUF GAMING **A620AM**-PLUS WIFI
 *   - Corsair Vengeance RGB 64GB 6400 (2×32) ← كازاسوق 4×16 فقط
 *   - G.Skill Trident Z5 RGB 32GB 6400 (TZ5RS فضّي) ← كازاسوق بلا لونٍ ولا طراز (EAN 4713294231369) ونافد
 *   - Corsair RM1000e ← كازاسوق (EAN 840006691389، نافد، بلا رمز) تُرك؛ إنفيني آرك CP-9020297-UK يكفي
 *   - Lian Li EDGE Gold 1000W: المطابِق لم يجده (السؤال «EDGE Gold 1000W» أعاد ساعات وميكروفونات)، فأُضيف يدويّاً
 *   - MSI B850M GAMING PLUS WiFi: لم يُطابَق لأنّ عنوان مايكرولس «White» — الباركود 4711377347570 نفسه في
 *     عرض كازاسوق عندنا وصفحة مايكرولس (gtin13)، فهي هي.
 *
 *   node scripts/add-second-sources-2026-11-29.mjs           # عرض
 *   node scripts/add-second-sources-2026-11-29.mjs --apply   # تنفيذ (نسخةٌ احتياطيّة أوّلاً) ثمّ scrape-one
 */
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { writeFileSync } from 'node:fs';
import 'dotenv/config';

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
const apply = process.argv.includes('--apply');

/* [المعرّف, المتجر, الرابط, متوفّر؟, ما ثبّت المطابقة] */
const ROWS = [
  // ---- مايكرولس — رمز الطراز في الرابط
  ['cmuztrzqf001zkcymqaqclrtz', 'microless', 'https://saudi.microless.com/product/samsung-9100-pro-heatsink-pcie-5-0-nvme-m-2-internal-ssd-2tb-capacity-v-nand-tlc-type-up-to-14-700-mb-s-sequential-read-up-to-13-400-mb-s-sequential-write-trim-smart-support-mz-vap2t0cw/', true, 'MZ-VAP2T0CW (Heatsink 2TB)'],
  ['cmr2k5vs40005jgymmq0eke3e', 'microless', 'https://saudi.microless.com/product/gigabyte-z890-aorus-elite-wi-fi-7-lga-1851-atx-motherboard-intel-z890-chipset-4x-ddr5-dimm-slot-up-to-256gb-max-memory-wi-fi-7-bt-2-4-1x-pcie-5-0-x16-4x-m-2-slots-black-z890-a-elite-wifi7/', true, 'Z890 A ELITE WIFI7 أسود (لا ICE ولا PLUS ولا X)'],
  ['cmuzsa3za001xu8ymt2reizu3', 'microless', 'https://saudi.microless.com/product/msi-mag-a850gl-pcie5-850w-modular-power-supply-intel-atx12v-version-3-0-120mm-cooling-fan-80-plus-gold-efficiency-rating-4-x-pcie-6-2-pin-connectors-8-x-sata-connectors-white-306-7zp8a31-ce0/', true, '306-7ZP8A31-CE0 أبيض'],
  ['cmuzsa3ps001uu8ymsyis48tl', 'microless', 'https://saudi.microless.com/product/lian-li-edge-gold-fully-modular-power-supply-1000w-power-80-plus-gold-efficiency-120mm-fdb-fan-type-active-pfc-atx-3-1-form-factor-2400-rpm-fan-speed-black-g9p-eg1000g-bh00-uk/', true, 'G9P-EG1000G-BH00 أسود (عرض كازاسوق عندنا أسود)'],
  ['cmsxdaisj0009skymlwo2pbe0', 'microless', 'https://saudi.microless.com/product/msi-b850m-gaming-plus-wifi-am5-matx-motherboard-amd-b850-chipset-4x-ddr5-udimm-up-to-256gb-max-memory-1x-pci-e-x16-support-2x-m-2-slot-white-911-7e66-001/', true, '911-7E66-001 · EAN 4711377347570 = كازاسوق'],
  ['cmuztry3w001hkcym6asxo80e', 'microless', 'https://saudi.microless.com/product/nzxt-kraken-elite-360-rgb-aio-liquid-cpu-cooler-360mm-radiator-2-72-ips-60hz-lcd-display-f360-rgb-core-fan-75-12-cfm-airflow-2400-rpm-fan-speed-fluid-dynamic-bearing-black-rl-kr36e-b2/', true, 'RL-KR36E-B2 (2024 أسود)'],
  ['cmuztryee001kkcymzw85r224', 'microless', 'https://saudi.microless.com/product/nzxt-kraken-elite-360-rgb-2024-aio-liquid-cpu-cooler-360mm-radiator-2-72-ips-60hz-lcd-display-f360-rgb-core-fan-75-12-cfm-airflow-2400-rpm-fan-speed-fluid-dynamic-bearing-white-rl-kr36e-w2/', true, 'RL-KR36E-W2 (2024 أبيض؛ لا W1 = 2023)'],
  // ---- كازاسوق
  ['cmv2saybr002kukymg2ehljfl', 'cazasouq', 'https://www.cazasouq.com/product/lian-li-o11-dynamic-evo-xl-white', true, 'O11 Dynamic EVO XL - White'],
  // ---- إنفيني آرك
  ['cmpi5h9mv000604l1vseruv2k', 'infiniarc', 'https://www.infiniarc.com/shop/power/cp-9020297-uk-corsair-rme-series-rm1000e-fully-modular-gold-low-noise-atx-power-supply-uk-9725', true, 'CP-9020297-UK (نفس رمز عرض مايكرولس عندنا)'],
  // ---- ريد زون
  ['cmpiecfxr004200ymi6fdyww9', 'redzone', 'https://redzzone.com/products/%D9%87%D8%A7%D8%B1%D8%AF-%D8%AF%D9%8A%D8%B3%D9%83-%D9%83%D9%8A%D9%86%D8%AC%D8%B3%D8%AA%D9%88%D9%86-nv3-m2-nvme-ssd-%D8%AF%D8%A7%D8%AE%D9%84%D9%8A-%D8%B3%D8%B9%D8%A9-2-%D8%AA%D9%8A%D8%B1%D8%A7%D8%A8%D8%A7%D9%8A%D8%AA-kingston-nv3-2tb-pcie-40', true, 'Kingston NV3 2TB PCIe 4.0 (لا 1TB)'],
];

const comps = await prisma.component.findMany({ select: { id: true, brand: true, name: true, offers: { select: { url: true, store: { select: { slug: true } } } } } });
const stores = Object.fromEntries((await prisma.store.findMany({ select: { id: true, slug: true } })).map((s) => [s.slug, s.id]));
const plan = [];
for (const [key, store, ref, inStock, why] of ROWS) {
  const hits = comps.filter((c) => (key.length > 10 ? c.id === key : c.id.endsWith(key)));
  if (hits.length !== 1) throw new Error(`«${key}»: ${hits.length} قطعة`);
  const c = hits[0];
  const url = store === 'amazon' ? `https://www.amazon.sa/dp/${ref}` : ref;
  if (c.offers.some((o) => o.store.slug === store)) throw new Error(`${c.name} عندها ${store} أصلاً`);
  const taken = await prisma.componentOffer.findFirst({ where: { url: store === 'amazon' ? { contains: ref } : url }, select: { component: { select: { name: true } } } });
  if (taken) throw new Error(`${url} مستعمل لـ«${taken.component.name}»`);
  plan.push({ componentId: c.id, storeId: stores[store], url, inStock, label: `${store.padEnd(9)} ${inStock ? '✔' : '✖'} ${c.brand} ${c.name}  ← ${why}` });
}
plan.forEach((r) => console.log(r.label));
console.log(`\n${plan.length} عرضاً لـ${new Set(plan.map((r) => r.componentId)).size} قطعة`);
if (!apply) { console.log('(عرض فقط — أضف --apply)'); process.exit(0); }

const ids = [...new Set(plan.map((r) => r.componentId))];
const file = `backups/second-sources-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}.json`;
writeFileSync(file, JSON.stringify(await prisma.component.findMany({ where: { id: { in: ids } }, include: { offers: true } }), null, 1));
console.log('نسخة احتياطيّة:', file);
for (const r of plan) await prisma.componentOffer.create({ data: { componentId: r.componentId, storeId: r.storeId, url: r.url, inStock: r.inStock } });
console.log(`أُضيف ${plan.length}. للسحب:\nnpx tsx scripts/scrape-one.ts ${ids.join(' ')}`);
await prisma.$disconnect();
