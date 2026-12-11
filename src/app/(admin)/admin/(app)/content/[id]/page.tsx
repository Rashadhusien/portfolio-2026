import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { RoadmapEditor } from '@/components/admin/RoadmapEditor';
import { getDb } from '@/db';
import { deleteRoadmapAction } from '@/lib/actions/admin-content';
import { requireAdmin } from '@/lib/auth/dal';
import { readTrees, writtenLessons } from '@/lib/content/repo';
import type { RoadmapInput } from '@/lib/content/schema';
import { PageCrumbs } from '@/components/admin/frame/crumbs';

export const metadata: Metadata = { title: 'Edit roadmap' };

export default async function EditRoadmap({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const { error } = await searchParams;
  const [tree] = await readTrees(getDb(), { ids: [id] });
  if (!tree) notFound();

  const initial: RoadmapInput = {
    id: tree.id, slug: tree.slug, kind: tree.kind as RoadmapInput['kind'], color: tree.color as RoadmapInput['color'],
    titleEn: tree.titleEn, titleAr: tree.titleAr, summaryEn: tree.summaryEn, summaryAr: tree.summaryAr,
    playlistUrl: tree.playlistUrl, visible: tree.visible, position: tree.position, sourceKey: tree.sourceKey,
    nodes: tree.nodes.map((n) => ({
      id: n.id, slug: n.slug, titleEn: n.titleEn, titleAr: n.titleAr, summaryEn: n.summaryEn, summaryAr: n.summaryAr, sourceKey: n.sourceKey,
      episodes: n.episodes.map((e) => ({
        id: e.id, slug: e.slug, part: e.part, format: e.format as 'long' | 'short', stage: e.stage as 'planned' | 'in_progress' | 'published',
        titleEn: e.titleEn, titleAr: e.titleAr, summaryEn: e.summaryEn, summaryAr: e.summaryAr,
        youtubeId: e.youtubeId, publishedAt: e.publishedAt, durationSec: e.durationSec, sourceKey: e.sourceKey,
      })),
    })),
  };

  return (
    <>
      <PageCrumbs items={[{ label: tree.titleEn || tree.titleAr || tree.slug }]} />
      <Link href="/admin/content" className="text-ink-muted inline-flex min-h-11 items-center text-sm font-semibold">
        ← All roadmaps
      </Link>
      <h1 className="font-display mt-2 text-3xl font-semibold md:text-4xl">{tree.titleEn || tree.titleAr}</h1>
      {tree.visible && (
        <a href={`/content/${tree.slug}`} target="_blank" className="text-red-ink inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-4">
          Open on the site ↗
        </a>
      )}
      <RoadmapEditor
        initial={initial}
        lessons={{ saved: tree.nodes.flatMap((n) => n.episodes.map((e) => e.id)), written: await writtenLessons(getDb(), id) }}
      />

      <details className="border-line mt-16 rounded-2xl border p-5">
        <summary className="min-h-11 cursor-pointer content-center font-semibold text-red-ink">Delete this roadmap</summary>
        <form action={deleteRoadmapAction} className="mt-4 space-y-3">
          <input type="hidden" name="id" value={tree.id} />
          <input type="hidden" name="slug" value={tree.slug} />
          <p className="text-sm">
            Deletes it with all its topics and episodes. It can’t be undone. Type <code dir="ltr">{tree.slug}</code> to confirm.
          </p>
          {error === 'confirm' && <p role="alert" className="text-red-ink text-sm">The name didn’t match.</p>}
          <input name="confirm" dir="ltr" autoComplete="off" className="border-line bg-paper-raised min-h-11 w-full max-w-xs rounded-lg border px-3 text-base" />
          <button className="bg-red text-on-red block min-h-11 rounded-lg px-4 font-semibold">Delete forever</button>
        </form>
      </details>
    </>
  );
}
