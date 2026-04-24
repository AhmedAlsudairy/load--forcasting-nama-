export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request?.url ?? '');
    const startDate = searchParams?.get('startDate');
    const endDate = searchParams?.get('endDate');
    const splitType = searchParams?.get('splitType') ?? 'test';
    const limit = parseInt(searchParams?.get('limit') ?? '500', 10);

    const where: any = {};
    if (splitType && splitType !== 'all') where.splitType = splitType;
    if (startDate || endDate) {
      where.timestamp = {};
      if (startDate) where.timestamp.gte = new Date(startDate);
      if (endDate) where.timestamp.lte = new Date(endDate);
    }

    const predictions = await prisma.prediction.findMany({
      where,
      orderBy: { timestamp: 'asc' },
      take: Math.min(limit, 2000),
    });

    return NextResponse.json({ predictions, count: predictions?.length ?? 0 });
  } catch (err: any) {
    console.error('Predictions API error:', err);
    return NextResponse.json({ error: 'Failed to fetch predictions' }, { status: 500 });
  }
}
