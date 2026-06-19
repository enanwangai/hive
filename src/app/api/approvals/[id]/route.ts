import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { db } from '@/db';
import { approvals, jobs, activity } from '@/db/schema';
import { and, eq } from 'drizzle-orm';

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const agencyId = (session.user as any).agencyId;
  const { id } = await params;
  const body = await req.json();

  const [approval] = await db.select().from(approvals).where(and(eq(approvals.id, id), eq(approvals.agencyId, agencyId)));
  if (!approval) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  await db.update(approvals).set({ status: body.status, respondedAt: new Date().toISOString() })
    .where(eq(approvals.id, id));

  if (body.status === 'approved') {
    await db.update(jobs).set({ col: 'approved' }).where(eq(jobs.id, approval.jobId));
  }

  await db.insert(activity).values({
    id: 'act_' + Math.random().toString(36).slice(2, 10),
    agencyId, clientId: approval.clientId, type: 'approval',
    title: body.status === 'approved' ? 'Client approved a post' : 'Client requested changes',
  });

  return NextResponse.json({ ok: true });
}
