import type { Metadata } from 'next';
import { Footer } from '@/components/design/Footer';
import { GitHubGrid } from '@/components/design/GitHubGrid';
import { getContributions } from '@/lib/github';
import { getDict, localePath, type Locale } from '@/lib/dict';
import { getLiveDict } from '@/lib/settings/live';
import { buildMetadata } from '@/lib/metadata';

export function nowMetadata(locale: Locale): Metadata {
  const { ui } = getDict(locale);
  return buildMetadata(locale, '/now', { title: ui.nowPage.metaTitle, description: ui.nowPage.metaDescription });
}

/** "2026-12" → "December 2026" / "ديسمبر ٢٠٢٦". */
const monthYear = (ym: string, dateLocale: string) =>
  new Intl.DateTimeFormat(dateLocale, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${ym}-01T00:00:00Z`));

export async function NowPage({ locale }: { locale: Locale }) {
  const { nowPage, socialLinks, ui } = await getLiveDict(locale);
  const github = socialLinks.find((l) => l.label === 'GitHub')?.url ?? '';
  const days = github ? await getContributions(github.split('/').pop()!) : null;
  const t = ui.nowPage;

  return (
    <div id="app" className="relative min-h-full">
      <main className="common-padding! pt-28! md:pt-36!">
        <header className="border-line grid grid-cols-12 gap-y-6 border-b pb-10 md:pb-12">
          <div className="col-span-full lg:col-span-8">
            <p className="text-ink-muted flex items-center gap-2 font-mono text-sm uppercase">
              <span aria-hidden="true" className="bg-mustard rh-cursor-blink inline-block size-2.5 rounded-[var(--radius-cell)]" />( {t.label} )
            </p>
            <h1 className="heading-1 mt-4 leading-[0.92] font-semibold">{t.title}</h1>
          </div>
          <div className="col-span-full flex flex-col justify-end gap-3 lg:col-span-4">
            <p className="heading-6 leading-relaxed">{t.intro}</p>
            <p className="text-ink-muted font-mono text-xs uppercase">
              {t.updated}: <time dateTime={nowPage.updated}>{monthYear(nowPage.updated, ui.dateLocale)}</time>
            </p>
          </div>
        </header>

        <ol className="mb-12 md:mb-16">
          {nowPage.entries.map((entry, i) => {
            const body = (
              <>
                <span className="text-teal-ink font-mono text-xs tracking-wider uppercase md:col-span-3 md:text-sm">
                  {String(i + 1).padStart(2, '0')} · {entry.label}
                </span>
                <span className="md:col-span-8">
                  <span className="heading-4 font-display block leading-tight font-semibold">{entry.title}</span>
                  <span className="text-ink-muted mt-2 block text-base leading-relaxed">{entry.body}</span>
                </span>
                {entry.href && (
                  <span
                    aria-hidden="true"
                    className="text-red-ink self-end text-xl transition-transform md:col-span-1 md:justify-self-end [@media(hover:hover)]:group-hover:translate-x-1 rtl:[@media(hover:hover)]:group-hover:-translate-x-1"
                  >
                    {ui.arrow}
                  </span>
                )}
              </>
            );
            const row = 'grid gap-2 py-6 md:grid-cols-12 md:gap-x-6 md:py-8';
            return (
              <li key={entry.label} data-reveal className="border-line border-b">
                {entry.href ? (
                  <a href={localePath(locale, entry.href)} className={`group ${row}`}>
                    {body}
                  </a>
                ) : (
                  <div className={row}>{body}</div>
                )}
              </li>
            );
          })}
        </ol>

        {days && (
          <GitHubGrid days={days} profile={github} title={t.github} total={t.githubTotal} locale={ui.dateLocale} />
        )}

        <p className="text-ink-muted mb-16 font-mono text-xs">
          <a href="https://nownownow.com/about" target="_blank" rel="noopener noreferrer" className="tap underline underline-offset-4">
            {t.idea} ↗
          </a>
        </p>
      </main>
      <Footer />
    </div>
  );
}
