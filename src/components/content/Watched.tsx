'use client';

import Link from 'next/link';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { readLast, readWatched, setLast, setWatched, type LastSeen } from './watch-store';

const noop = () => () => {};

/** Episode page: remembers it as the last one seen, and toggles "watched". */
export function WatchedButton({ id, last, labels }: { id: string; last: LastSeen; labels: { mark: string; unmark: string } }) {
  const initial = useSyncExternalStore(noop, () => readWatched().has(id), () => false);
  const [on, setOn] = useState<boolean | null>(null);
  const watched = on ?? initial;
  useEffect(() => setLast(last), [last]);
  return (
    <button
      type="button"
      aria-pressed={watched}
      onClick={() => {
        setWatched(id, !watched);
        setOn(!watched);
      }}
      className="border-line aria-pressed:bg-teal aria-pressed:border-teal min-h-12 rounded-full border px-5 font-semibold aria-pressed:text-white mouse:hover:border-ink"
    >
      {watched ? labels.unmark : labels.mark}
    </button>
  );
}

/** Roadmap page: puts data-watched on the episodes this visitor marked. */
export function WatchedMarks() {
  useEffect(() => {
    const seen = readWatched();
    document.querySelectorAll<HTMLElement>('[data-episode]').forEach((el) => {
      if (seen.has(el.dataset.episode!)) el.dataset.watched = 'true';
    });
  }, []);
  return null;
}

/** /content: "continue where you stopped", only for visitors who watched something. */
export function ContinueCard({ label }: { label: string }) {
  const last = useSyncExternalStore(noop, () => JSON.stringify(readLast()), () => 'null');
  const v = JSON.parse(last) as LastSeen | null;
  if (!v) return null;
  return (
    <Link
      href={v.href}
      className="bg-mustard-soft text-ink mt-8 flex min-h-14 items-center justify-between gap-4 rounded-[var(--radius-card)] px-5 py-4"
    >
      <span>
        <span className="block font-mono text-xs uppercase">{label}</span>
        <span className="font-semibold">{v.title}</span>
        <span className="text-ink-muted"> · {v.roadmap}</span>
      </span>
      <span aria-hidden className="text-xl rtl:-scale-x-100">
        →
      </span>
    </Link>
  );
}
