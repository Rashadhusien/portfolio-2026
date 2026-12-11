import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PGlite } from '@electric-sql/pglite';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';
import { auditLog, user } from '../src/db/schema';
import { defaultSettings } from '../src/lib/settings/defaults';
import { readSettings, writeSettings } from '../src/lib/settings/repo';
import { safeHref, siteSettings } from '../src/lib/settings/schema';

test('the settings in the data files pass their own schema', () => {
  const r = siteSettings.safeParse(defaultSettings);
  assert.ok(r.success, r.success ? '' : JSON.stringify(r.error.issues, null, 2));
});

test('links: site paths and https only', () => {
  for (const ok of ['/content', '/work/cody-lms', '/now#work', 'https://youtube.com/@code-with-rashad']) {
    assert.ok(safeHref.safeParse(ok).success, ok);
  }
  for (const bad of ['javascript:alert(1)', 'http://example.com', '//evil.com', 'data:text/html,x', '/x"><script>', 'mailto:a@b.c']) {
    assert.ok(!safeHref.safeParse(bad).success, bad);
  }
});

test('empty optional link becomes undefined; too long text fails', () => {
  const item = { ...defaultSettings.en.now[0], href: '  ' };
  const s = structuredClone(defaultSettings);
  s.en.now[0] = item;
  const r = siteSettings.safeParse(s);
  assert.ok(r.success);
  assert.equal(r.success && r.data.en.now[0].href, undefined);
  s.en.now[0] = { label: 'x'.repeat(41), text: 'y' };
  assert.ok(!siteSettings.safeParse(s).success);
});

test('migration applies, settings round-trip and every save is logged', async () => {
  const client = new PGlite();
  const db = drizzle({ client, casing: 'snake_case' });
  await migrate(db, { migrationsFolder: './drizzle' });

  assert.equal(await readSettings(db), null);
  await db.insert(user).values({ id: 'u1', name: 'Rashad', email: 'r@example.com' });

  await writeSettings(db, defaultSettings, 'u1');
  assert.deepEqual(await readSettings(db), JSON.parse(JSON.stringify(siteSettings.parse(defaultSettings))));

  const changed = structuredClone(defaultSettings);
  changed.en.availableFrom = "JAN '27";
  await writeSettings(db, changed, 'u1');
  assert.equal((await readSettings(db))?.en.availableFrom, "JAN '27");

  const log = await db.select().from(auditLog);
  assert.equal(log.length, 2);
  assert.equal(log[0].entity, 'settings');
  await client.close();
});
