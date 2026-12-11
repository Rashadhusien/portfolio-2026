import { Skeleton } from './ui/skeleton';

/** Loading shapes for the dashboard: they match the page that's coming, so nothing jumps when it arrives. */
export function HeaderSkeleton() {
  return (
    <div aria-hidden>
      <Skeleton className="h-9 w-48 md:h-10" />
      <Skeleton className="mt-3 h-4 w-72 max-w-full" />
    </div>
  );
}

export function CardsSkeleton({ n = 4 }: { n?: number }) {
  return (
    <div aria-hidden className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {Array.from({ length: n }, (_, i) => (
        <Skeleton key={i} className="h-28 rounded-2xl" />
      ))}
    </div>
  );
}

export function RowsSkeleton({ n = 6 }: { n?: number }) {
  return (
    <div aria-hidden className="border-line divide-line divide-y rounded-2xl border">
      {Array.from({ length: n }, (_, i) => (
        <div key={i} className="flex items-center gap-3 px-4 py-4">
          <Skeleton className="size-9 shrink-0 rounded-full" />
          <div className="flex-1">
            <Skeleton className="h-4 w-2/5" />
            <Skeleton className="mt-2 h-3 w-4/5" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function FormSkeleton({ n = 5 }: { n?: number }) {
  return (
    <div aria-hidden className="grid gap-5">
      {Array.from({ length: n }, (_, i) => (
        <div key={i}>
          <Skeleton className="h-4 w-28" />
          <Skeleton className={`mt-2 rounded-lg ${i === n - 1 ? 'h-40' : 'h-11'}`} />
        </div>
      ))}
    </div>
  );
}

/** A whole page while it loads. `kind` picks the body: a list, a form/editor, or cards. */
export function PageSkeleton({ kind }: { kind: 'list' | 'form' | 'cards' }) {
  return (
    <div role="status" aria-live="polite" className="grid gap-8">
      <span className="sr-only">Loading…</span>
      <HeaderSkeleton />
      {kind === 'list' && <RowsSkeleton />}
      {kind === 'form' && <FormSkeleton />}
      {kind === 'cards' && (
        <>
          <CardsSkeleton />
          <RowsSkeleton n={4} />
        </>
      )}
    </div>
  );
}
