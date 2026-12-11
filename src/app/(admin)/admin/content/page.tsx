import type { Metadata } from 'next';
import Link from 'next/link';
import { AdminShell } from '@/components/admin/AdminShell';
import { getDb } from '@/db';
import { createRoadmapAction } from '@/lib/actions/admin-content';
import { requireAdmin } from '@/lib/auth/dal';
import { readTrees } from '@/lib/content/repo';
import { counts } from '@/lib/content/view';

export const metadata: Metadata = { title: 'Content' };

export default async function ContentAdmin() {
  const admin = await requireAdmin();
  const trees = await readTrees(getDb());

  return (
    <AdminShell admin={admin} active="/admin/content">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold md:text-4xl">Content</h1>
          <p className="text-ink-muted mt-2">Roadmaps → topics → episodes. Hidden ones don’t show on the site.</p>
        </div>
        <form action={createRoadmapAction}>
          <button className="bg-ink text-paper min-h-12 rounded-xl px-5 font-semibold mouse:hover:bg-red">+ New roadmap</button>
        </form>
      </div>

      <p className="text-ink-muted mt-4 text-sm">
        From the boards in D:\cody: <code dir="ltr">npm run content:sync</code> adds new episodes and moves stages; your edits here are kept.
      </p>

      <ul className="mt-6 grid gap-3 md:grid-cols-2">
        {trees.map((r) => {
          const c = counts(r);
          return (
            <li key={r.id}>
              <Link href={`/admin/content/${r.id}`} className="border-line bg-paper-raised block rounded-2xl border p-5 mouse:hover:border-red">
                <span className="flex items-center justify-between gap-3">
                  <span className="font-semibold">{r.titleEn || r.titleAr}</span>
                  <span className={`shrink-0 rounded-full px-2.5 py-0.5 font-mono text-xs ${r.visible ? 'bg-teal-soft text-teal-ink' : 'bg-tone-200 text-ink-muted'}`}>
                    {r.visible ? 'Visible' : 'Hidden'}
                  </span>
                </span>
                {r.titleEn && r.titleAr && (
                  <span lang="ar" dir="rtl" className="text-ink-muted mt-1 block text-start text-sm">
                    {r.titleAr}
                  </span>
                )}
                <span className="text-ink-muted mt-3 block font-mono text-xs">
                  /{r.slug} · {r.kind} · {c.topics} topics · {c.out}/{c.episodes} out
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </AdminShell>
  );
}
