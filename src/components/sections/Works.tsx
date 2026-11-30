'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { SplitText } from '@/components/SplitText';
import { animateSplitText } from '@/lib/animations';
import { useWindowSize } from '@/hooks/useWindowSize';
import { works } from '@/lib/data';

const pad = (n: number) => String(n).padStart(2, '0');

export function Works() {
  const [index, setIndex] = useState(0);
  const indexRef = useRef(0);
  const counterRef = useRef<HTMLSpanElement>(null);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const { width } = useWindowSize();
  const isSmallScreen = width < 768;

  const cursorTl = useRef<gsap.core.Timeline | null>(null);

  const animateIndexChange = (newIndex: number, direction: 'up' | 'down') => {
    if (newIndex === indexRef.current || !counterRef.current) return;
    const el = counterRef.current;
    indexRef.current = newIndex;

    const exitY = direction === 'down' ? -100 : 100;
    const enterY = direction === 'down' ? 100 : -100;

    gsap.to(el, {
      yPercent: exitY,
      duration: 0.3,
      ease: 'power4.inOut',
      onComplete: () => {
        setIndex(newIndex);
        gsap.set(el, { yPercent: enterY });
        gsap.to(el, { yPercent: 0, duration: 0.3, ease: 'power1.inOut' });
      },
    });
  };

  useGSAP(() => {
    const cursor = document.getElementById('cursor');
    const inner = document.getElementById('inner');
    if (!cursor || !inner) return;

    cursorTl.current = gsap
      .timeline({ defaults: { duration: 0.25 } })
      .to([cursor, inner], { scale: 1, opacity: 1 })
      .paused(true);
  }, []);

  const showCursor = () => cursorTl.current?.play();
  const hideCursor = () => cursorTl.current?.reverse();

  useGSAP(() => {
    animateSplitText('#selectedWorks .letters', '#selected-works-text', 0.7, 0.01, 0);

    if (!isSmallScreen) {
      gsap.utils.toArray<Element>('.work-card').forEach((card, i) => {
        gsap.timeline({ defaults: { duration: 0.7 } }).to(card, {
          scrollTrigger: {
            trigger: card,
            start: 'top 25%',
            end: 'bottom 25%',
            scrub: 0.01,
            onLeaveBack: () => {
              if (indexRef.current === 0) return;
              animateIndexChange(Math.max(i - 1, 0), 'up');
            },
          },
          ease: 'power1.inOut',
          onComplete: () => {
            if (indexRef.current === works.length - 1) return;
            animateIndexChange(Math.min(i + 1, works.length - 1), 'down');
          },
        });
      });
    }
  }, [isSmallScreen]);

  // Play videos only while visible; pause them when off-screen.
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const video = entry.target as HTMLVideoElement;
          if (entry.isIntersecting) {
            video.play().catch(() => {});
            video.classList.remove('blur');
          } else {
            video.pause();
          }
        });
      },
      { threshold: 0.5 },
    );

    videoRefs.current.forEach((video) => {
      if (video) observer.observe(video);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <section id="works" className="common-padding! mb-20">
      <div className="flex flex-col">
        <h2 className="sr-only">Selected Works</h2>
        <SplitText
          id="selectedWorks"
          text="Selected Works / "
          isFancyFont
          ariaHidden
          className="heading-1 text-start leading-none font-bold uppercase"
        />
        <p className="heading-1 text-flax-smoke-400 text-opacity-50 hidden w-4/5 text-end font-extrabold sm:block">
          ( {works.length} )
        </p>

        <div
          id="selected-works-text"
          className="md:column-gap! text-flax-smoke-300 mt-[5%] grid grid-cols-12 justify-end opacity-0 lg:grid"
        >
          <p className="heading-6 text-flax-smoke-300/85 col-span-4 text-center text-nowrap lg:col-start-2">
            (<span className="inline sm:hidden">{works.length} </span>
            PROJECTS )
          </p>
          <p className="heading-4 font-fancy! col-span-8 w-full text-balance sm:font-semibold lg:col-span-7">
            Featured client projects that have been meticulously crafted with
            passion and purpose over the years.
          </p>
        </div>
      </div>

      <div className="sm:column-gap! relative mt-12 grid size-full grid-cols-12 lg:mt-[10%]">
        <div
          aria-hidden="true"
          className="text-flax-smoke-100 sticky top-12 col-span-5 hidden h-fit w-full overflow-hidden text-[22vw] leading-[0.8] font-semibold md:flex"
        >
          <span ref={counterRef} className="font-title! relative -tracking-wider will-change-transform">
            {pad(index + 1)}.
          </span>
        </div>
        <aside
          onMouseEnter={showCursor}
          onMouseLeave={hideCursor}
          className="relative col-span-full flex flex-col space-y-10 md:col-span-7"
        >
          {works.map((work, i) => (
            <article key={work.slug} className="work-card @container">
              <a
                className="group block"
                target="_blank"
                rel="noopener noreferrer"
                href={work.url}
                aria-label={`${work.name} — open live project`}
              >
                <div className="flex-center relative aspect-square overflow-clip rounded-lg">
                  <Image
                    alt=""
                    src={work.imageBg}
                    width={800}
                    height={800}
                    sizes="(min-width: 768px) 55vw, 100vw"
                    className="absolute size-full object-cover select-none"
                  />
                  <div className="flex-center z-10 aspect-4/3 size-full overflow-clip rounded-lg object-cover">
                    <video
                      ref={(el) => {
                        videoRefs.current[i] = el;
                      }}
                      muted
                      loop
                      playsInline
                      preload="none"
                      poster={`${work.video}-poster.webp`}
                      aria-label={`${work.name} preview`}
                      className="size-[80%] rounded-md object-contain blur transition-all duration-500 ease-in-out"
                    >
                      <source src={`${work.video}.webm`} type="video/webm" />
                      <source src={`${work.video}.mp4`} type="video/mp4" />
                    </video>
                  </div>
                </div>
                <div>
                  <p className="heading-6 font-title! mt-[2%] mb-[1%] leading-none">
                    {work.category}
                  </p>
                  <div className="items-center justify-between sm:flex">
                    <h3 className="heading-3 font-title! font-bold uppercase">{work.name}</h3>
                    <ul className="flex flex-wrap gap-1.5 select-none">
                      {work.tags.map((tag) => (
                        <li
                          key={tag}
                          className="border-flax-smoke-300 hover:bg-flax-smoke-300 hover:text-flax-smoke-900 rounded-full border px-4 py-2 transition-[background-color,color] duration-500 ease-in-out"
                        >
                          {tag}
                        </li>
                      ))}
                      <li className="border-flax-smoke-300 bg-flax-smoke-300 text-flax-smoke-900 hover:text-flax-smoke-300 rounded-full border px-4 py-2 transition-[background-color,color] duration-500 ease-in-out hover:bg-transparent">
                        {work.year}
                      </li>
                    </ul>
                  </div>
                </div>
              </a>
            </article>
          ))}
        </aside>
      </div>
    </section>
  );
}
