import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { db } from '@/db';
import { activity, clients } from '@/db/schema';
import { desc, eq } from 'drizzle-orm';

export async function GET() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const agencyId = (session.user as any).agencyId;

  const rows = await db
    .select({
      id: activity.id, type: activity.type, title: activity.title, createdAt: activity.createdAt,
      clientId: activity.clientId, clientName: clients.name, clientTone: clients.tone,
    })
    .from(activity)
    .leftJoin(clients, eq(activity.clientId, clients.id))
    .where(eq(activity.agencyId, agencyId))
    .orderBy(desc(activity.createdAt))
    .limit(20);

  return NextResponse.json(rows);
}
