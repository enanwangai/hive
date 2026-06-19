import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { db } from '@/db';
import { invoices, clients } from '@/db/schema';
import { eq, sql } from 'drizzle-orm';

export async function GET() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const agencyId = (session.user as any).agencyId;

  const rows = await db
    .select({
      id: invoices.id, number: invoices.number, amount: invoices.amount, status: invoices.status,
      dueDate: invoices.dueDate, paidAt: invoices.paidAt, createdAt: invoices.createdAt,
      clientId: invoices.clientId, clientName: clients.name,
    })
    .from(invoices)
    .leftJoin(clients, eq(invoices.clientId, clients.id))
    .where(eq(invoices.agencyId, agencyId));

  return NextResponse.json(rows);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const agencyId = (session.user as any).agencyId;
  const body = await req.json();

  const [{ count }] = await db
    .select({ count: sql<number>`count(*)` })
    .from(invoices)
    .where(eq(invoices.agencyId, agencyId));

  const year = new Date().getFullYear();
  const number = `INV-${year}-${String(count + 1).padStart(4, '0')}`;
  const id = 'inv_' + Math.random().toString(36).slice(2, 10);

  await db.insert(invoices).values({
    id, agencyId, clientId: body.clientId, number, amount: body.amount,
    status: body.status ?? 'draft', dueDate: body.dueDate,
  });

  return NextResponse.json({ id, number });
}
