import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { db } from '@/db';
import { leads, users } from '@/db/schema';
import { eq } from 'drizzle-orm';

export async function GET() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const agencyId = (session.user as any).agencyId;

  const rows = await db
    .select({
      id: leads.id, name: leads.name, bizName: leads.bizName, phone: leads.phone,
      score: leads.score, stage: leads.stage, lastActivity: leads.lastActivity,
      amId: leads.amId, amName: users.name,
    })
    .from(leads)
    .leftJoin(users, eq(leads.amId, users.id))
    .where(eq(leads.agencyId, agencyId));

  return NextResponse.json(rows);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const agencyId = (session.user as any).agencyId;
  const body = await req.json();

  const id = 'l_' + Math.random().toString(36).slice(2, 10);
  await db.insert(leads).values({
    id, agencyId, name: body.name, bizName: body.bizName, phone: body.phone,
    score: body.score ?? 60, stage: body.stage ?? 'new', amId: body.amId,
    lastActivity: 'Just now',
  });

  return NextResponse.json({ id });
}
