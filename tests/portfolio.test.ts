import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PGlite } from '@electric-sql/pglite';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';
import { auditLog } from '../src/db/schema';
import * as en from '../src/lib/data';
import * as ar from '../src/lib/data.ar';
import { defaultPortfolio } from '../src/lib/portfolio/defaults';
import { readPortfolio, writePortfolio } from '../src/lib/portfolio/repo';
import { localePortfolio, portfolio } from '../src/lib/portfolio/schema';

test('the lists in the data files pass their schema unchanged', () => {
  // Nothing in data.ts / data.ar.ts is dropped or rewritten by the schema.
  for (const [d, l] of [[en, 'en'], [ar, 'ar']] as const) {
    const p = defaultPortfolio[l];
    assert.equal(p.experience.length, d.experience.length);
    assert.equal(p.testimonials.length, d.testimonials.length);
    assert.equal(JSON.stringify(p.uses), JSON.stringify(d.uses));
    assert.equal(JSON.stringify(p.services), JSON.stringify(d.services));
  }
});

test('bad links, empty required fields and unknown shapes are refused', () => {
  const t = structuredClone(defaultPortfolio.en.testimonials);
  t[0] = { ...t[0], link: 'javascript:alert(1)' };
  assert.ok(!localePortfolio.shape.testimonials.safeParse(t).success);
  const s = structuredClone(defaultPortfolio.en.services);
  s[0] = { ...s[0], shape: 'square' as never };
  assert.ok(!localePortfolio.shape.services.safeParse(s).success);
  const e = structuredClone(defaultPortfolio.en.experience);
  e[0] = { ...e[0], role: '  ' };
  assert.ok(!localePortfolio.shape.experience.safeParse(e).success);
  // An empty optional field is dropped, "current: false" is dropped.
  const ok = localePortfolio.shape.testimonials.parse([{ ...t[1], link: ' ', client: false }]);
  assert.equal(ok[0].link, undefined);
  assert.equal(ok[0].client, undefined);
});

test('portfolio round-trips through the database and each save is logged', async () => {
  const client = new PGlite();
  const db = drizzle({ client, casing: 'snake_case' });
  await migrate(db, { migrationsFolder: './drizzle' });
  assert.equal(await readPortfolio(db), null);

  const next = structuredClone(defaultPortfolio);
  next.ar.learning.push({ title: 'كورس جديد', place: 'أونلاين', year: '2027', note: 'تجربة' });
  await writePortfolio(db, portfolio.parse(next), null, 'ar.learning');
  const back = await readPortfolio(db);
  assert.equal(back?.ar.learning.at(-1)?.title, 'كورس جديد');
  assert.equal(back?.en.learning.length, defaultPortfolio.en.learning.length);
  const logs = await db.select().from(auditLog);
  assert.deepEqual(logs.map((l) => [l.entity, l.entityId]), [['portfolio', 'ar.learning']]);
  await client.close();
});
