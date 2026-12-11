import 'server-only';
import { unstable_cache } from 'next/cache';
import { getDb, hasDb } from '@/db';
import { readLesson, readTrees, type Lesson, type RoadmapTree } from './repo';
import { CONTENT_TAG } from './schema';

const cached = unstable_cache(async () => readTrees(getDb(), { visibleOnly: true }), ['content-trees'], { tags: [CONTENT_TAG] });

/**
 * Visible roadmaps for the public pages. Cached until a dashboard save (updateTag(CONTENT_TAG)).
 * No database, or it fails: no roadmaps, and the page shows its "coming" state.
 */
export async function getRoadmaps(): Promise<RoadmapTree[]> {
  if (!hasDb()) return [];
  try {
    return await cached();
  } catch (e) {
    console.error('[content] read failed', e);
    return [];
  }
}

export async function getRoadmap(slug: string) {
  return (await getRoadmaps()).find((r) => r.slug === slug) ?? null;
}

const cachedLesson = unstable_cache(async (episodeId: string) => readLesson(getDb(), episodeId), ['content-lesson'], { tags: [CONTENT_TAG] });

/** The written lesson under an episode's video (empty when none, or no database). */
export async function getLesson(episodeId: string): Promise<Lesson> {
  if (!hasDb()) return { en: '', ar: '' };
  try {
    return (await cachedLesson(episodeId)) ?? { en: '', ar: '' };
  } catch (e) {
    console.error('[content] lesson read failed', e);
    return { en: '', ar: '' };
  }
}
