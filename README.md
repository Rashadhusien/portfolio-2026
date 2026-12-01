# Rashad Hussein — Portfolio

Personal portfolio of **Rashad Hussein**, a full-stack developer from Egypt building fast, animated websites and web apps with Next.js.

🌐 **Live:** [rashad-hussein.vercel.app](https://rashad-hussein.vercel.app) (custom domain coming)

## Tech stack

- [Next.js 16](https://nextjs.org/) (App Router, TypeScript, static export of every page)
- [React 19](https://react.dev/)
- [GSAP](https://gsap.com/) + [@gsap/react](https://gsap.com/resources/React/) for animations
- [Lenis](https://lenis.darkroom.engineering/) for smooth scrolling
- [Tailwind CSS v4](https://tailwindcss.com/) (CSS-first `@theme` config)
- `next/font` (self-hosted woff2) and `next/og` (generated OG image and icons)

## Features

- Animated loading screen, hero, services, marquee, selected works, about, testimonials and contact sections
- A **case-study page for every project** at `/work/[slug]`
- SEO: metadata, generated 1200×630 OG image, `sitemap.xml`, `robots.txt`, web manifest and `Person` JSON-LD
- Accessibility: real buttons, keyboard-friendly menu (`Esc` to close, `inert` when closed), screen-reader text for split-letter headings and `prefers-reduced-motion` support
- Lightweight media: project videos are lazy-loaded 720p WebM with MP4 fallback and posters

## Languages

The site is bilingual: English at `/` and Egyptian Arabic (RTL) at `/ar`, with a language button in the header and menu.

- English content and interface text: [`src/lib/data.ts`](src/lib/data.ts)
- Arabic content and interface text: [`src/lib/data.ar.ts`](src/lib/data.ar.ts) — same shape as the English file
- Routes live in two root layouts: `src/app/(en)` and `src/app/(ar)/ar`; shared page components are in `src/components/pages`
- Arabic headings use **Reem Kufi**, Arabic body text **IBM Plex Sans Arabic**, and hand-written notes **Aref Ruqaa**

## Editing the content

All personal content lives in **[`src/lib/data.ts`](src/lib/data.ts)** (and its Arabic twin `data.ar.ts`):

| What | Where in `data.ts` |
| --- | --- |
| Name, email, WhatsApp, time zone, availability, CV | `site` |
| Social links | `socialLinks` |
| Services | `services` |
| Projects and case studies | `works` (`challenge`, `solution` and `highlights` are optional and appear on the case-study page once filled) |
| Testimonials | `testimonials` |
| Tech stack in the About section | `stack` |

Project media goes in `public/videos/<name>.webm`, `.mp4` and `<name>-poster.webp`, plus a background in `public/images/`.

## Getting started

```bash
npm install
npm run dev      # http://localhost:3000
npm run lint
npm run build && npm start
```

Requires Node.js 20+ (see `.node-version`).

## Project structure

```
src/
  app/                 # routes, metadata, OG image, icons, sitemap, robots, manifest
    work/[slug]/       # project case-study pages
  components/
    sections/          # Hero, Services, Works, AboutMe, People, Contact
    design/            # Loading screen, cursor, marquee, slider, footer, globe…
    common/            # Nav, Button, Link
  lib/
    data.ts            # ← all site content
    animations/        # GSAP helpers
```

## Credits

The original visual design is by [Huy Nguyen](https://www.huyng.xyz), and this site started as a Next.js port of [Ebraheem Alhetari's](https://github.com/hetari/portfolio) Vue/GSAP implementation. Since then the content, case studies, performance, SEO and accessibility work have been rebuilt and extended for this portfolio. Thanks to both of them.
