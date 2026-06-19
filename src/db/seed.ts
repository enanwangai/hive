import { db } from './index';
import { agencies, users, clients, jobs, approvals, leads, messages, invoices, activity } from './schema';
import bcrypt from 'bcryptjs';

async function seed() {
  const passwordHash = await bcrypt.hash('hive2026', 10);

  await db.insert(agencies).values({ id: 'agency_jdnexus', name: 'JD Nexus' });

  await db.insert(users).values([
    { id: 'u_james', agencyId: 'agency_jdnexus', name: 'James Daudi', email: 'james@jdnexus.co', passwordHash, role: 'owner' },
    { id: 'u_alice', agencyId: 'agency_jdnexus', name: 'Alice Wambui', email: 'alice@jdnexus.co', passwordHash, role: 'manager' },
    { id: 'u_brian', agencyId: 'agency_jdnexus', name: 'Brian Otieno', email: 'brian@jdnexus.co', passwordHash, role: 'am' },
    { id: 'u_carol', agencyId: 'agency_jdnexus', name: 'Carol Njeri', email: 'carol@jdnexus.co', passwordHash, role: 'designer' },
    { id: 'u_daniel', agencyId: 'agency_jdnexus', name: 'Daniel Kiptoo', email: 'daniel@jdnexus.co', passwordHash, role: 'am' },
    { id: 'u_sarah', agencyId: 'agency_jdnexus', name: 'Sarah Kamau', email: 'sarah@savanna.co', passwordHash, role: 'client' },
  ]);

  await db.insert(clients).values([
    { id: 'c_savanna', agencyId: 'agency_jdnexus', name: 'Savanna Brands', industry: 'FMCG', plan: 'amplify', health: 92, tone: 'amber', lastActivity: '10 min ago', portalSlug: 'savanna-brands', amId: 'u_brian' },
    { id: 'c_maisha', agencyId: 'agency_jdnexus', name: 'Maisha Properties', industry: 'Real estate', plan: 'amplify', health: 88, tone: 'purple', lastActivity: '1 hr ago', portalSlug: 'maisha-properties', amId: 'u_brian' },
    { id: 'c_nairobi', agencyId: 'agency_jdnexus', name: 'Nairobi Kitchen', industry: 'Food & beverage', plan: 'grow', health: 76, tone: 'green', lastActivity: '3 hrs ago', portalSlug: 'nairobi-kitchen', amId: 'u_daniel' },
    { id: 'c_techzone', agencyId: 'agency_jdnexus', name: 'TechZone EA', industry: 'Electronics retail', plan: 'grow', health: 81, tone: 'blue', lastActivity: 'Yesterday', portalSlug: 'techzone-ea', amId: 'u_daniel' },
    { id: 'c_rift', agencyId: 'agency_jdnexus', name: 'Rift Valley Foods', industry: 'Agribusiness', plan: 'launch', health: 70, tone: 'teal', lastActivity: '2 days ago', portalSlug: 'rift-valley-foods', amId: 'u_brian' },
    { id: 'c_kilifi', agencyId: 'agency_jdnexus', name: 'Kilifi Outfitters', industry: 'Fashion & apparel', plan: 'grow', health: 84, tone: 'coral', lastActivity: '5 hrs ago', portalSlug: 'kilifi-outfitters', amId: 'u_daniel' },
    { id: 'c_equity', agencyId: 'agency_jdnexus', name: 'Equity Lifestyle', industry: 'Financial services', plan: 'amplify', health: 90, tone: 'navy', lastActivity: '30 min ago', portalSlug: 'equity-lifestyle', amId: 'u_brian' },
  ]);

  await db.insert(jobs).values([
    { id: 'j1', agencyId: 'agency_jdnexus', clientId: 'c_savanna', title: 'Westlands grand opening carousel', col: 'approved', platform: 'instagram', format: 'carousel', score: 91, dueDate: '2026-05-24', aiGenerated: true },
    { id: 'j2', agencyId: 'agency_jdnexus', clientId: 'c_savanna', title: 'Founder story reel', col: 'design', platform: 'tiktok', format: 'video', score: 84, dueDate: '2026-06-02', aiGenerated: true },
    { id: 'j3', agencyId: 'agency_jdnexus', clientId: 'c_maisha', title: 'Karen listing walkthrough', col: 'review', platform: 'instagram', format: 'video', score: 88, dueDate: '2026-06-05', aiGenerated: false },
    { id: 'j4', agencyId: 'agency_jdnexus', clientId: 'c_maisha', title: 'Off-plan investment explainer', col: 'brief', platform: 'linkedin', format: 'single', score: null, dueDate: '2026-06-10', aiGenerated: false },
    { id: 'j5', agencyId: 'agency_jdnexus', clientId: 'c_nairobi', title: 'Nyama choma weekend promo', col: 'scheduled', platform: 'instagram', format: 'single', score: 79, dueDate: '2026-06-01', aiGenerated: true },
    { id: 'j6', agencyId: 'agency_jdnexus', clientId: 'c_nairobi', title: 'New menu launch teaser', col: 'design', platform: 'tiktok', format: 'video', score: 82, dueDate: '2026-06-08', aiGenerated: true },
    { id: 'j7', agencyId: 'agency_jdnexus', clientId: 'c_techzone', title: 'Back to school bundle ad', col: 'published', platform: 'facebook', format: 'single', score: 86, dueDate: '2026-05-20', aiGenerated: false },
    { id: 'j8', agencyId: 'agency_jdnexus', clientId: 'c_techzone', title: 'Phone trade-in carousel', col: 'review', platform: 'instagram', format: 'carousel', score: 80, dueDate: '2026-06-06', aiGenerated: true },
    { id: 'j9', agencyId: 'agency_jdnexus', clientId: 'c_rift', title: 'Harvest season brand film', col: 'brief', platform: 'linkedin', format: 'video', score: null, dueDate: '2026-06-15', aiGenerated: false },
    { id: 'j10', agencyId: 'agency_jdnexus', clientId: 'c_kilifi', title: 'Coastal collection lookbook', col: 'approved', platform: 'instagram', format: 'carousel', score: 93, dueDate: '2026-05-28', aiGenerated: true },
    { id: 'j11', agencyId: 'agency_jdnexus', clientId: 'c_kilifi', title: 'Beach pop-up store reel', col: 'design', platform: 'tiktok', format: 'video', score: 85, dueDate: '2026-06-04', aiGenerated: true },
    { id: 'j12', agencyId: 'agency_jdnexus', clientId: 'c_equity', title: 'SME loan awareness post', col: 'scheduled', platform: 'linkedin', format: 'single', score: 77, dueDate: '2026-06-03', aiGenerated: false },
  ]);

  await db.insert(approvals).values([
    { id: 'a1', agencyId: 'agency_jdnexus', jobId: 'j1', clientId: 'c_savanna', status: 'pending', scheduledFor: '2026-06-24' },
    { id: 'a2', agencyId: 'agency_jdnexus', jobId: 'j10', clientId: 'c_kilifi', status: 'pending', scheduledFor: '2026-06-28' },
    { id: 'a3', agencyId: 'agency_jdnexus', jobId: 'j5', clientId: 'c_nairobi', status: 'approved', scheduledFor: '2026-06-01', respondedAt: '2026-05-15T10:30:00Z' },
  ]);

  await db.insert(leads).values([
    { id: 'l1', agencyId: 'agency_jdnexus', name: 'Amina Osei', bizName: 'Osei Bakery', phone: '233200001', score: 72, stage: 'new', amId: 'u_brian', lastActivity: '20 min ago' },
    { id: 'l2', agencyId: 'agency_jdnexus', name: 'Kwame Mensah', bizName: 'Mensah Auto Parts', phone: '233200002', score: 65, stage: 'audit_sent', amId: 'u_daniel', lastActivity: '2 hrs ago' },
    { id: 'l3', agencyId: 'agency_jdnexus', name: 'Fatima Al-Rashid', bizName: 'Al-Rashid Boutique', phone: '254200003', score: 81, stage: 'proposal_sent', amId: 'u_brian', lastActivity: '1 day ago' },
    { id: 'l4', agencyId: 'agency_jdnexus', name: 'Tariq Hassan', bizName: 'Hassan Logistics', phone: '254200004', score: 90, stage: 'won', amId: 'u_daniel', lastActivity: '3 days ago' },
    { id: 'l5', agencyId: 'agency_jdnexus', name: 'Ngozi Adeyemi', bizName: 'Adeyemi Foods', phone: '234200005', score: 68, stage: 'contacted', amId: 'u_brian', lastActivity: '5 hrs ago' },
  ]);

  await db.insert(messages).values([
    { id: 'm1', agencyId: 'agency_jdnexus', contactId: 'l1', direction: 'in', text: 'Hi, I saw your work for Savanna Brands, do you help small bakeries too?' },
    { id: 'm2', agencyId: 'agency_jdnexus', contactId: 'l1', direction: 'out', text: 'Thanks for reaching out! Yes, we work with businesses of all sizes. Tell me more about Osei Bakery.' },
    { id: 'm3', agencyId: 'agency_jdnexus', contactId: 'l2', direction: 'in', text: 'Can you send me a free audit of our Facebook page?' },
    { id: 'm4', agencyId: 'agency_jdnexus', contactId: 'l2', direction: 'out', text: 'Absolutely, sending it over now.' },
    { id: 'm5', agencyId: 'agency_jdnexus', contactId: 'l3', direction: 'in', text: 'We are ready to move forward, what is the next step?' },
    { id: 'm6', agencyId: 'agency_jdnexus', contactId: 'l3', direction: 'out', text: 'Great news! I will send the proposal today.' },
  ]);

  await db.insert(invoices).values([
    { id: 'inv1', agencyId: 'agency_jdnexus', clientId: 'c_savanna', number: 'INV-2026-0001', amount: 180000, status: 'paid', dueDate: '2026-05-01', paidAt: '2026-04-28T09:00:00Z' },
    { id: 'inv2', agencyId: 'agency_jdnexus', clientId: 'c_maisha', number: 'INV-2026-0002', amount: 220000, status: 'sent', dueDate: '2026-06-15' },
    { id: 'inv3', agencyId: 'agency_jdnexus', clientId: 'c_nairobi', number: 'INV-2026-0003', amount: 95000, status: 'overdue', dueDate: '2026-05-30' },
    { id: 'inv4', agencyId: 'agency_jdnexus', clientId: 'c_techzone', number: 'INV-2026-0004', amount: 110000, status: 'paid', dueDate: '2026-05-10', paidAt: '2026-05-09T14:00:00Z' },
    { id: 'inv5', agencyId: 'agency_jdnexus', clientId: 'c_kilifi', number: 'INV-2026-0005', amount: 130000, status: 'draft', dueDate: '2026-06-30' },
    { id: 'inv6', agencyId: 'agency_jdnexus', clientId: 'c_equity', number: 'INV-2026-0006', amount: 250000, status: 'sent', dueDate: '2026-06-20' },
  ]);

  await db.insert(activity).values([
    { id: 'act1', agencyId: 'agency_jdnexus', clientId: 'c_savanna', type: 'approval', title: 'Sarah approved the Westlands carousel', createdAt: '2026-05-15T10:30:00Z' },
    { id: 'act2', agencyId: 'agency_jdnexus', clientId: 'c_maisha', type: 'job', title: 'New brief created: Off-plan investment explainer', createdAt: '2026-06-09T08:00:00Z' },
    { id: 'act3', agencyId: 'agency_jdnexus', clientId: 'c_nairobi', type: 'invoice', title: 'Invoice INV-2026-0003 is overdue', createdAt: '2026-06-05T07:00:00Z' },
    { id: 'act4', agencyId: 'agency_jdnexus', clientId: 'c_kilifi', type: 'job', title: 'Coastal collection lookbook moved to Approved', createdAt: '2026-06-10T11:00:00Z' },
    { id: 'act5', agencyId: 'agency_jdnexus', clientId: 'c_equity', type: 'message', title: 'New WhatsApp lead message from Equity portal', createdAt: '2026-06-12T09:15:00Z' },
  ]);

  console.log('✅ Seed complete. Login: james@jdnexus.co / hive2026');
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
