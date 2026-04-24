export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request?.url ?? '');
    const splitType = searchParams?.get('splitType') ?? 'test';

    const metrics = await prisma.modelMetric.findMany({
      where: splitType !== 'all' ? { splitType } : {},
      orderBy: [{ modelName: 'asc' }, { metricName: 'asc' }],
    });

    // Group by model
    const grouped: Record<string, any> = {};
    for (const m of (metrics ?? [])) {
      const key = `${m?.modelName}-${m?.splitType}`;
      if (!grouped[key]) grouped[key] = { modelName: m?.modelName, splitType: m?.splitType };
      grouped[key][m?.metricName ?? 'unknown'] = m?.metricValue;
    }

    return NextResponse.json({ metrics: Object.values(grouped ?? {}) });
  } catch (err: any) {
    console.error('Metrics API error:', err);
    return NextResponse.json({ error: 'Failed to fetch metrics' }, { status: 500 });
  }
}
