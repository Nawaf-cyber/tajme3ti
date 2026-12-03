/**
 * 2026-12-03 — أسماء التجميعات التلقائيّة القديمة («تجميعة ٣‏/١٢‏/٢٠٢٦»، «تجميعة ١١ ربيع الآخر، ١٤٤٨ هـ»،
 * «تجميعة مخصصة») ← اسمٌ من الكرت والمعالج كالحفظ الجديد (lib/build-name، 6d69495)، و«… (2)» إن تكرّر
 * عند المستخدم نفسه. بطلب نوّاف «غيّر أسماء القديمة».
 *
 * الاسم الذي كتبه صاحبه لا يُمسّ (isAutoName في lib/build-card). والترتيب بتاريخ الإنشاء: الأقدم
 * يأخذ الاسم بلا رقم. والنسخة الاحتياطيّة في backups/ قبل الكتابة (id → الاسم القديم).
 *
 *   npx tsx scripts/rename-auto-build-names-2026-12-03.ts           # عرض
 *   npx tsx scripts/rename-auto-build-names-2026-12-03.ts --apply   # كتابة
 */
import 'dotenv/config';
import { writeFileSync, mkdirSync } from 'fs';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { isAutoName } from '../lib/build-card';
import { suggestBuildName, uniqueBuildName } from '../lib/build-name';

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });
const apply = process.argv.includes('--apply');

async function main() {
  const builds = await prisma.savedBuild.findMany({
    select: { id: true, userId: true, name: true, cpuId: true, gpuId: true, createdAt: true },
    orderBy: { createdAt: 'asc' },
  });
  const ids = [...new Set(builds.flatMap((b) => [b.cpuId, b.gpuId]).filter(Boolean) as string[])];
  const parts = new Map((await prisma.component.findMany({ where: { id: { in: ids } }, select: { id: true, name: true } })).map((c) => [c.id, c]));

  // الأسماء المحجوزة لكلّ مستخدم: ما كتبه بنفسه أوّلاً، ثمّ ما نعطيه هنا بالترتيب
  const taken = new Map<string, string[]>();
  for (const b of builds) if (!isAutoName(b.name)) (taken.get(b.userId) ?? taken.set(b.userId, []).get(b.userId)!).push(b.name);

  const changes: { id: string; userId: string; from: string; to: string }[] = [];
  for (const b of builds) {
    if (!isAutoName(b.name)) continue;
    const base = suggestBuildName({ cpu: b.cpuId ? parts.get(b.cpuId) : null, gpu: b.gpuId ? parts.get(b.gpuId) : null });
    const list = taken.get(b.userId) ?? taken.set(b.userId, []).get(b.userId)!;
    const to = uniqueBuildName(base, list);
    list.push(to);
    if (to !== b.name) changes.push({ id: b.id, userId: b.userId, from: b.name, to });
  }

  const users = new Set(changes.map((c) => c.userId)).size;
  console.log(`التجميعات ${builds.length} · تلقائيّة تتغيّر ${changes.length} · لـ${users} مستخدماً`);
  console.log(`بلا كرتٍ ولا معالج («تجميعة جديدة»): ${changes.filter((c) => c.to.startsWith('تجميعة جديدة')).length}`);
  console.log(`برقم «(n)»: ${changes.filter((c) => / \(\d+\)$/.test(c.to)).length}`);
  for (const c of changes.slice(0, 15)) console.log(`  ${c.from.replace(/[‎‏؜]/g, '')}  →  ${c.to}`);
  // مستخدمٌ بعدّة تجميعات: كيف تبدو قائمته
  const multi = [...new Set(changes.map((c) => c.userId))].find((u) => changes.filter((c) => c.userId === u).length >= 3);
  if (multi) { console.log('مثال مستخدمٍ بعدّة تجميعات:'); for (const c of changes.filter((c) => c.userId === multi)) console.log(`  ${c.to}`); }

  if (!apply) { console.log('(عرضٌ فقط — أضف --apply)'); return; }

  mkdirSync('backups', { recursive: true });
  const file = `backups/build-names-before-rename-2026-12-03.json`;
  writeFileSync(file, JSON.stringify(changes.map(({ id, from }) => ({ id, name: from })), null, 1));
  console.log(`نسخة احتياطيّة: ${file}`);
  /* ⚠️ دفعةُ المصفوفة تجاوزت مهلة الخمس ثوانٍ مع ١٠٨ تحديثاً عبر المحوّل فارتدّت كلّها —
     فمعاملةٌ تفاعليّة بمهلةٍ أطول: كلّها أو لا شيء */
  await prisma.$transaction(async (tx) => {
    for (const c of changes) await tx.savedBuild.update({ where: { id: c.id }, data: { name: c.to } });
  }, { timeout: 120_000, maxWait: 20_000 });
  console.log(`✔ غُيّر ${changes.length}`);
}

main().finally(() => prisma.$disconnect());
