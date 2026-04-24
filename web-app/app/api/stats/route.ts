export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const [totalRecords, totalPredictions, totalUploads] = await Promise.all([
      prisma.historicalLoad.count(),
      prisma.prediction.count(),
      prisma.dataUpload.count(),
    ]);

    // Get date range
    const earliest = await prisma.historicalLoad.findFirst({ orderBy: { timestamp: 'asc' }, select: { timestamp: true } });
    const latest = await prisma.historicalLoad.findFirst({ orderBy: { timestamp: 'desc' }, select: { timestamp: true } });

    return NextResponse.json({
      totalRecords,
      totalPredictions,
      totalUploads,
      dateRange: {
        start: earliest?.timestamp?.toISOString() ?? null,
        end: latest?.timestamp?.toISOString() ?? null,
      },
    });
  } catch (err: any) {
    console.error('Stats API error:', err);
    return NextResponse.json({ error: 'Failed to fetch stats' }, { status: 500 });
  }
}
