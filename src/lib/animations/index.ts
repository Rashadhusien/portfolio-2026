import gsap from 'gsap';
import ScrollTrigger from 'gsap/ScrollTrigger';
import { getLenis } from '@/lib/lenis-store';
import { MEDIA, matches } from '@/lib/media';

gsap.registerPlugin(ScrollTrigger);


const animateSplitText = (
  id: string | string[],
  textId: string,
  duration: number = 0.8,
  stagger: number = 0.005,
  delay: number = 0,
  onStartFn: () => void = () => {},
) => {
  gsap.to(id, {
    onStart: () => {
      fadeIn(textId, 100, 2);
      onStartFn();
    },

    scrollTrigger: {
      trigger: id,
      toggleActions: 'play none none reverse',
      start: 'top bottom',
    },
    delay: delay,
    duration: duration,
    y: 0,
    autoAlpha: 1,
    stagger: stagger,
    ease: 'power4.inOut',
  });
};
const navbarScale = (selector: string, trigger: string) => {
  gsap.to(selector, {
    scrollTrigger: {
      trigger: trigger,
      start: 'bottom center',
      toggleActions: 'play none none reverse',
    },
    duration: 0.6,
    scale: 1,
    ease: 'power1',
  });
};

const yToZero = (id: string) => {
  gsap.to(id, {
    y: 0,
    duration: 0.4,
    ease: 'power1.inOut',
    stagger: 0.1,
  });
};

const xToZero = (id: string) => {
  gsap.to(id, {
    x: 0,
    duration: 0.4,
    ease: 'power1.inOut',
    stagger: 0.1,
    scrollTrigger: {
      trigger: id,
      toggleActions: 'play none none reverse',
    },
  });
};

const yReset = (id: string) => {
  gsap.set(id, {
    y: '100%',
  });
};

const fadeIn = (id: string, opacity: number = 1, duration: number = 0.5) => {
  gsap.to(id, {
    opacity: opacity,
    duration: duration,
    ease: 'power4.inOut',
    scrollTrigger: {
      trigger: id,
      toggleActions: 'play none none reverse',
    },
    stagger: 0.1,
  });
};

const resetOpacity = (id: string, opacity: number = 0) => {
  gsap.set(id, {
    opacity: opacity,
  });
};

type QuickSetters = {
  divX: gsap.QuickToFunc;
  divY: gsap.QuickToFunc;
  textX: gsap.QuickToFunc;
  textY: gsap.QuickToFunc;
};

const magnetoSetters = new WeakMap<HTMLElement, QuickSetters>();

const getMagnetoSetters = (magneto: HTMLElement, magnetoText: HTMLElement) => {
  let setters = magnetoSetters.get(magneto);
  if (!setters) {
    const opts = { duration: 1, ease: 'elastic.out(1, 0.3)' };
    setters = {
      divX: gsap.quickTo(magneto, 'x', opts),
      divY: gsap.quickTo(magneto, 'y', opts),
      textX: gsap.quickTo(magnetoText, 'x', opts),
      textY: gsap.quickTo(magnetoText, 'y', opts),
    };
    magnetoSetters.set(magneto, setters);
  }
  return setters;
};

const activateMagneto = (
  event: MouseEvent,
  magneto: HTMLElement,
  magnetoText: HTMLElement,
  magnetoStrength: number,
  magnetoTextStrength: number,
) => {
  const { divX, divY, textX, textY } = getMagnetoSetters(magneto, magnetoText);
  const { width, height, left, top } = magneto.getBoundingClientRect();
  const newX = ((event.clientX - left) / width - 0.5) * magnetoStrength;
  const newY = ((event.clientY - top) / height - 0.5) * magnetoTextStrength;

  divX(newX);
  divY(newY);
  textX(newX);
  textY(newY);
};

const resetMagneto = (magneto: HTMLElement, magnetoText: HTMLElement) => {
  const { divX, divY, textX, textY } = getMagnetoSetters(magneto, magnetoText);
  divX(0);
  divY(0);
  textX(0);
  textY(0);
};

const navbarEnter = (id: string) => {
  gsap.to(id, {
    x: '0%',
    opacity: 1,
    duration: 0.7,
  });
};

const navbarLeave = (id: string) => {
  const x = '100%';
  gsap.to(id, {
    opacity: 0,
    onComplete: () => {
      gsap.set(id, {
        x: x,
      });
    },
  });
};

const animateNavbarEnter = (
  navbarSelector: string,
  navbarLinksSelector: string,
  contactSelector: string,
) => {
  navbarEnter(navbarSelector);
  yToZero(navbarLinksSelector);
  fadeIn(contactSelector);
};

const animateNavbarLeave = (
  navbarSelector: string,
  navbarLinksSelector: string,
  contactSelector: string,
) => {
  navbarLeave(navbarSelector);
  yReset(navbarLinksSelector);
  resetOpacity(contactSelector);
};

// True once the first-load intro has played, so remounted heroes
// (client-side navigation back to "/") can replay their entrance directly.
let introPlayed = false;
const hasIntroPlayed = () => introPlayed;

const animateLoadingPath = (
  path: SVGPathElement,
  targetPath: string,
) => {
  const reduceMotion = matches(MEDIA.reducedMotion);
  const tl = gsap.timeline({});
  tl.to('#loading-screen', {
    // Shorter on phones: the intro shouldn't hold back the first interaction.
    delay: reduceMotion ? 0.2 : matches(MEDIA.desktop) ? 1.8 : 1.2,
    // transform (not `bottom`) so leaving the screen causes no layout shift
    yPercent: -115,
    duration: 1,
    ease: 'power2.inOut',
    onStart: () => {
      setTimeout(() => {
        introPlayed = true;
        if (document.querySelector('#hero')) animateHeroNav();
        else gsap.to('header', { y: 0, duration: 1.5, ease: 'power4.inOut' });
        document.body.classList.remove('stop-scrolling');
        window.scrollTo(0, 0);
        getLenis()?.start();
      }, 120);
    },
  });

  tl.to(
    path,
    {
      duration: 1,
      attr: { d: targetPath },
      ease: 'power2.inOut',
      onComplete: () => {
        gsap.set('#loading-screen', { display: 'none' });
      },
    },
    '<20%',
  );
};

const animateLoadingTextContainer = () => {
  gsap.fromTo(
    '#text',
    1,
    {
      yoyo: true,
      opacity: 0,
    },
    {
      opacity: 1,
      ease: 'circ.inOut',
    },
  );
};

const animateLoadingText = (id: string) => {
  gsap.to(id, {
    y: 0,
    duration: 0.8,
    ease: 'power2.inOut',
    delay: 0.2,
    stagger: 0.08,
    onComplete: () => {
      gsap.to(id, {
        delay: 0.3,
        opacity: 0,
        duration: 0.6,
        ease: 'power2.inOut',
        onComplete: () => {
          gsap.set(id, { y: '100%', opacity: 1 });
        },
      });
    },
  });
};

const animateHeroNav = () => {
  gsap.to('header', {
    y: 0,
    duration: 1.5,
    ease: 'power4.inOut',
  });

  gsap.to('#hero-name .hero-letter', {
    y: 0,
    delay: 0.2,
    duration: 1.5,
    ease: 'power4.inOut',
    stagger: 0.04,
  });

  gsap.to('#star', {
    x: 1,
    delay: 0.2,
    duration: 1.5,
    ease: 'power4.inOut',
  });

  gsap.to('.overlay', {
    y: '100%',
    delay: 0.2,
    duration: 1.5,
    ease: 'power4.inOut',
    onComplete: () => {
      gsap.set('.overlay', { display: 'none' });
    },
  });

  gsap.to('#profile-img', {
    scale: 1,
    delay: 0.4,
    duration: 1.5,
    ease: 'power4.inOut',
  });

  gsap.to(['#down-arrow', '#contact-btn', '#available-for-work', '#now-card'], {
    x: 0,
    y: 0,
    delay: 0.4,
    duration: 1.5,
    ease: 'power4.inOut',
  });

  animateSplitText('#whoAmI .letters', '#whoAmI .letters', 1.5, 0.005, 0.4);

  gsap.to('#hero', {
    scrollTrigger: {
      trigger: '#hero',
      start: 'top top',
      scrub: 1,
    },
    opacity: 0.5,
    scale: 0.9,
    translateZ: 0,
  });

  gsap.to('.hero-social-link', {
    opacity: 1,
    delay: 0.4,
    duration: 1.5,
    ease: 'power4.inOut',
  });
};

const animateAboutMeSectionLeave = (id: string) => {
  gsap.to(id, {
    yPercent: -10,
    scale: 0.95,
    ease: 'power1',
    scrollTrigger: {
      trigger: id,
      start: '75% bottom',
      scrub: 1,
    },
  });
};

export {
  hasIntroPlayed,
  xToZero,
  navbarScale,
  activateMagneto,
  resetMagneto,
  animateNavbarEnter,
  animateNavbarLeave,
  animateLoadingPath,
  animateLoadingText,
  animateLoadingTextContainer,
  animateHeroNav,
  animateSplitText,
  animateAboutMeSectionLeave,
};
