'use client';

import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { useRef, useState } from 'react';
import { useDict } from '@/lib/i18n-client';
import { lessMotion } from '@/lib/media';

type Kind = 'view' | 'read' | 'watch' | 'search';
const ICON: Record<Kind, string> = { view: '⮡', read: '→', watch: '▶', search: '⌘K' };
const IDLE_MS = 2500;

/**
 * Custom cursor for mouse users (hidden on touch screens). It shows a label over anything
 * marked `data-cursor="view|read|watch"` (works in Server Components: it's just an attribute),
 * and once per visit, after the mouse rests for a moment, a hint that ⌘K / Ctrl K searches the site.
 */
export function Cursor() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { ui } = useDict();
  const [kind, setKind] = useState<Kind>('view');
  const [isMac, setIsMac] = useState(true);

  useGSAP(
    () => {
      const cursor = document.getElementById('cursor') as HTMLDivElement;
      const inner = document.getElementById('inner') as HTMLDivElement;
      if (!cursor || !inner || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
      setTimeout(() => setIsMac(/Mac|iPhone|iPad/.test(navigator.platform)), 0);

      const opts = { duration: 0.65, ease: 'power4' };
      const innerX = gsap.quickTo(inner, 'x', opts);
      const innerY = gsap.quickTo(inner, 'y', opts);
      const xCursorTo = gsap.quickTo(cursor, 'x', { ...opts, duration: 0.5 });
      const yCursorTo = gsap.quickTo(cursor, 'y', { ...opts, duration: 0.5 });

      let shown = false;
      const show = (next: Kind) => {
        setKind(next);
        if (shown) return;
        shown = true;
        gsap.to([cursor, inner], { scale: 1, opacity: 1, duration: 0.25 });
      };
      const hide = () => {
        if (!shown) return;
        shown = false;
        gsap.to([cursor, inner], { scale: 0, opacity: 0, duration: 0.25 });
      };

      // The search hint: once per visit, after the mouse rests, never over a labelled target.
      let hinted = sessionStorage.getItem('cursor-hint') === '1';
      let idle = 0;
      let overTarget = false;

      const onMove = (e: MouseEvent) => {
        xCursorTo(e.clientX + 32);
        yCursorTo(e.clientY + 32);
        innerX(e.clientX + 32);
        innerY(e.clientY + 32);
        const target = (e.target as Element | null)?.closest<HTMLElement>('[data-cursor]');
        overTarget = Boolean(target);
        if (target) show((target.dataset.cursor as Kind) || 'view');
        else hide();

        window.clearTimeout(idle);
        if (!hinted && !overTarget && !lessMotion()) {
          idle = window.setTimeout(() => {
            hinted = true;
            sessionStorage.setItem('cursor-hint', '1');
            show('search');
            window.setTimeout(() => !overTarget && hide(), 2200);
          }, IDLE_MS);
        }
      };
      const onLeave = () => hide();

      document.addEventListener('mousemove', onMove, { passive: true });
      document.documentElement.addEventListener('mouseleave', onLeave);
      return () => {
        window.clearTimeout(idle);
        document.removeEventListener('mousemove', onMove);
        document.documentElement.removeEventListener('mouseleave', onLeave);
      };
    },
    { scope: containerRef },
  );

  const icon = kind === 'search' ? (isMac ? '⌘K' : 'Ctrl K') : ICON[kind];

  return (
    <div ref={containerRef} aria-hidden="true" className="invisible relative z-99999999 hidden mouse:visible mouse:block">
      <div
        id="cursor"
        className={`fixed z-100 h-[2.5rem] origin-center scale-0 rounded-[var(--radius-cell)] bg-red opacity-0 ${
          kind === 'search' ? 'w-[8.5rem]' : 'w-[6rem]'
        }`}
      />
      <div
        id="inner"
        className="fixed left-1.5 top-1.5 z-101 flex scale-0 object-center text-on-red opacity-0 font-mono text-sm"
      >
        <div className="flex-center h-7 min-w-7 rounded-[var(--radius-cell)] bg-paper px-1 text-ink">
          {/* The "read" arrow points the reading direction */}
          <span className={kind === 'read' ? 'rtl:-scale-x-100' : undefined}>{icon}</span>
        </div>
        <p className="ps-3.5 pt-0.5">{ui.cursor[kind]}</p>
      </div>
    </div>
  );
}
