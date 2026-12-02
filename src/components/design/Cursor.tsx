'use client';

import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { useRef } from 'react';
import { useDict } from '@/lib/i18n-client';

export function Cursor() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { ui } = useDict();

  useGSAP(
    () => {
      const cursor = document.getElementById('cursor') as HTMLDivElement;
      const inner = document.getElementById('inner') as HTMLDivElement;
      if (!cursor || !inner) return;

      const innerX = gsap.quickTo(inner, 'x', {
        duration: 0.65,
        ease: 'power4',
      });
      const innerY = gsap.quickTo(inner, 'y', {
        duration: 0.65,
        ease: 'power4',
      });

      const xCursorTo = gsap.quickTo(cursor, 'x', {
        duration: 0.5,
        ease: 'power4',
      });
      const yCursorTo = gsap.quickTo(cursor, 'y', {
        duration: 0.5,
        ease: 'power4',
      });

      const handleMouseMove = (e: MouseEvent) => {
        xCursorTo(e.clientX + 32);
        yCursorTo(e.clientY + 32);
        innerX(e.clientX + 32);
        innerY(e.clientY + 32);
      };

      document.addEventListener('mousemove', handleMouseMove);
      return () => document.removeEventListener('mousemove', handleMouseMove);
    },
    { scope: containerRef },
  );

  return (
    <div ref={containerRef} className="invisible relative z-99999999 hidden mouse:visible mouse:block">
      <div
        id="cursor"
        className="fixed z-100 h-[2.5rem] w-[6rem] origin-center scale-0 rounded-[var(--radius-cell)] bg-red opacity-0"
      />
      <div
        id="inner"
        className="fixed left-1.5 top-1.5 z-101 flex scale-0 object-center text-on-red opacity-0 font-mono text-sm"
      >
        <div className="flex-center size-7 rounded-[var(--radius-cell)] bg-paper text-ink">
          ⮡
        </div>
        <p className="ps-3.5 pt-0.5">{ui.cursor}</p>
      </div>
    </div>
  );
}
