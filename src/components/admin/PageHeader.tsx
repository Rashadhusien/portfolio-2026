import type { ReactNode } from 'react';

/** Every dashboard page starts with this: the title, a line about it, and the page's buttons in the same place. */
export function PageHeader({ title, description, actions }: { title: ReactNode; description?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 className="font-display text-3xl font-semibold text-balance md:text-4xl">{title}</h1>
        {description && <p className="text-ink-muted mt-2 max-w-prose">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}
