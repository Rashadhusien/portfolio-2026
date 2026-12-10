/**
 * Writes the settings from src/lib/data*.ts into the database, once.
 * Run after the first migration:  npm run db:migrate && npm run db:seed
 * It never overwrites settings that already exist (pass --force to do that on purpose).
 */
import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import { defaultSettings } from '../src/lib/settings/defaults';
import { readSettings, writeSettings } from '../src/lib/settings/repo';
import { siteSettings } from '../src/lib/settings/schema';

const url = process.env.DATABASE_URL;
if (!url) {
  console.error('DATABASE_URL is not set. Run `vercel env pull .env.local` first.');
  process.exit(1);
}
const db = drizzle({ client: neon(url), casing: 'snake_case' });
const force = process.argv.includes('--force');

if ((await readSettings(db)) && !force) {
  console.log('Settings already exist; nothing changed (use --force to overwrite).');
} else {
  await writeSettings(db, siteSettings.parse(defaultSettings), null);
  console.log('Settings written from the data files.');
}
