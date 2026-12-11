'use client';

import { History, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from './ui/button';

type Stored<T> = { value: T; at: number };
const PREFIX = 'admin:draft:';
const WEEK = 7 * 24 * 3600 * 1000;

function load<T>(key: string): Stored<T> | null {
  try {
    const s = JSON.parse(localStorage.getItem(PREFIX + key) ?? 'null') as Stored<T> | null;
    if (!s || typeof s.at !== 'number' || Date.now() - s.at > WEEK) return null;
    return s;
  } catch {
    return null;
  }
}

/**
 * Keeps a copy of unsaved text in this browser every few seconds, so a closed tab or a crash loses
 * nothing. When the page opens and a copy differs from what's saved, it offers to bring it back.
 * The copy goes once the text is saved (or matches the saved text again).
 */
export function useLocalDraft<T>(key: string, value: T, saved: T, restore: (v: T) => void) {
  const now = JSON.stringify(value);
  const base = JSON.stringify(saved);
  const [offer, setOffer] = useState<Stored<T> | null>(null);

  // Once, on open: a copy that isn't what's saved is worth offering.
  useEffect(() => {
    const s = load<T>(key);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reads localStorage once after mount
    if (s && JSON.stringify(s.value) !== base) setOffer(s);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only on open
  }, [key]);

  useEffect(() => {
    if (offer) return; // don't overwrite the copy before you decide
    if (now === base) {
      try {
        localStorage.removeItem(PREFIX + key);
      } catch {}
      return;
    }
    const t = setTimeout(() => {
      try {
        localStorage.setItem(PREFIX + key, JSON.stringify({ value, at: Date.now() }));
      } catch {}
    }, 2000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `now` stands for value
  }, [key, now, base, offer]);

  const banner = offer ? (
    <div role="alert" className="bg-mustard-soft text-ink flex flex-wrap items-center gap-3 rounded-xl p-3 text-sm">
      <History aria-hidden className="size-5 shrink-0" />
      <span className="min-w-0 flex-1">
        There’s a copy that wasn’t saved, from{' '}
        <time dateTime={new Date(offer.at).toISOString()}>{new Date(offer.at).toLocaleString()}</time>. Bring it back?
      </span>
      <Button
        type="button"
        size="lg"
        onClick={() => {
          restore(offer.value);
          setOffer(null);
        }}
      >
        Restore it
      </Button>
      <Button
        type="button"
        size="lg"
        variant="ghost"
        onClick={() => {
          try {
            localStorage.removeItem(PREFIX + key);
          } catch {}
          setOffer(null);
        }}
      >
        <X /> Throw it away
      </Button>
    </div>
  ) : null;

  return { banner };
}
