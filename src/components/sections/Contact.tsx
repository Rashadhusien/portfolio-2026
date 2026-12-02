'use client';

import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { Button } from '@/components/common/Button';
import { Link } from '@/components/common/Link';
import { SplitText } from '@/components/SplitText';
import { animateSplitText } from '@/lib/animations';
import { Globe } from '@/components/design/Globe';
import { useDict } from '@/lib/i18n-client';
import { useVisibleAutoplay } from '@/lib/media';

export function Contact() {
  const { site, ui, href } = useDict();
  const t = ui.contact;
  const videoRef = useRef<HTMLVideoElement>(null);
  useVisibleAutoplay(videoRef);
  useGSAP(() => {
    animateSplitText(
      '#make-it-happen .letters',
      '#make-it-happen',
      1.5,
      0.01,
      0,
    );
  });

  return (
    <section
      id="contact-section"
      className="relative min-h-svh w-full overflow-y-clip p-[4svh] select-none"
    >
      <div className="flex-center relative h-[92svh] w-full flex-col rounded-[var(--radius-cam)] bg-night">
        <video
          className="absolute bottom-0 left-0 size-full rounded-[var(--radius-cam)] object-cover object-bottom opacity-40"
          src="/videos/contact.mp4"
          ref={videoRef}
          preload="none"
          muted
          aria-hidden="true"
          loop
          playsInline
        />
        <div className="flex-center z-10 flex-col gap-y-10">
          <p className="heading-4 text-tone-300 max-w-[30ch] text-center font-mono">
            {t.line}
          </p>
          <h2 className="sr-only">{t.title}</h2>
          <div className="relative">
            <SplitText
              id="make-it-happen"
              ariaHidden
              text={t.title}
              className="heading-1 text-paper max-w-[10ch] text-center leading-none"
            />
          </div>
          <div className="mt-[5%] flex scale-150 items-center lg:scale-[1.5] xl:scale-[3] 2xl:scale-[3.5]">
            <Button label={t.cta} url={href('/contact')} variant="red" />
          </div>
        </div>
        <div className="absolute bottom-5 flex w-full items-center justify-center px-5 md:justify-between">
          <div className="hidden md:flex">
            <div className="border-tone-300 relative border">
              <Globe className="text-tone-300 size-14 p-1.5" />
            </div>
            <div className="flex-center py border-tone-300 text-tone-300 w-fit flex-col border border-s-0 font-mono">
              <p className="border-tone-300 flex size-full items-center justify-start border-b ps-1 pe-2 font-bold">
                {t.global}
              </p>
              <p className="flex size-full items-center justify-start ps-1 pe-2">
                {t.available} {site.availableFrom}
              </p>
            </div>
          </div>

          <div className="heading-6 text-tone-500 w-fit">
            <div className="w-full font-bold uppercase">{t.inquiries}</div>
            <Link
              className="text-tone-300 h-6 text-right font-medium tracking-wider lowercase"
              label={site.email}
              icon
              url={`mailto:${site.email}`}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
