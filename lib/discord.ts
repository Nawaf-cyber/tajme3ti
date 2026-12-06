/* ============ ديسكورد تجميعتي — ملخّص يوميّ + تنبيه فوريّ للصفقة الكبيرة ============
 *
 * ⚠️ لماذا (2026-12-06): كان كلّ دفعةٍ من الكرون تُرسل رسالتها، والكرون كلّ ساعة بثلاث دفعات —
 * قيس: النزول وحده أرسل في ١٠٠ ساعةٍ مختلفة خلال ٧ أيّام (~١٤ رسالة يوميّاً)، أغلبها بمنشن رتبة.
 * وكانت الأخبار نفسها غير صادقة:
 *   · «خصم X%» من «السعر قبل» كما يكتبه المتجر — ١١١ خصماً مقابل ٧٠ يعرضها الموقع بعد التحقّق.
 *   · «توفّرت من جديد» حين يعود **أيّ** متجر — و٤٦٨ قطعة من ٧٩٧ لها متجران متوفّران أو أكثر.
 *   · «نزل X%» على رجوع السعر بعد ارتفاعٍ عابر.
 *   · والروابط إلى المتجر مباشرةً بلا عمولة، والزائر لا يمرّ بالموقع.
 * فنوّاف (القناة لمستخدمي تجميعتي، «احسه مزعج لانه تجيني كل شوي») اختار:
 *   ١) ملخّصاً واحداً كلّ يوم الساعة ٨ مساءً (api/cron/discord-digest · vercel.json ‎0 17 * * * UTC).
 *   ٢) تنبيهاً فوريّاً للصفقة الكبيرة وحدها: سعرٌ عند أدنى ما رصدناه خلال ٩٠ يوماً، وأقلّ من سعرها
 *      المعتاد بـ١٠٪ فأكثر — رسالتان في اليوم حدّاً أقصى.
 *
 * والحكم واحدٌ مع الموقع: «المعتاد» وسيط أرخص سعرٍ يوميّ خلال ٣٠ يوماً، و«أدنى ما رصدناه» من
 * lib/price-stats-core · liveStats — بالمتاجر التي تبيع الآن وحدها، كبطاقة «هل السعر زين الحين؟».
 * والرابط صفحةُ القطعة في الموقع (فيها كلّ المتاجر وأزرار العمولة)، لا المتجر.
 */
import type { PrismaClient } from '@prisma/client';
import { liveStats, type HistoryRow } from './price-stats-core';
import { liveOffers, cheapestOffer } from './stores';
import { OFFER_INCLUDE } from './stores-server';
import { productImage } from './image';
import { absUrl } from '../components/JsonLd';

export const ROLE_DEALS = '1510204041588900023';
export const ROLE_RESTOCK = '1510206266243416127';

/** صفقةٌ تستحقّ تنبيهاً فوريّاً: أقلّ من المعتاد بهذه النسبة فأكثر، وعند أدنى ما رصدناه */
export const INSTANT_MIN_PCT = 10;
export const INSTANT_MAX_PER_DAY = 2;
/** في الملخّص: أقلّ من المعتاد بهذه النسبة فأكثر، وقريبٌ من الأدنى (≤٢٪ فوقه — «سعر ممتاز الحين») */
export const DIGEST_MIN_PCT = 3;
export const DIGEST_MAX_DEALS = 8;
export const DIGEST_MAX_RESTOCKS = 4;
/** لا تُعاد القطعة قبل أسبوع، إلّا بسعرٍ أقلّ ممّا أُعلن بـ٣٪ فأكثر */
const REPEAT_DAYS = 7;

const DAY = 86_400_000;
const POSTED_KEY = 'discord.posted';
const RESTOCK_KEY = 'discord.restocks';
/* يوم السعوديّة (UTC+3) لا UTC — وإلّا انقلب العدّاد الساعة ٣ فجراً */
const instantKey = (d = new Date()) => `discord.instant.${new Date(d.getTime() + 3 * 3_600_000).toISOString().slice(0, 10)}`;

const money = (n: number) => Math.round(n).toLocaleString('en-US');

/* ---------------- سجلّات صغيرة في جدول Setting ---------------- */
async function readJson<T>(prisma: PrismaClient, key: string, fallback: T): Promise<T> {
  const row = await prisma.setting.findUnique({ where: { key } });
  try { return row ? (JSON.parse(row.value) as T) : fallback; } catch { return fallback; }
}
async function writeJson(prisma: PrismaClient, key: string, value: unknown) {
  const v = JSON.stringify(value);
  await prisma.setting.upsert({ where: { key }, update: { value: v }, create: { key, value: v } });
}

type Posted = Record<string, { price: number; at: string }>;

/** أُعلنت خلال الأسبوع بسعرٍ مثله أو أقلّ؟ */
const recentlyPosted = (posted: Posted, id: string, price: number) => {
  const p = posted[id];
  return !!p && Date.now() - Date.parse(p.at) < REPEAT_DAYS * DAY && price > p.price * 0.97;
};

async function markPosted(prisma: PrismaClient, items: { id: string; price: number }[]) {
  if (!items.length) return;
  const posted = await readJson<Posted>(prisma, POSTED_KEY, {});
  const now = new Date().toISOString();
  for (const i of items) posted[i.id] = { price: i.price, at: now };
  for (const [id, p] of Object.entries(posted)) if (Date.now() - Date.parse(p.at) > 30 * DAY) delete posted[id];
  await writeJson(prisma, POSTED_KEY, posted);
}

/* ---------------- «توفّرت من جديد» — يسجّلها الكرون، ويقرؤها الملخّص ---------------- */
/** قطعٌ لم يكن لها عرضٌ حيّ قبل السحب، وصار لها بعده (لا عودة متجرٍ واحد والقطعة متوفّرة عند غيره) */
export async function recordRestocks(prisma: PrismaClient, ids: string[]) {
  if (!ids.length) return;
  try {
    const list = await readJson<{ id: string; at: string }[]>(prisma, RESTOCK_KEY, []);
    const now = new Date().toISOString();
    const fresh = list.filter((r) => Date.now() - Date.parse(r.at) < 2 * DAY && !ids.includes(r.id));
    await writeJson(prisma, RESTOCK_KEY, [...fresh, ...ids.map((id) => ({ id, at: now }))]);
  } catch (e) {
    console.error('[discord] تعذّر تسجيل العائدة', e);
  }
}

/* ---------------- موضع السعر من تاريخه ---------------- */
export type PriceContext = { min: number; days: number; typical: number };

/** الأدنى خلال ٩٠ يوماً والمعتاد (وسيط أرخص سعرٍ يوميّ خلال ٣٠) — من المتاجر البائعة الآن */
export async function priceContext(prisma: PrismaClient, componentId: string, liveStores: string[]): Promise<PriceContext | null> {
  if (!liveStores.length) return null;
  const rows: HistoryRow[] = await prisma.priceHistory.findMany({
    where: { componentId, store: { in: liveStores }, recordedAt: { gte: new Date(Date.now() - 90 * DAY) } },
    select: { store: true, price: true, recordedAt: true },
  });
  const stats = liveStats(rows, liveStores);
  if (!stats) return null;
  const since30 = Date.now() - 30 * DAY;
  const daily = new Map<string, number>();
  for (const r of rows) {
    if (r.recordedAt.getTime() < since30 || !(r.price > 0)) continue;
    const k = r.recordedAt.toISOString().slice(0, 10);
    const cur = daily.get(k);
    if (cur == null || r.price < cur) daily.set(k, r.price);
  }
  const vals = [...daily.values()].sort((a, b) => a - b);
  if (vals.length < 5) return null; // أقلّ من خمسة أيّام: لا «معتاد» يُقاس عليه
  const mid = vals.length >> 1;
  const typical = vals.length % 2 ? vals[mid] : (vals[mid - 1] + vals[mid]) / 2;
  return { min: stats.min, days: stats.days, typical };
}

/* ---------------- البطاقة ---------------- */
type DealItem = {
  id: string; name: string; brand: string; image: string | null;
  price: number; store: string; ctx: PriceContext; pct: number;
};

const dealEmbed = (d: DealItem) => ({
  title: `${d.brand} ${d.name}`.slice(0, 250),
  url: absUrl(`/components/${d.id}`),
  color: 0x10b981,
  description:
    `**${money(d.price)} ريال** عند ${d.store}\n` +
    `سعرها المعتاد ~${money(d.ctx.typical)} · أقلّ بـ**${d.pct}%**\n` +
    (d.price <= d.ctx.min * 1.005 ? `🏷️ أدنى سعر رصدناه خلال ${d.ctx.days} يوماً` : `قريب من أدنى سعر رصدناه (${money(d.ctx.min)})`),
  ...(d.image ? { thumbnail: { url: absUrl(productImage(d.image)) } } : {}),
});

const restockEmbed = (r: { id: string; name: string; brand: string; image: string | null; price: number; store: string }) => ({
  title: `${r.brand} ${r.name}`.slice(0, 250),
  url: absUrl(`/components/${r.id}`),
  color: 0x06b6d4,
  description: `📦 رجعت تتوفّر — **${money(r.price)} ريال** عند ${r.store}`,
  ...(r.image ? { thumbnail: { url: absUrl(productImage(r.image)) } } : {}),
});

export async function postDiscord(payload: unknown, url = process.env.DISCORD_WEBHOOK_URL): Promise<boolean> {
  if (!url) return false;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 6000);
  try {
    const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload), signal: ctrl.signal });
    if (!res.ok) console.error('[discord] ردّ', res.status, (await res.text()).slice(0, 200));
    return res.ok;
  } catch (e) {
    console.error('[discord] تعذّر الإرسال', e);
    return false;
  } finally {
    clearTimeout(timer);
  }
}

/* ---------------- الصفقة الكبيرة — فوريّاً من الكرون ---------------- */
type CompWithOffers = { id: string; name: string; brand: string; imageUrl: string | null; offers: any[] };

/**
 * يقيّم القطع التي نزل سعرها في هذه الدفعة ويرسل الصفقات الكبيرة (حتى حدّ اليوم).
 * ⚠️ بعد الحلقة لا داخلها: رسالةٌ واحدة للدفعة، والحدّ اليوميّ يُقرأ ويُكتب مرّة.
 */
export async function sendInstantDeals(prisma: PrismaClient, ids: string[]): Promise<number> {
  if (!ids.length || !process.env.DISCORD_WEBHOOK_URL) return 0;
  try {
    const sentToday = Number((await prisma.setting.findUnique({ where: { key: instantKey() } }))?.value ?? 0);
    if (sentToday >= INSTANT_MAX_PER_DAY) return 0;
    const posted = await readJson<Posted>(prisma, POSTED_KEY, {});
    const comps = (await prisma.component.findMany({ where: { id: { in: ids } }, include: { ...OFFER_INCLUDE } })) as unknown as CompWithOffers[];
    const deals: DealItem[] = [];
    for (const c of comps) {
      const best = cheapestOffer(c.offers);
      if (!best?.price || recentlyPosted(posted, c.id, best.price)) continue;
      const ctx = await priceContext(prisma, c.id, liveOffers(c.offers).map((o) => o.store.slug));
      if (!ctx) continue;
      const pct = Math.round((1 - best.price / ctx.typical) * 100);
      if (pct >= INSTANT_MIN_PCT && best.price <= ctx.min * 1.005) {
        deals.push({ id: c.id, name: c.name, brand: c.brand, image: c.imageUrl, price: best.price, store: best.store.name, ctx, pct });
      }
    }
    const pick = deals.sort((a, b) => b.pct - a.pct).slice(0, INSTANT_MAX_PER_DAY - sentToday);
    if (!pick.length) return 0;
    const ok = await postDiscord({
      content: `🔥 **صفقة الحين** <@&${ROLE_DEALS}>`,
      allowed_mentions: { roles: [ROLE_DEALS] },
      embeds: pick.map(dealEmbed),
    });
    if (!ok) return 0;
    await prisma.setting.upsert({ where: { key: instantKey() }, update: { value: String(sentToday + pick.length) }, create: { key: instantKey(), value: String(sentToday + pick.length) } });
    await markPosted(prisma, pick);
    return pick.length;
  } catch (e) {
    console.error('[discord] الصفقة الفوريّة', e);
    return 0;
  }
}

/* ---------------- الملخّص اليوميّ ---------------- */
export type Digest = { deals: DealItem[]; restocks: { id: string; name: string; brand: string; image: string | null; price: number; store: string }[]; payload: any | null };

export async function buildDigest(prisma: PrismaClient): Promise<Digest> {
  const posted = await readJson<Posted>(prisma, POSTED_KEY, {});
  const since = new Date(Date.now() - DAY);

  /* المرشّحون: ما نزل سعره خلال ٢٤ ساعة (priceDroppedAt يكتبه الكرون عند نزولٍ ≥٣٪) —
     ثمّ يُحكم عليه بتاريخه لا بالسعر السابق: النزول بعد ارتفاعٍ عابر لا يمرّ */
  const dropped = (await prisma.component.findMany({
    where: { priceDroppedAt: { gte: since }, price: { gt: 0 } },
    include: { ...OFFER_INCLUDE },
  })) as unknown as CompWithOffers[];

  const deals: DealItem[] = [];
  for (const c of dropped) {
    const best = cheapestOffer(c.offers);
    if (!best?.price || recentlyPosted(posted, c.id, best.price)) continue;
    const ctx = await priceContext(prisma, c.id, liveOffers(c.offers).map((o) => o.store.slug));
    if (!ctx) continue;
    const pct = Math.round((1 - best.price / ctx.typical) * 100);
    if (pct >= DIGEST_MIN_PCT && best.price <= ctx.min * 1.02) {
      deals.push({ id: c.id, name: c.name, brand: c.brand, image: c.imageUrl, price: best.price, store: best.store.name, ctx, pct });
    }
  }
  deals.sort((a, b) => b.pct - a.pct);

  const rlog = await readJson<{ id: string; at: string }[]>(prisma, RESTOCK_KEY, []);
  const rIds = [...new Set(rlog.filter((r) => Date.parse(r.at) >= since.getTime()).map((r) => r.id))].filter((id) => !deals.some((d) => d.id === id));
  const rComps = rIds.length
    ? ((await prisma.component.findMany({ where: { id: { in: rIds } }, include: { ...OFFER_INCLUDE } })) as unknown as CompWithOffers[])
    : [];
  const restocks = rComps
    .map((c) => ({ c, best: cheapestOffer(c.offers) }))
    .filter(({ c, best }) => best?.price && !recentlyPosted(posted, c.id, best.price))
    .map(({ c, best }) => ({ id: c.id, name: c.name, brand: c.brand, image: c.imageUrl, price: best!.price!, store: best!.store.name }));

  const d = deals.slice(0, DIGEST_MAX_DEALS);
  const r = restocks.slice(0, Math.min(DIGEST_MAX_RESTOCKS, 10 - d.length));
  if (!d.length && !r.length) return { deals, restocks, payload: null };

  const roles = [...(d.length ? [ROLE_DEALS] : []), ...(r.length ? [ROLE_RESTOCK] : [])];
  const lines = [
    `📉 **تخفيضات اليوم في تجميعتي**`,
    d.length ? `${d.length} ${d.length === 1 ? 'قطعة سعرها' : 'قطع سعرها'} عند أدنى ما رصدناه أو قريب منه${r.length ? ` · و${r.length} رجعت تتوفّر` : ''}.` : `${r.length} ${r.length === 1 ? 'قطعة رجعت' : 'قطع رجعت'} تتوفّر.`,
    roles.map((x) => `<@&${x}>`).join(' '),
  ];
  return {
    deals, restocks,
    payload: {
      content: lines.join('\n'),
      allowed_mentions: { roles },
      embeds: [...d.map(dealEmbed), ...r.map(restockEmbed)],
    },
  };
}

/** يبني الملخّص ويرسله ويسجّل ما أُعلن. dry = يبني فقط */
export async function sendDigest(prisma: PrismaClient, { dry = false } = {}) {
  const digest = await buildDigest(prisma);
  if (dry || !digest.payload) return { sent: false, ...digest };
  const sent = await postDiscord(digest.payload);
  if (sent) {
    const shown = new Set((digest.payload.embeds as { url: string }[]).map((e) => e.url.split('/').pop()));
    await markPosted(prisma, [...digest.deals, ...digest.restocks].filter((i) => shown.has(i.id)));
  }
  return { sent, ...digest };
}
