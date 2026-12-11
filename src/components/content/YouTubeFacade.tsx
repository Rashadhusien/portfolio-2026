'use client';

import { useState } from 'react';
import { thumb } from '@/lib/content/view';

/**
 * A picture with a play button; YouTube (privacy mode) loads only after a tap,
 * so the page stays light on phones.
 */
export function YouTubeFacade({ id, title, playLabel, vertical = false }: { id: string; title: string; playLabel: string; vertical?: boolean }) {
  const [playing, setPlaying] = useState(false);
  const box = vertical ? 'mx-auto aspect-[9/16] w-full max-w-sm' : 'aspect-video w-full';

  if (playing) {
    return (
      <iframe
        className={`${box} rounded-[var(--radius-card)] bg-night`}
        src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1`}
        title={title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
      />
    );
  }
  return (
    <button
      type="button"
      onClick={() => setPlaying(true)}
      aria-label={`${playLabel}: ${title}`}
      className={`${box} group relative block overflow-hidden rounded-[var(--radius-card)] bg-night`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- YouTube's own thumbnail, already sized */}
      <img src={thumb(id)} alt="" loading="lazy" decoding="async" className="size-full object-cover opacity-90" />
      <span className="bg-red text-on-red absolute inset-0 m-auto grid size-16 place-items-center rounded-full text-2xl shadow-[var(--shadow-card)] transition-transform mouse:group-hover:scale-110">
        ▶
      </span>
    </button>
  );
}
