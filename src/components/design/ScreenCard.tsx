'use client';

import { useRef } from 'react';
import { useVisibleAutoplay } from '@/lib/media';

type ScreenCardProps = {
  url: string;
  video: string;
  label: string;
  videoRef?: (el: HTMLVideoElement | null) => void;
  autoPlay?: boolean;
  className?: string;
};

/**
 * Brand "ScreenCard": a floating window (title bar + URL) holding a screen recording.
 * rashad-brand-system/components/ScreenCard
 */
export function ScreenCard({ url, video, label, videoRef, autoPlay = false, className }: ScreenCardProps) {
  // autoPlay: plays while on screen (not with Data saver or reduced motion).
  const own = useRef<HTMLVideoElement>(null);
  useVisibleAutoplay(own, autoPlay);
  const host = url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
  return (
    <div
      className={`bg-paper-raised flex flex-col overflow-hidden rounded-[var(--radius-card)] shadow-[var(--shadow-card)] ${className ?? ''}`}
    >
      <div className="border-line flex h-8 items-center gap-1.5 border-b px-3" aria-hidden="true">
        <i className="bg-line block size-2.5 rounded-full" />
        <i className="bg-line block size-2.5 rounded-full" />
        <i className="bg-line block size-2.5 rounded-full" />
        <span className="text-ink-muted ms-3 truncate font-mono text-xs">{host}</span>
      </div>
      <video
        ref={(el) => {
          own.current = el;
          videoRef?.(el);
        }}
        muted
        loop
        playsInline
        preload="none"
        // Through the image optimizer: a 640px AVIF/WebP instead of the ~1100px original.
        poster={`/_next/image?url=${encodeURIComponent(`${video}-poster.webp`)}&w=640&q=75`}
        aria-label={label}
        className="block aspect-video w-full object-cover object-top"
      >
        <source src={`${video}.webm`} type="video/webm" />
        <source src={`${video}.mp4`} type="video/mp4" />
      </video>
    </div>
  );
}
