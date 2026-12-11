import 'server-only';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { posts } from '@/content/blog/posts';
import { lf, type BlogPost } from './schema';

function body(slug: string, locale: 'en' | 'ar'): string {
  try {
    return lf(
      readFileSync(join(/* turbopackIgnore: true */ process.cwd(), 'src', 'content', 'blog', slug, `${locale}.md`), 'utf8'),
    );
  } catch {
    return '';
  }
}

/** The posts in src/content/blog, used until they are imported into the database (and with no database). */
export function filePosts(): BlogPost[] {
  return posts.map((p) => ({
    id: `file:${p.slug}`,
    slug: p.slug,
    date: p.date,
    tags: p.tags,
    status: p.draft ? 'draft' : 'published',
    publishAt: null,
    title: p.title,
    description: p.description,
    body: { en: body(p.slug, 'en'), ar: body(p.slug, 'ar') },
  }));
}
