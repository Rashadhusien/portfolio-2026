import { defineConfig } from 'drizzle-kit';

// `npm run db:generate` → SQL migration in drizzle/ (committed).  `npm run db:migrate` → applies it.
// DATABASE_URL: from `vercel env pull .env.local` (the Neon integration sets it).
export default defineConfig({
  dialect: 'postgresql',
  schema: './src/db/schema.ts',
  out: './drizzle',
  casing: 'snake_case',
  dbCredentials: { url: process.env.DATABASE_URL ?? '' },
  strict: true,
});
