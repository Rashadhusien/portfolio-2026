'use client';

import { useCallback, useRef, useState, type ComponentType } from 'react';
import type { Faq } from '@/lib/chat';
import { useDict } from '@/lib/i18n-client';
import type { ChatPanelProps } from './ChatPanel';

type Loaded = { Panel: ComponentType<ChatPanelProps>; faq: Faq };

const PANEL_ID = 'faq-chat';

/**
 * The round chat button in the bottom corner. Only the button ships with the page: the window
 * and the questions load the first time someone opens it (or hovers / focuses it, to be ready).
 */
export function ChatButton() {
  const d = useDict();
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const loading = useRef<Promise<void> | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const ar = d.locale === 'ar';
  const faqLive = d.faqLive;

  const load = useCallback(() => {
    loading.current ??= Promise.all([
      import('./ChatPanel'),
      ar ? import('@/lib/faq.ar') : import('@/lib/faq'),
      import('@/lib/faq-settings/apply'),
    ]).then(([panel, faq, apply]) => setLoaded({ Panel: panel.ChatPanel, faq: apply.applyFaq(faq.faq, faqLive) }));
    return loading.current;
  }, [ar, faqLive]);

  const close = useCallback(() => {
    setOpen(false);
    buttonRef.current?.focus();
  }, []);

  const { Panel, faq } = loaded ?? {};

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        aria-label={open ? d.ui.chat.close : d.ui.chat.open}
        aria-expanded={open}
        aria-controls={open ? PANEL_ID : undefined}
        onPointerEnter={() => void load()}
        onFocus={() => void load()}
        onClick={() => {
          void load();
          setOpen((v) => !v);
        }}
        className="chat-fab bg-teal fixed text-white end-[calc(1rem+max(env(safe-area-inset-left),env(safe-area-inset-right)))] bottom-[calc(1rem+env(safe-area-inset-bottom))] z-40 flex size-14 items-center justify-center rounded-full shadow-lg print:hidden md:end-7 md:bottom-7"
      >
        {open ? (
          <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        ) : (
          <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
            <path d="M4 5h16v11H9l-5 4z" />
            <path d="M8.5 10.5h.01M12 10.5h.01M15.5 10.5h.01" strokeLinecap="round" strokeWidth="2.6" />
          </svg>
        )}
      </button>
      {open && Panel && faq && <Panel id={PANEL_ID} faq={faq} onClose={close} />}
    </>
  );
}
