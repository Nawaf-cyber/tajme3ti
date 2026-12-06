import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]/route';
import { prisma } from '../../../../lib/prisma';
import { sendDigest } from '../../../../lib/discord';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

/**
 * ملخّص ديسكورد اليوميّ — «تخفيضات اليوم في تجميعتي» (lib/discord).
 * الجدولة: vercel.json ‎`0 17 * * *` = الساعة ٨ مساءً بتوقيت السعوديّة.
 *
 * يناديه الكرون بسرّه، أو الأدمن من المتصفّح:
 *   ?dry=1  يعرض ما سيُرسل بلا إرسال (للمعاينة)
 *   بدونها  يرسل الآن — ⚠️ ويُعلّم ما أُعلن فلا يتكرّر في ملخّص الليلة
 */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  const isCron = Boolean(secret) && req.headers.get('authorization') === `Bearer ${secret}`;
  if (!isCron) {
    const email = (await getServerSession(authOptions))?.user?.email;
    const user = email ? await prisma.user.findUnique({ where: { email }, select: { role: true } }) : null;
    if (user?.role !== 'ADMIN') return NextResponse.json({ message: 'غير مصرح' }, { status: 401 });
  }

  const dry = new URL(req.url).searchParams.get('dry') === '1';
  const r = await sendDigest(prisma, { dry });
  return NextResponse.json({
    sent: r.sent,
    dry,
    deals: r.deals.map((d) => ({ name: `${d.brand} ${d.name}`, price: d.price, typical: Math.round(d.ctx.typical), min: d.ctx.min, pct: d.pct })),
    restocks: r.restocks.map((x) => ({ name: `${x.brand} ${x.name}`, price: x.price })),
    ...(dry ? { payload: r.payload } : {}),
  });
}
