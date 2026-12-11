'use client';

import { RotateCw, TriangleAlert } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useTransition } from 'react';

/** One part of a page that couldn't load. The rest of the page still works; "Try again" reloads the data. */
export function SectionError({ what }: { what: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <div role="alert" className="border-red/40 bg-red-soft text-ink flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4 text-sm">
      <p className="flex items-center gap-2">
        <TriangleAlert aria-hidden className="text-red-ink size-4 shrink-0" />
        Couldn’t load {what}.
      </p>
      <button
        type="button"
        disabled={pending}
        onClick={() => start(() => router.refresh())}
        className="border-line bg-paper-raised inline-flex min-h-11 items-center gap-2 rounded-lg border px-3 font-semibold disabled:opacity-60 mouse:hover:border-red"
      >
        <RotateCw aria-hidden className={`size-4 ${pending ? 'animate-spin' : ''}`} /> Try again
      </button>
    </div>
  );
}
