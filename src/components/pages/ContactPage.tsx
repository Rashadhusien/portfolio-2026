import type { Metadata } from 'next';
import { ContactForm } from '@/components/contact/ContactForm';
import { Footer } from '@/components/design/Footer';
import { LifeGrid } from '@/components/design/LifeGrid';
import { getDict, type Locale } from '@/lib/dict';
import { getLiveDict } from '@/lib/settings/live';
import { buildMetadata } from '@/lib/metadata';

export function contactMetadata(locale: Locale): Metadata {
  const { ui } = getDict(locale);
  return buildMetadata(locale, '/contact', {
    title: ui.contactPage.metaTitle,
    description: ui.contactPage.metaDescription,
  });
}

/** WhatsApp link with a ready-made first message in the visitor's language. */
export function whatsappWithText(base: string, text: string) {
  return `${base}?text=${encodeURIComponent(text)}`;
}

export async function ContactPage({ locale }: { locale: Locale }) {
  const { site, ui } = await getLiveDict(locale);
  const t = ui.contactPage;

  const options = [
    {
      key: 'whatsapp',
      title: t.whatsapp,
      note: t.whatsappNote,
      href: whatsappWithText(site.whatsapp, t.whatsappText),
      className: 'bg-teal text-white',
    },
    {
      key: 'email',
      title: site.email,
      note: t.emailNote,
      href: `mailto:${site.email}`,
      className: 'bg-paper-raised border-line border',
      ltr: true,
    },
    ...(site.calUrl
      ? [
          {
            key: 'call',
            title: t.call,
            note: t.callNote,
            href: site.calUrl,
            className: 'bg-mustard text-ink',
          },
        ]
      : []),
  ];

  return (
    <div id="app" className="relative min-h-full">
      <main className="common-padding! pt-28! pb-20! md:pt-36!">
        <header className="border-line grid grid-cols-12 gap-y-6 border-b pb-10">
          <div className="col-span-full lg:col-span-8">
            <p className="text-ink-muted font-mono text-sm uppercase">( {t.label} )</p>
            <h1 className="heading-1 mt-4 leading-[0.95] font-semibold">{t.title}</h1>
          </div>
          <p className="heading-6 col-span-full self-end leading-relaxed lg:col-span-4">{t.intro}</p>
        </header>

        <div className="mt-12 grid grid-cols-12 gap-y-10 lg:gap-x-10">
          <div className="col-span-full lg:col-span-8">
            <ContactForm />
          </div>

          <aside className="col-span-full flex flex-col gap-4 lg:col-span-4">
            <p className="text-ink-muted font-mono text-xs tracking-wider uppercase">{t.other}</p>
            {options.map((o) => (
              <a
                key={o.key}
                href={o.href}
                target={o.key === 'email' ? undefined : '_blank'}
                rel="noopener noreferrer"
                className={`group flex items-center justify-between gap-4 rounded-[var(--radius-card)] p-6 transition-transform hover:-translate-y-0.5 ${o.className}`}
              >
                <span>
                  <span
                    dir={o.ltr ? 'ltr' : undefined}
                    className="font-display block text-xl leading-tight font-semibold break-all"
                  >
                    {o.title}
                  </span>
                  <span className="mt-1 block text-sm opacity-80">{o.note}</span>
                </span>
                <span className="text-xl transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1">
                  {ui.arrow}
                </span>
              </a>
            ))}

            <div className="bg-night text-paper relative mt-2 overflow-hidden rounded-[var(--radius-card)] p-6">
              <LifeGrid
                theme="ink"
                liveOpacity={0.4}
                density={0.2}
                fps={4}
                className="pointer-events-none absolute inset-0 size-full opacity-60"
              />
              <p className="relative flex items-center gap-2 font-mono text-xs uppercase">
                <span className="bg-red rh-cursor-blink inline-block size-2 rounded-[var(--radius-cell)]" />
                {ui.hero.available} · {site.availableFrom}
              </p>
              <p className="relative mt-3 text-sm text-white/80">{t.location}</p>
            </div>
          </aside>
        </div>
      </main>
      <Footer />
    </div>
  );
}
