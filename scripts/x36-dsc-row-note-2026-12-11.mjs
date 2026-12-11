/**
 * شرح «ضغط DSC: نعم» لشاشة MSI MPG 341CQR QD-OLED X36 — جنب السطر نفسه
 * (specs.specNotes.dsc) بدل فقرةٍ في الوصف، بطلب نوّاف («حط التحليل جنبه»).
 * ويُحذف من الوصف الفقرةُ التي أُضيفت في 3f7bea7 كي لا يتكرّر الشرح.
 *
 * تشغيل: node scripts/x36-dsc-row-note-2026-12-11.mjs [--apply]
 */
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { writeFileSync } from 'node:fs';
import 'dotenv/config';

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
const ID = 'cmxj5mbtr0000ykym69qzpuor';
const APPLY = process.argv.includes('--apply');

const NOTE =
  'MSI ما تكتب «DSC» نصّاً، لكنها تعلن 360 هرتز بدقّة 3440×1440 على HDMI 2.1. ' +
  'هالوضع يحتاج قرابة 45 جيجابت في الثانية، وأقصى ما يحمله HDMI 2.1 فعلياً 42.7، ' +
  'فما يوصلها إلا بضغط DSC — لذلك سجّلناه «نعم». وعلى DisplayPort 2.1 تشتغل الـ360 كاملة بدون ضغط.';

const c = await prisma.component.findUnique({ where: { id: ID }, select: { id: true, name: true, specs: true, description: true } });
if (!c) throw new Error('not found');
const specs = typeof c.specs === 'string' ? JSON.parse(c.specs) : { ...(c.specs || {}) };
if (specs.dsc !== 'Yes') throw new Error('dsc is not Yes: ' + specs.dsc);

const paras = c.description.split('\n');
const idx = paras.findIndex((p) => p.startsWith('عن «ضغط DSC: نعم»'));
console.log(c.name, '| paragraph index:', idx);
const newDesc = idx === -1 ? c.description : [...paras.slice(0, idx), ...paras.slice(idx + 1)].join('\n').replace(/\n{3,}/g, '\n\n');
const newSpecs = { ...specs, specNotes: { ...(specs.specNotes || {}), dsc: NOTE } };
console.log('desc length', c.description.length, '→', newDesc.length);

if (APPLY) {
  const f = `backups/x36-dsc-row-note-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}.json`;
  writeFileSync(f, JSON.stringify(c, null, 2));
  await prisma.component.update({ where: { id: ID }, data: { specs: newSpecs, description: newDesc } });
  console.log('applied; backup', f);
} else console.log('dry run');
await prisma.$disconnect();
