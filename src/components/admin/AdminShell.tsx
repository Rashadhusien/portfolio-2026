import Link from 'next/link';
import type { ReactNode } from 'react';
import type { Admin } from '@/lib/auth/dal';
import { signOut } from '@/lib/actions/admin-auth';

const NAV = [
  { href: '/admin', label: 'Overview', icon: '◧' },
  { href: '/admin/content', label: 'Content', icon: '▶' },
  { href: '/admin/projects', label: 'Projects', icon: '◆' },
  { href: '/admin/portfolio', label: 'Portfolio', icon: '▦' },
  { href: '/admin/chat', label: 'Chat', icon: '✉' },
  { href: '/admin/settings', label: 'Settings', icon: '⚙' },
];

/**
 * The dashboard frame. Phones: a bottom bar (thumb reach, safe area). md+: a side bar.
 */
export function AdminShell({ admin, active, children }: { admin: Admin; active: string; children: ReactNode }) {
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
              aria-current={active === n.href || (n.href !== '/admin' && active.startsWith(n.href)) ? 'page' : undefined}
              className="flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-semibold aria-[current=page]:bg-ink/10 aria-[current=page]:text-red-ink mouse:hover:bg-ink/5"
            >
              <span aria-hidden>{n.icon}</span>
              {n.label}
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
        {NAV.map((n) => (
          <Link
            key={n.href}
            href={n.href}
            aria-current={active === n.href || (n.href !== '/admin' && active.startsWith(n.href)) ? 'page' : undefined}
            className="flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-xs font-semibold text-ink-muted aria-[current=page]:text-red"
          >
            <span aria-hidden className="text-lg leading-none">
              {n.icon}
            </span>
            {n.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
