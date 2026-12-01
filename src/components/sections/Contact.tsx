'use client';

import { useGSAP } from '@gsap/react';
import { Button } from '@/components/common/Button';
import { Link } from '@/components/common/Link';
import { SplitText } from '@/components/SplitText';
import { animateSplitText } from '@/lib/animations';
import { Globe } from '@/components/design/Globe';
import { ComicBurst } from '@/components/design/ComicBurst';
import gsap from 'gsap';
import { site } from '@/lib/data';

export function Contact() {
  useGSAP(() => {
    animateSplitText(
      '#make-it-happen .letters',
      '#make-it-happen',
      1.5,
      0.01,
      0,
    );
    gsap.from('#contact-burst', {
      scale: 0,
      rotate: -20,
      duration: 0.5,
      ease: 'back.out(2.5)',
      scrollTrigger: { trigger: '#contact-burst', start: 'top 85%', toggleActions: 'play none none reverse' },
    });
  });

  return (
    <section
      id="contact-section"
      className="relative min-h-svh w-full overflow-y-clip p-[4vh] select-none"
    >
      <div className="flex-center relative h-[92vh] w-full flex-col rounded-[var(--radius-cam)] bg-night">
        <video
          className="absolute bottom-0 left-0 size-full rounded-[var(--radius-cam)] object-cover object-bottom opacity-40"
          src="/videos/contact.mp4"
          autoPlay
          muted
          aria-hidden="true"
          loop
          playsInline
        />
        <div className="flex-center z-10 flex-col gap-y-10">
          <p className="heading-4 text-tone-300 max-w-[30ch] text-center font-mono">
            Your design is a masterpiece waiting to become alive.
          </p>
          <h2 className="sr-only">Let&apos;s make it happen</h2>
          <div className="relative">
            <SplitText
              id="make-it-happen"
              ariaHidden
              text="Let's make it happen"
              className="heading-1 text-paper max-w-[10ch] text-center leading-none"
            />
            {/* One comic burst per page: a sticker on the headline */}
            <div
              id="contact-burst"
              className="absolute -top-14 -right-24 z-20 hidden rotate-6 md:block lg:-top-20 lg:-right-36"
            >
              <ComicBurst
                text={site.availableFrom === 'Now' ? 'Hire me!' : `From ${site.availableFrom}!`}
                className="h-32 w-40 lg:h-40 lg:w-48"
              />
            </div>
          </div>
          <div className="mt-[5%] flex scale-150 items-center lg:scale-[1.5] xl:scale-[3] 2xl:scale-[3.5]">
            <Button label="Get in touch" url={site.whatsapp} variant="red" />
          </div>
        </div>
        <div className="absolute bottom-5 flex w-full items-center justify-center px-5 md:justify-between">
          <div className="hidden md:flex">
            <div className="border-tone-300 relative border">
              <Globe className="text-tone-300 size-14 p-1.5" />
            </div>
            <div className="flex-center py border-tone-300 text-tone-300 w-fit flex-col border border-l-0 font-mono">
              <p className="border-tone-300 flex size-full items-center justify-start border-b pr-2 pl-1 font-bold">
                Working Globally
              </p>
              <p className="flex size-full items-center justify-start pr-2 pl-1">
                Available {site.availableFrom}
              </p>
            </div>
          </div>

          <div className="heading-6 text-tone-500 w-fit">
            <div className="w-full font-bold uppercase">For further inquiries</div>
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
