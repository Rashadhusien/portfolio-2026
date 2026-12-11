'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from './ui/sheet';

type Item = { href: string; label: string; icon: string; current: boolean };

/** Phones: the dashboard pages that don't fit in the bottom bar, in a sheet from the bottom. */
export function MoreMenu({ items }: { items: Item[] }) {
  const [open, setOpen] = useState(false);
  const current = items.some((i) => i.current);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        aria-current={current ? 'page' : undefined}
        className="text-ink-muted flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-xs font-semibold aria-[current=page]:text-red"
      >
        <span aria-hidden className="text-lg leading-none">
          ⋯
        </span>
        More
      </SheetTrigger>
      <SheetContent side="bottom" className="rounded-t-2xl pb-[calc(1rem+env(safe-area-inset-bottom))]">
        <SheetHeader>
          <SheetTitle>More</SheetTitle>
          <SheetDescription className="sr-only">Other dashboard pages</SheetDescription>
        </SheetHeader>
        <nav aria-label="More pages" className="grid gap-1 px-4">
          {items.map((i) => (
            <Link
              key={i.href}
              href={i.href}
              onClick={() => setOpen(false)}
              aria-current={i.current ? 'page' : undefined}
              className="flex min-h-12 items-center gap-3 rounded-lg px-3 font-semibold aria-[current=page]:bg-ink/10 aria-[current=page]:text-red-ink"
            >
              <span aria-hidden>{i.icon}</span>
              {i.label}
            </Link>
          ))}
        </nav>
      </SheetContent>
    </Sheet>
  );
}
