import type { ReactNode } from 'react';

/** Form bits shared by the roadmap, topic and episode editors. 44px tall, 16px text (phones don't zoom). */
export const input = 'min-h-11 w-full rounded-lg border border-line bg-paper-raised px-3 py-2 text-base focus-visible:border-red';

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);

export function Field({ label, hint, children, className = '' }: { label: string; hint?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="text-ink-muted mb-1 block text-xs font-semibold">{label}</span>
      {children}
      {hint && <span className="text-ink-muted mt-1 block text-xs">{hint}</span>}
    </label>
  );
}

/** English and Arabic side by side on wide screens, one under the other on phones. */
export function Pair({
  label,
  en,
  ar,
  onEn,
  onAr,
  long = false,
  max,
}: {
  label: string;
  en: string;
  ar: string;
  onEn: (v: string) => void;
  onAr: (v: string) => void;
  long?: boolean;
  max: number;
}) {
  const El = long ? 'textarea' : 'input';
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <Field label={`${label} · العربي`}>
        <El dir="rtl" lang="ar" className={input + (long ? ' min-h-28' : '')} value={ar} maxLength={max} onChange={(e) => onAr(e.target.value)} />
      </Field>
      <Field label={`${label} · English`}>
        <El dir="ltr" className={input + (long ? ' min-h-28' : '')} value={en} maxLength={max} onChange={(e) => onEn(e.target.value)} />
      </Field>
    </div>
  );
}

export const STAGE_LABEL: Record<string, string> = { planned: 'Planned', in_progress: 'In progress', published: 'Out' };
export const STAGE_STYLE: Record<string, string> = {
  published: 'bg-teal-soft text-teal-ink',
  in_progress: 'bg-mustard-soft text-ink',
  planned: 'bg-ink/10 text-ink-muted',
};

export function StageBadge({ stage }: { stage: string }) {
  return <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ${STAGE_STYLE[stage] ?? ''}`}>{STAGE_LABEL[stage] ?? stage}</span>;
}

/** Issues from the server, under the save button. */
export function IssueList({ issues }: { issues?: { path: string; message: string }[] }) {
  if (!issues?.length) return null;
  return (
    <ul className="text-red-ink w-full list-inside list-disc text-sm">
      {issues.slice(0, 8).map((i) => (
        <li key={i.path + i.message}>
          {i.path && <code dir="ltr">{i.path}</code>}
          {i.path && ': '}
          {i.message}
        </li>
      ))}
    </ul>
  );
}
