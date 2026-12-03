'use client';

import { useEffect } from 'react';
import { registerPaletteCommand } from '@/components/common/CommandPalette';
import { useDict } from '@/lib/i18n-client';
import { toggleTheme, useSiteTheme } from '@/lib/theme';
import { MEDIA, setLessMotion, useLessMotion, useMedia } from '@/lib/media';

/** Sun / moon switch between the paper and ink themes. */
export function ThemeToggle({ className = '' }: { className?: string }) {
  const theme = useSiteTheme();
  const { ui } = useDict();
  const label = theme === 'dark' ? ui.theme.toLight : ui.theme.toDark;

  return (
    <button
      type="button"
      onClick={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        toggleTheme({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
      }}
      aria-label={label}
      title={label}
      className={`size-8 cursor-pointer place-items-center rounded-full border transition-colors ${className}`}
    >
      {theme === 'dark' ? (
        <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <circle cx="12" cy="12" r="4.5" />
          <path
            d="M12 2v2.5M12 19.5V22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M2 12h2.5M19.5 12H22M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"
            strokeLinecap="round"
          />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" strokeLinejoin="round" />
        </svg>
      )}
    </button>
  );
}

/** Adds "switch theme" to the command palette (mounted once, in AppShell). */
export function ThemeCommand() {
  const label = useDict().ui.theme.command;
  useEffect(() => registerPaletteCommand({ id: 'theme', label, run: () => toggleTheme() }), [label]);
  return null;
}

/** Adds "turn animations down / back on" to the command palette (mounted once, in AppShell). */
export function MotionCommand() {
  const { ui } = useDict();
  const less = useLessMotion();
  // When the device itself asks for less motion, that wins: no switch to offer.
  const system = useMedia(MEDIA.reducedMotion);
  const label = less ? ui.motion.more : ui.motion.less;
  useEffect(() => {
    if (system) return;
    return registerPaletteCommand({ id: 'motion', label, run: () => setLessMotion(!less) });
  }, [label, less, system]);
  return null;
}
