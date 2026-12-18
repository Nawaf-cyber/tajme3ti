/**
 * ============ القطع الناقصة — الدفعة هـ: RX 9070 GRE + ٦ لوحات عالية — 2026-12-18 ============
 *
 * من جدول _preview/missing-parts-2026-12-17.md بطلب نوّاف «ابدأ وتأكد من المعلومات التقنية كاملة + الصورة
 * واضحة». الشرط: **متوفّرة** في متجرين يُسحبان آليّاً، ولا نسخة منها عندنا.
 *
 * التحقّق (2026-12-18):
 *   - أمازون عبر Scrape.do (بإذن نوّاف «ابحث في امازون لنفس هذي القطع» ثمّ «ابدأ»): زرّ الشراء، والتوفّر،
 *     ورقم الطراز: GV-R907GREGAMING OC-12GD، B860 AORUS ELITE WIFI7 ICE، X870E AORUS MASTER X3D (لا ICE)،
 *     Z890 AORUS MASTER (لا AI TOP)، MPG B850 Edge TI WiFi، 90MB1KR0-M0EAY0 (APEX)، 90MB1ID0-M0EAY0 (HERO لا BTF).
 *   - الصورة: hiRes للصورة المعلَّمة "variant":"MAIN" في صفحة أمازون نفسها، 1500 بكسل، وفُتحت كلّها بالعين.
 *     ⚠️ قراءةٌ أولى بتعبيرٍ أوسع التقطت صور منتجاتٍ مجاورة في الصفحة (علبة Z890 UD لصفحة Z890 MASTER،
 *     وStrix X870E-H لـAPEX، وTomahawk MAX لـEdge Ti، وMaximus EXTREME لـHERO) — فالصورة تُقرأ من كتلة MAIN
 *     وحدها، ويُنظر إليها قبل الإضافة.
 *   - مايكرولس/إنفيني آرك/كازاسوق: readProductPage (JSON-LD) = متوفّر، والطراز في العنوان والرابط.
 *   - المواصفات من صفحات الشركات بلوحة المتصفّح: AMD (RX 9070 GRE)، Gigabyte /sp (الكرت وB860 وX870E وZ890)،
 *     MSI Specification، ROG spec (APEX وHERO). مايكرولس يكتب لـHERO «حتى 192GB» وASUS تكتب 256GB ⇐ 256.
 *   - RX 9070 GRE قطعةٌ على مستوى الشريحة (مثل «Radeon RX 9070 OC»): كازاسوق يبيع XFX Swift وأمازون Gigabyte
 *     GAMING OC، ولا تتوفّر نسخة شركةٍ واحدة في متجرين. الطول والمنافذ من Gigabyte (صاحبة الصورة)، والباقي من AMD.
 *
 *   node scripts/add-missing-e-2026-12-18.mjs           # عرض
 *   node scripts/add-missing-e-2026-12-18.mjs --apply   # تنفيذ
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
const IMG = (id) => `https://m.media-amazon.com/images/I/${id}._AC_SL1500_.jpg`;

const ALT = {
  RX9070: ['AMD', 'Radeon RX 9070 OC'],
  Z890EICE: ['Gigabyte', 'Z890 AORUS Elite WiFi7 ICE'],
  X870EPRO: ['Gigabyte', 'X870E AORUS PRO X3D'],
  Z890CARBON: ['MSI', 'MPG Z890 Carbon WiFi'],
  B850TMAX: ['MSI', 'MAG B850 Tomahawk MAX WiFi'],
  CHHERO: ['ASUS', 'ROG Crosshair X870E Hero'],
  Z890E: ['ASUS', 'ROG STRIX Z890-E Gaming WiFi'],
};
const altIds = {};
const alt = (k, ...why) => `---\nبإمكانك التوجه إلى [${ALT[k][0]} ${ALT[k][1]}](/components/@@${k}@@) إذا كان توجهك يتركز على الآتي:\n${why.map((w) => `* ${w}`).join('\n')}`;

const PARTS = [
  /* ============================== AMD Radeon RX 9070 GRE ============================== */
  {
    cat: 'GPU', brand: 'AMD', name: 'Radeon RX 9070 GRE', tdpWattage: 220, performanceTier: 4,
    imageUrl: IMG('71YpirWShcL'),
    specs: { vram: '12GB', ports: '2x HDMI 2.1b, 2x DP 2.1a', lengthMm: '288', interface: 'PCIe 5.0 x16', memoryBus: '192-bit', memoryType: 'GDDR6', architecture: 'RDNA 4', powerConnectors: '2x 8-pin', boostClock: '2790 MHz' },
    offers: [
      A('B0H2W524DW'),
      U('cazasouq', 'https://www.cazasouq.com/product/xfx-swift-rx-9070gre-gaming-edition-black'),
    ],
    description: `### AMD Radeon RX 9070 GRE

أصغر كروت RX 9070 وأرخصها: معمارية RDNA 4 نفسها بذاكرة 12 جيجابايت بدل 16. كرتٌ لدقّة 1440p بإعداداتٍ عالية: نحو 87 إطاراً بالمتوسّط في 1440p بجدول Tom's Hardware — قريبٌ من RTX 3080 Ti وأعلى قليلاً من RX 7800 XT، بسعرٍ أقلّ من RX 9070.

**التقنيات الأساسية المدعومة:**

[green]48 وحدة حوسبة و3072 معالج تظليل:[/green] بتردّد Boost حتى 2790 ميجاهرتز في مواصفة AMD (نسخة Gigabyte GAMING OC في الصورة حتى 2920).

[green]12 جيجابايت GDDR6 بناقل 192 بت:[/green] بسرعة 18 جيجابت/ث وعرض نطاق 432 جيجابايت/ث، ومعها 48 ميجابايت Infinity Cache.

[green]48 مسرّع تتبّع أشعّة و96 مسرّع ذكاء اصطناعي:[/green] الجيل الذي يشغّل FSR 4 (ضمن FSR «Redstone») بجودةٍ أعلى من الأجيال السابقة.

[green]استهلاك 220 واط:[/green] أقلّ من RX 9070 XT بكثير، وAMD توصي بمزوّد 650 واط على الأقلّ (وGigabyte توصي بـ750 لنسختها).

[green]PCIe 5.0 x16 وترميز AV1:[/green] تسجيلٌ وبثٌّ بجودةٍ أعلى لنفس الحجم، ومنافذ DisplayPort 2.1a وHDMI 2.1b.

[yellow]مدعوم جزئياً أو ليس الأفضل فيه:[/yellow]

* ⚠️ 12 جيجابايت تكفي 1440p اليوم، لكنها أضيق من 16 في 4K ومع حزم الإكساءات العالية في الألعاب الثقيلة.
* الطول والمنافذ تختلف بين الشركات: نسخة Gigabyte في الصورة 288 ملم بمنفذَي 8 سنون — وتحقّق من نسخة المتجر الذي تشتري منه (كازاسوق يبيع XFX Swift).
* تتبّع الأشعّة أفضل من جيل RDNA 3، لكنه ما زال خلف إنفيديا في الألعاب التي تعتمد عليه بكثافة.

[red]غير مدعوم أو ليس من مزاياه الرئيسية:[/red]

* لا DLSS ولا CUDA — برامج المونتاج والذكاء الاصطناعي المبنيّة على إنفيديا لا تستفيد منه بالقدر نفسه.

${alt('RX9070', 'ذاكرة 16 جيجابايت وأداء أعلى بنحو 20٪ في 1440p لمن يستطيع زيادة الميزانية.')}
https://www.amd.com/en/products/graphics/desktops/radeon/9000-series/amd-radeon-rx-9070-gre.html`,
  },

  /* ============================== Gigabyte B860 AORUS ELITE WIFI7 ICE ============================== */
  {
    cat: 'Motherboard', brand: 'Gigabyte', name: 'B860 AORUS Elite WiFi7 ICE', tdpWattage: 10, performanceTier: 4,
    imageUrl: IMG('81tnKWlF3ML'),
    specs: { lan: '2.5GbE', wifi: 'Wi-Fi 7', maxRam: '256GB', socket: 'LGA1851', chipset: 'B860', m2Slots: '3', ramType: 'DDR5', formFactor: 'ATX', memorySpeed: '9200 MT/s (OC)', pcieVersion: 'PCIe 5.0', color: 'White' },
    offers: [
      A('B0DQLH4ZTR'),
      ML('gigabyte-b860-aorus-elite-ice-lga-1851-atx-motherboard-intel-b860-chipset-4x-dimm-ddr5-slots-up-to-256gb-max-memory-1x-pcie-5-0-x16-slots-3x-m-2-slots-wifi-bt-white-b860-a-elite-wf7-ice'),
      U('infiniarc', 'https://www.infiniarc.com/shop/board/b860-a-elite-wf7-ice-1-0-gigabyte-b860-aorus-elite-wf7-ice-intel-ultra-lga-1851-ddr5-atx-white-motherboard-13247'),
    ],
    description: `### Gigabyte B860 AORUS ELITE WIFI7 ICE

لوحة ATX **بيضاء** على شيبست B860 لمعالجات Intel Core Ultra (السلسلة 2) بمقبس LGA1851. لمن يبني تجميعةً بيضاء بمعالج مثل Core Ultra 5 245K أو Ultra 7 265K ولا يحتاج كسر سرعة المعالج.

**التقنيات الأساسية المدعومة:**

[green]منفذ USB4 خلفيّ يخرج منه الفيديو:[/green] بسرعة 40 جيجابت وبدعم DisplayPort 2.1 — قليلٌ في لوحات B860، ويفيد مع أقراص خارجيّة سريعة أو شاشة USB-C.

[green]منفذ كرت PCIe 5.0 بعرض x16 من المعالج:[/green] وثلاثة منافذ M.2: أوّلها من الجيل الخامس (يقبل حتى طول 25110)، واثنان من الجيل الرابع.

[green]واي‑فاي 7 وبلوتوث 5.4 وشبكة 2.5 جيجابت:[/green] على النطاقات الثلاثة بعرض 160 ميجاهرتز.

[green]ذاكرة DDR5 حتى 256 جيجابايت و9200 MT/s كسر سرعة:[/green] أربعة منافذ مع دعم XMP.

[green]HDMI وDisplayPort في الخلف وUSB-C أماميّ 10 جيجابت:[/green] ومنفذ HDMI داخليّ للواجهة الأماميّة (1080p)، وزرّ Q-Flash Plus لتحديث BIOS بلا معالج.

[yellow]مدعوم جزئياً أو ليس الأفضل فيه:[/yellow]

* ⚠️ شيبست B860 **لا يسمح بكسر سرعة المعالج** — معالجات K تعمل بتردّدها الأصليّ. لكسرها تحتاج Z890.
* المنفذان الطويلان الآخران بسرعة PCIe 4.0 x1 فقط — يكفيان كرت شبكة أو صوت لا أكثر.
* مزايا واي‑فاي 7 تحتاج Windows 11 بإصدار 24H2، ولا تعريف له على Windows 10.

[red]غير مدعوم أو ليس من مزاياه الرئيسية:[/red]

* لا شبكة 5 أو 10 جيجابت ولا Thunderbolt.

${alt('Z890EICE', 'لوحة بيضاء من Gigabyte على Z890 تسمح بكسر سرعة المعالج، وكثيراً ما تكون بسعرٍ قريب.')}
https://www.gigabyte.com/Motherboard/B860-AORUS-ELITE-WIFI7-ICE/sp`,
  },

  /* ============================== Gigabyte X870E AORUS MASTER X3D ============================== */
  {
    cat: 'Motherboard', brand: 'Gigabyte', name: 'X870E AORUS MASTER X3D', tdpWattage: 20, performanceTier: 5,
    imageUrl: IMG('811Ulhng3bL'),
    specs: { lan: '10GbE + 5GbE', wifi: 'Wi-Fi 7', maxRam: '256GB', socket: 'AM5', chipset: 'X870E', m2Slots: '5', ramType: 'DDR5', formFactor: 'ATX', memorySpeed: '9000 MT/s (OC)', pcieVersion: 'PCIe 5.0' },
    offers: [
      A('B0GDMF3NK1'),
      ML('gigabyte-x870e-aorus-master-x3d-am5-amd-motherboard-amd-x870e-chipset-4x-ddr5-dimm-slots-up-ro-256gb-max-memory-1x-pci-express-x16-slot-5-x-m-2-slots-black-x870e-a-master-x'),
      U('infiniarc', 'https://www.infiniarc.com/shop/board/x870e-a-master-x-1-0-gigabyte-x870e-aorus-master-x3d-wifi-7-am5-ddr5-black-motherboard-13270'),
    ],
    description: `### Gigabyte X870E AORUS MASTER X3D

لوحة رائدة من Gigabyte لمعالجات Ryzen 7000 و8000 و9000، بنسخة X3D المحدَّثة لمعالجات مثل Ryzen 7 9800X3D وRyzen 9 9950X3D. لمن يريد كلّ شيء في لوحةٍ واحدة: شبكتان، ومنفذا USB4، وخمسة منافذ M.2.

**التقنيات الأساسية المدعومة:**

[green]شبكتان سلكيّتان: 10 جيجابت و5 جيجابت:[/green] مع واي‑فاي 7 بعرض 320 ميجاهرتز وبلوتوث 5.4 — للشبكات المنزليّة السريعة أو نقل الملفّات الكبيرة.

[green]خمسة منافذ M.2، اثنان منها من الجيل الخامس:[/green] من المعالج مباشرةً، وثلاثة من الجيل الرابع من الشيبست.

[green]منفذان USB4 (40 جيجابت) يخرج منهما الفيديو:[/green] وسبعة USB-A بسرعة 10 جيجابت في الخلف، وUSB-C أماميّ 20 جيجابت يشحن حتى 65 واط.

[green]منفذ كرت PCIe 5.0 x16 ومنفذ ثانٍ PCIe 5.0 x8:[/green] وذاكرة DDR5 حتى 256 جيجابايت و9000 MT/s كسر سرعة مع EXPO وXMP.

[green]صوت بشريحة ESS ES9118 DAC:[/green] فوق ترميز Realtek ALC1220، لسمّاعات رأس أنظف من صوت اللوحات العاديّة.

[yellow]مدعوم جزئياً أو ليس الأفضل فيه:[/yellow]

* ⚠️ تركيب جهاز في المنفذ الطويل الثاني ينزل منفذ الكرت الأوّل إلى x8 — بحسب Gigabyte.
* منفذ M.2 الثاني من الجيل الخامس يتقاسم السرعة مع USB4: إذا استعملته نزل الاثنان إلى x2.
* منفذا SATA فقط — قليلٌ لمن عنده أقراص SATA كثيرة.

[red]غير مدعوم أو ليس من مزاياه الرئيسية:[/red]

* ليست لوحة اقتصاديّة — أغلب مزاياها لا يحتاجها من يبني جهاز ألعاب فقط.

${alt('X870EPRO', 'لوحة X3D من Gigabyte بالمزايا الأساسيّة نفسها تقريباً وبسعرٍ أقلّ بكثير.')}
https://www.gigabyte.com/Motherboard/X870E-AORUS-MASTER-X3D/sp`,
  },

  /* ============================== Gigabyte Z890 AORUS MASTER ============================== */
  {
    cat: 'Motherboard', brand: 'Gigabyte', name: 'Z890 AORUS MASTER', tdpWattage: 20, performanceTier: 5,
    imageUrl: IMG('81CTHSn+liL'),
    specs: { lan: '10GbE', wifi: 'Wi-Fi 7', maxRam: '256GB', socket: 'LGA1851', chipset: 'Z890', m2Slots: '5', ramType: 'DDR5', formFactor: 'ATX', memorySpeed: '9500 MT/s (OC)', pcieVersion: 'PCIe 5.0' },
    offers: [
      A('B0DK7JMBBX'),
      ML('gigabyte-z890-aorus-master-lga-1851-atx-motherboard-intel-z890-express-chipset-4x-ddr5-dimm-slot-up-to-256gb-max-memory-wi-fi-7-bt-5-4-1x-pcie-5-0-x16-slot-5x-m-2-slots-z890-aorus-master'),
      U('cazasouq', 'https://www.cazasouq.com/product/gigabyte-z890-aorus-master-motherboard'),
    ],
    description: `### Gigabyte Z890 AORUS MASTER

لوحة Gigabyte الرائدة لمعالجات Intel Core Ultra (السلسلة 2) بمقبس LGA1851 وشيبست Z890، لمن يكسر سرعة معالج مثل Core Ultra 9 285K ويريد شبكة 10 جيجابت وThunderbolt 4 مدمجة.

**التقنيات الأساسية المدعومة:**

[green]شبكة 10 جيجابت (Marvell AQC113C):[/green] مع واي‑فاي 7 من Intel (BE200) بعرض 320 ميجاهرتز وبلوتوث 5.4.

[green]منفذا Thunderbolt 4 في الخلف:[/green] حتى 40 جيجابت مع أجهزة Thunderbolt، ويخرج منهما الفيديو (حتى 5K مع شاشة Thunderbolt).

[green]خمسة منافذ M.2، اثنان منها من الجيل الخامس:[/green] من المعالج، وثلاثة من الجيل الرابع، وأربعة منافذ SATA.

[green]ذاكرة DDR5 حتى 9500 MT/s كسر سرعة:[/green] أربعة منافذ حتى 256 جيجابايت، وتدعم رامات CUDIMM السريعة الخاصّة بهذا الجيل.

[green]صوت بشريحة ESS ES9118 DAC:[/green] فوق ALC1220، وستّة USB-A بسرعة 10 جيجابت في الخلف وUSB-C أماميّ 20 جيجابت.

[yellow]مدعوم جزئياً أو ليس الأفضل فيه:[/yellow]

* ⚠️ منفذ M.2 الثالث من المعالج (M2D_CPU) يتقاسم مع منفذ الكرت: إذا استعملته نزل الكرت إلى x8.
* المنفذان الطويلان الآخران من الشيبست بسرعة PCIe 4.0 x4 وx1.
* لا HDMI ولا DisplayPort في الخلف — فيديو المعالج من منفذَي Thunderbolt فقط.

[red]غير مدعوم أو ليس من مزاياه الرئيسية:[/red]

* لا شبكة سلكيّة ثانية.

${alt('Z890CARBON', 'لوحة Z890 عالية من MSI بسعرٍ أقلّ إن لم تكن تحتاج شبكة 10 جيجابت.')}
https://www.gigabyte.com/Motherboard/Z890-AORUS-MASTER/sp`,
  },

  /* ============================== MSI MPG B850 EDGE TI WIFI ============================== */
  {
    cat: 'Motherboard', brand: 'MSI', name: 'MPG B850 EDGE TI WIFI', tdpWattage: 10, performanceTier: 4,
    imageUrl: IMG('81EgTNUMGlL'),
    specs: { lan: '5GbE', wifi: 'Wi-Fi 7', maxRam: '256GB', socket: 'AM5', chipset: 'B850', m2Slots: '4', ramType: 'DDR5', formFactor: 'ATX', memorySpeed: '8400+ MT/s (OC)', pcieVersion: 'PCIe 5.0', color: 'White' },
    offers: [
      A('B0DT58PFRG'),
      ML('msi-mpg-b850-edge-ti-wifi-am5-atx-motherboard-amd-b850-chipset-4x-ddr5-udimm-slots-up-to-256gb-max-memory-3x-pcie-x16-slots-4x-m-2-slots-wi-fi-7-bluetooth-5-4-911-7e62-001'),
      U('cazasouq', 'https://www.cazasouq.com/product/msi-mpg-b850-edge-ti-wifi-ddr5-motherboard'),
    ],
    description: `### MSI MPG B850 EDGE TI WIFI

لوحة ATX **بيضاء وفضّيّة** من MSI على شيبست B850 لمعالجات Ryzen 7000 و8000 و9000. مزاياها أعلى من أغلب لوحات B850: **منفذا M.2 من الجيل الخامس** وشبكة 5 جيجابت. مناسبة لتجميعة بيضاء بمعالج مثل Ryzen 7 9800X3D.

**التقنيات الأساسية المدعومة:**

[green]منفذان M.2 من الجيل الخامس من المعالج:[/green] ومنفذان من الجيل الرابع من الشيبست (أربعة بالمجموع)، وأربعة منافذ SATA.

[green]شبكة 5 جيجابت وواي‑فاي 7 بعرض 320 ميجاهرتز:[/green] وبلوتوث 5.4 — ضعف سرعة شبكة 2.5 جيجابت المعتادة في هذه الفئة.

[green]منفذ كرت PCIe 5.0 x16:[/green] من المعالج مباشرةً.

[green]ثلاثة منافذ USB-C خلفيّة بسرعة 10 جيجابت:[/green] وUSB-C أماميّ 20 جيجابت، وصوت Realtek ALC4080.

[green]ذاكرة DDR5 حتى 256 جيجابايت و8400+ MT/s كسر سرعة:[/green] مع EXPO، وشاشة رقميّة صغيرة (EZ Digit Debug LED) تعرض رمز العطل عند الإقلاع.

[yellow]مدعوم جزئياً أو ليس الأفضل فيه:[/yellow]

* ⚠️ منفذ M.2 الثالث يتقاسم مع المنفذ الطويل الثالث: إذا استعملته نزل المنفذ إلى x2.
* المنفذ الطويل الثاني بسرعة PCIe 3.0 x1 فقط.
* منافذ الرامات بمزلاجٍ من جهةٍ واحدة، وتحتاج Windows 11 24H2 لمزايا واي‑فاي 7 كاملة.

[red]غير مدعوم أو ليس من مزاياه الرئيسية:[/red]

* لا USB4 ولا Thunderbolt.

${alt('B850TMAX', 'لوحة B850 سوداء من MSI بالأساسيّات نفسها تقريباً وبسعرٍ أقلّ.')}
https://www.msi.com/Motherboard/MPG-B850-EDGE-TI-WIFI/Specification`,
  },

  /* ============================== ASUS ROG CROSSHAIR X870E APEX ============================== */
  {
    cat: 'Motherboard', brand: 'ASUS', name: 'ROG Crosshair X870E APEX', tdpWattage: 20, performanceTier: 5,
    imageUrl: IMG('81m60vXv1UL'),
    specs: { lan: '5GbE', wifi: 'Wi-Fi 7', maxRam: '128GB', socket: 'AM5', chipset: 'X870E', m2Slots: '5', ramType: 'DDR5', formFactor: 'ATX', memorySpeed: '8200+ MT/s (OC)', pcieVersion: 'PCIe 5.0' },
    offers: [
      A('B0F1Z5PQQW'),
      ML('asus-rog-crosshair-x870e-apex-am5-atx-motherboard-amd-x870e-chipset-2x-dimm-ddr5-slots-up-to-128gb-max-memory-2x-pcie-5-0-x16-slots-5x-m-2-slots-wi-fi7-bt5-4-90mb1kr0-m0eay0'),
      U('infiniarc', 'https://www.infiniarc.com/shop/board/90mb1kr0-m0eay0-asus-rog-crosshair-x870e-apex-amd-am5-ddr5-atx-black-motherboard-15340'),
    ],
    description: `### ASUS ROG CROSSHAIR X870E APEX

لوحة ASUS المخصّصة **لكسر السرعة** على منصّة AM5: منفذان فقط للرامات لتصل الذاكرة إلى أعلى تردّد، مع أزرار ومفاتيح لهواة كسر السرعة. لمعالجات Ryzen 9000 مثل 9950X3D، ولمن يعرف لماذا يريدها.

**التقنيات الأساسية المدعومة:**

[green]منفذا ذاكرة فقط لسرعاتٍ أعلى:[/green] حتى 8200+ MT/s مع Ryzen 9000 بحسب ASUS — منفذٌ واحد لكلّ قناة، وهو ما تبني عليه لوحات كسر السرعة.

[green]خمسة منافذ M.2، ثلاثة منها من الجيل الخامس:[/green] واثنان من الجيل الرابع على بطاقة DIMM.2 بجانب الرامات، وأربعة منافذ SATA.

[green]منفذان PCIe 5.0 x16 بقفل Q-Release Slim:[/green] يعملان x16 أو x8/x8.

[green]منفذان USB4 (40 جيجابت) يخرج منهما الفيديو:[/green] وستّة منافذ 10 جيجابت في الخلف، وUSB-C أماميّ 20 جيجابت يشحن حتى 60 واط.

[green]عُدّة كسر السرعة:[/green] وضع LN2، وزرّا BCLK، وSafe Boot وReTry، ونقاط قياس ProbeIt، وشبكة 5 جيجابت وواي‑فاي 7 بعرض 320 ميجاهرتز.

[yellow]مدعوم جزئياً أو ليس الأفضل فيه:[/yellow]

* ⚠️ **الحدّ الأقصى للذاكرة 128 جيجابايت** (منفذان) — نصف اللوحات العاديّة، فلا تناسب من يحتاج رامات كثيرة.
* استعمال منفذَي M.2_2 أو M.2_3 ينزل منفذ الكرت إلى x8 — بحسب ASUS.
* مع معالجات Ryzen 8000 يتعطّل منفذا M.2_2 وM.2_3 والمنفذ الطويل الثاني.

[red]غير مدعوم أو ليس من مزاياه الرئيسية:[/red]

* لا HDMI في الخلف، وليست لوحة ألعابٍ عاديّة — من لا يكسر السرعة يدفع ثمن مزايا لن يستعملها.

${alt('CHHERO', 'لوحة Crosshair بأربعة منافذ رامات لمن يريد مزايا رائدة بلا تخصّص كسر السرعة.')}
https://rog.asus.com/motherboards/rog-crosshair/rog-crosshair-x870e-apex/spec/`,
  },

  /* ============================== ASUS ROG MAXIMUS Z890 HERO ============================== */
  {
    cat: 'Motherboard', brand: 'ASUS', name: 'ROG Maximus Z890 Hero', tdpWattage: 20, performanceTier: 5,
    imageUrl: IMG('71iii1gxbBL'),
    specs: { lan: '5GbE + 2.5GbE', wifi: 'Wi-Fi 7', maxRam: '256GB', socket: 'LGA1851', chipset: 'Z890', m2Slots: '6', ramType: 'DDR5', formFactor: 'ATX', memorySpeed: '9200+ MT/s (OC)', pcieVersion: 'PCIe 5.0' },
    offers: [
      A('B0DJDFM619'),
      ML('asus-rog-maximus-z890-hero-lga-1851-atx-motherboard-intel-z890-chipset-4x-ddr5-dimm-slots-up-to-192gb-max-memory-wi-fi-7-bt-5-4-1x-pcie-5-0-x16-6x-m-2-slots-90mb1id0-m0eay0'),
      U('infiniarc', 'https://www.infiniarc.com/shop/board/90mb1id0-m0eay0-asus-rog-maximus-z890-hero-ddr5-lga1851-gaming-wifi-intel-motherboard-9120'),
    ],
    description: `### ASUS ROG MAXIMUS Z890 HERO

لوحة ROG الرائدة لمعالجات Intel Core Ultra (السلسلة 2) على شيبست Z890، لمعالج مثل Core Ultra 9 285K. تجمع ستّة منافذ M.2 وشبكتين وThunderbolt 4 في لوحة ATX عاديّة الحجم.

**التقنيات الأساسية المدعومة:**

[green]ستّة منافذ M.2، ثلاثة منها من الجيل الخامس:[/green] من المعالج، وثلاثة من الجيل الرابع، وأربعة SATA، وموصّل SlimSAS (يحتاج كابلاً يُشترى منفصلاً).

[green]شبكتان: 5 جيجابت و2.5 جيجابت:[/green] مع واي‑فاي 7 بعرض 320 ميجاهرتز (حتى 5.8 جيجابت) وبلوتوث 5.4.

[green]منفذا Thunderbolt 4 وHDMI في الخلف:[/green] وخمسة منافذ 10 جيجابت وأربعة 5 جيجابت، وUSB-C أماميّ 20 جيجابت يشحن حتى 60 واط.

[green]ذاكرة DDR5 حتى 256 جيجابايت و9200+ MT/s:[/green] مع دعم CUDIMM وتقنية NitroPath لتثبيت الرامات.

[green]صوت SupremeFX بشريحة ESS ES9219 QUAD DAC:[/green] مع ترميز ALC4082، وأزرار FlexKey وReTry وStart.

[yellow]مدعوم جزئياً أو ليس الأفضل فيه:[/yellow]

* ⚠️ استعمال منفذَي M.2_3 أو M.2_4 (من الجيل الخامس) ينزل منفذ الكرت إلى x8 — بحسب ASUS.
* المنفذ الطويل الثاني بسرعة PCIe 4.0 x4، والثالث x1.
* مزايا واي‑فاي 7 الكاملة تحتاج Windows 11 بإصدار 24H2.

[red]غير مدعوم أو ليس من مزاياه الرئيسية:[/red]

* لا شبكة 10 جيجابت.

${alt('Z890E', 'لوحة Strix Z890 بأغلب المزايا المهمّة وبسعرٍ أقلّ بكثير.')}
https://rog.asus.com/motherboards/rog-maximus/rog-maximus-z890-hero/spec/`,
  },
];

// ---------------------------------------------------------------- التنفيذ

const cats = Object.fromEntries((await prisma.category.findMany({ select: { id: true, name: true } })).map((c) => [c.name, c.id]));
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
  p.categoryId = cats[p.cat];
  if (!p.categoryId) bad(`لا فئة ${p.cat}`);
  p.description = p.description.replace(/@@(\w+)@@/g, (_, k) => altIds[k] ?? `MISSING-${k}`);
  console.log(`\n=== ${p.brand} ${p.name}  (${p.cat} t${p.performanceTier}) · ${p.description.length} حرفاً`);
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
writeFileSync(`backups/added-missing-e-${stamp}.json`, JSON.stringify({ PARTS }, null, 2));
console.log(`\nنسخة احتياطية: backups/added-missing-e-${stamp}.json`);

const ids = [];
for (const p of PARTS) {
  const { offers, cat, ...data } = p;
  const c = await prisma.component.create({ data: { ...data, price: 0 } });
  for (const o of offers) {
    await prisma.componentOffer.create({ data: { componentId: c.id, storeId: stores[o.store], url: o.url, inStock: true } });
  }
  ids.push(c.id);
  console.log(`✔ ${p.brand} ${p.name} → ${c.id}`);
}
console.log(`\nالتالي (الأسعار):\n  npx tsx scripts/scrape-one.ts ${ids.join(' ')}`);
await prisma.$disconnect();
