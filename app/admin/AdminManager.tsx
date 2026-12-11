'use client';

import { useState, useEffect, type ReactNode } from 'react';
import Link from 'next/link';
import { addComponent, deleteComponent, addNews, deleteNews, updateComponent, updateNews } from './actions';
import toast from 'react-hot-toast';
import MentionTextarea from '../../components/MentionTextarea';
import GenerateDescriptionButton from '../../components/GenerateDescriptionButton';
import NewsAgentPanel from '../../components/NewsAgentPanel';
import UpdatePricesButton from './UpdatePricesButton';
import UpdateSingleButton from './components/UpdateSingleButton';
import CronControlToggle from './components/CronControlToggle';
import type { CronSource } from '../../lib/cron-settings';
import ManualUpdateButton from "./components/ManualUpdateButton";
import UpdateStaleButton from "./components/UpdateStaleButton";
import ProxyHealthPanel from "./components/ProxyHealthPanel";
import { NEEDS_TDP } from '../../lib/component-draft';
import type { ProxyStatus } from "../../lib/proxy-stats";
import AdminNav from './AdminNav';
import BackToMenuButton from './BackToMenuButton';
import StoreFieldsGroup from './StoreFieldsGroup';
import ScrapeStatusBadge, { isStale } from './ScrapeStatusBadge';
import { fixableByScrape } from '../../lib/price-staleness';
import { levelWord } from '../../lib/perf-rating';
import { storeVars, type StoreInfo } from '../../lib/stores';
import { specLabel } from '../../lib/spec-labels';
import { SPEC_SCHEMA, FEATURES_KEY, NOTES_KEY, SPEC_NOTES_KEY, readFeatures, readNotes, readSpecNotes } from '../../lib/spec-schema';
import { fieldMeta } from '../../lib/spec-fields';

/* ⚠️ حُذفت من هنا `categoryFieldsMap` — خريطةُ حقولٍ **ثالثة** مستقلّة عن
   `lib/spec-schema.ts`، وقد افترقتا: المعالج يوجب ٧ حقول وتعرض ٤، والكرت
   يوجب ٨ وتعرض ٢، والكيس يوجب ٦ وتعرض ٢ — وثلاثةٌ من نواقصه مفاتيح توافق.

   فكانت كل قطعة تُضاف من اللوحة تولد ناقصة، ونسدّ النقص بسكربتات بعدها.
   الكتالوج بلغ صفر نقص، واللوحة تعيده من الباب الخلفي.

   والحقول الآن تُشتقّ من المخطّط، وشكلُ كلٍّ منها من `lib/spec-fields.ts`. */

/** حالة التحديث الآلي كما تعيدها getCronStatus */
type CronStatus = { enabled: boolean; updatesPerDay: number; lastRunAt: Date | string | null; source?: CronSource };

export default function AdminManager({ categories, components, news, cronStatus, proxyStatus, settings = {}, stores = [], newRequests = 0, newStoreApps = 0, children }: { categories: any[], components: any[], news: any[], cronStatus: CronStatus, proxyStatus?: ProxyStatus, settings?: Record<string, string>, stores?: StoreInfo[], newRequests?: number, newStoreApps?: number, /** الرأس ولوحات التنبيه — تُعرض أعلى عمود المحتوى بجانب الشريط */ children?: ReactNode }) {
  const [activeTab, setActiveTab] = useState<'components' | 'news' | 'affiliates'>('components');
  
  const [editingComponent, setEditingComponent] = useState<any>(null);
  const [editingNews, setEditingNews] = useState<any>(null);

  const [specs, setSpecs] = useState<Record<string, string>>({});
  /* ⚠️ حلّت محلّ specKey/specValue: كان النموذج يقبل أي زوج مفتاح/قيمة،
     وهو البابُ الذي دخلت منه handles وcoolingModes وstorage — مفاتيحُ على
     قطعةٍ واحدة قضينا يوماً في تنظيفها. الآن جملةٌ حرّة تنضمّ إلى features،
     بلا مفتاحٍ يُخترع. */
  const [featureText, setFeatureText] = useState('');
  const [features, setFeatures] = useState<string[]>([]);
  /* الملاحظات: تحفّظ لا ميزة. حالتها منفصلة عن المزايا عمداً — خلطهما في
     حقل واحد يعني أن المحرّر يقرّر المعنى بنبرة الجملة، والقارئ يخسر
     الفرق بين ما يُغري وما يُنبّه. */
  const [noteText, setNoteText] = useState('');
  const [notes, setNotes] = useState<string[]>([]);
  /* شرحُ قيمةٍ بعينها (specs.specNotes) — يُحرَّر تحت حقله، ويظهر في صفحة
     القطعة نجمةً جنب القيمة وشرحاً تحت سطرها. حالةٌ منفصلة كي لا يدخل
     كائنُها محرّرَ المواصفات حقلاً */
  const [specNotes, setSpecNotes] = useState<Record<string, string>>({});
  /* حقولٌ فُتحت خانة شرحها ولم يُكتب فيها بعد */
  const [noteOpen, setNoteOpen] = useState<Record<string, boolean>>({});
  const setSpecNote = (key: string, text: string) => {
    const next = { ...specNotes };
    if (text === '') delete next[key]; else next[key] = text;
    setSpecNotes(next);
  };
  const [missingWarn, setMissingWarn] = useState<string[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState('');
  const [selectedCategoryName, setSelectedCategoryName] = useState('');

  // متغيرات الفلترة والبحث
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('ALL');
  // فلتر المتجر: يعرض القطع التي لها رابط ذلك المتجر (لإدارة روابط العمولة)
  const [filterStore, setFilterStore] = useState<string>('ALL');
  // عرض المتأخّرة فقط — للوصول السريع لما لم يُفحص
  const [onlyStale, setOnlyStale] = useState(false);

  useEffect(() => {
    const catName = categories.find(c => c.id.toString() === selectedCategoryId)?.name || '';
    setSelectedCategoryName(catName);
  }, [selectedCategoryId, categories]);

  /* ============ الحقول من المخطّط ============
     أربع مجموعات بترتيب الإلزام. `compat` أوّلاً لأن خطأها يبني تجميعةً
     لا تُركَّب — والباقي يُنقص عرضاً لا يكسر بناءً. */
  const schema = SPEC_SCHEMA[selectedCategoryName];
  const groups = schema
    ? ([
        { key: 'compat', title: '🔒 مفاتيح التوافق', note: 'يقرؤها محرّك الفحص — إلزامية', keys: schema.compat, required: 'block' },
        { key: 'compare', title: '📊 حقول المقارنة', note: 'تظهر في الجدول والمقارنة — إلزامية', keys: schema.compare, required: 'warn' },
        { key: 'conditional', title: '○ مشروطة', note: 'تُملأ إن انطبقت — وفراغها يعني «لا يوجد»', keys: schema.conditional, required: 'none' },
        /* كانت غائبةً عن اللوحة كلّها: قيمها محفوظة وتظهر في صفحة القطعة،
           لكن لا خانة تُرى أو تُعدَّل (مثل «ضغط DSC» في الشاشات) */
        { key: 'undecided', title: '➕ تفاصيل إضافية', note: 'تظهر في جدول صفحة القطعة — ليست إلزامية', keys: schema.undecided, required: 'none' },
      ] as const)
    : [];

  const missingOf = (keys: readonly string[]) =>
    keys.filter((k) => String(specs[k] ?? '').trim() === '');

  const blockingMissing = schema ? missingOf(schema.compat) : [];
  const warnMissing = schema ? missingOf(schema.compare) : [];

  const handleAddFeature = (e: React.MouseEvent) => {
    e.preventDefault();
    const t = featureText.trim();
    if (t && !features.includes(t)) setFeatures([...features, t]);
    setFeatureText('');
  };

  const handleRemoveFeature = (f: string, e: React.MouseEvent) => {
    e.preventDefault();
    setFeatures(features.filter((x) => x !== f));
  };

  const handleAddNote = (e: React.MouseEvent) => {
    e.preventDefault();
    const t = noteText.trim();
    if (t && !notes.includes(t)) setNotes([...notes, t]);
    setNoteText('');
  };

  const handleRemoveNote = (n: string, e: React.MouseEvent) => {
    e.preventDefault();
    setNotes(notes.filter((x) => x !== n));
  };


  const startEditComponent = (comp: any) => {
    setEditingComponent(comp);
    setSelectedCategoryId(comp.categoryId);
    const raw = { ...(comp.specs || {}) };
    setFeatures(readFeatures(raw));
    setNotes(readNotes(raw));
    setSpecNotes(readSpecNotes(raw));
    setNoteOpen({});
    delete raw[FEATURES_KEY];
    delete raw[NOTES_KEY];
    delete raw[SPEC_NOTES_KEY];
    setSpecs(raw);
    setMissingWarn([]);
    
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const startEditNews = (n: any) => {
    setEditingNews(n);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEdit = () => {
    setEditingComponent(null);
    setEditingNews(null);
    setSelectedCategoryId('');
    setSpecs({});
    setFeatures([]);
    setNotes([]);
    setSpecNotes({});
    setNoteOpen({});
    setNoteText('');
    setFeatureText('');
    setMissingWarn([]);
  };

  const handleComponentSubmit = async (formData: FormData) => {
    /* ⚠️ مفاتيح التوافق تمنع الحفظ، وحقول المقارنة تحذّر فقط.
       والفرق مقصود: `psuFormFactor` فارغاً يعني للمحرّك «اقبل كل مزوّد»
       — أي أن نقصه **يغيّر سلوك الفحص** لا العرض. أمّا `includedFans`
       فنقصه صفٌّ فارغ في جدول. فلا يُسدّ الباب أمام قطعةٍ عاجلة بسبب
       مواصفةٍ وصفية. */
    if (blockingMissing.length > 0) {
      setMissingWarn(blockingMissing);
      toast.error(`لا يمكن الحفظ — ينقص مفتاح توافق: ${blockingMissing.map(specLabel).join('، ')}`);
      return;
    }
    setMissingWarn([]);
    const loadingToast = toast.loading('جاري الحفظ...');
    try {
      if (editingComponent) {
        await updateComponent(formData);
        toast.success('تم تعديل بيانات القطعة بنجاح', { id: loadingToast });
      } else {
        await addComponent(formData);
        toast.success('تمت إضافة القطعة بنجاح', { id: loadingToast });
      }
      cancelEdit();
    } catch (error) {
      toast.error('حدث خطأ أثناء الحفظ', { id: loadingToast });
    }
  };

  const handleNewsSubmit = async (formData: FormData) => {
    const loadingToast = toast.loading('جاري الحفظ...');
    try {
      if (editingNews) {
        await updateNews(formData);
        toast.success('تم تعديل الخبر بنجاح', { id: loadingToast });
      } else {
        await addNews(formData);
        toast.success('تمت إضافة الخبر بنجاح', { id: loadingToast });
      }
      cancelEdit();
    } catch (error) {
      toast.error('حدث خطأ أثناء الحفظ', { id: loadingToast });
    }
  };

  /* هل للقطعة رابط في هذا المتجر؟ من العروض — فالفلتر يشمل أي متجر يُضاف */
  const hasStoreUrl = (comp: any, storeId: string) =>
    (comp.offers || []).some((o: any) => o.storeId === storeId && o.url && String(o.url).length > 12);

  const filteredComponents = components.filter(comp => {
    const matchesSearch =
      comp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      comp.brand.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === 'ALL' || comp.categoryId === filterCategory;
    const matchesStore = filterStore === 'ALL' || hasStoreUrl(comp, filterStore);
    if (onlyStale && !isStale(comp)) return false;
    return matchesSearch && matchesCategory && matchesStore;
  });

  // عدّادات المتاجر لأزرار الفلتر — صفّ لكل متجر مفعّل
  const storeCounts: Record<string, number> = Object.fromEntries(
    stores.map((st) => [st.id, components.filter((c) => hasStoreUrl(c, st.id)).length]),
  );

  /* مؤشّرات صحّة التحديث — تجيب سؤال «هل كل القطع تتحدّث؟» بنظرة واحدة */
  const staleCount = components.filter((c) => isStale(c)).length;
  /* ما يصلحه السحب منها — عدّاد زرّ «حدّث المتأخّرة فقط» (والباقي سعرُه يدويّ) */
  const staleFixable = components.filter((c) => isStale(c) && fixableByScrape(c)).length;
  const failingCount = components.filter((c) =>
    (c.offers || []).some((o: any) => o.url && o.lastError),
  ).length;

  /* متجر بروابط تتبّع مولَّدة: كم قطعة بلا رابط — يقيس تقدّم عملك */
  const deepStore = stores.find((st) => st.usesDeepLinks && filterStore === st.id);
  const deepMissingLink = deepStore
    ? components.filter(
        (c) =>
          hasStoreUrl(c, deepStore.id) &&
          !(c.offers || []).find((o: any) => o.storeId === deepStore.id)?.affiliateUrl,
      ).length
    : 0;

  return (
    /* الشريط يميناً بجانب الجزء العلويّ وحده (الرأس والمؤشّرات والأسعار)،
       والمحتوى الطويل — النموذج والجدول — يمتدّ بعرض الصفحة تحته: فلا يبقى
       تحت الشريط عمودٌ فارغ بطول الجدول. وعلى الشاشات الصغيرة عمودٌ واحد. */
    <div className="grid grid-cols-1 lg:grid-cols-[240px_minmax(0,1fr)] gap-6 items-start">
      <aside id="admin-menu" className="scroll-mt-6">
        <BackToMenuButton targetId="admin-menu" />
        <AdminNav
          variant="sidebar"
          activeTab={activeTab}
          onTab={(t) => { setActiveTab(t); cancelEdit(); }}
          storesCount={stores.length}
          newRequests={newRequests}
          newStoreApps={newStoreApps}
        />
      </aside>

      <div className="flex flex-col gap-6 min-w-0">
      {children}

      {/* ============ الأسعار — لوحةٌ واحدة ============
          كانت ثلاث قطعٍ مبعثرة: زرّ التحديث الشامل يميناً، ولوحة الآليّ
          يساراً، و«فحص سريع» تحتهما وحده. وهي عملٌ واحد: هل الأسعار حيّة؟ */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mb-4">
          <h2 className="text-[15px] font-black text-slate-900 dark:text-white flex items-center gap-2">
            <span className="w-7 h-7 rounded-md bg-emerald-500/15 flex items-center justify-center text-sm">🔄</span>
            تحديث الأسعار
          </h2>
          {/* صحّة التحديث بنظرة — الرقم الأحمر وحده يستدعي فتح الجدول */}
          <div className="ms-auto flex flex-wrap gap-2 text-[11.5px] font-black">
            <span className={`px-2.5 py-1 rounded-full ${staleCount ? 'bg-amber-100 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300' : 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'}`}>
              {staleCount ? `🕰 ${staleCount} قطعةً سعرُها متأخّر` : '✓ لا سعرَ متأخّر'}
            </span>
            <span className={`px-2.5 py-1 rounded-full ${failingCount ? 'bg-rose-100 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300' : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'}`}>
              {failingCount ? `⚠️ ${failingCount} قطعةً فشل آخرُ سحبٍ لأحد متاجرها` : 'لا فشلَ في آخر سحب'}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1.3fr_1fr] gap-4">
          <CronControlToggle
            initialStatus={cronStatus.enabled}
            initialPerDay={cronStatus.updatesPerDay}
            lastRunAt={cronStatus.lastRunAt}
            initialSource={cronStatus.source}
            catalogCount={components.length}
            scrapedLast24h={components.filter((c) => c.lastScrapedAt && Date.now() - new Date(c.lastScrapedAt).getTime() < 24 * 3600000).length}
          />
          <div className="rounded-xl border border-slate-200 dark:border-slate-700/60 bg-slate-50 dark:bg-slate-800/50 p-4 flex flex-col gap-3">
            <div>
              <span className="block font-bold text-sm text-slate-900 dark:text-white">تشغيلٌ يدويّ الآن</span>
              <span className="block text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                «المتأخّرة فقط» يحدّث ما تعدّه اللوحة متأخّراً وحده، والشامل يمرّ على الكتالوج كلّه دفعةً بعد دفعة، والسريع على أقدم ١٠ قطع.
              </span>
            </div>
            <UpdateStaleButton fixable={staleFixable} manual={staleCount - staleFixable} />
            <UpdatePricesButton />
            <ManualUpdateButton />
          </div>
        </div>
        {proxyStatus && (
          <div className="mt-4">
            <ProxyHealthPanel status={proxyStatus} />
          </div>
        )}
      </section>
      </div>

      {/* ============ المحتوى الطويل — بعرض الصفحة كلّها تحت الشريط ============ */}
      <div className="lg:col-span-2 flex flex-col gap-8 min-w-0">

      {activeTab === 'affiliates' && (
        <div className="flex flex-col gap-8 animate-in fade-in duration-300">
          <div className="bg-white dark:bg-slate-900/70 p-6 sm:p-8 rounded-2xl border border-slate-200 dark:border-slate-800">
            <h2 className="text-xl font-black text-slate-900 dark:text-white mb-6 flex items-center gap-2.5 before:content-[''] before:w-1 before:h-6 before:rounded-full before:bg-cyan-500">إعدادات التسويق بالعمولة (Affiliates)</h2>
            {/* معرّفات العمولة انتقلت لصفّ كل متجر في «المتاجر».
                إبقاء الحقول هنا كان سيصير فخّاً: تعدّلها وتُحفظ ولا تؤثّر في
                أي رابط، لأن الرابط يُبنى من إعدادات المتجر. مصدر واحد فقط. */}
            <div className="flex flex-col gap-4">
              <div className="p-5 rounded-xl border border-cyan-200 dark:border-cyan-900/50 bg-cyan-50/60 dark:bg-cyan-950/20">
                <h4 className="text-sm font-black text-cyan-800 dark:text-cyan-300 mb-2">
                  معرّفات العمولة صارت داخل كل متجر
                </h4>
                <p className="text-[13px] font-semibold text-slate-600 dark:text-slate-400 leading-relaxed mb-4">
                  لكل متجر الآن معامله ومعرّفه الخاص في صفحة «المتاجر» — لأن كل شبكة عمولة تختلف:
                  أمازون بمعامل <span className="font-mono">tag</span>، وكازاسوق يتطلّب رابط تتبّع مولَّداً لكل منتج.
                  المتجر الجديد يحمل إعداداته معه بلا حقل إضافي هنا.
                </p>
                <div className="flex flex-wrap gap-2">
                  {stores.map((st) => (
                    <span
                      key={st.id}
                      style={storeVars(st.color)}
                      className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-black border border-[var(--store-soft)] bg-[var(--store-tint)] text-[color:var(--store-color)]"
                    >
                      {st.name}
                      <span className="font-mono text-[10px] opacity-80" dir="ltr">
                        {st.usesDeepLinks ? 'روابط تتبّع' : st.affiliateId ? `${st.affiliateParam}=${st.affiliateId}` : 'بلا عمولة'}
                      </span>
                    </span>
                  ))}
                </div>
              </div>
              <Link
                href="/admin/stores"
                className="py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-sm text-center transition-colors"
              >
                🏪 فتح إدارة المتاجر
              </Link>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'components' && (
        <div className="flex flex-col gap-8 animate-in fade-in duration-300">
          <div className="bg-white dark:bg-slate-900/70 p-6 sm:p-8 rounded-2xl border border-slate-200 dark:border-slate-800 transition-colors duration-200">
            <h2 className="text-xl font-black text-slate-900 dark:text-white mb-6 flex items-center gap-2.5 before:content-[''] before:w-1 before:h-6 before:rounded-full before:bg-cyan-500">
              {editingComponent ? 'تعديل بيانات القطعة' : 'إضافة قطعة جديدة'}
            </h2>
            <form key={editingComponent?.id || 'new-comp'} action={handleComponentSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {editingComponent && <input type="hidden" name="id" value={editingComponent.id} />}
              
              <div className="md:col-span-2">
                <select name="categoryId" required defaultValue={editingComponent?.categoryId || ''} onChange={(e) => setSelectedCategoryId(e.target.value)} className="w-full p-3 border border-gray-300 dark:border-slate-700 rounded-lg bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500 font-bold">
                  <option value="" disabled>-- اختر الفئة أولاً لتظهر الحقول المخصصة --</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <input type="text" name="brand" defaultValue={editingComponent?.brand} placeholder="الشركة المصنعة (Brand)" required className="p-3 border border-gray-300 dark:border-slate-700 rounded-lg bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500" />
              <input type="text" name="name" defaultValue={editingComponent?.name} placeholder="اسم القطعة (Name)" required className="p-3 border border-gray-300 dark:border-slate-700 rounded-lg bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500" />
              <input type="number" step="0.01" name="price" defaultValue={editingComponent?.price} placeholder="السعر (Price)" required className="p-3 border border-gray-300 dark:border-slate-700 rounded-lg bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500" />
              <input type="number" name="tdpWattage" defaultValue={editingComponent?.tdpWattage} placeholder={NEEDS_TDP.has(selectedCategoryName) ? 'استهلاك الطاقة بالواط (TDP)' : 'استهلاك الطاقة بالواط — اختياريّ'} required={NEEDS_TDP.has(selectedCategoryName)} className="p-3 border border-gray-300 dark:border-slate-700 rounded-lg bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500" />
              
              {/* الكلمات نفسها التي يراها الزائر (lib/perf-rating · LEVEL_WORDS). وللمعالج والكرت
                  المقيسَين يُحسب المستوى عند الحفظ ويُتجاهل هذا الاختيار (actions · measuredTier) */}
              <div className="flex flex-col gap-1">
                <select name="performanceTier" defaultValue={editingComponent?.performanceTier || ''} className="p-3 border border-gray-300 dark:border-slate-700 rounded-lg bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="">مستوى الأداء</option>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <option key={n} value={n}>{n} — {levelWord(n)}</option>
                  ))}
                </select>
                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 leading-snug">
                  المعالج والكرت: إذا لهما قياس منشور، المستوى يُحسب منه تلقائياً عند الحفظ ويُتجاهل اختيارك.
                </span>
              </div>

              {/* ⚠️ `type="text"` لا `type="url"`: المتصفّح يرفض المسار المحليّ
                  «/images/parts/…» بـ«Please enter a URL» فيمنع حفظ النموذج
                  كلّه — والقطعة التي صورتها محليّة تصير غير قابلةٍ للتعديل
                  أصلاً. و١٨ قطعة عندنا كذلك لأن وسيط الصور يفشل مع مايكرولس
                  من خوادم Vercel. فالتحقّق هنا كان يمنع العُرف الذي اخترناه. */}
              <input type="text" name="imageUrl" defaultValue={editingComponent?.imageUrl || ''} placeholder="صورة القطعة — رابط كامل أو مسار محليّ مثل /images/parts/اسم.jpg (اختياري)" className="p-3 border border-gray-300 dark:border-slate-700 rounded-lg bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500 text-left dir-ltr" dir="ltr" />
              
              {/* ⚠️ الحقل غير مُتحكَّم به عمداً: النموذج يُرسل بـ`action` من
                  الخادم، فالقيمة تُقرأ من الـDOM عند الإرسال. والمُلحِق يكتب
                  فيها مباشرةً — ولذلك يقبل `name` و`defaultValue`. */}
              <div className="md:col-span-2">
                {/* ⚠️ الزرّ فوق الحقل لا تحته: يكتب فيه، فموضعُه قبله يجعل
                    العلاقة ظاهرةً بلا شرح. ولا يحفظ شيئاً — تقرأ وتعدّل ثمّ
                    تضغط «حفظ» أنت. */}
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">الوصف</span>
                  <GenerateDescriptionButton
                    category={selectedCategoryName}
                    specs={specs}
                    componentId={editingComponent?.id ?? null}
                  />
                </div>
                <MentionTextarea
                  name="description"
                  key={editingComponent?.id || 'new-comp-desc'}
                  defaultValue={editingComponent?.description || ''}
                  category={selectedCategoryName}
                  placeholder="وصف تفصيلي للقطعة (اختياري) — اكتب @ لإدراج قطعةٍ من كتالوجنا"
                  className="w-full p-3 h-24 border border-gray-300 dark:border-slate-700 rounded-lg bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              {/* حقول كل متجر مفعّل — تُولَّد من جدول Store */}
              <StoreFieldsGroup
                stores={stores}
                offers={(editingComponent?.offers || []).map((o: any) => ({ storeId: o.storeId, url: o.url, affiliateUrl: o.affiliateUrl, price: o.price, inStock: o.inStock }))}
              />

              <div className="md:col-span-2 p-6 border-2 border-dashed border-gray-300 dark:border-slate-700 rounded-xl bg-slate-50/50 dark:bg-slate-800/30 mt-4">
                <h3 className="block text-lg font-bold text-gray-900 dark:text-white mb-1">
                  المواصفات {selectedCategoryName ? `لـ (${selectedCategoryName})` : ''}
                </h3>
                {!selectedCategoryName && (
                  <p className="text-sm text-gray-500 dark:text-gray-400">اختر الفئة أولاً لتظهر حقولها.</p>
                )}

                {/* شريط النقص — يُقرأ قبل الضغط لا بعده */}
                {schema && (blockingMissing.length > 0 || warnMissing.length > 0) && (
                  <div className="mb-4 mt-2 flex flex-col gap-1.5 text-sm font-bold">
                    {blockingMissing.length > 0 && (
                      <p className="text-red-600 dark:text-red-400">
                        ⛔ ينقص {blockingMissing.length} من مفاتيح التوافق — الحفظ ممنوع: {blockingMissing.map(specLabel).join('، ')}
                      </p>
                    )}
                    {warnMissing.length > 0 && (
                      <p className="text-amber-600 dark:text-amber-400">
                        ⚠️ ينقص {warnMissing.length} من حقول المقارنة (يُحفظ ويظهر الصفّ فارغاً): {warnMissing.map(specLabel).join('، ')}
                      </p>
                    )}
                  </div>
                )}

                {groups.map((g) => g.keys.length === 0 ? null : (
                  <div key={g.key} className="mb-6 pb-6 border-b border-gray-200 dark:border-slate-700 last:border-0">
                    <h4 className="font-bold text-gray-700 dark:text-gray-300 mb-1 text-sm">{g.title}</h4>
                    <p className="text-[12px] text-gray-500 dark:text-gray-400 mb-3">{g.note}</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {g.keys.map((key) => {
                        const meta = fieldMeta(selectedCategoryName, key);
                        const empty = String(specs[key] ?? '').trim() === '';
                        const bad = g.required === 'block' && empty;
                        const warn = g.required === 'warn' && empty;
                        const ring = bad ? 'border-red-400' : warn ? 'border-amber-400' : 'border-gray-300 dark:border-slate-600';
                        return (
                          <div key={key} className="flex flex-col gap-1">
                            <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                              {specLabel(key)}
                              <span className="opacity-40 font-mono text-[11px]" dir="ltr"> ({key})</span>
                              {g.required !== 'none' && <span className="text-red-500"> *</span>}
                            </label>
                            {meta.type === 'select' ? (
                              <select
                                value={specs[key] || ''}
                                onChange={(e) => setSpecs({ ...specs, [key]: e.target.value })}
                                className={`p-2 border rounded bg-white dark:bg-slate-700 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500 ${ring}`}
                                dir="ltr"
                              >
                                <option value="">-- غير محدد --</option>
                                {meta.options?.map((opt) => <option key={opt} value={opt}>{opt}</option>)}
                              </select>
                            ) : (
                              <input
                                type={meta.type}
                                value={specs[key] || ''}
                                onChange={(e) => setSpecs({ ...specs, [key]: e.target.value })}
                                className={`p-2 border rounded bg-white dark:bg-slate-700 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500 ${ring}`}
                                dir="ltr"
                                placeholder={meta.hint || ''}
                              />
                            )}
                            {specNotes[key] !== undefined || noteOpen[key] ? (
                              <div className="flex flex-col gap-1">
                                <textarea
                                  value={specNotes[key] ?? ''}
                                  onChange={(e) => setSpecNote(key, e.target.value)}
                                  rows={3}
                                  placeholder="ليش هالقيمة؟ مثلاً: استنتجناها من إعلان الشركة لأن…"
                                  className="p-2 border rounded bg-amber-50 dark:bg-amber-900/15 text-sm text-amber-900 dark:text-amber-100 border-amber-300 dark:border-amber-800/60 outline-none focus:ring-2 focus:ring-amber-500 leading-relaxed"
                                />
                                <button
                                  type="button"
                                  onClick={() => { setSpecNote(key, ''); setNoteOpen({ ...noteOpen, [key]: false }); }}
                                  className="self-start text-[12px] font-bold text-amber-700 dark:text-amber-400 hover:text-red-600"
                                >
                                  × احذف الشرح
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setNoteOpen({ ...noteOpen, [key]: true })}
                                className="self-start text-[12px] font-bold text-gray-500 dark:text-gray-400 hover:text-amber-600"
                              >
                                + شرح للقيمة
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}

                {/* ============ المزايا ============
                    حلّت محلّ «مواصفات إضافية يدوية». والفرق ليس شكلياً: تلك
                    كانت تقبل أي زوج مفتاح/قيمة، فتُخترع مفاتيحُ لا يعرفها
                    المخطّط ولا الجدول ولا المقارنة — وهي التي ولّدت handles
                    وcoolingModes وstorage. وهذه **جُمَل**: لا مفتاح يُخترع،
                    ولا توقّعَ بأنها تُقارَن. */}
                <div>
                  <h4 className="font-bold text-gray-700 dark:text-gray-300 mb-1 text-sm">✨ مزايا إضافية</h4>
                  <p className="text-[12px] text-gray-500 dark:text-gray-400 mb-3">
                    جملةٌ كاملة تُقرأ كما هي — تظهر في صفحة القطعة وحدها ولا تدخل المقارنة.
                    مثال: «واجهة أمامية من خشبٍ حقيقي».
                  </p>
                  <div className="flex flex-wrap sm:flex-nowrap gap-2 mb-3">
                    <input
                      type="text"
                      placeholder="اكتب الميزة جملةً…"
                      value={featureText}
                      onChange={(e) => setFeatureText(e.target.value)}
                      onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddFeature(e as any); } }}
                      className="flex-1 min-w-[200px] p-2 border border-gray-300 dark:border-slate-700 rounded bg-white dark:bg-slate-700 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <button onClick={handleAddFeature} disabled={!selectedCategoryId} className="px-4 py-2 bg-slate-800 hover:bg-slate-700 disabled:bg-gray-400 text-white font-bold rounded shrink-0">أضف ميزة</button>
                  </div>
                  <div className="flex flex-wrap gap-2 p-3 bg-white dark:bg-slate-900 rounded-lg border border-gray-200 dark:border-slate-700 min-h-[50px]">
                    {features.length === 0 && <span className="text-gray-500 text-sm">لا مزايا مضافة.</span>}
                    {features.map((f) => (
                      <div key={f} className="flex items-center gap-2 px-3 py-1 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-800 dark:text-emerald-300 rounded-full text-sm font-medium border border-emerald-200 dark:border-emerald-800/50">
                        <span>{f}</span>
                        <button onClick={(e) => handleRemoveFeature(f, e)} className="text-emerald-600 dark:text-emerald-400 hover:text-red-600 font-bold">×</button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* ============ الملاحظات ============
                    تحفّظٌ لا ميزة. أوّل ما دعا إليها: «مبرّد مرفق: لا يوجد»
                    يقول ماذا ولا يقول لماذا — والمشتري الذي قرأ مراجعةً
                    قديمة يظنّ بياناتنا خاطئة. فاللون كهرمانيّ لا أخضر. */}
                <div>
                  <h4 className="font-bold text-gray-700 dark:text-gray-300 mb-1 text-sm">⚠️ ملاحظات</h4>
                  <p className="text-[12px] text-gray-500 dark:text-gray-400 mb-3">
                    تحفّظٌ يجب أن يعرفه المشتري وليس في صالح القطعة — تظهر في صفحتها بلون تنبيه.
                    مثال: «أوقفت الشركة المبرّد المرفق في أغسطس ٢٠٢٥».
                  </p>
                  <div className="flex flex-wrap sm:flex-nowrap gap-2 mb-3">
                    <input
                      type="text"
                      placeholder="اكتب الملاحظة جملةً…"
                      value={noteText}
                      onChange={(e) => setNoteText(e.target.value)}
                      onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddNote(e as any); } }}
                      className="flex-1 min-w-[200px] p-2 border border-gray-300 dark:border-slate-700 rounded bg-white dark:bg-slate-700 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-amber-500"
                    />
                    <button onClick={handleAddNote} disabled={!selectedCategoryId} className="px-4 py-2 bg-amber-700 hover:bg-amber-600 disabled:bg-gray-400 text-white font-bold rounded shrink-0">أضف ملاحظة</button>
                  </div>
                  <div className="flex flex-col gap-2 p-3 bg-white dark:bg-slate-900 rounded-lg border border-gray-200 dark:border-slate-700 min-h-[50px]">
                    {notes.length === 0 && <span className="text-gray-500 text-sm">لا ملاحظات.</span>}
                    {notes.map((n) => (
                      <div key={n} className="flex items-start gap-2 px-3 py-1.5 bg-amber-50 dark:bg-amber-900/20 text-amber-800 dark:text-amber-300 rounded-lg text-sm font-medium border border-amber-200 dark:border-amber-800/50">
                        <span className="flex-1 leading-relaxed">{n}</span>
                        <button onClick={(e) => handleRemoveNote(n, e)} className="text-amber-600 dark:text-amber-400 hover:text-red-600 font-bold shrink-0">×</button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <input
                type="hidden"
                name="specs"
                value={JSON.stringify({
                  ...specs,
                  ...(features.length ? { [FEATURES_KEY]: features } : {}),
                  ...(notes.length ? { [NOTES_KEY]: notes } : {}),
                  ...(() => {
                    const sn = Object.fromEntries(Object.entries(specNotes).map(([k, v]) => [k, v.trim()]).filter(([, v]) => v));
                    return Object.keys(sn).length ? { [SPEC_NOTES_KEY]: sn } : {};
                  })(),
                })}
              />
              
              <div className="md:col-span-2 flex gap-4 mt-2">
                <button type="submit" className="flex-1 py-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-sm">
                  {editingComponent ? 'حفظ التعديلات' : 'حفظ القطعة'}
                </button>
                {editingComponent && (
                  <button type="button" onClick={cancelEdit} className="px-8 py-4 bg-gray-500 hover:bg-gray-600 text-white font-bold rounded-xl shadow-sm">
                    إلغاء التعديل
                  </button>
                )}
              </div>
            </form>
          </div>

          <div className="bg-white dark:bg-slate-900/70 p-6 sm:p-8 rounded-2xl border border-slate-200 dark:border-slate-800">
            <h2 className="text-xl font-black text-slate-900 dark:text-white mb-6 flex items-center gap-2.5 before:content-[''] before:w-1 before:h-6 before:rounded-full before:bg-cyan-500">إدارة القطع الحالية</h2>
            
            <div className="flex flex-col md:flex-row gap-4 mb-6">
              <input
                type="text"
                placeholder="ابحث باسم القطعة أو الشركة..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="flex-1 p-3 border border-gray-300 dark:border-slate-700 rounded-lg bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
              />
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="p-3 border border-gray-300 dark:border-slate-700 rounded-lg bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500 min-w-[200px]"
              >
                <option value="ALL">جميع الفئات</option>
                {categories.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            {/* ===== فلتر المتجر: زرّ لكل متجر مفعّل، بلونه من الجدول ===== */}
            <div className="flex flex-wrap items-center gap-2 mb-4">
              <span className="text-xs font-bold text-gray-400 dark:text-slate-500 ml-1">المتجر:</span>
              <button
                onClick={() => setFilterStore('ALL')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold border-2 transition-all active:scale-95 ${filterStore === 'ALL' ? 'bg-slate-700 text-white border-slate-700' : 'bg-gray-50 dark:bg-slate-800 text-gray-600 dark:text-slate-300 border-gray-300 dark:border-slate-700 hover:border-slate-400'}`}
              >
                الكل
                <span className={`px-1.5 py-0.5 rounded-md text-[11px] font-black tabular-nums ${filterStore === 'ALL' ? 'bg-white/25' : 'bg-black/5 dark:bg-white/10'}`}>{components.length}</span>
              </button>
              {stores.map((st) => {
                const on = filterStore === st.id;
                return (
                  <button
                    key={st.id}
                    onClick={() => setFilterStore(st.id as any)}
                    style={{
                      ...storeVars(st.color),
                      backgroundColor: on ? st.color : undefined,
                      borderColor: st.color,
                      color: on ? '#fff' : st.color,
                    }}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold border-2 transition-all active:scale-95 bg-[var(--store-tint)]"
                  >
                    {st.name}
                    <span className={`px-1.5 py-0.5 rounded-md text-[11px] font-black tabular-nums ${on ? 'bg-white/25' : 'bg-black/5 dark:bg-white/10'}`}>{storeCounts[st.id] ?? 0}</span>
                  </button>
                );
              })}
            </div>

            {/* متجر بروابط تتبّع مولَّدة: نُظهر تقدّم الروابط كي تعرف كم بقي */}
            {deepStore && (
              <div style={storeVars(deepStore.color)} className="mb-4 flex items-center gap-3 p-3 rounded-lg border border-[var(--store-soft)] bg-[var(--store-tint)]">
                <span className="text-xs font-bold text-[color:var(--store-color)]">
                  {deepMissingLink === 0
                    ? `✅ كل قطع ${deepStore.name} (${storeCounts[deepStore.id] ?? 0}) عليها رابط تتبّع عمولة`
                    : `🔗 ${(storeCounts[deepStore.id] ?? 0) - deepMissingLink} من ${storeCounts[deepStore.id] ?? 0} عليها رابط تتبّع — بقي ${deepMissingLink}`}
                </span>
              </div>
            )}

            {/* ===== صحّة التحديث: يجيب "هل كل القطع تتحدّث؟" بنظرة ===== */}
            <div className="flex items-center gap-2 flex-wrap mb-4 p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/40">
              <span className="text-xs font-black text-slate-500 dark:text-slate-400">صحّة التحديث:</span>
              <span className="text-[11px] font-black px-2 py-1 rounded-md bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400">
                ✓ {components.length - staleCount} فُحصت خلال ٢٤ ساعة
              </span>
              <button
                type="button"
                onClick={() => setOnlyStale(!onlyStale)}
                className={`text-[11px] font-black px-2 py-1 rounded-md border transition-colors ${
                  onlyStale
                    ? 'bg-amber-500 border-amber-500 text-white'
                    : 'bg-amber-100 dark:bg-amber-900/30 border-transparent text-amber-700 dark:text-amber-400 hover:border-amber-500'
                }`}
              >
                ⏸ {staleCount} متأخّرة {onlyStale ? '(اضغط للعودة)' : '(اضغط لعرضها)'}
              </button>
              {failingCount > 0 && (
                <span className="text-[11px] font-black px-2 py-1 rounded-md bg-rose-100 dark:bg-rose-900/30 text-rose-700 dark:text-rose-400">
                  ⚠ {failingCount} قطعة فيها متجر فشلت قراءته
                </span>
              )}
              <span className="text-[10px] font-bold text-slate-400 mr-auto">
                مرّر المؤشّر على شارة أي قطعة لترى نتيجة كل متجر
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-right border-collapse">
                <thead>
                  <tr className="bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-gray-300">
                    <th className="p-4 border-b border-gray-200 dark:border-slate-700 rounded-tr-lg">الفئة</th>
                    <th className="p-4 border-b border-gray-200 dark:border-slate-700">الشركة</th>
                    <th className="p-4 border-b border-gray-200 dark:border-slate-700">الاسم</th>
                    <th className="p-4 border-b border-gray-200 dark:border-slate-700">السعر</th>
                    <th className="p-4 border-b border-gray-200 dark:border-slate-700 rounded-tl-lg">إجراء</th>
                  </tr>
                </thead>
                <tbody className="text-gray-800 dark:text-gray-200">
                  {filteredComponents.length > 0 ? (
                    filteredComponents.map((comp) => (
                      <tr key={comp.id} className="hover:bg-gray-50 dark:hover:bg-slate-800/50 border-b border-gray-100 dark:border-slate-800/50">
                        <td className="p-4">{comp.category?.name}</td>
                        <td className="p-4 font-semibold">{comp.brand}</td>
                        <td className="p-4">
                          {comp.name}
                          {/* حالة آخر فحص — تفصيل كل متجر يظهر عند المرور بالمؤشّر */}
                          <span className="mr-2">
                            <ScrapeStatusBadge lastScrapedAt={comp.lastScrapedAt} offers={comp.offers} />
                          </span>
                          {/* شارة رابط التتبّع — عند تصفية متجر يستخدم روابط مولَّدة */}
                          {deepStore && (
                            (comp.offers || []).find((o: any) => o.storeId === deepStore.id)?.affiliateUrl ? (
                              <span className="mr-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-black text-emerald-700 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-900/30 align-middle">
                                ✓ رابط تتبّع
                              </span>
                            ) : (
                              <span className="mr-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-black text-amber-700 dark:text-amber-400 bg-amber-100 dark:bg-amber-900/30 align-middle">
                                ⚠ بلا رابط تتبّع
                              </span>
                            )
                          )}
                        </td>
                        <td className="p-4 text-emerald-600 dark:text-emerald-400 font-bold">
                        <div className="flex items-center gap-1">
                          {comp.price} 
                         <div 
                           className="h-4 w-4 bg-emerald-600 dark:bg-emerald-400" 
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
                          </div>
                        </td>
                        <td className="p-4 flex gap-2">
                          <UpdateSingleButton id={comp.id} name={comp.name} />
                          <button onClick={() => startEditComponent(comp)} className="px-4 py-2 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 font-medium rounded-lg hover:bg-blue-200 transition-colors">
                            تعديل
                          </button>
                          <form action={async (formData) => {
                            if (!window.confirm(`حذف (${comp.name})؟`)) return;
                            const t = toast.loading('جاري الحذف...');
                            try {
                              const res = await deleteComponent(formData);
                              /* نُخبر بعدد الأوصاف التي نُظّفت: الأدمن يعرف أن
                                 قطعاً أخرى كانت تشير إليها، فيراجع جملها إن شاء. */
                              const cleaned = res?.cleanedRefs ?? 0;
                              toast.success(
                                cleaned > 0
                                  ? `تم الحذف · ونُزعت الإشارة إليها من ${cleaned} وصفاً`
                                  : 'تم الحذف بنجاح',
                                { id: t, duration: cleaned > 0 ? 7000 : 4000 },
                              );
                            } catch (e) {
                              toast.error('حدث خطأ أثناء الحذف', { id: t });
                            }
                          }}>
                            <input type="hidden" name="id" value={comp.id} />
                            <button type="submit" className="px-4 py-2 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 font-medium rounded-lg hover:bg-red-200 transition-colors">حذف</button>
                          </form>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-gray-500">لا توجد قطع مطابقة للبحث</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'news' && (
        <div className="flex flex-col gap-8 animate-in fade-in duration-300">
          {/* ⚠️ فوق النموذج اليدويّ لا بدلاً منه: الكاتب يقترح ويكتب، والنموذج
              يبقى لمن أراد أن يكتب بيده أو يُعدّل خبراً منشوراً. */}
          <NewsAgentPanel />

          <div className="bg-white dark:bg-slate-900/70 p-6 sm:p-8 rounded-2xl border border-slate-200 dark:border-slate-800">
            <h2 className="text-xl font-black text-slate-900 dark:text-white mb-6 flex items-center gap-2.5 before:content-[''] before:w-1 before:h-6 before:rounded-full before:bg-cyan-500">
              {editingNews ? 'تعديل الخبر' : 'إضافة خبر جديد'}
            </h2>
            <form key={editingNews?.id || 'new-news'} action={handleNewsSubmit} className="grid grid-cols-1 gap-4">
              {editingNews && <input type="hidden" name="id" value={editingNews.id} />}
              <input type="text" name="title" defaultValue={editingNews?.title} placeholder="عنوان الخبر" required className="p-3 border border-gray-300 dark:border-slate-700 rounded-lg bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500" />
              <input type="text" name="category" defaultValue={editingNews?.category} placeholder="التصنيف (مثال: CPU, GPU, عام)" required className="p-3 border border-gray-300 dark:border-slate-700 rounded-lg bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500" />
              {/* نفس السبب: صورة الخبر قد تكون محليّةً أيضاً */}
              <input type="text" name="imageUrl" defaultValue={editingNews?.imageUrl || ''} placeholder="صورة الخبر — رابط كامل أو مسار محليّ (اختياري)" className="p-3 border border-gray-300 dark:border-slate-700 rounded-lg bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500 text-left dir-ltr" dir="ltr" />
              <textarea name="summary" defaultValue={editingNews?.summary} placeholder="ملخص قصير للخبر" required className="p-3 h-24 border border-gray-300 dark:border-slate-700 rounded-lg bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"></textarea>
              <textarea name="content" defaultValue={editingNews?.content} placeholder="محتوى الخبر بالكامل" required className="p-3 h-48 border border-gray-300 dark:border-slate-700 rounded-lg bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"></textarea>
              <div className="flex gap-4 mt-2">
                <button type="submit" className="flex-1 py-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-sm">
                  {editingNews ? 'حفظ التعديلات' : 'حفظ الخبر'}
                </button>
                {editingNews && (
                  <button type="button" onClick={cancelEdit} className="px-8 py-4 bg-gray-500 hover:bg-gray-600 text-white font-bold rounded-xl shadow-sm">
                    إلغاء التعديل
                  </button>
                )}
              </div>
            </form>
          </div>
          <div className="bg-white dark:bg-slate-900/70 p-6 sm:p-8 rounded-2xl border border-slate-200 dark:border-slate-800">
            <h2 className="text-xl font-black text-slate-900 dark:text-white mb-6 flex items-center gap-2.5 before:content-[''] before:w-1 before:h-6 before:rounded-full before:bg-cyan-500">إدارة الأخبار الحالية</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-right border-collapse">
                <thead>
                  <tr className="bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-gray-300">
                    <th className="p-4 border-b border-gray-200 dark:border-slate-700 rounded-tr-lg">التاريخ</th>
                    <th className="p-4 border-b border-gray-200 dark:border-slate-700">التصنيف</th>
                    <th className="p-4 border-b border-gray-200 dark:border-slate-700">العنوان</th>
                    <th className="p-4 border-b border-gray-200 dark:border-slate-700 rounded-tl-lg">إجراء</th>
                  </tr>
                </thead>
                <tbody className="text-gray-800 dark:text-gray-200">
                  {news.map((n) => (
                    <tr key={n.id} className="hover:bg-gray-50 dark:hover:bg-slate-800/50 border-b border-gray-100 dark:border-slate-800/50">
                      <td className="p-4" dir="ltr">{new Date(n.createdAt).toLocaleDateString()}</td>
                      <td className="p-4">
                        <span className="px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 rounded text-xs">{n.category}</span>
                      </td>
                      <td className="p-4 font-semibold">{n.title}</td>
                      <td className="p-4 flex gap-2">
                        <button onClick={() => startEditNews(n)} className="px-4 py-2 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 font-medium rounded-lg hover:bg-blue-200 transition-colors">
                          تعديل
                        </button>
                        <form action={async (formData) => {
                          if (!window.confirm(`حذف (${n.title})؟`)) return;
                          const t = toast.loading('جاري الحذف...');
                          try {
                            await deleteNews(formData);
                            toast.success('تم الحذف بنجاح', { id: t });
                          } catch (e) {
                            toast.error('حدث خطأ أثناء الحذف', { id: t });
                          }
                        }}>
                          <input type="hidden" name="id" value={n.id} />
                          <button type="submit" className="px-4 py-2 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 font-medium rounded-lg hover:bg-red-200 transition-colors">حذف</button>
                        </form>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      </div>
    </div>
  );
}