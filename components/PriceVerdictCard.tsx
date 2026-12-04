/* ============ «هل السعر زين الحين؟» — بطاقة الحكم في صفحة القطعة ============
 *
 * حكمٌ بكلمة + جملةٌ بالرقم + خطّ سعرٍ صغير + الأدنى/الأعلى، ورابطٌ للرسم الكامل.
 * كان الحكم سطراً بجانب السعر الكبير والرسمُ الذي يثبته في آخر الصفحة (نموذج «ج» 2026-12-04).
 *
 * ⚠️ الأرقام من lib/price-stats-core · liveStats (المتاجر البائعة الآن) والخطّ من سلسلة «الأرخص»
 *    نفسها التي يرسمها PriceChart — فلا يقول الخطّ الصغير شيئاً يخالفه الكبير.
 * ⚠️ والعتبات: ≤٢٪ فوق الأدنى «ممتاز»، ≤١٠٪ «معقول»، وما فوقها «أغلى من المعتاد» — بلا أحمر:
 *    السعر الأعلى ليس خطأً، والقرار للمشتري.
 */
import { pctAboveMin, daysAr, type PriceStats } from '../lib/price-stats-core';

function Sparkline({ values, height = 56 }: { values: (number | null)[]; height?: number }) {
  const vals = values.filter((v): v is number => v != null);
  if (vals.length < 2) return null;
  const W = 300, H = height, pad = 4;
  const min = Math.min(...vals), max = Math.max(...vals), span = max - min || 1;
  const pts = vals.map((v, i) => [pad + (i / (vals.length - 1)) * (W - 2 * pad), pad + (1 - (v - min) / span) * (H - 2 * pad)]);
  const d = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  const [lx, ly] = pts[pts.length - 1];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ height }} preserveAspectRatio="none" aria-hidden>
      <defs>
        {/* userSpaceOnUse: سعرٌ ثابت يرسم خطّاً أفقيّاً ارتفاعه صفر، فيختفي التدرّج بوحدات الشكل */}
        <linearGradient id="verdict-line" x1="0" x2={W} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#6366f1" /><stop offset="1" stopColor="#06b6d4" />
        </linearGradient>
        <linearGradient id="verdict-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#06b6d4" stopOpacity="0.25" /><stop offset="1" stopColor="#06b6d4" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`${d} L${W - pad},${H} L${pad},${H} Z`} fill="url(#verdict-fill)" />
      <path d={d} fill="none" stroke="url(#verdict-line)" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
      <circle cx={lx} cy={ly} r="4" fill="#06b6d4" />
    </svg>
  );
}

export default function PriceVerdictCard({
  stats,
  now,
  series,
  className = '',
}: {
  stats: PriceStats | null;
  /** السعر المعروض الآن (أرخص عرضٍ متوفّر) */
  now: number;
  /** أرخص سعرٍ متوفّر يوميّاً — loadPriceChart().low */
  series?: (number | null)[];
  className?: string;
}) {
  if (!stats || !(now > 0)) return null;
  const pct = pctAboveMin(now, stats.min);
  const good = pct <= 2;
  const fair = !good && pct <= 10;
  const word = good ? 'سعر ممتاز الحين' : fair ? 'سعر معقول' : 'أغلى من المعتاد';
  const tone = good ? 'text-emerald-600 dark:text-emerald-400' : fair ? 'text-cyan-700 dark:text-cyan-400' : 'text-amber-600 dark:text-amber-400';
  return (
    <section aria-labelledby="price-verdict" className={`rounded-sm border border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-900/40 p-4 ${className}`}>
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="price-verdict" className="text-[13px] font-black text-slate-900 dark:text-white">هل السعر زين الحين؟</h2>
        <span className={`text-[15px] font-black ${tone}`}>{word}</span>
      </div>
      <p className="mt-1 text-[12.5px] font-semibold text-slate-600 dark:text-slate-300 leading-relaxed">
        {good
          ? <>عند أدنى ما رصدناه خلال {daysAr(stats.days)} من المتابعة.</>
          : <>أعلى من أدنى سعر رصدناه بـ<b>{pct}%</b> خلال {daysAr(stats.days)} من المتابعة.</>}
      </p>
      {series && <div className="mt-3"><Sparkline values={series} /></div>}
      <div className="mt-1 flex justify-between gap-2 text-[11.5px] font-bold text-slate-500 dark:text-slate-400 font-mono">
        <span>الأدنى <span className="text-emerald-600 dark:text-emerald-400">{Math.round(stats.min).toLocaleString('en-US')}</span></span>
        <a href="#price-history" className="font-sans text-cyan-700 dark:text-cyan-400 underline underline-offset-2">الرسم الكامل ↓</a>
        <span>الأعلى {Math.round(stats.max).toLocaleString('en-US')}</span>
      </div>
    </section>
  );
}
