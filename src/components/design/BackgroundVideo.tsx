'use client';

import { useRef } from 'react';
import { useVisibleAutoplay } from '@/lib/media';

/** A muted, looping background video that plays only while on screen (never with Data saver or less motion). */
export function BackgroundVideo({ src, className }: { src: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useVisibleAutoplay(ref);
  return <video ref={ref} className={className} src={src} preload="none" muted aria-hidden="true" loop playsInline />;
}
