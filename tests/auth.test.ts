import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { adminGithubIds, isAdminAccount } from '../src/lib/auth/admins';

test('allowlist: default is the owner, env overrides it, junk is ignored', () => {
  assert.deepEqual(adminGithubIds(undefined), ['116719716']);
  assert.deepEqual(adminGithubIds(''), ['116719716']);
  assert.deepEqual(adminGithubIds(' 1, 22 ,abc'), ['1', '22']);
  assert.deepEqual(adminGithubIds('abc'), ['116719716']);
});

test('only a listed GitHub account is an admin', () => {
  const ids = ['116719716'];
  assert.ok(isAdminAccount('github', '116719716', ids));
  assert.ok(!isAdminAccount('github', '1', ids));
  assert.ok(!isAdminAccount('google', '116719716', ids));
  assert.ok(!isAdminAccount('github', '116719716 ', ids));
});

test('every admin server action checks the session first', () => {
  const dir = 'src/lib/actions';
  const open = new Set(['signInWithGithub', 'signOut']); // these run before / at the end of a session
  for (const file of readdirSync(dir).filter((f) => f.startsWith('admin-'))) {
    const src = readFileSync(`${dir}/${file}`, 'utf8');
    for (const m of src.matchAll(/export async function (\w+)\([^)]*\)[^{]*\{([\s\S]*?)\n\}/g)) {
      const [, name, body] = m;
      if (open.has(name)) continue;
      const first = body.indexOf('assertAdmin()');
      assert.ok(first >= 0, `${file}: ${name}() must call assertAdmin()`);
      for (const write of ['getDb(', 'writeSettings(', 'updateTag(']) {
        const at = body.indexOf(write);
        assert.ok(at === -1 || at > first, `${file}: ${name}() uses ${write} before assertAdmin()`);
      }
    }
  }
});

test('admin pages call requireAdmin()', () => {
  const pages = ['src/app/(admin)/admin/(app)/page.tsx', 'src/app/(admin)/admin/(app)/settings/page.tsx', 'src/app/(admin)/admin/(app)/content/page.tsx', 'src/app/(admin)/admin/(app)/content/[id]/page.tsx', 'src/app/(admin)/admin/(app)/content/[id]/[episodeId]/page.tsx', 'src/app/(admin)/admin/(app)/portfolio/page.tsx', 'src/app/(admin)/admin/(app)/projects/page.tsx', 'src/app/(admin)/admin/(app)/projects/[slug]/page.tsx', 'src/app/(admin)/admin/(app)/chat/page.tsx', 'src/app/(admin)/admin/(app)/inbox/page.tsx', 'src/app/(admin)/admin/(app)/inbox/[id]/page.tsx', 'src/app/(admin)/admin/(app)/guestbook/page.tsx', 'src/app/(admin)/admin/(app)/blog/page.tsx', 'src/app/(admin)/admin/(app)/blog/[id]/page.tsx', 'src/app/(admin)/admin/(app)/content/lesson/[episodeId]/page.tsx', 'src/app/(admin)/admin/(app)/security/page.tsx', 'src/app/(admin)/admin/(app)/stats/page.tsx', 'src/app/(admin)/admin/(app)/activity/page.tsx', 'src/app/(admin)/admin/(app)/trash/page.tsx', 'src/app/(admin)/admin/(app)/[...missing]/page.tsx'];
  for (const p of pages) assert.match(readFileSync(p, 'utf8'), /await requireAdmin\(\)/, p);
});
