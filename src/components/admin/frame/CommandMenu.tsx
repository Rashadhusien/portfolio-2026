'use client';

import { ExternalLink, FileText, Inbox, Map, Moon, PlayCircle, Plus, type LucideIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { searchAction } from '@/lib/actions/admin-search';
import type { SearchHit, SearchResults } from '@/lib/search/repo';
import { toggleTheme } from '@/lib/theme';
import { NAV } from '../nav';
import { CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandSeparator } from '../ui/command';

type Action = { label: string; icon: LucideIcon; hint: string; href?: string; run?: () => void };

const ACTIONS: Action[] = [
  { label: 'New post', icon: Plus, hint: 'write blog article', href: '/admin/blog/new' },
  { label: 'Open the site', icon: ExternalLink, hint: 'public view website', run: () => window.open('/', '_blank', 'noopener') },
  { label: 'Switch light / dark', icon: Moon, hint: 'theme dark mode', run: () => toggleTheme() },
];

const KINDS: { key: keyof SearchResults; label: string; icon: LucideIcon }[] = [
  { key: 'roadmaps', label: 'Roadmaps', icon: Map },
  { key: 'episodes', label: 'Episodes', icon: PlayCircle },
  { key: 'posts', label: 'Posts', icon: FileText },
  { key: 'messages', label: 'Messages', icon: Inbox },
];

const matches = (q: string, ...text: string[]) => {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const hay = text.join(' ').toLowerCase();
  return words.every((w) => hay.includes(w));
};

/** Ctrl+K / ⌘K: go to any page, run a quick action, or find a roadmap, episode, post or message. */
export function CommandMenu({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const router = useRouter();
  const [q, setQ] = useState('');
  const [found, setFound] = useState<{ q: string; results: SearchResults | null } | null>(null);
  const latest = useRef('');

  // Ask the server after a short pause in typing; only the answer to the latest query is kept.
  useEffect(() => {
    const query = q.trim();
    latest.current = query;
    if (query.length < 2) return;
    const t = setTimeout(async () => {
      const results = await searchAction(query).catch(() => null);
      if (latest.current === query) setFound({ q: query, results });
    }, 200);
    return () => clearTimeout(t);
  }, [q]);

  const close = (next: boolean) => {
    onOpenChange(next);
    if (!next) {
      setQ('');
      setFound(null);
    }
  };
  const go = (href: string) => {
    close(false);
    router.push(href);
  };

  const query = q.trim();
  const pages = NAV.filter((n) => !query || matches(query, n.label, n.hint));
  const actions = ACTIONS.filter((a) => !query || matches(query, a.label, a.hint));
  const results = query.length >= 2 && found?.q === query ? found.results : null;
  const searching = query.length >= 2 && found?.q !== query;
  const hits = results ? KINDS.filter((k) => results[k.key].length) : [];

  return (
    <CommandDialog
      open={open}
      onOpenChange={close}
      shouldFilter={false}
      // Phones: at the top, above the keyboard. Larger screens: a little above the middle.
      className="top-[max(1rem,env(safe-area-inset-top))] translate-y-0 sm:top-[15%]" title="Search the dashboard" description="Pages, actions, roadmaps, episodes, posts and messages">
      <CommandInput value={q} onValueChange={setQ} placeholder="Search pages, episodes, posts, messages…" />
      <CommandList className="max-h-[min(28rem,60dvh)]">
        {!searching && !pages.length && !actions.length && !hits.length && <CommandEmpty>Nothing matches “{query}”.</CommandEmpty>}
        {hits.map((k) => (
          <CommandGroup key={k.key} heading={k.label}>
            {results![k.key].map((h: SearchHit) => (
              <CommandItem key={h.id} value={`${k.key}-${h.id}`} onSelect={() => go(h.href)}>
                <k.icon />
                <span className="grid min-w-0">
                  <span className="truncate">{h.title}</span>
                  <span className="text-ink-muted truncate text-xs">{h.sub}</span>
                </span>
              </CommandItem>
            ))}
          </CommandGroup>
        ))}
        {searching && <p className="text-ink-muted px-4 py-3 text-sm">Searching…</p>}
        {hits.length > 0 && <CommandSeparator />}
        {pages.length > 0 && (
          <CommandGroup heading="Go to">
            {pages.map((n) => (
              <CommandItem key={n.href} value={`page-${n.href}`} onSelect={() => go(n.href)}>
                <n.icon /> {n.label}
              </CommandItem>
            ))}
          </CommandGroup>
        )}
        {actions.length > 0 && (
          <CommandGroup heading="Actions">
            {actions.map((a) => (
              <CommandItem
                key={a.label}
                value={`action-${a.label}`}
                onSelect={() => {
                  if (a.href) return go(a.href);
                  close(false);
                  a.run?.();
                }}
              >
                <a.icon /> {a.label}
              </CommandItem>
            ))}
          </CommandGroup>
        )}
      </CommandList>
    </CommandDialog>
  );
}
