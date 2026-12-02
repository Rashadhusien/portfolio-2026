# Portfolio — working rules

Rashad Hussein's portfolio: Next.js 16 App Router, React 19, Tailwind v4, GSAP + Lenis. English at `/`, Arabic (RTL) at `/ar`. Plan and status: [ROADMAP.md](ROADMAP.md).

## Mobile first (applies to every change)

Most visitors are on phones. Every new or changed section, page, animation or tool is designed and built for mobile first, then enhanced for tablet and desktop. A change is not done until:

- **CSS starts from mobile.** Base classes are the phone layout; `md:` / `lg:` add the larger layouts. Use `max-*:` variants only when there is no other way.
- **Checked at 360, 390 and 412px wide**, in English and Arabic, light and dark, before checking desktop.
- **Touch:** every tap target is at least 44×44px; nothing important is reachable by hover only (hover effects sit in `@media (hover: hover)`).
- **Speed on mobile:** the mobile PageSpeed score does not drop; new JS loads only when needed; images have mobile-first `sizes`.
- **Animation:** the phone version is designed first (shorter, lighter); desktop adds to it. Respect `prefers-reduced-motion`.
- **Screen:** use `svh`/`dvh`, not `vh`; account for safe areas (`env(safe-area-inset-*)`); form inputs are at least 16px.
- **Breakpoints in JS** use `matchMedia`, not `window.innerWidth`, and prefer CSS when it can do the job.

## Workflow

- One branch per phase, merged into `develop` (push to `develop` = Vercel preview).
- `main` is production. Release only after the user says "Release to main": a merge commit `Release vX.Y.Z: …` plus a git tag, both pushed.
- Before merging: `npx eslint src`, `npx tsc --noEmit`, `npm run build`.
- Both languages ship together: strings live in `src/lib/data.ts` and `src/lib/data.ar.ts`.
