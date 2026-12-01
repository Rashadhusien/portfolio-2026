import { LifeGrid } from '@/components/design/LifeGrid';
import type { Service } from '@/lib/data';

// Classic Game of Life patterns, each on its own small wrapping grid.
const patterns: Record<Service['shape'], { size: number; seed: [number, number][] }> = {
  glider: { size: 6, seed: [[1, 0], [2, 1], [0, 2], [1, 2], [2, 2]] },
  beacon: { size: 6, seed: [[1, 1], [2, 1], [1, 2], [4, 3], [3, 4], [4, 4]] },
  blinker: { size: 5, seed: [[1, 2], [2, 2], [3, 2]] },
};

// Brand StepCards: red, teal, mustard (rashad-brand-system/components/StepCards)
export const stepThemes = [
  {
    card: 'bg-red text-on-red',
    rule: 'border-white/30',
    muted: 'text-white/75',
    grid: { live: '#FFFFFF', dead: 'rgba(255,255,255,0.18)', red: '#1B1A18' },
  },
  {
    card: 'bg-teal text-white',
    rule: 'border-white/30',
    muted: 'text-white/75',
    grid: { live: '#FFFFFF', dead: 'rgba(255,255,255,0.18)', red: '#E8B14A' },
  },
  {
    card: 'bg-mustard text-ink',
    rule: 'border-ink/20',
    muted: 'text-ink/70',
    grid: { live: '#1B1A18', dead: 'rgba(27,26,24,0.12)', red: '#DB3A2B' },
  },
] as const;

type ServicesCardProps = {
  number: number;
  title: string;
  body: string;
  headings: string[];
  shape: Service['shape'];
  className?: string;
};

export function ServicesCard({ number, title, body, headings, shape, className }: ServicesCardProps) {
  const theme = stepThemes[(number - 1) % stepThemes.length];
  return (
    <article
      className={`service-card group flex flex-col justify-between gap-10 rounded-[var(--radius-card)] p-7 transition-[translate,rotate] duration-500 hover:-translate-y-2 hover:-rotate-1 md:p-8 ${theme.card} ${className ?? ''}`}
    >
      <div className="flex items-start justify-between gap-6">
        <span className="font-display text-6xl leading-none font-semibold md:text-7xl" aria-hidden="true">
          {String(number).padStart(2, '0')}
        </span>
        <LifeGrid
          cols={patterns[shape].size}
          rows={patterns[shape].size}
          seed={patterns[shape].seed}
          colors={theme.grid}
          fps={4}
          showDead
          className="size-16 md:size-20"
        />
      </div>

      <div>
        <h3 className="heading-3 leading-tight font-semibold">{title}</h3>
        <p className={`mt-3 text-base leading-relaxed ${theme.muted}`}>{body}</p>
        <ul className="mt-6">
          {headings.map((heading, index) => (
            <li
              key={heading}
              className={`flex items-center gap-3 border-t py-2.5 font-semibold last:border-b ${theme.rule}`}
            >
              <span className={`font-mono text-xs ${theme.muted}`}>{String(index + 1).padStart(2, '0')}</span>
              {heading}
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}
