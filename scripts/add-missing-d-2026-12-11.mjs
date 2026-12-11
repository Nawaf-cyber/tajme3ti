/**
 * ============ القطع الناقصة — الدفعة د: الشاشات (6) — 2026-12-11 ============
 *
 * من جدول _preview/missing-parts-2026-11-30.md (١٤ شاشة) بطلب نوّاف «أبدا» — بالطريقة نفسها (أمازون عبر Scrape.do).
 * أُعيد فحص التوفّر (2026-12-11): الشرط **متوفّرة في متجرين يُسحبان آليّاً** + صفحة الشركة + شروط خطّة الشاشات.
 *
 * أُضيف ٦. وسقط/عُلّق ٨:
 *   - XG32UCWMG وG2721P: نافدتان في مايكرولس ولا متجر ثانٍ متوفّر.
 *   - AW3425DWM وAW2725Q: مايكرولس فقط — أمازون بلا سعر (غير متاح).
 *   - مُعلّقتان لقرار نوّاف — البائع الوحيد إنفيني آرك (موقعه + عرضه في أمازون):
 *     VG249QM5A (إنفيني آرك 449 + أمازون B0FXMQWXC1 «Sold by INFINIARC»)، 32GX870B (إنفيني آرك 3899 + أمازون B0HBQSV28D).
 *   - مُعلّقتان لقرار نوّاف — عريضتان 3440×1440: MPG 341CQR QD-OLED X36 وLG 34GX90SB-W؛ lib/monitor-match يعدّ
 *     x1440 = 1440p فيحكم بإطارات 2560×1440 وهي أقلّ بنحو الثلث من البكسلات ⇒ حكم «تناسب كرتك» متفائل.
 *   - EW270Q: مايكرولس نافد، لكن جرير (677586، «Manufacturer No EW270Q»، 699 Add to Cart) + أمازون من BenQ ⇒ نجحت.
 *
 * التحقّق: أمازون — Model Number في جدول الصفحة (MO27Q2A EK · 90LM0B60-B01371/XG27ACDMS · EW270Q · FO32U2 EK ·
 *   GS25F2A EK · 27G610A-B.AEUQ)؛ الصورة = عنصر MAIN (ولـGS25F2A الصورة الثانية: الأولى عليها «144Hz»).
 *   المواصفات من صفحات الشركات في لوحة المتصفّح: gigabyte.com /sp (وتحجب 403 بعد صفحات)، rog.asus.com /spec،
 *   benq.com en-me /monitor/home/ew270q/spec.html، lg.com sa_en (جدول المواصفات).
 *   ⚠️ LG 27G610A: العنوان «HDMI 2.0» وصورة المنافذ «HDMI 2.1 x2» وجدولها بلا نسخة ⇒ سُجّل 2.0 (الأحوط).
 *   ⚠️ FO32U2: جدول Gigabyte «Panel Type: OLED» وصفحتها «QD-OLED powered by Samsung» ⇒ QD-OLED؛ ولا تذكر VRR ⇒ بلا حقل vrr.
 *
 *   node scripts/add-missing-d-2026-12-11.mjs           # عرض
 *   node scripts/add-missing-d-2026-12-11.mjs --apply   # تنفيذ
 */
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { writeFileSync } from 'node:fs';
import 'dotenv/config';

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
const apply = process.argv.includes('--apply');

const A = (asin) => ({ store: 'amazon', url: `https://www.amazon.sa/dp/${asin}` });
const U = (store, url) => ({ store, url });
const ML = (slug) => U('microless', `https://saudi.microless.com/product/${slug}/`);

const ALT = {
  MO28G: ['Gigabyte', 'MO27Q28G'],
  AQDMGR: ['ASUS', 'ROG Strix OLED XG27AQDMGR'],
  VG27AQ5A: ['ASUS', 'TUF Gaming VG27AQ5A'],
  MO32U2: ['Gigabyte', 'MO32U2'],
  G24I: ['Xiaomi', 'G24i 2026'],
  X24: ['MSI', 'MAG 274QF X24'],
};
const altIds = {};
const alt = (k, ...why) => `---\nبإمكانك التوجه إلى [${ALT[k][0]} ${ALT[k][1]}](/components/@@${k}@@) إذا كان توجهك يتركز على الآتي:\n${why.map((w) => `* ${w}`).join('\n')}`;

const PARTS = [
  /* ============================== Gigabyte MO27Q2A ============================== */
  {
    brand: 'Gigabyte', name: 'MO27Q2A', tdpWattage: 0, performanceTier: null,
    imageUrl: 'https://m.media-amazon.com/images/I/41uRXdpthfL._SL1500_.jpg',
    specs: { hdr: 'DisplayHDR True Black 400', vrr: 'G-Sync Compatible', usbC: 'Yes', panel: 'QD-OLED', sizeInch: '27', speakers: 'Yes', curvature: 'Flat', dpVersion: '1.4', refreshHz: '280', resolution: '2560x1440', responseMs: '0.03', hdmiVersion: '2.1', responseType: 'GtG', brightnessNits: '250' },
    offers: [
      A('B0FR4WWBSB'),
      ML('gigabyte-mo27q2a-gaming-monitor-27-qd-oled-display-qhd-resolution-280hz-refresh-rate-0-03ms-response-time-amd-freesync-premium-pro-nvidia-g-sync-technology-mo27q2a'),
      U('infiniarc', 'https://www.infiniarc.com/shop/monitor/mo27q2a-ek-gigabyte-mo27q2a-27-2560-x-1440-qd-oled-2k-qhd-280hz-0-03ms-hdr400-true-black-freesync-g-sync-compatible-gaming-monitor-10368'),
    ],
    description: `### Gigabyte MO27Q2A

شاشة ألعاب 27 بوصة بلوحة QD-OLED ودقّة 1440p بتردّد 280 هرتز واستجابة 0.03ms، بسطحٍ مضادّ للانعكاس. لمن يملك كرتاً قوياً في 1440p ويبي سرعة OLED وألوانه، مع منافذ كاملة وحاملٍ يتحرّك في كلّ الاتجاهات.

**التقنيات الأساسية المدعومة:**

[green]280 هرتز و0.03ms (GtG):[/green] حركةٌ نقيّة جداً في ألعاب التصويب، وشهادة ClearMR 15000 لوضوح الحركة.

[green]لوحة QD-OLED بتباين 1.5M:1:[/green] سوادٌ حقيقيّ بلا توهّج، وألوان DCI-P3 99% بعمق 10 بت، ومعايرة من المصنع (ΔE أقلّ من 2).

[green]DisplayHDR True Black 400:[/green] لمعانٌ يصل 1000 شمعة في المساحات الصغيرة (3% من الشاشة) في ألعاب HDR.

[green]منفذا HDMI 2.1 وDisplayPort 1.4 وUSB-C:[/green] توصل الكمبيوتر وجهاز ألعاب حديثاً معاً، وتوصل لابتوباً بكابل USB-C للصورة مع شحن 18 واط، وفيها منفذا USB 3.2.

[green]حاملٌ يرتفع 130 مم ويميل ويدور ويقف عمودياً (Pivot):[/green] مع سمّاعتين 5 واط.

[green]ضمان 3 سنوات يشمل احتراق الشاشة (Burn-in):[/green] بحسب Gigabyte، مع تقنيات حماية OLED.

[yellow]مدعوم جزئياً أو ليس الأفضل فيه:[/yellow]

* ⚠️ **سطوع الشاشة الكاملة 250 شمعة** (SDR): المشاهد الساطعة الواسعة أخفت من شاشات LCD، والـ1000 للنقاط الصغيرة فقط.
* خطر الاحتراق المعتاد في OLED مع العناصر الثابتة — وإن كان الضمان يشمله.
* Gigabyte تذكر في صفحتها توافق G-Sync Compatible فقط ولا تذكر FreeSync.

[red]غير مدعوم أو ليس من مزاياه الرئيسية:[/red]

* ليست 4K، ولا DisplayPort 2.1 (المنفذ نسخة 1.4).

${alt('MO28G', 'شاشة OLED بالتردّد نفسه (280) لكن بلوحة WOLED أسطع (335 شمعة) وشهادة True Black 500.')}
https://www.gigabyte.com/Monitor/MO27Q2A`,
  },

  /* ============================== ASUS ROG Strix OLED XG27ACDMS ============================== */
  {
    brand: 'ASUS', name: 'ROG Strix OLED XG27ACDMS', tdpWattage: 0, performanceTier: null,
    imageUrl: 'https://m.media-amazon.com/images/I/5145H7zu5nL._SL1500_.jpg',
    specs: { dsc: 'Yes', hdr: 'HDR10', vrr: 'Adaptive-Sync · G-Sync Compatible', usbC: 'Yes', panel: 'QD-OLED', sizeInch: '26.5', speakers: 'No', curvature: 'Flat', dpVersion: '1.4', refreshHz: '280', resolution: '2560x1440', responseMs: '0.03', hdmiVersion: '2.1', responseType: 'GtG', brightnessNits: '250' },
    offers: [
      A('B0FFNCN9CX'),
      ML('asus-rog-strix-xg27acdms-gaming-monitor-27-qd-oled-display-qhd-resolution-280hz-refresh-rate-0-03ms-gtg-response-time-nvidia-g-sync-amd-freesync-preimum-pro-90lm0b60-b01371'),
    ],
    description: `### ASUS ROG Strix OLED XG27ACDMS

شاشة ألعاب من ROG بلوحة QD-OLED مقاس 26.5 بوصة ودقّة 1440p بتردّد 280 هرتز واستجابة 0.03ms. لمن يبي OLED سريعاً في 1440p مع حاملٍ مرن وضمانٍ يشمل الاحتراق.

**التقنيات الأساسية المدعومة:**

[green]280 هرتز و0.03ms (GtG):[/green] مع شهادة VESA AdaptiveSync Display 280Hz وتوافق G-SYNC، وميزة ELMB لتقليل ضبابيّة الحركة.

[green]لوحة QD-OLED بتباين 1,500,000:1:[/green] ألوان 10 بت (1.07 مليار لون) ومعايرة ΔE≤2، وسطح مضادّ للانعكاس.

[green]لمعان HDR يصل 1000 شمعة:[/green] في المساحات الصغيرة، ودعم HDR10.

[green]DisplayPort 1.4 مع DSC وHDMI 2.1 وUSB-C:[/green] منفذ USB-C بوضع DisplayPort مع شحن 15 واط للابتوب.

[green]حاملٌ يرتفع 110 مم ويدور 45° لكلّ جهة ويقف عمودياً:[/green] وفيه مقبس حامل كاميرا (1/4 بوصة) أعلاه.

[green]ضمان 3 سنوات يشمل احتراق الشاشة:[/green] مع ASUS OLED Care.

[yellow]مدعوم جزئياً أو ليس الأفضل فيه:[/yellow]

* ⚠️ **سطوع الشاشة الكاملة 250 شمعة**: المشاهد الساطعة الواسعة أخفت من شاشات LCD.
* منفذ HDMI واحد فقط — إن أردت جهاز ألعاب وكمبيوتراً معاً فالثاني على DisplayPort أو USB-C.
* ASUS تذكر HDR10 فقط، بلا شهادة DisplayHDR في صفحة المواصفات.
* خطر الاحتراق المعتاد في OLED مع العناصر الثابتة.

[red]غير مدعوم أو ليس من مزاياه الرئيسية:[/red]

* لا سمّاعات مدمجة (منفذ سمّاعة رأس فقط).

${alt('AQDMGR', 'شاشة OLED من ROG بلوحة WOLED لامعة بـ240 هرتز، وسعرها عادةً أقلّ.')}
https://rog.asus.com/monitors/27-to-31-5-inches/rog-strix-oled-xg27acdms/spec/`,
  },

  /* ============================== BenQ EW270Q (أبيض) ============================== */
  {
    brand: 'BenQ', name: 'EW270Q', tdpWattage: 0, performanceTier: null,
    imageUrl: 'https://m.media-amazon.com/images/I/51iZnUawLcL._SL1500_.jpg',
    specs: { hdr: 'HDR10', vrr: 'FreeSync Premium', usbC: 'Yes', color: 'White', panel: 'IPS', sizeInch: '27', speakers: 'Yes', curvature: 'Flat', dpVersion: '1.4', refreshHz: '200', resolution: '2560x1440', responseMs: '1', hdmiVersion: '2.0', responseType: 'GtG', brightnessNits: '350' },
    offers: [
      A('B0FW6QPF1W'),
      U('jarir', 'https://www.jarir.com/sa-en/benq-ew270q-lcd-monitors-677586.html'),
    ],
    description: `### BenQ EW270Q

شاشة 27 بوصة بيضاء من BenQ بدقّة 1440p ولوحة IPS بتردّد 200 هرتز، تجمع الألعاب والعمل: USB-C يشحن اللابتوب 65 واط، وسمّاعتان 5 واط. للتجميعات البيضاء ولمن يستعمل الشاشة للابتوب العمل والكمبيوتر معاً.

**التقنيات الأساسية المدعومة:**

[green]200 هرتز و1ms (GtG) مع FreeSync Premium:[/green] أسرع من شاشات المكتب المعتادة، وفيها تقليل ضبابيّة الحركة.

[green]USB-C بشحن 65 واط:[/green] يوصل الصورة والبيانات ويشحن أغلب اللابتوبات بكابلٍ واحد.

[green]ألوان 90% من P3 بعمق 10 بت (1.07 مليار لون):[/green] بسطوع 350 شمعة وسطحٍ غير لامع، وأوضاع HDRi للألعاب والأفلام.

[green]سمّاعتان 5 واط:[/green] تكفي للاستعمال اليوميّ بلا سمّاعات خارجيّة.

[green]حماية العين:[/green] شهادات TÜV لمنع الوميض وتقليل الضوء الأزرق.

[yellow]مدعوم جزئياً أو ليس الأفضل فيه:[/yellow]

* ⚠️ **الحامل يميل ويدور فقط** (ميل -5 إلى 20°، دوران 20° لكلّ جهة) — لا رفع ولا تدوير عمودي.
* منفذ HDMI واحد نسخته 2.0 — للـ200 هرتز كاملة في 1440p استعمل DisplayPort.
* HDR10 بسطوع 350 شمعة: دعمٌ أساسيّ، لا يقارن بشاشات DisplayHDR 600 أو OLED.
* تباين IPS الأصليّ 1200:1 — السواد رماديّ قليلاً في الغرف المظلمة.

[red]غير مدعوم أو ليس من مزاياه الرئيسية:[/red]

* لا G-Sync Compatible في صفحة BenQ (المذكور FreeSync Premium).

${alt('VG27AQ5A', 'شاشة ألعاب 1440p أعلى تردّداً (210 هرتز)، بلا USB-C ولا سمّاعات.')}
https://www.benq.com/en-me/monitor/home/ew270q/spec.html`,
  },

  /* ============================== Gigabyte AORUS FO32U2 ============================== */
  {
    brand: 'Gigabyte', name: 'AORUS FO32U2', tdpWattage: 0, performanceTier: null,
    imageUrl: 'https://m.media-amazon.com/images/I/4119wWhcUlL._SL1500_.jpg',
    specs: { hdr: 'DisplayHDR True Black 400', usbC: 'Yes', panel: 'QD-OLED', sizeInch: '31.5', speakers: 'Yes', curvature: 'Flat', dpVersion: '1.4', refreshHz: '240', resolution: '3840x2160', responseMs: '0.03', hdmiVersion: '2.1', responseType: 'GtG', brightnessNits: '250' },
    offers: [
      A('B0CYQD77M5'),
      ML('gigabyte-aorus-fo32u2-gaming-monitor-32-4k-uhd-oled-display-240hz-refresh-rate-0-03ms-gtg-response-time-tactical-switch-black-equalizer-2-0-6-axis-color-control-black-fo32u2-ek'),
    ],
    description: `### Gigabyte AORUS FO32U2

شاشة ألعاب 32 بوصة (31.5) من فئة AORUS بلوحة QD-OLED من Samsung ودقّة 4K بتردّد 240 هرتز واستجابة 0.03ms. مكانها مع كرتٍ قويّ جداً يلعب على 4K، لمن يبي أعلى جودة صورة وسرعة في شاشةٍ واحدة.

**التقنيات الأساسية المدعومة:**

[green]4K بتردّد 240 هرتز و0.03ms (GtG):[/green] وضوح 4K مع سرعة شاشات المنافسات، وشهادة ClearMR 13000.

[green]لوحة QD-OLED بتباين 1.5M:1:[/green] ألوان DCI-P3 99% بعمق 10 بت، ومعايرة من المصنع (ΔE أقلّ من 2)، وسطح مضادّ للانعكاس.

[green]DisplayHDR True Black 400:[/green] لمعان يصل 1000 شمعة في المساحات الصغيرة (3%).

[green]منفذا HDMI 2.1 وDisplayPort 1.4 وUSB-C مع KVM:[/green] تتحكّم بجهازين بلوحة مفاتيح وفأرةٍ واحدة، وUSB-C يشحن 18 واط، وفيها صورة داخل صورة (PiP/PbP).

[green]ميزات AORUS للألعاب:[/green] Tactical Switch لتكبير جزء من الشاشة، وBlack Equalizer 2.0 لإظهار الظلال، وسمّاعتان 5 واط ومنفذ ميكروفون.

[green]حاملٌ يرتفع 130 مم ويميل ويدور ويقف عمودياً:[/green] وضمان 3 سنوات بحسب Gigabyte.

[yellow]مدعوم جزئياً أو ليس الأفضل فيه:[/yellow]

* ⚠️ **DisplayPort نسخة 1.4**: 4K بـ240 هرتز تحتاج ضغط DSC، وأغلب الكروت الحديثة تدعمه.
* سطوع الشاشة الكاملة 250 شمعة (SDR) — المشاهد الساطعة الواسعة أخفت من LCD.
* خطر الاحتراق المعتاد في OLED مع العناصر الثابتة.
* مزوّد طاقة خارجيّ (Adapter) لا مدمج.

[red]غير مدعوم أو ليس من مزاياه الرئيسية:[/red]

* لا تذكر Gigabyte تقنية التزامن (FreeSync/G-Sync) في صفحة هذه الشاشة.

${alt('MO32U2', 'شاشة Gigabyte بالمقاس والدقّة والتردّد نفسها (4K 240 QD-OLED)، وسعرها عادةً أقلّ.')}
https://www.gigabyte.com/Monitor/AORUS-FO32U2`,
  },

  /* ============================== Gigabyte GS25F2A ============================== */
  {
    brand: 'Gigabyte', name: 'GS25F2A', tdpWattage: 0, performanceTier: null,
    imageUrl: 'https://m.media-amazon.com/images/I/41Shy00VjzL._SL1500_.jpg',
    specs: { hdr: 'HDR10', vrr: 'Adaptive-Sync · G-Sync Compatible', usbC: 'No', panel: 'IPS', sizeInch: '24.5', speakers: 'Yes', curvature: 'Flat', dpVersion: '1.4', refreshHz: '240', resolution: '1920x1080', responseMs: '1', hdmiVersion: '2.0', responseType: 'GtG', brightnessNits: '300' },
    offers: [
      A('B0FSNSHK5X'),
      U('infiniarc', 'https://www.infiniarc.com/shop/monitor/gs25f2a-ek-gigabyte-gs25f2a-24-5-inch-fhd-1920-x-1080-ss-ips-240hz-1ms-gtg-amd-freesync-premium-hdr-ready-low-blue-light-black-gaming-monitor-13867'),
    ],
    description: `### Gigabyte GS25F2A

شاشة ألعاب اقتصاديّة 24.5 بوصة بدقّة 1080p ولوحة SS IPS بتردّد 240 هرتز. للألعاب التنافسيّة مع كرتٍ متوسّط يعطي إطاراتٍ عالية في 1080p، بأقلّ سعر لهذا التردّد.

**التقنيات الأساسية المدعومة:**

[green]240 هرتز و1ms (GtG):[/green] حركةٌ سلسة في ألعاب التصويب السريعة.

[green]مقاس 24.5 بوصة لدقّة 1080p:[/green] المقاس المعتاد للمنافسات، والصورة فيه حادّة بما يكفي لهذه الدقّة.

[green]لوحة SS IPS:[/green] زوايا رؤية 178° وتغطية 120% من sRGB.

[green]منفذا HDMI 2.0 وDisplayPort 1.4:[/green] مع Adaptive-Sync وتوافق G-Sync، وسمّاعتان 2 واط.

[yellow]مدعوم جزئياً أو ليس الأفضل فيه:[/yellow]

* ⚠️ **الحامل يميل فقط** (-5 إلى 20°) — لا رفع ولا دوران.
* HDR10 بسطوع 300 شمعة: دعمٌ اسميّ، لا تحسينٌ حقيقيّ في الصورة.
* ألوان 8 بت (16.7 مليون) وتباين 1000:1.
* للـ240 هرتز استعمل DisplayPort.

[red]غير مدعوم أو ليس من مزاياه الرئيسية:[/red]

* ليست 1440p ولا 4K — لكرتٍ قويّ شاشة 1440p أنسب.

${alt('G24I', 'شاشة 1080p أسطع (350 شمعة) بشهادة DisplayHDR 400، مقابل 200 هرتز بدل 240.')}
https://www.gigabyte.com/Monitor/GS25F2A`,
  },

  /* ============================== LG UltraGear 27G610A-B ============================== */
  {
    brand: 'LG', name: 'UltraGear 27G610A-B', tdpWattage: 0, performanceTier: null,
    imageUrl: 'https://m.media-amazon.com/images/I/41R0H3tYWqL._SL1500_.jpg',
    specs: { hdr: 'DisplayHDR 400', vrr: 'FreeSync Premium · G-Sync Compatible', usbC: 'No', panel: 'IPS', sizeInch: '27', speakers: 'No', curvature: 'Flat', dpVersion: '1.4', refreshHz: '200', resolution: '2560x1440', responseMs: '1', hdmiVersion: '2.0', responseType: 'GtG', brightnessNits: '400' },
    offers: [
      A('B0FWCJYML5'),
      ML('lg-utlragear-g6-gaming-monitor-27-ips-display-qhd-resolution-200hz-refresh-rate-1ms-gtg-faster-response-time-amd-freesync-premium-16-7m-color-display-black-27g610a-b'),
    ],
    description: `### LG UltraGear 27G610A-B

شاشة ألعاب 27 بوصة من سلسلة UltraGear G6 بدقّة 1440p ولوحة IPS بتردّد 200 هرتز وسطوع 400 شمعة. خيارٌ متوسّط لكرتٍ يلعب على 1440p، مع حاملٍ كامل الحركة.

**التقنيات الأساسية المدعومة:**

[green]200 هرتز و1ms (GtG):[/green] مع FreeSync Premium وشهادة G-SYNC Compatible.

[green]DisplayHDR 400 وسطوع 400 شمعة:[/green] أسطع من أغلب شاشات IPS في سعرها، مع تغطية 99% من sRGB.

[green]حاملٌ يرتفع 110 مم ويدور 30° لكلّ جهة ويقف عمودياً:[/green] وقاعدة على شكل L توفّر مساحة المكتب.

[green]ميزات الألعاب:[/green] Dynamic Action Sync لتقليل التأخير، وBlack Stabilizer لإظهار الأماكن المظلمة، وعلامة تصويب في المنتصف.

[green]منفذا HDMI وDisplayPort 1.4:[/green] ومنفذ سمّاعة رأس.

[yellow]مدعوم جزئياً أو ليس الأفضل فيه:[/yellow]

* ⚠️ **HDMI نسخة 2.0** بحسب عنوان صفحة LG — للـ200 هرتز كاملة في 1440p استعمل DisplayPort.
* الـ1ms في وضع «Faster» فقط بحسب LG.
* تباين IPS المعتاد — السواد رماديّ قليلاً في الغرف المظلمة.

[red]غير مدعوم أو ليس من مزاياه الرئيسية:[/red]

* لا USB-C ولا سمّاعات مدمجة.

${alt('X24', 'شاشة 1440p بتردّد أعلى (240 هرتز) لمن تركيزه الألعاب التنافسيّة.')}
https://www.lg.com/sa_en/monitors/gaming/27g610a-b/`,
  },
];

// ---------------------------------------------------------------- التنفيذ

const CAT = (await prisma.category.findFirst({ where: { name: 'Monitor' }, select: { id: true } })).id;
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
  p.categoryId = CAT;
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
writeFileSync(`backups/added-missing-d-${stamp}.json`, JSON.stringify({ PARTS }, null, 2));
console.log(`\nنسخة احتياطية: backups/added-missing-d-${stamp}.json`);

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
console.log(`\nالتالي (الأسعار):\n  npx tsx scripts/scrape-one.ts ${ids.join(' ')}`);
await prisma.$disconnect();
