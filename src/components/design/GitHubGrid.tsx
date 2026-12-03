import type { ContributionDay } from '@/lib/github';

// Life-grid colours: empty cells are the page grid, busier days come alive.
const LEVEL = ['bg-line', 'bg-teal/35', 'bg-teal/65', 'bg-teal', 'bg-red'];
// Phones show the last half year; md and up the whole year.
const PHONE_WEEKS = 22;

/** GitHub contributions drawn as Game of Life cells (server rendered, no JS). */
export function GitHubGrid({
  days,
  profile,
  title,
  total,
  locale,
}: {
  days: ContributionDay[];
  profile: string;
  title: string;
  total: (n: number) => string;
  locale: string;
}) {
  // Weeks start on Sunday, like GitHub's calendar; pad the first week so rows line up.
  const pad = new Date(`${days[0].date}T00:00:00Z`).getUTCDay();
  const cells: (ContributionDay | null)[] = [...Array<null>(pad).fill(null), ...days];
  const weeks: (ContributionDay | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  const sum = days.reduce((n, d) => n + d.count, 0);
  const label = total(sum).replace(/\d+/, (n) => Number(n).toLocaleString(locale));

  return (
    <section aria-labelledby="github-grid" data-reveal="fade" className="mb-12 md:mb-16">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h2 id="github-grid" className="heading-6 text-ink-muted uppercase">
          ( {title} )
        </h2>
        <a
          href={profile}
          target="_blank"
          rel="noopener noreferrer"
          className="tap text-red-ink font-mono text-sm underline-offset-4 [@media(hover:hover)]:hover:underline"
        >
          {label} ↗
        </a>
      </div>
      {/* Dates run left to right in both languages, like a calendar. */}
      <div role="img" aria-label={label} dir="ltr" className="mt-4 flex gap-[3px] md:gap-1">
        {weeks.map((week, w) => (
          <div
            key={w}
            className={`flex flex-1 flex-col gap-[3px] md:gap-1 ${w < weeks.length - PHONE_WEEKS ? 'hidden md:flex' : ''}`}
          >
            {week.map((day, d) => (
              <span
                key={d}
                className={`aspect-square w-full rounded-[2px] ${day ? LEVEL[day.level] ?? LEVEL[4] : 'invisible'}`}
              />
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
