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

## Backend and dashboard (since Phase 27)

- **Database:** Neon Postgres + Drizzle. Tables in `src/db/schema.ts`; change it, then `npm run db:generate` (commit the SQL in `drizzle/`) and `npm run db:migrate`. Never edit the database by hand. Migrations run on **both** Neon branches (`production` from `.env.local`, and `preview`), since deploys don't migrate.
- **Public pages stay static.** They read through `unstable_cache` with a tag (e.g. `getSiteSettings()`), and fall back to `src/lib/data*.ts` when there is no database. Admin saves call `updateTag(tag)`.
- **Every admin server action starts with `await assertAdmin()`, every admin page with `await requireAdmin()`** (`src/lib/auth/dal.ts`). `src/proxy.ts` is only a cookie check. `npm test` fails if an `admin-*` action skips it.
- **Every input is checked with Zod on the server**; links go through `safeHref` (site paths or https only).
- **Sign-in is GitHub, then a passkey** once the account has one (`src/lib/auth/second-factor*.ts`): `getAdmin()` refuses a GitHub-only session then, and passkeys are removed only through `deletePasskeyAction`.
- **Backups:** `.github/workflows/backup.yml` (weekly, restore-tested, encrypted since the repo is public). Never print data or row counts in its logs.
- **Every admin write adds an `audit_log` row.** Rate limits: `isRateLimited()` in `src/lib/ratelimit.ts`.
- **Admin code stays in `src/app/(admin)` and `src/components/admin`**: nothing from there is imported by public pages.
- **Secrets only in env** (see `.env.example`), never `NEXT_PUBLIC_`.
- **Dashboard frame:** every admin page except login lives in `src/app/(admin)/admin/(app)/`, whose layout draws the sidebar (`src/components/admin/frame`, pages listed in `src/components/admin/nav.ts`). A new page needs a `loading.tsx` (`PageSkeleton`), an entry in `nav.ts` if it's a section, and `PageCrumbs` if it's a detail page. Parts of a page that can fail on their own go in `<Suspense>` and show `SectionError`.
- **Dashboard UI is shadcn/ui** in `src/components/admin/ui` (`components.json`; add with `npx shadcn@latest add …`). Its colours come from `src/app/(admin)/admin.css`, mapped to the site tokens, so no `dark:` classes. After adding a part, keep it to the mobile rules (44px, 16px inputs). Never use it in public pages.
- **Blog posts** live in the `posts` table (`src/lib/posts`), in **Markdown, not MDX**: render with `renderMarkdown` (`src/lib/markdown`), which drops HTML and checks links and pictures. `src/content/blog/*.md` is the fallback before the import.
- **Episode lessons** are Markdown in `episodes.lesson_ar` / `lesson_en`, kept out of `readTrees` (read with `getLesson`). Their source is `lesson.md` (and optional `lesson.en.md`) next to each episode in D:\cody; `content:sync` copies one only into an empty lesson, so dashboard edits win.
- **Uploads** go straight from the browser to Vercel Blob (public store `portfolio-media`) with a token from `/api/admin/upload`, which checks the admin first.

## Workflow

- One branch per phase, merged into `develop` (push to `develop` = Vercel preview).
- `main` is production. Release only after the user says "Release to main": a merge commit `Release vX.Y.Z: …` plus a git tag, both pushed.
- Before merging: `npx eslint src`, `npx tsc --noEmit`, `npm test`, `npm run build`.
- Both languages ship together: strings live in `src/lib/data.ts` and `src/lib/data.ar.ts`.
