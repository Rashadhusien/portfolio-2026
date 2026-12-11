'use server';

import { updateTag } from 'next/cache';
import { cleanName, nameProblem, type GuestCell, type NameProblem } from '@/lib/guestbook';
import { clientIp, isRateLimited } from '@/lib/ratelimit';
import { GUESTBOOK_TAG, placeCell } from '@/lib/guestbook-store';

export type GuestbookState =
  | { status: 'idle' }
  | { status: 'ok'; cell: GuestCell }
  | { status: 'error'; code: NameProblem | 'once' | 'full' | 'failed' | 'tooFast'; name?: string };

export async function leaveCell(_prev: GuestbookState, formData: FormData): Promise<GuestbookState> {
  // Spam guards: a hidden field people never fill, and a minimum time on the page.
  if (String(formData.get('website') ?? '')) return { status: 'error', code: 'failed' };
  const startedAt = Number(formData.get('startedAt') ?? 0);
  const name = cleanName(String(formData.get('name') ?? '').slice(0, 200));
  if (!startedAt || Date.now() - startedAt < 2500) return { status: 'error', code: 'tooFast', name };

  const problem = nameProblem(name);
  if (problem) return { status: 'error', code: problem, name };

  const ip = await clientIp();
  if (await isRateLimited('guestbook', ip)) return { status: 'error', code: 'tooFast', name };
  try {
    const result = await placeCell(name, ip);
    if (!result.ok) return { status: 'error', code: result.code, name };
    updateTag(GUESTBOOK_TAG); // the next visit waits for fresh cells instead of showing old ones
    return { status: 'ok', cell: result.cell };
  } catch (e) {
    console.error('[guestbook] write failed', e);
    return { status: 'error', code: 'failed', name };
  }
}
