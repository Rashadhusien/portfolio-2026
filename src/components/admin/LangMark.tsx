import { Check, CircleDashed } from 'lucide-react';

/** On a language tab: written (✓) or still missing. */
export function LangMark({ done }: { done: boolean }) {
  return done ? (
    <Check aria-label="written" className="text-teal-ink ms-1 size-4" />
  ) : (
    <CircleDashed aria-label="missing" className="text-ink-muted ms-1 size-4" />
  );
}
