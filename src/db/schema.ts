import { boolean, date, index, integer, jsonb, pgTable, serial, text, timestamp, uniqueIndex } from 'drizzle-orm/pg-core';

/*
 * Database tables (Postgres on Neon). Change this file, then `npm run db:generate` writes a
 * migration in drizzle/ and `npm run db:migrate` applies it. Never edit the database by hand.
 */

// ── Sign-in (Better Auth's own tables; the field names are the ones it expects) ──

export const user = pgTable('user', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  emailVerified: boolean('email_verified').notNull().default(false),
  image: text('image'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const session = pgTable(
  'session',
  {
    id: text('id').primaryKey(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    token: text('token').notNull().unique(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
    ipAddress: text('ip_address'),
    userAgent: text('user_agent'),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    /** True when a passkey sign-in followed the GitHub one (src/lib/auth/second-factor.ts). */
    secondFactor: boolean('second_factor').notNull().default(false),
  },
  (t) => [index('session_user_idx').on(t.userId)],
);

/** Passkeys (WebAuthn), the second step after GitHub. Columns as @better-auth/passkey expects. */
export const passkey = pgTable(
  'passkey',
  {
    id: text('id').primaryKey(),
    name: text('name'),
    publicKey: text('public_key').notNull(),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    credentialID: text('credential_id').notNull(),
    counter: integer('counter').notNull(),
    deviceType: text('device_type').notNull(),
    backedUp: boolean('backed_up').notNull(),
    transports: text('transports'),
    createdAt: timestamp('created_at', { withTimezone: true }),
    aaguid: text('aaguid'),
  },
  (t) => [index('passkey_user_idx').on(t.userId), index('passkey_credential_idx').on(t.credentialID)],
);

export const account = pgTable(
  'account',
  {
    id: text('id').primaryKey(),
    accountId: text('account_id').notNull(),
    providerId: text('provider_id').notNull(),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    accessToken: text('access_token'),
    refreshToken: text('refresh_token'),
    idToken: text('id_token'),
    accessTokenExpiresAt: timestamp('access_token_expires_at', { withTimezone: true }),
    refreshTokenExpiresAt: timestamp('refresh_token_expires_at', { withTimezone: true }),
    scope: text('scope'),
    password: text('password'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex('account_provider_idx').on(t.providerId, t.accountId), index('account_user_idx').on(t.userId)],
);

export const verification = pgTable('verification', {
  id: text('id').primaryKey(),
  identifier: text('identifier').notNull(),
  value: text('value').notNull(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

// ── Site ──

/** Small editable values (one row per key, the value is checked by its Zod schema before saving). */
export const settings = pgTable('settings', {
  key: text('key').primaryKey(),
  value: jsonb('value').notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  updatedBy: text('updated_by').references(() => user.id, { onDelete: 'set null' }),
});

/** Who changed what and when (every write from the dashboard adds a row). */
export const auditLog = pgTable(
  'audit_log',
  {
    id: serial('id').primaryKey(),
    at: timestamp('at', { withTimezone: true }).notNull().defaultNow(),
    userId: text('user_id').references(() => user.id, { onDelete: 'set null' }),
    action: text('action').notNull(),
    entity: text('entity').notNull(),
    entityId: text('entity_id'),
    detail: jsonb('detail'),
  },
  (t) => [index('audit_log_at_idx').on(t.at)],
);

export const authSchema = { user, session, account, verification, passkey };

// ── Content: roadmaps → nodes (topics / sections) → episodes (videos or parts of a series) ──
// ids are text (UUIDs made by the editor), so a whole roadmap saves in one batch.
// source_key ties a row to its line in D:\cody (npm run content:sync) so a sync never overwrites
// what was edited in the dashboard.

export const roadmaps = pgTable('roadmaps', {
  id: text('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  kind: text('kind').notNull().default('series'), // course | series | shorts
  color: text('color').notNull().default('teal'), // red | teal | mustard
  titleEn: text('title_en').notNull().default(''),
  titleAr: text('title_ar').notNull().default(''),
  summaryEn: text('summary_en').notNull().default(''),
  summaryAr: text('summary_ar').notNull().default(''),
  playlistUrl: text('playlist_url'),
  visible: boolean('visible').notNull().default(false),
  position: integer('position').notNull().default(0),
  sourceKey: text('source_key').unique(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const roadmapNodes = pgTable(
  'roadmap_nodes',
  {
    id: text('id').primaryKey(),
    roadmapId: text('roadmap_id')
      .notNull()
      .references(() => roadmaps.id, { onDelete: 'cascade' }),
    slug: text('slug').notNull(),
    titleEn: text('title_en').notNull().default(''),
    titleAr: text('title_ar').notNull().default(''),
    summaryEn: text('summary_en').notNull().default(''),
    summaryAr: text('summary_ar').notNull().default(''),
    position: integer('position').notNull().default(0),
    sourceKey: text('source_key').unique(),
  },
  (t) => [uniqueIndex('roadmap_nodes_slug_idx').on(t.roadmapId, t.slug)],
);

export const episodes = pgTable(
  'episodes',
  {
    id: text('id').primaryKey(),
    roadmapId: text('roadmap_id')
      .notNull()
      .references(() => roadmaps.id, { onDelete: 'cascade' }),
    nodeId: text('node_id')
      .notNull()
      .references(() => roadmapNodes.id, { onDelete: 'cascade' }),
    slug: text('slug').notNull(),
    part: integer('part').notNull().default(1),
    format: text('format').notNull().default('long'), // long | short
    stage: text('stage').notNull().default('planned'), // planned | in_progress | published
    titleEn: text('title_en').notNull().default(''),
    titleAr: text('title_ar').notNull().default(''),
    summaryEn: text('summary_en').notNull().default(''),
    summaryAr: text('summary_ar').notNull().default(''),
    youtubeId: text('youtube_id'),
    /** The written lesson under the video (Markdown, see src/lib/markdown). Not part of readTrees. */
    lessonEn: text('lesson_en').notNull().default(''),
    lessonAr: text('lesson_ar').notNull().default(''),
    publishedAt: date('published_at'),
    durationSec: integer('duration_sec'),
    position: integer('position').notNull().default(0),
    sourceKey: text('source_key').unique(),
  },
  (t) => [uniqueIndex('episodes_slug_idx').on(t.roadmapId, t.slug), index('episodes_node_idx').on(t.nodeId)],
);

/** Messages from the contact form (the email is still sent; this is the dashboard's inbox). */
export const messages = pgTable(
  'messages',
  {
    id: text('id').primaryKey(),
    name: text('name').notNull(),
    email: text('email').notNull(),
    kind: text('kind').notNull().default(''),
    budget: text('budget').notNull().default(''),
    timeline: text('timeline').notNull().default(''),
    body: text('body').notNull(),
    locale: text('locale').notNull().default('en'),
    /** new | replied | archived */
    status: text('status').notNull().default('new'),
    /** Whether the notification email went out. */
    emailed: boolean('emailed').notNull().default(false),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('messages_status_created_idx').on(t.status, t.createdAt)],
);

/** Blog posts written in the dashboard (Markdown, both languages in one row). */
export const posts = pgTable(
  'posts',
  {
    id: text('id').primaryKey(),
    slug: text('slug').notNull().unique(),
    /** The date shown on the post, YYYY-MM-DD. */
    date: text('date').notNull(),
    tags: jsonb('tags').$type<string[]>().notNull().default([]),
    /** draft | published */
    status: text('status').notNull().default('draft'),
    /** Published posts with a time in the future appear at that time. */
    publishAt: timestamp('publish_at', { withTimezone: true }),
    titleEn: text('title_en').notNull().default(''),
    titleAr: text('title_ar').notNull().default(''),
    descriptionEn: text('description_en').notNull().default(''),
    descriptionAr: text('description_ar').notNull().default(''),
    bodyEn: text('body_en').notNull().default(''),
    bodyAr: text('body_ar').notNull().default(''),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('posts_date_idx').on(t.date)],
);

/**
 * The 30-day trash: a deleted post, episode (with its lesson), message or project is kept here as a
 * copy of its row, so it can be put back. Copies older than 30 days are removed (src/lib/trash).
 */
export const trash = pgTable(
  'trash',
  {
    id: text('id').primaryKey(),
    /** post | episode | message | project */
    kind: text('kind').notNull(),
    /** The id (or, for a project, the slug) it had. */
    itemId: text('item_id').notNull(),
    title: text('title').notNull().default(''),
    /** The row as it was (a project: { item, index }). */
    data: jsonb('data').notNull(),
    deletedAt: timestamp('deleted_at', { withTimezone: true }).notNull().defaultNow(),
    deletedBy: text('deleted_by').references(() => user.id, { onDelete: 'set null' }),
  },
  (t) => [index('trash_deleted_at_idx').on(t.deletedAt)],
);
