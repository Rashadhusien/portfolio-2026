import type { Metadata } from 'next';
import { Footer } from '@/components/design/Footer';
import { GuestbookBoard } from '@/components/design/GuestbookBoard';
import { getDict, type Locale } from '@/lib/dict';
import { getCells } from '@/lib/guestbook-store';
import { buildMetadata } from '@/lib/metadata';

export function guestbookMetadata(locale: Locale): Metadata {
  const { ui } = getDict(locale);
  return buildMetadata(locale, '/guestbook', { title: ui.guestbook.metaTitle, description: ui.guestbook.metaDescription });
}

export async function GuestbookPage({ locale }: { locale: Locale }) {
  const { ui } = getDict(locale);
  const t = ui.guestbook;
  const cells = await getCells();

  return (
    <div id="app" className="relative min-h-full">
      <main className="common-padding! pt-28! md:pt-36!">
        <header className="border-line grid grid-cols-12 gap-y-6 border-b pb-10 md:pb-12">
          <div className="col-span-full lg:col-span-8">
            <p className="text-ink-muted flex items-center gap-2 font-mono text-sm uppercase">
              <span aria-hidden="true" className="bg-teal rh-cursor-blink inline-block size-2.5 rounded-[var(--radius-cell)]" />( {t.label} )
            </p>
            <h1 className="heading-1 mt-4 leading-[0.92] font-semibold">{t.title}</h1>
          </div>
          <div className="col-span-full flex flex-col justify-end gap-3 lg:col-span-4">
            <p className="heading-6 leading-relaxed">{t.intro}</p>
          </div>
        </header>

        <GuestbookBoard initial={cells} />
      </main>
      <Footer />
    </div>
  );
}
