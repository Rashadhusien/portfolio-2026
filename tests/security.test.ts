import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PGlite } from '@electric-sql/pglite';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';
import { auditLog, messages, user } from '../src/db/schema';
import { markSecondFactor, PASSKEY_SIGN_IN, type SignInContext } from '../src/lib/auth/second-factor-rules';
import { ACTIVITY_PAGE, activity, messagesPerWeek, postCounts } from '../src/lib/stats/repo';

function ctx(opts: { path?: string; cookie?: string | null; owner?: string; expired?: boolean }) {
  const deleted: string[] = [];
  const c: SignInContext = {
    path: opts.path,
    getSignedCookie: async () => opts.cookie ?? null,
    context: {
      secret: 's',
      authCookies: { sessionToken: { name: 'token' } },
      internalAdapter: {
        findSession: async (t) =>
          t === 'github-token' && opts.owner ? { user: { id: opts.owner }, session: { expiresAt: new Date(Date.now() + (opts.expired ? -1 : 1) * 60_000) } } : null,
        deleteSession: async (t) => deleted.push(t),
      },
    },
  };
  return { c, deleted };
}

test('passkey step: only on top of a live GitHub session of the same user', async () => {
  const s = { userId: 'u1', token: 'new' };
  assert.equal(await markSecondFactor(s, null), undefined, 'GitHub sign-in: untouched');
  assert.equal(await markSecondFactor(s, ctx({ path: '/callback/github' }).c), undefined);
  assert.equal(await markSecondFactor(s, ctx({ path: PASSKEY_SIGN_IN }).c), false, 'passkey alone is refused');
  assert.equal(await markSecondFactor(s, ctx({ path: PASSKEY_SIGN_IN, cookie: 'github-token', owner: 'u2' }).c), false, 'someone else’s session');
  assert.equal(await markSecondFactor(s, ctx({ path: PASSKEY_SIGN_IN, cookie: 'github-token', owner: 'u1', expired: true }).c), false, 'expired');
  const ok = ctx({ path: PASSKEY_SIGN_IN, cookie: 'github-token', owner: 'u1' });
  assert.deepEqual(await markSecondFactor(s, ok.c), { data: { ...s, secondFactor: true } });
  assert.deepEqual(ok.deleted, ['github-token'], 'the GitHub session is replaced');
});

test('numbers: messages per week (empty weeks too), posts by state, activity pages', async () => {
  const pg = new PGlite();
  const db = drizzle({ client: pg, casing: 'snake_case' });
  await migrate(db, { migrationsFolder: 'drizzle' });
  const now = new Date('2026-12-10T12:00:00Z'); // a Thursday
  const msg = (id: string, at: string) => ({ id, name: 'n', email: 'a@b.co', body: 'hi', createdAt: new Date(at) });
  await db.insert(messages).values([msg('a', '2026-12-08T10:00:00Z'), msg('b', '2026-12-09T10:00:00Z'), msg('c', '2026-11-25T10:00:00Z')]);
  const weeks = await messagesPerWeek(db, 4, now);
  assert.deepEqual(weeks, [
    { week: '2026-11-16', count: 0 },
    { week: '2026-11-23', count: 1 },
    { week: '2026-11-30', count: 0 },
    { week: '2026-12-07', count: 2 },
  ]);
  assert.deepEqual(await postCounts(db, now), { live: 0, planned: 0, drafts: 0 });

  await db.insert(user).values({ id: 'u1', name: 'Rashad', email: 'r@x.co', emailVerified: true });
  await db.insert(auditLog).values(Array.from({ length: ACTIVITY_PAGE + 5 }, (_, i) => ({ userId: 'u1', action: 'update', entity: 'thing', entityId: String(i) })));
  const first = await activity(db);
  assert.equal(first.length, ACTIVITY_PAGE + 1, 'one extra row says there is more');
  assert.equal(first[0].who, 'Rashad');
  const older = await activity(db, first[ACTIVITY_PAGE - 1].id);
  assert.equal(older.length, 5);
  await pg.close();
});
