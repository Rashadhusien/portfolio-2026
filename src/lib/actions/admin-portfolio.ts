'use server';

import { updateTag } from 'next/cache';
import { getDb } from '@/db';
import { assertAdmin } from '@/lib/auth/dal';
import { readPortfolio, writePortfolio } from '@/lib/portfolio/repo';
import { defaultPortfolio } from '@/lib/portfolio/defaults';
import { localePortfolio, PORTFOLIO_TAG } from '@/lib/portfolio/schema';
import { isRateLimited } from '@/lib/ratelimit';
import type { SaveState } from './admin-settings';

const SECTIONS = ['experience', 'learning', 'services', 'testimonials', 'uses'] as const;

/**
 * Saves one list in one language (the screen the admin is on), keeping everything else as stored.
 * Admin check → Zod → database → refresh the cached pages.
 */
export async function savePortfolioSection(_prev: SaveState, formData: FormData): Promise<SaveState> {
  let admin;
  try {
    admin = await assertAdmin();
  } catch {
    return { status: 'error', message: 'Your session ended. Sign in again.' };
  }
  if (await isRateLimited('adminWrite', admin.userId)) {
    return { status: 'error', message: 'Too many saves. Wait a few minutes.' };
  }

  const locale = formData.get('locale');
  const section = SECTIONS.find((s) => s === formData.get('section'));
  if ((locale !== 'en' && locale !== 'ar') || !section) return { status: 'error', message: 'The form could not be read.' };

  let raw: unknown;
  try {
    raw = JSON.parse(String(formData.get('payload') ?? '').slice(0, 200_000));
  } catch {
    return { status: 'error', message: 'The form could not be read.' };
  }
  const parsed = localePortfolio.shape[section].safeParse(raw);
  if (!parsed.success) {
    return {
      status: 'error',
      message: 'Some fields need fixing.',
      issues: parsed.error.issues.map((i) => ({ path: i.path.join('.'), message: i.message })),
    };
  }

  try {
    const db = getDb();
    const current = (await readPortfolio(db)) ?? defaultPortfolio;
    const next = { ...current, [locale]: { ...current[locale], [section]: parsed.data } };
    await writePortfolio(db, next, admin.userId, `${locale}.${section}`);
  } catch (e) {
    console.error('[admin] portfolio save failed', e);
    return { status: 'error', message: 'Saving failed. Try again.' };
  }
  updateTag(PORTFOLIO_TAG);
  return { status: 'saved', at: Date.now() };
}
