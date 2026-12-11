import { createHash } from 'node:crypto';
import { unstable_cache } from 'next/cache';
import { Redis } from '@upstash/redis';
import { COLS, ROWS, type GuestCell } from './guestbook';

/**
 * Guestbook storage in Upstash Redis (Vercel Marketplace, free plan).
 * One hash, `guestbook:cells`: field "x,y" → {"n": name, "t": time}.
 * To remove a cell by hand: HDEL guestbook:cells "x,y" in the Upstash console.
 */
const CELLS = 'guestbook:cells';
export const GUESTBOOK_TAG = 'guestbook';

function redis(): Redis | null {
  const url = process.env.KV_REST_API_URL;
  const token = process.env.KV_REST_API_TOKEN;
  return url && token ? new Redis({ url, token }) : null;
}

type Stored = { n: string; t: number };

/** All cells straight from Redis (no cache), newest first. The dashboard reads this. */
export async function readCells(): Promise<GuestCell[]> {
  const db = redis();
  if (!db) return [];
  const all = (await db.hgetall<Record<string, Stored>>(CELLS)) ?? {};
  return Object.entries(all)
    .map(([key, v]) => {
      const [x, y] = key.split(',').map(Number);
      return { x, y, name: v.n, at: v.t };
    })
    .filter((c) => c.x >= 0 && c.x < COLS && c.y >= 0 && c.y < ROWS && c.name)
    .sort((a, b) => b.at - a.at);
}

/** All cells, newest first. Cached; a new cell refreshes it through GUESTBOOK_TAG. */
export const getCells = unstable_cache(
  async () => {
    try {
      return await readCells();
    } catch (e) {
      console.error('[guestbook] read failed', e);
      return [];
    }
  },
  ['guestbook-cells'],
  { tags: [GUESTBOOK_TAG], revalidate: 300 },
);

export type PlaceResult = { ok: true; cell: GuestCell } | { ok: false; code: 'once' | 'full' | 'failed' };

/**
 * Puts a name on a free cell next to someone else's (so the cells live together), or anywhere
 * when the board is empty. One cell per visitor (IP, hashed) per day.
 */
export async function placeCell(name: string, ip: string): Promise<PlaceResult> {
  const db = redis();
  if (!db) return { ok: false, code: 'failed' };

  const salt = process.env.KV_REST_API_TOKEN ?? '';
  const visitor = createHash('sha256').update(`${salt}:${ip}`).digest('hex').slice(0, 32);
  const limitKey = `guestbook:visitor:${visitor}`;
  const fresh = await db.set(limitKey, 1, { nx: true, ex: 60 * 60 * 24 });
  if (fresh !== 'OK') return { ok: false, code: 'once' };

  const taken = new Set(Object.keys((await db.hgetall<Record<string, Stored>>(CELLS)) ?? {}));
  if (taken.size >= COLS * ROWS) {
    await db.del(limitKey);
    return { ok: false, code: 'full' };
  }

  const at = Date.now();
  for (let attempt = 0; attempt < 8; attempt++) {
    const spot = pickSpot(taken);
    if (!spot) break;
    const key = `${spot.x},${spot.y}`;
    const stored = await db.hsetnx(CELLS, key, { n: name, t: at } satisfies Stored);
    if (stored) return { ok: true, cell: { ...spot, name, at } };
    taken.add(key); // someone took it a moment ago
  }
  await db.del(limitKey);
  return { ok: false, code: 'failed' };
}

function pickSpot(taken: Set<string>): { x: number; y: number } | null {
  const free = (x: number, y: number) => x >= 0 && x < COLS && y >= 0 && y < ROWS && !taken.has(`${x},${y}`);
  const keys = [...taken];
  // Near a random neighbour first: within 1–3 cells, so small colonies form.
  for (let i = 0; i < 40 && keys.length; i++) {
    const [nx, ny] = keys[(Math.random() * keys.length) | 0].split(',').map(Number);
    const x = nx + ((Math.random() * 7) | 0) - 3;
    const y = ny + ((Math.random() * 7) | 0) - 3;
    if (free(x, y)) return { x, y };
  }
  // Otherwise anywhere, starting from the middle third for the very first ones.
  for (let i = 0; i < 200; i++) {
    const x = keys.length ? (Math.random() * COLS) | 0 : ((COLS / 3 + Math.random() * (COLS / 3)) | 0);
    const y = keys.length ? (Math.random() * ROWS) | 0 : ((ROWS / 3 + Math.random() * (ROWS / 3)) | 0);
    if (free(x, y)) return { x, y };
  }
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) if (free(x, y)) return { x, y };
  return null;
}

/** Removes one cell (dashboard). True when it was there. */
export async function removeCell(x: number, y: number): Promise<boolean> {
  const db = redis();
  if (!db) return false;
  return (await db.hdel(CELLS, `${x},${y}`)) > 0;
}

export const hasGuestbookStore = () => redis() !== null;
