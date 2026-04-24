export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request?.url ?? '');
    const startDate = searchParams?.get('startDate');
    const endDate = searchParams?.get('endDate');
    const limit = parseInt(searchParams?.get('limit') ?? '500', 10);
    const feeder = searchParams?.get('feeder') ?? 'LN01';

    const where: any = {};
    if (startDate || endDate) {
      where.timestamp = {};
      if (startDate) where.timestamp.gte = new Date(startDate);
      if (endDate) where.timestamp.lte = new Date(endDate);
    }

    const data = await prisma.historicalLoad.findMany({
      where,
      orderBy: { timestamp: 'asc' },
      take: Math.min(limit, 2000),
    });

    return NextResponse.json({ data, count: data?.length ?? 0, feeder });
  } catch (err: any) {
    console.error('Historical API error:', err);
    return NextResponse.json({ error: 'Failed to fetch historical data' }, { status: 500 });
  }
}
