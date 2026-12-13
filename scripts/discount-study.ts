/**
 * دراسة «الخصم المكتوب والخصم الحقيقي» — تُعاد قبل نشر المقال أو تحديثه.
 * لكلّ قطعةٍ متوفّرة الآن: الخصم الذي يكتبه **أرخص متجر** (listPrice) مقابل
 * الخصم الحقيقي = الفرق عن المعتاد (وسيط أرخص سعرٍ يوميّ خلال ٣٠ يوماً من
 * المتاجر البائعة الآن — كبطاقة «هل السعر زين الحين؟» وlib/discord · priceContext).
 *   npx tsx scripts/discount-study.ts [--json out.json]
 * قراءةٌ فقط، لا يكتب في القاعدة.
 */
import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { writeFileSync } from 'node:fs';
import { liveOffers, type Offer } from '../lib/stores';
import { liveStats, type HistoryRow } from '../lib/price-stats-core';

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
const DAY = 86_400_000;
const pct = (a: number, b: number) => Math.round((1 - a / b) * 1000) / 10;

async function main() {
const comps = await prisma.component.findMany({
  select: { id: true, name: true, offers: { where: { store: { active: true } }, include: { store: true } } },
});
const rowsAll = await prisma.priceHistory.findMany({
  where: { recordedAt: { gte: new Date(Date.now() - 90 * DAY) } },
  select: { componentId: true, store: true, price: true, recordedAt: true },
});
const byComp = new Map<string, HistoryRow[]>();
for (const r of rowsAll) (byComp.get(r.componentId) ?? byComp.set(r.componentId, []).get(r.componentId)!).push(r);

type Row = { name: string; price: number; list: number | null; claimed: number; typical: number; real: number; min90: number; days: number; atMin: boolean };
const out: Row[] = [];
let inStock = 0;
for (const c of comps) {
  const live = liveOffers(c.offers as unknown as Offer[]);
  if (!live.length) continue;
  inStock++;
  const best = live[0];
  const stores = [...new Set(live.map((o) => o.store.slug))];
  const rows = (byComp.get(c.id) ?? []).filter((r) => stores.includes(r.store));
  const stats = liveStats(rows, stores);
  if (!stats) continue;
  const since30 = Date.now() - 30 * DAY;
  const daily = new Map<string, number>();
  for (const r of rows) {
    if (r.recordedAt.getTime() < since30 || !(r.price > 0)) continue;
    const k = r.recordedAt.toISOString().slice(0, 10);
    const cur = daily.get(k);
    if (cur == null || r.price < cur) daily.set(k, r.price);
  }
  const vals = [...daily.values()].sort((a, b) => a - b);
  if (vals.length < 5) continue;
  const mid = vals.length >> 1;
  const typical = vals.length % 2 ? vals[mid] : (vals[mid - 1] + vals[mid]) / 2;
  const price = best.price!;
  const list = best.listPrice && best.listPrice > price ? best.listPrice : null;
  out.push({
    name: c.name, price, list, claimed: list ? pct(price, list) : 0, typical, real: pct(price, typical),
    min90: stats.min, days: stats.days, atMin: price <= stats.min,
  });
}

const struck = out.filter((r) => r.list);
const avg = (xs: number[]) => Math.round((xs.reduce((a, b) => a + b, 0) / (xs.length || 1)) * 10) / 10;
const none = struck.filter((r) => r.real < 2);
const small = struck.filter((r) => r.real >= 2 && r.real < 10);
const big = struck.filter((r) => r.real >= 10);
const claimed20 = struck.filter((r) => r.claimed >= 20);
const claimed20usual = claimed20.filter((r) => r.real < 2);
const silent = out.filter((r) => r.atMin && r.real >= 8);
const silentStruck = silent.filter((r) => r.list);

console.log(`متوفّرة: ${inStock} · لها معتاد: ${out.length} · عليها مشطوب: ${struck.length}`);
console.log(`متوسّط المكتوب ${avg(struck.map((r) => r.claimed))}٪ · متوسّط الحقيقي ${avg(struck.map((r) => r.real))}٪`);
console.log(`حقيقي <2٪: ${none.length} (${Math.round((none.length / struck.length) * 100)}٪) · 2–10٪: ${small.length} · ≥10٪: ${big.length}`);
console.log(`مكتوب ≥20٪: ${claimed20.length}، منها حقيقي <2٪: ${claimed20usual.length}`);
console.log(`صامتة (عند أدنى ٩٠ يوماً وأقلّ من المعتاد ≥8٪): ${silent.length}، عليها مشطوب: ${silentStruck.length}`);
const fmt = (r: Row) => `  ${r.name} · ${r.price} (مشطوب ${r.list ?? '—'} = ${r.claimed}٪) · معتاد ${r.typical} → حقيقي ${r.real}٪ · أدنى٩٠ ${r.min90}${r.atMin ? ' ✓أدنى' : ''}`;
console.log('\n— مكتوب كبير بلا حقيقي:'); claimed20usual.sort((a, b) => b.claimed - a.claimed).forEach((r) => console.log(fmt(r)));
console.log('\n— مكتوب وحقيقي ≥10٪:'); big.sort((a, b) => b.real - a.real).forEach((r) => console.log(fmt(r)));
console.log('\n— الصامتة:'); silent.sort((a, b) => b.real - a.real).forEach((r) => console.log(fmt(r)));
const j = process.argv.indexOf('--json');
if (j > 0) writeFileSync(process.argv[j + 1], JSON.stringify(out, null, 1));
await prisma.$disconnect();
}
main();
