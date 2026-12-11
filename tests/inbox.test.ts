import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PGlite } from '@electric-sql/pglite';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';
import { auditLog } from '../src/db/schema';
import { addMessage, countByStatus, deleteMessage, getMessage, listMessages, markEmailed, setStatus } from '../src/lib/inbox/repo';

test('inbox: save, list newest first, change status, delete; changes are logged', async () => {
  const client = new PGlite();
  const db = drizzle({ client, casing: 'snake_case' });
  await migrate(db, { migrationsFolder: './drizzle' });

  const a = await addMessage(db, { name: 'Mona', email: 'mona@example.com', body: 'Hi', locale: 'en', emailed: false });
  await new Promise((r) => setTimeout(r, 5));
  const b = await addMessage(db, { name: 'سارة', email: 'sara@example.com', kind: 'Website', body: 'أهلا', locale: 'ar', emailed: false });
  await markEmailed(db, b);

  assert.deepEqual((await listMessages(db, 'new')).map((m) => m.id), [b, a]);
  assert.equal((await getMessage(db, b))?.emailed, true);
  assert.deepEqual(await countByStatus(db), { new: 2, replied: 0, archived: 0 });

  assert.ok(await setStatus(db, a, 'replied', null));
  assert.ok(await setStatus(db, b, 'archived', null));
  assert.equal(await setStatus(db, 'nope', 'archived', null), false);
  assert.deepEqual(await countByStatus(db), { new: 0, replied: 1, archived: 1 });

  assert.ok(await deleteMessage(db, a, null));
  assert.equal(await getMessage(db, a), null);
  const logs = await db.select().from(auditLog);
  assert.deepEqual(logs.map((l) => [l.action, l.entity]), [['replied', 'message'], ['archived', 'message'], ['delete', 'message']]);
  await client.close();
});
