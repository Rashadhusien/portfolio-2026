import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense, type ReactNode } from 'react';
import { PageHeader } from '@/components/admin/PageHeader';
import { SectionError } from '@/components/admin/SectionError';
import { CardsSkeleton, RowsSkeleton } from '@/components/admin/skeletons';
import { MessagesChart } from '@/components/admin/stats/MessagesChart';
import { getDb } from '@/db';
import { requireAdmin } from '@/lib/auth/dal';
import { countByStatus } from '@/lib/inbox/repo';
import { episodesByRoadmap, messagesPerWeek, postCounts } from '@/lib/stats/repo';

export const metadata: Metadata = { title: 'Numbers' };

const ANALYTICS = 'https://vercel.com/rashads-projects-ebaebb15/rashad-hussein/analytics';
const SPEED = 'https://vercel.com/rashads-projects-ebaebb15/rashad-hussein/speed-insights';
const PERIODS = [4, 8, 12] as const;

const day = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`;

/** Runs one section's query; a failure shows only in that section. */
async function safely(what: string, run: () => Promise<ReactNode>) {
  try {
    return await run();
  } catch (e) {
    console.error(`[admin] numbers: ${what} failed`, e);
    return <SectionError what={what} />;
  }
}

function Stat({ label, value, note }: { label: string; value: ReactNode; note?: ReactNode }) {
  return (
    <div className="border-line bg-paper-raised rounded-2xl border p-4">
      <p className="text-ink-muted text-xs font-semibold tracking-wide uppercase">{label}</p>
      <p className="font-display mt-1 text-3xl font-semibold tabular-nums">{value}</p>
      {note && <p className="text-ink-muted mt-1 text-xs">{note}</p>}
    </div>
  );
}

/** "+3 on the 4 weeks before", or "same as". */
function Versus({ now, before, weeks }: { now: number; before: number; weeks: number }) {
  if (!now && !before) return <>None in these {weeks} weeks or the {weeks} before.</>;
  const d = now - before;
  const tone = d > 0 ? 'text-teal-ink' : d < 0 ? 'text-red-ink' : '';
  return (
    <>
      <span className={`font-semibold ${tone}`}>{d === 0 ? 'Same' : `${d > 0 ? '+' : '−'}${Math.abs(d)}`}</span> {d === 0 ? 'as' : 'on'} the {weeks} weeks before ({before})
    </>
  );
}

async function Counts() {
  return safely('the counts', async () => {
    const db = getDb();
    const [roadmaps, posts, inbox] = await Promise.all([episodesByRoadmap(db), postCounts(db), countByStatus(db)]);
    const out = roadmaps.reduce((n, r) => n + r.out, 0);
    const total = roadmaps.reduce((n, r) => n + r.total, 0);
    return (
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 [&>:last-child]:col-span-2 lg:[&>:last-child]:col-span-1">
        <Stat label="Unread messages" value={inbox.new} note={<Link href="/admin/inbox" className="underline underline-offset-4">Open the inbox</Link>} />
        <Stat label="Episodes out" value={out} note={`of ${total} planned`} />
        <Stat label="Posts live" value={posts.live} note={`${posts.planned} planned · ${posts.drafts} drafts`} />
      </div>
    );
  });
}

async function Messages({ weeks }: { weeks: number }) {
  return safely('the messages', async () => {
    const all = await messagesPerWeek(getDb(), weeks * 2);
    const before = all.slice(0, weeks).reduce((n, w) => n + w.count, 0);
    const now = all.slice(weeks);
    const total = now.reduce((n, w) => n + w.count, 0);
    return (
      <section aria-labelledby="msg-title" className="border-line bg-paper-raised rounded-2xl border p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="msg-title" className="font-semibold">
            Messages per week
          </h2>
          <p className="text-sm">
            <b className="tabular-nums">{plural(total, 'message')}</b> · <Versus now={total} before={before} weeks={weeks} />
          </p>
        </div>
        <div className="mt-4">
          <MessagesChart weeks={now.map((w) => ({ label: day(w.week), count: w.count }))} />
        </div>
        <table className="sr-only">
          <caption>Messages per week, the last {weeks} weeks</caption>
          <tbody>
            {now.map((w) => (
              <tr key={w.week}>
                <th scope="row">Week of {day(w.week)}</th>
                <td>{w.count}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    );
  });
}

async function Roadmaps() {
  return safely('the roadmaps', async () => {
    const roadmaps = await episodesByRoadmap(getDb());
    return (
      <section aria-labelledby="rm-title" className="border-line bg-paper-raised rounded-2xl border p-5">
        <h2 id="rm-title" className="font-semibold">
          Episodes by roadmap
        </h2>
        <ul className="mt-3 space-y-3">
          {roadmaps.map((r) => (
            <li key={r.slug}>
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span dir="auto" className="min-w-0 truncate font-semibold">
                  {r.title}
                </span>
                <span className="text-ink-muted shrink-0 font-mono text-xs">
                  {r.out}/{r.total}
                </span>
              </div>
              <div
                role="progressbar"
                aria-label={`${r.title}: ${r.out} of ${r.total} out`}
                aria-valuenow={r.out}
                aria-valuemin={0}
                aria-valuemax={r.total}
                className="bg-line mt-1 h-2 overflow-hidden rounded-full"
              >
                <div className="bg-teal h-full rounded-full" style={{ width: `${r.total ? (r.out / r.total) * 100 : 0}%` }} />
              </div>
            </li>
          ))}
        </ul>
      </section>
    );
  });
}

export default async function StatsPage({ searchParams }: { searchParams: Promise<{ weeks?: string }> }) {
  await requireAdmin();
  const asked = Number((await searchParams).weeks);
  const weeks = (PERIODS as readonly number[]).includes(asked) ? asked : 8;

  return (
    <>
      <PageHeader title="Numbers" description="From the database. Each part loads on its own; visits and speed are on Vercel." />

      <div className="mt-6">
        <Suspense fallback={<CardsSkeleton n={3} />}>
          <Counts />
        </Suspense>
      </div>

      <nav aria-label="Period" className="mt-8 flex flex-wrap items-center gap-2">
        <span className="text-ink-muted me-1 text-sm font-semibold">Period</span>
        {PERIODS.map((p) => (
          <Link
            key={p}
            href={`/admin/stats?weeks=${p}`}
            scroll={false}
            aria-current={p === weeks ? 'page' : undefined}
            className="border-line aria-[current=page]:bg-ink aria-[current=page]:text-paper inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-semibold aria-[current=page]:border-transparent mouse:hover:border-red"
          >
            {p} weeks
          </Link>
        ))}
      </nav>

      <div className="mt-4 space-y-6">
        <Suspense key={weeks} fallback={<RowsSkeleton n={3} />}>
          <Messages weeks={weeks} />
        </Suspense>
        <Suspense fallback={<RowsSkeleton n={4} />}>
          <Roadmaps />
        </Suspense>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <a
          href={ANALYTICS}
          target="_blank"
          rel="noopener noreferrer"
          className="border-line bg-paper-raised flex min-h-12 items-center justify-between rounded-2xl border p-5 font-semibold mouse:hover:border-red"
        >
          Visits on Vercel Analytics <span aria-hidden>↗</span>
        </a>
        <a
          href={SPEED}
          target="_blank"
          rel="noopener noreferrer"
          className="border-line bg-paper-raised flex min-h-12 items-center justify-between rounded-2xl border p-5 font-semibold mouse:hover:border-red"
        >
          Speed Insights <span aria-hidden>↗</span>
        </a>
      </div>
    </>
  );
}
