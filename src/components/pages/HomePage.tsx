import { Suspense, type ReactNode } from 'react';
import { Footer } from '@/components/design/Footer';
import { Marquee } from '@/components/design/Marquee';
import { SectionLife } from '@/components/design/SectionLife';
import { BlogTeaser } from '@/components/sections/BlogTeaser';
import { AboutMe } from '@/components/sections/AboutMe';
import { Contact } from '@/components/sections/Contact';
import { Experience } from '@/components/sections/Experience';
import { Hero } from '@/components/sections/Hero';
import { People } from '@/components/sections/People';
import { Services } from '@/components/sections/Services';
import { Works } from '@/components/sections/Works';
import type { Locale } from '@/lib/dict';

/**
 * Each section sits in its own Suspense boundary. The HTML is still rendered on
 * the server, but React hydrates the boundaries one by one (and can pause in
 * between) instead of the whole page in one long main-thread task.
 */
function Chunk({ children }: { children: ReactNode }) {
  return <Suspense>{children}</Suspense>;
}

export function HomePage({ locale }: { locale: Locale }) {
  return (
    <div id="app" className="relative min-h-full">
      <main className="relative min-h-full">
        <Hero />
        <div className="bg-paper-raised relative z-10 rounded-t-[2.5rem] shadow-[0_-30px_60px_-10px_rgba(27,26,24,0.18)] ring-1 ring-black/5">
          <Chunk>
            <Services locale={locale} />
          </Chunk>
          <Chunk>
            <Marquee />
          </Chunk>
          <Chunk>
            <Works />
          </Chunk>
        </div>
        <Chunk>
          <AboutMe locale={locale} />
        </Chunk>
        <Chunk>
          <Experience locale={locale} />
        </Chunk>
        <Chunk>
          <People locale={locale} />
        </Chunk>
        <BlogTeaser locale={locale} />
        <Chunk>
          <Contact locale={locale} />
        </Chunk>
        <SectionLife />
      </main>
      <Chunk>
        <Footer />
      </Chunk>
    </div>
  );
}
