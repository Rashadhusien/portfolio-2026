import { z } from 'zod';
import type { Post } from '@/content/blog/posts';
import { readingMinutes } from '@/lib/blog';

export const POSTS_TAG = 'posts';
export const MAX_BODY = 100_000;

/** Line endings as \n everywhere (files written on Windows have \r\n; the editor counts positions in \n). */
export const lf = (s: string) => s.replace(/\r\n?/g, '\n');
const text = (max: number) => z.string().transform(lf).pipe(z.string().trim().max(max));
const both = (max: number) => z.object({ en: text(max), ar: text(max) });

/** A post as the dashboard saves it. Drafts may be half written; a published post needs both languages. */
export const postInput = z
  .object({
    slug: z
      .string()
      .trim()
      .min(1, 'Add an address.')
      .max(80)
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Address: small English letters, numbers and dashes.'),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date: YYYY-MM-DD.'),
    tags: z.array(z.string().trim().min(1).max(30)).max(8, 'Eight tags at most.'),
    status: z.enum(['draft', 'published']),
    publishAt: z.iso.datetime({ offset: true }).nullable(),
    title: both(160),
    description: both(400),
    body: both(MAX_BODY),
  })
  .superRefine((p, ctx) => {
    if (p.status !== 'published') return;
    for (const locale of ['en', 'ar'] as const) {
      for (const key of ['title', 'description', 'body'] as const) {
        if (!p[key][locale]) ctx.addIssue({ code: 'custom', path: [key, locale], message: `A published post needs the ${locale === 'en' ? 'English' : 'Arabic'} ${key}.` });
      }
    }
  });

export type PostInput = z.infer<typeof postInput>;
export type BlogPost = PostInput & { id: string; updatedAt?: string };

/** Live: published, and its time (if any) has come. */
export const isLive = (p: Pick<BlogPost, 'status' | 'publishAt'>, now = Date.now()) =>
  p.status === 'published' && (!p.publishAt || Date.parse(p.publishAt) <= now);

/** What the list, the feed and the search need (no body). */
export const toPost = (p: BlogPost, now = Date.now()): Post => ({
  slug: p.slug,
  date: p.date,
  tags: p.tags,
  title: p.title,
  description: p.description,
  minutes: { en: readingMinutes(p.body.en), ar: readingMinutes(p.body.ar) },
  ...(isLive(p, now) ? {} : { draft: true }),
});
