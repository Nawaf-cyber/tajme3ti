/** أسعار كروت الشاشة الآن (أرخص عرضٍ حيّ) وأدنى ٩٠ يوماً — لمراجعة مقال الكروت. قراءةٌ فقط. */
import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { liveOffers, type Offer } from '../lib/stores';

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
async function main() {
  const gpus = await prisma.component.findMany({
    where: { category: { name: 'GPU' } },
    select: { id: true, brand: true, name: true, offers: { where: { store: { active: true } }, include: { store: true } } },
  });
  const since = new Date(Date.now() - 90 * 86_400_000);
  for (const g of gpus.sort((a, b) => a.name.localeCompare(b.name))) {
    const live = liveOffers(g.offers as unknown as Offer[]);
    const h = await prisma.priceHistory.aggregate({ where: { componentId: g.id, recordedAt: { gte: since }, price: { gt: 0 } }, _min: { price: true } });
    console.log(`${g.brand} | ${g.name} | ${live[0] ? `${live[0].price} @${live[0].store.slug}${live[0].variant ? ` (${live[0].variant})` : ''}` : 'نافد'} | أدنى90 ${h._min.price ?? '—'}`);
  }
  await prisma.$disconnect();
}
main();
