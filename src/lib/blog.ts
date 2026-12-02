import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Locale } from '@/lib/dict';

/** Reading time from the post body (~200 words per minute), computed at build time. */
export function readingMinutes(slug: string, locale: Locale): number {
  try {
    const file = join(/* turbopackIgnore: true */ process.cwd(), 'src', 'content', 'blog', slug, `${locale}.mdx`);
    const body = readFileSync(file, 'utf8')
      .replace(/```[\s\S]*?```/g, ' ')
      .replace(/[#>*_`\-[\]()]/g, ' ');
    const words = body.split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.round(words / 200));
  } catch {
    return 1;
  }
}

export function formatDate(date: string, locale: Locale): string {
  return new Intl.DateTimeFormat(locale === 'ar' ? 'ar-EG' : 'en-US', {
    numberingSystem: 'latn',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date(`${date}T12:00:00Z`));
}
