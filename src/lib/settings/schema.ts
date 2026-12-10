import { z } from 'zod';

/*
 * Site settings edited from /admin/settings. The same schema checks the form on the server and
 * the value read back from the database, so a bad row can never reach a page.
 */

/** A link inside the site ("/content") or to https somewhere else. Nothing else (no javascript:). */
export const safeHref = z
  .string()
  .trim()
  .max(300)
  .refine((v) => /^\/(?!\/)[\w\-./#?=&%~]*$/.test(v) || /^https:\/\/[^\s"'<>]+$/.test(v), {
    message: 'Use a path that starts with / or a full https:// link',
  });

const line = (max: number) => z.string().trim().min(1, 'Required').max(max);
const optionalHref = z.preprocess((v) => (typeof v === 'string' && v.trim() === '' ? undefined : v), safeHref.optional());

/** One line of the hero's "Currently" card. */
export const nowItem = z.object({ label: line(40), text: line(140), href: optionalHref });

/** One block of the /now page. */
export const nowEntry = z.object({ label: line(40), title: line(120), body: line(600), href: optionalHref });

export const localeSettings = z.object({
  /** "Now", or a month like "JAN '27" (hero, contact). */
  availableFrom: line(24),
  now: z.array(nowItem).min(1).max(5),
  nowEntries: z.array(nowEntry).min(1).max(12),
});

export const siteSettings = z.object({
  /** Month the /now page was last updated, YYYY-MM. */
  nowUpdated: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Use YYYY-MM'),
  en: localeSettings,
  ar: localeSettings,
});

export type NowItem = z.infer<typeof nowItem>;
export type NowEntry = z.infer<typeof nowEntry>;
export type LocaleSettings = z.infer<typeof localeSettings>;
export type SiteSettings = z.infer<typeof siteSettings>;

export const SETTINGS_KEY = 'site';
export const SETTINGS_TAG = 'settings';
