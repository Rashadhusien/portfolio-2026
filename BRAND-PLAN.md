# خطة المرحلة الجاية: الموقع بهوية رشاد البصرية

> المصادر: `D:\cody\rashad-brand-system` (البراند بوك + tokens + اللوجو + motifs)، `D:\cody\social-identity\identity.md`، `خطة إطلاق البراند`، والـ CV.
> الفكرة: الموقع يبطّل يبان كإنه قالب Huy Nguyen، ويبقى **"دفتر developer بيبني حاجات حقيقية وبيتعلم bioinformatics قدامكم"**، وهو الـ hub اللي بيجمع كل حاجة.

## اللي هنمشي عليه من البراند بوك

| العنصر | القيمة | إزاي هيتطبق في الموقع |
|---|---|---|
| الأرضية | `paper #F3EEE4` | بدل `flax-smoke-50` |
| النص | `ink #1B1A18` و `ink-muted #5C564D` | بدل الزيتي |
| السيكشنز الغامقة | ثيم `ink` (`#161513` / `#22201D`) | Services و Works و About |
| لون البراند | `red #DB3A2B`: بلوكات كبيرة بس، و `red-ink` للنص الصغير | زرار Get in touch، الـ cursor، كارت Contact، خلية اللوجو |
| البيولوجي | `teal #2A8275` | كل حاجة تخص pillar C (الكورس، صفحة Content) |
| لون تالت | `mustard #E8B14A` | الهايلايتر والكروت المرقمة |
| قاعدة | 60٪ paper / 30٪ ink / **10٪ لون واحد** | مفيش أكتر من لونين في السكشن |
| Display | **Fraunces** (لاتيني) و **Amiri** (عربي) | العناوين الكبيرة بدل Cabinet Grotesk |
| Text | **IBM Plex Sans Arabic** | بدل Switzer و Bricolage |
| Code | **JetBrains Mono** | الأرقام والـ labels والتاجز |
| Hand | **Caveat** (مرة واحدة في السكشن) | تعليق بخط الإيد |
| اللوجو | حرف R من خلايا Life grid، والخلية الحمرا هي الـ cursor | nav و favicon و loading و OG |
| Motifs | Life grid · Line boil · Comic burst (مرة واحدة في الصفحة) | loading والهيرو والفوتر · أسهم · Contact |
| الصوت | مصري بسيط، صادق، عملي، من غير مبالغة ولا إيموجي | كل الـ copy |

---

## Phase 4 — أساس البراند (tokens + خطوط + لوجو) `phase-4/brand-foundation`
- [ ] tokens البراند في `globals.css` (`@theme`) بنفس الأسامي: `paper`, `ink`, `line`, `red`, `red-ink`, `teal`, `mustard`… وشيل palette `flax-smoke`.
- [ ] الخطوط بـ `next/font/google`: Fraunces، IBM Plex Sans Arabic، JetBrains Mono، Caveat، Amiri، وشيل Cabinet و Switzer و Bricolage.
- [ ] كومبوننت `<RHMark />` من `rh-mark.svg` (نسخة paper ونسخة ink)، ويتحط في الـ nav والـ loading والـ favicon والـ apple-icon والـ OG image.
- [ ] كل الألوان المكتوبة hard-coded (`#0B0B0A`، `#8C8C73`…) تتحول لـ tokens.
- [ ] الهيرو: اسم "RASHAD" بـ Fraunces بدل الـ SVG المنسوخ، والنجمة تتشال ويتحط مكانها اللوجو.

## Phase 5 — التوقيع البصري (motifs) `phase-5/brand-motifs`
- [ ] **Life grid**: canvas بيشغّل Game of Life بخلايا `space-3` بألوان الـ tokens، في الـ loading screen (بيكوّن حرف R في الآخر) وخلفية هادية للفوتر. ويحترم `prefers-reduced-motion` (فريم ثابت).
- [ ] **Line boil**: سهم/دايرة بخط الإيد بالأحمر بيترعش (3 فريمات)، واحد بس في كل سكشن، يشاور على حاجة مهمة (زي "Available now" أو أول مشروع).
- [ ] **Comic burst**: مرة واحدة في الصفحة كلها، على "Let's make it happen" في Contact.
- [ ] الـ grain overlay يبقى texture ورق خفيف بدل noise رمادي.
- [ ] الـ cursor المخصص بيبقى خلية حمرا (زي cursor اللوجو).

## Phase 6 — محتوى حقيقي من الـ CV `phase-6/real-content`
- [ ] سكشن **Experience** (timeline):
  - Front-End Developer Intern · 3D Diagnostix Inc. (Remote) · Jul 2026 – الآن
  - IT Lead · TEDx New Cairo STEM Youth (Remote) · Jan – Jul 2026
  - Front-End Developer Intern · Huma-volve (Remote) · Nov 2025 – Jan 2026
- [ ] المشروع اللي اسمه "Content Platform" اسمه الحقيقي **Books with Arwa – Personal Brand Website** (Sep 2026)، فيتصحح الاسم والوصف.
- [ ] case study بتاعة TEDx تتملى من الـ CV: auth، event registration، dynamic content management، Vercel، Cloudinary، performance و accessibility.
- [ ] **Learning**: JS Mastery (Advanced Frontend، 2025)، Route (Programming Fundamentals، 2024)، Elzero (Frontend، 2023)، و Capital University (2025–2029).
- [ ] زرار **Download CV** (`public/cv.pdf`).
- [ ] الـ copy يتكتب بصوت البراند: صادق ومن غير مبالغة ("making good shit since 2023" لأ، "ببني مواقع من 2023" آه).

## Phase 7 — صفحة Content (الـ hub) `phase-7/content-hub`
- [ ] صفحة `/content` (مكتوبة في خطة الإطلاق): الـ pillars التلاتة بألوانهم: Build in public (أحمر)، Code × Biology (teal)، كودي في دقيقة (mustard).
- [ ] كورس **Perl و BioPerl من الصفر**: 27 فيديو في 7 أقسام، ولينك القناة `@code-with-rashad`.
- [ ] لينكات المنصات: YouTube و Instagram و TikTok و LinkedIn، وكل لينك ناقص يفضل مستخبي لحد ما يتملى في `data.ts`.
- [ ] لينك "Content" في الـ nav والفوتر.

## Phase 8 — نسخة عربي RTL `phase-8/arabic`
- [ ] `/ar` بنفس الصفحات، `dir="rtl"`، Amiri للعناوين و IBM Plex Sans Arabic للنص.
- [ ] كل النصوص في dictionaries (`en` / `ar`) داخل `data.ts`.
- [ ] زرار تبديل اللغة، و `hreflang` في الـ metadata والـ sitemap.

## Phase 9 — مراجعة وتسليم
- [ ] Lighthouse (performance / a11y / SEO) على الموبايل والديسكتوب.
- [ ] مراجعة الـ contrast بالألوان الجديدة (red-ink على paper، paper على red).
- [ ] اختبار reduced motion والكيبورد.
- [ ] **merge لـ main مع رشاد بس** (مفيش push من غير إذنه).

---

### قرارات خدتها (لو مش عاجبك قولّي)
- **المسمّى:** "Front-End Developer" زي الـ CV واللينكدإن، والـ tagline بيقول إنك بتبني full-stack كمان.
- **الهيرو:** بالإنجليزي، والعربي في Phase 8.
- **الـ CV:** في `public/cv.pdf` وهيبقى public. فيه رقم تليفونك (هو أصلًا ظاهر في لينك الواتساب) والمنطقة اللي ساكن فيها.
- **الـ handles:** سيبت `rashadhussein.dev` زي ما هي، وضفت YouTube `@code-with-rashad`. الهاندل `@code_with_rashad` مستني إنك تتأكد إنه فاضي.

---

## الحالة (1 ديسمبر 2026)

| Phase | الحالة | الفرع |
|---|---|---|
| 4 · أساس البراند | ✅ اتعمل واتعمله merge في `develop` | `phase-4/brand-foundation` |
| 5 · التوقيع البصري | ✅ | `phase-5/brand-motifs` |
| 6 · محتوى من الـ CV | ✅ | `phase-6/real-content` |
| 7 · صفحة Content | ✅ | `phase-7/content-hub` |
| 8 · نسخة عربي | ⏸️ مستنية قرارك (الكلام العربي محتاج يتكتب بصوتك) | — |
| 9 · مراجعة وتسليم + merge لـ main | ⏸️ بعد 8 | — |

**اتغير عن الخطة:**
- خلفيات المشاريع (صور الكنبة والأباجورة) اتشالت، والفيديو بقى جوه ScreenCard بالبراند، والخلفية بتبقى حمرا وقت الـ hover.
- عنوان About بقى "Builds things, learns in public /" لأن "Web-animator" كان بيتقسم في نص الكلمة.
- `course.playlistUrl` فاضي، فالصفحة بتكتب "first episodes coming soon". أول ما تنزل البلاي ليست حط اللينك في `data.ts`.
- `window.gsap` بيتعرض في وضع التطوير بس، عشان نقدر نجرّب الأنيميشن. مش موجود في الـ production build.
