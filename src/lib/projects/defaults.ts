import { works as worksAr } from '@/lib/data.ar';
import { works as worksEn, type Work } from '@/lib/data.common';
import { projects, type Projects, type ProjectText } from './schema';

const text = (w: Work): ProjectText => ({
  name: w.name,
  category: w.category,
  summary: w.summary,
  role: w.role,
  challenge: w.challenge,
  solution: w.solution,
  highlights: w.highlights ?? [],
  learned: w.learned ?? [],
  results: w.results ?? [],
});

/** The projects as written in the data files: the seed, and the fallback when there is no database. */
export const defaultProjects: Projects = projects.parse({
  items: worksEn.map((w) => {
    const ar = worksAr.find((x) => x.slug === w.slug) ?? w;
    return {
      slug: w.slug,
      year: w.year,
      url: w.url,
      repo: w.repo,
      video: w.video,
      tags: w.tags,
      gallery: w.gallery ?? [],
      lighthouse: w.lighthouse,
      en: text(w),
      ar: text(ar),
    };
  }),
});
