import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { db } from '@/db';
import { clients, users } from '@/db/schema';
import { eq } from 'drizzle-orm';

export async function GET() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const agencyId = (session.user as any).agencyId;

  const rows = await db
    .select({
      id: clients.id, name: clients.name, industry: clients.industry, plan: clients.plan,
      health: clients.health, status: clients.status, tone: clients.tone,
      lastActivity: clients.lastActivity, portalSlug: clients.portalSlug,
      amId: clients.amId, amName: users.name,
    })
    .from(clients)
    .leftJoin(users, eq(clients.amId, users.id))
    .where(eq(clients.agencyId, agencyId));

  return NextResponse.json(rows);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const agencyId = (session.user as any).agencyId;
  const body = await req.json();

  const id = 'c_' + Math.random().toString(36).slice(2, 10);
  const portalSlug = (body.name as string).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

  await db.insert(clients).values({
    id, agencyId, name: body.name, industry: body.industry, plan: body.plan ?? 'grow',
    health: body.health ?? 80, tone: body.tone ?? 'teal', portalSlug, amId: body.amId,
    lastActivity: 'Just now',
  });

  return NextResponse.json({ id });
}
