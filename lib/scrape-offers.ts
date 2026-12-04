/**
 * ============ سحب أسعار قطعة عبر كل متاجرها ============
 *
 * نقطة الدخول الوحيدة للكرون و«تحديث قطعة واحدة». كانت الدالة القديمة
 * تسحب ثلاثة متاجر مكتوبة بأسمائها؛ الآن تدور على عروض القطعة، وكل عرض
 * يُسحب بمحرّك متجره:
 *   native  → محرّك مكتوب بالكود لهذا الـslug (أمازون/كازاسوق/مايكرولس)
 *   auto    → JSON-LD ثم وسوم meta
 *   custom  → محدّدات CSS المحفوظة في صفّ المتجر
 *   off     → لا يُسحب (سعر يدوي)
 * فالمتجر الذي يضيفه الأدمن يدخل دورة التحديث بلا سطر كود.
 */

import {
  round2, applyPriceVerdict, rejectedDropIn, GONE_MARK,
  scrapeAmazon, scrapeCazasouq, scrapeMicroless, scrapeJarir,
  type OfferTarget, type StoreOutcome,
} from './scrape-prices';
import { scrapeGeneric, type GenericStoreConfig } from './scrape-generic';
import { isStaleOffer } from './stores';

/** المحرّكات المخصّصة — مرتبطة بالـslug لأنها كُتبت لبنية صفحات بعينها */
const NATIVE: Record<string, (t: OfferTarget, token: string) => Promise<StoreOutcome>> = {
  amazon: scrapeAmazon,
  cazasouq: scrapeCazasouq,
  microless: scrapeMicroless,
  /* ⚠️ جرير يُقرأ من مساره الداخليّ لا من HTML — موقعُه يُصيَّر في المتصفّح
     فصفحتُه تصل بلا اسمٍ ولا سعر. وكان مجّانيّاً بلا وسيط حتى وضعوا Cloudflare
     (2026-11-14) — الآن بـScrape.do، العاديّ أولاً (lib/proxy-fallback). */
  jarir: scrapeJarir,
};

export type StoreRow = GenericStoreConfig & { id: string };

export type OfferRow = {
  id: string;
  url: string | null;
  price: number | null;
  listPrice: number | null;
  inStock: boolean;
  /** خطأ الفحص السابق — منه تُعرف الإشارة الثانية لـ«أُزيل من المتجر» */
  lastError?: string | null;
  /** وقتُ المحاولة السابقة وآخرُ قراءةٍ نجحت — منهما يُحسب lastReadAt (انظر lib/stores · isStaleOffer) */
  lastCheckedAt?: Date | null;
  lastReadAt?: Date | null;
  store: StoreRow;
};

export type OfferResult = {
  offerId: string;
  storeSlug: string;
  storeName: string;
  url: string | null;
  outcome: StoreOutcome;
};

/** يسحب كل عروض القطعة بالتوازي */
export async function scrapeComponentOffers(
  comp: { name: string; offers: OfferRow[] },
  token: string,
): Promise<{ results: OfferResult[]; errors: string[] }> {
  const results = await Promise.all(
    comp.offers.map(async (o): Promise<OfferResult> => {
      const target: OfferTarget = { name: comp.name, url: o.url, price: o.price, inStock: o.inStock };
      const base = { offerId: o.id, storeSlug: o.store.slug, storeName: o.store.name, url: o.url };

      /* لا رابط أو السحب موقوف لهذا المتجر → نُبقي القيم كما هي.
         و`skipped` تُميّزه عن الفشل: لا وقتَ محاولةٍ يُكتب عليه، لكنه يبقى
         منافساً على «أرخص سعر» بسعره المحفوظ — متجرٌ سعرُه يدويّ ليس متجراً
         بلا سعر، وإسقاطه من المنافسة يرفع السعر المعروض بلا سبب. */
      if (!o.url || o.store.scrapeMode === 'off') {
        return { ...base, outcome: { price: null, listPrice: undefined, inStock: o.inStock, errors: [], skipped: true } };
      }

      const native = NATIVE[o.store.slug];
      if (native && o.store.scrapeMode === 'native') {
        return { ...base, outcome: await native(target, token) };
      }

      const g = await scrapeGeneric(o.store, o.url, token);
      const outcome: StoreOutcome = { price: null, listPrice: undefined, inStock: g.inStock, errors: g.errors, gone: g.gone };

      if (g.price != null && g.price > 0) {
        /* نفس حكم المتاجر المكتوبة بالكود: المتجر الذي يضيفه الأدمن يخضع
           للسياسة نفسها — يُطبَّق، أو يُعلَّق للمراجعة، أو يُرفض. */
        applyPriceVerdict(
          outcome, o.store.name, comp.name,
          round2(g.price), g.listPrice ?? 0, o.price,
        );
      }
      return { ...base, outcome };
    }),
  );

  return { results, errors: results.flatMap((r) => r.outcome.errors) };
}

export type ResolvedOffers = {
  /** تحديثات جاهزة لكل عرض */
  offerUpdates: { offerId: string; data: Record<string, any> }[];
  lowestPrice: number;
  cheapestStore: string | null;
  cheapestListPrice: number | null;
  discountPct: number;
  restocked: boolean;
  priceDropped: boolean;
  pricePoints: { store: string; price: number }[];
  /** سطر لكل متجر لإشعار ديسكورد */
  lines: { label: string; url: string | null; price: number | null; inStock: boolean }[];
  /** ارتفاعات مشبوهة عُلّقت — يكتبها المسار في طابور المراجعة */
  holds: { offerId: string; storeName: string; oldPrice: number; newPrice: number }[];
  /** عروض عاد سعرها إلى الطبيعي، فبطل سؤالٌ معلَّق عليها إن وُجد */
  settled: string[];
};

/**
 * يحوّل نتائج السحب إلى قيم قابلة للكتابة: أقل سعر، الخصم، وتحديثات العروض.
 * منطق واحد للكرون و«تحديث قطعة واحدة» — فلا يتباعد الحسابان.
 */
export function resolveOfferPrices(
  comp: { price: number; offers: OfferRow[] },
  results: OfferResult[],
): ResolvedOffers {
  const byId = new Map(comp.offers.map((o) => [o.id, o]));

  const offerUpdates: ResolvedOffers['offerUpdates'] = [];
  const pricePoints: { store: string; price: number }[] = [];
  const lines: ResolvedOffers['lines'] = [];
  const candidates: { store: string; price: number; list: number | null }[] = [];
  const holds: ResolvedOffers['holds'] = [];
  const settled: string[] = [];

  let restocked = false;

  for (const r of results) {
    const prev = byId.get(r.offerId);
    if (!prev) continue;
    const o = r.outcome;

    // null = لم نحصل على سعر → نُبقي القديم
    const price = o.price != null ? o.price : prev.price;
    // undefined = لم نقرأ الصفحة → نُبقي القديم؛ null = قرأناها ولا خصم
    const listPrice = o.listPrice !== undefined ? o.listPrice : prev.listPrice;

    /* ============ «أُزيل من المتجر» بإشارتين لا بواحدة ============
       قال المتجر إنّ المنتج غير موجود (lib/scrape-prices · GONE_MARK).
       ⚠️ والمرّة الأولى تُسجَّل ولا تُسقط: 404 عابرٌ من الوسيط كان سيُخفي
       سعراً صحيحاً يوماً كاملاً — وهو درسُ كازاسوق الذي علّم ٥٦ منتجاً
       نافدةً دفعةً واحدة. فإن تكرّرت في الفحص التالي سقط العرض من
       المنافسة (`inStock: false`)، وانتقل السعر المعروض إلى المتجر التالي.
       والعرض يعود وحده متى قُرئت صفحتُه ثانيةً. */
    const goneTwice = !!o.gone && !!prev.lastError?.includes(GONE_MARK);
    const inStock = goneTwice ? false : o.gone ? prev.inStock : o.inStock;

    /* نسجّل أثر كل محاولة — لا النجاح وحده. بلا هذا، العرض النافد أو
       المحظور يبدو "لم يُحدَّث منذ أسبوع" وهو يُفحص كل يوم. */
    const data: Record<string, any> = {
      inStock,
      lastError: o.errors.length ? o.errors[0].slice(0, 300) : null,
    };
    /* المتخطّى لا يُكتب له وقتُ فحص — لم يُفحص. ويُمسح خطؤه القديم لأنه
       لم يعد يُحاوَل، وخطأٌ معلّق على شيءٍ لا يُحاوَل علامةٌ حمراء أبدية. */
    if (!o.skipped) data.lastCheckedAt = new Date();
    if (o.price != null) data.price = o.price;
    if (o.listPrice !== undefined) data.listPrice = o.listPrice;

    /* ============ آخر قراءةٍ نجحت (lastReadAt) ============
       نجحت ← الآن. وفشلت ← تبقى كما هي، إلّا أن تكون المحاولةُ السابقة نجحت ولم
       يُكتب لها العمود (قبل وجوده، أو قراءةٌ يدويّة تكتب lastCheckedAt وحده) —
       فوقتُها هو آخر قراءةٍ ناجحة. وأوّل فشلٍ بلا أيّ قراءةٍ معروفة يبدأ العدّ
       منه، فلا يبقى عرضٌ لم يُقرأ قطّ حيّاً إلى الأبد. */
    let lastReadAt: Date | null = prev.lastReadAt ?? null;
    if (!o.skipped) {
      if (!o.errors.length) lastReadAt = new Date();
      else if (!prev.lastError) {
        const before = prev.lastCheckedAt ?? new Date();
        if (!lastReadAt || before > lastReadAt) lastReadAt = before;
      }
      if (lastReadAt && lastReadAt !== prev.lastReadAt) data.lastReadAt = lastReadAt;
    }
    offerUpdates.push({ offerId: r.offerId, data });

    /* لا يُحسب «أقلّ سعر» من عرضٍ لا نضمن سعره — بالحكم نفسه الذي تعرض به الواجهة */
    const stale = isStaleOffer({
      store: prev.store,
      lastCheckedAt: o.skipped ? prev.lastCheckedAt : new Date(),
      lastReadAt,
      lastError: data.lastError,
    });

    if (inStock && (price ?? 0) > 0 && !stale) {
      candidates.push({ store: r.storeSlug, price: price!, list: listPrice ?? null });
    }
    /* ⚠️ سجلّ الأسعار للمتوفّر فقط: سعرُ صفحةٍ نافدة ليس سعراً يُشترى به. كان كازاسوق
       يُسجَّل يوميّاً وهو نافد (RTX 5070 Ti بـ٤٬٠٥١ والمتوفّر ٦٬٨٩٠)، فيهبط رسم السعر و«أقلّ
       سعر خلال ٣٠ يوماً» إلى رقمٍ لم يكن متاحاً لأحد (2026-12-04). والفجوة في الرسم أصدق. */
    if (o.price != null && o.price > 0 && inStock) pricePoints.push({ store: r.storeSlug, price: o.price });
    if (prev.inStock === false && inStock && o.price != null) restocked = true;

    /* الهبوط المرفوض مرّتين بالرقم نفسه (±٢٪) ← طابور المراجعة (انظر lib/scrape-prices · rejectedDropIn).
       يبقى خطؤه في lastError فيُعدّ التكرار في كلّ دورة، ولا يُحدَّث lastReadAt — فإن لم يُحسم في
       SCRAPE_STALE_DAYS سقط العرض من «أقلّ سعر» بدل أن يبقى سعره المشكوك فيه معروضاً. */
    const lastDrop = rejectedDropIn(prev.lastError);
    if (o.rejectedDrop != null && prev.price != null && lastDrop != null &&
        Math.abs(o.rejectedDrop - lastDrop) / Math.max(o.rejectedDrop, lastDrop) <= 0.02) {
      holds.push({ offerId: r.offerId, storeName: r.storeName, oldPrice: prev.price, newPrice: o.rejectedDrop });
    } else if (o.heldPrice != null && prev.price != null) {
      holds.push({ offerId: r.offerId, storeName: r.storeName, oldPrice: prev.price, newPrice: o.heldPrice });
    } else if (o.price != null) {
      /* قُرئ سعرٌ واعتُمد، فأي سؤال معلَّق على هذا العرض بطل: إمّا عاد المتجر
         لسعره أو تدرّج إليه. تركُه في الطابور يجعل الأدمن يراجع رقماً لم يعد
         موجوداً — وهو أسوأ من عدم السؤال. */
      settled.push(r.offerId);
    }

    lines.push({ label: r.storeName, url: r.url, price: price ?? null, inStock });
  }

  candidates.sort((a, b) => a.price - b.price);
  const best = candidates[0] || null;
  const lowestPrice = round2(best ? best.price : comp.price);

  /* الخصم يُعلن على المتجر الأرخص فقط — إعلان خصم متجر أغلى بينما نعرض
     سعر متجر آخر يضلّل المستخدم. */
  const cheapestListPrice = best && best.list && best.list > lowestPrice ? best.list : null;
  const discountPct = cheapestListPrice ? Math.round((1 - lowestPrice / cheapestListPrice) * 100) : 0;

  return {
    offerUpdates,
    lowestPrice,
    cheapestStore: best ? best.store : null,
    cheapestListPrice,
    discountPct,
    restocked,
    priceDropped: lowestPrice > 0 && lowestPrice < comp.price,
    pricePoints,
    lines,
    holds,
    settled,
  };
}
