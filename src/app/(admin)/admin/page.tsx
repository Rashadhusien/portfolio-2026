import Link from 'next/link';
import { desc } from 'drizzle-orm';
import { AdminShell } from '@/components/admin/AdminShell';
import { when } from '@/components/admin/when';
import { getDb } from '@/db';
import { auditLog } from '@/db/schema';
import { requireAdmin } from '@/lib/auth/dal';
import { countByStatus } from '@/lib/inbox/repo';

const CARDS = [
  { href: '/admin/content', title: 'Content', body: 'Roadmaps, topics and episodes. Paste a YouTube link to publish one.' },
  { href: '/admin/blog', title: 'Blog', body: 'Posts in both languages: drafts, planned posts and a live preview.' },
  { href: '/admin/projects', title: 'Projects', body: 'Case studies, screenshots and the order on the site.' },
  { href: '/admin/portfolio', title: 'Portfolio', body: 'Experience, learning, services, testimonials and uses.' },
  { href: '/admin/chat', title: 'Chat', body: 'The questions the chat button answers.' },
  { href: '/admin/guestbook', title: 'Guestbook', body: 'Names on the board. Remove anything that shouldn’t be there.' },
  { href: '/admin/settings', title: 'Settings', body: 'Available for work, the “Currently” card and the /now page.' },
  { href: '/admin/stats', title: 'Numbers', body: 'Messages per week, episodes out, posts, and a link to Vercel Analytics.' },
];

export default async function AdminHome() {
  const admin = await requireAdmin();
  const db = getDb();
  const [recent, counts] = await Promise.all([db.select().from(auditLog).orderBy(desc(auditLog.at)).limit(8), countByStatus(db)]);

  return (
    <AdminShell admin={admin} active="/admin">
      <h1 className="font-display text-3xl font-semibold md:text-4xl">Hi {admin.name.split(' ')[0]}</h1>
      <p className="mt-2 text-ink-muted">What the site says, from one place.</p>

      <Link
        href="/admin/inbox"
        className={`mt-6 flex items-center justify-between gap-4 rounded-2xl border p-5 mouse:hover:border-red ${counts.new ? 'border-red bg-red-soft text-ink' : 'border-line bg-paper-raised'}`}
      >
        <div>
          <h2 className="font-semibold">Inbox →</h2>
          <p className="mt-1 text-sm">{counts.new ? `${counts.new} new message${counts.new > 1 ? 's' : ''} from the contact form.` : 'No new messages.'}</p>
        </div>
        <span className="font-display text-4xl font-semibold">{counts.new}</span>
      </Link>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {CARDS.map((c) => (
          <Link key={c.href} href={c.href} className="block rounded-2xl border border-line bg-paper-raised p-5 mouse:hover:border-red">
            <h2 className="font-semibold">{c.title} →</h2>
            <p className="mt-1 text-sm text-ink-muted">{c.body}</p>
          </Link>
        ))}
      </div>

      {admin.passkeys === 0 && (
        <Link href="/admin/security" className="mt-4 block rounded-2xl border border-mustard bg-mustard-soft p-5 text-ink mouse:hover:border-red">
          <h2 className="font-semibold">Add a passkey →</h2>
          <p className="mt-1 text-sm">Sign-in is GitHub only for now. A passkey adds a second step that a stolen GitHub login can’t pass.</p>
        </Link>
      )}

      <div className="mt-10 flex items-center justify-between gap-3">
        <h2 className="text-sm font-semibold tracking-wide text-ink-muted uppercase">Recent changes</h2>
        <Link href="/admin/activity" className="inline-flex min-h-11 items-center text-sm font-semibold text-red-ink">All activity →</Link>
      </div>
      {recent.length === 0 ? (
        <p className="mt-3 text-sm">Nothing yet.</p>
      ) : (
        <ul className="mt-3 divide-y divide-line rounded-2xl border border-line">
          {recent.map((r) => (
            <li key={r.id} className="flex flex-wrap items-baseline justify-between gap-2 px-4 py-3 text-sm">
              <span>
                <b className="font-semibold">{r.action}</b> {r.entity}
                {r.entityId && <span className="text-ink-muted"> · {r.entityId.length > 24 ? r.entityId.slice(0, 8) : r.entityId}</span>}
              </span>
              <time dateTime={r.at.toISOString()} className="text-ink-muted">
                {when(r.at)}
              </time>
            </li>
          ))}
        </ul>
      )}
    </AdminShell>
  );
}
