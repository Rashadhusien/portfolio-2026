import 'server-only';
import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import * as schema from './schema';

/**
 * The database (Neon Postgres over HTTP: no connection pool to manage on serverless).
 * DATABASE_URL comes from the Neon integration on Vercel (`vercel env pull` locally).
 *
 * Without it (a fresh clone, or a build before the database exists) the public site still
 * works: readers fall back to the values in src/lib/data*.ts. See hasDb().
 */
export type Db = ReturnType<typeof create>;

const create = (url: string) => drizzle({ client: neon(url), schema, casing: 'snake_case' });

let instance: Db | null = null;

export function hasDb(): boolean {
  return Boolean(process.env.DATABASE_URL);
}

export function getDb(): Db {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL is not set (add the Neon integration, then `vercel env pull`).');
  instance ??= create(url);
  return instance;
}
