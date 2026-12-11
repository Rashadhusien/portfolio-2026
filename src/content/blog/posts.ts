import type { Locale } from '@/lib/dict';

/**
 * Blog registry. The posts written before the dashboard; each body is src/content/blog/<slug>/<locale>.md
 * (Markdown). Once imported at /admin/blog the database is used instead (src/lib/posts).
 * `draft: true` posts show in development and on Vercel previews, never in production —
 * flip it to false (or remove it) to publish.
 */
export type Post = {
  slug: string;
  date: string; // YYYY-MM-DD
  tags: string[];
  draft?: boolean;
  title: Record<Locale, string>;
  description: Record<Locale, string>;
  /** Reading time per language (set by src/lib/posts). */
  minutes?: Record<Locale, number>;
};

export const posts: Post[] = [
  {
    slug: 'building-this-portfolio-in-two-languages',
    date: '2026-12-02',
    tags: ['Next.js', 'i18n', 'RTL', 'Performance'],
    title: {
      en: 'How I rebuilt my portfolio in English and Arabic',
      ar: 'إزاي بنيت البورتفوليو بتاعي بالعربي والإنجليزي',
    },
    description: {
      en: 'Two root layouts, Arabic letters that refuse to be split, and the loading screen that made the page jump — what I learned rebuilding this site.',
      ar: 'تو root layouts، وحروف عربي رافضة تتقسم، وشاشة تحميل كانت بتخلي الصفحة تتنطط — اللي اتعلمته وأنا ببني الموقع ده.',
    },
  },
  {
    slug: 'building-tedx-ticketing',
    date: '2026-12-02',
    tags: ['Next.js', 'Neon', 'Resend', 'CMS'],
    title: {
      en: 'Building the TEDx ticketing platform: 1,000+ bookings',
      ar: 'بنيت منصة تذاكر TEDx: أكتر من 1,000 حجز',
    },
    description: {
      en: 'A ticket system, a landing page and a CMS the organisers could run alone — how the TEDx New Cairo STEM Youth platform came together.',
      ar: 'نظام تذاكر و landing page و CMS المنظمين يديروه لوحدهم — إزاي اتعملت منصة TEDx New Cairo STEM Youth.',
    },
  },
];

/** Drafts are visible everywhere except production. */
export const showDrafts = process.env.NEXT_PUBLIC_VERCEL_ENV !== 'production';

export function visiblePosts(): Post[] {
  return posts
    .filter((p) => !p.draft || showDrafts)
    .sort((a, b) => b.date.localeCompare(a.date));
}
