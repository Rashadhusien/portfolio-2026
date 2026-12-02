'use client';

import { useEffect, useState } from 'react';
import { openCommandPalette } from '@/components/common/CommandPalette';
import { useDict } from '@/lib/i18n-client';

/** Small "Ctrl K" / "⌘K" chip that opens the command palette. */
export function PaletteButton({ className = '' }: { className?: string }) {
  const { ui } = useDict();
  const [mod, setMod] = useState('Ctrl');
  useEffect(() => {
    if (/Mac|iPhone|iPad/.test(navigator.userAgent)) setTimeout(() => setMod('⌘'), 0);
  }, []);

  return (
    <button
      type="button"
      onClick={openCommandPalette}
      aria-label={ui.palette.open}
      title={ui.palette.open}
      className={`border-ink/30 text-ink-muted hover:border-ink hover:text-ink h-fit cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1 font-mono text-xs transition-colors ${className}`}
    >
      <span aria-hidden="true" className="text-sm leading-none">⌕</span>
      <kbd className="font-mono pointer-coarse:hidden" dir="ltr">
        {mod} K
      </kbd>
    </button>
  );
}
