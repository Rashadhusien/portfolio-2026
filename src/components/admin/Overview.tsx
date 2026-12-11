import { CircleCheck, ExternalLink, FileText, Inbox, KeyRound, Link2Off, NotebookPen, PlayCircle, Plus } from 'lucide-react';
import Link from 'next/link';
import { Suspense, type ReactNode } from 'react';
import { PageHeader } from '@/components/admin/PageHeader';
import { SectionError } from '@/components/admin/SectionError';
import { CardsSkeleton, RowsSkeleton } from '@/components/admin/skeletons';
import { Button } from '@/components/admin/ui/button';
import { when } from '@/components/admin/when';
import { getDb } from '@/db';
import { activity, needsAttention, overviewNumbers } from '@/lib/stats/repo';

/** "+3 vs last week", or nothing when both are 0. */
function Change({ now, before, period }: { now: number; before: number; period: string }) {
  if (!now && !before) return <span className="text-ink-muted">None this {period} or the one before</span>;
  const d = now - before;
  const tone = d > 0 ? 'text-teal-ink' : d < 0 ? 'text-red-ink' : 'text-ink-muted';
  return (
    <span className={tone}>
      {d > 0 ? '+' : d < 0 ? '−' : '±'}
      {Math.abs(d)} vs the {period} before
    </span>
  );
}

function Stat({ href, label, value, children }: { href: string; label: string; value: ReactNode; children: ReactNode }) {
  return (
    <Link href={href} className="border-line bg-paper-raised block rounded-2xl border p-4 mouse:hover:border-red md:p-5">
      <p className="text-ink-muted text-sm font-semibold">{label}</p>
      <p className="font-display mt-1 text-3xl font-semibold tabular-nums md:text-4xl">{value}</p>
      <p className="mt-1 text-xs md:text-sm">{children}</p>
    </Link>
  );
}

async function Numbers() {
  let n;
  try {
    n = await overviewNumbers(getDb());
  } catch {
    return <SectionError what="the numbers" />;
  }
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <Stat href="/admin/inbox" label="Messages, 7 days" value={n.messages.thisWeek}>
        <Change now={n.messages.thisWeek} before={n.messages.lastWeek} period="week" />
      </Stat>
      <Stat href="/admin/inbox" label="Unread" value={n.messages.unread}>
        <span className="text-ink-muted">{n.messages.unread ? 'Waiting for a reply' : 'All read'}</span>
      </Stat>
      <Stat href="/admin/content" label="Episodes out" value={<>{n.episodes.out}<span className="text-ink-muted text-lg md:text-xl"> / {n.episodes.total}</span></>}>
        <Change now={n.episodes.thisMonth} before={n.episodes.lastMonth} period="month" />
      </Stat>
      <Stat href="/admin/blog" label="Posts live" value={n.posts.live}>
        <span className="text-ink-muted">
          {n.posts.drafts} draft{n.posts.drafts === 1 ? '' : 's'}
          {n.posts.planned ? ` · ${n.posts.planned} planned` : ''}
        </span>
      </Stat>
    </div>
  );
}

async function NeedsYou({ passkeys }: { passkeys: number }) {
  let t;
  try {
    t = await needsAttention(getDb());
  } catch {
    return <SectionError what="what needs you" />;
  }
  const items = [
    t.unread && { href: '/admin/inbox', icon: Inbox, text: `${t.unread} new message${t.unread > 1 ? 's' : ''} to answer` },
    t.outNoLink && { href: '/admin/content', icon: Link2Off, text: `${t.outNoLink} episode${t.outNoLink > 1 ? 's' : ''} marked out with no YouTube link` },
    t.outNoLesson && { href: '/admin/content', icon: NotebookPen, text: `${t.outNoLesson} episode${t.outNoLesson > 1 ? 's are' : ' is'} out without a written lesson` },
    t.drafts && { href: '/admin/blog', icon: FileText, text: `${t.drafts} draft post${t.drafts > 1 ? 's' : ''} to finish` },
    t.inProgress && { href: '/admin/content', icon: PlayCircle, text: `${t.inProgress} episode${t.inProgress > 1 ? 's' : ''} in progress` },
    passkeys === 0 && { href: '/admin/security', icon: KeyRound, text: 'Add a passkey: a stolen GitHub login can’t pass it' },
  ].filter(Boolean) as { href: string; icon: typeof Inbox; text: string }[];

  if (!items.length)
    return (
      <p className="border-line text-teal-ink flex items-center gap-2 rounded-2xl border p-4 text-sm font-semibold">
        <CircleCheck aria-hidden className="size-5" /> All clear. Nothing waiting on you.
      </p>
    );
  return (
    <ul className="border-line divide-line divide-y rounded-2xl border">
      {items.map((i) => (
        <li key={i.text}>
          <Link href={i.href} className="flex min-h-12 items-center gap-3 px-4 py-3 text-sm mouse:hover:bg-ink/5">
            <i.icon aria-hidden className="text-red-ink size-5 shrink-0" />
            <span className="flex-1">{i.text}</span>
            <span aria-hidden className="text-ink-muted">
              →
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

async function Recent() {
  let rows;
  try {
    rows = (await activity(getDb())).slice(0, 8);
  } catch {
    return <SectionError what="recent changes" />;
  }
  if (!rows.length) return <p className="text-ink-muted text-sm">Nothing yet. Changes you make here show up in this list.</p>;
  return (
    <ul className="border-line divide-line divide-y rounded-2xl border">
      {rows.map((r) => (
        <li key={r.id} className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 px-4 py-3 text-sm">
          <span className="min-w-0">
            <b className="font-semibold">{r.action}</b> {r.entity}
            {r.entityId && <span className="text-ink-muted"> · {r.entityId.length > 24 ? r.entityId.slice(0, 8) : r.entityId}</span>}
          </span>
          <time dateTime={r.at.toISOString()} className="text-ink-muted">
            {when(r.at)}
          </time>
        </li>
      ))}
    </ul>
  );
}

function Section({ title, link, children }: { title: string; link?: { href: string; label: string }; children: ReactNode }) {
  return (
    <section className="mt-10">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="text-ink-muted text-sm font-semibold tracking-wide uppercase">{title}</h2>
        {link && (
          <Link href={link.href} className="text-red-ink inline-flex min-h-11 items-center text-sm font-semibold">
            {link.label} →
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}

/** The Overview's content, below the frame. */
export function OverviewBody({ name, passkeys }: { name: string; passkeys: number }) {
  return (
    <>
      <PageHeader
        title={`Hi ${name.split(' ')[0]}`}
        description="What’s new, and what’s waiting on you."
        actions={
          <>
            <Button asChild size="lg">
              <Link href="/admin/blog/new">
                <Plus /> New post
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <a href="/" target="_blank" rel="noopener">
                <ExternalLink /> Open the site
              </a>
            </Button>
          </>
        }
      />
      <div className="mt-8">
        <Suspense fallback={<CardsSkeleton />}>
          <Numbers />
        </Suspense>
      </div>
      <Section title="Needs you">
        <Suspense fallback={<RowsSkeleton n={3} />}>
          <NeedsYou passkeys={passkeys} />
        </Suspense>
      </Section>
      <Section title="Recent changes" link={{ href: '/admin/activity', label: 'All activity' }}>
        <Suspense fallback={<RowsSkeleton n={4} />}>
          <Recent />
        </Suspense>
      </Section>
    </>
  );
}
