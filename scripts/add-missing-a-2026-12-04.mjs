/**
 * ============ القطع الناقصة — الدفعة أ: ٧ لوحات + قرص (8 قطع) — 2026-12-04 ============
 *
 * من جدول _preview/missing-parts-2026-11-30.md بطلب نوّاف «1-2» (2026-12-04). أُعيد فحص الجدول كلّه قبل
 * الإضافة بشرط الدفعات القديمة: **متوفّرة** في متجرين يُسحبان آليّاً (لا «موجودة في نتائج البحث»):
 * سقط ٢٨ من ٦٥ (نافدة في المتجر الثاني، أو نسخة/لون آخر، أو موجودة عندنا باسمٍ آخر: 270K/250K هما
 * نسختا Plus، وROG Strix 1200W Platinum قائم). هذه الدفعة: لوحات الجدول الناجحة + Kingston A400.
 *
 * التحقّق (كلّه 2026-12-04):
 *   - أمازون: كلّ ASIN فُتح في لوحة المتصفّح (زرّ الشراء، Item model number): SA400S37/960G، 90MB1J30-M0EAY0،
 *     B850 GAMING WF6، B850 AORUS ELITE WIFI7 ICE، 7E06-026R، 90MB1IR0-M0EAY0، Z890 AORUS PRO ICE، X870M A ELITE WF7.
 *   - مايكرولس/إنفيني آرك/كازاسوق: readProductPage (JSON-LD) = متوفّر، ورمز الطراز في الرابط.
 *   - المواصفات من صفحات الشركات: Gigabyte (/sp بلوحة المتصفّح؛ B850 Gaming WiFi6 وB850 ICE «rev-1x»)،
 *     MSI (Specification بلوحة المتصفّح)، ASUS techspec وKingston (نشرة sa400s37_us.pdf) عبر WebFetch.
 *   - ما لا تذكره الشركة لا يُكتب: Kingston لا تذكر DRAM ولا نوع الذاكرة في نشرة A400 ⇐ لا حقل dramCache.
 *
 *   node scripts/add-missing-a-2026-12-04.mjs           # عرض
 *   node scripts/add-missing-a-2026-12-04.mjs --apply   # تنفيذ
 */
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { writeFileSync } from 'node:fs';
import 'dotenv/config';

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
const apply = process.argv.includes('--apply');

const MB = 'cmpfziqe70001x4ym928tt3o2';
const STO = 'cmpfziqr70005x4ym3k7uh079';

const A = (asin) => ({ store: 'amazon', url: `https://www.amazon.sa/dp/${asin}` });
const U = (store, url) => ({ store, url });

/* البدائل بالاسم — يُحلّ المعرّف وقت التشغيل ويتوقّف السكربت إن لم يوجد */
const ALT = {
  WDBLUE: ['WD', 'Blue 3D NAND 1TB SATA'],
  B850GP: ['MSI', 'B850 GAMING PLUS WiFi'],
  B850GX: ['Gigabyte', 'B850 GAMING X WiFi6E'],
  B850AE: ['Gigabyte', 'B850 AORUS Elite WiFi7'],
  Z790P: ['MSI', 'PRO Z790-P WiFi'],
  TUFZ890: ['ASUS', 'TUF Gaming Z890-Plus WiFi'],
  Z890AW: ['ASUS', 'ROG Strix Z890-A Gaming WiFi White'],
  B850MM: ['MSI', 'MAG B850M Mortar WiFi'],
};
const altIds = {};
const alt = (k, ...why) => `---\nبإمكانك التوجه إلى [${ALT[k][0]} ${ALT[k][1]}](/components/@@${k}@@) إذا كان توجهك يتركز على الآتي:\n${why.map((w) => `* ${w}`).join('\n')}`;

const PARTS = [
  /* ============================== تخزين ============================== */
  {
    categoryId: STO, brand: 'Kingston', name: 'A400 960GB SATA', tdpWattage: 0, performanceTier: 1,
    imageUrl: 'https://m.media-amazon.com/images/I/81+9rUcRVTL._AC_SL1500_.jpg',
    specs: { tbw: '300 TB', type: 'SATA SSD 2.5"', capacity: '960GB', interface: 'SATA III', readSpeed: '500 MB/s', writeSpeed: '450 MB/s', formFactor: '2.5-inch' },
    offers: [
      A('B079XC5PVV'),
      U('microless', 'https://saudi.microless.com/product/kingston-a400-sata-iii-2-5-internal-ssd-960gb-capacity-up-to-500mb-s-read-450mb-s-write-tlc-nand-3d-nand-trim-s-m-a-r-t-black-sa400s37-960g/'),
    ],
    description: `### Kingston A400 960GB SATA

قرص SSD بمقاس 2.5 إنش ومنفذ SATA، من أرخص الطرق لنقل جهاز قديم من القرص الصلب الميكانيكيّ إلى SSD، أو لإضافة مساحة ثانية لمكتبة الألعاب والملفّات بسعرٍ منخفض للجيجابايت.

**التقنيات الأساسية المدعومة:**

[green]قراءة حتى 500 وكتابة حتى 450 ميجابايت/ث (نسخة 960GB):[/green] أسرع من القرص الميكانيكيّ بعدّة أضعاف في تشغيل الويندوز وفتح البرامج وتحميل مراحل الألعاب.

[green]يركب في أيّ جهاز تقريباً:[/green] منفذ SATA ومقاس 2.5 إنش يعني أنه يعمل مع اللوحات القديمة التي لا تملك منفذ M.2، ويركب في مكان القرص بأغلب الصناديق وأجهزة اللابتوب القديمة.

[green]تحمّل كتابة 300 تيرابايت (TBW):[/green] رقمٌ رسميّ من Kingston لنسخة 960GB، ويكفي سنواتٍ طويلة من الاستعمال المنزليّ والألعاب.

[green]استهلاك كهرباء منخفض جداً:[/green] متوسّطه 0.279 واط بحسب نشرة Kingston، فلا حرارة تُذكر ولا ضوضاء لأنه بلا أجزاء متحرّكة.

[green]ضمان ثلاث سنوات:[/green] ضمانٌ محدود من Kingston لثلاث سنوات (أو حتى بلوغ حدّ الاستهلاك المسجّل في القرص).

[yellow]مدعوم جزئياً أو ليس الأفضل فيه:[/yellow]

* ⚠️ لا تذكر Kingston في نشرتها نوع الذاكرة ولا وجود ذاكرة DRAM مؤقّتة — وهذا معتادٌ في الأقراص الاقتصاديّة، فلا تتوقّع الرقم المعلن نفسه عند نسخ ملفّاتٍ ضخمة متواصلة.
* تحمّل الكتابة 300 تيرابايت أقلّ من أقراص SATA الأغلى (مثل 870 EVO 1TB بـ600).

[red]غير مدعوم أو ليس من مزاياه الرئيسية:[/red]

* سرعة NVMe: منفذ SATA يقف عند نحو 500 ميجابايت/ث، أي أبطأ بكثير من أقراص M.2 NVMe — فإن كانت لوحتك فيها منفذ M.2 فقرص NVMe اقتصاديّ يعطيك أكثر بسعرٍ قريب.

${alt('WDBLUE', 'قرص SATA بذاكرة DRAM مؤقّتة وتحمّل كتابة 400 تيرابايت إن كنت تنقل ملفّات كبيرة كثيراً.')}
https://www.kingston.com/en/ssd/a400-solid-state-drive`,
  },

  /* ============================== لوحات أمّ ============================== */
  {
    categoryId: MB, brand: 'ASUS', name: 'TUF Gaming B850-Plus WiFi', tdpWattage: 10, performanceTier: 4,
    imageUrl: 'https://m.media-amazon.com/images/I/81zP-ZAZJpL._AC_SL1500_.jpg',
    specs: { lan: '2.5GbE', wifi: 'Wi-Fi 7', maxRam: '256GB', socket: 'AM5', chipset: 'B850', m2Slots: '3', ramType: 'DDR5', formFactor: 'ATX', memorySpeed: '8000+ MT/s (OC)', pcieVersion: 'PCIe 5.0' },
    offers: [
      A('B0DP5DQPRC'),
      U('infiniarc', 'https://www.infiniarc.com/shop/board/90mb1j30-m0eay0-asus-tuf-gaming-b850-plus-wifi-am5-ddr5-atx-black-motherboard-9252'),
    ],
    description: `### ASUS TUF GAMING B850-PLUS WIFI

لوحة ATX على شيبست B850 لمعالجات Ryzen 7000 و8000 و9000، من سلسلة TUF المعروفة بالمتانة. تجمع منفذ M.2 من الجيل الخامس وواي‑فاي 7 ومنفذ USB-C بسرعة 20 جيجابت — مناسبة لتجميعة ألعاب بمعالج Ryzen 7 9800X3D أو أقلّ منه.

**التقنيات الأساسية المدعومة:**

[green]منفذ كرت شاشة PCIe 5.0 بعرض x16:[/green] متّصل بالمعالج مباشرةً، فلا يُخنق أيّ كرتٍ حاليّ أو قادم، مع ميزة Q-Release لفكّ الكرت بسهولة.

[green]ثلاثة منافذ M.2 أوّلها من الجيل الخامس:[/green] قرصٌ من الجيل الخامس على المنفذ الأوّل، ومنفذان من الجيل الرابع بعرض x4 كاملاً — والتركيب بلا براغٍ (M.2 Q-Latch).

[green]واي‑فاي 7 وبلوتوث 5.4 وشبكة 2.5 جيجابت:[/green] اتّصالٌ لاسلكيّ على النطاقات الثلاثة (2.4 و5 و6 جيجاهرتز) بعرض 160 ميجاهرتز، وشبكةٌ سلكيّة أسرع من الجيجابت.

[green]عشرة منافذ USB خلفيّة منها USB-C بسرعة 20 جيجابت:[/green] وثلاثة USB-A بسرعة 10 جيجابت، فلا تحتاج موزّعاً لملحقاتك.

[green]ذاكرة DDR5 حتى 256 جيجابايت و8000+ MT/s كسر سرعة:[/green] أربعة منافذ مع دعم AMD EXPO.

[green]زرّ BIOS FlashBack ومصابيح Q-LED:[/green] تحديث BIOS بلا معالج (مفيدٌ مع معالجات أحدث من اللوحة)، ومصابيح تدلّك على القطعة المتعطّلة عند الإقلاع. ولوحة المنافذ الخلفيّة مركّبة مسبقاً.

[yellow]مدعوم جزئياً أو ليس الأفضل فيه:[/yellow]

* ⚠️ المنفذ الطويل الثاني (PCIe 4.0 بعرض x4) **يتعطّل** حين تستعمل منفذ M.2 الثالث — بحسب ASUS.
* منفذ USB-C الأماميّ (للصندوق) بسرعة 10 جيجابت فقط.
* مزايا واي‑فاي 7 كاملةً تحتاج Windows 11 بإصدار 24H2.

[red]غير مدعوم أو ليس من مزاياه الرئيسية:[/red]

* لا USB4 ولا Thunderbolt في الخلف — للوحة ترويسة لكرت Thunderbolt يُشترى منفصلاً.

${alt('B850GP', 'لوحة B850 من MSI بالمزايا الأساسيّة نفسها تقريباً إن وجدتها أرخص.')}
https://www.asus.com/motherboards-components/motherboards/tuf-gaming/tuf-gaming-b850-plus-wifi/`,
  },
  {
    categoryId: MB, brand: 'Gigabyte', name: 'B850 Gaming WiFi6', tdpWattage: 10, performanceTier: 3,
    imageUrl: 'https://m.media-amazon.com/images/I/81t6yGq9YSL._AC_SL1500_.jpg',
    specs: { lan: '1GbE', wifi: 'Wi-Fi 6', maxRam: '256GB', socket: 'AM5', chipset: 'B850', m2Slots: '3', ramType: 'DDR5', formFactor: 'ATX', memorySpeed: '8200 MT/s (OC)', pcieVersion: 'PCIe 5.0' },
    offers: [
      A('B0DQNTSY2S'),
      U('microless', 'https://saudi.microless.com/product/gigabyte-b850-gaming-wifi6-am5-atx-motherboards-amd-b850-chipset-4x-ddr5-dimm-slots-up-to-256gb-max-memory-1x-pcie-x16-3x-m-2-slots-wi-fi-6-bt-5-3-connectivity-b850-gaming-wf6/'),
    ],
    description: `### Gigabyte B850 GAMING WIFI6

من أرخص لوحات B850 بحجم ATX، لمعالجات Ryzen 7000 و8000 و9000. تعطيك منفذ كرت ومنفذ M.2 من الجيل الخامس وواي‑فاي مدمجاً، وتوفّر على حساب الشبكة وسرعة منافذ USB — مناسبة لتجميعة ألعاب اقتصاديّة على منصّة AM5.

**التقنيات الأساسية المدعومة:**

[green]منفذ كرت شاشة PCIe 5.0 بعرض x16:[/green] متّصل بالمعالج، فلا يُخنق أيّ كرتٍ حاليّ.

[green]منفذ M.2 من الجيل الخامس + منفذ من الجيل الرابع:[/green] كلاهما متّصل بالمعالج بعرض x4، ويقبلان أقراصاً حتى طول 22110.

[green]ذاكرة DDR5 حتى 256 جيجابايت و8200 MT/s كسر سرعة:[/green] أربعة منافذ، مع AMD EXPO وXMP.

[green]واي‑فاي 6 وبلوتوث 5.3 مدمجان:[/green] بلا كرت شبكة إضافيّ.

[green]ثلاث ترويسات ARGB Gen2 وزرّ Q-Flash Plus:[/green] إضاءة المراوح من اللوحة، وتحديث BIOS بلا معالج.

[yellow]مدعوم جزئياً أو ليس الأفضل فيه:[/yellow]

* ⚠️ منفذ M.2 الثالث (من الشيبست) بعرض **x2** فقط — نصف سرعة قرص الجيل الرابع.
* واي‑فاي 6 على نطاقي 2.4 و5 جيجاهرتز بعرض 80 ميجاهرتز — لا نطاق 6 جيجاهرتز.
* منفذ USB-C الخلفيّ بسرعة 5 جيجابت فقط، ومنفذا USB-A بسرعة 10 جيجابت.
* المنفذ الرئيسيّ يقبل **كرت شاشة أو قرص NVMe فقط** بحسب Gigabyte، والمنافذ الطويلة الثلاثة الأخرى تعمل بسرعة x1.

[red]غير مدعوم أو ليس من مزاياه الرئيسية:[/red]

* لا شبكة 2.5 جيجابت — الشبكة السلكيّة 1 جيجابت.

${alt('B850GX', 'أختها الأغلى قليلاً بشبكة 2.5 جيجابت وواي‑فاي 6E.')}
https://www.gigabyte.com/Motherboard/B850-GAMING-WIFI6-rev-1x`,
  },
  {
    categoryId: MB, brand: 'Gigabyte', name: 'B850 AORUS Elite WiFi7 ICE', tdpWattage: 10, performanceTier: 4,
    imageUrl: 'https://m.media-amazon.com/images/I/71zPrmlv+sL._AC_SL1500_.jpg',
    specs: { lan: '2.5GbE', wifi: 'Wi-Fi 7', color: 'White', maxRam: '256GB', socket: 'AM5', chipset: 'B850', m2Slots: '3', ramType: 'DDR5', formFactor: 'ATX', memorySpeed: '8200 MT/s (OC)', pcieVersion: 'PCIe 5.0' },
    offers: [
      A('B0DQLKRXKW'),
      U('microless', 'https://saudi.microless.com/product/gigabyte-b850-aorus-elite-wifi7-ice-am5-atx-motherboard-amd-b850-chipset-4x-ddr5-dimm-slots-up-to-256gb-max-memory-1x-pcie-5-0-x16-3x-m-2-slots-wifi-bt-white-b850-a-elite-wf7-ice/'),
    ],
    description: `### Gigabyte B850 AORUS ELITE WIFI7 ICE

النسخة **البيضاء** من B850 AORUS Elite، لمعالجات Ryzen 7000 و8000 و9000 — لوحةٌ وألواح تبريد بيضاء تناسب تجميعةً بيضاء بالكامل، بمنافذ M.2 الثلاثة كلّها بعرض x4 وواي‑فاي 7.

**التقنيات الأساسية المدعومة:**

[green]ثلاثة منافذ M.2 بعرض x4 كاملاً:[/green] الأوّل من الجيل الخامس، واثنان من الجيل الرابع (أحدهما من الشيبست)، وتقبل كلّها أقراصاً حتى طول 25110 — مع مشتّتاتٍ تُركّب بلا براغٍ (EZ-Latch Click).

[green]منفذ كرت شاشة PCIe 5.0 بعرض x16 مع EZ-Latch Plus:[/green] متّصل بالمعالج، ويُفكّ الكرت بلا ضغطٍ على مشبكٍ تحته.

[green]واي‑فاي 7 وبلوتوث 5.4 وشبكة 2.5 جيجابت:[/green] على النطاقات الثلاثة (2.4 و5 و6 جيجاهرتز)، وهوائيّ يُركّب بلا ربط (WIFI EZ-Plug).

[green]منفذ USB-C أماميّ بسرعة 20 جيجابت:[/green] لصندوقٍ فيه منفذ USB-C سريع، وفي الخلف USB-C بسرعة 10 جيجابت واثنا عشر منفذاً آخر.

[green]ذاكرة DDR5 حتى 256 جيجابايت و8200 MT/s كسر سرعة:[/green] أربعة منافذ مع AMD EXPO.

[green]Q-Flash Plus وثلاث ترويسات ARGB Gen2:[/green] تحديث BIOS بلا معالج، وإضاءة المراوح من اللوحة.

[yellow]مدعوم جزئياً أو ليس الأفضل فيه:[/yellow]

* ⚠️ في الخلف منفذ عرض واحد فقط (DisplayPort) — منفذ HDMI داخليّ مخصّص لشاشة حساسات داخل الصندوق.
* المنفذ الرئيسيّ يقبل **كرت شاشة أو قرص NVMe فقط** بحسب Gigabyte، والمنفذان الطويلان الآخران بسرعة x1.

[red]غير مدعوم أو ليس من مزاياه الرئيسية:[/red]

* لا USB4 ولا شبكة 5 جيجابت.

${alt('B850AE', 'اللوحة نفسها باللون الأسود إن لم يكن اللون الأبيض مهمّاً لك.')}
https://www.gigabyte.com/Motherboard/B850-AORUS-ELITE-WIFI7-ICE-rev-1x`,
  },
  {
    categoryId: MB, brand: 'MSI', name: 'Z790 GAMING PLUS WiFi', tdpWattage: 15, performanceTier: 3,
    imageUrl: 'https://m.media-amazon.com/images/I/81gYKM433dL._AC_SL1500_.jpg',
    specs: { lan: '2.5GbE', wifi: 'Wi-Fi 6E', maxRam: '256GB', socket: 'LGA1700', chipset: 'Z790', m2Slots: '4', ramType: 'DDR5', formFactor: 'ATX', memorySpeed: '7200+ MT/s (OC)', pcieVersion: 'PCIe 5.0' },
    offers: [
      A('B0CFY88TFH'),
      U('microless', 'https://saudi.microless.com/product/msi-z790-gaming-plus-wifi-lga-1700-atx-motherboard-intel-z790-chipset-4x-ddr5-slots-up-to-256gb-max-memory-3x-pcie-x16-slots-4x-m-2-slots-911-7e06-084/'),
    ],
    description: `### MSI Z790 GAMING PLUS WIFI

لوحة ATX على شيبست Z790 لمعالجات Intel من الجيل 12 و13 و14 (مقبس LGA1700)، تسمح بكسر سرعة معالجات K. تناسب من يريد i5-14600K أو i7-14700K بلوحةٍ كاملة المنافذ دون سعر الفئة العليا.

**التقنيات الأساسية المدعومة:**

[green]أربعة منافذ M.2 بعرض x4 من الجيل الرابع:[/green] مساحةٌ لأربعة أقراص NVMe، واثنان منها يقبلان أقراص M.2 SATA أيضاً — مع ستّة منافذ SATA للأقراص الصلبة.

[green]منفذ كرت شاشة PCIe 5.0 بعرض x16:[/green] متّصل بالمعالج، ومنفذٌ ثانٍ من الجيل الرابع بعرض x4.

[green]ذاكرة DDR5 حتى 256 جيجابايت و7200+ MT/s كسر سرعة:[/green] أربعة منافذ مع Intel XMP 3.0.

[green]واي‑فاي 6E وبلوتوث 5.3 وشبكة Intel 2.5 جيجابت:[/green] اتّصالٌ على نطاق 6 جيجاهرتز أيضاً.

[green]USB-C خلفيّ بسرعة 20 جيجابت + USB-C أماميّ بسرعة 10 جيجابت:[/green] وترويسة لكرت USB4 إن احتجته لاحقاً.

[green]أربعة مصابيح EZ Debug وزرّ Flash BIOS:[/green] تشخيص عطل الإقلاع وتحديث BIOS بلا معالج.

[yellow]مدعوم جزئياً أو ليس الأفضل فيه:[/yellow]

* ⚠️ منصّة LGA1700 لن تستقبل معالجاتٍ جديدة — الجيل 14 هو آخرها، فالترقية لاحقاً تعني لوحةً جديدة.
* لا منفذ M.2 من الجيل الخامس — الجيل الخامس للكرت فقط.
* الصوت بشريحة Realtek ALC897 الأساسيّة، ومنافذ USB الخلفيّة سبعة فقط (أربعة منها USB 2.0).

[red]غير مدعوم أو ليس من مزاياه الرئيسية:[/red]

* لا واي‑فاي 7 ولا منافذ USB4 مدمجة.

${alt('Z790P', 'لوحة Z790 من MSI أرخص بكثير إن لم تحتج منفذ USB-C بسرعة 20 جيجابت.')}
https://www.msi.com/Motherboard/Z790-GAMING-PLUS-WIFI`,
  },
  {
    categoryId: MB, brand: 'ASUS', name: 'TUF Gaming Z890-Pro WiFi', tdpWattage: 15, performanceTier: 4,
    imageUrl: 'https://m.media-amazon.com/images/I/81NBGE9vaPL._AC_SL1500_.jpg',
    specs: { lan: '2.5GbE', wifi: 'Wi-Fi 7', maxRam: '256GB', socket: 'LGA1851', chipset: 'Z890', m2Slots: '4', ramType: 'DDR5', formFactor: 'ATX', memorySpeed: '9066+ MT/s (OC)', pcieVersion: 'PCIe 5.0' },
    offers: [
      A('B0DJDG5GGN'),
      U('cazasouq', 'https://www.cazasouq.com/product/asus-tuf-gaming-z890-pro-wifi-motherboard'),
    ],
    description: `### ASUS TUF GAMING Z890-PRO WIFI

لوحة ATX على شيبست Z890 لمعالجات Intel Core Ultra (السلسلة 200)، من سلسلة TUF. ما يميّزها عن أخواتها في الفئة: **منفذا Thunderbolt 4** في الخلف — مناسبة لمن يستعمل أقراصاً أو شاشاتٍ خارجيّة سريعة مع معالج Core Ultra 7 أو 9.

**التقنيات الأساسية المدعومة:**

[green]منفذا Thunderbolt 4 (USB-C) في الخلف:[/green] نقلٌ حتى 40 جيجابت/ث، ويُخرجان صورةً لشاشة 8K أو شاشتين 4K من رسوميّات المعالج.

[green]أربعة منافذ M.2 بعرض x4 أوّلها من الجيل الخامس:[/green] واحدٌ من الجيل الخامس وثلاثة من الجيل الرابع، وآخرها يقبل M.2 SATA أيضاً — بتركيبٍ بلا براغٍ (Q-Latch وQ-Slide).

[green]منفذ كرت شاشة PCIe 5.0 بعرض x16 مع Q-Release Slim:[/green] وثلاثة منافذ أخرى من الجيل الرابع.

[green]ذاكرة DDR5 حتى 256 جيجابايت و9066+ MT/s كسر سرعة:[/green] أربعة منافذ تدعم شرائح CUDIMM الأسرع.

[green]واي‑فاي 7 وبلوتوث 5.4 وشبكة Intel 2.5 جيجابت:[/green] وستّة منافذ USB-A خلفيّة كلّها بسرعة 10 جيجابت.

[green]USB-C أماميّ بسرعة 20 جيجابت وشحن 30 واط:[/green] يشحن الجوال بسرعة من منفذ الصندوق، مع زرّ BIOS FlashBack ومصابيح Q-LED.

[yellow]مدعوم جزئياً أو ليس الأفضل فيه:[/yellow]

* ⚠️ منافذ USB الخلفيّة ثمانية فقط (منفذا Thunderbolt وستّة USB-A) — لا منافذ USB 2.0 إضافيّة للفأرة ولوحة المفاتيح.
* لا تذكر ASUS في صفحة المواصفات أيّ المنافذ تتشارك المسارات؛ تحيل إلى صفحة دعمٍ منفصلة.

[red]غير مدعوم أو ليس من مزاياه الرئيسية:[/red]

* لا شبكة 5 جيجابت ولا Thunderbolt 5.

${alt('TUFZ890', 'أختها في سلسلة TUF إن لم تحتج منفذي Thunderbolt 4.')}
https://www.asus.com/motherboards-components/motherboards/tuf-gaming/tuf-gaming-z890-pro-wifi/`,
  },
  {
    categoryId: MB, brand: 'Gigabyte', name: 'Z890 AORUS PRO ICE', tdpWattage: 15, performanceTier: 5,
    imageUrl: 'https://m.media-amazon.com/images/I/81Tlfs-JcCL._AC_SL1500_.jpg',
    specs: { lan: '5GbE', wifi: 'Wi-Fi 7', color: 'White', maxRam: '256GB', socket: 'LGA1851', chipset: 'Z890', m2Slots: '5', ramType: 'DDR5', formFactor: 'ATX', memorySpeed: '9500 MT/s (OC)', pcieVersion: 'PCIe 5.0' },
    offers: [
      A('B0DK7LQMMP'),
      U('microless', 'https://saudi.microless.com/product/gigabyte-z890-aorus-pro-ice-lga-1851-atx-motherboard-intel-z890-express-chipset-4x-ddr5-dimm-slot-up-to-256gb-max-memory-wi-fi-7-bt-5-4-1x-pcie-5-0-x16-5x-m-2-slots-white-z890-aorus-pro-ice/'),
    ],
    description: `### Gigabyte Z890 AORUS PRO ICE

لوحة Z890 **بيضاء** من فئة AORUS PRO لمعالجات Intel Core Ultra (السلسلة 200): خمسة منافذ M.2 وشبكة 5 جيجابت ومنفذا Thunderbolt 4 — لتجميعةٍ بيضاء بمعالج Core Ultra 7 أو 9 وأقراصٍ كثيرة.

**التقنيات الأساسية المدعومة:**

[green]خمسة منافذ M.2 بعرض x4:[/green] الأوّل من الجيل الخامس ويقبل حتى طول 25110، وأربعة من الجيل الرابع، وأحدها يقبل M.2 SATA أيضاً — مساحةٌ لخمسة أقراص NVMe بلا كرت إضافيّ.

[green]شبكة 5 جيجابت وواي‑فاي 7 (Intel BE200) وبلوتوث 5.4:[/green] واي‑فاي على النطاقات الثلاثة بعرض 320 ميجاهرتز.

[green]منفذا Thunderbolt 4 في الخلف:[/green] حتى 40 جيجابت/ث مع أجهزة Thunderbolt، ويُخرجان صورة شاشة 5K من رسوميّات المعالج.

[green]ذاكرة DDR5 حتى 256 جيجابايت و9500 MT/s كسر سرعة:[/green] أربعة منافذ مع XMP.

[green]USB-C أماميّ بسرعة 20 جيجابت:[/green] وفي الخلف منفذان USB-A بسرعة 10 جيجابت وأربعة بسرعة 5 وأربعة USB 2.0.

[green]منفذ كرت PCIe 5.0 بعرض x16:[/green] متّصل بالمعالج، ومنفذان آخران من الجيل الرابع (x4 وx1).

[yellow]مدعوم جزئياً أو ليس الأفضل فيه:[/yellow]

* ⚠️ **لا HDMI ولا DisplayPort في الخلف** — الصورة من رسوميّات المعالج تخرج عبر منفذي Thunderbolt فقط (والـHDMI الداخليّ لشاشة حساسات). مع كرت شاشة لا يهمّك هذا.
* المنفذ الرئيسيّ يقبل **كرت شاشة أو قرص NVMe فقط** بحسب Gigabyte.
* مزايا واي‑فاي 7 تحتاج Windows 11 بإصدارٍ حديث (24H2) بحسب Gigabyte.

[red]غير مدعوم أو ليس من مزاياه الرئيسية:[/red]

* لا Thunderbolt 5.

${alt('Z890AW', 'لوحة Z890 بيضاء من ROG إن كانت أرخص في وقت شرائك.')}
https://www.gigabyte.com/Motherboard/Z890-AORUS-PRO-ICE`,
  },
  {
    categoryId: MB, brand: 'Gigabyte', name: 'X870M AORUS Elite WiFi7', tdpWattage: 15, performanceTier: 4,
    imageUrl: 'https://m.media-amazon.com/images/I/81gkqCddTRL._AC_SL1500_.jpg',
    specs: { lan: '2.5GbE', wifi: 'Wi-Fi 7', maxRam: '256GB', socket: 'AM5', chipset: 'X870', m2Slots: '2', ramType: 'DDR5', formFactor: 'Micro-ATX', memorySpeed: '8200 MT/s (OC)', pcieVersion: 'PCIe 5.0' },
    offers: [
      A('B0FJ8WS263'),
      U('microless', 'https://saudi.microless.com/product/gigabyte-x870m-aorus-elite-wifi7-am5-micro-atx-motherboard-amd-x870-chipset-4x-ddr5-dimm-slots-up-to-256gb-max-memory-1x-pcie-5-0-x16-2x-m-2-slots-wifi-7-bt5-4-x870m-a-elite-wf7/'),
    ],
    description: `### Gigabyte X870M AORUS ELITE WIFI7

لوحة **Micro-ATX** على شيبست X870 لمعالجات Ryzen 7000 و8000 و9000 — مزايا X870 (منفذا USB4 وواي‑فاي 7) في حجمٍ يناسب الصناديق الصغيرة.

**التقنيات الأساسية المدعومة:**

[green]منفذا USB4 (USB-C) في الخلف:[/green] نقلٌ حتى 40 جيجابت/ث لأقراصٍ خارجيّة سريعة، ويُخرجان صورة DisplayPort حتى 4K بتردّد 240 هرتز من رسوميّات المعالج.

[green]منفذ كرت شاشة PCIe 5.0 بعرض x16:[/green] متّصل بالمعالج، ومنفذٌ ثانٍ من الجيل الرابع بعرض x4.

[green]منفذ M.2 من الجيل الخامس + منفذ من الجيل الرابع:[/green] كلاهما بعرض x4، والأوّل يقبل حتى طول 25110.

[green]واي‑فاي 7 وبلوتوث 5.4 وشبكة 2.5 جيجابت:[/green] على النطاقات الثلاثة (2.4 و5 و6 جيجاهرتز).

[green]ذاكرة DDR5 حتى 256 جيجابايت و8200 MT/s كسر سرعة:[/green] أربعة منافذ كاملة رغم الحجم الصغير.

[green]USB-C أماميّ بسرعة 20 جيجابت وزرّا Clear CMOS وQ-Flash Plus في الخلف:[/green] إعادة ضبط BIOS وتحديثه بلا فتح الصندوق ولا معالج.

[yellow]مدعوم جزئياً أو ليس الأفضل فيه:[/yellow]

* ⚠️ منفذان M.2 فقط ومنفذان SATA فقط — أقلّ من لوحات ATX.
* المنفذ الرئيسيّ يقبل **كرت شاشة أو قرص NVMe فقط** بحسب Gigabyte.
* سعرها أعلى من لوحات B850M ذات الحجم نفسه، والفرق أساساً منفذا USB4.

[red]غير مدعوم أو ليس من مزاياه الرئيسية:[/red]

* لا شبكة 5 جيجابت.

${alt('B850MM', 'لوحة Micro-ATX أرخص بثلاثة منافذ M.2 وشبكة 5 جيجابت إن لم تحتج USB4.')}
https://www.gigabyte.com/Motherboard/X870M-AORUS-ELITE-WIFI7`,
  },
];

// ---------------------------------------------------------------- التنفيذ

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
writeFileSync(`backups/added-missing-a-${stamp}.json`, JSON.stringify({ PARTS }, null, 2));
console.log(`\nنسخة احتياطية: backups/added-missing-a-${stamp}.json`);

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
console.log(`\nالتالي (الأسعار):\n  ${ids.join(' ')}`);
await prisma.$disconnect();
