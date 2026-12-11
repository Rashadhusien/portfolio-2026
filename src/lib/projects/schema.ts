import { z } from 'zod';
import type { Work } from '@/lib/data.common';
import { safeHref } from '@/lib/settings/schema';

/*
 * Projects edited from /admin/projects. One record per project: the shared parts (address, links,
 * screenshots, tags) once, and the words in English and Arabic. The order is the order on the site;
 * the first one is the featured project on the home page.
 */

export const PROJECTS_KEY = 'projects';
export const PROJECTS_TAG = 'projects';

const line = (max: number) => z.string().trim().min(1, 'Required').max(max);
const blank = (v: unknown) => (typeof v === 'string' && v.trim() === '' ? undefined : v);
const optionalText = (max: number) => z.preprocess(blank, z.string().trim().max(max).optional());
const optionalHref = z.preprocess(blank, safeHref.optional());

/** A picture on the site (/images/…) or uploaded to Vercel Blob. */
export const imageSrc = z
  .string()
  .trim()
  .max(400)
  .refine((v) => /^\/images\/[\w\-./]+\.(webp|avif|png|jpe?g)$/i.test(v) || /^https:\/\/[a-z0-9]+\.public\.blob\.vercel-storage\.com\/[\w\-./%]+$/i.test(v), {
    message: 'Use an uploaded picture or a /images/… path',
  });

export const projectText = z.object({
  name: line(80),
  category: line(120),
  summary: line(1200),
  role: line(200),
  challenge: optionalText(1500),
  solution: optionalText(1500),
  highlights: z.array(line(200)).max(10),
  learned: z.array(line(300)).max(10),
  results: z.array(z.object({ value: line(20), label: line(80) })).max(6),
});

export const project = z
  .object({
    slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Lowercase letters, numbers and dashes').max(60),
    hidden: z.preprocess((v) => (v ? true : undefined), z.boolean().optional()),
    year: line(10),
    url: safeHref,
    repo: optionalHref,
    /** A video in /public without its extension (e.g. /videos/work4). Optional. */
    video: z.preprocess(blank, z.string().regex(/^\/videos\/[\w\-/]+$/, 'Use a /videos/… path without the extension').optional()),
    tags: z.array(line(30)).max(10),
    gallery: z.array(z.object({ src: imageSrc, kind: z.enum(['desktop', 'mobile']) })).max(12),
    lighthouse: z
      .object({
        accessibility: z.number().int().min(0).max(100),
        bestPractices: z.number().int().min(0).max(100),
        seo: z.number().int().min(0).max(100),
        measured: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Use YYYY-MM'),
      })
      .optional(),
    en: projectText,
    ar: projectText,
  })
  .refine((p) => p.video || p.gallery.some((g) => g.kind === 'desktop'), {
    message: 'Add a desktop screenshot (or a video) for the project card',
    path: ['gallery'],
  });

export const projects = z
  .object({ items: z.array(project).min(1).max(30) })
  .superRefine((v, ctx) => {
    const seen = new Set<string>();
    v.items.forEach((p, i) => {
      if (seen.has(p.slug)) ctx.addIssue({ code: 'custom', message: `The address "${p.slug}" is used twice`, path: ['items', i, 'slug'] });
      seen.add(p.slug);
    });
    if (v.items.every((p) => p.hidden)) ctx.addIssue({ code: 'custom', message: 'Keep at least one project visible', path: ['items'] });
  });

export type Project = z.infer<typeof project>;
export type Projects = z.infer<typeof projects>;
export type ProjectText = z.infer<typeof projectText>;

const opt = <T,>(v: T[]) => (v.length ? v : undefined);

/** The visible projects as the site's Work list for one language. */
export function toWorks(p: Projects, locale: 'en' | 'ar'): Work[] {
  return p.items
    .filter((x) => !x.hidden)
    .map((x) => {
      const t = locale === 'ar' ? x.ar : x.en;
      return {
        slug: x.slug,
        year: x.year,
        url: x.url,
        repo: x.repo,
        tags: x.tags,
        lighthouse: x.lighthouse,
        video: x.video ?? '',
        gallery: opt(x.gallery),
        name: t.name,
        category: t.category,
        summary: t.summary,
        role: t.role,
        challenge: t.challenge,
        solution: t.solution,
        highlights: opt(t.highlights),
        learned: opt(t.learned),
        results: opt(t.results),
      };
    });
}
