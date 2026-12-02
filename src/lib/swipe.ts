'use client';

import { useEffect, useEffectEvent, type RefObject } from 'react';

type SwipeHandlers = {
  /** Finger moved towards the left / right edge of the screen (physical directions). */
  onLeft?: () => void;
  onRight?: () => void;
  onDown?: () => void;
};

const MIN_DISTANCE = 50; // px
const MAX_TIME = 600; // ms: slower drags are scrolling or reading, not a swipe

/**
 * Touch swipes on an element. Uses passive touch events, so vertical scrolling
 * inside the element keeps working; a swipe only counts when it is clearly one direction.
 */
export function useSwipe(ref: RefObject<HTMLElement | null>, handlers: SwipeHandlers) {
  // Always calls the latest handlers without re-adding the touch listeners.
  const swipe = useEffectEvent((dir: 'left' | 'right' | 'down') =>
    (dir === 'left' ? handlers.onLeft : dir === 'right' ? handlers.onRight : handlers.onDown)?.(),
  );

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let start: { x: number; y: number; t: number } | null = null;

    const onStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return (start = null); // pinch: leave it to the browser
      const p = e.touches[0];
      start = { x: p.clientX, y: p.clientY, t: e.timeStamp };
    };
    const onEnd = (e: TouchEvent) => {
      if (!start) return;
      const p = e.changedTouches[0];
      const dx = p.clientX - start.x;
      const dy = p.clientY - start.y;
      const quick = e.timeStamp - start.t < MAX_TIME;
      start = null;
      if (!quick) return;
      if (Math.abs(dx) > MIN_DISTANCE && Math.abs(dx) > Math.abs(dy) * 1.5) {
        swipe(dx > 0 ? 'right' : 'left');
      } else if (dy > MIN_DISTANCE && dy > Math.abs(dx) * 1.5) {
        swipe('down');
      }
    };

    el.addEventListener('touchstart', onStart, { passive: true });
    el.addEventListener('touchend', onEnd, { passive: true });
    return () => {
      el.removeEventListener('touchstart', onStart);
      el.removeEventListener('touchend', onEnd);
    };
  }, [ref]);
}
