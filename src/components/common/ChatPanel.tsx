'use client';

import NextLink from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useId, useRef, useState } from 'react';
import { match, type ChatLink, type Faq, type Reply } from '@/lib/chat';
import { gotoSection } from '@/lib/functions';
import { useDict } from '@/lib/i18n-client';
import { lessMotion, matches, MEDIA } from '@/lib/media';

export type ChatPanelProps = { id: string; faq: Faq; onClose: () => void };
type Message = Reply & { from: 'bot' | 'you'; key: number };

/** The FAQ bot window (loaded on first open by <ChatButton>). A sheet on phones, a small window on desktop. */
export function ChatPanel({ id, faq, onClose }: ChatPanelProps) {
  const d = useDict();
  const t = d.ui.chat;
  const titleId = useId();
  const [messages, setMessages] = useState<Message[]>(() => [{ from: 'bot', key: 0, ...faq.greeting(d) }]);
  const [asked, setAsked] = useState<string[]>([]);
  const [typing, setTyping] = useState(false);
  const [text, setText] = useState('');
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const timer = useRef(0);
  const next = useRef(1);

  // Keyboard on desktop: straight into the box. On phones, don't pop the keyboard over the answers.
  useEffect(() => {
    if (matches(MEDIA.hover)) inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.clearTimeout(timer.current);
    };
  }, [onClose]);

  useEffect(() => {
    const log = logRef.current;
    log?.scrollTo({ top: log.scrollHeight, behavior: lessMotion() ? 'auto' : 'smooth' });
  }, [messages, typing]);

  function ask(question: string, entryId?: string) {
    const q = question.trim();
    if (!q || typing) return;
    const entry = entryId ? faq.entries.find((e) => e.id === entryId) : match(faq, q);
    const reply = entry ? entry.answer(d) : faq.fallback(d);
    setMessages((m) => [...m, { from: 'you', key: next.current++, text: q }]);
    if (entry) setAsked((a) => (a.includes(entry.id) ? a : [...a, entry.id]));
    setText('');
    setTyping(true);
    // A short pause reads like a reply; none with less motion.
    timer.current = window.setTimeout(
      () => {
        setMessages((m) => [...m, { from: 'bot', key: next.current++, ...reply }]);
        setTyping(false);
      },
      lessMotion() ? 0 : 450,
    );
  }

  const pathname = usePathname();
  function follow(e: React.MouseEvent, url: string) {
    const [path, hash] = url.split('#');
    // A section on the page we're already on: scroll there instead of reloading.
    if (hash && (path || '/') === pathname) {
      e.preventDefault();
      gotoSection(`#${hash}`);
    }
    onClose();
  }

  const suggestions = [...faq.start, ...faq.entries.map((e) => e.id)]
    .filter((x, i, all) => all.indexOf(x) === i && !asked.includes(x) && x !== 'hello' && x !== 'thanks')
    .slice(0, asked.length ? 3 : 6)
    .map((x) => faq.entries.find((e) => e.id === x)!)
    .filter(Boolean);

  return (
    <section
      id={id}
      role="dialog"
      aria-labelledby={titleId}
      className="chat-panel border-line bg-paper-raised text-ink fixed inset-x-2 bottom-[calc(0.5rem+env(safe-area-inset-bottom))] z-[60] flex max-h-[calc(100dvh-5rem)] flex-col overflow-hidden rounded-2xl border shadow-2xl print:hidden md:inset-x-auto md:end-7 md:bottom-24 md:max-h-[min(38rem,calc(100dvh-8rem))] md:w-[24rem]"
    >
      <header className="border-line flex items-start gap-3 border-b py-3 ps-5 pe-2">
        <div className="min-w-0 flex-1 pt-1">
          <h2 id={titleId} className="text-lg leading-tight font-semibold">
            {t.title}
          </h2>
          <p className="text-ink-muted mt-1 text-sm leading-snug">{t.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={t.close}
          className="hover-surface flex size-11 shrink-0 items-center justify-center rounded-full"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </header>

      <div
        ref={logRef}
        role="log"
        aria-live="polite"
        data-lenis-prevent
        className="flex min-h-40 flex-1 flex-col gap-3 overflow-y-auto overscroll-contain px-4 py-4"
      >
        {messages.map((m) => (
          <div key={m.key} className={m.from === 'you' ? 'flex justify-end' : 'flex flex-col items-start gap-2'}>
            <p
              className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-[0.95rem] leading-relaxed ${
                m.from === 'you' ? 'bg-teal rounded-ee-sm text-white' : 'bg-paper border-line rounded-es-sm border'
              }`}
            >
              {m.text}
            </p>
            {m.links?.length ? (
              <div className="flex max-w-full flex-wrap gap-2">
                {m.links.map((l) => (
                  <ChatAnchor key={l.url + l.label} link={l} onFollow={follow} />
                ))}
              </div>
            ) : null}
          </div>
        ))}
        {typing && (
          <p className="text-ink-muted bg-paper border-line w-fit rounded-2xl rounded-es-sm border px-4 py-2.5 text-sm">
            {t.typing}
          </p>
        )}
      </div>

      {suggestions.length > 0 && (
        <div className="border-line border-t px-4 pt-3">
          <p className="text-ink-muted font-mono text-xs uppercase">{t.suggestions}</p>
          <div className="mt-2 flex gap-2 overflow-x-auto pb-3 md:flex-wrap md:overflow-visible" data-lenis-prevent>
            {suggestions.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => ask(s.q, s.id)}
                className="border-line hover-surface min-h-11 shrink-0 rounded-full border px-4 text-sm"
              >
                {s.q}
              </button>
            ))}
          </div>
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          ask(text);
        }}
        className="border-line flex items-center gap-2 border-t p-3"
      >
        <input
          ref={inputRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={t.placeholder}
          aria-label={t.placeholder}
          maxLength={200}
          enterKeyHint="send"
          className="border-line bg-paper min-h-11 min-w-0 flex-1 rounded-full border px-4 text-base outline-offset-2"
        />
        <button
          type="submit"
          aria-label={t.send}
          disabled={!text.trim() || typing}
          className="bg-red text-on-red flex size-11 shrink-0 items-center justify-center rounded-full disabled:opacity-40"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 rtl:-scale-x-100" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </button>
      </form>
    </section>
  );
}

function ChatAnchor({ link, onFollow }: { link: ChatLink; onFollow: (e: React.MouseEvent, url: string) => void }) {
  const cls = 'border-line hover-surface inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-medium underline-offset-4';
  if (link.url.startsWith('/')) {
    return (
      <NextLink href={link.url} onClick={(e) => onFollow(e, link.url)} className={cls}>
        {link.label}
      </NextLink>
    );
  }
  const external = /^https?:/.test(link.url);
  return (
    <a href={link.url} className={cls} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
      {link.label}
    </a>
  );
}
