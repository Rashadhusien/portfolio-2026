import type * as En from './data';
import type * as Ar from './data.ar';

/** Picks the parts of a language's data module that pages and components read. */
export const buildDict = (d: typeof En | typeof Ar) => ({
  site: d.site,
  navLinks: d.navLinks,
  navbarLinks: d.navbarLinks,
  socialLinks: d.socialLinks,
  now: d.now,
  morePages: d.morePages,
  nowPage: d.nowPage,
  uses: d.uses,
  stack: d.stack,
  experience: d.experience,
  learning: d.learning,
  services: d.services,
  works: d.works,
  testimonials: d.testimonials,
  pillars: d.pillars,
  course: d.course,
  ui: d.ui,
});

export type Dict = ReturnType<typeof buildDict>;
