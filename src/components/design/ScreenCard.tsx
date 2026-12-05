'use client';

import Image from 'next/image';
import { useRef } from 'react';
import { useVisibleAutoplay } from '@/lib/media';

type ScreenCardProps = {
  url: string;
  /** The still: a real screenshot (see workCover). */
  cover: string;
  /** Path without extension (.webm / .mp4). Only the open project page passes it: lists show the still. */
  video?: string;
  label: string;
  /** Image `sizes`, mobile first. */
  sizes?: string;
  className?: string;
};

/**
 * Brand "ScreenCard": a floating window (title bar + URL) holding the project.
 * Lists show a light screenshot; the project page plays the screen recording over it.
 * rashad-brand-system/components/ScreenCard
 */
export function ScreenCard({ url, cover, video, label, sizes = '100vw', className }: ScreenCardProps) {
  // Plays while on screen (not with Data saver or less motion); the screenshot shows until then.
  const ref = useRef<HTMLVideoElement>(null);
  useVisibleAutoplay(ref, Boolean(video));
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
      {video ? (
        <video
          ref={ref}
          muted
          loop
          playsInline
          preload="none"
          // Through the image optimizer: a 1080px AVIF/WebP of the screenshot until the video plays.
          poster={`/_next/image?url=${encodeURIComponent(cover)}&w=1080&q=75`}
          aria-label={label}
          className="block aspect-video w-full object-cover object-top"
        >
          <source src={`${video}.webm`} type="video/webm" />
          <source src={`${video}.mp4`} type="video/mp4" />
        </video>
      ) : (
        <div className="relative aspect-video w-full">
          <Image src={cover} alt={label} fill sizes={sizes} className="object-cover object-top" />
        </div>
      )}
    </div>
  );
}
