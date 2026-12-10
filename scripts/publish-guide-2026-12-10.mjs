/**
 * 2026-12-10 — نشر مسوّدات ديسمبر واحدةً واحدة (جدولٌ أسبوعيّ قبل طلب مراجعة أدسنس).
 * النصوص في scripts/data/guides-2026-12-10.json (مصدرها _share/drafts-2026-12-10.md، راجعها نوّاف)،
 * وأسعارها من لقطة القاعدة 2026-12-10. كلّ مقالٍ يُنشأ بفئة «دليل» وصورةٍ من دليلٍ قائم في موضوعه.
 *
 *   node scripts/publish-guide-2026-12-10.mjs <key>           # عرض
 *   node scripts/publish-guide-2026-12-10.mjs <key> --apply   # نسخة احتياطيّة ثمّ نشر
 */
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { readFileSync, writeFileSync } from 'node:fs';
import 'dotenv/config';

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
const key = process.argv[2];
const apply = process.argv.includes('--apply');
const all = JSON.parse(readFileSync('scripts/data/guides-2026-12-10.json', 'utf8'));
const g = all.find((x) => x.key === key);
if (!g) throw new Error(`لا مقال بالمفتاح ${key} — الموجود: ${all.map((x) => x.key).join(' ')}`);

/* صورةٌ من دليلٍ قائم في الموضوع نفسه */
const IMAGE_FROM = {
  'budget-builds-2026-12': 'أفضل تجميعة PC لكل ميزانية في السعودية — نوفمبر 2026',
  'real-vs-claimed-discounts-2026-12': 'أفضل تجميعة PC لكل ميزانية في السعودية — نوفمبر 2026',
  'best-gpu-per-budget-2026-12': 'كيف تختار كرت الشاشة حسب دقّة شاشتك: 1080p و1440p و4K',
};
const words = (s) => s.split(/\s+/).filter(Boolean).length;
if (/(^|\n)\s*(#|[-*] |\d+\. )|\*\*|`/.test(g.content)) throw new Error('فيه Markdown');
if (words(g.content) < 700 || !g.title || !g.summary) throw new Error('ناقص');
if (await prisma.news.findFirst({ where: { title: g.title } })) throw new Error(`موجود: ${g.title}`);
const src = await prisma.news.findFirst({ where: { title: { startsWith: IMAGE_FROM[key].slice(0, 30) } }, select: { imageUrl: true, title: true } });
if (!src?.imageUrl) throw new Error(`بلا صورة: ${IMAGE_FROM[key]}`);
console.log(`＋ ${words(g.content)} كلمة · ${g.title}\n  الصورة من: ${src.title}`);
if (!apply) { console.log('(عرضٌ فقط — أضف --apply)'); await prisma.$disconnect(); process.exit(0); }

const file = `backups/news-before-${key}-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}.json`;
writeFileSync(file, JSON.stringify(await prisma.news.findMany(), null, 1));
const n = await prisma.news.create({ data: { title: g.title, summary: g.summary, content: g.content, category: 'دليل', imageUrl: src.imageUrl } });
console.log(`نسخة: ${file}\n✔ نُشر: /guides/${n.id}`);
await prisma.$disconnect();
