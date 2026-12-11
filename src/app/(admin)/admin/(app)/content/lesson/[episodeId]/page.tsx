import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { eq } from 'drizzle-orm';
import { LessonEditor } from '@/components/admin/LessonEditor';
import { getDb } from '@/db';
import { episodes, roadmaps } from '@/db/schema';
import { requireAdmin } from '@/lib/auth/dal';
import { readLesson } from '@/lib/content/repo';
import { PageCrumbs } from '@/components/admin/frame/crumbs';

export const metadata: Metadata = { title: 'Written lesson' };

export default async function LessonPage({ params }: { params: Promise<{ episodeId: string }> }) {
  await requireAdmin();
  const { episodeId } = await params;
  const db = getDb();
  const [ep] = await db
    .select({ id: episodes.id, slug: episodes.slug, titleEn: episodes.titleEn, titleAr: episodes.titleAr, youtubeId: episodes.youtubeId, roadmapId: roadmaps.id, roadmap: roadmaps.slug })
    .from(episodes)
    .innerJoin(roadmaps, eq(roadmaps.id, episodes.roadmapId))
    .where(eq(episodes.id, episodeId))
    .limit(1);
  const lesson = ep && (await readLesson(db, ep.id));
  if (!ep || !lesson) notFound();

  return (
    <>
      <PageCrumbs items={[{ label: ep.roadmap, href: `/admin/content/${ep.roadmapId}` }, { label: ep.titleEn || ep.titleAr || ep.slug }, { label: 'Lesson' }]} />
      <Link href={`/admin/content/${ep.roadmapId}`} className="text-ink-muted inline-flex min-h-11 items-center text-sm font-semibold mouse:hover:text-ink">
        ← Roadmap
      </Link>
      <h1 dir="auto" className="font-display text-start text-3xl font-semibold break-words md:text-4xl">
        {ep.titleAr || ep.titleEn || ep.slug}
      </h1>
      <p className="text-ink-muted mt-2 text-sm">
        The written lesson under the video, in the blog’s style.{' '}
        {ep.youtubeId ? (
          <a className="text-red-ink underline underline-offset-4" href={`/ar/content/${ep.roadmap}/${ep.slug}`} target="_blank" rel="noopener noreferrer">
            Open the page ↗
          </a>
        ) : (
          'It shows on the site once the episode has its YouTube link.'
        )}
      </p>
      <LessonEditor id={ep.id} slug={ep.slug} initial={lesson} />
    </>
  );
}
