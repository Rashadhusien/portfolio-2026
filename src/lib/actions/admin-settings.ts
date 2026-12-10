'use server';

import { updateTag } from 'next/cache';
import { getDb } from '@/db';
import { assertAdmin } from '@/lib/auth/dal';
import { isRateLimited } from '@/lib/ratelimit';
import { writeSettings } from '@/lib/settings/repo';
import { SETTINGS_TAG, siteSettings } from '@/lib/settings/schema';

export type SaveState =
  | { status: 'idle' }
  | { status: 'saved'; at: number }
  | { status: 'error'; message: string; issues?: { path: string; message: string }[] };

/** Saves the site settings: admin check → Zod → database → refresh the cached pages. */
export async function saveSettings(_prev: SaveState, formData: FormData): Promise<SaveState> {
  let admin;
  try {
    admin = await assertAdmin();
  } catch {
    return { status: 'error', message: 'Your session ended. Sign in again.' };
  }
  if (await isRateLimited('adminWrite', admin.userId)) {
    return { status: 'error', message: 'Too many saves. Wait a few minutes.' };
  }

  let raw: unknown;
  try {
    raw = JSON.parse(String(formData.get('payload') ?? '').slice(0, 100_000));
  } catch {
    return { status: 'error', message: 'The form could not be read.' };
  }
  const parsed = siteSettings.safeParse(raw);
  if (!parsed.success) {
    return {
      status: 'error',
      message: 'Some fields need fixing.',
      issues: parsed.error.issues.map((i) => ({ path: i.path.join('.'), message: i.message })),
    };
  }

  try {
    await writeSettings(getDb(), parsed.data, admin.userId);
  } catch (e) {
    console.error('[admin] settings save failed', e);
    return { status: 'error', message: 'Saving failed. Try again.' };
  }
  updateTag(SETTINGS_TAG);
  return { status: 'saved', at: Date.now() };
}
