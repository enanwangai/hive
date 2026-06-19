import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { db } from '@/db';
import { approvals, jobs, clients } from '@/db/schema';
import { eq } from 'drizzle-orm';

export async function GET() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const agencyId = (session.user as any).agencyId;

  const rows = await db
    .select({
      id: approvals.id, status: approvals.status, scheduledFor: approvals.scheduledFor,
      createdAt: approvals.createdAt, respondedAt: approvals.respondedAt,
      jobId: approvals.jobId, jobTitle: jobs.title, platform: jobs.platform, score: jobs.score,
      clientId: approvals.clientId, clientName: clients.name,
    })
    .from(approvals)
    .leftJoin(jobs, eq(approvals.jobId, jobs.id))
    .leftJoin(clients, eq(approvals.clientId, clients.id))
    .where(eq(approvals.agencyId, agencyId));

  return NextResponse.json(rows);
}
