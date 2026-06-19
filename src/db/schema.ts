import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';

export const agencies = sqliteTable('agencies', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  createdAt: text('created_at').default('CURRENT_TIMESTAMP'),
});

export const users = sqliteTable('users', {
  id: text('id').primaryKey(),
  agencyId: text('agency_id').notNull(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  role: text('role', { enum: ['owner', 'manager', 'am', 'designer', 'client'] }).notNull(),
  createdAt: text('created_at').default('CURRENT_TIMESTAMP'),
});

export const clients = sqliteTable('clients', {
  id: text('id').primaryKey(),
  agencyId: text('agency_id').notNull(),
  name: text('name').notNull(),
  industry: text('industry'),
  plan: text('plan', { enum: ['launch', 'grow', 'amplify'] }).default('grow'),
  health: integer('health').default(80),
  status: text('status').default('Active'),
  tone: text('tone').default('teal'),
  lastActivity: text('last_activity'),
  portalSlug: text('portal_slug').notNull().unique(),
  amId: text('am_id'),
  createdAt: text('created_at').default('CURRENT_TIMESTAMP'),
});

export const jobs = sqliteTable('jobs', {
  id: text('id').primaryKey(),
  agencyId: text('agency_id').notNull(),
  clientId: text('client_id').notNull(),
  title: text('title').notNull(),
  description: text('description'),
  col: text('col', { enum: ['brief', 'design', 'review', 'approved', 'scheduled', 'published'] }).notNull().default('brief'),
  platform: text('platform'),
  format: text('format'),
  score: integer('score'),
  dueDate: text('due_date'),
  scheduledAt: text('scheduled_at'),
  aiGenerated: integer('ai_generated', { mode: 'boolean' }).default(false),
  brief: text('brief'),
  createdAt: text('created_at').default('CURRENT_TIMESTAMP'),
  updatedAt: text('updated_at'),
});

export const approvals = sqliteTable('approvals', {
  id: text('id').primaryKey(),
  agencyId: text('agency_id').notNull(),
  jobId: text('job_id').notNull(),
  clientId: text('client_id').notNull(),
  status: text('status', { enum: ['pending', 'approved', 'rejected'] }).default('pending'),
  scheduledFor: text('scheduled_for'),
  createdAt: text('created_at').default('CURRENT_TIMESTAMP'),
  respondedAt: text('responded_at'),
});

export const leads = sqliteTable('leads', {
  id: text('id').primaryKey(),
  agencyId: text('agency_id').notNull(),
  name: text('name').notNull(),
  bizName: text('biz_name'),
  phone: text('phone'),
  score: integer('score').default(60),
  stage: text('stage', { enum: ['new', 'contacted', 'audit_sent', 'proposal_sent', 'won', 'lost'] }).default('new'),
  amId: text('am_id'),
  lastActivity: text('last_activity'),
  createdAt: text('created_at').default('CURRENT_TIMESTAMP'),
});

export const messages = sqliteTable('messages', {
  id: text('id').primaryKey(),
  agencyId: text('agency_id').notNull(),
  contactId: text('contact_id').notNull(),
  direction: text('direction', { enum: ['in', 'out'] }).notNull(),
  text: text('text').notNull(),
  createdAt: text('created_at').default('CURRENT_TIMESTAMP'),
});

export const invoices = sqliteTable('invoices', {
  id: text('id').primaryKey(),
  agencyId: text('agency_id').notNull(),
  clientId: text('client_id').notNull(),
  number: text('number').notNull(),
  amount: integer('amount').notNull(),
  status: text('status', { enum: ['draft', 'sent', 'paid', 'overdue'] }).default('draft'),
  dueDate: text('due_date'),
  paidAt: text('paid_at'),
  createdAt: text('created_at').default('CURRENT_TIMESTAMP'),
});

export const activity = sqliteTable('activity', {
  id: text('id').primaryKey(),
  agencyId: text('agency_id').notNull(),
  clientId: text('client_id'),
  type: text('type').notNull(),
  title: text('title').notNull(),
  createdAt: text('created_at').default('CURRENT_TIMESTAMP'),
});
