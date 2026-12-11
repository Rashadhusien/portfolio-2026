import Link from 'next/link';
import type { ReactNode } from 'react';
import { getDb } from '@/db';
import type { Admin } from '@/lib/auth/dal';
import { signOut } from '@/lib/actions/admin-auth';
import { countByStatus } from '@/lib/inbox/repo';
import { MoreMenu } from './MoreMenu';

/** `bar`: in the phone bottom bar; the rest go under "More". */
const NAV = [
  { href: '/admin', label: 'Overview', icon: '◧', bar: true },
  { href: '/admin/inbox', label: 'Inbox', icon: '✉', bar: true },
  { href: '/admin/content', label: 'Content', icon: '▶', bar: true },
  { href: '/admin/projects', label: 'Projects', icon: '◆', bar: true },
  { href: '/admin/blog', label: 'Blog', icon: '✎', bar: false },
  { href: '/admin/portfolio', label: 'Portfolio', icon: '▦', bar: false },
  { href: '/admin/chat', label: 'Chat', icon: '💬', bar: false },
  { href: '/admin/guestbook', label: 'Guestbook', icon: '▣', bar: false },
  { href: '/admin/settings', label: 'Settings', icon: '⚙', bar: false },
  { href: '/admin/stats', label: 'Numbers', icon: '▲', bar: false },
  { href: '/admin/activity', label: 'Activity', icon: '☰', bar: false },
  { href: '/admin/security', label: 'Security', icon: '⚿', bar: false },
];

const isCurrent = (active: string, href: string) => active === href || (href !== '/admin' && active.startsWith(href));

/** New messages, for the Inbox badge (0 when the database can't be read). */
async function newMessages() {
  try {
    return (await countByStatus(getDb())).new;
  } catch {
    return 0;
  }
}

function Badge({ n }: { n: number }) {
  if (!n) return null;
  return (
    <span className="bg-red text-on-red ms-auto min-w-5 rounded-full px-1.5 text-center font-mono text-[0.7rem] leading-5">
      {n > 99 ? '99+' : n}
      <span className="sr-only"> new</span>
    </span>
  );
}

/**
 * The dashboard frame. Phones: a bottom bar (thumb reach, safe area). md+: a side bar.
 */
export async function AdminShell({ admin, active, children }: { admin: Admin; active: string; children: ReactNode }) {
  const unread = await newMessages();
  return (
    <div className="md:grid md:min-h-dvh md:grid-cols-[14rem_1fr]">
      <aside className="hidden border-e border-line md:flex md:flex-col md:gap-6 md:p-5">
        <Link href="/" className="flex min-h-11 items-center font-display text-xl font-semibold">
          Rashad <span className="text-red">·</span> Admin
        </Link>
        <nav aria-label="Dashboard" className="flex flex-col gap-1">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              aria-current={isCurrent(active, n.href) ? 'page' : undefined}
              className="flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-semibold aria-[current=page]:bg-ink/10 aria-[current=page]:text-red-ink mouse:hover:bg-ink/5"
            >
              <span aria-hidden>{n.icon}</span>
              {n.label}
              {n.href === '/admin/inbox' && <Badge n={unread} />}
            </Link>
          ))}
        </nav>
        <form action={signOut} className="mt-auto">
          <p className="mb-2 truncate text-xs text-ink-muted">{admin.name}</p>
          <button className="min-h-11 w-full rounded-lg border border-line px-3 text-sm font-semibold mouse:hover:border-red">
            Sign out
          </button>
        </form>
      </aside>

      <div className="flex min-h-dvh flex-col pb-[calc(4.5rem+env(safe-area-inset-bottom))] md:pb-0">
        <header className="flex items-center justify-between gap-3 border-b border-line px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 md:hidden">
          <Link href="/" className="flex min-h-11 items-center font-display text-lg font-semibold">
            Rashad <span className="text-red">·</span> Admin
          </Link>
          <form action={signOut}>
            <button className="min-h-11 rounded-lg px-3 text-sm font-semibold underline-offset-4 mouse:hover:underline">Sign out</button>
          </form>
        </header>
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 md:px-8 md:py-10">{children}</main>
      </div>

      <nav
        aria-label="Dashboard"
        className="fixed inset-x-0 bottom-0 z-20 flex border-t border-line bg-paper-raised pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        {NAV.filter((n) => n.bar).map((n) => (
          <Link
            key={n.href}
            href={n.href}
            aria-current={isCurrent(active, n.href) ? 'page' : undefined}
            className="relative flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-xs font-semibold text-ink-muted aria-[current=page]:text-red"
          >
            <span aria-hidden className="text-lg leading-none">
              {n.icon}
            </span>
            {n.label}
            {n.href === '/admin/inbox' && unread > 0 && (
              <span className="bg-red text-on-red absolute top-1.5 start-[calc(50%+0.4rem)] min-w-4 rounded-full px-1 text-center font-mono text-[0.65rem] leading-4">
                {unread > 99 ? '99+' : unread}
                <span className="sr-only"> new</span>
              </span>
            )}
          </Link>
        ))}
        <MoreMenu items={NAV.filter((n) => !n.bar).map((n) => ({ href: n.href, label: n.label, icon: n.icon, current: isCurrent(active, n.href) }))} />
      </nav>
    </div>
  );
}
