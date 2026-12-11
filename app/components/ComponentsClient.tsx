"use client";
import { useState, useMemo, useEffect } from 'react';
import { brandColor } from '../../lib/brand';
import Link from 'next/link';
import { isAvailable, offerDeal } from '../../lib/stores';
import { formatPrice, catalogFloor, CATALOG_STEP, partsCount } from '../../lib/price';
import { specBadges as getSpecBadges } from '../../lib/spec-badges';
import { track } from '../../lib/track';
import SuggestPartCard from '../../components/SuggestPartCard';
import { productImage, IMAGE_FALLBACK } from '../../lib/image';
import { catMeta } from '../../lib/category-meta';
import { partRatings, levelWord } from '../../lib/perf-rating';
import RatingMeter from '../../components/RatingMeter';
import { MonitorFitSection, toMonitorItem } from '../../components/MonitorAdvice';
import { isUltrawide } from '../../lib/monitor-match';

// إضافة colorClass للتحكم بلون الشعار حسب مكانه (أزرق للفلتر، أخضر للأسعار)
const RiyalIcon = ({ size = 'h-4 w-4', colorClass = 'bg-emerald-500' }: { size?: string, colorClass?: string }) => (
  <div 
    className={`${size} ${colorClass} inline-block align-middle`} 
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

/* درجات فلتر الأداء: [أدنى مستوى، التسمية]. والكلمات من lib/perf-rating — هي نفسها على البطاقات */
const PERF_STEPS = [[0, 'الكل'], [3, `${levelWord(3)} فأعلى`], [4, `${levelWord(4)} فأعلى`], [5, levelWord(5)]] as const;

/* ============ فلاتر الشاشة (2026-11) ============
 * تظهر حين تُختار فئة الشاشة وحدها، كفلتر الأداء للمعالج والكرت. والقيم من مواصفاتها نفسها
 * (spec-schema · Monitor): الدقّة بالارتفاع، والعريضة خيارٌ وحدها (2026-12-11: حكمها غير حكم أختها —
 * lib/monitor-match · UW1440 — فـ«1440p» من «شوف كل الشاشات» لا تُظهرها)، والهرتز «فأعلى»، وOLED تجمع QD-OLED. */
type MonSpec = { resolution?: string; refreshHz?: string; panel?: string; sizeInch?: string };
const MON_FILTERS: { key: 'res' | 'hz' | 'panel' | 'size'; label: string; options: [string, string][]; test: (sp: MonSpec, v: string) => boolean }[] = [
  { key: 'res', label: 'الدقّة', options: [['1080', '1080p'], ['1440', '1440p'], ['2160', '4K'], ['uw', 'عريضة']],
    test: (sp, v) => (v === 'uw' ? isUltrawide(sp.resolution) : !isUltrawide(sp.resolution) && String(sp.resolution ?? '').endsWith('x' + v)) },
  { key: 'hz', label: 'معدّل التحديث', options: [['165', '165 فأعلى'], ['240', '240 فأعلى'], ['300', '300 فأعلى']],
    test: (sp, v) => Number(sp.refreshHz) >= Number(v) },
  { key: 'panel', label: 'نوع اللوحة', options: [['IPS', 'IPS'], ['VA', 'VA'], ['OLED', 'OLED']],
    test: (sp, v) => (v === 'OLED' ? /OLED/.test(String(sp.panel)) : sp.panel === v) },
  { key: 'size', label: 'المقاس', options: [['24', '24–25 إنش'], ['27', '27 إنش'], ['32', '32 إنش']],
    test: (sp, v) => { const n = Number(sp.sizeInch); return v === '24' ? n >= 23 && n < 26 : v === '27' ? n >= 26 && n < 30 : n >= 30; } },
];
type MonSel = Partial<Record<'res' | 'hz' | 'panel' | 'size', string>>;
const monMatch = (sp: MonSpec, sel: MonSel, except?: string) =>
  MON_FILTERS.every((f) => f.key === except || !sel[f.key] || f.test(sp, sel[f.key]!));

// دالة تلوين أسماء الماركات
/* لون العلامة صار من lib/brand — كانت أربع نسخ بأربع لوحات */

/* ============ الوضع المقفول على التخفيضات ============
 *
 * `dealsLocked` تُشغَّل من `/deals`. وأوّل صياغةٍ لها كانت مجرّد «ابدأ
 * والفلتر مضغوط» — فكانت الصفحة نسخةً بصريّةً من «تصفّح القطع»: نفس
 * الشريط، ونفس الترتيب الافتراضي، وزرُّ الفلتر قابلٌ للإلغاء فتعود
 * الصفحتان متطابقتين حرفياً.
 *
 * فصار القفل قفلاً: الفلتر لا يُلغى ولا يُعرض زرُّه (لا معنى لزرٍّ لا
 * يُطفأ)، والترتيب الافتراضي «الأكثر انخفاضاً» لا «الأحدث» — وهو السؤال
 * الذي يأتي به من يقصد صفحة تخفيضات.
 *
 * والبطاقة تبقى واحدة: نسخةٌ ثانية منها تعني عيباً يُصلَح هنا ويعيش هناك.
 */
export default function ComponentsClient({ components, categories, dealsLocked = false, query }: { components: any[], categories: any[], dealsLocked?: boolean, query?: Record<string, string | undefined> }) {
  const [search, setSearch] = useState('');

  /* ============ ما يبحث عنه الزائر ============
   *
   * ⚠️ ويُسجَّل بعد سكوتٍ ثانيةً ونصف لا عند كلّ حرف: كتابة «5070» تُنتج
   * أربعة أحداث («5»، «50»، «507»، «5070») فيصير أكثر ما يُبحث عنه حرفاً
   * واحداً. والمقصود الكلمةُ التي استقرّ عليها لا رحلةُ إصبعه.
   *
   * ⚠️ ويُشترط ثلاثةُ محارف: حرفان يعودان بنصف الكتالوج ولا يدلّان على قصد.
   */
  useEffect(() => {
    const q = search.trim();
    if (q.length < 3) return;
    const t = setTimeout(() => track('search', { label: q }), 1500);
    return () => clearTimeout(t);
  }, [search]);
  const [selectedCat, setSelectedCat] = useState('all');

  /* ============ سقف شريط السعر ============
   *
   * كان الرقم ٢٠٬٠٠٠ مكتوباً في خمسة مواضع: الحالة الابتدائية، وشرط
   * «هل من فلتر مفعّل»، وزرّ المسح، وحدّ الشريط، والتسمية تحته.
   *
   * فكل قطعة أغلى من ٢٠٬٠٠٠ كانت **تختفي من الصفحة نهائياً** — ولا يملك
   * الزائر إظهارها لأن الشريط نفسه لا يتجاوز ذلك الحدّ. ظهر العطل فعلاً
   * حين دخل ROG Astral RTX 5090 بـ٢٤٬١٤٣ ﷼ فلم يُعرض إطلاقاً.
   *
   * الآن يُشتقّ من أغلى قطعة موجودة ويُقرَّب لأعلى ألف — فلا يشيخ الرقم
   * كلّما دخلت قطعة أغلى.
   */
  const priceCeiling = useMemo(() => {
    const top = Math.max(0, ...components.map((c) => Number(c.price) || 0));
    return Math.max(1000, Math.ceil(top / 1000) * 1000);
  }, [components]);

  const [maxPrice, setMaxPrice] = useState(priceCeiling);
  const [sortBy, setSortBy] = useState<'newest' | 'price-asc' | 'price-desc' | 'discount' | 'power'>(
    dealsLocked ? 'discount' : 'newest',
  );
  const [onlyDeals, setOnlyDeals] = useState(dealsLocked);

  /* ============ فلتر الأداء — للمعالج والكرت وحدهما ============
   *
   * يظهر حين تُختار فئة المعالجات أو الكروت: «قوي فأعلى» و«قمّة»، و«الأقوى أولاً» في الترتيب.
   * والمستوى من lib/perf-rating نفسه الذي تعرضه بطاقة القطعة ويحكم به الباني — لا حساب ثانٍ.
   * وللمعالج تقييمان، فيختار الزائر على أيّهما يُفلتر: الألعاب أو المونتاج.
   * وغير المقيس لا يمرّ من فلتر «فأعلى»: لا نعرف مستواه، فلا ندّعي أنه يبلغه. */
  const [minLevel, setMinLevel] = useState(0);
  const [cpuUse, setCpuUse] = useState<0 | 1>(0);
  const [monSel, setMonSel] = useState<MonSel>({});
  const monitorCat = categories.find((cat) => cat.id === selectedCat)?.name === 'Monitor';
  const perfCat = useMemo(() => {
    const name = categories.find((cat) => cat.id === selectedCat)?.name;
    return name === 'CPU' || name === 'GPU' ? (name as 'CPU' | 'GPU') : null;
  }, [categories, selectedCat]);
  const useIdx = perfCat === 'CPU' ? cpuUse : 0;

  /* ============ الرابط يفتح الفئة والفلاتر (?cat=Monitor&res=1440) ============
   * لرابط «شوف كل شاشات 1440p» في الباني، ولرابط «الشاشات» في القائمة. المعاملات تأتي من الصفحة
   * (searchParams) لا من window: الصفحة تُعيد تركيب هذا المكوّن بمفتاحها، فالنقر على «الشاشات» وأنت
   * في التصفّح أصلاً يطبّقها (window يُقرأ مرّةً عند التركيب فقط). وفي /deals الفئة وحدها
   * (/deals?cat=Monitor من صفّ «تخفيضات الشاشات» في الرئيسيّة)، لا فلاتر الدقّة والهرتز. */
  useEffect(() => {
    if (!query) return;
    const cat = categories.find((c) => c.name === query.cat);
    if (!cat) return;
    setSelectedCat(cat.id);
    if (cat.name === 'Monitor' && !dealsLocked) {
      const sel: MonSel = {};
      for (const f of MON_FILTERS) { const v = query[f.key]; if (v && f.options.some(([o]) => o === v)) sel[f.key] = v; }
      setMonSel(sel);
    }
  }, [categories, dealsLocked, query]);

  /* «شاشة تلائم تجميعتك» — الكروت والشاشات من الكتالوج نفسه المعروض */
  const fitData = useMemo(() => ({
    gpus: components.filter((c) => c.category?.name === 'GPU'),
    monitors: components.filter((c) => c.category?.name === 'Monitor').map(toMonitorItem),
  }), [components]);

  /* نحسب الخصم والتقييم مرّة واحدة لكل قطعة — الدالتان مشتركتان مع صفحة المنتج */
  const withDeals = useMemo(
    () => components.map(c => {
      const specs = typeof c.specs === 'string' ? (() => { try { return JSON.parse(c.specs); } catch { return {}; } })() : c.specs || {};
      return { ...c, _specs: specs as MonSpec, _deal: offerDeal(c), _live: isAvailable(c), _ratings: partRatings(c.category?.name, c.name, specs) };
    }),
    [components]
  );

  const isFiltered = search !== '' || selectedCat !== 'all' || maxPrice !== priceCeiling || sortBy !== (dealsLocked ? 'discount' : 'newest') || (onlyDeals && !dealsLocked) || (perfCat != null && minLevel > 0) || (monitorCat && Object.values(monSel).some(Boolean));

  /* «مسح الفلاتر» يعود بالصفحة إلى حالتها الابتدائية — وهي في الوضع
     المقفول ليست «كل القطع» بل «كل التخفيضات مرتّبةً بالانخفاض». */
  const handleClearFilters = () => {
    setSearch('');
    setSelectedCat('all');
    setMaxPrice(priceCeiling);
    setSortBy(dealsLocked ? 'discount' : 'newest');
    setOnlyDeals(dealsLocked);
    setMinLevel(0);
    setCpuUse(0);
    setMonSel({});
  };

  /* تغيير الفئة يُسقط فلتر الأداء وترتيبه إن لم تعد الفئة معالجاً أو كرتاً — وإلّا بقي «قمّة»
     مفعّلاً بلا زرٍّ ظاهر يُطفئه */
  const handleCatChange = (id: string) => {
    setSelectedCat(id);
    const name = categories.find((cat) => cat.id === id)?.name;
    if (name !== 'Monitor') setMonSel({});
    if (name !== 'CPU' && name !== 'GPU') {
      setMinLevel(0);
      if (sortBy === 'power') setSortBy(dealsLocked ? 'discount' : 'newest');
    }
  };

  // الفلاتر الأساسية (بلا فلتر التخفيضات ولا الأداء) — نحتاجها لعدّاد الصفقات وعدّادات الأداء
  const prePerf = useMemo(() => withDeals.filter((c) => {
    const q = search.toLowerCase();
    const matchSearch = c.name.toLowerCase().includes(q) || c.brand.toLowerCase().includes(q);
    const matchCat = selectedCat === 'all' || c.categoryId === selectedCat;
    const matchPrice = c.price <= maxPrice;
    return matchSearch && matchCat && matchPrice;
  }), [withDeals, search, selectedCat, maxPrice]);

  const baseFiltered = useMemo(() => {
    const byPerf = !perfCat || minLevel === 0 ? prePerf : prePerf.filter((c) => (c._ratings[useIdx]?.level ?? 0) >= minLevel);
    return monitorCat ? byPerf.filter((c) => monMatch(c._specs, monSel)) : byPerf;
  }, [prePerf, perfCat, minLevel, useIdx, monitorCat, monSel]);

  /* عدّادات فلاتر الشاشة — ما ستراه لو ضغطت، مع بقيّة فلاتر الشاشة المفعّلة لا مع نفس المجموعة */
  const monCounts = useMemo(
    () => Object.fromEntries(MON_FILTERS.map((f) => [f.key, Object.fromEntries(
      [['', ''] as [string, string], ...f.options].map(([v]) => [v, prePerf.filter((c) => monMatch(c._specs, { ...monSel, [f.key]: v || undefined }, v ? undefined : f.key)).length]),
    )])) as Record<string, Record<string, number>>,
    [prePerf, monSel],
  );

  /* عدّادات أزرار الأداء — كعدّاد التخفيضات: ما ستراه لو ضغطت، ضمن الفلاتر الحالية */
  const perfCounts = useMemo(
    () => PERF_STEPS.map(([min]) => (min === 0 ? prePerf.length : prePerf.filter((c) => (c._ratings[useIdx]?.level ?? 0) >= min).length)),
    [prePerf, useIdx],
  );

  /* العدّاد يعكس ما ستراه لو فعّلت الزر — أي ضمن الفلاتر الحالية،
     لا إجمالي الموقع. رقم لا يطابق النتيجة يُفقد الثقة. */
  const dealsCount = useMemo(() => baseFiltered.filter(c => c._deal.pct > 0).length, [baseFiltered]);

  const filtered = useMemo(() => {
    const list = (onlyDeals || dealsLocked) ? baseFiltered.filter(c => c._deal.pct > 0) : [...baseFiltered];
    if (sortBy === 'price-asc') list.sort((a, b) => a.price - b.price);
    else if (sortBy === 'price-desc') list.sort((a, b) => b.price - a.price);
    /* الأكثر انخفاضاً أولاً، وعند تساوي النسبة فالأكبر توفيراً بالريال */
    else if (sortBy === 'discount') {
      list.sort((a, b) =>
        (b._deal.pct - a._deal.pct) ||
        ((b._deal.listPrice ?? b.price) - b.price) - ((a._deal.listPrice ?? a.price) - a.price),
      );
    }
    /* «الأقوى أولاً»: المستوى ثمّ الرقم المقيس داخله، وغير المقيس آخراً — كما في الباني */
    else if (sortBy === 'power') {
      const key = (c: any) => { const r = c._ratings[useIdx]; return r?.level != null ? r.level * 1000 + (r.value ?? 0) : -1; };
      list.sort((a, b) => key(b) - key(a));
    }
    /* ============ النافد إلى الذيل ============
     *
     * ⚠️ والترتيب الافتراضي «الأحدث»، والنافد لا يشيخ — فكانت قطعةٌ
     * أُضيفت أمس ونفدت اليوم تجلس في أوّل صفٍّ يراه الزائر. قِيس:
     * ٣٢ قطعةً بلا عرضٍ حيّ من ٣٣١، وأعلاها في «المعالجات» و«الكيسات».
     * ولا تُحذف ولا تُخفى: من يبحث عنها باسمها يجدها، ومن يتصفّح لا
     * يصطدم بها. والفرز يبقى فرزاً — النافد مرتَّبٌ داخل ذيله بنفس
     * القاعدة، فلا يبدو الذيل عشوائياً.
     *
     * ⚠️ و`sort` في جافاسكربت **مستقرّة** منذ ES2019، فمفتاحٌ واحد يكفي
     * ولا حاجة لتقسيمٍ يدويّ يُفسد ترتيب ما قبله. */
    list.sort((a, b) => Number(b._live) - Number(a._live));
    return list;
  }, [baseFiltered, onlyDeals, sortBy, dealsLocked, useIdx]);

  /* ============ عرض تدريجي ============
     كانت الصفحة ترسم كل القطع دفعةً واحدة: مئات البطاقات ومئات طلبات
     الصور في التحميل الأول. البيانات نفسها خفيفة، فنُبقيها كاملة في
     الذاكرة (البحث والفرز وعدّاد الصفقات تعمل على الكل) ونرسم دفعةً
     فقط. اخترنا زراً صريحاً لا تمريراً لانهائياً: الأخير يمنع الوصول
     للفوتر ويُفقد موضعك عند الرجوع. */
  const PAGE_SIZE = 24;
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  // أي تغيير في الفلاتر يعيد العرض للبداية — وإلا بقيت على صفحة 5 لنتيجة من 3
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [search, selectedCat, maxPrice, sortBy, onlyDeals, minLevel, cpuUse, monSel]);

  const visible = filtered.slice(0, visibleCount);
  const remaining = filtered.length - visible.length;

  return (
    <div className="flex flex-col lg:flex-row gap-8">
      
      {/* قسم الفلاتر (الجانبي) */}
      <div className="w-full lg:w-72 shrink-0 h-fit lg:sticky lg:top-20">
        {/* اللوحة نفسها التي تحمل البطاقات: حدٌّ سماويّ علويّ واستدارة ٤
            بكسل. كانت rounded-3xl بلا حدٍّ علويّ — صندوقٌ من صفحة أخرى
            يجاور بطاقاتٍ لغتها غيره. */}
        <div className="bg-white/70 dark:bg-[#0F172A]/70 backdrop-blur-sm p-6 rounded-sm border-x border-b border-t-2 border-slate-200 border-t-cyan-500/70 dark:border-slate-800/80 dark:border-t-cyan-500/70 shadow-sm flex flex-col gap-8">

          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800/60 pb-5">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-sm bg-cyan-50 dark:bg-cyan-900/20 flex items-center justify-center text-cyan-600 dark:text-cyan-400 border border-cyan-100 dark:border-cyan-800/30 shadow-sm">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                </svg>
              </div>
              <h2 className="text-lg font-black text-slate-900 dark:text-white">تصفية القطع</h2>
            </div>
            
            {/* زر المسح يظهر فقط عند وجود فلاتر مفعلة */}
            {isFiltered && (
              <button 
                onClick={handleClearFilters}
                className="text-[15px] font-extrabold text-rose-500 hover:text-rose-600 bg-rose-50 hover:bg-rose-100 dark:text-rose-400 dark:bg-rose-950/30 dark:hover:bg-rose-900/50 px-3 py-1.5 rounded-sm transition-all flex items-center gap-1.5 border border-rose-100 dark:border-rose-900/30 active:scale-95"
                title="مسح جميع الفلاتر والبحث"
              >
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" /></svg>
                إعادة تعيين
              </button>
            )}
          </div>

          <div>
            {/* عربيّ بلا tracking: التباعد يفصل حروفاً يجب أن تتّصل، و
                uppercase لا معنى له عليها. القاعدة في MicroLabel */}
            <label className="block text-[12px] font-bold text-slate-500 dark:text-slate-300 mb-3">البحث</label>
            <div className="relative group">
              <div className="absolute inset-y-0 right-0 flex items-center pr-4 pointer-events-none">
                <svg className="w-4 h-4 text-slate-400 group-focus-within:text-cyan-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
              </div>
              <input 
                type="text" 
                placeholder="اسم القطعة أو الشركة..." 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-slate-50 dark:bg-[#0B1120] border border-slate-200 dark:border-slate-700/60 rounded-sm pr-11 pl-4 py-3.5 text-sm font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-cyan-500/30 hover:border-cyan-300 dark:hover:border-cyan-700 outline-none transition-all placeholder:font-medium placeholder:text-slate-400"
              />
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-bold text-slate-500 dark:text-slate-300 mb-3">الفئة</label>
            <div className="relative group">
              <select 
                value={selectedCat}
                onChange={(e) => handleCatChange(e.target.value)}
                className="w-full appearance-none bg-slate-50 dark:bg-[#0B1120] border border-slate-200 dark:border-slate-700/60 rounded-sm px-4 py-3.5 text-sm font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-cyan-500/30 hover:border-cyan-300 dark:hover:border-cyan-700 outline-none transition-all cursor-pointer"
              >
                <option value="all">جميع الفئات</option>
                {categories.map(cat => (
                  <option key={cat.id} value={cat.id}>{catMeta(cat.name).label}</option>
                ))}
              </select>
              <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
                <svg className="w-4 h-4 text-slate-400 group-focus-within:text-cyan-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" /></svg>
              </div>
            </div>
          </div>

          {monitorCat && MON_FILTERS.map((f) => (
            <div key={f.key}>
              <label className="block mb-2 text-[12px] font-bold text-slate-500 dark:text-slate-300">{f.label}</label>
              <div className="grid grid-cols-2 gap-1.5">
                {([['', 'الكل'], ...f.options] as [string, string][]).map(([v, label]) => {
                  const on = (monSel[f.key] ?? '') === v;
                  return (
                    <button
                      key={v || 'all'}
                      onClick={() => setMonSel((s) => ({ ...s, [f.key]: v || undefined }))}
                      className={`flex items-center justify-between gap-1 px-2.5 py-2 rounded-sm text-[12px] font-bold border transition-all active:scale-95 ${
                        on
                          ? 'bg-cyan-500 text-white dark:text-[#052e37] border-cyan-500 shadow-sm shadow-cyan-500/30'
                          : 'bg-slate-50 dark:bg-slate-800/50 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700/60 hover:border-cyan-400 dark:hover:border-cyan-600'
                      }`}
                    >
                      <span dir={/^\d|^[A-Z]/.test(label) ? 'ltr' : undefined}>{label}</span>
                      <span className="tabular-nums opacity-80">{monCounts[f.key]?.[v] ?? 0}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          {perfCat && (
            <div>
              <div className="flex items-center justify-between mb-3">
                <label className="block text-[12px] font-bold text-slate-500 dark:text-slate-300">الأداء</label>
                <Link href="/how-we-rate" className="text-[11.5px] font-bold text-cyan-700 dark:text-cyan-400 underline">كيف نقيّم؟</Link>
              </div>
              {perfCat === 'CPU' && (
                <div className="grid grid-cols-2 gap-1 mb-2 p-1 bg-slate-100 dark:bg-slate-800/60 rounded-sm">
                  {(['للألعاب', 'للمونتاج'] as const).map((t, i) => (
                    <button
                      key={t}
                      onClick={() => setCpuUse(i as 0 | 1)}
                      className={`py-1.5 rounded-sm text-[12px] font-black transition-all ${
                        cpuUse === i ? 'bg-white dark:bg-[#0B1120] text-slate-900 dark:text-white shadow-sm' : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              )}
              <div className="grid grid-cols-2 gap-1.5">
                {PERF_STEPS.map(([min, label], i) => (
                  <button
                    key={min}
                    onClick={() => setMinLevel(min)}
                    className={`flex items-center justify-between gap-1 px-2.5 py-2 rounded-sm text-[12px] font-bold border transition-all active:scale-95 ${
                      minLevel === min
                        ? 'bg-cyan-500 text-white dark:text-[#052e37] border-cyan-500 shadow-sm shadow-cyan-500/30'
                        : 'bg-slate-50 dark:bg-slate-800/50 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700/60 hover:border-cyan-400 dark:hover:border-cyan-600'
                    }`}
                  >
                    {label}
                    <span className="tabular-nums opacity-80">{perfCounts[i]}</span>
                  </button>
                ))}
              </div>
              <p className="mt-2 text-[11.5px] font-semibold text-slate-400 dark:text-slate-500 leading-relaxed">
                من اختبارات منشورة. اللي ما له قياس ما يطلع في «فأعلى».
              </p>
            </div>
          )}

          <div className="bg-slate-50 dark:bg-[#0B1120] p-4 rounded-sm border border-slate-200 dark:border-slate-700/60">
            <div className="flex justify-between items-center mb-5">
              <label className="block text-[12px] font-bold text-slate-500 dark:text-slate-400">أقصى سعر</label>
              {/* عند السقف لا حدّ فعلاً — و«بلا حدّ» أصدق من رقمٍ يوهم
                  الزائر أن هناك ما هو أغلى منه محجوب */}
              <span className="text-sm font-black text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5 bg-emerald-50 dark:bg-emerald-900/20 px-2.5 py-1 rounded-sm border border-emerald-100 dark:border-emerald-800/30 shadow-sm">
                {maxPrice >= priceCeiling ? (
                  'بلا حدّ'
                ) : (
                  <>
                    {formatPrice(maxPrice)} <RiyalIcon size="h-3.5 w-3.5" colorClass="bg-emerald-600 dark:bg-emerald-400" />
                  </>
                )}
              </span>
            </div>
            <input
              type="range"
              min="0"
              max={priceCeiling}
              step="100"
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full appearance-none cursor-pointer accent-cyan-600 dark:accent-cyan-500 hover:accent-cyan-500 transition-all"
            />
            <div className="mt-3 flex justify-between text-[12px] font-bold text-slate-400 tabular-nums">
              <span>0</span>
              <span>{formatPrice(priceCeiling)}</span>
            </div>
          </div>

        </div>
      </div>

      {/* قسم عرض البطاقات */}
      <div className="flex-1">

        {/* ===== شريط الأدوات: الفرز + الصفقات + العدد ===== */}
        <div className="relative mb-6 flex flex-wrap items-center gap-3 bg-white/70 dark:bg-[#0F172A]/70 backdrop-blur-sm p-3 rounded-sm border-t-2 border-t-cyan-500/70 border-x border-b border-slate-200 dark:border-slate-800/80 shadow-sm">

          {/* زر الصفقات — يظهر معطّلاً إن لم توجد تخفيضات، لا يُخفى.
              ويُخفى وحده في `/deals`: زرٌّ لا يُطفأ ليس زرّاً. */}
          {!dealsLocked && (
          <button
            onClick={() => dealsCount > 0 && setOnlyDeals(!onlyDeals)}
            disabled={dealsCount === 0}
            title={dealsCount === 0 ? 'لا توجد تخفيضات مرصودة حالياً' : 'اعرض القطع المخفّضة فقط'}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-sm text-sm font-black transition-all active:scale-95 border ${
              dealsCount === 0
                ? 'bg-slate-50 dark:bg-slate-800/40 text-slate-400 dark:text-slate-600 border-slate-200 dark:border-slate-700/50 cursor-not-allowed'
                : onlyDeals
                ? 'bg-rose-700 text-white border-rose-700 shadow-md shadow-rose-500/30'
                : 'bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-900/40 hover:bg-rose-100 dark:hover:bg-rose-900/40'
            }`}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
            </svg>
            عليها تخفيض
            <span className={`min-w-[22px] px-1.5 py-0.5 rounded-sm text-[12px] font-black font-mono tabular-nums ${
              dealsCount === 0
                ? 'bg-slate-200 dark:bg-slate-700 text-slate-500'
                : onlyDeals
                ? 'bg-white/25 text-white'
                : 'bg-rose-500 text-white'
            }`}>
              {dealsCount}
            </span>
          </button>
          )}

          {!dealsLocked && <div className="w-px h-8 bg-slate-200 dark:bg-slate-700/60"></div>}

          {/* الفرز */}
          {/* flex-wrap: مع «الأقوى أولاً» صارت خمسة أزرار، فخرج آخرها عن شاشة الجوال (٣٧٥) بـ١١ بكسل */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[12px] font-bold text-slate-500 dark:text-slate-300 ml-1">الترتيب</span>
            {([
              /* «الأكثر انخفاضاً» يُعرض حين يكون له معنى: في `/deals`
                 دائماً، وفي «تصفّح القطع» حين يُفعَّل فلتر التخفيضات. */
              ...(dealsLocked || onlyDeals
                ? [{ key: 'discount', label: 'الأكثر انخفاضاً', icon: 'M13 17h8m0 0V9m0 8l-8-8-4 4-6-6' }] as const
                : []),
              { key: 'newest', label: 'الأحدث', icon: null },
              { key: 'price-asc', label: 'الأرخص', icon: 'M3 4h13M3 8h9m-9 4h6m4 0l4-4m0 0l4 4m-4-4v12' },
              { key: 'price-desc', label: 'الأغلى', icon: 'M3 4h13M3 8h9m-9 4h9m5-4v12m0 0l-4-4m4 4l4-4' },
              ...(perfCat ? [{ key: 'power', label: 'الأقوى أولاً', icon: 'M13 10V3L4 14h7v7l9-11h-7z' }] as const : []),
            ] as const).map(o => (
              <button
                key={o.key}
                onClick={() => setSortBy(o.key)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-sm text-[12px] font-bold transition-all active:scale-95 border ${
                  sortBy === o.key
                    ? 'bg-cyan-500 text-white dark:text-[#052e37] border-cyan-500 shadow-sm shadow-cyan-500/30'
                    : 'bg-slate-50 dark:bg-slate-800/50 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700/60 hover:border-cyan-400 dark:hover:border-cyan-600'
                }`}
              >
                {o.icon && (
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d={o.icon} />
                  </svg>
                )}
                {o.label}
              </button>
            ))}
          </div>

          {/* عدد النتائج — المعروض من الإجمالي كي يعرف أن هناك المزيد */}
          {/* tabular-nums بلا font-mono: الأرقام تصطفّ (وهو المطلوب) والعربية
              تبقى على خطّ الصفحة بدل السقوط إلى بديلٍ لا يحمل محارفها */}
          <span className="mr-auto text-[12px] font-bold text-slate-500 dark:text-slate-300 tabular-nums px-2">
            {/* بلا فلتر = حجم الكتالوج فيُقرَّب لأسفل (lib/price: catalogFloor)؛ ومع أيّ فلترٍ أو بحث يبقى دقيقاً */}
            {filtered.length === components.length && filtered.length >= CATALOG_STEP
              ? (remaining > 0 ? `${visible.length} من أكثر من ${partsCount(catalogFloor(filtered.length))}` : `أكثر من ${partsCount(catalogFloor(filtered.length))}`)
              : (remaining > 0 ? `${visible.length} من ${partsCount(filtered.length)}` : partsCount(filtered.length))}
          </span>
        </div>

        {monitorCat && !dealsLocked && (
          <MonitorFitSection
            gpus={fitData.gpus}
            monitors={fitData.monitors}
            onShowAll={(res) => { setMonSel({ res: res === '4K' ? '2160' : res.replace('p', '') }); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
          />
        )}

        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 bg-white/70 dark:bg-[#0F172A]/70 backdrop-blur-sm rounded-sm border-x border-b border-t-2 border-slate-200 border-t-cyan-500/70 dark:border-slate-800/80 dark:border-t-cyan-500/70 shadow-sm text-center">
            <div className="w-20 h-20 bg-slate-50 dark:bg-slate-800/50 rounded-full flex items-center justify-center mb-4 border border-slate-100 dark:border-slate-700">
              <svg className="w-10 h-10 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">لا توجد نتائج</h3>
            <p className="text-slate-500 dark:text-slate-400 max-w-sm text-sm leading-relaxed">
              لم نتمكن من العثور على أي قطع تطابق الفلاتر المحددة. جرب تغيير كلمات البحث أو تخفيف الفلاتر.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {visible.map((comp) => {
              const available = isAvailable(comp);
              // أهم 3 مواصفات — المنطق مشترك مع شريط التخفيضات في lib/spec-badges
              const specBadges = getSpecBadges(comp, 3);

              return (
              <div key={comp.id} className={`group relative bg-gradient-to-b from-white/80 to-white/60 dark:from-[#0F172A]/70 dark:to-[#0B1120]/50 backdrop-blur-sm border-t-2 shadow-sm hover:shadow-xl hover:shadow-cyan-500/15 hover:-translate-y-1 transition-all duration-300 flex flex-col overflow-hidden rounded-sm ${available ? 'border-t-cyan-500 border-x border-b border-slate-200 dark:border-slate-800' : 'border-t-amber-500 border-x border-b border-amber-300 dark:border-amber-600/50'}`}>

                {/* زاوية هندسية علوية */}
                <div className={`absolute top-0 right-0 w-0 h-0 border-t-[14px] border-l-[14px] border-l-transparent z-20 ${available ? 'border-t-cyan-500/60' : 'border-t-amber-500/60'}`}></div>

                {/* رأس البطاقة: الفئة. ⚠️ حُذف «#0002» (آخر أربعة من المعرّف): بدا للمراجع
                    مخرجاتِ تصحيحٍ لا معلومةً للزائر (مراجعة أدسنس 2026-10-15) */}
                <div className="flex justify-start items-center px-4 pt-3 pb-2">
                  {/* بالعربية — كانت «GPU» بخطٍّ لاتينيّ متباعد (تجربة المستخدمين 2026-10-17) */}
                  <span className="text-[12px] font-black text-cyan-700 dark:text-cyan-400 border border-cyan-500/40 px-2 py-0.5 rounded-sm">
                    {comp.category?.name ? catMeta(comp.category.name).label : ''}
                  </span>
                </div>

                {/* الصورة (تبقى كما هي — الأهم للزبون) */}
                <div className="relative w-full h-52 bg-white mx-4 mb-1 rounded-sm flex items-center justify-center" style={{width:'calc(100% - 2rem)'}}>
                  {/* loading="lazy" — كانت كل الصور تُطلب فوراً عند التحميل */}
                  <img
                    src={productImage(comp.imageUrl, IMAGE_FALLBACK)}
                    alt={comp.name}
                    loading="lazy"
                    decoding="async"
                    className="max-w-full max-h-full object-contain p-4 mix-blend-multiply filter drop-shadow-sm group-hover:scale-110 transition-transform duration-500"
                  />
                  {/* شارة الخصم — أعلى يمين الصورة */}
                  {comp._deal.pct > 0 && (
                    <span className="absolute top-2 right-2 bg-rose-700 text-white text-[12px] font-black px-2 py-1 rounded-sm shadow-md shadow-rose-500/40 font-mono tabular-nums z-10">
                      ‎-{comp._deal.pct}%
                    </span>
                  )}
                  {/* بلا font-mono: الخطّ الأحادي لا يحمل محارف عربية
                      فيسقط «غير متوفر» إلى خطٍّ بديل غير خطّ الصفحة */}
                  {!available && (
                    <span className="absolute top-2 left-2 bg-amber-500/90 backdrop-blur-sm text-white text-[10.5px] font-black px-2 py-1 rounded-sm shadow-sm flex items-center gap-1">
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                      غير متوفر
                    </span>
                  )}
                </div>

                {/* قسم التفاصيل */}
                <div className="p-4 flex flex-col flex-1">
                  <p className={`text-[12px] font-black uppercase tracking-widest mb-1.5 font-mono ${brandColor(comp.brand)}`}>
                    {comp.brand}
                  </p>
                  <h3 className="text-base font-black text-slate-900 dark:text-white leading-snug line-clamp-2 h-11 mb-3" title={comp.name}>
                    {comp.name}
                  </h3>

                  {/* تقييم الأداء — للمعالج والكرت، بالشكل نفسه الذي في الباني والمقارنة */}
                  {comp._ratings.length > 0 && (
                    <div className="flex flex-col gap-1 mb-3">
                      {comp._ratings.map((r: any) => <RatingMeter key={r.label} r={r} />)}
                    </div>
                  )}

                  {/* شارات المواصفات السريعة */}
                  {specBadges.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-4">
                      {specBadges.map((b, i) => (
                        <span key={i} className="font-mono text-[12px] font-bold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800/60 px-2 py-1 rounded-sm border border-slate-200 dark:border-slate-700/50">
                          {b}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* السعر + الزر: خط فاصل حاد */}
                  <div className="flex items-end justify-between mt-2 pt-4 border-t border-slate-100 dark:border-cyan-500/10">
                    <div>
                      <p className="text-[12px] text-slate-400 font-bold mb-1">السعر</p>
                      {available ? (
                        <>
                          <span className="font-black text-xl text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                            {formatPrice(comp.price)} <RiyalIcon size="h-5 w-5" colorClass="bg-emerald-600 dark:bg-emerald-400" />
                          </span>
                          {/* السعر قبل الخصم — مشطوباً */}
                          {comp._deal.pct > 0 && comp._deal.listPrice && (
                            <span className="block text-[12px] font-bold text-slate-500 dark:text-slate-300 line-through mt-0.5 font-mono" dir="ltr">
                              {formatPrice(comp._deal.listPrice)}
                            </span>
                          )}
                        </>
                      ) : comp.price > 0 ? (
                        <span className="font-black text-xl text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
                          {formatPrice(comp.price)} <RiyalIcon size="h-5 w-5" colorClass="bg-amber-600 dark:bg-amber-400" />
                          <span className="text-[12px] font-black text-amber-600 dark:text-amber-400 mr-1">(غير متوفر حالياً)</span>
                        </span>
                      ) : (
                        /* ⚠️ سعرُ صفرٍ ليس سعراً. كان يُعرض «0 ﷼» حرفياً — وهو
                           رقمٌ يقرأه المشتري ثمناً. القطعة تصل هذه الحال حين
                           يُحذف عرضٌ كان يشير إلى منتجٍ آخر، فيبقى السعر بلا
                           مصدر: فيُقال إنه غير معروف بدل أن يُختلق. */
                        <span className="font-black text-sm text-slate-500 dark:text-slate-300">
                          غير متوفر — لا سعر مسجّل
                        </span>
                      )}
                    </div>
                    
                    {/* زر التفاصيل الجديد (Premium) */}
                    <Link 
                      href={`/components/${comp.id}`} 
                      className="group/btn flex items-center gap-1.5 px-4 py-2 bg-cyan-500 hover:bg-cyan-400 text-white dark:text-[#052e37] font-bold text-sm rounded-sm transition-all shadow-sm shadow-cyan-500/20 hover:shadow-md hover:shadow-cyan-500/40 active:scale-95"
                    >
                      التفاصيل
                      <svg className="w-4 h-4 transition-transform group-hover/btn:-translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
                    </Link>
                    <Link 
                      href={`/compare?ids=${comp.id}`}
                      className="flex items-center justify-center w-9 h-9 bg-slate-100 dark:bg-slate-800 hover:bg-cyan-500 dark:hover:bg-cyan-500 text-slate-600 dark:text-slate-400 hover:text-white rounded-sm transition-all active:scale-95"
                      title="قارن هذه القطعة"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                      </svg>
                    </Link>
                  </div>
                </div>

              </div>
              );
            })}
          </div>
        )}

        {/* ===== تحميل المزيد ===== */}
        {remaining > 0 && (
          <div className="mt-8 flex flex-col items-center gap-3">
            <button
              onClick={() => setVisibleCount((n) => n + PAGE_SIZE)}
              className="group flex items-center gap-2.5 px-8 py-3.5 rounded-sm bg-white/70 dark:bg-[#0F172A]/70 backdrop-blur-sm border border-slate-200 dark:border-slate-700/60 text-sm font-black text-slate-700 dark:text-slate-200 hover:border-cyan-500 hover:text-cyan-600 dark:hover:text-cyan-400 hover:shadow-lg hover:shadow-cyan-500/10 transition-all active:scale-95"
            >
              <svg className="w-4 h-4 text-cyan-500 group-hover:translate-y-0.5 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
              </svg>
              تحميل المزيد
              <span className="font-mono text-[12px] font-black text-slate-500 dark:text-slate-300 tabular-nums">
                (+{Math.min(PAGE_SIZE, remaining)})
              </span>
            </button>

            {/* شريط تقدّم بصري: كم رأيت من الإجمالي */}
            <div className="w-40 h-1 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-cyan-400 to-blue-500 transition-all duration-500"
                style={{ width: `${(visible.length / filtered.length) * 100}%` }}
              ></div>
            </div>
            <span className="text-[12px] font-bold text-slate-500 dark:text-slate-300 tabular-nums">
              بقيت {partsCount(remaining)}
            </span>
          </div>
        )}

        {/* ===== اقترح قطعة ناقصة ===== */}
        <SuggestPartCard source="components" className="mt-8" />
      </div>
    </div>
  );
}