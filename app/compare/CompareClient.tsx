'use client';

import { useState, useMemo, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { formatPrice } from '../../lib/price';
import { isAvailable, offerDeal, priceAsOf } from '../../lib/stores';
import { seriesInfo, variantNotes, warrantyText, notesCount, ISSUES_CHECKED, type SeriesInfo } from '../../lib/series';
import { SeriesNotes } from '../../components/SeriesInfo';
import { catMeta, isBuildCategory } from '../../lib/category-meta';
import { bundledCooler, checkBuild } from '../../lib/build-check';
import { timeAgoAr, isPriceStale } from '../../lib/time-ago';
import { pctAboveMin, daysAr, type PriceStats } from '../../lib/price-stats-core';
import { biosNoteFor, type PlatformCost } from '../../lib/platform-cost';
import type { AffiliateIds } from '../../lib/affiliate';
import UseInBuildModal from './UseInBuildModal';
import CompareActions from './CompareActions';
import BuyCell from './BuyCell';
import RigFitRow, { useRigFits } from './RigFitRow';
import MonitorFitRow from './MonitorFitRow';
import { buildVerdict, type VerdictInput } from '../../lib/compare-verdict';
import { gpuPerf, feelLine, GPU_PERF_SOURCE } from '../../lib/gpu-perf';
import { NoUpscaleBadge } from '../../components/FpsNote';
import { cpuPerf, CPU_PERF_SOURCE } from '../../lib/cpu-perf';
import { partRatings } from '../../lib/perf-rating';
import RatingMeter from '../../components/RatingMeter';
import { gpuUpscaler, UPSCALING_SOURCES } from '../../lib/gpu-upscaling';
import ComparePriceHistory, { SERIES_COLORS, type HistorySeries } from './ComparePriceHistory';
import SuggestPartCard from '../../components/SuggestPartCard';
import { productImage, IMAGE_FALLBACK } from '../../lib/image';
import { specLabelLoose, specValueLines, categoryLabelOrder } from '../../lib/spec-labels';
import { isFeatureKey, isSpecNotesKey } from '../../lib/spec-schema';
import { capacityGb } from '../../lib/capacity';
import AffiliateDisclosure from '../../components/AffiliateDisclosure';

type Comp = any;

/* ============ أدوات ============ */

const RiyalIcon = ({ size = 'h-4 w-4', colorClass = 'bg-emerald-600 dark:bg-emerald-400' }: { size?: string; colorClass?: string }) => (
  <div
    className={`${size} ${colorClass} inline-block shrink-0`}
    style={{
      maskImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1124.14 1256.39'%3E%3Cpath d='M699.62,1113.02h0c-20.06,44.48-33.32,92.75-38.4,143.37l424.51-90.24c20.06-44.47,33.31-92.75,38.4-143.37l-424.51,90.24Z'/%3E%3Cpath d='M1085.73,895.8c20.06-44.47,33.32-92.75,38.4-143.37l-330.68,70.33v-135.2l292.28-62.16c20.06-44.47,33.32-92.75,38.4-143.37l-330.68,70.27V66.13c-50.67,28.45-95.67,66.32-132.25,110.99v403.35l-132.25,28.11V0c-50.67,28.44-95.67,66.32-132.25,110.99v525.69l-295.91,62.86c-20.06,44.47-33.33,92.75-38.42,143.37l334.33-71.05v170.26l-358.3,76.14c-20.06,44.47-33.32,92.75-38.4,143.37l375.04-79.7c30.53-6.35,56.77-25.24,73.27-51.67l68.35-104.32c7.27-11.68,11.11-25.15,11.11-38.89v-160.18l132.25-28.11v285.99c50.67-28.45,95.67-66.32,132.25-110.99v-203.42l292.28-62.16Z'/%3E%3C/svg%3E\")",
      maskSize: 'contain',
      maskRepeat: 'no-repeat',
      maskPosition: 'center',
    }}
  />
);


// ألوان العلامات التجارية
const brandColor = (brand: string) => {
  const b = (brand || '').toLowerCase();
  if (b.includes('nvidia')) return 'text-lime-700 dark:text-lime-400';
  if (b.includes('amd')) return 'text-red-600 dark:text-red-400';
  if (b.includes('intel')) return 'text-blue-600 dark:text-blue-400';
  return 'text-slate-600 dark:text-slate-400';
};

/* ============ التسميات: مصدرٌ واحد ============
 *
 * ⚠️ كانت هنا **نسخةٌ ثانية** من خريطة التسميات (~٨٠ مدخلاً) مستقلّة عن
 * `lib/spec-labels.ts`. وقد افترقتا فعلاً: ١٧ مفتاحاً كان يحمل اسمين
 * مختلفين حسب الصفحة التي فتحها الزائر — «المسارات/الخيوط» و«زمن
 * الاستجابة/زمن الوصول» و«حجرتان/غرفتان منفصلتان».
 *
 * وانكشف الأمر حين أُضيف `maxCoolerHeight` إلى الخريطة الأولى فظهر هنا
 * **بالإنجليزية خاماً**: كل مفتاح جديد كان يحتاج تذكّر مكانين.
 *
 * وهو درس السحب نفسه: منطقٌ مشترك في نسختين يحتاج كل إصلاحٍ مرّتين.
 *
 * فالخريطة صارت واحدة، وهذه الصفحة تستوردها. ويحرس التطابق
 * `scripts/label-drift.ts`.
 */
const specLabel = specLabelLoose;

/* تسميةٌ تختلف حسب الفئة في هذا الجدول وحده:
   • المزوّد: «الحجم» قيمته «ATX 3.1» — مقاسٌ ومعيارٌ معاً، لا حجم
   • المبرّد: «المقاس» = ارتفاع الهوائيّ أو طول رادييتر المائيّ — والخلية تقول أيّهما */
const ROW_LABEL_BY_CAT: Record<string, Record<string, string>> = {
  PSU: { 'الحجم': 'المقاس والمعيار' },
  Cooler: { 'المقاس': 'الارتفاع / الرادييتر' },
};
const ARABIC = /[\u0600-\u06FF]/;

/* ترتيب الصفوف — بالتسميات كما تكتبها `lib/spec-labels.ts` حرفياً.
   ⚠️ أي تغيير لتسميةٍ هناك يجب أن يقابله تغييرٌ هنا، وإلّا سقط الصفّ إلى
   آخر الجدول بصمت. `label-drift` يكشف الافتراق. */
const ROW_ORDER = [
  'المقبس', 'المعمارية', 'الأنوية', 'أنوية الأداء', 'أنوية الكفاءة', 'المسارات',
  'التردد الأساسي', 'التردد الأقصى', 'ذاكرة L3', 'رسوميات مدمجة',
  'ذاكرة الكرت', 'نوع الذاكرة', 'ناقل الذاكرة', 'أنوية CUDA', 'موصّلات الطاقة', 'تبريد مائي مرفق',
  'الشيبست', 'نوع الرام', 'أقصى رام', 'سرعة الرام', 'فتحات M.2', 'إصدار PCIe', 'الواي فاي', 'الشبكة السلكية',
  'النوع', 'السعة', 'السرعة', 'الطقم', 'زمن الاستجابة', 'البروفايل',
  'الواجهة', 'سرعة القراءة', 'سرعة الكتابة', 'ذاكرة DRAM', 'التحمّل (TBW)',
  'القدرة', 'شهادة الكفاءة', 'تصنيف الجودة (SPL)', 'الكابلات',
  'الحجم', 'أقصى طول كرت', 'أقصى ارتفاع مبرّد', 'دعم الرادييتر', 'مقاس المزوّد المقبول',
  'المراوح المرفقة', 'الواجهة الأمامية', 'اللوح الجانبي', 'حجرتان',
  'تركيب عمودي للكرت', 'كابل رايزر', 'تنظيم الكابلات', 'شاشة',
  'المنافذ', 'الطول', 'الرام المدعوم', 'اللون', 'إضاءة RGB',
];



const HIGHER_IS_BETTER = [
  'الأنوية', 'أنوية الأداء', 'أنوية الكفاءة', 'المسارات',
  'التردد الأساسي', 'التردد الأقصى', 'ذاكرة L3',
  'ذاكرة الكرت', 'ناقل الذاكرة', 'سرعة الرام',
  'السعة', 'السرعة', 'أقصى رام', 'فتحات M.2',
  'سرعة القراءة', 'سرعة الكتابة', 'التحمّل (TBW)',
  'أقصى طول كرت',
];
/* ⚠️ «القدرة» (واط المزوّد) أُخرجت: كانت تتوّج 1500 واط وتكتب تحت 550 «أقل بـ ٦٣٪»
   — والقدرة تُختار على قدر الجهاز، والزائد عنها لا يحسّن شيئاً. شرطٌ لا جودة. */
/* زمن الوصول: الأقل أفضل.
 *
 * وثلاثة أُخرجت عمداً — كلّها **مقاييس توافق لا جودة**، فالنجمة عليها
 * تُضلّل: «الطول» (يدخل الكيس أو لا)، و«أقصى ارتفاع مبرّد»، و«دعم
 * الرادييتر». والأخير يكسر المقارنة أصلاً: قيمته قد تكون «2x 360mm»
 * فيقرأ منها الرقم ٢.
 *
 * و«المراوح» أُخرجت لسببٍ آخر: قيمتها نصٌّ مركّب مثل «2x 160mm + 1x 140mm»،
 * وعدُّ المراوح ليس مقياس تبريد — مروحتا ١٦٠ مم في LANCOOL 216 تدفعان
 * هواءً أكثر من أربع مراوح ١٢٠. فالنجمة كانت تُتوَّج للأكثر عدداً لا
 * للأفضل تبريداً.
 */
const LOWER_IS_BETTER = ['زمن الاستجابة'];

/* ============ رقمٌ قابل للمقارنة ============
 *
 * ⚠️ كان يأخذ **أوّل رقم في النص** — فتقرأ «2TB» اثنين و«512GB» خمسمئة
 * واثني عشر. والنتيجة على الشاشة أن قرص ٥١٢ جيجابايت يفوز بالسعة على
 * قرص ٤ تيرابايت، ويُكتب تحت الأخير «أقل بـ ٩٩٪» وهو **ثمانية أضعافه**.
 * أي أن الصفحة التي وظيفتها قول أيّهما أفضل كانت تقلبه.
 *
 * فتُوحَّد الوحدة قبل المقارنة: السعات إلى جيجابايت والترددات إلى
 * ميجاهرتز. والصفوف التي تشترك كلّها في وحدة واحدة (م.ب/ث مثلاً) لا
 * تتأثّر — القسمة على ثابتٍ لا تغيّر الترتيب ولا النسب.
 */
const parseNum = (v: any): number | null => {
  if (v == null) return null;
  const s = String(v);

  const unit = (re: RegExp, factor: number): number | null => {
    const m = s.match(re);
    return m ? parseFloat(m[1]) * factor : null;
  };

  /* السعة → جيجابايت. المنطق في `lib/capacity.ts` وحده: كانت هنا نسخةٌ
     ثالثة، وثلاثُ نسخٍ تعني ثلاثةَ أماكن يجب أن تُصلَح معاً — وقد سقطت
     رابعةٌ منها فعلاً في `analyzeBuild` فقرأت «8TB» ثمانيةً. */
  if (/\d\s*(TB|GB|MB)(?!\/)/i.test(s)) {
    const gb = capacityGb(s);
    if (gb > 0) return gb;
  }

  // التردد → ميجاهرتز
  const ghz = unit(/([\d.]+)\s*GHz/i, 1000);
  if (ghz != null) return ghz;

  const m = s.match(/[\d.]+/);
  return m ? parseFloat(m[0]) : null;
};

/* الشاشات: الهرتز والسطوع أعلى أفضل (أمّا الدقّة والمقاس فاختيارٌ لا أفضليّة) */
const MONITOR_HIGHER = ['معدّل التحديث', 'السطوع'];
const compareDirection = (label: string, category?: string): 'higher' | 'lower' | null => {
  if (category === 'Monitor' && MONITOR_HIGHER.includes(label)) return 'higher';
  if (LOWER_IS_BETTER.includes(label)) return 'lower';
  if (HIGHER_IS_BETTER.includes(label)) return 'higher';
  return null;
};

/* شهادة كفاءة المزوّد: ترتيب معروف (كلما أعلى كان أفضل).
   نحوّل النص إلى رقم حتى يعمل معه منطق الفائز نفسه. */
const RATING_RANK: Record<string, number> = {
  'titanium': 6,
  'platinum': 5,
  'gold': 4,
  'silver': 3,
  'bronze': 2,
  'white': 1,
  'standard': 1,
};
/* تصنيف SPL: A+ أعلى، F أدنى — رقمٌ ليعمل معه منطق الفائز نفسه */
const splRank = (v: any): number | null => {
  const m = String(v ?? '').trim().match(/^([A-F])([+-]?)/);
  return m ? (70 - m[1].charCodeAt(0)) * 3 + (m[2] === '+' ? 1 : m[2] === '-' ? -1 : 0) : null;
};
const ratingRank = (v: any): number | null => {
  if (v == null) return null;
  const s = String(v).toLowerCase();
  for (const key of Object.keys(RATING_RANK)) {
    if (s.includes(key)) return RATING_RANK[key];
  }
  return null;
};

/* موصّلات الطاقة: لا "أفضل" مطلق، لكن 16-pin هو المعيار الأحدث
   (PCIe 5.0). نضع شارة "الأحدث" تعريفياً لا حكماً على الجودة. */
const isModernConnector = (v: any): boolean => {
  if (v == null) return false;
  return /16[\s-]?pin/i.test(String(v));
};

/* ============ المكوّن ============ */

export default function CompareClient({
  selected,
  available,
  categories,
  starterComponents,
  activeCategoryId,
  droppedNames = [],
  history = [],
  priceStats = [],
  platform = [],
  gpus = [],
}: {
  selected: Comp[];
  available: Comp[];
  categories: any[];
  starterComponents: Comp[];
  activeCategoryId: string | null;
  droppedNames?: string[];
  history?: HistorySeries[];
  /** موضع سعر كلّ عمودٍ من تاريخه — lib/price-stats-core، بترتيب الأعمدة */
  priceStats?: (PriceStats | null)[];
  /** للمعالجات: المعالج + أرخص لوحةٍ متوفّرة تقبله — lib/platform-cost */
  platform?: (PlatformCost | null)[];
  /** للشاشات: الكروت لصفّ «تناسب كرتك؟» (MonitorFitRow) */
  gpus?: { id: string; brand: string; name: string; specs?: unknown }[];
}) {
  const router = useRouter();
  const [pickerOpen, setPickerOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [pickerCategory, setPickerCategory] = useState<string>(activeCategoryId ?? '');
  // القطعة المراد إدراجها في تجميعة محفوظة (null = النافذة مغلقة)
  const [buildTarget, setBuildTarget] = useState<Comp | null>(null);
  // مرجع منطقة التصدير
  const exportRef = useRef<HTMLDivElement | null>(null);

  // عمود مسحوب حالياً (index) — للسحب على سطح المكتب
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [overIdx, setOverIdx] = useState<number | null>(null);

  const ids = selected.map((c) => c.id);

  /* خصم كل عمود — نفس دالة صفحتَي التصفّح والمنتج، فلا يتباعد الحساب */
  const deals = useMemo(() => selected.map((c) => offerDeal(c)), [selected]);

  /* ============ حال كل عمود: التوفّر وعمر السعر والسلسلة ============
   *
   * ⚠️ القطعة النافدة **تبقى** في الحساب والترشيح — بقرار نوّاف: من يقارن
   * قطعةً نافدة يريد مقارنتها هي (ينتظر عودتها، أو يقيس عليها بديلاً).
   * فلا تُستبعد، بل يُنبَّه عليها في كل موضعٍ يُرشّحها: الشارة والسعر
   * والتوصية والخلاصة. وكان قبل هذا يتوّجها «أفضل قيمة» بلا كلمة.
   *
   * والسلسلة والضمان والملاحظات من lib/series نفسها التي تعرضها صفحة
   * القطعة ونافذة الباني — مصدرٌ واحد. */
  const cols = useMemo(() => selected.map((c) => {
    const cat = c.category?.name ?? '';
    const s: SeriesInfo | null = cat ? seriesInfo(c, cat) : null;
    const offers = (c.offers ?? []).map((o: any) => ({ variant: o.variant, store: { name: o.store.name } }));
    const generic = !s || s.notesOnly;
    const asOf = priceAsOf(c);
    return {
      category: cat,
      offers,
      avail: isAvailable(c),
      hasPrice: c.price > 0,
      series: s,
      issues: s?.issues.length ?? 0,
      variantNotes: generic && cat ? variantNotes(c.name, offers, cat).length : 0,
      age: timeAgoAr(asOf),
      stale: c.price > 0 && isPriceStale(asOf),
      /* أداء الشريحة في الألعاب — للكروت وحدها (lib/gpu-perf) */
      perf: cat === 'GPU' ? gpuPerf(c.name, parseNum((typeof c.specs === 'string' ? JSON.parse(c.specs) : c.specs || {}).vram)) : null,
      /* الرفع بالذكاء الاصطناعي — للكروت وحدها (lib/gpu-upscaling) */
      upscaler: cat === 'GPU' ? gpuUpscaler(c.name) : null,
      /* نِسَب الألعاب والتعدّد — للمعالجات وحدها (lib/cpu-perf) */
      cpu: cat === 'CPU' ? cpuPerf(c.name) : null,
    };
  }), [selected]);


  /* ---- تحديث الرابط ---- */
  const updateUrl = (newIds: string[]) => {
    if (newIds.length === 0) router.push('/compare');
    else router.push(`/compare?ids=${newIds.join(',')}`);
  };

  const addComponent = (id: string) => {
    if (ids.length >= 3) return;
    updateUrl([...ids, id]);
    setPickerOpen(false);
    search && setSearch('');
  };

  const removeComponent = (id: string) => updateUrl(ids.filter((x) => x !== id));

  /* ---- إعادة ترتيب الأعمدة ---- */
  // الترتيب مصدره الوحيد هو الرابط (?ids=). تحريك عمود = تحريك معرّفه.
  const moveColumn = (from: number, to: number) => {
    if (from === to || to < 0 || to >= ids.length) return;
    const next = [...ids];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    updateUrl(next);
  };

  const onDragStart = (i: number) => setDragIdx(i);
  const onDragEnd = () => {
    setDragIdx(null);
    setOverIdx(null);
  };
  const onDrop = (i: number) => {
    if (dragIdx !== null) moveColumn(dragIdx, i);
    onDragEnd();
  };

  /* ---- صفوف المقارنة ---- */
  const specRows = useMemo(() => {
    if (selected.length === 0) return [];
    const labels = new Set<string>();
    selected.forEach((c) => {
      const sp = typeof c.specs === 'string' ? JSON.parse(c.specs) : c.specs || {};
      /* ⚠️ المزايا تُستبعد من الصفوف: هي مصفوفة جُمَل تخصّ قطعةً بعينها،
         ولا يُنتظر لها نظيرٌ في القطع الأخرى — فصفّها يمتلئ بالشرطات،
         وهو بالضبط ما أُخرجت من أجله. مكانها صفحة القطعة وحدها. */
      Object.keys(sp).filter((k) => !isFeatureKey(k) && !isSpecNotesKey(k)).forEach((k) => labels.add(specLabel(k)));
    });
    /* المعالج: TDP الرسميّ سطرٌ صغير في صفّ «الاستهلاك» — كانا صفّين برقمين
       مختلفين (9800X3D: 120 و162) بلا ما يشرح الفرق */
    if (selected[0]?.category?.name === 'CPU') labels.delete(specLabel('tdpW'));
    /* الشاشات خارج ROW_ORDER (أُضيفت 2026-11)، فكانت صفوفها تُرتَّب أبجدياً: «زمن الاستجابة» أوّلاً
       والدقّة والهرتز في الوسط. لها ترتيب صفحة القطعة نفسه (lib/spec-labels: ORDER) */
    const order = selected[0]?.category?.name === 'Monitor' ? categoryLabelOrder('Monitor') : ROW_ORDER;
    return Array.from(labels).sort((a, b) => {
      const ia = order.indexOf(a);
      const ib = order.indexOf(b);
      if (ia === -1 && ib === -1) return a.localeCompare(b, 'ar');
      if (ia === -1) return 1;
      if (ib === -1) return -1;
      return ia - ib;
    });
  }, [selected]);

  const rowData = (label: string) => {
    const keys = selected.map((c) => {
      const sp = typeof c.specs === 'string' ? JSON.parse(c.specs) : c.specs || {};
      return Object.keys(sp).filter((k) => !isFeatureKey(k) && !isSpecNotesKey(k)).find((k) => specLabel(k) === label) ?? null;
    });
    const values = selected.map((c, i) => {
      const sp = typeof c.specs === 'string' ? JSON.parse(c.specs) : c.specs || {};
      return keys[i] ? sp[keys[i]!] : null;
    });
    let winnerIdx: number[] = [];
    /* فارق النسبة المئوية عن الأفضل في الصف — يُعرض تحت القيمة.
       "أعلى بـ 23%" أوضح بكثير من نجمة تقول "هذا الأفضل" بلا مقدار. */
    let deltas: (string | null)[] = values.map(() => null);

    if (selected.length > 1) {
      // شهادة الكفاءة تُقارَن بالترتيب المعروف لا بالأرقام
      if (label === 'شهادة الكفاءة' || label === 'تصنيف الجودة (SPL)') {
        const ranks = values.map(label === 'شهادة الكفاءة' ? ratingRank : splRank);
        const valid = ranks.filter((n): n is number => n != null);
        if (valid.length > 1) {
          const best = Math.max(...valid);
          winnerIdx = ranks.map((n, i) => (n === best ? i : -1)).filter((i) => i >= 0);
          if (winnerIdx.length === valid.length) winnerIdx = [];
        }
      } else {
        const cat = selected[0]?.category?.name;
        /* زمن استجابة الشاشات يُعلَن بطريقتين لا تُقارنان (GtG وMPRT: «1ms MPRT» ليست أبطأ من «0.5ms GtG»
           ولا أسرع) — فكانت النسبة «أعلى بـ 3233%» والنجمة لرقم MPRT الأصغر. فلا نجمة ولا نسبة إلّا إن
           أعلنت الشاشات كلّها بالطريقة نفسها (responseType) — 2026-11-18 */
        const rtypes = selected.map((c) => (typeof c.specs === 'string' ? JSON.parse(c.specs) : c.specs || {}).responseType);
        const sameMethod = !!rtypes[0] && rtypes.every((t) => t === rtypes[0]);
        const dir = cat === 'Monitor' && label === 'زمن الاستجابة' && !sameMethod ? null : compareDirection(label, cat);
        /* ومع الطريقة نفسها: نجمةٌ للأسرع بلا نسبة — 0.03 مقابل 1 «أعلى بـ 3233%» صحيحٌ حساباً ولا يُقرأ */
        const noPct = cat === 'Monitor' && label === 'زمن الاستجابة';
        if (dir) {
          const nums = values.map(parseNum);
          const valid = nums.filter((n): n is number => n != null);
          if (valid.length > 1) {
            const best = dir === 'higher' ? Math.max(...valid) : Math.min(...valid);
            winnerIdx = nums.map((n, i) => (n === best ? i : -1)).filter((i) => i >= 0);
            const allEqual = winnerIdx.length === valid.length;
            if (allEqual) winnerIdx = [];

            /* النسبة تُقاس عن الأفضل. نتجاهلها عند التساوي أو القسمة على صفر. */
            if (!allEqual && best !== 0 && !noPct) {
              deltas = nums.map((n) => {
                if (n == null || n === best) return null;
                const pct = Math.round(Math.abs((n - best) / best) * 100);
                if (pct < 1) return null;   // فارق أقل من ١٪ ضجيج
                // الأفضل "أعلى" ⇒ الباقي أقل منه، والعكس
                return dir === 'higher' ? `أقل بـ ${pct}%` : `أعلى بـ ${pct}%`;
              });
            }
          }
        }
      }
    }
    return { keys, values, winnerIdx, deltas };
  };

  /* ---- فلتر "أظهر الفروقات فقط" (#1) ----
     يُخفي الصفوف المتطابقة في كل الأعمدة. مفيد جداً لقطعتين متقاربتين
     حيث تختفي عشرات الصفوف المكرّرة ويبقى ما يفرّق فعلاً. */
  const [diffOnly, setDiffOnly] = useState(false);

  /* ============ صفوفٌ محسوبة — رقمٌ يسأله المشتري لا تكتبه الشركة ============
   *
   * • الرام: زمن الاستجابة الفعليّ بالنانوثانية = CL × 2000 ÷ السرعة.
   *   «6000 CL30» و«6400 CL32» كلاهما ١٠ ns — الأسرع على الورق ليس أسرع.
   * • الرام والتخزين: الريال لكلّ جيجابايت / تيرابايت.
   *
   * ⚠️ التيرابايت هنا ١٠٢٤ جيجابايت كما في lib/capacity — فـ«2TB» تيرابايتان
   * بالضبط لا ١٫٩٥. والسعر سعرُ العمود نفسه (أرخص متوفّر، أو آخر مسجّل
   * للنافدة — وتنبيهها في صفّ السعر). */
  const derivedRows = useMemo(() => {
    const cat = selected[0]?.category?.name;
    const sp = (c: Comp) => (typeof c.specs === 'string' ? JSON.parse(c.specs) : c.specs || {});
    const gb = (c: Comp) => parseNum(sp(c).capacity);
    const rows: { label: string; note: string; values: (number | null)[]; fmt: (n: number) => string }[] = [];
    if (cat === 'RAM') {
      rows.push({
        label: 'زمن الاستجابة الفعلي', note: 'CL × 2000 ÷ السرعة · الأقل أفضل',
        values: selected.map((c) => {
          // «CL28-36-36-96» → 28: الرقم الأوّل وحده هو CL (الباقي توقيتاتٌ أخرى)
          const cl = parseFloat(String(sp(c).casLatency ?? '').match(/\d+(\.\d+)?/)?.[0] ?? '');
          // «6000» أو «DDR5-6000»: السرعة رقمٌ من أربع خانات فأكثر — لا «5» من DDR5
          const mt = parseFloat(String(sp(c).speed ?? '').match(/\d{4,5}/)?.[0] ?? '');
          return cl > 0 && mt > 0 ? Math.round((cl * 2000 / mt) * 100) / 100 : null;
        }),
        fmt: (n) => `${n} ns`,
      });
      rows.push({
        label: 'ريال لكل جيجابايت', note: 'السعر ÷ السعة · الأقل أفضل',
        values: selected.map((c) => (c.price > 0 && gb(c) ? Math.round((c.price / gb(c)!) * 10) / 10 : null)),
        fmt: (n) => `${n.toLocaleString('en-US')} ﷼`,
      });
    }
    if (cat === 'Storage') {
      rows.push({
        label: 'ريال لكل تيرابايت', note: 'السعر ÷ السعة · الأقل أفضل',
        values: selected.map((c) => (c.price > 0 && gb(c) ? Math.round(c.price / (gb(c)! / 1024)) : null)),
        fmt: (n) => `${n.toLocaleString('en-US')} ﷼`,
      });
    }
    return rows.filter((r) => r.values.some((v) => v != null));
  }, [selected]);

  /* نصّ الملاحظات المعروفة — يُفتح صفّاً تحت صفّها، كلُّ نصٍّ تحت عمود قطعته،
     فتُقرأ الملاحظات متقابلةً كبقية الجدول بدل الانتقال إلى صفحة كلّ قطعة. */
  const [notesOpen, setNotesOpen] = useState(false);

  const rowDiffers = (label: string): boolean => {
    const { values } = rowData(label);
    const norm = values.map((v) => (v == null ? '' : String(v).trim().toLowerCase()));
    return new Set(norm).size > 1;
  };

  /* ⚠️ الصفوف المختلفة تُحسب **دائماً**، لا عند تفعيل الفلتر فقط.
     الربط بـdiffOnly كان يخلق حلقة مفرغة: العدّاد صفر ⇒ الزر معطّل ⇒
     لا فلترة ⇒ العدّاد يبقى صفراً. */
  const differingRows = useMemo(
    () => (selected.length > 1 ? specRows.filter(rowDiffers) : specRows),
    [specRows, selected]
  );
  const visibleSpecRows = diffOnly && selected.length > 1 ? differingRows : specRows;
  const identicalCount = specRows.length - differingRows.length;

  /* ⚠️ لا نجمة للوحات ولا للكيسات في صفّ الاستهلاك.
   *
   * «أقلّ استهلاكاً» ميزةٌ حقيقية في المعالج والكرت: أداءٌ مماثل بحرارةٍ
   * وضجيجٍ أقلّ. أمّا اللوحة فاستهلاكها ثابتٌ تقريباً بحكم شيبستها، ولا
   * أحد يفاضل بين لوحتين على خمسة واطات — بل قد يُقلب المعنى: X870E يستهلك
   * أكثر من B650 **لأن فيه شريحتَي شيبست**، أي أنه أقدر لا أسوأ.
   *
   * وقد رُصد ذلك على الشاشة فعلاً: X870E Carbon توّج على B650 TOMAHAWK في
   * هذا الصفّ. والصفّ يبقى معروضاً لأنه يغذّي تقدير الطاقة، لكن بلا حكم. */
  const TDP_JUDGED = ['CPU', 'GPU'];

  const tdpRow = () => {
    const values = selected.map((c) => (c.tdpWattage > 0 ? `${c.tdpWattage}W` : null));
    const nums = selected.map((c) => (c.tdpWattage > 0 ? c.tdpWattage : null));
    const valid = nums.filter((n): n is number => n != null);
    let winnerIdx: number[] = [];
    if (valid.length > 1 && TDP_JUDGED.includes(categoryName)) {
      const best = Math.min(...valid);
      winnerIdx = nums.map((n, i) => (n === best ? i : -1)).filter((i) => i >= 0);
      if (winnerIdx.length === valid.length) winnerIdx = [];
    }
    return { values, winnerIdx };
  };

  const priceRow = () => {
    const nums = selected.map((c) => (c.price > 0 ? c.price : null));
    const valid = nums.filter((n): n is number => n != null);
    let winnerIdx: number[] = [];
    if (valid.length > 1) {
      const best = Math.min(...valid);
      winnerIdx = nums.map((n, i) => (n === best ? i : -1)).filter((i) => i >= 0);
      if (winnerIdx.length === valid.length) winnerIdx = [];
    }
    return { nums, winnerIdx };
  };

  const VALUE_EXPONENT = 2.0;

  /* ============ «القيمة مقابل السعر» ============
   *
   * الأصل: المستوى² ÷ السعر. يصحّ للمعالج والكرت لأن المستوى فيهما = أداء.
   *
   * ⚠️ ولا يصحّ للتخزين: مستوى القرص يعبّر عن **سرعته لا سعته**. فكان قرص
   * 512GB يأخذ ١٠٠/١٠٠ وقرص 2TB يأخذ ٣٥ — بينما القارئ يفهم من «القيمة
   * مقابل السعر» جيجابايتٍ لكل ريال. رقمٌ يقود إلى شراءٍ خاطئ.
   *
   * فللتخزين وحده: السعة × المستوى ÷ السعر. والمستوى يبقى عاملاً كي لا
   * يتصدّر قرصٌ ميكانيكيّ بطيء لمجرّد ضخامته:
   *
   *   NV3 2TB نVMe     2048×3 ÷ 1139 = 5.4  ← الأعلى
   *   BarraCuda 4TB HDD 4096×1 ÷ 1045 = 3.9
   *   S70 Blade 512GB   512×3 ÷  400 = 3.8
   */
  const capacityGb = (c: Comp): number | null => {
    const sp = typeof c.specs === 'string' ? JSON.parse(c.specs) : c.specs || {};
    return parseNum(sp.capacity);
  };

  /* ============ تكلفة المنصّة الفعليّة — باختيار الزائر ============
     الخادم يعطي كلّ اللوحات التي تقبل المعالج (lib/platform-cost) والأرخص أوّلها؛
     والزائر يختار غيرها من القائمة تحت الرقم. ولوحةُ جهازه إن قبلت المعالج لا
     يُحسب ثمنها — هو ما سيدفعه فعلاً. والمجموع هذا هو ما يقرؤه «الحكم» والقيمة. */
  const [boardChoice, setBoardChoice] = useState<Record<string, string>>({});
  const [boardsOpen, setBoardsOpen] = useState<string | null>(null);
  const rigFits = useRigFits(selected, selected[0]?.category?.name ?? '');
  const rigBoard = rigFits.state === 'ready' ? rigFits.rigBoard : null;
  const plat = platform.map((p, i) => {
    const cpu = selected[i];
    if (!p || !cpu) return null;
    const chosen = p.boards.find((b) => b.id === boardChoice[cpu.id]) ?? p.board;
    const own = !!rigBoard && !checkBuild({ CPU: cpu as any, Motherboard: rigBoard }).some((x) => x.code === 'socket' || x.code === 'cpuPower');
    const total = Math.round((cpu.price + (own ? 0 : chosen.price) + (p.cooler?.price ?? 0)) * 100) / 100;
    /* تحذير الـBIOS للّوحة الفعليّة: لوحة جهازه إن قبلته، وإلّا التي اختارها — لا أرخصها دائماً */
    const bios = own ? biosNoteFor(cpu.name, (typeof rigBoard.specs === 'string' ? JSON.parse(rigBoard.specs) : rigBoard.specs ?? {}).chipset) : chosen.biosNote;
    return { ...p, board: chosen, picked: chosen.id !== p.board.id, own, total, bios };
  });

  /* ⚠️ للمعالج: السعر مع أرخص لوحة (lib/platform-cost) — كما يحسبه «الحكم»
     (lib/compare-verdict · valueOf). وإلّا توّجت شارة «أفضل قيمة» معالجاً
     والحكمُ تحتها يرشّح غيره للسبب نفسه. */
  const valueScore = (c: Comp): number | null => {
    const cost = plat[selected.indexOf(c)]?.total ?? c.price;
    /* الكروت: الأداء المقيس لكلّ ريال إن وُجد للكلّ — كما يحكم «الحكم» */
    if (cols.filter((x) => x.perf).length >= 2) {
      const pf = cols[selected.indexOf(c)]?.perf;
      return pf && cost > 0 ? pf.f1440 / cost : null;
    }
    /* المعالجات: نسبة الألعاب لكلّ ريال مع اللوحة إن وُجدت للكلّ */
    if (cols.filter((x) => x.cpu?.gaming != null).length >= 2) {
      const g = cols[selected.indexOf(c)]?.cpu?.gaming;
      return g != null && cost > 0 ? g / cost : null;
    }
    if (!c.performanceTier || !(cost > 0)) return null;
    if (c.category?.name === 'Storage') {
      const gb = capacityGb(c);
      if (gb) return (gb * c.performanceTier) / cost;
    }
    return Math.pow(c.performanceTier, VALUE_EXPONENT) / cost;
  };

  const analysis = useMemo(() => {
    if (selected.length < 2) {
      return { bestValueIdx: -1, topPerfIdx: -1, cheapestIdx: -1, lowTdpIdx: -1, minPrice: 0 };
    }
    const scores = selected.map(valueScore);
    const tiers = selected.map((c) => c.performanceTier ?? 0);
    const prices = selected.map((c) => (c.price > 0 ? c.price : null));
    const tdps = selected.map((c) => (c.tdpWattage > 0 ? c.tdpWattage : null));

    const validScores = scores.filter((s): s is number => s != null);
    const validPrices = prices.filter((p): p is number => p != null);
    const validTdps = tdps.filter((t): t is number => t != null);

    const topTier = Math.max(...tiers);
    const isTierUnique = tiers.filter((t) => t === topTier).length === 1;

    return {
      bestValueIdx: validScores.length > 1 ? scores.indexOf(Math.max(...validScores)) : -1,
      topPerfIdx: isTierUnique && topTier > 0 ? tiers.indexOf(topTier) : -1,
      cheapestIdx: validPrices.length > 1 ? prices.indexOf(Math.min(...validPrices)) : -1,
      /* ⚠️ ثلاث علل كانت هنا، كشفها توحيدُ استهلاك اللوحات:
       *
       * أ) **بلا حارس تساوٍ.** `indexOf(min)` يعيد **أوّل** من يحمل
       *    الأدنى — فلوحتان عند ١٠ واط تُتوَّج إحداهما اعتباطاً. وجدول
       *    الاستهلاك نفسه يحرس هذا (`winnerIdx = []` عند تساوي الجميع)،
       *    فافترق الجدول عن الخلاصة في الحكم على البيانات نفسها.
       *
       * ب) **الفارق يُطبع ولو كان صفراً**: «الأقل استهلاكاً بـ 0 واط».
       *
       * ج) والأهمّ: «أقلّ استهلاكاً» ليست ميزةً في لوحةٍ أو كيس أصلاً —
       *    وقد أُزيلت نجمتها من الجدول، وبقي الحكم في الخلاصة. فتناقض
       *    الصفّ مع خلاصته.
       *
       * ⚠️ ولا يُقرأ `categoryName` هنا: تعريفه يأتي **بعد** هذا الـmemo
       *    في ترتيب الملف، وجسم الـmemo يُنفَّذ وقت الاستدعاء لا وقت
       *    العرض — فقراءته تُلقي ReferenceError. تُقرأ الفئة من القطعة. */
      lowTdpIdx: (() => {
        const cat = selected[0]?.category?.name ?? '';
        if (!TDP_JUDGED.includes(cat)) return -1;
        if (validTdps.length < 2) return -1;
        const lo = Math.min(...validTdps);
        if (validTdps.every((t) => t === lo)) return -1;   // تساوٍ ⇒ لا فائز
        return tdps.indexOf(lo);
      })(),
      minPrice: validPrices.length ? Math.min(...validPrices) : 0,
    };
  }, [selected]);

  /* ============ «الحكم» — lib/compare-verdict ============
     كلُّ مُدخَلٍ هنا صفٌّ في الجدول أعلاه: السعر (ومع اللوحة للمعالج)،
     والمستوى، والاستهلاك، والضمان، والملاحظات، ووضع السعر، و«تناسب جهازك؟».
     فلا يقول الحكم ما لا يُرى في الجدول، ولا يسكت عمّا يُرى. */
  const catName = selected[0]?.category?.name ?? '';
  const LEVEL_TXT: Record<string, string> = { official: 'رسميّة', tested: 'من اختبار مستقلّ', reported: 'متداولة' };
  const latency = derivedRows.find((r) => r.label === 'زمن الاستجابة الفعلي')?.values ?? [];
  const verdict = buildVerdict(selected.map((c, i): VerdictInput => {
    const col = cols[i];
    const sp = typeof c.specs === 'string' ? JSON.parse(c.specs) : c.specs || {};
    const w = col?.series?.warranty;
    const pc = plat[i];
    const st = priceStats[i];
    const fv = rigFits.state === 'ready' ? rigFits.verdicts[i] : null;
    const levels = col?.series?.issues.map((x) => x.level) ?? [];
    const top = (['official', 'tested', 'reported'] as const).find((l) => levels.includes(l));
    return {
      name: c.name,
      price: c.price,
      cost: pc?.total ?? c.price,
      costIsPlatform: !!pc,
      coolerInCost: !!pc?.cooler,
      avail: !!col?.avail,
      tier: c.performanceTier ?? null,
      tdp: TDP_JUDGED.includes(catName) && c.tdpWattage > 0 ? c.tdpWattage : null,
      warrantyYears: w ? (w.lifetime ? Infinity : w.min) : null,
      warrantyText: w ? warrantyText(w) : null,
      issues: col?.issues ?? 0,
      issueLevel: top ? LEVEL_TXT[top] : null,
      igpu: catName === 'CPU' && sp.integratedGraphics != null ? !/^(none|no|لا|-)$/i.test(String(sp.integratedGraphics).trim()) : null,
      cooler: catName === 'CPU' && sp.includedCooler != null ? bundledCooler(sp.includedCooler) : null,
      capacityGb: ['Storage', 'RAM'].includes(catName) ? parseNum(sp.capacity) : null,
      latencyNs: latency[i] ?? null,
      vramGb: catName === 'GPU' ? parseNum(sp.vram) : null,
      perf: col?.perf?.f1440 ?? col?.cpu?.gaming ?? null,
      cpu: col?.cpu ?? null,
      /* حقول الفئات (lib/compare-verdict · kind) — من المواصفات نفسها التي يعرضها الجدول */
      readMBs: catName === 'Storage' ? parseNum(sp.readSpeed) : null,
      dram: catName === 'Storage' && sp.dramCache != null ? /^yes$/i.test(String(sp.dramCache)) : null,
      storageType: catName === 'Storage' ? (/hdd/i.test(String(sp.type)) ? 'hdd' : /sata/i.test(String(sp.type)) ? 'sata' : /nvme/i.test(String(sp.type)) ? 'nvme' : null) : null,
      ramSpeed: catName === 'RAM' ? parseFloat(String(sp.speed ?? '').match(/\d{4,5}/)?.[0] ?? '') || null : null,
      socket: catName === 'Motherboard' ? sp.socket ?? null : null,
      /* ⚠️ الاسم يُثبت الواي فاي ولا ينفيه: X670E AORUS Master فيها واي فاي واسمها
         لا يذكره. فـfalse لا تُقال إلّا من حقلٍ مسجَّل — وإلّا null (لا نعرف) */
      wifi: catName === 'Motherboard'
        ? (sp.wifi != null ? !/^(no|none|لا|-)$/i.test(String(sp.wifi).trim()) : /wi-?fi|\bAX\b/i.test(c.name) ? true : null)
        : null,
      m2Slots: catName === 'Motherboard' ? parseFloat(String(sp.m2Slots ?? '')) || null : null,
      pcieGen: catName === 'Motherboard' ? parseFloat(String(sp.pcieVersion ?? '').match(/(\d)\.0/)?.[1] ?? '') || null : null,
      ramSpeedMax: catName === 'Motherboard' ? parseFloat(String(sp.memorySpeed ?? '').match(/\d{4,5}/)?.[0] ?? '') || null : null,
      /* «3x 140mm ARGB + 1x 140mm» = ٤، و«لا يوجد» = ٠، وما لا يُقرأ = null */
      caseFans: catName === 'Case' ? (() => {
        const t = String(sp.includedFans ?? '').trim();
        if (!t) return null;
        if (/لا يوجد|^none$|^no$/i.test(t)) return 0;
        const n = [...t.matchAll(/(\d+)\s*[x×]/gi)].reduce((a, m) => a + Number(m[1]), 0);
        return n || null;
      })() : null,
      gpuMaxMm: catName === 'Case' ? parseFloat(String(sp.maxGpuLength ?? '')) || null : null,
      caseSize: catName === 'Case' ? sp.formFactor ?? null : null,
      psuTier: catName === 'PSU' ? sp.qualityTier ?? null : null,
      fps: col?.perf ?? null,
      upscaler: col?.upscaler ?? null,
      pctAboveLow: st && c.price > 0 ? pctAboveMin(c.price, st.min) : null,
      lowPrice: st?.min ?? null,
      days: st?.days ?? null,
      /* المعالج الذي لا يقبله إلّا لوحةٌ غير لوحة الجهاز: ثمنُ لوحةٍ جديدة محسوبٌ في
         تكلفته (lib/platform-cost) — فهو «يحتاج لوحة» لا «لا يركب». كان الحكم يقول
         «لا تركب في جهازك» عن معالجٍ حسبنا له لوحته للتوّ (قال نوّاف: «كلام مبهم»). */
      ...(() => {
        const blocks = fv && fv !== 'mine' && fv.state === 'block' ? fv.issues.filter((x) => x.level === 'block') : [];
        const boardOnly = catName === 'CPU' && !!pc && !pc.own && blocks.length > 0 && blocks.every((x) => x.code === 'socket' || x.code === 'cpuPower');
        const rs = rigBoard ? (typeof rigBoard.specs === 'string' ? JSON.parse(rigBoard.specs) : rigBoard.specs ?? {}) : {};
        return {
          fit: boardOnly ? null : fv === 'mine' ? 'mine' : fv ? fv.state : null,
          newBoard: boardOnly
            ? (blocks.some((x) => x.code === 'socket') ? `مقبسه ${sp.socket ?? '؟'} ولوحتك ${rs.socket ?? '؟'}` : 'لوحتك لا تدعم قدرته')
            : null,
          ownBoard: !!pc?.own,
        } as const;
      })(),
    };
  }), catName);
  /* بطاقة المرشَّح تتميّز بإطارها وشارتها — كانت الثلاث متطابقات والعين تدوّر */
  const pickIdx = verdict.pick ? selected.findIndex((c) => c.name === verdict.pick) : -1;
  /* شارة «أفضل قيمة» وتظليل العمود يتبعان «ترشيحنا» — كانا يُحسبان بالدرجة
     فيتوّجان X670E والحكمُ تحته يرشّح غيرها. والقيمة القديمة لما لا ترشيح فيه */
  const bestIdx = pickIdx >= 0 ? pickIdx : verdict.empty ? -1 : analysis.bestValueIdx;

  const PICKER_LIMIT = 40;
  /* نُعيد العدد الكامل والمعروض معاً: التذييل كان يعرض طول القائمة بعد
     القصّ (40 دائماً) فيبدو رقماً دقيقاً وهو مسقوف — والرقم الذي لا يطابق
     الواقع يُفقد الثقة. */
  const picker = useMemo(() => {
    const source = activeCategoryId ? available : starterComponents;
    const q = search.toLowerCase();
    const filtered = source.filter((c: Comp) => {
      const matchSearch = `${c.brand} ${c.name}`.toLowerCase().includes(q);
      const matchCat = activeCategoryId ? true : !pickerCategory || c.categoryId === pickerCategory;
      return matchSearch && matchCat;
    });
    return { list: filtered.slice(0, PICKER_LIMIT), total: filtered.length };
  }, [available, starterComponents, search, pickerCategory, activeCategoryId]);

  const pickerList = picker.list;

  const categoryName = selected[0]?.category?.name ?? '';

  /* ============ العرض ============ */

  return (
    <div className="min-h-screen py-6 md:py-12 px-4">
      <div className="max-w-6xl mx-auto">

        {/* ===== الرأس ===== */}
        <div className="text-center mb-6 md:mb-12">
          <div className="relative w-16 h-16 mx-auto mb-6 hidden md:block">
            <div className="absolute inset-0 bg-cyan-400/25 blur-2xl rounded-full"></div>
            <svg viewBox="0 0 24 24" fill="currentColor" className="relative w-full h-full text-cyan-500 dark:text-cyan-400 drop-shadow-[0_0_12px_rgba(34,211,238,0.4)]">
              <path d="M13 2L4.5 13.5H11L10 22L18.5 10.5H12L13 2Z" />
            </svg>
          </div>

          <h1 className="text-3xl md:text-6xl font-black text-slate-900 dark:text-white tracking-tighter mb-4 leading-tight">
            قارن القطع{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-500 via-blue-500 to-cyan-400 dark:from-cyan-400 dark:via-blue-400 dark:to-cyan-300">
              جنباً إلى جنب
            </span>
          </h1>

          <p className="text-base md:text-lg text-slate-600 dark:text-slate-400 font-medium max-w-2xl mx-auto leading-relaxed">
            اختر حتى 3 قطع من نفس الفئة وقارن المواصفات والأسعار والأداء دفعة واحدة، لتختار الأنسب بثقة.
          </p>

          <div className="mt-6 flex flex-col items-center gap-3">
            {categoryName && (
              <span className="inline-flex items-center gap-2 text-xs font-black text-cyan-700 dark:text-cyan-400 border border-cyan-500/40 px-3 py-1.5 rounded-sm">
                الفئة: {catMeta(categoryName).label}
              </span>
            )}

            {/* جسر لمقارنة التجميعات الكاملة — زرّ لا بطاقة (البطاقة كانت
                تكسر إيقاع الصفحة)، لكن بحجم ووزن يجعلانه ظاهراً فعلاً. */}
            <Link
              href="/compare/builds"
              className="group inline-flex items-center gap-2.5 px-6 py-3 rounded-sm text-[13px] font-black text-cyan-800 dark:text-cyan-300 bg-cyan-500/10 dark:bg-cyan-400/10 border border-cyan-500/50 dark:border-cyan-400/40 shadow-sm shadow-cyan-500/10 hover:bg-cyan-500 hover:text-white hover:border-cyan-500 hover:shadow-md hover:shadow-cyan-500/30 transition-all active:scale-95"
            >
              <span className="text-base leading-none">⚖️</span>
              تبي تقارن تجميعات كاملة؟
              <svg className="w-4 h-4 transition-transform group-hover:-translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
            </Link>
          </div>
        </div>

        {/* ===== تنبيه: قطع استُبعدت لأنها من فئة أخرى =====
            المقارنة عبر فئات مختلفة تُنتج جدولاً فارغاً وخلاصة مضلّلة
            (مزوّد طاقة "أعلى أداء" أمام معالج). نستبعدها ونُصرّح بذلك
            بدل أن نُسقطها بصمت فيحتار المستخدم أين ذهبت قطعته. */}
        {droppedNames.length > 0 && (
          <div className="max-w-2xl mx-auto mb-8 flex items-start gap-3 p-4 rounded-sm border border-amber-500/40 bg-amber-500/[0.07]">
            <span className="w-7 h-7 shrink-0 rounded-sm bg-amber-500/15 text-amber-500 flex items-center justify-center text-sm font-black">!</span>
            <div className="min-w-0 text-right">
              <p className="text-[13px] font-black text-amber-600 dark:text-amber-400">
                استُبعدت {droppedNames.length === 1 ? 'قطعة' : droppedNames.length === 2 ? 'قطعتان' : `${droppedNames.length} قطع`} من فئة مختلفة
              </p>
              <p className="text-xs font-semibold text-amber-700/80 dark:text-amber-500/70 mt-1 leading-relaxed">
                {droppedNames.join(' · ')} — المقارنة تعمل داخل فئة واحدة فقط{categoryName ? ` (${catMeta(categoryName).label})` : ''}،
                لأن مقارنة قطع مختلفة الفئات تُنتج مواصفات غير متقابلة ونتائج بلا معنى.
              </p>
            </div>
          </div>
        )}

        {/* ===== حالة الفراغ ===== */}
        {selected.length === 0 ? (
          <div className="max-w-md mx-auto text-center bg-white/70 dark:bg-[#0F172A]/60 backdrop-blur-sm border-t-2 border-t-cyan-500 border-x border-b border-slate-200 dark:border-slate-800 rounded-sm p-10">
            <svg className="w-14 h-14 mx-auto text-slate-300 dark:text-slate-700 mb-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2h-2a2 2 0 00-2 2" />
            </svg>
            <h2 className="text-xl font-black text-slate-900 dark:text-white mb-2">ابدأ المقارنة</h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mb-7 font-medium">
              أضف قطعتين على الأقل من نفس الفئة لتبدأ المقارنة.
            </p>
            <button
              onClick={() => setPickerOpen(true)}
              className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold py-3 px-8 rounded-sm transition-all shadow-lg shadow-cyan-500/25 hover:shadow-xl hover:shadow-cyan-500/40 hover:-translate-y-0.5 text-sm"
            >
              اختر أول قطعة
            </button>
          </div>
        ) : (
          <>
          {/* ===== شريط الأدوات ===== */}
          <div data-noexport className="flex items-center justify-between gap-3 mb-4 flex-wrap">
            {/* مسحٌ بلا تأكيد: المقارنة كلّها في الرابط، و«رجوع» المتصفّح يعيدها.
                ويقع داخل فرع «فيه قطع» — فلا يظهر على الشاشة الفارغة */}
            <button
              onClick={() => { setDiffOnly(false); updateUrl([]); }}
              title="أزل كل القطع وابدأ مقارنة جديدة"
              className="flex items-center gap-2 px-4 py-2.5 rounded-sm text-sm font-black border-2 transition-all active:scale-95 bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-300 dark:border-rose-500/50 hover:bg-rose-600 hover:text-white hover:border-rose-600 dark:hover:bg-rose-600 dark:hover:text-white"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7h16M10 11v6M14 11v6M5 7l1 12a2 2 0 002 2h8a2 2 0 002-2l1-12M9 7V4a1 1 0 011-1h4a1 1 0 011 1v3" />
              </svg>
              مسح كل القطع
              <span className="px-1.5 py-0.5 rounded-sm text-xs tabular-nums bg-rose-600/10 dark:bg-rose-400/15">{selected.length}</span>
            </button>
            <CompareActions targetRef={exportRef} names={selected.map((c) => c.name)} />
          </div>

          {/* ===== منطقة التصدير ===== */}
          <div ref={exportRef}>

          {/* ===== عنوان الجدول — نفس نمط "الخلاصة" و"المواصفات التقنية" ===== */}
          <h2 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2 mb-4 px-1">
            <span className="w-1.5 h-7 bg-gradient-to-b from-cyan-400 to-blue-500 rounded-full shadow-[0_0_10px] shadow-cyan-500/40"></span>
            جدول المقارنة
            {categoryName && (
              <span className="text-xs font-bold text-slate-600 dark:text-slate-400">{catMeta(categoryName).label}</span>
            )}
          </h2>

          {/* ===== الحكم مختصراً فوق الجدول =====
              الحكم الكامل بعد الجدول، أي بعد ثلاث شاشاتٍ ونصف من المواصفات على المكتب — ومن جاء
              يسأل «أيّهما آخذ؟» لا يصله (تجربة المستخدمين 2026-10-17). فسطرُه هنا ورابطٌ إليه. */}
          {selected.length > 1 && verdict.pick && (
            <a
              href="#verdict"
              data-noexport
              className="mb-3 flex flex-wrap items-baseline gap-x-2 gap-y-1 p-3 rounded-sm border border-cyan-500/40 bg-cyan-500/[0.06] text-sm leading-relaxed hover:border-cyan-500 transition-colors"
            >
              <span className="font-bold text-slate-600 dark:text-slate-400">ترشيحنا:</span>
              <span className="font-black text-slate-900 dark:text-white" dir="ltr">{verdict.pick}</span>
              {verdict.summary && <span className="font-semibold text-slate-700 dark:text-slate-300">— {verdict.summary}</span>}
              <span className="font-black text-cyan-700 dark:text-cyan-400 whitespace-nowrap">الحكم كاملاً ↓</span>
            </a>
          )}

          {/* ===== أدوات الجدول: إظهار الفروقات فقط ===== */}
          {selected.length > 1 && specRows.length > 0 && (
            <div data-noexport className="flex items-center justify-between gap-3 mb-3 flex-wrap">
              <button
                onClick={() => setDiffOnly(!diffOnly)}
                disabled={identicalCount === 0 && !diffOnly}
                title={identicalCount === 0 && !diffOnly ? 'كل الصفوف مختلفة أصلاً' : 'أخفِ الصفوف المتطابقة'}
                className={`flex items-center gap-2 px-4 py-2 rounded-sm text-[12px] font-black border transition-all active:scale-95 ${
                  diffOnly
                    ? 'bg-cyan-500 text-white border-cyan-500 shadow-sm shadow-cyan-500/30'
                    : identicalCount === 0
                    ? 'bg-slate-50 dark:bg-slate-800/40 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700/50 cursor-not-allowed'
                    : 'bg-white dark:bg-slate-800/50 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-cyan-500/60 hover:text-cyan-600 dark:hover:text-cyan-400'
                }`}
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 6h16M7 12h10M10 18h4" />
                </svg>
                أظهر الفروقات فقط
                {identicalCount > 0 && (
                  <span className={`px-1.5 py-0.5 rounded-sm text-xs font-black tabular-nums ${diffOnly ? 'bg-white/25' : 'bg-slate-100 dark:bg-slate-700'}`}>
                    {diffOnly ? `أُخفي ${identicalCount}` : `${identicalCount} متطابق`}
                  </span>
                )}
              </button>

              {diffOnly && visibleSpecRows.length === 0 && (
                <span className="font-mono text-xs font-bold text-amber-600 dark:text-amber-400">
                  ⚠ كل المواصفات متطابقة — الفرق في السعر والتوفّر فقط
                </span>
              )}
            </div>
          )}

          {/* عمود «أضف قطعة» مخفيٌّ على الجوال (لا مكان لعمودٍ رابع) — فزرٌّ هنا بدلاً منه */}
          {selected.length < 3 && (
            <button
              data-noexport
              onClick={() => setPickerOpen(true)}
              className="md:hidden mb-3 w-full flex items-center justify-center gap-2 py-2.5 rounded-sm border border-dashed border-cyan-500/50 text-sm font-bold text-cyan-700 dark:text-cyan-400"
            >
              + أضف قطعة للمقارنة
            </button>
          )}

          {/* ===== جدول المقارنة =====
              ⚠️ لا backdrop-blur هنا ولا على عناوين الصفوف اللاصقة: كانت ~٤٠ طبقة
              تضبيبٍ داخل حاوية تمرير مضبَّبة، فأسقط Chrome رسم مناطق كاملة من الجدول
              بعد تصغير النافذة وإرجاعها (تختفي القيم وتعود — بلاغ نوّاف 2026-10-08).
              والعناوين معتمةٌ أصلاً فالتضبيب لا يُرى. */}
          <div data-export-scroll className="relative bg-white/70 dark:bg-[#0F172A]/50 border-t-2 border-t-cyan-500 border-x border-b border-slate-200 dark:border-slate-800 rounded-sm overflow-x-auto shadow-sm">
            {/* الزاوية الهندسية — بصمة بطاقات الموقع */}
            <div className="absolute top-0 right-0 w-0 h-0 border-t-[14px] border-t-cyan-500/60 border-l-[14px] border-l-transparent z-30 pointer-events-none"></div>

            {/* على الجوال يصير كلّ صفٍّ شبكة: اسمه سطرٌ فوق، والقيم تحته جنباً إلى جنب (globals.css · compare-table) */}
            <table className="compare-table w-full min-w-[640px] border-collapse" style={{ ['--ct-cols' as any]: selected.length }}>
              <thead>
                <tr>
                  {/* خانة فارغة (عمود التسميات) — مثبّتة عند التمرير الأفقي */}
                  <th className="ct-corner sticky right-0 z-20 w-[140px] md:w-[180px] border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A]"></th>

                  {/* أعمدة القطع */}
                  {selected.map((c, colIdx) => {
                    const avail = isAvailable(c);
                    const isBest = colIdx === bestIdx;
                    const deal = deals[colIdx];
                    // اللون يطابق خط القطعة في رسم تاريخ السعر أدناه
                    const seriesColor = SERIES_COLORS[colIdx % SERIES_COLORS.length];
                    return (
                      <th
                        key={c.id}
                        draggable
                        onDragStart={() => onDragStart(colIdx)}
                        onDragEnd={onDragEnd}
                        onDragOver={(e) => {
                          e.preventDefault();
                          setOverIdx(colIdx);
                        }}
                        onDrop={() => onDrop(colIdx)}
                        className={`p-4 border-b border-r border-slate-200 dark:border-slate-800 align-top relative group/col transition-all cursor-grab active:cursor-grabbing ${
                          isBest ? 'bg-cyan-500/[0.07] dark:bg-cyan-400/[0.06]' : ''
                        } ${dragIdx === colIdx ? 'opacity-40' : ''} ${
                          overIdx === colIdx && dragIdx !== null && dragIdx !== colIdx
                            ? 'ring-2 ring-inset ring-cyan-500/60'
                            : ''
                        }`}
                      >
                        {/* شريط لوني يربط العمود بخطّه في رسم تاريخ السعر */}
                        <div
                          className="absolute top-0 left-0 right-0 h-[3px]"
                          style={{ backgroundColor: seriesColor, opacity: isBest ? 1 : 0.45 }}
                        ></div>


                        {/* شارة أفضل قيمة */}
                        {isBest && (
                          <div className="mb-2 text-xs font-black text-cyan-700 dark:text-cyan-400 border border-cyan-500/40 rounded-sm py-1">
                            أفضل قيمة
                          </div>
                        )}
                        
                        {/* زر الإزالة المطور */}
                        <button
                          data-noexport
                          onClick={() => removeComponent(c.id)}
                          aria-label="إزالة القطعة"
                          title="إزالة القطعة"
                          className="absolute top-3 left-3 z-10 w-7 h-7 flex items-center justify-center bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-400 hover:text-white hover:bg-red-500 hover:border-red-500 dark:hover:bg-red-600 dark:hover:border-red-600 rounded-full transition-all shadow-sm opacity-100 cursor-pointer"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                          </svg>
                        </button>

                        {/* ===== أسهم التحريك (تعمل باللمس، بعكس السحب) ===== */}
                        {selected.length > 1 && (
                          <div data-noexport className="absolute top-3 right-3 z-10 flex gap-0.5">
                            {/* في RTL: "يمين" = فهرس أصغر */}
                            <button
                              onClick={() => moveColumn(colIdx, colIdx - 1)}
                              disabled={colIdx === 0}
                              aria-label="حرّك يميناً"
                              title="حرّك يميناً"
                              className="w-6 h-6 flex items-center justify-center bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-400 hover:text-cyan-600 hover:border-cyan-500/60 disabled:opacity-30 disabled:pointer-events-none rounded-sm transition-colors"
                            >
                              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 5l7 7-7 7" />
                              </svg>
                            </button>
                            <button
                              onClick={() => moveColumn(colIdx, colIdx + 1)}
                              disabled={colIdx === selected.length - 1}
                              aria-label="حرّك يساراً"
                              title="حرّك يساراً"
                              className="w-6 h-6 flex items-center justify-center bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-400 hover:text-cyan-600 hover:border-cyan-500/60 disabled:opacity-30 disabled:pointer-events-none rounded-sm transition-colors"
                            >
                              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M15 19l-7-7 7-7" />
                              </svg>
                            </button>
                          </div>
                        )}

                        <Link href={`/components/${c.id}`} className="block group/link mt-2">
                          <div className="relative h-20 md:h-24 bg-white rounded-sm mb-3 flex items-center justify-center p-2 border border-slate-100 dark:border-slate-800">
                            <img
                              src={productImage(c.imageUrl, IMAGE_FALLBACK)}
                              alt={c.name}
                              loading="lazy"
                              className="max-w-full max-h-full object-contain mix-blend-multiply group-hover/link:scale-105 transition-transform"
                            />
                            {/* شارة الخصم على الصورة — أول ما تلحظه العين */}
                            {deal.pct > 0 && (
                              <span className="absolute top-1 right-1 bg-rose-500 text-white text-xs font-black px-1.5 py-0.5 rounded-sm shadow-md shadow-rose-500/40 font-mono tabular-nums">
                                ‎-{deal.pct}%
                              </span>
                            )}
                          </div>
                          <div className={`font-mono text-xs font-black uppercase tracking-wider mb-1 ${brandColor(c.brand)}`}>
                            {c.brand}
                          </div>
                          <div className="text-xs md:text-sm font-black text-slate-900 dark:text-white leading-snug group-hover/link:text-cyan-600 dark:group-hover/link:text-cyan-400 transition-colors">
                            {c.name}
                          </div>
                        </Link>

                        {!avail && (
                          <div className="mt-2 text-xs font-black text-red-700 dark:text-red-400 flex items-center justify-center gap-1">
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                            </svg>
                            {cols[colIdx].hasPrice ? 'نافدة حالياً' : 'لا سعر مسجّل'}
                          </div>
                        )}
                      {/* ===== زر: استخدم في تجميعتي ===== */}
                        {/* الشاشة ليست خانةً في التجميعة (lib/category-meta · isBuildCategory) */}
                        {isBuildCategory(categoryName) && (
                        <button
                          data-noexport
                          onClick={() => setBuildTarget(c)}
                          className="mt-3 w-full flex items-center justify-center gap-1.5 py-2 px-2 border border-cyan-500/40 text-cyan-700 dark:text-cyan-400 hover:bg-cyan-500 hover:text-white hover:border-cyan-500 rounded-sm transition-all active:scale-[0.98] group/use"
                        >
                          <svg className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                          </svg>
                          <span className="text-xs font-black whitespace-nowrap">
                            استخدم في تجميعتي
                          </span>
                        </button>
                        )}
                      </th>
                    );
                  })}

                  {/* عمود الإضافة */}
                  {selected.length < 3 && (
                    <th data-noexport className="ct-add p-4 border-b border-slate-200 dark:border-slate-800 align-middle" style={{ borderRight: '1px dashed rgba(34,211,238,0.3)' }}>
                      <button
                        onClick={() => setPickerOpen(true)}
                        className="flex flex-col items-center justify-center gap-2 w-full py-6 group/add"
                      >
                        <div className="w-11 h-11 border border-dashed border-cyan-500/50 rounded-sm flex items-center justify-center text-cyan-700 dark:text-cyan-400 text-2xl font-light group-hover/add:bg-cyan-50 dark:group-hover/add:bg-cyan-950/30 group-hover/add:border-cyan-500 transition-colors">
                          +
                        </div>
                        <span className="text-xs font-bold text-slate-600 dark:text-slate-400 group-hover/add:text-cyan-600 dark:group-hover/add:text-cyan-400 transition-colors">
                          أضف قطعة
                        </span>
                      </button>
                    </th>
                  )}
                </tr>
              </thead>

              <tbody>
                {/* صفّ القرار أوّلاً: أفضل قطعةٍ لا تنفع إن لم تُركَّب */}
                {/* وما ليس قطعة تجميعة لا يُفحص في الجهاز — كان سيقول «تناسب» لكلّ شاشة */}
                {isBuildCategory(categoryName) && (
                  <RigFitRow parts={selected} fits={rigFits} bestIdx={bestIdx} addCol={selected.length < 3} />
                )}
                {/* والشاشة تُحكم على الكرت لا على الجهاز (lib/monitor-match · judgeMonitor) */}
                {categoryName === 'Monitor' && gpus.length > 0 && (
                  <MonitorFitRow parts={selected} gpus={gpus} bestIdx={bestIdx} addCol={selected.length < 3} />
                )}

                {/* صفوف المواصفات */}
                {visibleSpecRows.map((label, rowIdx) => {
                  const { keys, values, winnerIdx, deltas } = rowData(label);
                  return (
                    <tr
                      key={label}
                      /* تظليل الصف عند التمرير — يساعد على تتبّع صف عريض */
                      className={`group/row transition-colors hover:bg-cyan-500/[0.06] ${rowIdx % 2 === 0 ? 'bg-cyan-500/[0.03]' : ''}`}
                    >
                      <th
                        scope="row"
                        className="sticky right-0 z-10 py-3.5 px-4 text-right text-xs md:text-sm font-bold text-slate-600 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] group-hover/row:text-cyan-600 dark:group-hover/row:text-cyan-400"
                      >
                        {ROW_LABEL_BY_CAT[categoryName]?.[label] ?? label}
                      </th>
                      {values.map((v, i) => (
                        <td
                          key={i}
                          className={`py-3.5 px-3 text-center text-xs md:text-sm font-black border-b border-r border-slate-200 dark:border-slate-800 font-mono ${
                            i === bestIdx ? 'bg-cyan-500/[0.05] dark:bg-cyan-400/[0.04] ' : ''
                          }${
                            winnerIdx.includes(i)
                              ? 'text-cyan-700 dark:text-cyan-400'
                              : 'text-slate-900 dark:text-white'
                          }`}
                          dir="ltr"
                        >
                          {label === 'مبرّد مرفق' && v != null ? (
                            /* «None» خامٌ كان يظهر هنا. والقراءة دالّةُ الباني نفسها
                               (bundledCooler): tray وعلبة بلا مبرّد = «يعتمد على العرض» */
                            (() => {
                              const b = bundledCooler(v);
                              return (
                                <span dir="rtl" className={`font-sans ${b === 'yes' ? 'text-emerald-700 dark:text-emerald-400' : b === 'no' ? 'text-slate-700 dark:text-slate-300' : 'text-amber-700 dark:text-amber-400'}`}>
                                  {b === 'yes' ? <>✓ <span dir="ltr">{v}</span></> : b === 'no' ? 'لا — يحتاج مبرّداً' : <><span dir="ltr">{v}</span> · يعتمد على العرض</>}
                                </span>
                              );
                            })()
                          ) : label === 'رسوميات مدمجة' && v != null ? (
                            /* «None» خامٌ هنا أيضاً — والسؤال الحقيقيّ: هل يعمل بلا كرت؟ */
                            /^(none|no|لا|-)$/i.test(String(v).trim())
                              ? <span dir="rtl" className="font-sans text-slate-700 dark:text-slate-300">لا — يحتاج كرت شاشة</span>
                              : <span dir="rtl" className="font-sans text-emerald-700 dark:text-emerald-400">✓ <span dir="ltr">{v}</span></span>
                          ) : v != null && keys[i] ? (
                            /* القيمة كما تعرضها صفحة القطعة (lib/spec-labels): وحدةٌ ملاصقة
                               («303 مم»)، وترجمة Yes/Black/Full/Air، والمنافذ أسطراً */
                            (() => {
                              const { lines, unit } = specValueLines(keys[i]!, v);
                              const sp = typeof selected[i].specs === 'string' ? JSON.parse(selected[i].specs) : selected[i].specs || {};
                              const coolerWhat = categoryName === 'Cooler' && keys[i] === 'sizeMm'
                                ? (/aio|liquid|مائي/i.test(String(sp.type ?? '')) ? 'رادييتر' : /air|هوائي/i.test(String(sp.type ?? '')) ? 'ارتفاع' : null)
                                : null;
                              const ar = lines.some((l) => ARABIC.test(l));
                              return (
                                <span dir={ar ? 'rtl' : 'ltr'} className={ar ? 'font-sans' : ''}>
                                  {lines.map((l, j) => <span key={j} className={lines.length > 1 ? 'block' : ''}>{l}</span>)}
                                  {unit && <span className="font-sans text-xs font-semibold text-slate-600 dark:text-slate-400 ms-1">{unit}</span>}
                                  {coolerWhat && <span className="font-sans text-xs font-semibold text-slate-600 dark:text-slate-400 ms-1">{coolerWhat}</span>}
                                </span>
                              );
                            })()
                          ) : (v ?? <span className="text-slate-600 dark:text-slate-400">—</span>)}
                          {winnerIdx.includes(i) && <span className="text-amber-600 dark:text-amber-400 mr-1">★</span>}
                          {/* فارق النسبة عن الأفضل — يجعل "★" رقماً ملموساً */}
                          {deltas[i] && (
                            <span className="block mt-0.5 text-xs font-bold text-slate-600 dark:text-slate-400 font-sans" dir="rtl">
                              {deltas[i]}
                            </span>
                          )}
                          {label === 'موصّلات الطاقة' && isModernConnector(v) && (
                            <span className="block mt-1 text-xs font-black text-cyan-700 dark:text-cyan-400 font-sans">
                              الأحدث · PCIe 5.0
                            </span>
                          )}
                        </td>
                      ))}
                      {selected.length < 3 && (
                        <td className="border-b border-slate-200 dark:border-slate-800" data-filler style={{ borderRight: '1px dashed rgba(34,211,238,0.15)' }}></td>
                      )}
                    </tr>
                  );
                })}

                {/* ===== الصفوف المحسوبة (derivedRows) — النجمة للأقل ===== */}
                {selected.length > 0 && derivedRows.map((r) => {
                  const valid = r.values.filter((n): n is number => n != null);
                  const best = valid.length > 1 ? Math.min(...valid) : null;
                  const allEqual = best != null && valid.every((n) => n === best);
                  return (
                    <tr key={r.label} className="bg-cyan-500/[0.03]">
                      <th scope="row" className="sticky right-0 z-10 bg-white dark:bg-[#0F172A] text-right py-3.5 px-4 text-xs md:text-sm font-bold text-slate-600 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                        {r.label}
                        <span className="block mt-0.5 text-xs font-normal text-slate-600 dark:text-slate-400">{r.note}</span>
                      </th>
                      {r.values.map((n, i) => {
                        const win = n != null && n === best && !allEqual;
                        return (
                          <td key={selected[i].id} dir="ltr" className={`py-3.5 px-3 text-center text-xs md:text-sm font-black font-mono border-b border-r border-slate-200 dark:border-slate-800 ${
                            i === bestIdx ? 'bg-cyan-500/[0.05] dark:bg-cyan-400/[0.04] ' : ''
                          }${win ? 'text-cyan-700 dark:text-cyan-400' : 'text-slate-900 dark:text-white'}`}>
                            {n != null ? r.fmt(n) : <span className="text-slate-600 dark:text-slate-400">—</span>}
                            {win && <span className="text-amber-600 dark:text-amber-400 mr-1">★</span>}
                          </td>
                        );
                      })}
                      {selected.length < 3 && <td className="border-b border-slate-200 dark:border-slate-800" data-filler style={{ borderRight: '1px dashed rgba(34,211,238,0.15)' }}></td>}
                    </tr>
                  );
                })}

                {/* صف الاستهلاك — للمعالج والكرت وحدهما: رقم الرام واللوحة والتخزين
                    (٥–١٥ واط) يغذّي تقدير المزوّد في الباني، ولا يفرّق قطعةً عن أخرى هنا */}
                {TDP_JUDGED.includes(categoryName) && selected.some((c) => c.tdpWattage > 0) && (() => {
                  const { values, winnerIdx } = tdpRow();
                  return (
                    <tr className={specRows.length % 2 === 0 ? 'bg-cyan-500/[0.03]' : ''}>
                      <th scope="row" className="sticky right-0 z-10 bg-white dark:bg-[#0F172A] text-right py-3.5 px-4 text-xs md:text-sm font-bold text-slate-600 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                        {categoryName === 'CPU' ? 'أقصى استهلاك' : 'الاستهلاك'}
                      </th>
                      {values.map((v, i) => (
                        <td
                          key={i}
                          className={`py-3.5 px-3 text-center text-xs md:text-sm font-black border-b border-r border-slate-200 dark:border-slate-800 font-mono ${
                            i === bestIdx ? 'bg-cyan-500/[0.05] dark:bg-cyan-400/[0.04] ' : ''
                          }${
                            winnerIdx.includes(i) ? 'text-cyan-700 dark:text-cyan-400' : 'text-slate-900 dark:text-white'
                          }`}
                          dir="ltr"
                        >
                          {v ?? <span className="text-slate-600 dark:text-slate-400">—</span>}
                          {winnerIdx.includes(i) && <span className="text-amber-600 dark:text-amber-400 mr-1">★</span>}
                          {(() => {
                            /* المعالج: TDP الرسميّ حين يختلف عن أقصى سحب (9800X3D: 120 و162) */
                            const sp = typeof selected[i].specs === 'string' ? JSON.parse(selected[i].specs) : selected[i].specs || {};
                            const t = categoryName === 'CPU' ? parseFloat(String(sp.tdpW ?? '')) : NaN;
                            return t > 0 && t !== selected[i].tdpWattage ? (
                              <span className="block mt-0.5 text-xs font-semibold text-slate-600 dark:text-slate-400 font-sans" dir="rtl">TDP الرسمي {t} واط</span>
                            ) : null;
                          })()}
                        </td>
                      ))}
                      {selected.length < 3 && <td className="border-b border-slate-200 dark:border-slate-800" data-filler style={{ borderRight: '1px dashed rgba(34,211,238,0.15)' }}></td>}
                    </tr>
                  );
                })()}

                {/* صف مستوى الأداء — لا للّوحة والكيس: لا يغيّران الأداء، والحكم لا يقرؤه فيهما */}
                {isBuildCategory(categoryName) && !['Motherboard', 'Case'].includes(categoryName) && selected.some((c) => c.performanceTier) && (() => {
                  // الأعلى مستوىً هو الفائز — نُخفي النجمة عند تساوي الجميع
                  const rated = categoryName === 'CPU' || categoryName === 'GPU';
                  const tierNums = selected.map((c) => c.performanceTier ?? null);
                  const validTiers = tierNums.filter((n): n is number => n != null);
                  let tierWinners: number[] = [];
                  if (validTiers.length > 1) {
                    const bestTier = Math.max(...validTiers);
                    tierWinners = tierNums.map((n, i) => (n === bestTier ? i : -1)).filter((i) => i >= 0);
                    if (tierWinners.length === validTiers.length) tierWinners = [];
                  }
                  return (
                    <tr className="bg-cyan-500/[0.03]">
                      <th scope="row" className="sticky right-0 z-10 bg-white dark:bg-[#0F172A] text-right py-3.5 px-4 text-xs md:text-sm font-bold text-slate-600 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                        {rated ? 'تقييم الأداء' : 'مستوى الأداء'}
                        {rated && <a href="/how-we-rate" className="block mt-0.5 text-xs font-normal underline">كيف نقيّم؟</a>}
                      </th>
                      {selected.map((c, i) => rated ? (
                        /* المعالج والكرت: «أداء الألعاب: قوي» بشريط (lib/perf-rating) — للمعالج تقييمان */
                        <td key={c.id} className={`py-3.5 px-3 text-center border-b border-r border-slate-200 dark:border-slate-800 ${i === bestIdx ? 'bg-cyan-500/[0.05] dark:bg-cyan-400/[0.04]' : ''}`}>
                          <span className="inline-flex flex-col items-center gap-1">
                            {tierWinners.includes(i) && <span className="text-amber-600 dark:text-amber-400 text-xs">★</span>}
                            {partRatings(categoryName, c.name, typeof c.specs === 'string' ? JSON.parse(c.specs) : c.specs || {}).map((r) => (
                              <RatingMeter key={r.label} r={r} />
                            ))}
                          </span>
                        </td>
                      ) : (
                        <td key={c.id} className={`py-3.5 px-3 text-center border-b border-r border-slate-200 dark:border-slate-800 ${i === bestIdx ? 'bg-cyan-500/[0.05] dark:bg-cyan-400/[0.04]' : ''}`}>
                          <span className="text-sm tracking-widest inline-flex items-center gap-1" dir="ltr">
                            {tierWinners.includes(i) && <span className="text-amber-600 dark:text-amber-400">★</span>}
                            <span>
                              <span className="text-cyan-500 dark:text-cyan-400">{'●'.repeat(c.performanceTier ?? 0)}</span>
                              <span className="text-slate-200 dark:text-slate-700">{'●'.repeat(5 - (c.performanceTier ?? 0))}</span>
                            </span>
                          </span>
                        </td>
                      ))}
                      {selected.length < 3 && <td className="border-b border-slate-200 dark:border-slate-800" data-filler style={{ borderRight: '1px dashed rgba(34,211,238,0.15)' }}></td>}
                    </tr>
                  );
                })()}

                {/* ===== الأداء في الألعاب (الكروت) — إطاراتٌ مقيسة (lib/gpu-perf) =====
                    الرقم الكبير 1440p وعليه يُحكم؛ و1080p و4K تحته، ثمّ «يكفيني؟»
                    (مريح/مقبول/محدود) — فيظهر كرتٌ تضيق ذاكرته في 4K. */}
                {cols.some((c) => c.perf) && (() => {
                  const ps = cols.map((c) => c.perf);
                  const best = Math.max(...ps.map((x) => x?.f1440 ?? 0));
                  return (
                    <tr>
                      <th scope="row" className="sticky right-0 z-10 bg-white dark:bg-[#0F172A] text-right py-3.5 px-4 text-xs md:text-sm font-bold text-slate-600 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800 align-top">
                        الأداء في الألعاب
                        <span className="block mt-1.5"><NoUpscaleBadge /></span>
                        <span className="block mt-1 text-xs font-normal text-slate-600 dark:text-slate-400 leading-relaxed">
                          متوسّط الإطارات · قياس{' '}
                          <bdi><a href={GPU_PERF_SOURCE.url} target="_blank" rel="noopener noreferrer" className="underline whitespace-nowrap hover:text-cyan-700 dark:hover:text-cyan-400">{GPU_PERF_SOURCE.name}</a></bdi>
                        </span>
                      </th>
                      {ps.map((x, i) => (
                        <td key={selected[i].id} className={`py-3.5 px-3 text-center align-top border-b border-r border-slate-200 dark:border-slate-800 ${
                          i === bestIdx ? 'bg-cyan-500/[0.05] dark:bg-cyan-400/[0.04]' : ''
                        }`}>
                          {x ? (
                            <div className="flex flex-col items-center gap-0.5">
                              <span className={`font-black text-base ${x.f1440 === best ? 'text-cyan-700 dark:text-cyan-400' : 'text-slate-900 dark:text-white'}`}>
                                <span className="font-mono">{Math.round(x.f1440)}</span> إطار
                                {x.f1440 === best && ps.filter(Boolean).length > 1 && <span className="text-amber-600 dark:text-amber-400 text-xs mr-1">★</span>}
                              </span>
                              <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">بدقّة 1440p</span>
                              <span className="text-xs font-semibold text-slate-600 dark:text-slate-400" dir="ltr">
                                1080p {Math.round(x.f1080)} · 4K {Math.round(x.f4k)}
                              </span>
                              <span className="mt-1 text-xs font-bold text-slate-700 dark:text-slate-300 leading-relaxed">{feelLine(x)}</span>
                            </div>
                          ) : (
                            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">ليس في جدول المصدر</span>
                          )}
                        </td>
                      ))}
                      {selected.length < 3 && <td className="border-b border-slate-200 dark:border-slate-800" data-filler style={{ borderRight: '1px dashed rgba(34,211,238,0.15)' }}></td>}
                    </tr>
                  );
                })()}

                {/* ===== مع تتبّع الأشعة — جدول Tom's الثاني (lib/gpu-perf · rt) =====
                    الترتيب قد ينقلب هنا: RX 9070 أسرع من RTX 5070 في الصفّ السابق وأبطأ في هذا،
                    فالنجمة لأعلى رقمٍ في هذا الصفّ وحده. والحكم يبقى على الأرقام العادية. */}
                {cols.some((c) => c.perf?.rt) && (() => {
                  const rs = cols.map((c) => c.perf?.rt ?? null);
                  const best = Math.max(...rs.map((x) => x?.f1440 ?? 0));
                  return (
                    <tr>
                      <th scope="row" className="sticky right-0 z-10 bg-white dark:bg-[#0F172A] text-right py-3.5 px-4 text-xs md:text-sm font-bold text-slate-600 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800 align-top">
                        مع تتبّع الأشعة
                        <span className="block mt-1.5"><NoUpscaleBadge /></span>
                      </th>
                      {rs.map((x, i) => (
                        <td key={selected[i].id} className={`py-3.5 px-3 text-center align-top border-b border-r border-slate-200 dark:border-slate-800 ${
                          i === bestIdx ? 'bg-cyan-500/[0.05] dark:bg-cyan-400/[0.04]' : ''
                        }`}>
                          {x ? (
                            <div className="flex flex-col items-center gap-0.5">
                              <span className={`font-black text-base ${x.f1440 === best ? 'text-cyan-700 dark:text-cyan-400' : 'text-slate-900 dark:text-white'}`}>
                                <span className="font-mono">{Math.round(x.f1440)}</span> إطار
                                {x.f1440 === best && rs.filter(Boolean).length > 1 && <span className="text-amber-600 dark:text-amber-400 text-xs mr-1">★</span>}
                              </span>
                              <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">بدقّة 1440p</span>
                              <span className="text-xs font-semibold text-slate-600 dark:text-slate-400" dir="ltr">
                                1080p {Math.round(x.f1080)} · 4K {Math.round(x.f4k)}
                              </span>
                              <span className="mt-1 text-xs font-bold text-slate-700 dark:text-slate-300 leading-relaxed">{feelLine({ chip: '', ...x })}</span>
                            </div>
                          ) : (
                            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">ليس في جدول المصدر</span>
                          )}
                        </td>
                      ))}
                      {selected.length < 3 && <td className="border-b border-slate-200 dark:border-slate-800" data-filler style={{ borderRight: '1px dashed rgba(34,211,238,0.15)' }}></td>}
                    </tr>
                  );
                })()}

                {/* ===== أداء المعالج — نِسَبٌ مقيسة (lib/cpu-perf) =====
                    نسبةً للأسرع في هذه المقارنة (100%) — أوضح للزائر من نسبة
                    Tom's للأسرع في السوق. الألعاب عليها يُحكم، والتعدّد للمونتاج والتصميم. */}
                {cols.some((c) => c.cpu) && (() => {
                  const cs = cols.map((c) => c.cpu);
                  /* معالجٌ واحد بأرقام لا «أسرع هنا» له — فالنسبة لأسرع معالجٍ في الجدول كلّه (= 100) */
                  const nG = cs.filter((x) => x?.gaming != null).length;
                  const nM = cs.filter((x) => x?.multi != null).length;
                  const local = nG >= 2;
                  const bestG = local ? Math.max(...cs.map((x) => x?.gaming ?? 0)) : 100;
                  const bestM = nM >= 2 ? Math.max(...cs.map((x) => x?.multi ?? 0)) : 100;
                  const rel = (v: number | null | undefined, b: number) => (v != null && b > 0 ? (v === b ? 100 : Math.min(99, Math.round((v / b) * 100))) : null);
                  return (
                    <tr>
                      <th scope="row" className="sticky right-0 z-10 bg-white dark:bg-[#0F172A] text-right py-3.5 px-4 text-xs md:text-sm font-bold text-slate-600 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800 align-top">
                        الأداء المقيس
                        <span className="block mt-0.5 text-xs font-normal text-slate-600 dark:text-slate-400 leading-relaxed">
                          {local ? 'نسبةً للأسرع هنا' : 'نسبةً لأسرع معالج اليوم'} ·{' '}
                          <a href={CPU_PERF_SOURCE.url} target="_blank" rel="noopener noreferrer" className="underline hover:text-cyan-700 dark:hover:text-cyan-400">{CPU_PERF_SOURCE.name}</a>
                        </span>
                      </th>
                      {cs.map((x, i) => {
                        const g = rel(x?.gaming, bestG);
                        const m = rel(x?.multi, bestM);
                        return (
                          <td key={selected[i].id} className={`py-3.5 px-3 text-center align-top border-b border-r border-slate-200 dark:border-slate-800 ${
                            i === bestIdx ? 'bg-cyan-500/[0.05] dark:bg-cyan-400/[0.04]' : ''
                          }`}>
                            {x && (g != null || m != null) ? (
                              <div className="flex flex-col items-center gap-0.5">
                                <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">الألعاب</span>
                                {g != null ? (
                                  <span className={`font-black text-base ${g === 100 ? 'text-cyan-700 dark:text-cyan-400' : 'text-slate-900 dark:text-white'}`}>
                                    <span className="font-mono">{g}%</span>
                                    {g === 100 && local && <span className="text-amber-600 dark:text-amber-400 text-xs mr-1">★</span>}
                                  </span>
                                ) : <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">لم يُختبر</span>}
                                <span className="mt-1 text-xs font-semibold text-slate-600 dark:text-slate-400">
                                  التعدّد: {m != null ? <span className={`font-mono font-bold ${m === 100 && nM >= 2 ? 'text-cyan-700 dark:text-cyan-400' : 'text-slate-800 dark:text-slate-200'}`}>{m}%</span> : 'لم يُختبر'}
                                </span>
                              </div>
                            ) : (
                              <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">ليس في جدول المصدر</span>
                            )}
                          </td>
                        );
                      })}
                      {selected.length < 3 && <td className="border-b border-slate-200 dark:border-slate-800" data-filler style={{ borderRight: '1px dashed rgba(34,211,238,0.15)' }}></td>}
                    </tr>
                  );
                })()}

                {/* ===== الرفع بالذكاء الاصطناعي (الكروت) — lib/gpu-upscaling =====
                    التقنية وتوليد الإطارات وعدد الألعاب بمصدره. معلومةٌ لا نجمة:
                    «أفضل» لا تُقال إلّا من الاختبار الأعمى، وفي سطر الحكم. */}
                {cols.some((c) => c.upscaler) && (
                  <tr className="bg-cyan-500/[0.03]">
                    <th scope="row" className="sticky right-0 z-10 bg-white dark:bg-[#0F172A] text-right py-3.5 px-4 text-xs md:text-sm font-bold text-slate-600 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800 align-top">
                      الرفع بالذكاء الاصطناعي
                    </th>
                    {cols.map((c, i) => (
                      <td key={selected[i].id} className={`py-3.5 px-3 text-center align-top border-b border-r border-slate-200 dark:border-slate-800 ${
                        i === bestIdx ? 'bg-cyan-500/[0.05] dark:bg-cyan-400/[0.04]' : ''
                      }`}>
                        {c.upscaler ? (
                          <div className="flex flex-col items-center gap-0.5">
                            <span className={`font-black text-sm ${c.upscaler.ai ? 'text-slate-900 dark:text-white' : 'text-slate-600 dark:text-slate-400'}`} dir="ltr">{c.upscaler.tech}</span>
                            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                              {c.upscaler.ai ? 'بالذكاء الاصطناعي' : 'بلا ذكاء اصطناعي'}
                              {c.upscaler.frameGen ? ` · ${c.upscaler.frameGen}` : ' · بلا توليد إطارات'}
                            </span>
                            {c.upscaler.games && <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">{c.upscaler.games}</span>}
                            {c.upscaler.note && <span className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{c.upscaler.note}</span>}
                          </div>
                        ) : (
                          <span className="text-slate-600 dark:text-slate-400">—</span>
                        )}
                      </td>
                    ))}
                    {selected.length < 3 && <td className="border-b border-slate-200 dark:border-slate-800" data-filler style={{ borderRight: '1px dashed rgba(34,211,238,0.15)' }}></td>}
                  </tr>
                )}

                {/* ===== ضمان الشركة =====
                    من lib/series — ممّا تنشره الشركة، كما في صفحة القطعة. النجمة
                    للأطول: «مدى الحياة» فوق الكلّ، والمدى (٣ إلى ٦) بحدّه الأدنى. */}
                {cols.some((c) => c.series?.warranty) && (() => {
                  const years = cols.map((c) => {
                    const w = c.series?.warranty;
                    return !w ? null : w.lifetime ? Infinity : w.min;
                  });
                  const valid = years.filter((y): y is number => y != null);
                  const best = valid.length > 1 ? Math.max(...valid) : null;
                  const wins = best != null && !valid.every((y) => y === best)
                    ? years.map((y, i) => (y === best ? i : -1)).filter((i) => i >= 0) : [];
                  return (
                    <tr>
                      <th scope="row" className="sticky right-0 z-10 bg-white dark:bg-[#0F172A] text-right py-3.5 px-4 text-xs md:text-sm font-bold text-slate-600 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                        ضمان الشركة
                      </th>
                      {cols.map((c, i) => (
                        <td key={selected[i].id} className={`py-3.5 px-3 text-center text-xs md:text-sm font-black border-b border-r border-slate-200 dark:border-slate-800 ${
                          i === bestIdx ? 'bg-cyan-500/[0.05] dark:bg-cyan-400/[0.04] ' : ''
                        }${wins.includes(i) ? 'text-cyan-700 dark:text-cyan-400' : 'text-slate-900 dark:text-white'}`}>
                          {c.series?.warranty ? (
                            <>
                              {warrantyText(c.series.warranty)}
                              {wins.includes(i) && <span className="text-amber-600 dark:text-amber-400 mr-1">★</span>}
                            </>
                          ) : (
                            <span className="text-slate-600 dark:text-slate-400" title={c.series?.warrantyNote ?? 'لا رقم عندنا من صفحة الشركة — اسأل المتجر'}>—</span>
                          )}
                        </td>
                      ))}
                      {selected.length < 3 && <td className="border-b border-slate-200 dark:border-slate-800" data-filler style={{ borderRight: '1px dashed rgba(34,211,238,0.15)' }}></td>}
                    </tr>
                  );
                })()}

                {/* ===== ملاحظات معروفة =====
                    عددها ودرجتها في الصفّ، ونصّها في صفٍّ يُفتح تحته (notesOpen) —
                    بالنقر على أيّ خليّة، فتنفتح نصوص القطع كلّها متقابلة. */}
                {cols.some((c) => c.issues || c.variantNotes || c.series?.cleanTest) && (
                  <tr className="bg-cyan-500/[0.03]">
                    <th scope="row" className="sticky right-0 z-10 bg-white dark:bg-[#0F172A] text-right py-3.5 px-4 text-xs md:text-sm font-bold text-slate-600 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                      ملاحظات معروفة
                    </th>
                    {cols.map((c, i) => {
                      const id = selected[i].id;
                      const levels = [...new Set(c.series?.issues.map((x) => x.level) ?? [])];
                      const levelText = levels.map((l) => (l === 'official' ? 'رسميّة' : l === 'tested' ? 'من اختبار مستقلّ' : 'متداولة')).join(' و');
                      return (
                        <td key={id} className={`py-3.5 px-3 text-center text-xs font-bold border-b border-r border-slate-200 dark:border-slate-800 ${
                          i === bestIdx ? 'bg-cyan-500/[0.05] dark:bg-cyan-400/[0.04]' : ''
                        }`}>
                          {c.issues > 0 ? (
                            <button type="button" onClick={() => setNotesOpen((o) => !o)} aria-expanded={notesOpen} aria-controls="compare-notes"
                              className="inline-flex flex-col items-center gap-0.5 text-amber-700 dark:text-amber-400 hover:underline">
                              <span className="font-black">⚠️ {notesCount(c.issues)}</span>
                              <span className="font-semibold text-slate-600 dark:text-slate-400">{levelText} · {notesOpen ? 'أخفِها ▴' : 'اقرأها ▾'}</span>
                            </button>
                          ) : c.variantNotes > 0 ? (
                            <button type="button" onClick={() => setNotesOpen((o) => !o)} aria-expanded={notesOpen} aria-controls="compare-notes"
                              className="text-amber-700 dark:text-amber-400 hover:underline">
                              على نسخٍ معروضة هنا ملاحظات · {notesOpen ? 'أخفِها ▴' : 'اقرأها ▾'}
                            </button>
                          ) : c.series?.cleanTest ? (
                            /* «بلا ملاحظات» لا تُقال إلا عن اختبارٍ قُرئ — كما في صفحة القطعة؛
                               سلسلةٌ لم نجد لها اختباراً تبقى «—» لا «سليمة». والنقر يفتح مصدر الاختبار */
                            <button type="button" onClick={() => setNotesOpen((o) => !o)} aria-expanded={notesOpen} aria-controls="compare-notes"
                              className="text-emerald-700 dark:text-emerald-400 hover:underline">
                              ✓ اختبار مستقلّ بلا ملاحظات
                            </button>
                          ) : (
                            <span className="text-slate-600 dark:text-slate-400">—</span>
                          )}
                        </td>
                      );
                    })}
                    {selected.length < 3 && <td className="border-b border-slate-200 dark:border-slate-800" data-filler style={{ borderRight: '1px dashed rgba(34,211,238,0.15)' }}></td>}
                  </tr>
                )}

                {/* نصوص الملاحظات — متقابلةً تحت أعمدتها. data-noexport: صورة المقارنة
                    المصدَّرة تحمل العدد في الصفّ أعلاه، لا فقراتٍ تطيلها */}
                {notesOpen && (
                  <tr id="compare-notes" data-noexport>
                    <th scope="row" className="sticky right-0 z-10 bg-white dark:bg-[#0F172A] text-right py-4 px-4 align-top border-b border-slate-200 dark:border-slate-800">
                      <span className="block text-xs md:text-sm font-bold text-slate-600 dark:text-slate-400">نصّ الملاحظات</span>
                      <span className="block mt-1 text-xs font-normal text-slate-600 dark:text-slate-400 leading-relaxed">
                        راجعنا المصادر في <span dir="ltr" className="whitespace-nowrap">{ISSUES_CHECKED}</span>
                      </span>
                      <button type="button" onClick={() => setNotesOpen(false)} className="mt-2 text-xs font-bold text-cyan-700 dark:text-cyan-400 hover:underline">
                        أخفِها ▴
                      </button>
                    </th>
                    {cols.map((c, i) => (
                      <td key={selected[i].id} className={`py-4 px-3 align-top border-b border-r border-slate-200 dark:border-slate-800 ${
                        i === bestIdx ? 'bg-cyan-500/[0.05] dark:bg-cyan-400/[0.04]' : ''
                      }`}>
                        {c.category && (c.issues || c.variantNotes || c.series?.cleanTest)
                          ? <SeriesNotes part={selected[i]} category={c.category} offers={c.offers} />
                          : <span className="block text-center text-xs text-slate-600 dark:text-slate-400">لا ملاحظات عندنا عن هذه القطعة</span>}
                      </td>
                    ))}
                    {selected.length < 3 && <td className="border-b border-slate-200 dark:border-slate-800" data-filler style={{ borderRight: '1px dashed rgba(34,211,238,0.15)' }}></td>}
                  </tr>
                )}

                {/* صف السعر */}
                {(() => {
                  const { nums, winnerIdx } = priceRow();
                  return (
                    <tr>
                      <th scope="row" className="sticky right-0 z-10 bg-white dark:bg-[#0F172A] text-right py-4 px-4 text-sm font-black text-slate-900 dark:text-white">السعر</th>
                      {nums.map((p, i) => {
                        const delta = p && analysis.minPrice && p > analysis.minPrice ? p - analysis.minPrice : 0;
                        const cheapestName = analysis.cheapestIdx >= 0 ? selected[analysis.cheapestIdx]?.name : '';
                        return (
                        <td key={i} className={`py-4 px-3 text-center border-r border-slate-200 dark:border-slate-800 ${i === bestIdx ? 'bg-cyan-500/[0.05] dark:bg-cyan-400/[0.04]' : ''}`}>
                          {p ? (
                            <div className="flex flex-col items-center gap-1">
                              {/* النافدة: السعر رماديّ وتحته «آخر سعرٍ سُجّل» — لا يُقرأ سعرَ اليوم */}
                              <span className={`inline-flex items-center gap-1 whitespace-nowrap font-mono font-black text-base md:text-xl ${
                                cols[i].avail ? 'text-emerald-700 dark:text-emerald-400' : 'text-slate-600 dark:text-slate-400'
                              }`}>
                                {formatPrice(p)}
                                <RiyalIcon size="h-4 w-4" colorClass={cols[i].avail ? undefined : 'bg-slate-500 dark:bg-slate-400'} />
                                {winnerIdx.includes(i) && <span className="text-amber-600 dark:text-amber-400 text-xs">★</span>}
                              </span>
                              {/* السعر قبل الخصم + النسبة — على المتجر الأرخص فقط */}
                              {deals[i]?.pct > 0 && deals[i]?.listPrice && (
                                <span className="inline-flex items-center gap-1.5">
                                  <span className="font-mono text-xs font-bold text-slate-600 dark:text-slate-400 line-through" dir="ltr">
                                    {formatPrice(deals[i].listPrice)}
                                  </span>
                                  <span className="font-mono text-xs font-black text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/50 px-1.5 rounded-sm tabular-nums">
                                    ‎-{deals[i].pct}%
                                  </span>
                                </span>
                              )}
                              {delta > 0 && cheapestName && (
                                <span className="text-xs font-bold text-slate-600 dark:text-slate-400 leading-tight">
                                  أغلى بـ <span className="font-mono text-red-700 dark:text-red-400">{delta.toLocaleString('en-US')}</span> ريال من {cheapestName}
                                </span>
                              )}
                              {i === analysis.cheapestIdx && selected.length > 1 && (
                                <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">الأوفر</span>
                              )}
                              {!cols[i].avail ? (
                                <span className="text-xs font-bold text-amber-700 dark:text-amber-400 leading-tight">
                                  آخر سعرٍ سُجّل — نافدة الآن
                                </span>
                              ) : cols[i].stale && cols[i].age ? (
                                /* نفس عتبة صفحة القطعة (٢٤ ساعة) — دونها لا يُذكر العمر */
                                <span className="text-xs font-bold text-amber-700 dark:text-amber-400 leading-tight">
                                  آخر تحديث للسعر {cols[i].age}
                                </span>
                              ) : null}
                            </div>
                          ) : (
                            <span className="text-xs font-bold text-slate-600 dark:text-slate-400">لا سعر مسجّل</span>
                          )}
                        </td>
                        );
                      })}
                      {selected.length < 3 && <td data-filler style={{ borderRight: '1px dashed rgba(34,211,238,0.15)' }}></td>}
                    </tr>
                  );
                })()}

                {/* ===== وضع السعر =====
                    «هل فاتتني صفقة؟» — سعر اليوم من أدنى ما رُصد، من المتاجر البائعة
                    الآن وحدها. ⚠️ «عند أدنى سعر» تُكتب حين تصدق فقط (فرقٌ ٢٪ فأقل،
                    كما في صفحة القطعة)، وإلّا فالنسبة والرقم. */}
                {priceStats.some(Boolean) && (
                  <tr>
                    <th scope="row" className="sticky right-0 z-10 bg-white dark:bg-[#0F172A] text-right py-3.5 px-4 text-xs md:text-sm font-bold text-slate-600 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                      وضع السعر
                      <span className="block mt-0.5 text-xs font-normal text-slate-600 dark:text-slate-400">من أدنى ما رصدناه</span>
                    </th>
                    {selected.map((c, i) => {
                      const st = priceStats[i];
                      const pct = st && c.price > 0 ? pctAboveMin(c.price, st.min) : null;
                      return (
                        <td key={c.id} className={`py-3.5 px-3 text-center text-xs font-bold border-b border-r border-slate-200 dark:border-slate-800 ${
                          i === bestIdx ? 'bg-cyan-500/[0.05] dark:bg-cyan-400/[0.04]' : ''
                        }`}>
                          {!cols[i]?.avail ? (
                            <span className="text-slate-600 dark:text-slate-400">—</span>
                          ) : !st || pct == null ? (
                            <span className="text-slate-600 dark:text-slate-400">سجلٌّ قصير — لا حكم بعد</span>
                          ) : pct <= 2 ? (
                            <span className="text-emerald-700 dark:text-emerald-400">✓ عند أدنى سعر خلال {daysAr(st.days)} من المتابعة</span>
                          ) : (
                            <span className="flex flex-col items-center gap-0.5 text-slate-700 dark:text-slate-300">
                              <span>أعلى من أدناه بـ <span className="font-black text-red-700 dark:text-red-400">{pct}%</span></span>
                              <span className="font-semibold text-slate-600 dark:text-slate-400">
                                أدناه في {daysAr(st.days)} من المتابعة: <span className="font-mono" dir="ltr">{formatPrice(st.min)}</span> ريال
                              </span>
                            </span>
                          )}
                        </td>
                      );
                    })}
                    {selected.length < 3 && <td className="border-b border-slate-200 dark:border-slate-800" data-filler style={{ borderRight: '1px dashed rgba(34,211,238,0.15)' }}></td>}
                  </tr>
                )}

                {/* ===== تكلفة المنصّة (المعالجات) =====
                    المعالج + أرخص لوحةٍ متوفّرة تقبله. النجمة للأقلّ مجموعاً — وقد
                    تخالف نجمة السعر: معالجٌ أرخص بلوحةٍ أغلى. والتنبيهات تحت الرقم
                    لا في هامشٍ بعيد (lib/platform-cost). */}
                {platform.some(Boolean) && (() => {
                  const totals = plat.map((p) => p?.total ?? null);
                  const valid = totals.filter((n): n is number => n != null);
                  const best = valid.length > 1 ? Math.min(...valid) : null;
                  const allEqual = best != null && valid.every((n) => n === best);
                  return (
                    <tr>
                      <th scope="row" className="sticky right-0 z-10 bg-white dark:bg-[#0F172A] text-right py-3.5 px-4 text-xs md:text-sm font-bold text-slate-600 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800 align-top">
                        تكلفة المنصّة
                        <span className="block mt-0.5 text-xs font-normal text-slate-600 dark:text-slate-400">المعالج + لوحةٌ تقبله + مبرّدٌ إن لم يكن في علبته</span>
                      </th>
                      {selected.map((c, i) => {
                        const p = plat[i];
                        const win = p != null && p.total === best && !allEqual;
                        return (
                          <td key={c.id} className={`py-3.5 px-3 text-center align-top border-b border-r border-slate-200 dark:border-slate-800 ${
                            i === bestIdx ? 'bg-cyan-500/[0.05] dark:bg-cyan-400/[0.04]' : ''
                          }`}>
                            {!p ? (
                              <span className="text-xs font-bold text-slate-600 dark:text-slate-400">لا لوحة متوفّرة تقبله عندنا الآن</span>
                            ) : (
                              <div className="flex flex-col items-center gap-1">
                                <span className={`inline-flex items-center gap-1 whitespace-nowrap font-mono font-black text-sm md:text-lg ${win ? 'text-cyan-700 dark:text-cyan-400' : 'text-slate-900 dark:text-white'}`}>
                                  {formatPrice(Math.round(p.total))}
                                  <RiyalIcon size="h-3.5 w-3.5" colorClass={win ? 'bg-cyan-700 dark:bg-cyan-400' : 'bg-slate-900 dark:bg-white'} />
                                  {win && <span className="text-amber-600 dark:text-amber-400 text-xs">★</span>}
                                </span>
                                {p.own ? (
                                  /* لوحة جهاز الزائر تقبله: ثمنها لا يُدفع — هذا ما سيدفعه فعلاً */
                                  <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 leading-relaxed">
                                    ✓ لوحتك الحالية تقبله (<span dir="ltr">{rigBoard?.name}</span>) — ثمن اللوحة غير محسوب
                                  </span>
                                ) : (
                                  <>
                                    <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 leading-relaxed">
                                      + <Link href={`/components/${p.board.id}`} className="text-cyan-700 dark:text-cyan-400 hover:underline" dir="ltr">{p.board.brand} {p.board.name}</Link>
                                      {' '}(<span className="font-mono" dir="ltr">{formatPrice(Math.round(p.board.price))}</span> ريال)
                                    </span>
                                    <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                                      {[p.board.chipset, p.board.ramType && `ذاكرة ${p.board.ramType}`].filter(Boolean).join(' · ')}
                                      {p.options > 1 ? (
                                        <>
                                          {' · '}
                                          <button
                                            data-noexport
                                            type="button"
                                            onClick={() => setBoardsOpen(boardsOpen === c.id ? null : c.id)}
                                            aria-expanded={boardsOpen === c.id}
                                            className="font-bold text-cyan-700 dark:text-cyan-400 underline underline-offset-2 hover:no-underline"
                                          >
                                            {p.picked ? 'اخترتها' : 'الأرخص'} من {p.options === 2 ? 'لوحتين' : `${p.options} ${p.options <= 10 ? 'لوحات' : 'لوحة'}`} {boardsOpen === c.id ? '▴' : '▾'}
                                          </button>
                                        </>
                                      ) : ' · اللوحة الوحيدة المتوفّرة'}
                                    </span>
                                    {/* قائمة اللوحات التي تقبله — اختيارُ غيرها يغيّر المجموع والحكم معاً */}
                                    {boardsOpen === c.id && (
                                      <ul data-noexport className="mt-1 w-full max-h-64 overflow-y-auto text-right border border-slate-200 dark:border-slate-700 rounded-sm divide-y divide-slate-200 dark:divide-slate-800 bg-white dark:bg-slate-900">
                                        {p.boards.map((b) => {
                                          const on = b.id === p.board.id;
                                          return (
                                            <li key={b.id}>
                                              <button
                                                type="button"
                                                onClick={() => { setBoardChoice({ ...boardChoice, [c.id]: b.id }); setBoardsOpen(null); }}
                                                className={`w-full flex flex-col items-start md:flex-row md:items-center md:justify-between gap-0.5 md:gap-2 px-2.5 py-2 text-xs transition-colors ${on ? 'bg-cyan-500/10 text-cyan-800 dark:text-cyan-300 font-black' : 'text-slate-700 dark:text-slate-300 font-semibold hover:bg-slate-50 dark:hover:bg-slate-800'}`}
                                              >
                                                <span className="min-w-0 break-words text-left md:truncate" dir="ltr" title={`${b.brand} ${b.name}`}>{on ? '✓ ' : ''}{b.brand} {b.name}</span>
                                                <span className="shrink-0 font-mono" dir="ltr">
                                                  {b.chipset} · {formatPrice(Math.round(b.price))}
                                                  {(b.biosNote || b.entryHeavy) && <span className="font-sans text-amber-700 dark:text-amber-400" title={b.biosNote ? 'لوحة 600: تأكّد من تحديث BIOS' : 'اقتصاديّة: قد تحدّ أداءه'}> •</span>}
                                                </span>
                                              </button>
                                            </li>
                                          );
                                        })}
                                      </ul>
                                    )}
                                    {p.board.entryHeavy && (
                                      <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 leading-relaxed">لوحة اقتصاديّة: تدعمه رسمياً، وقد تحدّ أداءه تحت الحمل الطويل</span>
                                    )}
                                    {p.board.powerUnverified && (
                                      <span className="text-xs font-bold text-amber-700 dark:text-amber-400 leading-relaxed">⚠️ لوحة اقتصاديّة: لم نتحقّق من دعمها لقدرة هذا المعالج — راجع قائمة دعمها</span>
                                    )}
                                  </>
                                )}
                                {/* الـBIOS خارج فرعَي اللوحة: لوحة جهازه من جيل 600 تحتاجه كما تحتاجه المرشَّحة */}
                                {p.bios && (
                                  <span className="text-xs font-semibold text-amber-700 dark:text-amber-400 leading-relaxed">
                                    {p.own
                                      ? 'لوحتك من جيل 600: تعمل معه بعد تحديث BIOS — حدّثها قبل تركيب المعالج'
                                      : 'لوحة 600: تعمل معه بعد تحديث BIOS، وأغلب المعروض محدَّث — تأكّد من المتجر'}
                                  </span>
                                )}
                                {p.cooler ? (
                                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 leading-relaxed">
                                    + مبرّد مناسب تقديراً: <Link href={`/components/${p.cooler.id}`} className="text-cyan-700 dark:text-cyan-400 hover:underline" dir="ltr">{p.cooler.brand} {p.cooler.name}</Link>
                                    {' '}(<span className="font-mono" dir="ltr">{formatPrice(Math.round(p.cooler.price))}</span> ريال)
                                  </span>
                                ) : p.noCooler && (
                                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">بلا مبرّد — ولا مناسب متوفّر عندنا الآن ليُحسب</span>
                                )}
                              </div>
                            )}
                          </td>
                        );
                      })}
                      {selected.length < 3 && <td className="border-b border-slate-200 dark:border-slate-800" data-filler style={{ borderRight: '1px dashed rgba(34,211,238,0.15)' }}></td>}
                    </tr>
                  );
                })()}

                {/* صف القيمة الرقمية: يُظهر رقم "القيمة مقابل السعر" صراحةً
                    بدل الاكتفاء بذكر "أفضل قيمة" في الخلاصة. الأعلى أفضل. */}
                {/* ⚠️ لا للرام والتخزين واللوحة والكيس: مؤشّرٌ بالدرجة يتوّج غير ما يرشّحه
                    الحكم (lib/compare-verdict · kind) — ولها «ريال لكل جيجا/تيرا» أو السعر نفسه */}
                {selected.length > 1 && isBuildCategory(categoryName) && !['RAM', 'Storage', 'Motherboard', 'Case'].includes(categoryName) && selected.some((c) => c.performanceTier && c.price > 0) && (() => {
                  // نقيس القيمة كمؤشر نسبي 0–100 (الأعلى = أفضل قيمة)
                  const raw = selected.map(valueScore);
                  const validRaw = raw.filter((n): n is number => n != null);
                  const maxRaw = validRaw.length ? Math.max(...validRaw) : 0;
                  const idx = raw.map((s) => (s != null && maxRaw > 0 ? Math.round((s / maxRaw) * 100) : null));
                  let vWinners: number[] = [];
                  if (validRaw.length > 1) {
                    const best = Math.max(...validRaw);
                    vWinners = raw.map((n, i) => (n === best ? i : -1)).filter((i) => i >= 0);
                    if (vWinners.length === validRaw.length) vWinners = [];
                  }
                  return (
                    <tr className="bg-cyan-500/[0.03]">
                      <th scope="row" className="sticky right-0 z-10 bg-white dark:bg-[#0F172A] text-right py-3.5 px-4 text-xs md:text-sm font-bold text-slate-600 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                        القيمة مقابل السعر
                        <div className="mt-0.5 text-xs font-normal text-slate-600 dark:text-slate-400 leading-tight">
                          {platform.some(Boolean) ? 'بتكلفة المنصّة · ' : ''}مؤشر نسبي · الأعلى أفضل
                        </div>
                      </th>
                      {idx.map((score, i) => (
                        <td key={selected[i].id} className={`py-3.5 px-3 text-center border-b border-r border-slate-200 dark:border-slate-800 ${i === bestIdx ? 'bg-cyan-500/[0.05] dark:bg-cyan-400/[0.04]' : ''}`}>
                          {score != null ? (
                            <span className="inline-flex items-center gap-1 font-mono font-black text-base text-slate-900 dark:text-white">
                              {vWinners.includes(i) && <span className="text-amber-600 dark:text-amber-400 text-xs">★</span>}
                              {score}
                              <span className="text-xs font-normal text-slate-600 dark:text-slate-400">/100</span>
                            </span>
                          ) : (
                            <span className="text-slate-600 dark:text-slate-400">—</span>
                          )}
                        </td>
                      ))}
                      {selected.length < 3 && <td className="border-b border-slate-200 dark:border-slate-800" data-filler style={{ borderRight: '1px dashed rgba(34,211,238,0.15)' }}></td>}
                    </tr>
                  );
                })()}

                {/* ===== صف الشراء ===== */}
                <tr data-noexport className="bg-slate-50/60 dark:bg-slate-900/30">
                  <th scope="row" className="sticky right-0 z-10 bg-white dark:bg-[#0F172A] text-right py-4 px-4 text-sm font-black text-slate-900 dark:text-white border-t border-slate-200 dark:border-slate-800 align-top">
                    الشراء
                    <div className="mt-1 text-xs font-normal text-slate-600 dark:text-slate-400 leading-tight">
                      روابط أفلييت
                    </div>
                  </th>
                  {selected.map((c, i) => (
                    <td
                      key={c.id}
                      className={`py-4 px-3 border-t border-r border-slate-200 dark:border-slate-800 align-top ${
                        i === bestIdx ? 'bg-cyan-500/[0.05] dark:bg-cyan-400/[0.04]' : ''
                      }`}
                    >
                      <BuyCell component={c} />
                    </td>
                  ))}
                  {selected.length < 3 && (
                    <td
                      className="border-t border-slate-200 dark:border-slate-800"
                      data-filler style={{ borderRight: '1px dashed rgba(34,211,238,0.15)' }}
                    ></td>
                  )}
                </tr>
              </tbody>
            </table>
          </div>
          <AffiliateDisclosure className="mt-3" />

        {/* ===== الحكم — سطرٌ لأغلب الناس، وبطاقةٌ لكلّ قطعة (lib/compare-verdict) ===== */}
        {(verdict.pick || verdict.empty) && (
          <div id="verdict" className="scroll-mt-24 relative mt-8 bg-white/70 dark:bg-[#0F172A]/50 backdrop-blur-sm border-t-2 border-t-cyan-500 border-x border-b border-slate-200 dark:border-slate-800 rounded-sm p-5 md:p-6 shadow-sm animate-fade-up">
            <div className="absolute top-0 right-0 w-0 h-0 border-t-[14px] border-t-cyan-500/60 border-l-[14px] border-l-transparent pointer-events-none"></div>
            <h2 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2 mb-4">
              <span className="w-1.5 h-7 bg-gradient-to-b from-cyan-400 to-blue-500 rounded-full shadow-[0_0_10px] shadow-cyan-500/40"></span>
              الحكم
            </h2>

            {/* ترشيحنا — أسطرٌ قصيرة بعناوين، لا فقرةٌ واحدة (lib/compare-verdict) */}
            <div className="mb-5 p-4 rounded-sm border border-cyan-500/40 bg-cyan-500/[0.06]">
              {verdict.empty ? (
                <p className="text-sm md:text-[15px] font-bold text-slate-900 dark:text-white leading-relaxed">{verdict.empty}</p>
              ) : (
                <div className="text-sm leading-relaxed">
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <span className="font-bold text-slate-600 dark:text-slate-400">ترشيحنا</span>
                    <span className="font-black text-base md:text-lg text-slate-900 dark:text-white" dir="ltr">{verdict.pick}</span>
                    {verdict.price != null && (
                      <span className="font-bold text-slate-700 dark:text-slate-300">
                        — <span className="font-mono">{Math.round(verdict.price).toLocaleString('en-US')}</span> ريال{verdict.priceNote && <span className="font-semibold text-slate-600 dark:text-slate-400"> ({verdict.priceNote})</span>}
                      </span>
                    )}
                  </div>

                  {verdict.lead && <p className="mt-2 font-bold text-slate-900 dark:text-white">{verdict.lead}</p>}
                  {verdict.feel && <p className="mt-0.5 font-semibold text-slate-700 dark:text-slate-300">{verdict.feel}</p>}

                  {verdict.options.length > 0 && (
                    <ul className="mt-3 space-y-1.5">
                      {verdict.options.map((o, k) => (
                        <li key={k} className="font-semibold text-slate-800 dark:text-slate-200">{o}</li>
                      ))}
                    </ul>
                  )}

                  {verdict.summary && (
                    <p className="mt-3 pt-3 border-t border-cyan-500/20 font-black text-slate-900 dark:text-white">
                      الخلاصة: {verdict.summary}.
                    </p>
                  )}
                  {verdict.ai && (
                    <p className="mt-2 font-semibold text-slate-800 dark:text-slate-200">
                      الذكاء الاصطناعي: {verdict.ai}
                      {/48% مقابل 15%/.test(verdict.ai) && (
                        <> — <a href={UPSCALING_SOURCES.blindTest.url} target="_blank" rel="noopener noreferrer" className="underline text-cyan-700 dark:text-cyan-400">المصدر</a></>
                      )}
                    </p>
                  )}
                  {verdict.watch && <p className="mt-2 font-semibold text-amber-800 dark:text-amber-300">السعر: {verdict.watch}</p>}
                  {verdict.outNote && <p className="mt-2 font-semibold text-slate-700 dark:text-slate-300">{verdict.outNote}</p>}
                  {verdict.footnote && <p className="mt-3 text-xs text-slate-600 dark:text-slate-400">{verdict.footnote}</p>}
                </div>
              )}
            </div>

            <div className={`grid grid-cols-1 md:grid-cols-2 ${selected.length === 3 ? 'lg:grid-cols-3' : ''} gap-3`}>
              {verdict.cards.map((card, i) => (
                <div key={selected[i].id} className={`relative p-4 rounded-sm border overflow-hidden ${
                  i === pickIdx
                    ? 'border-cyan-600 dark:border-cyan-400 bg-cyan-500/[0.07] dark:bg-cyan-400/[0.06]'
                    : 'border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-900/30'
                }`}>
                  {/* شريط لون العمود — يربط البطاقة بعمودها في الجدول والرسم */}
                  <span className="absolute top-0 bottom-0 right-0 w-[3px]" style={{ backgroundColor: SERIES_COLORS[i % SERIES_COLORS.length] }}></span>
                  {i === pickIdx && (
                    <div className="mb-2 inline-flex items-center gap-1 text-xs font-black text-cyan-900 dark:text-cyan-200 bg-cyan-500/15 border border-cyan-600/50 dark:border-cyan-400/50 rounded-sm px-2 py-0.5">
                      ★ ترشيحنا
                    </div>
                  )}
                  <div className="text-[13px] font-black text-slate-900 dark:text-white leading-snug" dir="ltr" style={{ textAlign: 'right' }}>
                    {selected[i].name}
                  </div>
                  <ul className="mt-2.5 space-y-1.5">
                    {card.pros.map((t) => (
                      <li key={t} className="flex gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200 leading-relaxed">
                        <span className="text-emerald-700 dark:text-emerald-400 font-black shrink-0" aria-label="ميزة">✓</span>{t}
                      </li>
                    ))}
                    {card.cons.map((t) => (
                      <li key={t} className="flex gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 leading-relaxed">
                        <span className="text-rose-700 dark:text-rose-400 font-black shrink-0" aria-label="عيب">✗</span>{t}
                      </li>
                    ))}
                  </ul>
                  {cols[i]?.issues > 0 && (
                    <button
                      type="button"
                      onClick={() => { setNotesOpen(true); setTimeout(() => [...document.querySelectorAll<HTMLElement>('#compare-notes')].find((el) => el.offsetParent)?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 50); }}
                      className="mt-2 text-xs font-bold text-cyan-700 dark:text-cyan-400 hover:underline"
                    >
                      اقرأ الملاحظات ↑
                    </button>
                  )}
                  {card.chooseIf && (
                    <p className="mt-3 pt-2.5 border-t border-slate-200 dark:border-slate-800 text-xs font-bold text-cyan-800 dark:text-cyan-300">
                      اخترها إذا: {card.chooseIf}
                    </p>
                  )}
                  {/* زرّ الاعتماد على المرشَّح وحده — القرار اتُّخذ هنا، فلا يصعد الزائر لرأس الجدول */}
                  {i === pickIdx && (
                    <button
                      type="button"
                      data-noexport
                      onClick={() => setBuildTarget(selected[i])}
                      className="mt-3 w-full flex items-center justify-center gap-1.5 py-2 px-2 border border-cyan-600/60 dark:border-cyan-400/50 text-cyan-800 dark:text-cyan-300 hover:bg-cyan-600 hover:text-white hover:border-cyan-600 rounded-sm transition-all active:scale-[0.98] text-xs font-black"
                    >
                      <svg className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                      </svg>
                      استخدم في تجميعتي
                    </button>
                  )}
                </div>
              ))}
            </div>

          </div>
        )}

        {/* ===== مقارنة تاريخ الأسعار ===== */}
        {selected.length >= 2 && (
          <ComparePriceHistory
            history={history}
            labels={selected.map((c) => ({ id: c.id, name: c.name, brand: c.brand }))}
          />
        )}

          </div>{/* /منطقة التصدير */}
          </>
        )}

        {/* ===== ملاحظة ختامية ===== */}
        {selected.length >= 2 && (
          <div className="text-center mt-8">
            <p className="text-xs text-slate-600 dark:text-slate-400 flex items-center justify-center gap-2">
              <span className="text-amber-600 dark:text-amber-400">★</span>
              يشير إلى الأفضل في هذا الصف · العمود المميّز هو أفضل قيمة · اسحب الأعمدة أو استخدم الأسهم لإعادة الترتيب
            </p>
          </div>
        )}

        {/* ===== اقترح قطعة ناقصة ===== */}
        <SuggestPartCard source="compare" className="mt-10 max-w-2xl mx-auto" />

      </div>

      {/* ===== نافذة اختيار القطعة ===== */}
      {pickerOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4"
          onClick={() => setPickerOpen(false)}
        >
          <div
            className="bg-white dark:bg-[#0F172A] border-t-2 border-t-cyan-500 border-x border-b border-slate-200 dark:border-slate-800 rounded-sm w-full max-w-2xl max-h-[80vh] flex flex-col shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* رأس النافذة */}
            <div className="p-5 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-black text-slate-900 dark:text-white">
                  {activeCategoryId ? `اختر قطعة من فئة ${catMeta(categoryName).label}` : 'اختر أول قطعة'}
                </h3>
                <button
                  onClick={() => setPickerOpen(false)}
                  aria-label="إغلاق"
                  className="w-8 h-8 flex items-center justify-center text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-sm transition-colors"
                >
                  ✕
                </button>
              </div>

              {/* فلترة الفئة (فقط عند بدء مقارنة جديدة) */}
              {!activeCategoryId && (
                <select
                  value={pickerCategory}
                  onChange={(e) => setPickerCategory(e.target.value)}
                  className="w-full mb-3 bg-slate-50 dark:bg-[#0B1120] border border-slate-200 dark:border-slate-700 rounded-sm py-2.5 px-3 text-sm font-bold text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-cyan-500/30 focus:border-cyan-500 outline-none"
                >
                  <option value="">كل الفئات</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>{catMeta(cat.name).label}</option>
                  ))}
                </select>
              )}

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="ابحث باسم القطعة أو الشركة..."
                autoFocus
                className="w-full bg-slate-50 dark:bg-[#0B1120] border border-slate-200 dark:border-slate-700 rounded-sm py-2.5 px-3 text-sm font-medium text-slate-800 dark:text-slate-200 placeholder:text-slate-400 focus:ring-2 focus:ring-cyan-500/30 focus:border-cyan-500 outline-none"
              />
            </div>

            {/* قائمة القطع */}
            <div className="overflow-y-auto flex-1 p-3">
              {pickerList.length === 0 ? (
                <p className="text-center py-10 text-sm text-slate-500 font-medium">لا توجد نتائج مطابقة.</p>
              ) : (
                <div className="space-y-1.5">
                  {pickerList.map((c: Comp) => {
                    /* التوفّر والخصم قبل الإضافة لا بعدها — كان المستخدم
                       يضيف قطعة نافدة ثم يكتشف ذلك في الجدول. */
                    const avail = isAvailable(c);
                    const deal = offerDeal(c);
                    return (
                    <button
                      key={c.id}
                      onClick={() => addComponent(c.id)}
                      className="w-full flex items-center gap-3 p-2.5 rounded-sm hover:bg-cyan-50 dark:hover:bg-cyan-950/20 border border-transparent hover:border-cyan-500/30 transition-colors text-right group"
                    >
                      <div className="relative w-12 h-12 bg-white rounded-sm shrink-0 flex items-center justify-center p-1 border border-slate-100 dark:border-slate-800">
                        <img
                          src={productImage(c.imageUrl)}
                          alt={c.name}
                          loading="lazy"
                          className="max-w-full max-h-full object-contain mix-blend-multiply"
                        />
                        {deal.pct > 0 && (
                          <span className="absolute -top-1 -right-1 bg-rose-500 text-white text-[12px] font-black px-1 rounded-sm font-mono tabular-nums shadow-sm">
                            ‎-{deal.pct}%
                          </span>
                        )}
                      </div>
                      <div className="flex-1 overflow-hidden">
                        <div className={`font-mono text-xs font-black uppercase ${brandColor(c.brand)}`}>{c.brand}</div>
                        <div className="text-sm font-bold text-slate-900 dark:text-white truncate group-hover:text-cyan-600 dark:group-hover:text-cyan-400 transition-colors">
                          {c.name}
                        </div>
                        {!avail && (
                          <div className="font-mono text-xs font-black text-amber-600 dark:text-amber-500 mt-0.5">
                            ⚠ غير متوفر حالياً
                          </div>
                        )}
                      </div>
                      {c.price > 0 && (
                        <span className="flex flex-col items-end shrink-0">
                          <span className={`font-mono font-black text-sm flex items-center gap-1 ${avail ? 'text-emerald-700 dark:text-emerald-400' : 'text-slate-600 dark:text-slate-400'}`}>
                            {formatPrice(c.price)}
                            <RiyalIcon size="h-3 w-3" colorClass={avail ? 'bg-emerald-600 dark:bg-emerald-400' : 'bg-slate-400'} />
                          </span>
                          {deal.pct > 0 && deal.listPrice && (
                            <span className="font-mono text-xs font-bold text-slate-600 dark:text-slate-400 line-through" dir="ltr">
                              {formatPrice(deal.listPrice)}
                            </span>
                          )}
                        </span>
                      )}
                    </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* تذييل النافذة */}
            <div className="p-3 border-t border-slate-200 dark:border-slate-800 text-center">
              <p className="text-xs text-slate-400">
                {picker.total > pickerList.length
                  ? `يُعرض ${pickerList.length} من ${picker.total} — ابحث لتضييق النتائج`
                  : `${picker.total} قطعة متاحة`}
                {' · المقارنة داخل نفس الفئة فقط'}
              </p>
            </div>
          </div>
        </div>
      )}

    {/* ===== نافذة: استخدم في تجميعتي ===== */}
      {buildTarget && (
        <UseInBuildModal
          component={buildTarget}
          onClose={() => setBuildTarget(null)}
        />
      )}

    </div>
  );
}