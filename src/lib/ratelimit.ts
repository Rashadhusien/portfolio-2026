import 'server-only';
import { headers } from 'next/headers';
import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';

/**
 * Rate limits shared by every server instance (Upstash Redis). Without Redis (local dev with no
 * env) it falls back to a per-instance memory count, so limits still apply.
 */
type Rule = { limit: number; window: `${number} m` | `${number} h` };

export const RULES = {
  contact: { limit: 5, window: '10 m' },
  guestbook: { limit: 3, window: '10 m' },
  login: { limit: 10, window: '10 m' },
  adminWrite: { limit: 60, window: '10 m' },
  // The editor's preview, about one call per pause in typing.
  adminPreview: { limit: 300, window: '10 m' },
  // The dashboard search (Ctrl+K), one call per pause in typing.
  adminSearch: { limit: 300, window: '10 m' },
} satisfies Record<string, Rule>;

export type RuleName = keyof typeof RULES;

const limiters = new Map<RuleName, Ratelimit>();
const memory = new Map<string, number[]>();

function upstash(name: RuleName): Ratelimit | null {
  const url = process.env.KV_REST_API_URL;
  const token = process.env.KV_REST_API_TOKEN;
  if (!url || !token) return null;
  let rl = limiters.get(name);
  if (!rl) {
    const { limit, window } = RULES[name];
    rl = new Ratelimit({ redis: new Redis({ url, token }), limiter: Ratelimit.slidingWindow(limit, window), prefix: `rl:${name}` });
    limiters.set(name, rl);
  }
  return rl;
}

function memoryLimited(name: RuleName, key: string): boolean {
  const { limit, window } = RULES[name];
  const ms = parseInt(window) * (window.endsWith('h') ? 3_600_000 : 60_000);
  const now = Date.now();
  const id = `${name}:${key}`;
  const hits = (memory.get(id) ?? []).filter((t) => now - t < ms);
  hits.push(now);
  memory.set(id, hits);
  return hits.length > limit;
}

/** The visitor's IP as Vercel reports it. */
export async function clientIp(): Promise<string> {
  const h = await headers();
  return (h.get('x-forwarded-for') ?? '').split(',')[0].trim() || h.get('x-real-ip') || 'unknown';
}

/** True when this key went over the rule's limit. Redis errors never block a visitor. */
export async function isRateLimited(name: RuleName, key: string): Promise<boolean> {
  const rl = upstash(name);
  if (!rl) return memoryLimited(name, key);
  try {
    const { success } = await rl.limit(key);
    return !success;
  } catch (e) {
    console.error('[ratelimit]', e);
    return memoryLimited(name, key);
  }
}
