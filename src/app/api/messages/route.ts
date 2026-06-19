import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { db } from '@/db';
import { messages } from '@/db/schema';
import { and, desc, eq } from 'drizzle-orm';

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const agencyId = (session.user as any).agencyId;
  const contactId = req.nextUrl.searchParams.get('contactId');

  const conditions = contactId
    ? and(eq(messages.agencyId, agencyId), eq(messages.contactId, contactId))
    : eq(messages.agencyId, agencyId);

  const rows = await db.select().from(messages).where(conditions).orderBy(desc(messages.createdAt));
  return NextResponse.json(rows);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const agencyId = (session.user as any).agencyId;
  const body = await req.json();

  const id = 'm_' + Math.random().toString(36).slice(2, 10);
  await db.insert(messages).values({
    id, agencyId, contactId: body.contactId, direction: 'out', text: body.text,
  });

  return NextResponse.json({ id });
}
