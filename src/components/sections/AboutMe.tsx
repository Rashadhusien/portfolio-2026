'use client';

import Image from 'next/image';
import { useGSAP } from '@gsap/react';
import { SplitText } from '@/components/SplitText';
import {
  animateAboutMeSectionLeave,
  animateSplitText,
  xToZero,
} from '@/lib/animations';
import { site, stack } from '@/lib/data';

export function AboutMe() {
  useGSAP(() => {
    animateSplitText(
      '#little-bit-about-me .letters',
      '#little-bit-about-me',
      1,
      0.01,
      0,
      () => {
        xToZero('#down-arrow-2');
      },
    );
    animateAboutMeSectionLeave('#about-me-section');
  });

  return (
    <section
      id="about-me-section"
      className="common-padding! text-tone-200 relative z-10 overflow-y-clip rounded-b-3xl bg-night shadow-2xl will-change-auto sm:mt-0"
    >
      <div className="md:column-gap! grid grid-cols-12">
        <div className="hide-on-mobile! overflow-hidden md:col-span-4">
          <svg
            id="down-arrow-2"
            stroke="currentColor"
            fill="none"
            strokeWidth="1.25"
            viewBox="6 6 12 12"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="hide-on-mobile! m-0 size-20 -translate-x-full p-0"
            height="1em"
            width="1em"
            xmlns="http://www.w3.org/2000/svg"
          >
            <line x1="7" y1="7" x2="17" y2="17" />
            <polyline points="17 7 17 17 7 17" />
          </svg>
        </div>

        <h2 className="sr-only">About Rashad Hussein</h2>
        <SplitText
          id="little-bit-about-me"
          text="Builds things, learns in public /"
          isFancyFont
          ariaHidden
          className="heading-1-alt lg:heading-1 section-heading col-span-full leading-[0.95] font-semibold md:col-span-8 md:col-start-6"
        />
      </div>

      <div className="padding-y! md:column-gap! mt-6 grid grid-cols-12">
        <div className="pointer-events-none col-span-full content-end rounded-lg select-none md:col-span-4">
          <Image
            src="/images/profile.webp"
            alt="Rashad Hussein"
            sizes="(min-width: 768px) 33vw, 100vw"
            width={600}
            height={900}
            className="aspect-[1/1.5] rounded-lg object-cover object-top mix-blend-screen brightness-90 grayscale"
          />
        </div>
        <div className="col-span-11 mt-10 md:col-span-8 md:col-start-6">
          <p className="heading-4 relative w-full max-w-[40ch] leading-snug font-medium text-balance">
            I&apos;m Rashad, a front-end developer from Cairo. I take projects
            from idea to launch, and I care a lot about how a product feels, not
            only how it works.
          </p>

          <div className="text-tone-300 mt-[5%] flex justify-start gap-10 sm:gap-20">
            <p className="heading-6 text-tone-300/85 text-center text-nowrap">
              ( ABOUT ME )
            </p>
            <p className="heading-6 w-full text-balance sm:max-w-[40ch]">
              Right now I&apos;m a front-end intern at 3D Diagnostix, and before that I
              led IT for TEDx New Cairo STEM Youth. I&apos;ve shipped event platforms,
              personal brand sites and learning tools for clients and teams. <br />
              <br />
              I&apos;m also studying science and learning bioinformatics, and I teach
              what I learn on YouTube as{' '}
              <a href={site.youtube} target="_blank" rel="noopener noreferrer" className="decoration-red font-bold underline underline-offset-4">
                Code with Rashad
              </a>
              .
            </p>
          </div>

          <div className="mt-[8%] flex flex-col gap-10 sm:flex-row sm:gap-20">
            <h3 className="heading-6 text-tone-300/85 text-nowrap">( STACK )</h3>
            <dl className="grid w-full grid-cols-2 gap-x-8 gap-y-6 sm:max-w-[40ch] lg:max-w-[48ch]">
              {stack.map((g) => (
                <div key={g.group}>
                  <dt className="text-tone-500 text-sm font-bold uppercase">{g.group}</dt>
                  <dd className="heading-6 mt-1 leading-snug">{g.items.join(' · ')}</dd>
                </div>
              ))}
            </dl>
          </div>

        </div>
      </div>
    </section>
  );
}
