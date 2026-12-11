import { z } from 'zod';
import { imageSrc } from '@/lib/projects/schema';
import { safeHref } from '@/lib/settings/schema';

/*
 * Portfolio lists edited from /admin/portfolio: experience, learning, services, testimonials, uses.
 * Each language has its own lists (like data.ts and data.ar.ts). The same schema checks the form
 * on the server and the value read back from the database.
 */

export const PORTFOLIO_KEY = 'portfolio';
export const PORTFOLIO_TAG = 'portfolio';
export const SHAPES = ['glider', 'beacon', 'blinker'] as const;

const line = (max: number) => z.string().trim().min(1, 'Required').max(max);
const blank = (v: unknown) => (typeof v === 'string' && v.trim() === '' ? undefined : v);
const optionalLine = (max: number) => z.preprocess(blank, z.string().trim().max(max).optional());
const optionalHref = z.preprocess(blank, safeHref.optional());
const optionalTrue = z.preprocess((v) => (v ? true : undefined), z.boolean().optional());
const lines = (max: number, each: number) => z.array(line(each)).max(max);

export const experienceItem = z.object({
  role: line(80),
  company: line(80),
  type: line(60),
  period: line(40),
  points: lines(8, 240).min(1, 'Add at least one point'),
  current: optionalTrue,
});

export const learningItem = z.object({ title: line(100), place: line(80), year: line(30), note: line(160) });

export const serviceItem = z.object({
  title: line(60),
  body: line(400),
  headings: lines(5, 40).min(1, 'Add at least one heading'),
  shape: z.enum(SHAPES),
});

export const testimonialItem = z.object({
  quote: line(800),
  author: line(60),
  position: line(100),
  relation: optionalLine(60),
  tags: lines(6, 40),
  /** A picture on the site (/images/name.webp) or uploaded from the dashboard. */
  profile: z.preprocess(blank, imageSrc.optional()),
  link: optionalHref,
  client: optionalTrue,
});

export const usesGroup = z.object({
  group: line(60),
  items: z.array(z.object({ name: line(60), note: line(240), url: optionalHref })).min(1).max(20),
});

export const localePortfolio = z.object({
  experience: z.array(experienceItem).max(20),
  learning: z.array(learningItem).max(20),
  services: z.array(serviceItem).min(1).max(6),
  testimonials: z.array(testimonialItem).max(30),
  uses: z.array(usesGroup).max(12),
});

export const portfolio = z.object({ en: localePortfolio, ar: localePortfolio });

export type LocalePortfolio = z.infer<typeof localePortfolio>;
export type Portfolio = z.infer<typeof portfolio>;
export type PortfolioSection = keyof LocalePortfolio;
