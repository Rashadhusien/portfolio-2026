import type { Metadata } from 'next';
import NextLink from 'next/link';
import { getDict, localePath, type Locale } from '@/lib/dict';

export const notFoundMetadata = (locale: Locale): Metadata => ({
  metadataBase: new URL(getDict(locale).site.url),
  title: getDict(locale).ui.meta.notFoundTitle,
  robots: { index: false },
});

export function NotFoundPage({ locale, bilingual = false }: { locale: Locale; bilingual?: boolean }) {
  const { site, ui } = getDict(locale);
  const t = ui.notFound;
  return (
    <main
      id="app"
      className="common-padding! flex min-h-svh flex-col items-start justify-end gap-8 pb-[8svh]!"
    >
      <p className="heading-6 text-tone-500 font-mono uppercase">( {t.label} )</p>
      <h1 className="font-title! text-[28vw] leading-[0.8] font-bold -tracking-wider md:text-[20vw]">
        404.
      </h1>
      <p className="heading-4 max-w-[30ch] font-medium text-balance">
        {t.text(site.shortName)}
      </p>
      <NextLink
        href={localePath(locale, '/')}
        className="bg-tone-950 text-tone-100 hover:bg-tone-700 dark:bg-tone-50 dark:text-tone-900 dark:hover:bg-red dark:hover:text-white rounded-full px-6 py-3 text-sm font-semibold uppercase transition-colors"
      >
        {ui.arrow === '→' ? '←' : '→'} {t.back}
      </NextLink>
      {bilingual && (
        <p lang="ar" dir="rtl" className="text-ink-muted text-base">
          {getDict('ar').ui.notFound.text(getDict('ar').site.shortName)}{' '}
          <a href="/ar" className="text-red-ink font-semibold underline underline-offset-4">
            {getDict('ar').ui.notFound.back}
          </a>
        </p>
      )}
    </main>
  );
}
