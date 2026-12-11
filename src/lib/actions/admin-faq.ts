'use server';

import { updateTag } from 'next/cache';
import { getDb } from '@/db';
import { assertAdmin } from '@/lib/auth/dal';
import { defaultFaq } from '@/lib/faq-settings/defaults';
import { readFaq, writeFaq } from '@/lib/faq-settings/repo';
import { FAQ_TAG, faqLocale } from '@/lib/faq-settings/schema';
import { isRateLimited } from '@/lib/ratelimit';
import type { SaveState } from './admin-settings';

/** Saves the chat questions of one language. */
export async function saveFaqAction(_prev: SaveState, formData: FormData): Promise<SaveState> {
  const admin = await assertAdmin().catch(() => null);
  if (!admin) return { status: 'error', message: 'Your session ended. Sign in again.' };
  if (await isRateLimited('adminWrite', admin.userId)) return { status: 'error', message: 'Too many saves. Wait a few minutes.' };

  const locale = formData.get('locale');
  if (locale !== 'en' && locale !== 'ar') return { status: 'error', message: 'The form could not be read.' };
  let raw: unknown;
  try {
    raw = JSON.parse(String(formData.get('payload') ?? '').slice(0, 200_000));
  } catch {
    return { status: 'error', message: 'The form could not be read.' };
  }
  const parsed = faqLocale.safeParse(raw);
  if (!parsed.success) {
    return {
      status: 'error',
      message: 'Some fields need fixing.',
      issues: parsed.error.issues.map((i) => ({ path: i.path.join('.'), message: i.message })),
    };
  }
  try {
    const db = getDb();
    const current = (await readFaq(db)) ?? defaultFaq;
    await writeFaq(db, { ...current, [locale]: parsed.data }, admin.userId, locale);
  } catch (e) {
    console.error('[admin] faq save failed', e);
    return { status: 'error', message: 'Saving failed. Try again.' };
  }
  updateTag(FAQ_TAG);
  return { status: 'saved', at: Date.now() };
}
