'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { visiblePosts } from '@/content/blog/posts';
import { switchLocalePath } from '@/lib/locale';
import { gotoSection } from '@/lib/functions';
import { useDict } from '@/lib/i18n-client';
import { getLenis } from '@/lib/lenis-store';
import { toggleTheme } from '@/lib/theme';

type Action = { kind: 'go'; url: string } | { kind: 'lang' } | { kind: 'email' } | { kind: 'extra'; id: string };
type Item = { id: string; group: string; label: string; hint?: string; action: Action };

/** Open the palette from anywhere (e.g. a header button). */
export const openCommandPalette = () => window.dispatchEvent(new Event('palette:open'));

/** Extra commands other features register (theme toggle, easter egg), already in the page's language. */
export type PaletteCommand = { id: string; label: string; run: () => void };
// A tiny store (not a bare Map) so the palette re-renders when a command or its label changes.
let extraCommands: PaletteCommand[] = [];
const listeners = new Set<() => void>();
const setCommands = (next: PaletteCommand[]) => {
  extraCommands = next;
  listeners.forEach((l) => l());
};
const subscribeCommands = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};
export function registerPaletteCommand(command: PaletteCommand) {
  setCommands([...extraCommands.filter((c) => c.id !== command.id), command]);
  return () => setCommands(extraCommands.filter((c) => c !== command));
}

// First words that turn the palette into a small terminal (the terminal code loads on first use).
const TERMINAL = new Set(['help', 'ls', 'cat', 'open', 'cd', 'whoami', 'pwd', 'date', 'theme', 'lang', 'echo', 'clear', 'exit', 'sudo']);
type TermLine = { cmd: string; out: string[] };

export function CommandPalette() {
  'use memo'; // compiled by the React Compiler (opt-in, see next.config.ts)
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const [toast, setToast] = useState('');
  const router = useRouter();
  const pathname = usePathname();
  const dict = useDict();
  const { navbarLinks, morePages, works, site, ui, locale, href } = dict;
  const logRef = useRef<HTMLDivElement>(null);
  const [history, setHistory] = useState<TermLine[]>([]);
  const commands = useSyncExternalStore(subscribeCommands, () => extraCommands, () => extraCommands);
  const t = ui.palette;
  const postList = dict.postsLive ?? visiblePosts().map((p) => ({ slug: p.slug, title: p.title[locale] }));

  const close = () => dialogRef.current?.close();

  const go = (url: string) => {
    close();
    if (url.startsWith('#')) gotoSection(url);
    else if (url === href('/')) window.location.href = url; // full load so the home intro runs cleanly
    else router.push(url);
  };

  const firstWord = query.trim().replace(/^[>$]\s*/, '').split(/\s+/)[0].toLowerCase();
  const terminal = /^\s*[>$]/.test(query) || TERMINAL.has(firstWord) || history.length > 0; // stays on until clear / exit / close

  const runTerminal = async (input: string) => {
    const { runCommand } = await import('@/lib/terminal');
    const result = runCommand(input, { ...dict, pathname, posts: postList });
    const effect = result.effect;
    setQuery('');
    if (effect?.kind === 'clear') return setHistory([]);
    setHistory((h) => [...h.slice(-30), { cmd: input.trim(), out: result.lines }]);
    if (effect?.kind === 'go') setTimeout(() => go(effect.url), 400);
    else if (effect?.kind === 'lang') setTimeout(() => (window.location.href = switchLocalePath(locale, pathname)), 400);
    else if (effect?.kind === 'theme') toggleTheme();
  };

  const items = ((): Item[] => {
    if (!open || terminal) return [];
    const list: Item[] = [
      ...[...navbarLinks, ...morePages].map((l) => ({
        id: `page:${l.url}`,
        group: t.pages,
        label: l.label,
        action: { kind: 'go', url: l.url.startsWith('#') ? l.url : href(l.url) } as Action,
      })),
      ...works.map((w) => ({
        id: `work:${w.slug}`,
        group: t.projects,
        label: w.name,
        hint: w.category,
        action: { kind: 'go', url: href(`/work/${w.slug}`) } as Action,
      })),
      ...postList.map((p) => ({
        id: `post:${p.slug}`,
        group: t.posts,
        label: p.title,
        action: { kind: 'go', url: href(`/blog/${p.slug}`) } as Action,
      })),
      { id: 'lang', group: t.actions, label: t.switchLang, action: { kind: 'lang' } },
      { id: 'email', group: t.actions, label: t.copyEmail, hint: site.email, action: { kind: 'email' } },
      ...commands.map(({ id, label }) => ({
        id,
        group: t.actions,
        label,
        action: { kind: 'extra', id } as Action,
      })),
    ];
    const q = query.trim().toLowerCase();
    return q ? list.filter((i) => `${i.label} ${i.hint ?? ''} ${i.group}`.toLowerCase().includes(q)) : list;
  })();

  const run = (item: Item) => {
    const a = item.action;
    if (a.kind === 'go') return go(a.url);
    close();
    if (a.kind === 'lang') window.location.href = switchLocalePath(locale, pathname);
    else if (a.kind === 'email') {
      void navigator.clipboard?.writeText(site.email);
      setToast(t.copied);
      setTimeout(() => setToast(''), 1800);
    } else commands.find((c) => c.id === a.id)?.run();
  };

  // Ctrl/⌘ + K toggles; the custom event opens.
  useEffect(() => {
    const show = () => {
      const d = dialogRef.current;
      if (d && !d.open) d.showModal();
    };
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (dialogRef.current?.open) dialogRef.current.close();
        else show();
      }
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('palette:open', show);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('palette:open', show);
    };
  }, []);

  // Follow the dialog's own open state (Escape and backdrop clicks close it natively).
  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    const observer = new MutationObserver(() => {
      const isOpen = d.open;
      setOpen(isOpen);
      if (isOpen) {
        setQuery('');
        setHistory([]);
        setActive(0);
        getLenis()?.stop();
        inputRef.current?.focus();
      } else {
        getLenis()?.start();
      }
    });
    observer.observe(d, { attributes: true, attributeFilter: ['open'] });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const log = logRef.current;
    if (log) log.scrollTop = log.scrollHeight;
  }, [history]);

  useEffect(() => {
    listRef.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (terminal) {
      if (e.key === 'Enter') {
        e.preventDefault();
        void runTerminal(query);
      }
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((a) => (items.length ? (a + 1) % items.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((a) => (items.length ? (a - 1 + items.length) % items.length : 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (items[active]) run(items[active]);
    }
  };

  return (
    <>
      <dialog
        ref={dialogRef}
        aria-label={t.label}
        onClick={(e) => {
          if (e.target === dialogRef.current) close(); // backdrop click
        }}
        className="dialog-pop bg-paper-raised text-ink border-line fixed inset-x-0 top-[12dvh] mx-auto w-[min(92vw,38rem)] overflow-hidden rounded-[var(--radius-card)] border p-0 shadow-[var(--shadow-card)] backdrop:bg-black/50 backdrop:backdrop-blur-[2px]"
      >
        <div className="border-line flex items-center gap-3 border-b px-5">
          <span aria-hidden="true" className="text-ink-muted font-mono">
            ⌕
          </span>
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            onKeyDown={onKeyDown}
            placeholder={t.placeholder}
            aria-label={t.placeholder}
            role="combobox"
            aria-expanded={!terminal}
            aria-controls={terminal ? 'palette-log' : 'palette-list'}
            aria-activedescendant={!terminal && items[active] ? `palette-${active}` : undefined}
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint={terminal ? 'go' : 'search'}
            className="placeholder:text-ink-muted w-full bg-transparent py-4 text-lg outline-none"
          />
          <kbd className="border-line text-ink-muted rounded border px-1.5 py-0.5 font-mono text-[10px]">ESC</kbd>
        </div>
        {terminal && (
          <div
            id="palette-log"
            ref={logRef}
            role="log"
            aria-label={ui.terminal.label}
            dir="ltr"
            className="max-h-[min(60dvh,26rem)] space-y-3 overflow-y-auto p-4 font-mono text-sm leading-relaxed"
          >
            {history.map((h, i) => (
              <div key={i}>
                <p>
                  <span className="text-teal-ink">~$</span> {h.cmd}
                </p>
                {h.out.map((line, j) => (
                  <p key={j} dir="auto" className="text-ink-muted text-start break-words whitespace-pre-wrap">
                    {line}
                  </p>
                ))}
              </div>
            ))}
            <p className="text-ink-muted" dir="auto">
              {query.trim() ? (
                <>
                  ↵ {ui.terminal.run}: <span className="text-ink">{query.trim()}</span>
                </>
              ) : (
                ui.terminal.hint
              )}
            </p>
          </div>
        )}
        <ul
          id="palette-list"
          ref={listRef}
          role="listbox"
          hidden={terminal}
          className="max-h-[min(60dvh,26rem)] overflow-y-auto p-2"
        >
          {items.length === 0 && <li className="text-ink-muted px-3 py-6 text-center">{t.empty}</li>}
          {items.map((item, i) => (
            <li key={item.id} role="presentation">
              {item.group !== items[i - 1]?.group && (
                <p className="text-ink-muted px-3 pt-3 pb-1 font-mono text-[11px] uppercase">{item.group}</p>
              )}
              <div
                id={`palette-${i}`}
                data-index={i}
                role="option"
                aria-selected={i === active}
                onMouseMove={() => setActive(i)}
                onClick={() => run(item)}
                className={`flex cursor-pointer items-center justify-between gap-4 rounded-lg px-3 py-2.5 ${
                  i === active ? 'bg-ink text-paper' : ''
                }`}
              >
                <span className="truncate font-medium">{item.label}</span>
                {item.hint && (
                  <span className={`shrink-0 font-mono text-xs ${i === active ? 'text-tone-300' : 'text-ink-muted'}`}>
                    {item.hint}
                  </span>
                )}
              </div>
            </li>
          ))}
        </ul>
      </dialog>
      {toast && (
        <p
          role="status"
          className="bg-ink text-paper fixed bottom-6 left-1/2 z-[10000] -translate-x-1/2 rounded-full px-4 py-2 text-sm"
        >
          {toast}
        </p>
      )}
    </>
  );
}
