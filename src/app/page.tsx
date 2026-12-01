import { Footer } from '@/components/design/Footer';
import { Marquee } from '@/components/design/Marquee';
import { AboutMe } from '@/components/sections/AboutMe';
import { Contact } from '@/components/sections/Contact';
import { Experience } from '@/components/sections/Experience';
import { Hero } from '@/components/sections/Hero';
import { People } from '@/components/sections/People';
import { Services } from '@/components/sections/Services';
import { Works } from '@/components/sections/Works';

export default function Home() {
  return (
    <div id="app" className="relative min-h-full">
      <main className="relative min-h-full">
        <Hero />
        <div className="bg-paper relative">
          <Services />
          <Marquee />
          <Works />
        </div>
        <AboutMe />
        <Experience />
        <People />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}
