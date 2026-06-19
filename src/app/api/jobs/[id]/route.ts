import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { db } from '@/db';
import { jobs } from '@/db/schema';
import { and, eq } from 'drizzle-orm';

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const agencyId = (session.user as any).agencyId;
  const { id } = await params;
  const body = await req.json();

  await db.update(jobs).set({ ...body, updatedAt: new Date().toISOString() })
    .where(and(eq(jobs.id, id), eq(jobs.agencyId, agencyId)));
  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const agencyId = (session.user as any).agencyId;
  const { id } = await params;

  await db.delete(jobs).where(and(eq(jobs.id, id), eq(jobs.agencyId, agencyId)));
  return NextResponse.json({ ok: true });
}
