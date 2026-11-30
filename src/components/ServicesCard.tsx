import type { Service } from '@/lib/data';

const shapes: Record<Service['shape'], string> = {
  star: 'M100 0C103.395 53.7596 146.24 96.6052 200 100C146.24 103.395 103.395 146.24 100 200C96.6052 146.24 53.7596 103.395 0 100C53.7596 96.6052 96.6052 53.7596 100 0Z',
  blob: 'M127.14 200C99.9942 200 99.9943 167.423 72.8487 167.423C41.6048 167.423 0 158.386 0 127.133C0 99.9885 32.5678 99.9885 32.5678 72.8445C32.5678 41.6139 41.6048 0 72.8602 0C100.006 0 100.006 32.5774 127.151 32.5774C158.384 32.5774 200 41.6139 200 72.8675C200 100.012 167.421 100.012 167.421 127.156C167.409 158.444 158.384 200 127.14 200Z',
  octagon: 'M100 0L170.711 29.2893L200 100L170.711 170.711L100 200L29.2893 170.711L0 100L29.2893 29.2893L100 0Z',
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
        <svg
          viewBox="0 0 200 200"
          aria-hidden="true"
          className="heading-size-3 fill-flax-smoke-400/50 hidden animate-[spin_10s_linear_infinite] lg:block"
        >
          <path d={shapes[shape]} />
        </svg>
      </div>

      <div className="relative flex min-h-[35vh] flex-col place-items-start md:grid md:min-h-[40vh] md:grid-cols-12">
        <div className="heading-4 col-span-7 col-start-5 flex w-full flex-col gap-y-5">
          <p className="text-flax-smoke-300/80 text-base font-medium text-balance sm:max-w-[40ch]">
            {body}
          </p>
          <ul>
            {headings.map((heading, index) => (
              <li
                key={heading}
                className={`flex gap-x-3 py-1 font-bold ${index === 1 ? 'border-flax-smoke-500/50 border-y py-1.5!' : ''}`}
              >
                <span className="text-flax-smoke-500/70 self-center font-mono text-base font-medium">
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
