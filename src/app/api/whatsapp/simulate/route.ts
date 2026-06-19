import { NextRequest, NextResponse } from 'next/server';

// Dev-only: lets you exercise the WhatsApp webhook flow without real Meta credentials.
export async function POST(req: NextRequest) {
  if (process.env.NODE_ENV === 'production') {
    return NextResponse.json({ error: 'Not available in production' }, { status: 403 });
  }

  const { from, name, text } = await req.json();

  const payload = {
    entry: [{
      changes: [{
        value: {
          contacts: [{ profile: { name } }],
          messages: [{ from, text: { body: text } }],
        },
      }],
    }],
  };

  const webhookUrl = new URL('/api/whatsapp/webhook', req.url);
  const res = await fetch(webhookUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  return NextResponse.json(await res.json());
}
