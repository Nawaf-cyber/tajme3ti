import { prisma } from '../../../lib/prisma';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import ImageZoom from '../ImageZoom';
import { AFFILIATE_LINK_PROPS, buildStoreUrl, storeLinkProps } from '../../../lib/affiliate';
import MobileClamp from '../../../components/MobileClamp';
import PriceHistoryChart, { loadPriceChart } from '../../../components/PriceHistoryChart';
import PriceVerdictCard from '../../../components/PriceVerdictCard';
import StoreOfferList from '../../../components/StoreOfferList';
import PriceMismatchReport from '../../../components/PriceMismatchReport';
import WatchPriceButton from '../../../components/WatchPriceButton';
import RigFitPanel from '../../../components/RigFitPanel';
import StoreNotices from '../../../components/StoreNotice';
import { OFFER_INCLUDE, getStoreNotices, verifyListPrices } from '../../../lib/stores-server';
import { offerDeal, liveOffers, priceAsOf } from '../../../lib/stores';
import { formatPrice } from '../../../lib/price';
import type { Metadata } from 'next';
import { productImage, IMAGE_FALLBACK } from '../../../lib/image';
import JsonLd, { absUrl, plainText, breadcrumbs } from '../../../components/JsonLd';
import RichDescription from '../../../components/RichDescription';
import SpecSheet from '../../../components/SpecSheet';
import { SeriesDetails, SeriesLine } from '../../../components/SeriesInfo';
import { seriesHeading } from '../../../lib/series';
import { Panel, SectionHeading } from '../../../components/Panel';
import { timeAgoAr, exactAr, isPriceStale } from '../../../lib/time-ago';
import { fetchPriceStats } from '../../../lib/price-stats';
import { catMeta, isBuildCategory } from '../../../lib/category-meta';
import PartPerformance from '../../../components/PartPerformance';
import PartRating from '../../../components/PartRating';
import { partRatings } from '../../../lib/perf-rating';

/* عنوان ووصف وcanonical خاصّان بكل قطعة.
   كانت ٢٢٤ صفحة ترث عنوان الرئيسية وcanonical يشير إليها — أي "محتوى مكرّر"
   في عين جوجل، وسبب مباشر لرفض AdSense. */
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const comp = await prisma.component.findUnique({
    where: { id },
    select: { name: true, brand: true, price: true, description: true, category: { select: { name: true } } },
  });

  if (!comp) {
    return { title: 'القطعة غير موجودة', robots: { index: false, follow: true } };
  }

  const full = `${comp.brand} ${comp.name}`;
  const cat = comp.category?.name || 'قطعة';
  // نأخذ أول جملة من الوصف الأصلي، وإلا نبني وصفاً من البيانات
  const firstLine = (comp.description || '')
    .replace(/[#*\[\]]/g, '')
    .split('\n')
    .map((l) => l.trim())
    .find((l) => l.length > 50);

  const description = firstLine
    ? `${firstLine.slice(0, 150)}…`
    : `${full} — السعر الحالي ${formatPrice(comp.price)} ريال. قارن أسعار المتاجر السعودية، وافحص توافقها مع تجميعتك على تجميعتي.`;

  return {
    title: `${full} — السعر والمواصفات`,
    description,
    alternates: { canonical: `/components/${id}` },
    openGraph: {
      title: `${full} | تجميعتي`,
      description,
      url: `/components/${id}`,
      type: 'website',
    },
  };
}

/* تحديث حيّ: الأسعار والتوفّر وإعلانات المتاجر تتغيّر خلال اليوم، وصفحة
   مُخزَّنة ثابتة كانت ستُظهر سعراً قديماً وتُخفي إعلان عطل متجر حتى إعادة
   البناء التالية. (باقي الصفحات المسعّرة تفعل الشيء نفسه.) */
export const dynamic = 'force-dynamic';

const RiyalIcon = ({ size = 'h-6 w-6' }: { size?: string }) => (
  <div 
    className={`${size} bg-emerald-500 inline-block align-middle`} 
    style={{ 
      maskImage: "url('/riyal.svg')", 
      WebkitMaskImage: "url('/riyal.svg')", 
      maskSize: 'contain', 
      WebkitMaskSize: 'contain', 
      maskRepeat: 'no-repeat', 
      WebkitMaskRepeat: 'no-repeat',
      maskPosition: 'center',
      WebkitMaskPosition: 'center'
    }} 
  />
);


export default async function ComponentDetails({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const comp = await prisma.component.findUnique({
    where: { id },
    include: { category: true, ...OFFER_INCLUDE }
  });

  if (!comp) return notFound();
  await verifyListPrices([comp]); // «السعر قبل» المصدَّق — قبل offerDeal وقائمة المتاجر

  const specs = typeof comp.specs === 'string' ? JSON.parse(comp.specs) : comp.specs || {};

  // إعلانات حالة المتاجر (عطل/صيانة) — تظهر قبل روابط الشراء
  const notices = await getStoreNotices();

  /* ⚠️ موضعُ السعر من تاريخه — بطاقة «هل السعر زين الحين؟» (لكلّ قطعة، متجراً كان أو أكثر؛
     وكانت ملاحظةً فوق قائمة العروض للمتجر الواحد وحده). ونفسُ الدالّة يستعملها الرسم،
     فلا يظهر رقمان مختلفان لشيءٍ واحد. */
  const priceStats = await fetchPriceStats(
    comp.id,
    liveOffers(comp.offers as any).map((o) => o.store.slug),
  );

  /* الخصم على المتجر الأرخص المتوفّر — نفس الدالة التي تستخدمها صفحة
     التصفّح، فلا يظهر خصم في مكان ويغيب في آخر. */
  const deal = offerDeal(comp as any);
  const mainDiscount = deal.pct;

  /* ============ متى قُرئ هذا السعر؟ ============
     الرقم المعروض مسحوبٌ من المتجر لا مكتوبٌ بيدنا، وعمرُه جزءٌ من معناه:
     «٥٬٢٩٠ ﷼» قبل ساعتين معلومة، ونفسها قبل أسبوع تخمين. وبدون الطابع كان
     الزائر يفترض الأحدث دائماً، فإن وجد المتجر مختلفاً ظنّ الموقع كاذباً لا
     متأخّراً.

     المصدر `lastScrapedAt` على القطعة: يُكتب في المعاملة نفسها التي تكتب
     أسعار العروض (راجع مسار الكرون)، فهو طابع السعر المعروض نفسه لا طابعاً
     مجاوراً له. */
  /* ⚠️ من العرض الفائز لا من القطعة: `lastScrapedAt` تُكتب كلَّ دورةٍ حتى
     لو تُخطّيت عروضها كلّها، فتقول «منذ ٨ ساعات» على سعرٍ عمره ستّة أيام. */
  /* نسخ الشركاء على عروض هذا الصفّ — لملاحظات صفّ الشريحة العامّ (lib/series · variantNotes).
     باسم المتجر العربيّ كما يُقال في النصّ: «عند أمازون، نون». */
  const variantOffers = comp.offers.map((o: any) => ({ variant: o.variant, store: { name: o.store.name } }));

  const asOf = priceAsOf(comp as any);
  const priceAge = timeAgoAr(asOf);
  const priceAgeExact = exactAr(asOf);
  const priceStale = isPriceStale(asOf);

  /* بيانات منظّمة للبحث: المنتج بأسعار المتاجر المتوفّرة الآن، ومسار التنقّل */
  const liveForLd = liveOffers(comp.offers as any);
  const ldPrices = liveForLd.map((o) => o.price as number);
  const productLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: `${comp.brand} ${comp.name}`,
    brand: { '@type': 'Brand', name: comp.brand },
    image: absUrl(productImage(comp.imageUrl, IMAGE_FALLBACK)),
    description: plainText(comp.description) || undefined,
    category: comp.category?.name,
    url: absUrl(`/components/${comp.id}`),
    ...(ldPrices.length ? {
      offers: {
        '@type': 'AggregateOffer',
        priceCurrency: 'SAR',
        lowPrice: Math.min(...ldPrices),
        highPrice: Math.max(...ldPrices),
        offerCount: ldPrices.length,
        availability: 'https://schema.org/InStock',
      },
    } : {}),
  };

  /* بيانات الرسم مرّةً واحدة: للرسم الكامل ولخطّ بطاقة «هل السعر زين؟» */
  const liveForChart = liveForLd.map((o) => ({ slug: o.store.slug, price: o.price as number }));
  const chartData = await loadPriceChart(comp.id, liveForChart);

  /* العروض التي لا تبيع الآن — سطرٌ واحد باسمائها تحت المتوفّرة. كانت صفوفاً رماديّة بأسعارها،
     وأسعارُها غالباً أرخص من المتوفّر (كازاسوق ٣٬٤٠٣ ونون ٣٬٩٩٩ تحت ٤٬٠٧٧ على RX 9070 XT) —
     فمن يطالع بسرعة يرى «عرضاً» لا يُشترى (نموذج «ج» 2026-12-04). وإن لم يبعها أحد تبقى الصفوف
     كاملةً: «آخر سعرٍ رصدناه» عندها هو المعلومة الوحيدة. */
  const liveStoreIds = new Set(liveForLd.map((o: any) => o.storeId));
  const soldOut = (comp.offers as any[]).filter((o) => o.url && !liveStoreIds.has(o.storeId));
  const listOffers = liveForLd.length ? liveForLd : comp.offers;

  const catName = comp.category?.name ?? '';
  const buildable = isBuildCategory(catName);
  const seriesTitle = catName ? seriesHeading(comp, catName, variantOffers) : null;
  /* البطاقتان جنباً حين توجدان معاً؛ وواحدةٌ وحدها تأخذ العرض كلّه (اللوحات والتخزين بلا تقييم أداء —
     كانت بطاقة السعر تأخذ النصف ويبقى النصف الآخر فارغاً) */
  const hasVerdict = !!priceStats && comp.price > 0;
  const hasRating = partRatings(catName, comp.name, specs).length > 0;

  const productImageBox = (cls: string) => (
    <div className={`w-full bg-white rounded-sm flex items-center justify-center p-3 shadow-md ${cls}`}>
      <ImageZoom src={productImage(comp.imageUrl, IMAGE_FALLBACK)} alt={comp.name} />
    </div>
  );

  const addCompare = (stacked: boolean) => (
    /* ما ليس قطعة تجميعة (الشاشة) لا يُضاف للباني — الباني لا يعرض غير الفئات الثماني.
       والإضافة تدمج القطعة في مسودّة الباني ولا تمحوها (PCBuilderClient · ?add=). */
    <div className={`grid ${buildable && !stacked ? 'grid-cols-2' : 'grid-cols-1'} gap-2`}>
      {buildable && (
        <Link
          href={`/builder?add=${comp.id}`}
          className="flex items-center justify-center gap-1.5 min-h-[48px] py-2.5 rounded-sm bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-[13.5px] font-black hover:opacity-90 transition-opacity"
        >
          <span className="text-[17px] leading-none">＋</span> أضفها لتجميعتي
        </Link>
      )}
      <Link
        href={`/compare?ids=${comp.id}`}
        className="flex items-center justify-center gap-1.5 min-h-[48px] py-2.5 rounded-sm border-2 border-slate-400/60 dark:border-slate-600 bg-white/60 dark:bg-slate-900/40 text-slate-800 dark:text-slate-200 text-[13.5px] font-black hover:border-cyan-500 hover:text-cyan-700 dark:hover:text-cyan-400 transition-colors"
      >
        ⚖ قارنها بقطعة ثانية
      </Link>
    </div>
  );

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8">
      <JsonLd data={[productLd, breadcrumbs([['الرئيسية', '/'], ['القطع', '/components'], [comp.name, `/components/${comp.id}`]])]} />
      <div className="max-w-7xl mx-auto flex flex-col gap-6">

        <nav>
          <Link href="/components" className="group inline-flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-cyan-600 dark:text-slate-400 dark:hover:text-cyan-400 transition-colors">
            <span className="transform group-hover:-translate-x-1 transition-transform">&larr;</span> عودة للقطع
          </Link>
        </nav>

        {/* ============ تخطيط «ج» — عمود شراء ثابت (2026-12-04) ============
            الكمبيوتر: الرأس والمحتوى يميناً، وعمود الشراء (الصورة والمتاجر والأزرار) يساراً ثابتاً بطول
            الصفحة — كان المربّع العلويّ عشرة عناصر فوق بعض وزرّ الشراء يختفي بعد أوّل شاشة.
            الجوال: ترتيب الكود — صورة ← اسم ← متاجر وأزرار ← «انتقل إلى» ← الحكم والأداء ← الرسم ← الباقي،
            وعمود الشراء يصير شريطاً ثابتاً أسفل الشاشة (آخر الصفحة).
            ⚠️ مواضع الشبكة صريحة (col/row-start): العمود يمتدّ صفّين بجانب الرأس والمحتوى معاً. */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_380px] xl:grid-cols-[minmax(0,1fr)_420px] gap-6 lg:gap-x-8 items-start">

          {/* على الجوال صورةٌ بارتفاع ١٩٢ لا مربّعٌ بعرض الشاشة — كانت تأخذ نصف أوّل شاشة */}
          {productImageBox('h-48 lg:hidden')}

          <header className="lg:col-start-1 lg:row-start-1 flex flex-col gap-3 lg:border-t-2 lg:border-t-cyan-500 lg:pt-5">
            <div className="flex items-center gap-3">
              {/* اسم الفئة بالعربية — كان «GPU» بخطٍّ لاتينيّ متباعد (تجربة المستخدمين 2026-10-17) */}
              <span className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-sm text-xs font-bold">
                {catName ? catMeta(catName).label : ''}
              </span>
              <span className="px-3 py-1.5 bg-cyan-50 dark:bg-cyan-900/20 text-cyan-600 dark:text-cyan-400 rounded-sm text-xs font-bold uppercase tracking-widest border border-cyan-500/40 font-mono">
                {comp.brand}
              </span>
            </div>
            <div className="flex items-start gap-3">
              <h1 className="text-[26px] md:text-5xl font-black text-slate-900 dark:text-white leading-tight">
                {/* bdi: اسمٌ يبدأ برقم («9100 PRO 4TB Heatsink») كان ينقلب في سطرٍ عربيّ إلى «PRO 4TB Heatsink 9100» */}
                <bdi>{comp.name}</bdi>
              </h1>
              {mainDiscount > 0 && (
                <span className="shrink-0 mt-2 px-2.5 py-1 rounded-sm bg-rose-500 text-white text-xs font-black font-mono shadow-[0_0_12px_rgba(244,63,94,0.5)]">
                  ‎-{mainDiscount}%
                </span>
              )}
            </div>
            {/* السلسلة والضمان من هويّة القطعة، يُقرآن مع الاسم. والتفاصيل في قسمها تحت المواصفات. */}
            {catName && (
              <SeriesLine
                part={{ brand: comp.brand, name: comp.name }}
                category={catName}
                offers={variantOffers}
                href="#series"
                className="text-[13px] font-bold text-slate-500 dark:text-slate-400 leading-relaxed"
              />
            )}
          </header>

          {/* ============ عمود الشراء ============ */}
          <aside
            aria-label="الأسعار والشراء"
            className="lg:col-start-2 lg:row-start-1 lg:row-span-2 lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto flex flex-col gap-3 lg:rounded-sm lg:border lg:border-slate-200 lg:dark:border-slate-800 lg:bg-white/70 lg:dark:bg-[#0F172A]/70 lg:p-4"
          >
            {productImageBox('hidden lg:flex h-48')}

            {/* إعلانات المتاجر السارية — تشمل الموقوف، فيعرف الزائر سبب اختفائه */}
            <StoreNotices stores={notices as any} />
            {/* stats بلا: بطاقة «هل السعر زين؟» تقول موضع السعر من تاريخه، وملاحظة المتجر الواحد كانت تكرّرها */}
            <StoreOfferList
              offers={listOffers as any}
              rowName={comp.name}
              gpuSpecs={catName === 'GPU' ? specs : undefined}
            />
            {liveForLd.length > 0 && soldOut.length > 0 && (
              <p className="text-[12.5px] font-bold text-slate-500 dark:text-slate-400 leading-relaxed">
                نافدة الحين عند: {soldOut.map((o) => o.store.name).join('، ')}
                <span className="font-semibold"> — تابع السعر وننبّهك إذا رجعت.</span>
              </p>
            )}
            {liveForLd.length === 0 && (
              <p className="text-[13px] font-black text-slate-600 dark:text-slate-300">
                {comp.price > 0 ? 'غير متوفرة الحين في المتاجر اللي نتابعها.' : 'غير متوفر — لا سعر مسجّل'}
              </p>
            )}

            {/* عمر السعر — صفةٌ للأرقام فوقه. يصفرّ بعد يوم كامل: إشارةٌ هادئة أن الدورة تأخّرت */}
            {liveForLd.length > 0 && priceAge && (
              <p title={priceAgeExact} className={`flex items-center gap-1.5 text-[12px] font-bold ${priceStale ? 'text-amber-600 dark:text-amber-500' : 'text-slate-500 dark:text-slate-400'}`}>
                <span aria-hidden>{priceStale ? '⏸' : '🕒'}</span>
                <span>آخر تحديث للأسعار {priceAge}</span>
              </p>
            )}

            <div className="lg:hidden">{addCompare(false)}</div>
            <div className="hidden lg:block">{addCompare(true)}</div>

            {/* «تابع السعر» عند الأرقام: من رآه غالياً هذا مكان اعتراضه. و«هل تناسب جهازي؟» سؤال قرار —
                ولا فحص للشاشة فيه، فكان سيقول «تناسب» لكلّ شاشة. والبلاغ آخراً. */}
            <WatchPriceButton componentId={comp.id} />
            {buildable && <div className="[&>*]:mt-0"><RigFitPanel category={catName as any} part={comp as any} /></div>}
            <div className="[&>*]:mt-0"><PriceMismatchReport offers={comp.offers as any} /></div>
          </aside>

          {/* «انتقل إلى» — الجوال وحده: الصفحة بعد أوّل شاشة طويلة، والأقسام بعناوينها لا تُرى */}
          <nav aria-label="أقسام الصفحة" className="lg:hidden">
            <p className="mb-1.5 text-[12px] font-bold text-slate-500 dark:text-slate-400">انتقل إلى:</p>
            <div className="flex gap-2 overflow-x-auto -mx-4 px-4 pb-1 whitespace-nowrap">
              {([
                ['#price-history', 'تاريخ السعر'],
                ['#performance', 'الأداء'],
                ['#specs', 'المواصفات'],
                ...(seriesTitle ? [['#series', 'السلسلة والضمان']] : []),
                ['#overview', 'نظرة عامة'],
              ] as [string, string][]).map(([href, label]) => (
                <a key={href} href={href} className="inline-flex items-center min-h-[40px] px-4 rounded-full border-2 border-slate-300 dark:border-slate-700 bg-white/70 dark:bg-slate-900/50 text-[13px] font-black text-slate-700 dark:text-slate-200">
                  {label}
                </a>
              ))}
            </div>
          </nav>

          {/* ============ المحتوى ============ */}
          <div className="lg:col-start-1 lg:row-start-2 flex flex-col gap-6 lg:gap-8 min-w-0">
            {/* الحكم والأداء جنباً — «هل السعر زين؟» و«قويّة؟» سؤالا القرار بعد «بكم؟» (العمود) */}
            {(hasVerdict || hasRating) && (
            <div className={`grid ${hasVerdict && hasRating ? 'md:grid-cols-2' : ''} gap-4 items-stretch [&>section]:mb-0`}>
              <PriceVerdictCard stats={priceStats} now={comp.price} series={chartData?.low} className="h-full" />
              <PartRating category={catName} name={comp.name} specs={specs} />
            </div>
            )}

            {/* المتاجر التي تبيعها الآن — الرسم يحتاجها لأن سجلّ الأسعار لا يخزّن التوفّر */}
            <PriceHistoryChart componentId={comp.id} live={liveForChart} data={chartData} />

            <div id="performance" className="scroll-mt-24 flex flex-col gap-4 empty:hidden">
              <PartPerformance category={catName} name={comp.name} specs={specs} />
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
              <div id="specs" className="scroll-mt-24 flex flex-col gap-4">
                <SectionHeading>المواصفات التقنية</SectionHeading>
                {/* المواصفات مفتوحة على الجوال بطلب نوّاف (2026-12-11): هي ما جاء
                    الزائر يقرؤه، وشرح القيمة المستنتجة (specNotes) كان يختفي تحت
                    الطيّ. الوصف وحده يبقى مطويّاً */}
                <Panel className="px-4 sm:px-6 py-4">
                  <SpecSheet categoryName={catName} specs={specs} />
                </Panel>
              </div>
              {/* ما تنشره الشركة عن سلسلتها وضمانها، وما قاله عنها مختبرٌ مستقلّ (lib/series.ts) */}
              {seriesTitle && (
                <div id="series" className="scroll-mt-24 flex flex-col gap-4">
                  <SectionHeading>{seriesTitle}</SectionHeading>
                  <Panel className="px-6 py-5">
                    <SeriesDetails part={{ brand: comp.brand, name: comp.name }} category={catName} offers={variantOffers} />
                  </Panel>
                </div>
              )}
            </div>

            <div id="overview" className="scroll-mt-24 flex flex-col gap-4">
              <SectionHeading>نظرة عامة</SectionHeading>
              <Panel className="p-4 sm:p-6 md:p-8">
                <MobileClamp label="اقرأ الباقي ↓" height={360}>
                  <div className="prose prose-slate dark:prose-invert max-w-none">
                    <div className="text-slate-700 dark:text-slate-300 leading-loose font-medium text-[15px] md:text-base">
                      {comp.description ? <RichDescription text={comp.description} /> : "لا يوجد وصف إضافي متاح لهذه القطعة حالياً."}
                    </div>
                  </div>
                </MobileClamp>
              </Panel>
            </div>
          </div>
        </div>
      </div>

      {/* ============ شريط الشراء الثابت — الجوال وحده ============
          زرّ الشراء كان في أوّل شاشة فقط؛ من نزل يقرأ المواصفات أو الرسم يرجع فوق
          ليشتري. والزرّ يقول أيّ متجر سيُفتح («اشترها من أمازون») لا «اذهب للمتجر». */}
      {liveForLd[0] && (
        <>
          <div className="h-20 lg:hidden" aria-hidden />
          <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 border-t border-slate-300 dark:border-slate-700 bg-[#F8F7F3]/95 dark:bg-[#0B1120]/95 backdrop-blur px-4 py-2.5 flex items-center gap-3">
            <div className="min-w-0 shrink-0">
              <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 leading-none">أقل سعر · {liveForLd[0].store.name}</p>
              {/* div لا p: RiyalIcon عنصر div، وdiv داخل p يكسر الترطيب */}
              <div className="mt-1 text-[20px] font-black text-emerald-700 dark:text-emerald-400 leading-none font-mono flex items-center gap-1">
                {formatPrice(liveForLd[0].price)} <RiyalIcon size="h-4 w-4" />
              </div>
            </div>
            <a
              href={buildStoreUrl(liveForLd[0].store, liveForLd[0].url, liveForLd[0].affiliateUrl)}
              {...storeLinkProps(liveForLd[0].store)}
              className="flex-1 flex flex-col items-center justify-center min-h-[52px] rounded-sm bg-emerald-600 hover:bg-emerald-500 text-white shadow"
            >
              <span className="font-black text-[15px] leading-tight">اشترها من {liveForLd[0].store.name} ←</span>
              <span className="text-[10.5px] font-bold opacity-90 leading-tight">يفتح صفحتها في موقع {liveForLd[0].store.name}</span>
            </a>
          </div>
        </>
      )}
    </div>
  );
}