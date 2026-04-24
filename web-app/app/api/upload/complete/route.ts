export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-options';
import { prisma } from '@/lib/prisma';

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const body = await request.json();
    const { cloud_storage_path, fileName, isPublic } = body ?? {};
    if (!cloud_storage_path || !fileName) {
      return NextResponse.json({ error: 'cloud_storage_path and fileName are required' }, { status: 400 });
    }
    const userId = (session?.user as any)?.id;
    const upload = await prisma.dataUpload.create({
      data: {
        fileName,
        cloudStoragePath: cloud_storage_path,
        isPublic: isPublic ?? false,
        status: 'uploaded',
        uploadedBy: userId,
      },
    });
    return NextResponse.json({ upload });
  } catch (err: any) {
    console.error('Upload complete error:', err);
    return NextResponse.json({ error: 'Failed to record upload' }, { status: 500 });
  }
}
