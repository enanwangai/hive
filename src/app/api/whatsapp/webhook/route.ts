import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { leads, messages, activity } from '@/db/schema';
import { eq } from 'drizzle-orm';

const VERIFY_TOKEN = process.env.WHATSAPP_VERIFY_TOKEN ?? 'hive-dev-token';
const AGENCY_ID = 'agency_jdnexus';

// Meta verification handshake
export async function GET(req: NextRequest) {
  const mode = req.nextUrl.searchParams.get('hub.mode');
  const token = req.nextUrl.searchParams.get('hub.verify_token');
  const challenge = req.nextUrl.searchParams.get('hub.challenge');

  if (mode === 'subscribe' && token === VERIFY_TOKEN) {
    return new NextResponse(challenge, { status: 200 });
  }
  return NextResponse.json({ error: 'Verification failed' }, { status: 403 });
}

// Inbound message webhook
export async function POST(req: NextRequest) {
  const body = await req.json();

  const entry = body.entry?.[0];
  const change = entry?.changes?.[0];
  const value = change?.value;
  const message = value?.messages?.[0];
  const contact = value?.contacts?.[0];

  if (!message) return NextResponse.json({ status: 'ignored' });

  const from = message.from;
  const text = message.text?.body ?? '';
  const name = contact?.profile?.name ?? 'WhatsApp Contact';

  let [lead] = await db.select().from(leads).where(eq(leads.phone, from));

  if (!lead) {
    const id = 'l_' + Math.random().toString(36).slice(2, 10);
    await db.insert(leads).values({
      id, agencyId: AGENCY_ID, name, phone: from, stage: 'new', score: 60,
      lastActivity: 'Just now',
    });
    [lead] = await db.select().from(leads).where(eq(leads.id, id));

    await db.insert(activity).values({
      id: 'act_' + Math.random().toString(36).slice(2, 10),
      agencyId: AGENCY_ID, type: 'lead', title: `New WhatsApp lead: ${name}`,
    });
  }

  await db.insert(messages).values({
    id: 'm_' + Math.random().toString(36).slice(2, 10),
    agencyId: AGENCY_ID, contactId: lead.id, direction: 'in', text,
  });

  // Auto-greeting for first-time contacts
  const existingMessages = await db.select().from(messages).where(eq(messages.contactId, lead.id));
  if (existingMessages.length === 1) {
    await db.insert(messages).values({
      id: 'm_' + Math.random().toString(36).slice(2, 10),
      agencyId: AGENCY_ID, contactId: lead.id, direction: 'out',
      text: `Hi ${name.split(' ')[0]}! Thanks for reaching out to JD Nexus. One of our team members will be with you shortly.`,
    });
  }

  return NextResponse.json({ status: 'ok' });
}
