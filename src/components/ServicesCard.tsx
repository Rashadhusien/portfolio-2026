import { LifeGrid } from '@/components/design/LifeGrid';
import type { Service } from '@/lib/data';

// Classic Game of Life patterns, each on its own small wrapping grid.
const patterns: Record<Service['shape'], { size: number; seed: [number, number][] }> = {
  glider: { size: 6, seed: [[1, 0], [2, 1], [0, 2], [1, 2], [2, 2]] },
  beacon: { size: 6, seed: [[1, 1], [2, 1], [1, 2], [4, 3], [3, 4], [4, 4]] },
  blinker: { size: 5, seed: [[1, 2], [2, 2], [3, 2]] },
};

type ServicesCardProps = {
  number: number;
  title: string;
  body: string;
  headings: string[];
  shape: Service['shape'];
  className?: string;
};

export function ServicesCard({ number, title, body, headings, shape, className }: ServicesCardProps) {
  return (
    <article className={className}>
      <div className="heading-2 max-sm:heading-3 flex grid-cols-12 items-center justify-start gap-5 py-6 text-left font-semibold sm:py-5 md:grid md:justify-between">
        <span className="col-span-2 self-center text-nowrap" aria-hidden="true">
          ( {String(number).padStart(2, '0')} )
        </span>
        <h3 className="col-span-6 col-start-5 text-nowrap">{title}</h3>
        <LifeGrid
          theme="ink"
          cols={patterns[shape].size}
          rows={patterns[shape].size}
          seed={patterns[shape].seed}
          fps={4}
          showDead
          className="hidden size-20 lg:block xl:size-24"
        />
      </div>

      <div className="relative flex min-h-[35vh] flex-col place-items-start md:grid md:min-h-[40vh] md:grid-cols-12">
        <div className="heading-4 col-span-7 col-start-5 flex w-full flex-col gap-y-5">
          <p className="text-tone-300/80 text-base font-medium text-balance sm:max-w-[40ch]">
            {body}
          </p>
          <ul>
            {headings.map((heading, index) => (
              <li
                key={heading}
                className={`flex gap-x-3 py-1 font-bold ${index === 1 ? 'border-tone-500/50 border-y py-1.5!' : ''}`}
              >
                <span className="text-tone-500/70 self-center font-mono text-base font-medium">
                  {(index + 1).toString().padStart(2, '0')}
                </span>
                {heading}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </article>
  );
}
