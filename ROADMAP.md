# خطة الموقع لقدام — Roadmap

> آخر تحديث: 2 ديسمبر 2026 · production: **v2.6.1** على `main` ← https://rashad-hussein.vercel.app
> اللي اتعمل في الأول (Phases 1–10) مكتوب في [PORTFOLIO-ANALYSIS.md](PORTFOLIO-ANALYSIS.md) و [BRAND-PLAN.md](BRAND-PLAN.md).

## الوضع دلوقتي

| | الحالة |
|---|---|
| الموقع | ✅ live على Vercel، إنجليزي `/` وعربي `/ar`، فيه مدونة وصفحة تواصل و case studies |
| الفروع | `main` = production (أي push بيعمل deploy) · `develop` = preview · branch لكل phase |
| الإصدارات | v2.0 البراند · v2.1–2.2 سرعة الموبايل · v2.3 التواصل · v2.4 case studies · v2.5 المدونة · v2.6 اللمسات (dark mode، Ctrl+K، Life grid) · v2.6.1 إصلاحات PageSpeed |
| PageSpeed (قبل v2.6.1) | موبايل: EN 89 · AR 77 · ديسكتوب: EN 95 · AR 90 · SEO 100 · Best Practices 100 · Accessibility 97–100 |
| الدومين | ⏸️ لسه (العنوان دلوقتي `rashad-hussein.vercel.app` في الـ canonical والـ sitemap) |

## اللي مستني منك 👇

- لينك **cal.com** (زرار "احجز مكالمة" مستخبي لحد ما يتحط في `data.ts`).
- **أسعار الباقات** (أو نكتب "تواصل للسعر").
- **تفعيل** Vercel Analytics و Speed Insights من الـ dashboard.
- تأكيد صياغة الـ **testimonials**.
- **الدومين**: لما تشتريه نغيّر سطر واحد (`site.url`) ونسجّل في Search Console.
- تجيب PageSpeed تاني على v2.6.1 عشان نعرف وصلنا فين.

---

## اللي اتعمل (Phases 11–17)

| Phase | اتعمل | فاضل فيها |
|---|---|---|
| 11 · الإطلاق | live على Vercel، كود Analytics، CLS من 0.8 لـ 0.04 | تفعيل Analytics، الدومين، Search Console، تجربة على iPhone حقيقي |
| 12 · Case studies | حكايات حقيقية لكل مشروع، معرض صور، testimonials | أرقام أكتر، فلتر للمشاريع، 3D Diagnostix (لو مسموح) |
| 13 · التواصل | فورم بـ Resend، صفحة `/contact` | cal.com، الباقات والأسعار |
| 15 · المدونة | MDX بلغتين، RSS، OG متولدة، teaser في الرئيسية | بوستات أكتر |
| 16 · اللمسات | Life grid بتلعب بيه وبيكتب كلمات، dark mode، Ctrl+K، page transitions، easter egg، OG عربي | — |
| 17 · الجودة | خطوط حسب اللغة، intro أخف، posters AVIF، CLS أقل | شوف Phase 22 |

---

## Phase 14 — مركز المحتوى (Content hub) 🎬 (لسه · 3–4 أيام)

**الهدف:** الموقع يبقى البيت بتاع "Code with Rashad"، وبيتحدث لوحده.

- [ ] **آخر فيديوهات اليوتيوب** تتجاب أوتوماتيك من الـ RSS بتاع القناة (من غير API key)، وتتحدث كل ساعة.
- [ ] صفحة **`/course`** لكورس Perl و BioPerl: كل حلقة ليها حالتها (نزلت / جاية) ولينكها، من جدول `STATUS.md` في `D:\cody`.
- [ ] صفحة لكل حلقة (`/course/ep01`): الفيديو، والكود، وملخص. بتجيب زيارات من جوجل للي بيدوروا على "Perl بالعربي".
- [ ] **معرض الشورتس** ("كودي في دقيقة").
- [ ] **Newsletter** بسيط (Resend Audiences): "ابعتلي لما تنزل حلقة جديدة".

**محتاج منك:** أول بلاي ليست تنزل، ولينكات الحلقات.

---

## Phase 18 — أحدث حاجات Next.js 16 و React 19 ⚛️ (أولوية عالية · 2–3 أيام)

**الهدف:** نستخدم المزايا الجديدة اللي بتخلي الموقع أسرع وأخف من غير ما شكله يتغير.

- [ ] **React Compiler** (`reactCompiler: true`): بيعمل memo لوحده، فنشيل `useCallback` و`useMemo` اللي بإيدينا، والـ re-renders تقل.
- [ ] **Cache Components** (`cacheComponents: true`) + `'use cache'` للداتا (البوستات، المشاريع، فيديوهات اليوتيوب): الصفحة بتطلع static shell فورًا والباقي بيكمل.
- [ ] **Partial Prefetching + Instant navigation**: الـ Link بيجيب "هيكل" الصفحة مرة واحدة، فالتنقل بين المشاريع والبوستات يبقى لحظي.
- [ ] **`<Activity>`** (بييجي مع Cache Components): لما ترجع لصفحة، الـ scroll والفيديو اللي كان شغال والفلتر بيفضلوا زي ما هم.
- [ ] **Server Components أكتر**: السكشنز اللي من غير حركة (Services، Experience، People) تبقى server، والحركة بس في client جزء صغير. الهدف: الـ JS الأولاني يقل 20–30%.
- [ ] **فورم التواصل بـ `useActionState` و `useOptimistic`**: رسالة "اتبعت ✓" فورًا، و validation من غير JS زيادة.
- [ ] **`useEffectEvent`** في الأماكن اللي فيها listeners (Lenis، الـ palette، الـ Life grid) بدل الـ refs.
- [ ] **Node 22** محليًا (الـ CI عليه أصلًا) ← بعدها نحدّث **shiki 4** ونشيل تثبيت **Tailwind 4.3.3**.
- [ ] **Next.js MCP** (`/_next/mcp`) في الـ dev: أي agent يشوف الأخطاء والـ routes والـ logs مباشرة.

---

## Phase 19 — أنيميشن وستايل جديد 🎨 (أولوية متوسطة · 3–4 أيام)

**الهدف:** حركة أنعم وأخف، وستايل بيكمّل البراند (code × biology).

**أنيميشن أخف:**
- [ ] **CSS scroll-driven animations** (`animation-timeline: view()`): الحركات البسيطة وقت الـ scroll (fade، slide) تتنقل من ScrollTrigger لـ CSS بتشتغل على الـ compositor. بيحل جزء كبير من الـ "forced reflow" اللي في PageSpeed.
- [ ] **GSAP SplitText** (بقى مجاني) بدل الـ SplitText بتاعنا: تقسيم أدق للعربي، و`autoSplit` لما الخط يتغير، و DOM أصغر.
- [ ] تحميل **ScrollTrigger** للسكشنز اللي تحت بعد أول scroll بس.
- [ ] **`@starting-style`** + `transition-behavior: allow-discrete` لفتح المنيو والـ dialogs من غير JS.

**حركات جديدة:**
- [ ] **الـ Life grid ورا السكشنز**: الخلايا "بتتولد" وانت بتنزل، وبتتجمع على شكل أيقونة السكشن (كود، DNA، كاميرا).
- [ ] **Cursor ذكي**: بيتحول لـ "▶ شوف" فوق الفيديوهات، و"← اقرا" فوق البوستات، و"⌘K" لما توقف ثانيتين.
- [ ] **Hover preview** للمشاريع: الفيديو يشتغل في كارت صغير ماشي مع الماوس (ديسكتوب بس).
- [ ] **انتقال اللغة**: لما تغيّر من EN لـ AR، الصفحة تتقلب بـ view transition بدل reload.
- [ ] **Theme transition**: dark mode بيفتح دايرة من مكان الزرار (View Transitions API).

**ستايل:**
- [ ] `text-wrap: pretty` للفقرات و `balance` للعناوين في كل حتة.
- [ ] **Variable fonts** بمحور `opsz` في Fraunces بيتغير مع حجم العنوان.
- [ ] **ألوان بـ `oklch` و `color-mix()`**: ألوان dark mode تتحسب من نفس الـ tokens بدل ما نكتبها مرتين.
- [ ] **وضع "حركة أقل"** في الـ palette (مش بس من إعدادات الجهاز).

---

## Phase 20 — أدوات ولمسات بتفرق ✨ (أولوية متوسطة · 3–5 أيام)

**الهدف:** حاجات تخلي الزائر يقعد أكتر، ويبعت الموقع لحد تاني.

- [ ] **"اسأل عن رشاد"** 🤖: شات صغير بيجاوب من الـ CV والمشاريع والبوستات (Claude عن طريق Vercel AI Gateway، بلغتين). بيجاوب على "اشتغل بإيه؟" و "ينفع يعمل لي متجر؟" ويوديك لفورم التواصل.
- [ ] **Guestbook بالـ Life grid**: كل زائر يسيب خلية باسمه، والخلايا بتعيش مع بعض. (Upstash Redis من الـ Marketplace.)
- [ ] **صفحة `/uses`**: الأدوات والإعدادات والـ stack. بتجيب زيارات وبتبني ثقة.
- [ ] **صفحة `/now`** كاملة بتتحدث من `data.ts` (الكارت اللي في الـ Hero يوديلها).
- [ ] **GitHub contributions كـ Life grid**: أيام شغلك على GitHub بتترسم خلايا.
- [ ] **CV بيتولد PDF** من نفس داتا الموقع بلغتين (زرار "حمّل الـ CV").
- [ ] **Print stylesheet** للـ case studies (العملاء بيطبعوا أحيانًا).
- [ ] **PWA**: manifest موجود ← نضيف service worker، فالموقع يشتغل offline وينزل على الموبايل كأبلكيشن.
- [ ] **Share card**: زرار في كل بوست يعمل صورة مقتبس جاهزة للينكدإن.
- [ ] **Mini terminal** في الـ palette: تكتب `ls projects` أو `cat about` (للمطورين اللي بيزوروا).

---

## Phase 21 — SEO والظهور 🔎 (أولوية عالية بعد الدومين · 2 أيام)

**الهدف:** جوجل يفهم مين رشاد، ويطلّعه في البحث بالعربي والإنجليزي.

- [ ] **الدومين + Google Search Console + Bing Webmaster**، وإرسال الـ sitemap.
- [ ] **JSON-LD أكتر**: `Person` (موجود) + `BlogPosting` لكل بوست، `BreadcrumbList`، `CreativeWork` للمشاريع، `VideoObject` و `Course` للكورس.
- [ ] **`hreflang`** نتأكد إن كل صفحة بتشاور على نسختها التانية صح، ونضيف `x-default`.
- [ ] **sitemap فيها `lastModified`** الحقيقي، وimage sitemap لصور المشاريع.
- [ ] **OG image لكل مشروع** (زي البوستات).
- [ ] **`llms.txt`**: ملخص الموقع للـ AI search (ChatGPT، Perplexity، Claude).
- [ ] **Internal linking**: كل مشروع يشاور على البوست اللي اتكلم عنه، والعكس.
- [ ] **صفحات landing بالعربي**: "مطور Next.js في مصر"، "عمل موقع لـ event" (كلمات بيدور عليها العملاء فعلًا).
- [ ] نسجّل الموقع في **LinkedIn و GitHub و YouTube** كـ website، ونتأكد إن الـ OG شغالة على WhatsApp و X.

---

## Phase 22 — الجودة والصيانة 🛠️ (مستمرة · جنب كل phase)

**الهدف:** نزوّد حاجات من غير ما حاجة تبوظ، والسرعة متنزلش.

**اختبارات:**
- [ ] **Playwright**: كل صفحة بتفتح باللغتين، اللينكات شغالة، مفيش console errors، و dark mode مفيهوش نص مش باين.
- [ ] **Visual regression** (screenshots بـ Playwright) للـ Hero والمنيو بالعربي والإنجليزي.
- [ ] **axe** للـ accessibility أوتوماتيك.
- [ ] **Lighthouse CI** في GitHub Actions: لو Performance نزلت تحت 85 على الموبايل، الـ PR يقف.

**أدوات:**
- [ ] **Prettier** + `prettier-plugin-tailwindcss` (الـ config موجود بس الـ plugin مش متسطب) + script `format`.
- [ ] **Renovate أو Dependabot**: تحديثات الـ packages بتيجي PRs لوحدها، والـ CI بيختبرها.
- [ ] **Bundle analyzer** (`next experimental-analyze`) نشوف مين التقيل في الـ JS.
- [ ] **Error monitoring** خفيف (Sentry الخطة المجانية، أو Vercel Observability).

**أمان (Best Practices كان معلّم عليهم):**
- [ ] **Content Security Policy** بـ nonce (Next عنده guide).
- [ ] هيدرز **COOP** و **X-Frame-Options** في `vercel.ts`.
- [ ] Rate limit لفورم التواصل (**BotID** من Vercel ضد الـ spam).

**سرعة (لو الموبايل فضل تحت 90):**
- [ ] عناوين من غير تقسيم حروف على الموبايل.
- [ ] الـ Life grid في الـ Hero والفوتر يتحمّل لما يقرب من الشاشة بس.
- [ ] نقلل عدد الـ DOM elements (~1000 دلوقتي).

---

## الترتيب المقترح والوقت

| الترتيب | Phase | ليه | الوقت |
|---|---|---|---|
| **1 ← الجاي** | 18 · Next 16 و React 19 | أساس لكل اللي بعده، وبيرفع السرعة | 2–3 أيام |
| 2 | 22 · الاختبارات (Playwright + Lighthouse CI) | قبل ما نغيّر أنيميشن كتير، نتأكد إن مفيش حاجة بتبوظ | 1–2 يوم |
| 3 | 19 · أنيميشن وستايل | أخف وأحلى، وبيصلح الـ forced reflow | 3–4 أيام |
| 4 | 21 · SEO | أول ما الدومين يتشترى | 2 أيام |
| 5 | 14 · Content hub | مع نزول حلقات الكورس | 3–4 أيام |
| 6 | 20 · الأدوات واللمسات | "اسأل عن رشاد" والـ guestbook بعد ما الأساس يبقى قوي | 3–5 أيام |
| ∞ | 22 · الجودة | مع كل phase | — |

## إزاي نقيس إن الخطة شغالة

- **PageSpeed موبايل 90+** باللغتين، و Accessibility 100.
- زوار الموقع في الشهر، ونسبة العربي للإنجليزي (Vercel Analytics).
- عدد رسايل الفورم وحجوزات cal.com: **الهدف 2+ عرض شغل كل 3 شهور**.
- ظهور في جوجل لـ "Rashad Hussein" و "مطور Front-End مصر" و "Perl بالعربي" (Search Console).
- كام واحد استخدم "اسأل عن رشاد" وكام واحد كتب في الـ guestbook.
