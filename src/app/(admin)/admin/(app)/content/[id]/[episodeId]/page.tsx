import { ChevronLeft, ChevronRight, ExternalLink } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { EpisodeWorkspace } from '@/components/admin/content/EpisodeWorkspace';
import { StageBadge } from '@/components/admin/content/fields';
import { PageCrumbs } from '@/components/admin/frame/crumbs';
import { Button } from '@/components/admin/ui/button';
import { getDb } from '@/db';
import { requireAdmin } from '@/lib/auth/dal';
import { readEpisodeForEdit } from '@/lib/content/edit';
import { readLesson } from '@/lib/content/repo';
import { site } from '@/lib/data.common';

export const metadata: Metadata = { title: 'Episode' };

const TABS = ['details', 'lesson', 'seo'] as const;

export default async function EpisodeEditPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string; episodeId: string }>;
  searchParams: Promise<{ tab?: string; new?: string }>;
}) {
  await requireAdmin();
  const { id, episodeId } = await params;
  const q = await searchParams;
  const db = getDb();
  const [page, lesson] = await Promise.all([readEpisodeForEdit(db, id, episodeId), readLesson(db, episodeId)]);
  if (!page || !page.roadmap || !lesson) notFound();
  const { episode: e, roadmap: r, topics, prev, next, place } = page;
  const rt = r.titleEn || r.titleAr || r.slug;
  const title = e.titleAr || e.titleEn || e.slug;
  const topic = topics.find((t) => t.id === e.nodeId);
  const topicTitle = topic ? topic.titleEn || topic.titleAr || topic.slug : '';
  const name = (x: { titleEn: string; titleAr: string; slug: string }) => x.titleAr || x.titleEn || x.slug;

  return (
    <>
      <PageCrumbs
        items={[
          { label: rt, href: `/admin/content/${id}` },
          { label: topicTitle, href: `/admin/content/${id}?topic=${e.nodeId}` },
          { label: title },
        ]}
      />
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-ink-muted text-sm">
            <span dir="auto">{topicTitle}</span> · episode {place.at} of {place.of}
          </p>
          <h1 dir="auto" className="font-display mt-1 text-start text-3xl font-semibold break-words md:text-4xl">
            {title}
          </h1>
          <div className="mt-2">
            <StageBadge stage={e.stage} />
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {e.youtubeId && r.visible && (
            <Button asChild variant="outline" size="lg">
              <a href={`/ar/content/${r.slug}/${e.slug}`} target="_blank" rel="noopener">
                <ExternalLink /> Open on the site
              </a>
            </Button>
          )}
        </div>
      </div>

      <EpisodeWorkspace
        key={e.id}
        isNew={q.new === '1'}
        startTab={TABS.includes(q.tab as (typeof TABS)[number]) ? (q.tab as (typeof TABS)[number]) : 'details'}
        lesson={lesson}
        topics={topics.map((t) => ({ id: t.id, title: t.titleEn || t.titleAr || t.slug }))}
        roadmap={{ slug: r.slug, titleEn: r.titleEn, titleAr: r.titleAr, site: site.url }}
        initial={{
          id: e.id,
          roadmapId: id,
          nodeId: e.nodeId,
          slug: e.slug,
          part: e.part,
          format: e.format,
          stage: e.stage,
          titleEn: e.titleEn,
          titleAr: e.titleAr,
          summaryEn: e.summaryEn,
          summaryAr: e.summaryAr,
          youtubeId: e.youtubeId ? `https://youtu.be/${e.youtubeId}` : '',
          publishedAt: e.publishedAt ?? '',
          durationSec: e.durationSec ? String(e.durationSec) : '',
        }}
      />

      <nav aria-label="Other episodes in this topic" className="border-line mt-10 grid gap-2 border-t pt-6 sm:grid-cols-2">
        {prev ? (
          <Link href={`/admin/content/${id}/${prev.id}`} className="border-line flex min-h-14 items-center gap-2 rounded-xl border px-3 mouse:hover:border-red">
            <ChevronLeft aria-hidden className="size-4 shrink-0 rtl:rotate-180" />
            <span className="min-w-0">
              <span className="text-ink-muted block text-xs">Previous</span>
              <span dir="auto" className="block truncate text-start font-semibold">
                {name(prev)}
              </span>
            </span>
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link href={`/admin/content/${id}/${next.id}`} className="border-line flex min-h-14 items-center justify-end gap-2 rounded-xl border px-3 text-end mouse:hover:border-red">
            <span className="min-w-0">
              <span className="text-ink-muted block text-xs">Next</span>
              <span dir="auto" className="block truncate font-semibold">
                {name(next)}
              </span>
            </span>
            <ChevronRight aria-hidden className="size-4 shrink-0 rtl:rotate-180" />
          </Link>
        )}
      </nav>
    </>
  );
}
