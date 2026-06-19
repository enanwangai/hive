import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';

interface GenerateRequest {
  brief:     string;
  platforms: string[];
  tone:      string;
  clientId?: string;
}

const PLATFORM_LABELS: Record<string, string> = {
  instagram: 'Instagram',
  linkedin:  'LinkedIn',
  tiktok:    'TikTok',
  facebook:  'Facebook',
  x:         'X',
};

// ── Real Claude call ──────────────────────────────────────────────────────────
async function generateWithClaude(req: GenerateRequest) {
  const { default: Anthropic } = await import('@anthropic-ai/sdk');
  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

  const platform = req.platforms[0] ?? 'instagram';
  const prompt = `You are an expert social media content creator for African brands.

Brief: ${req.brief}
Platform: ${PLATFORM_LABELS[platform] ?? platform}
Tone: ${req.tone}
Brand context: Marketing agency client in East Africa

Generate exactly 3 content variants. Respond with valid JSON only, no markdown:
{
  "variants": [
    { "title": "...", "caption": "...", "hashtags": ["..."], "score": 85 },
    { "title": "...", "caption": "...", "hashtags": ["..."], "score": 78 },
    { "title": "...", "caption": "...", "hashtags": ["..."], "score": 71 }
  ]
}

Rules:
- Titles are format/concept names (e.g. "Bold typography hero", "Carousel reveal")
- Captions are the actual post copy, 1-3 sentences, culturally relevant to East Africa
- Score is AI creativity + brand fit estimate (0-100)
- Hashtags: 4-6 relevant tags
- Do NOT include markdown code fences`;

  const message = await client.messages.create({
    model: 'claude-opus-4-8',
    max_tokens: 1024,
    messages: [{ role: 'user', content: prompt }],
  });

  const text = message.content[0].type === 'text' ? message.content[0].text : '{}';
  const parsed = JSON.parse(text);

  return parsed.variants.map((v: any) => ({
    ...v,
    platform,
    label: PLATFORM_LABELS[platform],
  }));
}

// ── Simulated fallback (no API key) ──────────────────────────────────────────
function generateSimulated(req: GenerateRequest) {
  const platform = req.platforms[0] ?? 'instagram';
  const samples: Record<string, any[]> = {
    instagram: [
      { title: 'Bold typography hero',   caption: "Westlands, we're open. From 24 May. Locally sourced, family run, 9am–9pm daily.",                         hashtags: ['#Westlands','#NairobiEats','#GrandOpening','#LocallySourced'], score: 91 },
      { title: 'Photo-led storefront',   caption: 'A new home for Savanna in Westlands. Tap for opening hours and directions.',                                  hashtags: ['#Savanna','#Nairobi','#NewStore','#KenyaFood'],             score: 87 },
      { title: 'Editorial carousel',     caption: 'Six things you\'ll love about our newest store — slide through to discover.',                                 hashtags: ['#Carousel','#Westlands','#KenyaMade','#LocalBusiness'],    score: 78 },
    ],
    linkedin: [
      { title: 'Founder announcement',   caption: 'After 9 months in build, our Westlands store opens 24 May. Here\'s what it means for our community.',        hashtags: ['#Westlands','#BusinessGrowth','#Kenya','#Retail'],         score: 88 },
      { title: 'Founder photo + quote',  caption: '"Westlands has been our home community for years. This is our way of giving back." — James Daudi',            hashtags: ['#Leadership','#Africa','#Community','#Entrepreneurship'],  score: 83 },
      { title: 'Stats-led carousel',     caption: '24% more local sourcing · 8 new jobs · 1 new home. Westlands store opens 24 May.',                           hashtags: ['#Impact','#LocalJobs','#Kenya','#SocialImpact'],           score: 76 },
    ],
    tiktok: [
      { title: 'Behind-the-build reel',  caption: '9 months from blueprint to grand opening — Westlands, see you Saturday 🏪',                                  hashtags: ['#Westlands','#BuildDay','#KenyaTikTok','#GrandOpening'],   score: 89 },
      { title: 'Walking tour POV',       caption: 'Take a 30s tour of our new Westlands home before doors open 👀',                                              hashtags: ['#POV','#StoreTour','#Nairobi','#NewStore'],               score: 84 },
      { title: 'Founder pep talk',       caption: 'James on why Westlands · 24 May 9am · be there ✊',                                                           hashtags: ['#Founder','#Kenya','#LocalBusiness','#GrandOpening'],     score: 77 },
    ],
  };

  const variants = (samples[platform] ?? samples.instagram).map((v: any) => ({
    ...v,
    platform,
    label: PLATFORM_LABELS[platform] ?? platform,
  }));

  return variants;
}

// ── Route handler ─────────────────────────────────────────────────────────────
export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const raw = await req.json();
  // Accept both { platform: 'instagram' } and { platforms: ['instagram'] }
  const body: GenerateRequest = {
    ...raw,
    platforms: raw.platforms ?? (raw.platform ? [raw.platform] : ['instagram']),
    tone: raw.tone ?? 'bold',
  };
  if (!body.brief || body.brief.length < 5) {
    return NextResponse.json({ error: 'Brief is too short' }, { status: 400 });
  }

  const hasApiKey = !!process.env.ANTHROPIC_API_KEY;

  if (hasApiKey) {
    try {
      const variants = await generateWithClaude(body);
      return NextResponse.json({ variants, source: 'claude' });
    } catch (err) {
      console.error('Claude API error, falling back to simulation:', err);
    }
  }

  // Simulate the ~4s generation delay so the UI loading states feel real
  await new Promise(r => setTimeout(r, 3800));
  const variants = generateSimulated(body);
  return NextResponse.json({ variants, source: 'simulated' });
}
