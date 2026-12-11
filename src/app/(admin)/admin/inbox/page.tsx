import type { Metadata } from 'next';
import Link from 'next/link';
import { AdminShell } from '@/components/admin/AdminShell';
import { when } from '@/components/admin/when';
import { getDb } from '@/db';
import { requireAdmin } from '@/lib/auth/dal';
import { countByStatus, listMessages, STATUSES } from '@/lib/inbox/repo';

export const metadata: Metadata = { title: 'Inbox' };

const LABEL = { new: 'New', replied: 'Replied', archived: 'Archived' } as const;
const chip =
  'flex min-h-11 shrink-0 items-center gap-2 rounded-full border border-line px-4 text-sm font-semibold aria-[current=page]:border-red aria-[current=page]:text-red-ink mouse:hover:border-red';

export default async function InboxPage({ searchParams }: { searchParams: Promise<{ s?: string; done?: string }> }) {
  const admin = await requireAdmin();
  const q = await searchParams;
  const status = STATUSES.find((s) => s === q.s) ?? 'new';
  const db = getDb();
  const [counts, list] = await Promise.all([countByStatus(db), listMessages(db, status)]);

  return (
    <AdminShell admin={admin} active="/admin/inbox">
      <h1 className="font-display text-3xl font-semibold md:text-4xl">Inbox</h1>
      <p className="text-ink-muted mt-2">Messages from the contact form. Each one is also in your email.</p>
      {q.done === 'deleted' && (
        <p role="status" className="bg-teal-soft text-teal-ink mt-4 rounded-lg px-3 py-2 text-sm">
          Message deleted.
        </p>
      )}
      <nav aria-label="Messages" className="swipe-row -mx-5 mt-4 flex gap-2 overflow-x-auto px-5 md:mx-0 md:px-0">
        {STATUSES.map((s) => (
          <Link key={s} href={`/admin/inbox?s=${s}`} aria-current={s === status ? 'page' : undefined} className={chip}>
            {LABEL[s]}
            <span className="text-ink-muted font-mono text-xs">{counts[s]}</span>
          </Link>
        ))}
      </nav>

      {list.length === 0 ? (
        <p className="border-line text-ink-muted mt-6 rounded-2xl border border-dashed p-6 text-center">
          {status === 'new' ? 'No new messages.' : `Nothing ${LABEL[status].toLowerCase()}.`}
        </p>
      ) : (
        <ul className="mt-6 space-y-2">
          {list.map((m) => (
            <li key={m.id}>
              <Link href={`/admin/inbox/${m.id}`} className="border-line bg-paper-raised block rounded-2xl border p-4 mouse:hover:border-red">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                  <span className="font-semibold">
                    <bdi>{m.name}</bdi>
                    {m.kind && <span className="text-ink-muted font-normal"> · {m.kind}</span>}
                  </span>
                  <time dateTime={m.createdAt.toISOString()} className="text-ink-muted text-xs">
                    {when(m.createdAt)}
                  </time>
                </div>
                <p dir="auto" className="text-ink-muted mt-1 line-clamp-2 text-sm">
                  {m.body}
                </p>
                {!m.emailed && <p className="text-red-ink mt-2 text-xs font-semibold">The email didn’t go out: only here.</p>}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </AdminShell>
  );
}
