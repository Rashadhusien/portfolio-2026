import type { Metadata } from 'next';
import Link from 'next/link';
import { when } from '@/components/admin/when';
import { getDb } from '@/db';
import { requireAdmin } from '@/lib/auth/dal';
import { ACTIVITY_PAGE, activity } from '@/lib/stats/repo';
import { History } from 'lucide-react';
import { EmptyState } from '@/components/admin/EmptyState';

export const metadata: Metadata = { title: 'Activity' };

const TONE: Record<string, string> = { create: 'bg-teal-soft', update: 'bg-mustard-soft', delete: 'bg-red-soft' };

/** A short line from the row's detail (slug, title, counts), never the whole JSON. */
function summary(detail: unknown): string {
  if (!detail || typeof detail !== 'object') return '';
  return Object.entries(detail as Record<string, unknown>)
    .filter(([, v]) => ['string', 'number', 'boolean'].includes(typeof v))
    .slice(0, 3)
    .map(([k, v]) => `${k}: ${String(v).slice(0, 40)}`)
    .join(' · ');
}

export default async function ActivityPage({ searchParams }: { searchParams: Promise<{ before?: string }> }) {
  await requireAdmin();
  const before = Number((await searchParams).before) || undefined;
  const rows = await activity(getDb(), before);
  const more = rows.length > ACTIVITY_PAGE;
  const list = rows.slice(0, ACTIVITY_PAGE);

  return (
    <>
      <h1 className="font-display text-3xl font-semibold md:text-4xl">Activity</h1>
      <p className="mt-2 text-ink-muted">Every change made from the dashboard, newest first.</p>
      {list.length === 0 ? (
        <EmptyState icon={History} title={before ? 'Nothing older' : 'Nothing yet'}>Every save, publish and delete in the dashboard is listed here.</EmptyState>
      ) : (
        <ul className="mt-6 divide-y divide-line rounded-2xl border border-line">
          {list.map((r) => (
            <li key={r.id} className="px-4 py-3 text-sm">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                <span className="min-w-0">
                  <span className={`me-2 rounded-full px-2 py-0.5 font-mono text-xs text-ink ${TONE[r.action] ?? 'bg-line'}`}>{r.action}</span>
                  <b className="font-semibold">{r.entity}</b>
                  {r.entityId && <span className="break-all text-ink-muted"> · {r.entityId.length > 32 ? `${r.entityId.slice(0, 8)}…` : r.entityId}</span>}
                </span>
                <time dateTime={r.at.toISOString()} className="text-xs text-ink-muted">
                  {when(r.at)}
                </time>
              </div>
              {(summary(r.detail) || r.who) && (
                <p dir="auto" className="mt-1 text-start text-xs break-words text-ink-muted">
                  {[r.who, summary(r.detail)].filter(Boolean).join(' · ')}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
      <nav className="mt-4 flex justify-between gap-3">
        {before ? (
          <Link href="/admin/activity" className="inline-flex min-h-11 items-center text-sm font-semibold text-red-ink">
            ← Newest
          </Link>
        ) : (
          <span />
        )}
        {more && (
          <Link href={`/admin/activity?before=${list.at(-1)!.id}`} className="inline-flex min-h-11 items-center text-sm font-semibold text-red-ink">
            Older →
          </Link>
        )}
      </nav>
    </>
  );
}
