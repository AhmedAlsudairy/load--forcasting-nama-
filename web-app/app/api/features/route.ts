export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request?.url ?? '');
    const modelName = searchParams?.get('model') ?? 'XGBoost';

    const features = await prisma.featureImportance.findMany({
      where: { modelName },
      orderBy: { rank: 'asc' },
    });

    return NextResponse.json({ features });
  } catch (err: any) {
    console.error('Features API error:', err);
    return NextResponse.json({ error: 'Failed to fetch features' }, { status: 500 });
  }
}
