import 'server-only';
import { unstable_cache } from 'next/cache';
import { getDb, hasDb } from '@/db';
import { showDrafts, type Post } from '@/content/blog/posts';
import type { Locale } from '@/lib/dict';
import { filePosts } from './files';
import { listPosts } from './repo';
import { isLive, POSTS_TAG, toPost, type BlogPost } from './schema';

// An hour at most, so a post set for later appears on time even without a save.
const cached = unstable_cache(async () => listPosts(getDb()), ['blog-posts'], { tags: [POSTS_TAG], revalidate: 3600 });

/**
 * All posts with their text: the database once posts are there, else the files in src/content/blog
 * (before the import, and with no database).
 */
export async function getAllPosts(): Promise<BlogPost[]> {
  if (!hasDb()) return filePosts();
  try {
    const rows = await cached();
    return rows.length ? rows : filePosts();
  } catch (e) {
    console.error('[blog] read failed', e);
    return filePosts();
  }
}

/** Posts the visitor can see, newest first: live ones, plus drafts and planned ones outside production. */
export async function visiblePosts(): Promise<Post[]> {
  const now = Date.now();
  return (await getAllPosts())
    .filter((p) => isLive(p, now) || showDrafts)
    .map((p) => toPost(p, now))
    .sort((a, b) => b.date.localeCompare(a.date));
}

export async function getPost(slug: string): Promise<(Post & { body: BlogPost['body'] }) | null> {
  const now = Date.now();
  const p = (await getAllPosts()).find((x) => x.slug === slug);
  if (!p || (!isLive(p, now) && !showDrafts)) return null;
  return { ...toPost(p, now), body: p.body };
}

/** For the search box on every page: sent only when it differs from the posts bundled in the code. */
export async function livePostsForClient(locale: Locale): Promise<{ slug: string; title: string }[] | undefined> {
  const now = Date.now();
  const list = (all: BlogPost[]) =>
    all
      .filter((p) => isLive(p, now) || showDrafts)
      .sort((a, b) => b.date.localeCompare(a.date))
      .map((p) => ({ slug: p.slug, title: p.title[locale] }));
  const live = list(await getAllPosts());
  return JSON.stringify(live) === JSON.stringify(list(filePosts())) ? undefined : live;
}
