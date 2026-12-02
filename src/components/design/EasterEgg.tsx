'use client';

import { useEffect, useRef, useState } from 'react';
import { registerPaletteCommand } from '@/components/common/CommandPalette';
import { LifeGrid, type LifeGridController } from '@/components/design/LifeGrid';
import { getDict } from '@/lib/dict';
import { useDict } from '@/lib/i18n-client';
import { getLenis } from '@/lib/lenis-store';

const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];

/** ↑↑↓↓←→←→BA (or the command palette) turns the whole screen into a Game of Life. */
export function EasterEgg() {
  const { ui } = useDict();
  const t = ui.egg;
  const [open, setOpen] = useState(false);
  const life = useRef<LifeGridController>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let pos = 0;
    const onKey = (e: KeyboardEvent) => {
      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      pos = key === KONAMI[pos] ? pos + 1 : key === KONAMI[0] ? 1 : 0;
      if (pos === KONAMI.length) {
        pos = 0;
        setOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    const unregister = registerPaletteCommand('egg', (locale) => ({
      id: 'egg',
      label: getDict(locale).ui.egg.command,
      run: () => setOpen(true),
    }));
    return () => {
      window.removeEventListener('keydown', onKey);
      unregister();
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    getLenis()?.stop();
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      getLenis()?.start();
    };
  }, [open]);

  if (!open) return null;

  return (
    <div role="dialog" aria-modal="true" aria-label={t.title} className="bg-night text-paper fixed inset-0 z-[10001]">
      <LifeGrid theme="ink" density={0.22} fps={10} interactive controllerRef={life} className="absolute inset-0 size-full" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col items-start gap-4 bg-gradient-to-t from-black/80 to-transparent p-6 pt-24 md:p-12 md:pt-32">
        <p className="heading-2 font-display font-semibold">{t.title}</p>
        <p className="text-tone-300 max-w-xl leading-relaxed">{t.text}</p>
        <div className="pointer-events-auto flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => life.current?.clear()}
            className="border-tone-600 hover:bg-paper hover:text-ink rounded-full border px-4 py-2 font-mono text-xs uppercase transition-colors"
          >
            {ui.footer.life.clear}
          </button>
          <button
            type="button"
            onClick={() => life.current?.randomize()}
            className="border-tone-600 hover:bg-paper hover:text-ink rounded-full border px-4 py-2 font-mono text-xs uppercase transition-colors"
          >
            {ui.footer.life.random}
          </button>
          <button
            ref={closeRef}
            type="button"
            onClick={() => setOpen(false)}
            className="bg-red text-on-red rounded-full px-5 py-2 text-sm font-semibold"
          >
            {t.close} · Esc
          </button>
        </div>
      </div>
    </div>
  );
}
