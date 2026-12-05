'use client';

import NextLink from 'next/link';
import { useEffect } from 'react';
import { RHMark } from '@/components/design/RHMark';
import { useDict } from '@/lib/i18n-client';

/**
 * Direction-aware header. Once you have scrolled past the first screen, the floating
 * buttons (menu: `.scroll-hide`) slide away while you scroll down and come back as soon as
 * you scroll up, together with a small "home" R button. A red hairline at the very top
 * shows how far down the page you are (CSS scroll-driven animation, no JS).
 *
 * This component only writes two attributes on <html>; CSS (globals.css, "Scroll header")
 * does the motion, so nothing is measured or re-rendered while scrolling.
 */
export function ScrollHeader() {
  const { ui, href } = useDict();

  useEffect(() => {
    const root = document.documentElement;
    let last = window.scrollY;
    let frame = 0;

    const update = () => {
      frame = 0;
      const y = window.scrollY;
      root.dataset.scrolled = y > window.innerHeight * 0.6 ? '1' : '0';
      // A few pixels of slack so a shaky thumb doesn't flip it back and forth.
      if (Math.abs(y - last) > 6) {
        root.dataset.scrollDir = y > last ? 'down' : 'up';
        last = y;
      }
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(frame);
      delete root.dataset.scrolled;
      delete root.dataset.scrollDir;
    };
  }, []);

  return (
    <>
      <span aria-hidden="true" className="scroll-progress bg-red pointer-events-none fixed inset-x-0 top-0 z-40 h-0.5" />
      <NextLink
        href={href('/')}
        aria-label={ui.nav.home}
        className="scroll-pill bg-paper-raised border-line fixed top-[calc(1.75rem+env(safe-area-inset-top))] start-[calc(1.75rem+max(env(safe-area-inset-left),env(safe-area-inset-right)))] z-20 grid size-14 place-items-center rounded-full border shadow-[var(--shadow-card)] lg:size-[4.5rem]"
      >
        <RHMark className="size-7 lg:size-9" />
      </NextLink>
    </>
  );
}
