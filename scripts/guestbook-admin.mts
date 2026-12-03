/**
 * Guestbook admin from the terminal (reads KV_REST_API_* from .env.local):
 *   npm run guestbook -- list              all cells
 *   npm run guestbook -- remove <x,y>      remove one cell (e.g. a rude name)
 *   npm run guestbook -- reset-limits      let everyone leave a cell again today
 */
import { readFileSync } from 'node:fs';
import { Redis } from '@upstash/redis';

for (const line of readFileSync('.env.local', 'utf8').split(/\r?\n/)) {
  const m = line.match(/^([A-Z_]+)="?(.*?)"?$/);
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2];
}
const db = new Redis({ url: process.env.KV_REST_API_URL!, token: process.env.KV_REST_API_TOKEN! });
const [cmd, arg] = process.argv.slice(2);

if (cmd === 'list') {
  const all = (await db.hgetall<Record<string, { n: string; t: number }>>('guestbook:cells')) ?? {};
  for (const [k, v] of Object.entries(all)) console.log(k.padEnd(6), new Date(v.t).toISOString().slice(0, 16), v.n);
  console.log(`${Object.keys(all).length} cells`);
} else if (cmd === 'remove' && arg) {
  console.log((await db.hdel('guestbook:cells', arg)) ? `removed ${arg}` : `no cell at ${arg}`);
} else if (cmd === 'reset-limits') {
  let cursor = '0';
  let n = 0;
  do {
    const [next, keys] = await db.scan(cursor, { match: 'guestbook:visitor:*', count: 200 });
    if (keys.length) n += await db.del(...keys);
    cursor = String(next);
  } while (cursor !== '0');
  console.log(`cleared ${n} limits`);
} else {
  console.log('usage: npm run guestbook -- list | remove <x,y> | reset-limits');
}
