import type { Metadata } from 'next';
import { Footer } from '@/components/design/Footer';
import { getDict, type Locale } from '@/lib/dict';
import { getLivePortfolio } from '@/lib/portfolio/live';
import { buildMetadata } from '@/lib/metadata';

export function usesMetadata(locale: Locale): Metadata {
  const { ui } = getDict(locale);
  return buildMetadata(locale, '/uses', { title: ui.usesPage.metaTitle, description: ui.usesPage.metaDescription });
}

const groupColors = ['bg-red text-on-red', 'bg-teal text-white', 'bg-mustard text-ink', 'bg-ink text-paper', 'bg-teal text-white'];

export async function UsesPage({ locale }: { locale: Locale }) {
  const { ui } = getDict(locale);
  const { uses } = await getLivePortfolio(locale);
  const t = ui.usesPage;

  return (
    <div id="app" className="relative min-h-full">
      <main className="common-padding! pt-28! md:pt-36!">
        <header className="border-line grid grid-cols-12 gap-y-6 border-b pb-10 md:pb-12">
          <div className="col-span-full lg:col-span-8">
            <p className="text-ink-muted font-mono text-sm uppercase">( {t.label} )</p>
            <h1 className="heading-1 mt-4 leading-[0.92] font-semibold">{t.title}</h1>
          </div>
          <p className="heading-6 col-span-full self-end leading-relaxed lg:col-span-4">{t.intro}</p>
        </header>

        <div className="mb-16 space-y-14 pt-10 md:mb-24 md:space-y-20 md:pt-14">
          {uses.map((group, g) => (
            <section key={group.group} aria-labelledby={`uses-${g}`} className="grid gap-y-5 md:grid-cols-12 md:gap-x-6">
              <h2 id={`uses-${g}`} className="md:col-span-4">
                <span
                  className={`${groupColors[g % groupColors.length]} font-display inline-block rounded-[var(--radius-cell)] px-3 py-1.5 text-xl leading-tight font-semibold md:text-2xl`}
                >
                  {group.group}
                </span>
              </h2>
              <ul className="grid gap-3 sm:grid-cols-2 md:col-span-8">
                {group.items.map((item) => {
                  const inner = (
                    <>
                      <span className="flex items-baseline justify-between gap-3">
                        <span dir="auto" className="font-display text-lg leading-snug font-semibold">
                          {item.name}
                        </span>
                        {item.url && (
                          <span aria-hidden="true" className="text-red-ink shrink-0">
                            ↗
                          </span>
                        )}
                      </span>
                      <span className="text-ink-muted mt-1.5 block text-sm leading-relaxed md:text-base">{item.note}</span>
                    </>
                  );
                  const card = 'bg-paper-raised border-line block h-full rounded-[var(--radius-card)] border p-5';
                  return (
                    <li key={item.name} data-reveal>
                      {item.url ? (
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`${card} transition-colors [@media(hover:hover)]:hover:border-ink`}
                        >
                          {inner}
                        </a>
                      ) : (
                        <div className={card}>{inner}</div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
