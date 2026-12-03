'use client';

import { useEffect, useRef, useState } from 'react';
import { useDict } from '@/lib/i18n-client';

const btn =
  'tap border-line inline-flex min-h-11 items-center gap-2 rounded-full border px-4 font-mono text-xs uppercase transition-colors [@media(hover:hover)]:hover:border-ink';

/**
 * Under each post: share the link (the phone's share sheet, or copy), share on LinkedIn,
 * or make a quote card image from a sentence the reader selected (the summary otherwise).
 */
export function ShareBar({ title, description, url }: { title: string; description: string; url: string }) {
  const { ui, site, locale } = useDict();
  const t = ui.blog.share;
  const dialogRef = useRef<HTMLDialogElement>(null);
  const selection = useRef('');
  const [card, setCard] = useState<{ url: string; file: File } | null>(null);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState('');

  // Remember the last sentence selected inside the post (tapping a button clears the selection).
  useEffect(() => {
    const onSelect = () => {
      const s = document.getSelection();
      const text = s?.toString().trim().replace(/\s+/g, ' ') ?? '';
      if (text.length >= 12 && s?.anchorNode?.parentElement?.closest('.post-body')) selection.current = text.slice(0, 280);
    };
    document.addEventListener('selectionchange', onSelect);
    return () => document.removeEventListener('selectionchange', onSelect);
  }, []);

  useEffect(() => () => void (card && URL.revokeObjectURL(card.url)), [card]);

  const flash = (text: string) => {
    setToast(text);
    setTimeout(() => setToast(''), 1800);
  };

  const shareLink = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
      } catch {}
      return;
    }
    await navigator.clipboard?.writeText(url);
    flash(t.copied);
  };

  const makeCard = async () => {
    setBusy(true);
    try {
      const { drawCard } = await import('@/lib/share-card');
      const blob = await drawCard({
        quote: selection.current || description,
        title,
        site: site.url.replace(/^https?:\/\//, ''),
        rtl: locale === 'ar',
      });
      const file = new File([blob], `${url.split('/').pop()}-quote.png`, { type: 'image/png' });
      setCard({ url: URL.createObjectURL(blob), file });
      dialogRef.current?.showModal();
    } finally {
      setBusy(false);
    }
  };

  const shareImage = async () => {
    if (!card) return;
    try {
      await navigator.share({ files: [card.file], title, url });
    } catch {}
  };
  const canShareFiles = typeof navigator !== 'undefined' && card && navigator.canShare?.({ files: [card.file] });

  return (
    <section aria-label={t.heading} className="border-line mt-12 border-t pt-6">
      <p className="text-ink-muted font-mono text-xs uppercase">{t.heading}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={shareLink} className={btn}>
          ↗ {t.share}
        </button>
        <a
          href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`}
          target="_blank"
          rel="noopener noreferrer"
          className={btn}
        >
          in {t.linkedin}
        </a>
        <button type="button" onClick={makeCard} disabled={busy} aria-busy={busy} className={`${btn} disabled:opacity-60`}>
          “ {t.card}
        </button>
      </div>
      <p className="text-ink-muted mt-2 text-sm">{t.cardHint}</p>

      <dialog
        ref={dialogRef}
        aria-label={t.card}
        onClick={(e) => e.target === dialogRef.current && dialogRef.current?.close()}
        className="dialog-pop bg-paper-raised text-ink border-line fixed inset-x-0 top-[8dvh] mx-auto w-[min(94vw,44rem)] rounded-[var(--radius-card)] border p-4 shadow-[var(--shadow-card)] backdrop:bg-black/50 md:p-6"
      >
        {card && (
          // eslint-disable-next-line @next/next/no-img-element -- a local blob made in the browser
          <img src={card.url} alt={t.cardAlt} width={1200} height={627} className="border-line h-auto w-full rounded-lg border" />
        )}
        <div className="mt-4 flex flex-wrap gap-2">
          {card && (
            <a href={card.url} download={card.file.name} className={`${btn} bg-ink text-paper border-ink`}>
              ↓ {t.download}
            </a>
          )}
          {canShareFiles && (
            <button type="button" onClick={shareImage} className={btn}>
              ↗ {t.shareImage}
            </button>
          )}
          <button type="button" onClick={() => dialogRef.current?.close()} className={`${btn} ms-auto`}>
            {t.close}
          </button>
        </div>
      </dialog>

      {toast && (
        <p role="status" className="bg-ink text-paper fixed bottom-6 left-1/2 z-[10000] -translate-x-1/2 rounded-full px-4 py-2 text-sm">
          {toast}
        </p>
      )}
    </section>
  );
}
