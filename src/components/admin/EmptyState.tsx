import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

/** What a list shows when it has nothing in it: what will appear here, and what to do first. */
export function EmptyState({ icon: Icon, title, children, action }: { icon?: LucideIcon; title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="border-line mt-6 flex flex-col items-center rounded-2xl border border-dashed px-6 py-10 text-center">
      {Icon && (
        <span className="bg-ink/5 text-ink-muted mb-4 flex size-12 items-center justify-center rounded-full">
          <Icon aria-hidden className="size-6" />
        </span>
      )}
      <h2 className="font-semibold">{title}</h2>
      {children && <p className="text-ink-muted mt-1 max-w-sm text-sm">{children}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
