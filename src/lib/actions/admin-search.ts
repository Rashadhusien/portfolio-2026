'use server';

import { z } from 'zod';
import { getDb } from '@/db';
import { assertAdmin } from '@/lib/auth/dal';
import { isRateLimited } from '@/lib/ratelimit';
import { adminSearch, type SearchResults } from '@/lib/search/repo';

const query = z.string().trim().min(2).max(80);

/** The Ctrl+K search. Null when the query is too short, the admin isn't signed in, or the search failed. */
export async function searchAction(q: string): Promise<SearchResults | null> {
  const admin = await assertAdmin().catch(() => null);
  if (!admin) return null;
  const parsed = query.safeParse(q);
  if (!parsed.success) return null;
  if (await isRateLimited('adminSearch', admin.userId)) return null;
  try {
    return await adminSearch(getDb(), parsed.data);
  } catch (e) {
    console.error('admin search failed', e instanceof Error ? e.message : e);
    return null;
  }
}
