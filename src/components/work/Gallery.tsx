'use client';

import Image from 'next/image';
import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { useDict } from '@/lib/i18n-client';
import { useSwipe } from '@/lib/swipe';

type Shot = { src: string; kind: 'desktop' | 'mobile' };

/** Real screenshots of a project: desktop shots in a browser frame, phone shots in a phone frame, with a lightbox. */
export function Gallery({ name, url, shots }: { name: string; url: string; shots: Shot[] }) {
  'use memo'; // compiled by the React Compiler (opt-in, see next.config.ts)
  const { ui } = useDict();
  const t = ui.work;
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState<number | null>(null);
  const host = url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
  const alt = (s: Shot) => `${name} — ${s.kind === 'mobile' ? t.shotMobile : t.shotDesktop}`;

  const show = (i: number) => {
    setOpen(i);
    dialogRef.current?.showModal();
  };
  const close = () => dialogRef.current?.close();
  const step = (d: number) => setOpen((i) => (i === null ? i : (i + d + shots.length) % shots.length));

  // Reads the latest `step` without re-subscribing the listeners.
  const onKey = useEffectEvent((e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') step(document.dir === 'rtl' ? -1 : 1);
    if (e.key === 'ArrowLeft') step(document.dir === 'rtl' ? 1 : -1);
  });

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onClose = () => setOpen(null);
    dialog.addEventListener('keydown', onKey);
    dialog.addEventListener('close', onClose);
    return () => {
      dialog.removeEventListener('keydown', onKey);
      dialog.removeEventListener('close', onClose);
    };
  }, []);

  // Phones: swipe to the next shot (towards the reading direction), swipe down to close.
  useSwipe(dialogRef, {
    onLeft: () => step(document.dir === 'rtl' ? -1 : 1),
    onRight: () => step(document.dir === 'rtl' ? 1 : -1),
    onDown: close,
  });

  const desktop = shots.map((s, i) => ({ ...s, i })).filter((s) => s.kind === 'desktop');
  const mobile = shots.map((s, i) => ({ ...s, i })).filter((s) => s.kind === 'mobile');
  const current = open === null ? null : shots[open];

  return (
    <>
      <div className="grid gap-5 md:grid-cols-[1fr_auto] md:items-start">
        <div className="grid gap-5">
          {desktop.map((s) => (
            <button
              key={s.src}
              type="button"
              onClick={() => show(s.i)}
              aria-label={`${t.open}: ${alt(s)}`}
              className="group bg-paper-raised border-line block overflow-hidden rounded-[var(--radius-card)] border text-start shadow-[var(--shadow-card)]"
            >
              <span className="border-line flex h-8 items-center gap-1.5 border-b px-3" aria-hidden="true">
                <i className="bg-line block size-2.5 rounded-full" />
                <i className="bg-line block size-2.5 rounded-full" />
                <i className="bg-line block size-2.5 rounded-full" />
                <span dir="ltr" className="text-ink-muted ms-3 truncate font-mono text-xs">
                  {host}
                </span>
              </span>
              <Image
                src={s.src}
                alt={alt(s)}
                width={1440}
                height={900}
                sizes="(min-width: 768px) 60vw, 100vw"
                className="block w-full transition-transform duration-500 group-hover:scale-[1.015]"
              />
            </button>
          ))}
        </div>
        {mobile.map((s) => (
          <button
            key={s.src}
            type="button"
            onClick={() => show(s.i)}
            aria-label={`${t.open}: ${alt(s)}`}
            className="group bg-ink mx-auto block w-56 rounded-[2.2rem] p-2.5 shadow-[var(--shadow-card)] md:sticky md:top-28 md:w-64"
          >
            <span className="bg-night mx-auto mb-2 block h-1.5 w-16 rounded-full" aria-hidden="true" />
            <Image
              src={s.src}
              alt={alt(s)}
              width={585}
              height={1266}
              sizes="16rem"
              className="block w-full rounded-[1.7rem] transition-transform duration-500 group-hover:scale-[1.02]"
            />
          </button>
        ))}
      </div>

      <dialog
        ref={dialogRef}
        aria-label={current ? alt(current) : t.screens}
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
        className="dialog-pop bg-night/95 m-0 h-dvh max-h-none w-dvw max-w-none p-4 backdrop:bg-black/70 md:p-10"
      >
        {current && (
          <div className="flex size-full flex-col items-center justify-center gap-4">
            <div className="relative flex min-h-0 w-full flex-1 items-center justify-center">
              <Image
                src={current.src}
                alt={alt(current)}
                width={current.kind === 'mobile' ? 585 : 1440}
                height={current.kind === 'mobile' ? 1266 : 900}
                sizes="100vw"
                className="max-h-full w-auto max-w-full touch-pinch-zoom rounded-[var(--radius-card)] object-contain"
              />
            </div>
            <div className="text-paper flex items-center gap-3">
              <button type="button" onClick={() => step(-1)} className="border-night-line hover:bg-night-raised min-h-11 rounded-full border px-4 py-2 text-sm">
                {t.prev}
              </button>
              <span className="font-mono text-sm" dir="ltr">
                {(open ?? 0) + 1} / {shots.length}
              </span>
              <button type="button" onClick={() => step(1)} className="border-night-line hover:bg-night-raised min-h-11 rounded-full border px-4 py-2 text-sm">
                {t.nextShot}
              </button>
              <button type="button" onClick={close} className="bg-red text-on-red ms-4 min-h-11 rounded-full px-4 py-2 text-sm font-semibold" autoFocus>
                {t.close} ✕
              </button>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
