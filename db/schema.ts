import { index, integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const projects = sqliteTable(
  'projects',
  {
    id: text('id').primaryKey(),
    userId: text('user_id').notNull(),
    name: text('name').notNull(),
    counterparty: text('counterparty').notNull().default(''),
    contractValue: text('contract_value').notNull().default(''),
    currency: text('currency').notNull().default('EUR'),
    status: text('status').notNull().default('draft'),
    createdAt: integer('created_at').notNull(),
    updatedAt: integer('updated_at').notNull(),
  },
  (table) => [
    index('idx_projects_user_updated').on(table.userId, table.updatedAt),
  ],
);

export const documents = sqliteTable(
  'documents',
  {
    id: text('id').primaryKey(),
    projectId: text('project_id').notNull().references(() => projects.id, { onDelete: 'cascade' }),
    userId: text('user_id').notNull(),
    kind: text('kind').notNull(),
    name: text('name').notNull(),
    objectKey: text('object_key').notNull(),
    mimeType: text('mime_type').notNull(),
    size: integer('size').notNull(),
    extractedText: text('extracted_text'),
    createdAt: integer('created_at').notNull(),
  },
  (table) => [index('idx_documents_project').on(table.projectId)],
);

export const milestones = sqliteTable(
  'milestones',
  {
    id: text('id').primaryKey(),
    projectId: text('project_id').notNull().references(() => projects.id, { onDelete: 'cascade' }),
    title: text('title').notNull(),
    amount: text('amount').notNull().default(''),
    dueDate: text('due_date').notNull().default(''),
    sourceQuote: text('source_quote').notNull().default(''),
    sourceDocumentId: text('source_document_id').references(() => documents.id, { onDelete: 'set null' }),
    position: integer('position').notNull().default(0),
    createdAt: integer('created_at').notNull(),
  },
  (table) => [index('idx_milestones_project_position').on(table.projectId, table.position)],
);

export const requirements = sqliteTable(
  'requirements',
  {
    id: text('id').primaryKey(),
    projectId: text('project_id').notNull().references(() => projects.id, { onDelete: 'cascade' }),
    milestoneId: text('milestone_id').notNull().references(() => milestones.id, { onDelete: 'cascade' }),
    label: text('label').notNull(),
    owner: text('owner').notNull().default('Unassigned'),
    status: text('status').notNull().default('missing'),
    sourceQuote: text('source_quote').notNull().default(''),
    createdAt: integer('created_at').notNull(),
    updatedAt: integer('updated_at').notNull(),
  },
  (table) => [
    index('idx_requirements_project').on(table.projectId),
    index('idx_requirements_milestone').on(table.milestoneId),
  ],
);

export const evidence = sqliteTable(
  'evidence',
  {
    id: text('id').primaryKey(),
    projectId: text('project_id').notNull().references(() => projects.id, { onDelete: 'cascade' }),
    requirementId: text('requirement_id').notNull().references(() => requirements.id, { onDelete: 'cascade' }),
    userId: text('user_id').notNull(),
    name: text('name').notNull(),
    objectKey: text('object_key').notNull(),
    mimeType: text('mime_type').notNull(),
    size: integer('size').notNull(),
    note: text('note').notNull().default(''),
    createdAt: integer('created_at').notNull(),
  },
  (table) => [index('idx_evidence_requirement').on(table.requirementId)],
);

export const leads = sqliteTable(
  'leads',
  {
    id: text('id').primaryKey(),
    name: text('name').notNull(),
    email: text('email').notNull(),
    company: text('company').notNull(),
    role: text('role').notNull(),
    industry: text('industry').notNull(),
    paymentBlocker: text('payment_blocker').notNull().default(''),
    createdAt: integer('created_at').notNull(),
  },
  (table) => [index('idx_leads_created').on(table.createdAt)],
);
