'use client';

import { Ellipsis, Search } from 'lucide-react';
import { FlashToast } from '../FlashToast';
import { TrashUndo } from '../TrashUndo';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Suspense, useCallback, useEffect, useState, type ReactNode } from 'react';
import { NAV, isCurrent } from '../nav';
import { Separator } from '../ui/separator';
import { SidebarInset, SidebarProvider, SidebarTrigger, useSidebar } from '../ui/sidebar';
import { AppSidebar, type FrameAdmin } from './AppSidebar';
import { CommandMenu } from './CommandMenu';
import { CrumbsProvider, HeaderCrumbs } from './crumbs';

/** Phones: the four most used pages in thumb reach, and "More" for the full sidebar. */
function BottomBar({ unread }: { unread: number }) {
  const path = usePathname();
  const { openMobile, setOpenMobile } = useSidebar();
  const inBar = NAV.filter((n) => n.bar);
  const elsewhere = !inBar.some((n) => isCurrent(path, n.href));
  const tab = 'relative flex min-h-14 flex-1 flex-col items-center justify-center gap-1 text-xs font-semibold text-ink-muted aria-[current=page]:text-red';
  return (
    <nav aria-label="Dashboard" className="bg-paper-raised border-line fixed inset-x-0 bottom-0 z-30 flex border-t pb-[env(safe-area-inset-bottom)] md:hidden">
      {inBar.map((n) => (
        <Link key={n.href} href={n.href} aria-current={isCurrent(path, n.href) ? 'page' : undefined} className={tab}>
          <n.icon aria-hidden className="size-5" />
          {n.short ?? n.label}
          {n.href === '/admin/inbox' && unread > 0 && (
            <span className="bg-red text-on-red absolute start-[calc(50%+0.35rem)] top-1.5 min-w-4 rounded-full px-1 text-center font-mono text-[0.65rem] leading-4">
              {unread > 99 ? '99+' : unread}
              <span className="sr-only"> new</span>
            </span>
          )}
        </Link>
      ))}
      <button type="button" onClick={() => setOpenMobile(!openMobile)} aria-expanded={openMobile} aria-current={elsewhere ? 'page' : undefined} className={tab}>
        <Ellipsis aria-hidden className="size-5" />
        More
      </button>
    </nav>
  );
}

/**
 * The dashboard's frame: sidebar, a header with breadcrumbs and search, the page, and on phones a bottom bar.
 * Ctrl+K / ⌘K opens the search from anywhere.
 */
export function AdminFrame({ admin, unread, defaultOpen, children }: { admin: FrameAdmin; unread: number; defaultOpen: boolean; children: ReactNode }) {
  return (
    <SidebarProvider defaultOpen={defaultOpen}>
      <Frame admin={admin} unread={unread}>
        {children}
      </Frame>
      <Suspense fallback={null}>
        <TrashUndo />
        <FlashToast />
      </Suspense>
    </SidebarProvider>
  );
}

function Frame({ admin, unread, children }: { admin: FrameAdmin; unread: number; children: ReactNode }) {
  const [search, setSearch] = useState(false);
  const { setOpenMobile } = useSidebar();
  // The search replaces the phone's sheet rather than opening on top of it.
  const openSearch = useCallback(
    (open: boolean) => {
      if (open) setOpenMobile(false);
      setSearch(open);
    },
    [setOpenMobile],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey) && !e.defaultPrevented) {
        e.preventDefault();
        setSearch((s) => {
          if (!s) setOpenMobile(false);
          return !s;
        });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [setOpenMobile]);

  return (
    <>
      <CrumbsProvider>
        <a href="#content" className="bg-red text-on-red sr-only z-50 rounded-lg px-4 py-3 font-semibold focus:not-sr-only focus:fixed focus:start-3 focus:top-3">
          Skip to the page
        </a>
        <AppSidebar admin={admin} unread={unread} />
        <SidebarInset>
          <header className="bg-paper/90 border-line sticky top-0 z-20 flex items-center gap-2 border-b px-3 pt-[env(safe-area-inset-top)] backdrop-blur md:px-4">
            <div className="flex min-h-14 w-full min-w-0 items-center gap-2">
              <SidebarTrigger className="hidden md:inline-flex" />
              <Separator orientation="vertical" className="me-1 hidden data-[orientation=vertical]:h-5 md:block" />
              <HeaderCrumbs />
              <button
                type="button"
                onClick={() => openSearch(true)}
                className="border-line text-ink-muted ms-auto flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded-lg border px-3 text-sm mouse:hover:border-red"
              >
                <Search aria-hidden className="size-4" />
                <span className="sr-only md:not-sr-only">Search</span>
                <kbd className="bg-ink/5 hidden rounded px-1.5 font-mono text-xs lg:inline">Ctrl K</kbd>
              </button>
            </div>
          </header>
          <div id="content" className="mx-auto w-full max-w-5xl flex-1 px-4 pt-6 pb-[calc(5.5rem+env(safe-area-inset-bottom))] md:px-8 md:pt-10 md:pb-12">
            {children}
          </div>
        </SidebarInset>
        <BottomBar unread={unread} />
        <CommandMenu open={search} onOpenChange={openSearch} />
      </CrumbsProvider>
    </>
  );
}
