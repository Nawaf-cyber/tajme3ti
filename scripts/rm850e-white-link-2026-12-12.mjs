/**
 * رابط RM850e White الرسميّ: كان «https://www.corsair.com/» (الصفحة العامّة).
 * صار صفحة CP-9020293 — الأبيض ATX 3.1. الدليل: باركود كازاسوق 840006687177،
 * ونسخة CP-9020293-EU في Caseking باركودها 0840006687078 (نفس العائلة، فرق ٩٩ بين المناطق)،
 * والإصدار الأحدث ThermalProtect (CP-9020338) أرقامه أعلى بكثير (CP-9020296-EU = 0840006691204).
 * تشغيل: node scripts/rm850e-white-link-2026-12-12.mjs [--apply]
 */
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { writeFileSync } from 'node:fs';
import 'dotenv/config';
const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
const ID = 'cmsxgetcm0006j8ymgue6lyuz';
const OLD = 'https://www.corsair.com/';
const NEW = 'https://www.corsair.com/us/en/p/psu/cp-9020293-na/rme-series-rm850e-fully-modular-low-noise-atx-power-supply-white-na-cp-9020293-na';
const c = await prisma.component.findUnique({ where: { id: ID }, select: { id: true, name: true, description: true, offers: { select: { inStock: true, price: true, store: { select: { name: true } } } } } });
const lines = c.description.split('\n');
const hits = lines.map((l, i) => [i, l]).filter(([, l]) => l.trim() === OLD || l.includes(`(${OLD})`) || l.includes(`${OLD} `) || l.endsWith(OLD));
console.log(c.name, '| hits:', hits.length, hits.map(([i, l]) => `${i}: ${l}`));
console.log('offers:', JSON.stringify(c.offers));
if (hits.length !== 1) throw new Error('expected exactly one line');
const [i, l] = hits[0];
lines[i] = l.replace(OLD, NEW);
if (process.argv.includes('--apply')) {
  const f = `backups/rm850e-white-link-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}.json`;
  writeFileSync(f, JSON.stringify(c, null, 2));
  await prisma.component.update({ where: { id: ID }, data: { description: lines.join('\n') } });
  console.log('applied; backup', f, '\nnew line:', lines[i]);
} else console.log('dry; new line:', lines[i]);
await prisma.$disconnect();
