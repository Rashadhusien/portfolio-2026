import { SearchX } from 'lucide-react';
import Link from 'next/link';

export default function DashboardNotFound() {
  return (
    <div className="mx-auto max-w-lg py-10 text-center">
      <span className="bg-ink/5 text-ink-muted mx-auto mb-5 flex size-14 items-center justify-center rounded-full">
        <SearchX aria-hidden className="size-7" />
      </span>
      <h1 className="font-display text-3xl font-semibold">Not here</h1>
      <p className="text-ink-muted mt-3">This page doesn’t exist, or what it showed was deleted. Ctrl+K finds anything in the dashboard.</p>
      <Link href="/admin" className="bg-red text-on-red mt-6 inline-flex min-h-11 items-center rounded-lg px-4 font-semibold">
        Go to the Overview
      </Link>
    </div>
  );
}
