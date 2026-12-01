# تحليل كامل لبورتفوليو Rashad Hussein

> تاريخ التحليل: 30 نوفمبر 2026 — الفرع `main` (آخر commit: `b96ac22 add work5 project`)
> اتعمل: قراءة كل ملفات `src` و `public` + `eslint` + `tsc` + `next build` + `npm audit` + `npm outdated`.

---

## 0) الخلاصة في سطور

| المحور | الحالة | التعليق |
|---|---|---|
| البناء (build) | ✅ شغال | `next build` و `tsc` من غير أخطاء |
| Lint | ⚠️ | 4 errors + 11 warnings |
| الأمان | 🔴 | 7 ثغرات في الـ dependencies (1 critical في `next`) |
| الأداء | 🔴 | فيديوهات MP4 لحد **39MB** للفيديو الواحد بتتحمل كلها، chunk JS حجمه **1.2MB** |
| SEO | ⚠️ | الـ keywords بتعمل دعاية لاسم حد تاني، OG image غلط المقاس، sitemap مكرر |
| الهوية | 🔴 | **أكبر مشكلة**: الموقع نسخة من تصميم وكود حد تاني، وفيه بقايا من صاحبه الأصلي (اليمن، صنعاء، Ebraheem، hetari، brhoom) |
| الـ Accessibility | ⚠️ | أزرار معمولة `div`، مفيش `prefers-reduced-motion`، IDs مكررة |

**الفكرة الأساسية:** التقنيات والأنيميشن حلوين جدًا، بس الموقع لسه "بورتفوليو hetari باسم Rashad". عشان يبان هويتك لازم تمشي على 3 مراحل: (1) تنظيف البقايا والباجز، (2) أداء و SEO، (3) محتوى وتصميم بتوعك إنت.

---

## 1) مشاكل الهوية (أهم حاجة بالنسبالك)

### 1.1 بقايا من صاحب الكود الأصلي — لازم تتشال فورًا
| المكان | المشكلة |
|---|---|
| `src/app/layout.tsx:21,24` | الـ keywords فيها `'ebraheem alhetari'` و `'hetari'` → جوجل بيربط موقعك باسمه |
| `src/components/sections/AboutMe.tsx:65` | `alt="Headshot of Ebraheem facing a camera"` على صورتك إنت |
| `src/components/design/Footer.tsx:25` | الوقت المحلي `Asia/Aden` (اليمن) — إنت في مصر (رقمك `+20`) → `Africa/Cairo` |
| `src/lib/data.ts:75-76` | `locationPlace` = إحداثيات صنعاء، `locationCountry = 'Yemen, Sanaa'` |
| `src/lib/data.ts:80` | `dataCalLink = 'brhoom/30min'` = حجز مواعيد على حساب حد تاني |
| `src/lib/data.ts:61-70` | Resources: Pillarstack و Figma template — دي روابط بتاعة صاحب التصميم مش إنت |
| `src/lib/data.ts:72-73` | `heroText` فيه "good shit / bad shit" (مش مستخدم بس موجود في الكود العام) |
| `.github/workflows/vue.yml` | workflow بيبني **Vue** لـ `username: 'Hetari'` → شغال على كل push وبيفشل/ملوش لازمة |
| `public/manifest.json` | `start_url: "/portfolio/"` (من GitHub Pages بتاعه) |
| `public/images/esmail.webp`, `mohammad.webp` | غالبًا صور testimonials بتاعته |
| `src/components/design/LoadingScreen.tsx:75` | "Version 1.0v" |

### 1.2 اسمك مش ثابت
- الموقع: **Rashad Hussein** — اللينكدإن: **rashad-al-rifai** — الإيميل: **elrifai** — الفوتر: "© Rashad" بس — Reda في الـ testimonial كاتب "**Rashed**".
- **اختار اسم براند واحد** واستخدمه في كل حتة (الموقع، اللينكدإن، الـ OG، الـ JSON-LD، الإيميل لو تقدر، الـ handles).

### 1.3 التصميم نفسه مش بتاعك
الـ README بيقول بوضوح إن التصميم لـ Huy Nguyen والكود لـ Ebraheem Alhetari. ده مش غلط طالما الـ credit موجود، **لكن** أي حد شاف بورتفوليو hetari هيعرف إنه نسخة → ده بيقلل قيمتك كـ "creative developer". الحل التدريجي:
1. **ألوانك**: الـ palette `flax-smoke` (بيج/زيتي) هي palette التصميم الأصلي. اعمل palette خاص بيك (لون accent واحد مميز يبقى "لونك").
2. **اللوجو**: `Dev©` في الـ nav عام جدًا → اعمل monogram (مثلًا `RH`) واستخدمه في favicon و nav و loading screen.
3. **الخطوط**: غير على الأقل خط العناوين (CabinetGrotesk هو خط التصميم الأصلي).
4. **سيكشن واحد على الأقل من تأليفك بالكامل** (مثلًا case study أو Tech-stack تفاعلي) عشان يبان أسلوبك.
5. لما تخلص الـ redesign حدّث الـ README (اكتب "inspired by" بدل "port of").

### 1.4 الكلام (Copy) عام ومش بيحكي عنك
- الـ description في الميتا لغويًا مكسور: *"A freelance who is experienced in full-Stack Developer"* → مثال: *"Rashad Hussein — Egyptian full-stack developer building fast, animated Next.js apps and platforms (LMS, event systems, dashboards)."*
- About Me: كلام عام ("feel-good sensation"، "&Xopf;") ومافيهوش: إنت مين، منين، اتعلمت إزاي، اشتغلت فين (Huma Volve مذكورة في testimonial بس مش عندك!)، بتحب تعمل إيه.
- Services: *"User-Friendly interface don't happen by chance"* → غلط نحوي (interfaces).
- Works: *"Plumming Services"* → **Plumbing**.
- "Available Sep '24" في الـ Contact ثابتة وقديمة (`Contact.tsx:66`).
- "Available for freelance work — {الشهر الحالي}" في الـ Hero بتتحسب أوتوماتيك = الشهر الحالي دايمًا → مش معلومة حقيقية. خليها من `data.ts` أو احذفها.

---

## 2) باجز وتصليحات (Bugs)

| # | الأولوية | الملف | المشكلة | الحل |
|---|---|---|---|---|
| B1 | 🔴 | `sections/Works.tsx:16-55` | الفيديوهات بتشاور على `.mp4` (work4.mp4 = **39MB**، work1 = 9MB، work2 = 8MB) مع إن نسخ `.webm` أصغر بـ 3-10 مرات موجودة | استخدم `<source>` webm + mp4 fallback، `preload="none"`، `poster`، ويفضل ترفعهم على CDN |
| B2 | 🔴 | `Works.tsx` | الفيديوهات مافيهاش `loop` و `playsInline` → على iPhone ممكن تفتح fullscreen، وبتقف بعد مرة | ضيف `loop playsInline` + `pause()` لما تخرج من الشاشة |
| B3 | 🟠 | `Works.tsx:26,53` | مشروع "Plumbing" و "Content Platform" الاتنين بيستخدموا نفس الخلفية `5.webp` | خلفية لكل مشروع |
| B4 | 🟠 | `AboutMe.tsx:64` | بيستخدم `profile2.jpg` (375KB) مع إن `profile2.webp` موجودة | غير لـ webp (أو سيب `next/image` يعمل optimize — وده بيحصل أصلًا، بس الأصل لازم يبقى صغير) |
| B5 | 🟠 | `app/layout.tsx:6` | `export const dynamic = 'force-dynamic'` → الصفحة بتترندر على السيرفر مع كل request بدل ما تبقى static | امسح السطر → الصفحة تبقى `○ Static` |
| B6 | 🟠 | `public/sitemap.xml` + `app/sitemap.ts` | فيه sitemap مرتين، والـ XML اللي في public الـ namespace بتاعه غلط (`rashadhussein.com/sitemap/0.9` بدل `sitemaps.org`) | امسح `public/sitemap.xml`، وفي `sitemap.ts` غير `hourly` لـ `monthly` |
| B7 | 🟠 | `common/Button.tsx:29,49` | كل زرار عليه `id="button"` → IDs مكررة كتير في الصفحة (HTML غلط) | شيل الـ id |
| B8 | 🟠 | `design/Marquee.tsx:43` | بيعمل `cloneNode` جوا `useGSAP` من غير cleanup → في dev (StrictMode) أو re-mount العناصر بتتضاعف، ومفيش handling لـ resize | اعمل الـ clones في JSX، واستخدم `horizontal-loop.js` اللي عندك أصلًا أو CSS animation |
| B9 | 🟡 | `Works.tsx:194-197` | العداد `0{index+1}` هيبقى `010.` لو عديت 9 مشاريع | `String(index+1).padStart(2,'0')` |
| B10 | 🟡 | `SamsungError.tsx` | خطوات الحل ناقصة ("Labs" → "Enable...") ومفيش "Settings →"، وبيوقف الـ scroll | يا تصلح التعليمات يا تشيل المودال وتحل مشكلة الـ dark mode بـ CSS (`color-scheme: only light`) |
| B11 | 🟡 | `Slider.tsx:27` | Reda كاتب "Rashed" | صحح الاسم (بعد إذنه) |
| B12 | 🟡 | `.node-version` | فيه مسافة قبل `20` | `20` (ويفضل `22` LTS) |
| B13 | 🟡 | `Hero.tsx:55-64` | نفس الجملة مكتوبة مرتين (sr-only + SplitText) → قارئ الشاشة بيقراها مرتين وكل حرف في span | `aria-hidden` على الـ SplitText، وسيب الـ sr-only |

### Lint (4 errors)
- `setState` جوا `useEffect` مباشرةً: `AppShell.tsx:22`، `LenisProvider.tsx:30`، `Hero.tsx:15` → استخدم `useSyncExternalStore` أو lazy initial state أو احسب القيمة وقت الـ render على الكلاينت.
- `functions/index.ts:53` → `let index` → `const`.
- Warnings: imports مش مستخدمة في `Nav.tsx` (gsap)، `LoadingScreen.tsx` (useEffect)، `Slider.tsx` (useEffect, useRef, SplitText)، `Hero.tsx` (socialLinks)، parameters مش مستخدمة في `splitTextIntoChars`.

---

## 3) الأمان والـ Dependencies

`npm audit` (production): **7 ثغرات — 1 critical, 4 high, 2 moderate**
- `next 16.2.9` → **critical** (middleware bypass + DoS). حدّث لـ `16.4.x`.
- `postcss`, `nanoid`, `sharp`, `source-map-js` → بتتحل مع تحديث next.
- `moment` → path traversal (moderate) — والأحسن تشيله خالص (شوف 4.2).

تحديثات متاحة: `gsap 3.12 → 3.15`، `lenis 1.2 → 1.3`، `tailwindcss 4.0 → 4.3`، `react 19.2 → 19.3`، `lottie-react` (أو شيلها).

```powershell
npm i next@latest eslint-config-next@latest react@latest react-dom@latest gsap@latest lenis@latest
npm i -D tailwindcss@latest @tailwindcss/postcss@latest
npm audit
```

---

## 4) الأداء (Performance)

### 4.1 حجم الريبو والأصول — **128MB فيديوهات**
| ملف | الحجم | مستخدم؟ |
|---|---|---|
| `videos/project1.mp4` | 30.8MB | ❌ |
| `videos/project2.mp4` | 19.6MB | ❌ |
| `videos/project3.mp4` | 8.8MB | ❌ |
| `videos/work4.mp4` | **39MB** | ✅ (بدل work4.webm 4MB!) |
| `images/profile.png` | 1.77MB | ❌ |
| `images/*.jfif`, `esmail.webp`, `mohammad.webp`, `1.webp` | — | ❌ |
| `videos/earth.json`, `videos/contact.webp` | — | ❌ (الـ earth المستخدم في `src/data`) |
| `next.svg`, `vercel.svg`, `file.svg`, `globe.svg`, `window.svg` | — | ❌ (من create-next-app) |
| `og-pic.webp` = `profile.webp` = `images/profile.webp` | نفس الملف 3 مرات | |
| `src/lib/horizontal-loop.js` | — | ❌ |

**الحل:** امسح غير المستخدم، واضغط الفيديوهات (ffmpeg → webm/AV1 ~720p ~1-2MB)، وحطهم على CDN (Cloudinary / Vercel Blob / Bunny) أو Git LFS. الريبو هيبقى أخف بكتير.

```powershell
ffmpeg -i work4.mp4 -vf "scale=1280:-2,fps=30" -c:v libvpx-vp9 -crf 38 -b:v 0 -an work4.webm
```

### 4.2 JavaScript
- فيه chunk واحد **1.2MB** → المتهم الأساسي `moment-timezone` (بيشيل داتا كل الـ timezones). استبدله بـ:
  ```ts
  new Intl.DateTimeFormat('en-US', { timeZone: 'Africa/Cairo', hour: 'numeric', minute: '2-digit', second: '2-digit' }).format(new Date())
  ```
- `lottie-react` + `earth.json` (68KB) عشان كرة أرضية صغيرة 100px → استبدلها بـ SVG/CSS animation أو فيديو webm صغير.
- `app/page.tsx` كله `'use client'` → خلي الصفحة Server Component وخلّي بس السيكشنز اللي فيها أنيميشن client.
- `MotionPathPlugin` و `ScrollToPlugin` متسجلين ومش مستخدمين.

### 4.3 الخطوط
- Bricolage Grotesque بتتحمل **3 مرات** (`preload` + `<link>` + `@import` في `globals.css`) → استخدم `next/font/google` مرة واحدة (self-hosted + بدون layout shift).
- `CabinetGrotesk` و `Switzer` بصيغة TTF (100KB + 141KB) → حولهم لـ **woff2** واستخدم `next/font/local`.
- `--font-body: 'body'` معرّف بس مفيش `@font-face` باسم body → Switzer مش متحمل أصلًا (ملف ميت).

### 4.4 تجربة أول تحميل
- Loading screen ثابت **3 ثواني** + Lenis بيستنى **2 ثانية** + scroll مقفول → الزائر (والـ recruiter) بيستنى قبل ما يشوف أي حاجة، و LCP بيتأخر.
  → خلّيه ~1.2 ثانية، أو يظهر بس أول زيارة (`sessionStorage`)، وزرار skip.
- Noise overlay: SVG `feTurbulence` بحجم ضعف الشاشة fixed فوق كل حاجة → تقيل على الموبايل. استبدله بـ PNG noise صغير متكرر (`background-image`).
- `next.config.ts`: ضيف `formats: ['image/avif', 'image/webp']`.

---

## 5) SEO

| المشكلة | الحل |
|---|---|
| keywords فيها اسم hetari | امسحهم وحط: Rashad Hussein, رشاد حسين, Next.js developer Egypt, مطور ويب مصر, full-stack developer Cairo |
| OG image = صورة البروفايل (مقاسها مش 1200×630) | اعمل `app/opengraph-image.tsx` (بـ `next/og`) فيه اسمك + تايتل + لونك |
| مفيش structured data | ضيف JSON-LD من نوع `Person` (name, jobTitle, url, sameAs: GitHub/LinkedIn/...، address: Egypt) |
| صفحة واحدة بس | صفحات `/work/[slug]` لكل مشروع = صفحات إضافية تتفهرس على كلمات زي "TEDx event management system" |
| `locale: 'en_US'` بس | لما تعمل العربي: `alternates.languages` + `hreflang` |
| `public/manifest.json` قديم | اعمل `app/manifest.ts` بأيقونات 192/512 و `start_url: '/'` |
| alt texts ضعيفة | `alt="work-background"` → اسم المشروع |
| `robots: 'index, follow'` كـ string | استخدم الـ object form (اختياري) |

---

## 6) Accessibility (وده كمان بيبان في الهوية: "developer بيهتم بالتفاصيل")

- زرار الـ burger (`BurgerMenuBtn.tsx`) و زرار scroll-to-top (`Footer.tsx:83`) معمولين `div` + `onClick` → خليهم `<button>` بـ `aria-label` و `aria-expanded`.
- الـ navbar وهو مقفول لسه الروابط اللي جواه بتاخد focus بالـ Tab → `inert` أو `hidden` لما يكون مقفول.
- مفيش احترام لـ `prefers-reduced-motion` → اقفل Lenis والأنيميشن التقيلة لو المستخدم طالب كده (`gsap.matchMedia()`).
- `::-webkit-scrollbar { width: 0 }` بيخفي الـ scrollbar على الديسكتوب → ناس كتير بتتوه. خليه رفيع بلونك بدل ما يختفي.
- الـ cursor المخصص بيكتب "view" بس مفيش focus styles واضحة للكيبورد.
- `role="marquee"` على عنصر مكرر → `aria-hidden` على النسخ المكررة.
- Contrast: نصوص `text-flax-smoke-500/70` على الأسود ممكن تكون تحت 4.5:1 — راجعها.

---

## 7) جودة الكود (Code quality)

- **IDs عالمية في كل حتة** (`#magneto`, `#index`, `#cursor`, `#quote-text`) + `document.getElementById` → استخدم `useRef` و `useGSAP({ scope })`. ده هيحل مشاكل التكرار ويخلي الكومبوننتس reusable.
- **الداتا متفرقة**: المشاريع في `Works.tsx`، الخدمات في `Services.tsx`، الـ testimonials في `Slider.tsx`، الإيميل متكرر 2 مرات hard-coded، رقم الواتساب 3 مرات → اجمع كل ده في `src/lib/data.ts` (أو `content/*.json` / MDX) — **ده أساسي لو هتعمل نسخة عربي**.
- `Button.tsx`: نفس الـ markup متكرر مرتين (a و button) → استخرجه في component داخلي.
- `Link.tsx`: الـ SVG متكرر مرتين.
- `animations/index.ts`: `activateMagneto` بيعمل 4 `quickTo` جديدة مع **كل حركة ماوس** → اعملهم مرة واحدة في الـ effect.
- `ServicesCard` بيستخدم `dangerouslySetInnerHTML` للـ SVG → خليهم React components.
- كود ميت: `horizontal-loop.js`, `displayNone`/`samsungErrorModal` (لو شلت المودال), `locationPlace`, `dataCal*`, `heroText`، الـ social links المعلّقة في `Hero.tsx:91-101`.
- `tsconfig` بيستثني `reference-vue` (فولدر مش موجود).
- `.gitignore` نسخة Vite (فيه `dist`, `dist-ssr`) — نضّفه وضيف `.env*`, `.vercel`, `next-env.d.ts`.
- مفيش أي tests — على الأقل Playwright smoke test (الصفحة بتفتح، الروابط شغالة، مفيش console errors).
- CI: امسح `vue.yml` وحط workflow بيعمل `npm ci && npm run lint && npm run build` على كل PR.
- `.prettierrc` موجود بس مفيش script `format` ولا prettier في الـ devDependencies.

---

## 8) أفكار تطوير عشان تُظهر هويتك (Features)

مرتبة من الأكثر تأثير للأقل:

1. **Case study لكل مشروع** `/work/[slug]`: المشكلة → دورك → القرارات التقنية → صور/فيديو → النتيجة (أرقام لو عندك: عدد مستخدمين، تذاكر اتباعت في TEDx، سرعة...). ده أكتر حاجة بتفرق مع العملاء والشركات.
2. **About حقيقي**: قصتك، منين (مصر)، Timeline خبرة (Huma Volve...)، تعليم، **Tech stack** بأيقونات، زرار **Download CV**.
3. **نسخة عربي كاملة RTL** (مكتوبة في الـ README كخطة) — قليل جدًا من البورتفوليوهات المصرية عندها عربي متعوب عليه. استخدم `next-intl` و `[locale]` routing و خط عربي يليق (IBM Plex Sans Arabic / Alexandria / Readex Pro).
4. **Contact حقيقي**: الـ README بيقول "contact form" ومفيش → form بـ Server Action + Resend (أو Formspree)، + cal.com بلينك **بتاعك**، + الإيميل.
5. **محتوى/تعليم**: إنت بتعمل محتوى على TikTok/Instagram (`rashadhussein.dev`) → سيكشن "Content / Videos" أو `/blog` بـ MDX. ده بيبني personal brand وبيجيب SEO.
6. **GitHub activity / Now playing / Currently learning** — لمسات شخصية صغيرة بتدي حياة للموقع.
7. **Testimonials أكتر** (2 بس دلوقتي) — اطلب من عملاء TEDx / Link Design / زمايلك، وحط لينك LinkedIn لكل واحد للمصداقية.
8. **Dark/Light toggle** بألوانك.
9. **Analytics**: Vercel Analytics + Speed Insights (مجاني) عشان تعرف مين بيزور وإيه بيتقفل عليه.
10. **صفحة 404 مخصصة** بنفس الستايل (`app/not-found.tsx`) — لمسة إبداعية صغيرة.
11. **Easter egg / command palette (⌘K)** — بيفكّر الزائر إنك developer بتهتم بالتفاصيل.

---

## 9) خطة التنفيذ المقترحة

### المرحلة 1 — تنظيف وتصليح (يوم واحد) 🔴
- [ ] شيل كل بقايا hetari (القسم 1.1) + صحح الاسم والـ alt والـ timezone.
- [ ] امسح `vue.yml` وحط CI بسيط (lint + build).
- [ ] حدّث `next` والـ deps (الثغرات).
- [ ] صلّح الـ 4 lint errors + الـ warnings.
- [ ] امسح `force-dynamic`، `public/sitemap.xml`، الملفات والفيديوهات غير المستخدمة.
- [ ] Works: webm + `preload="none"` + `loop playsInline` + poster + خلفية لكل مشروع + "Plumbing".
- [ ] صحح الـ copy (description، Services، Available Sep '24).

### المرحلة 2 — أداء و SEO (2-3 أيام) 🟠
- [ ] `next/font` لكل الخطوط (woff2)، شيل التحميل التلاتي.
- [ ] شيل `moment-timezone` و `lottie-react`.
- [ ] قصّر الـ loading screen + reduced-motion.
- [ ] OG image ديناميك + JSON-LD Person + `app/manifest.ts`.
- [ ] نقل الفيديوهات لـ CDN وضغطها.
- [ ] Accessibility (buttons, inert, focus, scrollbar).
- [ ] اجمع كل الداتا في `data.ts`.

### المرحلة 3 — الهوية والمحتوى (أسبوع+) 🟢
- [ ] palette + لوجو + خط عناوين بتوعك.
- [ ] صفحات case studies.
- [ ] About حقيقي + CV + tech stack.
- [ ] Contact form + cal.com بتاعك.
- [ ] نسخة عربي RTL.
- [ ] Blog/Content + Analytics + 404.

---

## ملحق: نتائج الأدوات

```
next build      ✓ Compiled successfully  —  / = ƒ (Dynamic) بسبب force-dynamic
tsc --noEmit    ✓ 0 errors
eslint src      ✖ 15 problems (4 errors, 11 warnings)
npm audit       7 vulnerabilities (2 moderate, 4 high, 1 critical) — next, postcss, sharp, nanoid, source-map-js, moment, baseline-browser-mapping
أكبر JS chunk   1.2MB  (moment-timezone غالبًا)
public/videos   128MB
```

---

## 10) حالة التنفيذ (اتحدثت بعد الشغل)

كل الشغل على فرع `develop` (local بس — ماحصلش أي push). كل phase ليها branch اتعملها merge في `develop`:
`phase-1/cleanup-fixes` → `phase-2/perf-seo` → `phase-3/identity`. فرع `main` ماتلمسش.

### ✅ اتعمل
- **Phase 1:** شيل كل بقايا hetari، كل المحتوى بقى في `src/lib/data.ts`، صفر ثغرات، صفر lint errors، الصفحة static، الفيديوهات من ~61MB لـ ~5MB، `public/` من 128MB لـ 9MB، CI جديد.
- **Phase 2:** خطوط `next/font` (woff2)، شيل `moment-timezone` و `lottie-react`، loading أقصر، reduced-motion، OG image متولّدة، أيقونات RH، manifest، JSON-LD، scrollbar ظاهر.
- **Phase 3:** صفحة case study لكل مشروع `/work/[slug]`، اللوجو بقى "Rashad©"، About فيه Stack + زرار CV (بيظهر لما تحط `cvUrl`)، صفحة 404، README جديد.

### 📝 محتاج منك (محتوى مقدرش أخمّنه)
- في `data.ts`: املأ `challenge` / `solution` / `highlights` لكل مشروع (أرقام ونتايج حقيقية لو موجودة).
- حط CV في `public/cv.pdf` وخلي `cvUrl: '/cv.pdf'`.
- `availableFrom`: حاليًا "Now".
- راجع الـ summaries بتاعة المشاريع وجملة About (كتبتها من الـ tags والـ categories بس).
- testimonial بتاع Reda: صححت "Rashed" لـ "Rashad" — اتأكد إنه موافق.

### ⏭️ الخطوة الجاية (مااتعملتش)
- **هوية بصرية خاصة بيك:** palette/لون accent وخط عناوين جديد (محتاج ذوقك).
- **النسخة العربي RTL** (`next-intl`).
- **Contact form** حقيقي (محتاج حساب Resend/Formspree) + cal.com بلينك بتاعك.
- Analytics (Vercel Analytics لو الموقع على Vercel).
- مسح الفيديوهات القديمة من **تاريخ git** (لسه 128MB في الـ history) — محتاج `git filter-repo` و force push، فده قرارك.
- Node المحلي 20.15: Tailwind متثبت على 4.3.3 عشان 4.3.4+ محتاج Node ≥ 20.19. لو حدّثت Node لـ 22 تقدر ترفعه.
