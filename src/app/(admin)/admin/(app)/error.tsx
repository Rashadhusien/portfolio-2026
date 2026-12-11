'use client';

import { RotateCw, TriangleAlert } from 'lucide-react';
import Link from 'next/link';
import { useEffect } from 'react';

/** A page that failed, inside the frame: what happened, try again, or go back to the Overview. */
export default function DashboardError({ error, retry }: { error: unknown; retry: () => void }) {
  const digest = error instanceof Error && 'digest' in error ? String(error.digest) : undefined;
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <div role="alert" className="mx-auto max-w-lg py-10 text-center">
      <span className="bg-red-soft text-red-ink mx-auto mb-5 flex size-14 items-center justify-center rounded-full">
        <TriangleAlert aria-hidden className="size-7" />
      </span>
      <h1 className="font-display text-3xl font-semibold">This page didn’t load</h1>
      <p className="text-ink-muted mt-3">
        Usually the database took too long or the connection dropped. Nothing you saved before is lost. Try again, and if it keeps happening, the
        server logs have the details{digest ? ' under this code' : ''}.
      </p>
      {digest && <p className="bg-ink/5 mt-3 inline-block rounded px-2 py-1 font-mono text-xs">{digest}</p>}
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={() => retry()} className="bg-red text-on-red inline-flex min-h-11 items-center gap-2 rounded-lg px-4 font-semibold">
          <RotateCw aria-hidden className="size-4" /> Try again
        </button>
        <Link href="/admin" className="border-line inline-flex min-h-11 items-center rounded-lg border px-4 font-semibold mouse:hover:border-red">
          Go to the Overview
        </Link>
      </div>
    </div>
  );
}
