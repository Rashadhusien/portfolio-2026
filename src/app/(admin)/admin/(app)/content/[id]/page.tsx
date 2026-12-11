import { ExternalLink, ListPlus, PlayCircle, Plus } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { EpisodeList, type EpisodeRow } from '@/components/admin/content/EpisodeList';
import { RoadmapSettings } from '@/components/admin/content/RoadmapSettings';
import { TopicDialog } from '@/components/admin/content/TopicDialog';
import { TopicNav } from '@/components/admin/content/TopicNav';
import { EmptyState } from '@/components/admin/EmptyState';
import { PageCrumbs } from '@/components/admin/frame/crumbs';
import { PageHeader } from '@/components/admin/PageHeader';
import { Button } from '@/components/admin/ui/button';
import { getDb } from '@/db';
import { createEpisodeAction, createTopicAction } from '@/lib/actions/admin-content';
import { requireAdmin } from '@/lib/auth/dal';
import { readTrees, writtenLessons } from '@/lib/content/repo';
import { counts, isOut } from '@/lib/content/view';

export const metadata: Metadata = { title: 'Roadmap' };

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'planned', label: 'Planned' },
  { key: 'in_progress', label: 'In progress' },
  { key: 'published', label: 'Out' },
  { key: 'no-link', label: 'No link' },
  { key: 'no-lesson', label: 'No lesson' },
] as const;
type FilterKey = (typeof FILTERS)[number]['key'];

const keep: Record<FilterKey, (e: EpisodeRow) => boolean> = {
  all: () => true,
  planned: (e) => e.stage === 'planned',
  in_progress: (e) => e.stage === 'in_progress',
  published: (e) => e.stage === 'published',
  'no-link': (e) => !e.hasLink,
  'no-lesson': (e) => !e.hasLesson,
};

const DONE: Record<string, string> = { 'topic-deleted': 'Topic deleted.', 'episode-deleted': 'Episode deleted.' };

export default async function RoadmapPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ topic?: string; filter?: string; edit?: string; error?: string; done?: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const q = await searchParams;
  const db = getDb();
  const [[tree], written] = await Promise.all([readTrees(db, { ids: [id] }), writtenLessons(db, id)]);
  if (!tree) notFound();
  const lessons = new Set(written);
  const c = counts(tree);
  const title = tree.titleEn || tree.titleAr || tree.slug;
  const topicTitle = (n: (typeof tree.nodes)[number]) => n.titleEn || n.titleAr || n.slug;

  const current = q.topic === 'all' || tree.nodes.some((n) => n.id === q.topic) ? q.topic! : (tree.nodes[0]?.id ?? 'all');
  const node = tree.nodes.find((n) => n.id === current) ?? null;
  const filter: FilterKey = FILTERS.some((f) => f.key === q.filter) ? (q.filter as FilterKey) : 'all';

  const all: EpisodeRow[] = tree.nodes.flatMap((n) =>
    n.episodes.map((e) => ({
      id: e.id,
      title: e.titleAr || e.titleEn || e.slug,
      part: e.part,
      format: e.format,
      stage: e.stage,
      hasLink: Boolean(e.youtubeId),
      hasLesson: lessons.has(e.id),
      nodeId: n.id,
      topic: topicTitle(n),
    })),
  );
  const inScope = node ? all.filter((e) => e.nodeId === node.id) : all;
  const rows = inScope.filter(keep[filter]);
  const link = (f: FilterKey) => `/admin/content/${id}?topic=${current}${f === 'all' ? '' : `&filter=${f}`}`;

  return (
    <>
      <PageCrumbs items={[{ label: title }]} />
      <PageHeader
        title={title}
        description={
          <>
            {c.out} of {c.episodes} episodes out · {c.topics} topic{c.topics === 1 ? '' : 's'} · {tree.visible ? 'shown on the site' : 'hidden from the site'}
          </>
        }
        actions={
          <>
            <RoadmapSettings
              deleteError={q.error === 'confirm' && !q.edit}
              initial={{
                id: tree.id,
                slug: tree.slug,
                kind: tree.kind as 'course',
                color: tree.color as 'teal',
                titleEn: tree.titleEn,
                titleAr: tree.titleAr,
                summaryEn: tree.summaryEn,
                summaryAr: tree.summaryAr,
                playlistUrl: tree.playlistUrl,
                visible: tree.visible,
                position: tree.position,
              }}
            />
            {tree.visible && (
              <Button asChild size="lg" variant="outline">
                <a href={`/content/${tree.slug}`} target="_blank" rel="noopener">
                  <ExternalLink /> Open on the site
                </a>
              </Button>
            )}
          </>
        }
      />
      {q.done && DONE[q.done] && (
        <p role="status" className="bg-teal-soft text-teal-ink mt-4 rounded-lg px-3 py-2 text-sm">
          {DONE[q.done]}
        </p>
      )}
      {q.error === 'busy' && (
        <p role="alert" className="bg-red-soft text-red-ink mt-4 rounded-lg px-3 py-2 text-sm">
          Too many changes. Wait a few minutes.
        </p>
      )}

      {tree.nodes.length === 0 ? (
        <EmptyState
          icon={ListPlus}
          title="No topics yet"
          action={
            <form action={createTopicAction}>
              <input type="hidden" name="roadmapId" value={id} />
              <Button size="lg">
                <Plus /> Add the first topic
              </Button>
            </form>
          }
        >
          A roadmap is a list of topics, and each topic holds its episodes (one video, or a few parts).
        </EmptyState>
      ) : (
        <div className="mt-8 grid gap-6 md:grid-cols-[15rem_1fr] lg:grid-cols-[17rem_1fr]">
          <div className="md:sticky md:top-20 md:self-start">
            <TopicNav roadmapId={id} current={current} topics={tree.nodes.map((n) => ({ id: n.id, title: topicTitle(n), out: n.episodes.filter(isOut).length, total: n.episodes.length }))} />
          </div>

          <section aria-labelledby="topic-title" className="min-w-0">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 id="topic-title" dir="auto" className="font-display text-start text-2xl font-semibold">
                  {node ? topicTitle(node) : 'All topics'}
                </h2>
                {node && node.titleEn && node.titleAr && (
                  <p dir="auto" className="text-ink-muted text-start text-sm">
                    {node.titleAr === topicTitle(node) ? node.titleEn : node.titleAr}
                  </p>
                )}
              </div>
              {node && (
                <div className="flex flex-wrap gap-2">
                  <TopicDialog
                    key={node.id}
                    startOpen={q.edit === '1'}
                    deleteError={q.error === 'confirm' && q.edit === '1'}
                    episodes={node.episodes.length}
                    order={tree.nodes.map((n) => n.id)}
                    initial={{ id: node.id, roadmapId: id, slug: node.slug, titleEn: node.titleEn, titleAr: node.titleAr, summaryEn: node.summaryEn, summaryAr: node.summaryAr }}
                  />
                  <form action={createEpisodeAction}>
                    <input type="hidden" name="roadmapId" value={id} />
                    <input type="hidden" name="nodeId" value={node.id} />
                    <Button size="lg">
                      <Plus /> Add episode
                    </Button>
                  </form>
                </div>
              )}
            </div>

            <nav aria-label="Filter episodes" className="-mx-4 mt-4 overflow-x-auto px-4 md:mx-0 md:px-0">
              <ul className="flex gap-2">
                {FILTERS.map((f) => {
                  const n = inScope.filter(keep[f.key]).length;
                  return (
                    <li key={f.key} className="shrink-0">
                      <Link
                        href={link(f.key)}
                        aria-current={filter === f.key ? 'page' : undefined}
                        className="border-line aria-[current=page]:bg-ink aria-[current=page]:text-paper inline-flex min-h-11 items-center gap-1.5 rounded-full border px-4 text-sm font-semibold aria-[current=page]:border-transparent mouse:hover:border-red"
                      >
                        {f.label}
                        <span className="font-mono text-xs opacity-70 tabular-nums">{n}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>

            {rows.length === 0 ? (
              <EmptyState icon={PlayCircle} title={inScope.length ? 'Nothing matches this filter' : 'No episodes in this topic yet'}>
                {inScope.length ? (
                  <Link href={link('all')} className="text-red-ink font-semibold underline underline-offset-4">
                    Show all {inScope.length}
                  </Link>
                ) : (
                  'Add one: it starts as planned, and goes out once it has its YouTube link.'
                )}
              </EmptyState>
            ) : (
              <EpisodeList
                key={`${current}-${filter}`}
                roadmapId={id}
                nodeId={node?.id ?? null}
                rows={rows}
                sortable={Boolean(node) && filter === 'all' && rows.length > 1}
                topics={tree.nodes.map((n) => ({ id: n.id, title: topicTitle(n) }))}
              />
            )}
          </section>
        </div>
      )}
    </>
  );
}
