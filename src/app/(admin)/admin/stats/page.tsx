import type { Metadata } from 'next';
import Link from 'next/link';
import { AdminShell } from '@/components/admin/AdminShell';
import { getDb } from '@/db';
import { requireAdmin } from '@/lib/auth/dal';
import { countByStatus } from '@/lib/inbox/repo';
import { episodesByRoadmap, messagesPerWeek, postCounts } from '@/lib/stats/repo';

export const metadata: Metadata = { title: 'Numbers' };

const ANALYTICS = 'https://vercel.com/rashads-projects-ebaebb15/rashad-hussein/analytics';
const SPEED = 'https://vercel.com/rashads-projects-ebaebb15/rashad-hussein/speed-insights';

const day = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });

function Stat({ label, value, note }: { label: string; value: string | number; note?: string }) {
  return (
    <div className="rounded-2xl border border-line bg-paper-raised p-4">
      <p className="text-xs font-semibold tracking-wide text-ink-muted uppercase">{label}</p>
      <p className="mt-1 font-display text-3xl font-semibold">{value}</p>
      {note && <p className="mt-1 text-xs text-ink-muted">{note}</p>}
    </div>
  );
}

export default async function StatsPage() {
  const admin = await requireAdmin();
  const db = getDb();
  const [weeks, roadmaps, posts, inbox] = await Promise.all([messagesPerWeek(db), episodesByRoadmap(db), postCounts(db), countByStatus(db)]);
  const max = Math.max(1, ...weeks.map((w) => w.count));
  const thisWeek = weeks.at(-1)?.count ?? 0;
  const out = roadmaps.reduce((n, r) => n + r.out, 0);
  const total = roadmaps.reduce((n, r) => n + r.total, 0);

  return (
    <AdminShell admin={admin} active="/admin/stats">
      <h1 className="font-display text-3xl font-semibold md:text-4xl">Numbers</h1>
      <p className="mt-2 text-ink-muted">From the database. Visits and speed are on Vercel.</p>

      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Messages this week" value={thisWeek} note={`${inbox.new} new in the inbox`} />
        <Stat label="Episodes out" value={out} note={`of ${total} planned`} />
        <Stat label="Posts live" value={posts.live} note={`${posts.planned} planned · ${posts.drafts} drafts`} />
        <Stat label="Subscribers" value="—" note="Newsletter is paused" />
      </div>

      <section className="mt-8 rounded-2xl border border-line bg-paper-raised p-5">
        <h2 className="font-semibold">Messages per week</h2>
        <p className="mt-1 text-sm text-ink-muted">The last 8 weeks, from the contact form.</p>
        <ol className="mt-5 flex h-40 items-end gap-2" aria-label="Messages per week">
          {weeks.map((w) => (
            <li key={w.week} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
              <span className="font-mono text-xs">{w.count}</span>
              <span className="w-full rounded-t-md bg-red" style={{ height: `${Math.max(2, (w.count / max) * 100)}%` }} aria-hidden />
              <span className="font-mono text-[0.65rem] text-ink-muted">{day(w.week)}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-6 rounded-2xl border border-line bg-paper-raised p-5">
        <h2 className="font-semibold">Episodes by roadmap</h2>
        <ul className="mt-3 space-y-3">
          {roadmaps.map((r) => (
            <li key={r.slug}>
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span dir="auto" className="min-w-0 truncate font-semibold">{r.title}</span>
                <span className="shrink-0 font-mono text-xs text-ink-muted">
                  {r.out}/{r.total}
                </span>
              </div>
              <div className="mt-1 h-2 overflow-hidden rounded-full bg-line">
                <div className="h-full rounded-full bg-teal" style={{ width: `${r.total ? (r.out / r.total) * 100 : 0}%` }} />
              </div>
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <Link href={ANALYTICS} target="_blank" rel="noopener noreferrer" className="flex min-h-12 items-center justify-between rounded-2xl border border-line bg-paper-raised p-5 font-semibold mouse:hover:border-red">
          Visits on Vercel Analytics <span aria-hidden>↗</span>
        </Link>
        <Link href={SPEED} target="_blank" rel="noopener noreferrer" className="flex min-h-12 items-center justify-between rounded-2xl border border-line bg-paper-raised p-5 font-semibold mouse:hover:border-red">
          Speed Insights <span aria-hidden>↗</span>
        </Link>
      </div>
    </AdminShell>
  );
}
