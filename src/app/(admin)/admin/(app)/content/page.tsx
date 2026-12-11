import { Eye, EyeOff, Map as MapIcon, Plus } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { EmptyState } from '@/components/admin/EmptyState';
import { PageHeader } from '@/components/admin/PageHeader';
import { Button } from '@/components/admin/ui/button';
import { getDb } from '@/db';
import { createRoadmapAction } from '@/lib/actions/admin-content';
import { requireAdmin } from '@/lib/auth/dal';
import { contentGaps, readTrees } from '@/lib/content/repo';
import { counts } from '@/lib/content/view';

export const metadata: Metadata = { title: 'Roadmaps' };

const BAR: Record<string, string> = { red: 'bg-red', teal: 'bg-teal', mustard: 'bg-mustard' };

export default async function ContentAdmin() {
  await requireAdmin();
  const db = getDb();
  const [trees, gaps] = await Promise.all([readTrees(db), contentGaps(db)]);
  const create = (
    <form action={createRoadmapAction}>
      <Button size="lg">
        <Plus /> New roadmap
      </Button>
    </form>
  );

  return (
    <>
      <PageHeader title="Roadmaps" description="Each roadmap has topics, and each topic has episodes. Open one to work on it." actions={create} />

      {trees.length === 0 ? (
        <EmptyState icon={MapIcon} title="No roadmaps yet" action={create}>
          Make one here, or bring the boards from D:\cody in with <code dir="ltr">npm run content:sync</code>.
        </EmptyState>
      ) : (
        <ul className="mt-8 grid gap-3 md:grid-cols-2">
          {trees.map((r) => {
            const c = counts(r);
            const g = gaps[r.id] ?? { noLink: 0, noLesson: 0 };
            const pct = c.episodes ? Math.round((c.out / c.episodes) * 100) : 0;
            return (
              <li key={r.id}>
                <Link href={`/admin/content/${r.id}`} className="border-line bg-paper-raised block h-full rounded-2xl border p-5 mouse:hover:border-red">
                  <span className="flex items-start justify-between gap-3">
                    <span className="min-w-0">
                      <span className="block font-semibold">{r.titleEn || r.titleAr}</span>
                      {r.titleEn && r.titleAr && (
                        <span lang="ar" dir="rtl" className="text-ink-muted mt-0.5 block text-start text-sm">
                          {r.titleAr}
                        </span>
                      )}
                    </span>
                    <span
                      className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${r.visible ? 'bg-teal-soft text-teal-ink' : 'bg-ink/10 text-ink-muted'}`}
                    >
                      {r.visible ? <Eye aria-hidden className="size-3.5" /> : <EyeOff aria-hidden className="size-3.5" />}
                      {r.visible ? 'Visible' : 'Hidden'}
                    </span>
                  </span>
                  <span className="mt-4 flex items-baseline justify-between gap-3 text-sm">
                    <span>
                      <b className="font-semibold tabular-nums">{c.out}</b> of {c.episodes} out
                    </span>
                    <span className="text-ink-muted">
                      {c.topics} topic{c.topics === 1 ? '' : 's'} · {r.kind}
                    </span>
                  </span>
                  <span
                    role="progressbar"
                    aria-valuenow={pct}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`${pct}% out`}
                    className="bg-ink/10 mt-2 block h-2 overflow-hidden rounded-full"
                  >
                    <span className={`block h-full rounded-full ${BAR[r.color] ?? 'bg-red'}`} style={{ width: `${pct}%` }} />
                  </span>
                  {(g.noLink > 0 || g.noLesson > 0) && (
                    <span className="text-ink-muted mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs">
                      {g.noLesson > 0 && <span>✎ {g.noLesson} out without a lesson</span>}
                      {g.noLink > 0 && <span>▶ {g.noLink} without a link</span>}
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
      <p className="text-ink-muted mt-6 text-sm">
        From the boards in D:\cody: <code dir="ltr">npm run content:sync</code> adds new episodes and moves stages; your edits here are kept.
      </p>
    </>
  );
}
