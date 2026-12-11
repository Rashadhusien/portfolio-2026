import type { ComponentType, ReactNode } from 'react';
import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import { AppShell } from '@/components/AppShell';
import { LenisProvider } from '@/components/providers/LenisProvider';
import { getDict, type Locale } from '@/lib/dict';
import { liveStrings, type LiveStrings } from '@/lib/settings/apply';
import { getSiteSettings } from '@/lib/settings/live';
import { liveWorksForClient } from '@/lib/projects/live';
import { livePortfolioForClient } from '@/lib/portfolio/live';
import { liveFaqForClient } from '@/lib/faq-settings/live';
import { livePostsForClient } from '@/lib/posts/live';
import { themeInitScript } from '@/lib/theme';

/** The <html> document shared by the English and Arabic root layouts. */
/** `fonts` comes from the layout (src/fonts/en|ar) so each language preloads only its own fonts. */
export async function RootDocument({
  locale,
  fonts,
  Strings,
  children,
}: {
  locale: Locale;
  fonts: string;
  /** The layout's own language provider (i18n-en / i18n-ar), so the other language's data stays out of its bundle. */
  Strings: ComponentType<{ children: ReactNode; live?: LiveStrings }>;
  children: ReactNode;
}) {
  const { site, socialLinks } = getDict('en');
  const [settings, works, portfolio, faq, posts] = await Promise.all([
    getSiteSettings(),
    liveWorksForClient(locale),
    livePortfolioForClient(locale),
    liveFaqForClient(locale),
    livePostsForClient(locale),
  ]);
  const live = { ...liveStrings(settings, locale), works, portfolio, faq, posts };
  const personJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: site.name,
    alternateName: site.nameAr,
    jobTitle: site.role,
    url: site.url,
    email: `mailto:${site.email}`,
    image: `${site.url}/images/profile.webp`,
    address: { '@type': 'PostalAddress', addressCountry: 'EG' },
    knowsLanguage: ['ar', 'en'],
    knowsAbout: ['Next.js', 'React', 'TypeScript', 'PostgreSQL', 'GSAP', 'Tailwind CSS', 'Bioinformatics'],
    sameAs: socialLinks.filter((l) => !l.url.includes('wa.me')).map((l) => l.url),
  };
  const json = JSON.stringify(personJsonLd).replace(/</g, String.fromCharCode(92) + 'u003c');

  return (
    <html
      lang={locale}
      dir={locale === 'ar' ? 'rtl' : 'ltr'}
      className={fonts}
      suppressHydrationWarning
    >
      <body>
        {/* First thing in <body>: sets light/dark before anything paints, so there's no flash. */}
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />
        <Strings live={live}>
          <LenisProvider>
            <AppShell>{children}</AppShell>
          </LenisProvider>
        </Strings>
        {/* Vercel Web Analytics + Speed Insights (no cookies; only active on Vercel) */}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
