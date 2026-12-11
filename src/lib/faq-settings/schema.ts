import { z } from 'zod';
import { safeHref } from '@/lib/settings/schema';

/*
 * The chat's questions, edited from /admin/chat. Built-in questions (src/lib/faq.ts, faq.ar.ts) keep
 * their automatic answer, built from the site data, unless you write one. You can also hide them,
 * or add your own questions.
 */

export const FAQ_KEY = 'faq';
export const FAQ_TAG = 'faq';

const line = (max: number) => z.string().trim().min(1, 'Required').max(max);

export const faqLink = z.object({ label: line(40), url: safeHref });

export const faqItem = z
  .object({
    id: z.string().regex(/^[a-z0-9-]{2,40}$/, 'Lowercase letters, numbers and dashes'),
    builtIn: z.boolean(),
    hidden: z.preprocess((v) => (v ? true : undefined), z.boolean().optional()),
    q: line(120),
    keys: z.array(line(40)).min(1, 'Add at least one keyword').max(30),
    /** Empty: the built-in answer. {name}, {email}, {city} and {available} are filled in. */
    text: z.string().trim().max(1000),
    links: z.array(faqLink).max(4),
  })
  .refine((e) => e.builtIn || e.text, { message: 'Write the answer', path: ['text'] });

export const faqLocale = z
  .object({
    entries: z.array(faqItem).max(60),
    /** Shown first, in this order. */
    start: z.array(z.string()).max(8),
  })
  .superRefine((v, ctx) => {
    const ids = new Set<string>();
    v.entries.forEach((e, i) => {
      if (ids.has(e.id)) ctx.addIssue({ code: 'custom', message: `"${e.id}" is used twice`, path: ['entries', i, 'id'] });
      ids.add(e.id);
    });
    v.start.forEach((id, i) => {
      const e = v.entries.find((x) => x.id === id);
      if (!e || e.hidden) ctx.addIssue({ code: 'custom', message: 'A first question must exist and be shown', path: ['start', i] });
    });
  });

export const faqSettings = z.object({ en: faqLocale, ar: faqLocale });

export type FaqItem = z.infer<typeof faqItem>;
export type FaqLocale = z.infer<typeof faqLocale>;
export type FaqSettings = z.infer<typeof faqSettings>;
