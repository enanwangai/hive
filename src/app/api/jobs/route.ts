import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { db } from '@/db';
import { jobs, clients } from '@/db/schema';
import { and, eq } from 'drizzle-orm';

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const agencyId = (session.user as any).agencyId;
  const clientId = req.nextUrl.searchParams.get('clientId');

  const conditions = clientId
    ? and(eq(jobs.agencyId, agencyId), eq(jobs.clientId, clientId))
    : eq(jobs.agencyId, agencyId);

  const rows = await db
    .select({
      id: jobs.id, title: jobs.title, description: jobs.description, col: jobs.col,
      platform: jobs.platform, format: jobs.format, score: jobs.score, dueDate: jobs.dueDate,
      scheduledAt: jobs.scheduledAt, aiGenerated: jobs.aiGenerated, brief: jobs.brief,
      createdAt: jobs.createdAt, clientId: jobs.clientId,
      clientName: clients.name, clientTone: clients.tone,
    })
    .from(jobs)
    .leftJoin(clients, eq(jobs.clientId, clients.id))
    .where(conditions);

  return NextResponse.json(rows);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const agencyId = (session.user as any).agencyId;
  const body = await req.json();

  const id = 'j_' + Math.random().toString(36).slice(2, 10);
  await db.insert(jobs).values({
    id, agencyId, clientId: body.clientId, title: body.title, description: body.description,
    col: body.col ?? 'brief', platform: body.platform, format: body.format,
    dueDate: body.dueDate, aiGenerated: body.aiGenerated ?? false, brief: body.brief,
  });

  return NextResponse.json({ id });
}
