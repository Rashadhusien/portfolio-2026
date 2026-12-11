// ---------------------------------------------------------------------------
// النسخة العربي (مصري) — نفس شكل data.ts بالظبط.
// القاعدة: مصري بسيط وصادق، والمصطلحات التقنية تفضل بالإنجليزي زي ما هي.
// ---------------------------------------------------------------------------
import { visiblePosts } from '@/content/blog/posts';
import {
  site as siteEn,
  socialLinks as socialEn,
  works as worksEn,
  course as courseEn,
  type Course,
  type navLinkType,
  type Site,
  type Work,
} from './data.common';
import type { Experience, NowEntry, Pillar, Service, Testimonial, UI, UsesGroup } from './data';

export const site: Site = {
  ...siteEn,
  name: 'رشاد حسين',
  nameAr: 'Rashad Hussein',
  shortName: 'رشاد',
  role: 'مطور Front-End',
  roleAr: 'Front-End Developer',
  tagline: 'developer بيبني مشاريع حقيقية، وبيتعلم code × biology قدامكم.',
  country: 'مصر',
  city: 'القاهرة',
  description:
    'رشاد حسين، مطور Front-End من القاهرة. ببني مواقع وweb apps سريعة ومتحركة بـ Next.js و React و TypeScript، وبتعلم bioinformatics وبشرحها بالعربي.',
  availableFrom: 'دلوقتي',
  cvUrl: '/cv-ar.pdf', // Arabic CV, made by npm run cv
};

export const navLinks: navLinkType[] = [
  { label: 'بعمل إيه', url: '#services' },
  { label: 'شغلي', url: '#works' },
  { label: 'مين أنا', url: '#about-me-section' },
  { label: 'المحتوى', url: '/content' },
  ...(visiblePosts().length ? [{ label: 'المدونة', url: '/blog' }] : []),
  { label: 'كلّمني', url: '/contact' },
];

export const navbarLinks: navLinkType[] = [
  { label: 'الرئيسية', url: '#app' },
  { label: 'بعمل إيه', url: '#services' },
  { label: 'شغلي', url: '#works' },
  { label: 'مين أنا', url: '#about-me-section' },
  { label: 'الخبرة', url: '#experience' },
  { label: 'قالوا عني', url: '#testimonials-section' },
  { label: 'المحتوى', url: '/content' },
  // Only once there's something to read (drafts are hidden in production).
  ...(visiblePosts().length ? [{ label: 'المدونة', url: '/blog' }] : []),
  { label: 'كلّمني', url: '/contact' },
];

// أسامي المنصات بتفضل زي ما هي
export const socialLinks: navLinkType[] = socialEn;

export const now: { label: string; text: string; href?: string }[] = [
  { label: 'شغال', text: 'Front-end developer (part-time) في 3D Diagnostix' },
  { label: 'بتعلم', text: 'Bioinformatics — يعني كود × بيولوجي' },
  { label: 'بشرح', text: 'Perl و BioPerl من الصفر، بالعربي', href: '/content' },
];

export const morePages: navLinkType[] = [
  { label: 'كل المشاريع', url: '/work' },
  { label: 'دلوقتي', url: '/now' },
  { label: 'أدواتي', url: '/uses' },
  { label: 'السيرة الذاتية', url: '/cv' },
  { label: 'دفتر الزوار', url: '/guestbook' },
];

export const nowPage: { updated: string; entries: NowEntry[] } = {
  updated: '2026-12',
  entries: [
    {
      label: 'شغال',
      title: 'Front-end developer في 3D Diagnostix',
      body: 'Part-time وريموت من يوليو 2026: ببني الشاشات بـ Next.js و React و TypeScript، وبساعد إن الأبلكيشن يبقى أسرع.',
    },
    {
      label: 'بدرس',
      title: 'بكالوريوس علوم، Capital University',
      body: 'سنة تانية (2025 — 2029). ده جزء البيولوجي في code × biology.',
    },
    {
      label: 'بتعلم',
      title: 'Bioinformatics',
      body: 'إزاي تقرا داتا الـ DNA والبروتين بالكود: Perl و BioPerl و Python، برنامج صغير ورا التاني.',
    },
    {
      label: 'بعمل',
      title: 'Perl و BioPerl من الصفر، بالعربي',
      body: 'كورس مجاني لطلبة البيولوجي: 27 فيديو في 7 أجزاء. بسجّل أول الحلقات دلوقتي.',
      href: '/content',
    },
    {
      label: 'ببني',
      title: 'الموقع ده',
      body: 'بضيف له أدوات صغيرة: الصفحة دي، وصفحة أدواتي، وterminal جوه البحث السريع (دوس Ctrl K واكتب help).',
      href: '/uses',
    },
    {
      label: 'متاح لـ',
      title: 'مشاريع فريلانس',
      body: 'مواقع وأبلكيشنز ويب للبراندات والإيفنتات وصناع المحتوى. احكيلي عن مشروعك.',
      href: '/contact',
    },
  ],
};

export const uses: UsesGroup[] = [
  {
    group: 'كتابة الكود',
    items: [
      { name: 'VS Code', note: 'الـ editor بتاعي، ومعاه Tailwind CSS IntelliSense و ESLint و Prettier و GitLens.', url: 'https://code.visualstudio.com/' },
      { name: 'Claude Code', note: 'AI بيبرمج معايا في الـ terminal والـ editor.', url: 'https://claude.com/claude-code' },
      { name: 'Git و GitHub', note: 'كل مشروع، و branch لكل حتة شغل.', url: 'https://github.com/Rashadhusien' },
      { name: 'Windows', note: 'الجهاز اللي بشتغل عليه كل يوم.' },
    ],
  },
  {
    group: 'شغل العملاء',
    items: [
      { name: 'Next.js و React و TypeScript', note: 'أساس أغلب المواقع والأبلكيشنز اللي بسلّمها.', url: 'https://nextjs.org/' },
      { name: 'Tailwind CSS و shadcn/ui', note: 'ستايل سريع وثابت مبني على design tokens.', url: 'https://tailwindcss.com/' },
      { name: 'GSAP و Lenis', note: 'الأنيميشن والـ smooth scroll.', url: 'https://gsap.com/' },
      { name: 'PostgreSQL (Neon)', note: 'الداتابيز اللي ورا الداشبوردز والتذاكر.', url: 'https://neon.com/' },
      { name: 'Resend', note: 'الإيميلات: تأكيد الحجز وفورم التواصل.', url: 'https://resend.com/' },
      { name: 'Vercel', note: 'الاستضافة، ولينك preview لكل branch، والـ analytics.', url: 'https://vercel.com/' },
      { name: 'WordPress', note: 'لما العميل عايز يدير الموقع بنفسه على WordPress.', url: 'https://wordpress.org/' },
    ],
  },
  {
    group: 'ديزاين',
    items: [
      { name: 'Figma', note: 'الـ layouts والـ design systems قبل الكود.', url: 'https://www.figma.com/' },
      { name: 'Photoshop و Illustrator', note: 'الصور والـ thumbnails وحاجات البراند.', url: 'https://www.adobe.com/' },
    ],
  },
  {
    group: 'فيديو ومحتوى',
    items: [
      { name: 'OBS Studio', note: 'بسجّل الشاشة والكاميرا للكورس.', url: 'https://obsproject.com/' },
      { name: 'Audacity', note: 'بنضّف تسجيلات الصوت.', url: 'https://www.audacityteam.org/' },
      { name: 'FFmpeg', note: 'بقطّع وأحوّل وأضغط الفيديو من الـ command line.', url: 'https://ffmpeg.org/' },
    ],
  },
  {
    group: 'الموقع ده',
    items: [
      { name: 'Next.js 16 و React 19', note: 'Server Components، والـ React Compiler شغال.' },
      { name: 'Tailwind CSS 4', note: 'الفاتح والغامق من نفس الـ tokens.' },
      { name: 'أنيميشن CSS مع الـ scroll', note: 'أغلب الحركة CSS؛ و GSAP للـ intro والمنيو بس.' },
      { name: 'Markdown و Shiki', note: 'بوستات المدونة باللغتين، بكتبها من الـ dashboard بتاعي، والكود ملوّن.' },
      { name: 'Conway’s Game of Life', note: 'الـ grid اللي عايش في الـ Hero والفوتر: code × biology.' },
    ],
  },
];

export const stack: { group: string; items: string[] }[] = [
  { group: 'الواجهة', items: ['React', 'Next.js', 'TypeScript', 'JavaScript', 'HTML5 & CSS3'] },
  { group: 'الستايل والحركة', items: ['Tailwind CSS', 'shadcn/ui', 'Bootstrap', 'GSAP'] },
  { group: 'الباك والداتا', items: ['REST APIs', 'Next.js API Routes', 'PostgreSQL'] },
  { group: 'أدوات', items: ['Git', 'Vercel', 'Cloudinary', 'WordPress'] },
];

export const experience: Experience[] = [
  {
    role: 'Front-End Developer',
    company: '3D Diagnostix Inc.',
    type: 'Part-time · ريموت',
    current: true,
    period: 'يوليو 2026 — لحد دلوقتي',
    points: [
      'ببني web apps متجاوبة بـ Next.js و React و TypeScript.',
      'بعمل UI components بتتعاد بـ Tailwind CSS وبربطها بـ REST APIs.',
      'بشتغل مع التيم على features جديدة وعلى سرعة الأبلكيشن.',
    ],
  },
  {
    role: 'IT Lead',
    company: 'TEDx New Cairo STEM Youth',
    type: 'ريموت',
    period: 'يناير 2026 — يوليو 2026',
    points: [
      'بنيت الموقع الرسمي لإيفنت TEDx بـ Next.js وفضلت ماسكه.',
      'عملت واجهات متجاوبة وaccessible للناس اللي حاضرة.',
      'ظبطت سرعة الموقع عشان تجربة الإيفنت تبقى سلسة.',
    ],
  },
  {
    role: 'Front-End Developer Intern',
    company: 'Huma-volve',
    type: 'ريموت',
    period: 'نوفمبر 2025 — يناير 2026',
    points: [
      'بنيت واجهات متجاوبة بـ React و JavaScript و HTML و CSS.',
      'اشتغلت مع الديزاينرز والباك إند على features طالعة production.',
      'حضرت sprint planning و stand-ups و code reviews (Agile).',
    ],
  },
];

export const learning: { title: string; place: string; year: string; note: string }[] = [
  { title: 'بكالوريوس علوم', place: 'Capital University', year: '2025 — 2029', note: 'بدرس دلوقتي' },
  { title: 'Advanced Frontend Development', place: 'JS Mastery Academy', year: '2025', note: 'Next.js و SSR والراوتنج والـ state management' },
  { title: 'دبلومة أساسيات البرمجة', place: 'Route Academy', year: '2024', note: 'C++ و OOP و data structures و algorithms' },
  { title: 'Frontend Development', place: 'Elzero Academy', year: '2023', note: 'HTML و CSS و JavaScript و Git' },
];

export const services: Service[] = [
  {
    title: 'مواقع ويب',
    body: 'ببني موقع متكود مخصوص لبراندك: سريع، بيكبر معاك، accessible، وفيه أنيميشن تخلي الناس تفتكره.',
    headings: ['مواقع حديثة', 'موشن وأنيميشن', 'بيكبر معاك'],
    shape: 'glider',
  },
  {
    title: 'Full-Stack Apps',
    body: 'ببني الأبلكيشن كله، من الداتابيز والـ API للداشبورد والواجهة، زي سيستم إيفنتات أو منصة تعليم أو منصة محتوى.',
    headings: ['Next.js و PostgreSQL', 'داشبورد ولوجين', 'ربط سيستمات معقدة'],
    shape: 'beacon',
  },
  {
    title: 'تظبيط وتسريع',
    body: 'موقعك لازم يتشاف. بظبط سرعة التحميل والـ SEO وإنه يشتغل حلو على أي شاشة.',
    headings: ['Performance', 'Responsive Design', 'SEO'],
    shape: 'blinker',
  },
];

const worksAr: Record<
  string,
  Pick<Work, 'category' | 'summary' | 'role' | 'challenge' | 'solution' | 'highlights' | 'learned' | 'results'>
> = {
  'tedx-event-management': {
    category: 'منصة تذاكر و landing page و CMS',
    summary:
      'المنصة الرسمية لـ ⁨TEDx New Cairo STEM Youth⁩: الناس بتعرف الإيفنت والمتحدثين والهدف منه، وبتحجز تذكرتها — والتيم بيدير كل حاجة من CMS. مسكت الـ IT في الإيفنت، وبنيت المنصة من الأول للآخر.',
    role: 'IT Lead — صممت المنصة وبنيتها وشغّلتها',
    challenge:
      'التيم كان محتاج مكان واحد الناس تحجز منه تذاكر الإيفنت، وتعرف مين المتحدثين والسبونسرز وإيه الهدف من الإيفنت — ومن نفس المكان المنظمين يتحكموا في المتحدثين والسبونسرز والحضور بنفسهم، من غير ما يرجعوا لمطور.',
    solution:
      'عملت ticket system فيه حجز وإشعارات على الإيميل (Resend)، و landing page متحركة بـ GSAP، و CMS التيم بيضيف ويعدل منه المتحدثين والسبونسرز والحضور. شغال على Next.js و React وداتابيز Neon (PostgreSQL)، والستايل بـ Tailwind و shadcn/ui.',
    results: [
      { value: '+3,000', label: 'شخص دخلوا الموقع' },
      { value: '+1,000', label: 'سجلوا وحجزوا تذاكر' },
      { value: '~7', label: 'متحدثين على المنصة' },
    ],
    highlights: [
      'حجز تذاكر مع إيميل تأكيد',
      'CMS للمتحدثين والسبونسرز والحضور',
      'Landing page متحركة بتحكي قصة الإيفنت',
      'متجاوب وaccessible على أي شاشة',
    ],
    learned: [
      'أدوات الإدارة لازم تتعمل لناس مش تقنيين: لو التيم قادر يحدّث لوحده، الموقع بيفضل عايش.',
      'الديدلاين الحقيقي (يوم الإيفنت) بيرتب الأولويات: الحجز الأول، والتجميل بعدين.',
      'الإشعارات جزء من المنتج: كل حجز محتاج تأكيد يوصل صح.',
    ],
  },
  'books-with-arwa': {
    category: 'موقع براند شخصي و CMS',
    summary:
      'موقع براند شخصي لأروى، صانعة محتوى بتراجع كتب: مراجعاتها وفيديوهاتها وقايمة أسعار تسويق الكتب في مكان واحد، ومعاه داشبورد تدير منه كل ده.',
    role: 'تصميم وتطوير Full-Stack',
    challenge:
      'أروى مكانش عندها بورتفوليو — لما حد يكلمها على شغل كانت بتبعتله PowerPoint أو PDF. كانت محتاجة مكان واحد يعرض مراجعاتها وفيديوهاتها وأسعارها، وتقدر تحدّثه بنفسها.',
    solution:
      'موقع بيعرض كل حاجة — المراجعات والفيديوهات وقايمة أسعار تسويق الكتب — ومعاه داشبورد CMS بيتحكم في كل جزء في الموقع، حتى ثيمات المواسم (الكريسماس ورمضان) بتشغّلها حسب الفترة. متحرك بـ GSAP ومظبوط على السرعة.',
    highlights: [
      'داشبورد CMS لكل سكشن في الموقع',
      'ثيمات مواسم: الكريسماس ورمضان وغيرهم',
      'مراجعات وفيديوهات وقايمة أسعار واضحة',
      'أنيميشن من غير ما تأثر على السرعة',
    ],
    learned: [
      'الـ CMS الحلو مبيبانش: أروى بتعدل المحتوى من غير ما تفكر في الكود اللي وراه.',
      'ثيمات المواسم علمتني أبني الديزاين على tokens، فالشكل الجديد كله يبقى مجرد تغيير في الداتا.',
    ],
  },
  'cody-lms': {
    category: 'مشروع شخصي · نظام إدارة كورسات (LMS)',
    summary:
      'مشروع شخصي بنيت فيه نظام إدارة كورسات (LMS) من الصفر: كورسات وطلاب ومتابعة تقدم، بواجهة متحركة ولطيفة.',
    role: 'مشروع شخصي — Full-Stack',
    challenge: 'كنت عايز أفهم إزاي LMS حقيقي بيشتغل من أوله لآخره — مش الصفحات بس، لكن مين مسموحله يعمل إيه.',
    solution: 'داشبورد فيه الـ features الأساسية، وتسجيل دخول، و authentication و authorization حسب الدور في كل جزء في الأبلكيشن.',
    highlights: [
      'داشبورد فيه أساسيات الـ LMS',
      'تسجيل دخول مع authentication و authorization في كل حتة',
      'واجهة متحركة ولطيفة',
    ],
    learned: ['الـ authorization قرار تصميم: مين يشوف إيه ويعمل إيه بيشكّل الأبلكيشن كله.'],
  },
  'plumbing-services': {
    category: 'موقع بيزنس · WordPress',
    summary:
      'موقع لشركة سباكة ومكافحة حريق بيعرض خدماتهم وشغلهم، معمول بـ WordPress و WooCommerce و Elementor.',
    role: 'تصميم وتطوير الموقع',
    challenge: 'العميل كان محتاج موقع يعرض فيه شغله في السباكة ومكافحة الحريق للعملاء الجداد.',
    solution: 'موقع WordPress فيه الخدمات والمشاريع ومتجر أونلاين، وسهل يحدّثه بنفسه.',
    learned: [
      'WordPress بجد — دي أكتر حاجة المشروع ده علمهالي.',
      'إني أسمع طلبات العميل كويس وأتأكد منها قبل ما أبني.',
    ],
  },
};

export const works: Work[] = worksEn.map((w) => ({ ...w, ...worksAr[w.slug] }));

// ترجمة بالمصري لكلامهم (بمعناه)
export const testimonials: Testimonial[] = [
  {
    quote: 'الموقع كان تحفة. رشاد تعب معانا فيه جدًا، وناس كتير كانت بتسألني على الموقع.',
    author: 'نازان',
    position: 'TEDx New Cairo STEM Youth',
    relation: 'عميلة',
    tags: ['منصة إيفنت', 'تذاكر'],
    client: true,
  },
  {
    quote: 'الموقع عاجبني جدًا وهو بالظبط اللي كنت عايزاه. بدل ما أبعت PowerPoint أو PDF، بقيت أبعت اللينك.',
    author: 'أروى',
    position: 'Books with Arwa',
    relation: 'عميلة',
    tags: ['براند شخصي', 'CMS'],
    client: true,
  },
  {
    quote:
      'Frontend Developer شاطر جدًا وعنده خبرة قوية في React وتقنيات الفرونت إند الحديثة. بيعرف يبني واجهات نضيفة وبتكبر وسريعة. شغله دايمًا جودته عالية، وماشي على الـ best practices، وبيشتغل كويس مع التيمز التانية. حد تعتمد عليه وبيضيف قيمة حقيقية لأي مشروع.',
    author: 'أبانوب طلعت',
    position: 'Full-stack Developer',
    relation: 'كان المدير المباشر لرشاد',
    tags: ['React', 'Scalable UI'],
    link: 'https://www.linkedin.com/in/abanoub-talaat/',
  },
  {
    quote:
      'اشتغلت مع رشاد واتبهرت بمهاراته في الفرونت إند. بيبني واجهات نضيفة ومتجاوبة وسهلة الاستخدام، ودايمًا بيسلّم في ميعاده. بجد برشحه لأي دور فرونت إند.',
    author: 'هدى يسري',
    position: 'Frontend Developer',
    relation: 'كانت منتورة رشاد',
    tags: ['Responsive UI', 'في الميعاد'],
    link: 'https://www.linkedin.com/in/hoda-yousry-240257215/',
  },
  {
    quote:
      'اشتغلت مع رشاد في كذا مشروع وكانت تجربة حلوة بجد. شاطر جدًا، وبيهتم بأصغر تفصيلة، وملتزم بالجودة، وده خلاه دايمًا إضافة مهمة للتيم.',
    author: 'أحمد بسيوني',
    position: 'Full Stack Developer',
    relation: 'زميل في التيم',
    tags: ['Web Development', 'Animation', 'UI/UX'],
    profile: '/images/Ahmed.webp',
  },
  {
    quote:
      'اتبسطت إني اشتغلت مع رشاد كـ Front-End Developer في Huma Volve. أنا متأكد إن قدامه مستقبل كبير في التك، وإنه هيبقى إضافة لأي تيم يدخله.',
    author: 'رضا سالم',
    position: 'Full Stack Developer',
    relation: 'اشتغلنا سوا في Huma-volve',
    tags: ['Web Development', 'SEO', 'React'],
    profile: '/images/reda.webp',
  },
  {
    quote:
      'اتبسطت إني اشتغلت مع رشاد في نفس تدريب الفرونت إند. رشاد فرونت إند ديفلوبر موهوب ومجتهد، وفاهم أساسيات الفرونت إند والـ best practices كويس. الشغل معاه كان سلس ومثمر، واستفدت من طريقته في حل المشاكل والشغل الجماعي طول المشاريع. حد تعتمد عليه وهيبقى إضافة لأي تيم فرونت إند.',
    author: 'وفاء حمدي',
    position: 'Front-End Developer',
    relation: 'نفس التيم في تدريب الفرونت إند',
    tags: ['شغل جماعي', 'حل مشاكل'],
    link: 'https://www.linkedin.com/in/wafaahamdy/',
  },
];

export const pillars: Pillar[] = [
  {
    key: 'build',
    title: 'ببني قدامكم',
    subtitle: 'Build in public',
    body: 'مشاريع حقيقية — فريلانس ومنتجات وشغل — وإزاي اتعملت خطوة بخطوة. والـ bugs كمان.',
    color: 'red',
  },
  {
    key: 'bio',
    title: 'كود × بيولوجي',
    subtitle: 'Code × Biology',
    body: 'Perl و Python للبيولوجي والـ bioinformatics، من حد بيدرسها دلوقتي.',
    color: 'teal',
  },
  {
    key: 'shorts',
    title: 'كودي في دقيقة',
    subtitle: 'Cody in a minute',
    body: 'شورتس دقيقة أو اتنين عن design patterns و system design و AI.',
    color: 'mustard',
  },
];

export const course: Course = {
  ...courseEn,
  summary:
    'كورس عربي ببلاش للبيولوجيين ولأي حد بيبدأ برمجة: 27 فيديو في 7 أقسام، وكل فكرة معاها مثال من البيولوجي.',
};

export const ui: UI = {
  meta: {
    title: `${site.name} — ${site.role}`,
    description: site.description,
    contentTitle: `المحتوى — Code with Rashad | ${site.name}`,
    contentDescription:
      'فيديوهات وشورتس وكورسات من رشاد حسين: ببني مشاريع حقيقية قدامكم، وكود × بيولوجي بالعربي.',
    caseStudy: 'دراسة حالة',
    notFoundTitle: `الصفحة مش موجودة | ${site.name}`,
  },
  langSwitch: { label: 'EN', aria: 'Read the site in English' },
  egg: {
    title: 'لقيتها.',
    text: 'دي Conway’s Game of Life — فكرة code × biology اللي ورا البراند بتاعي. دوس ارسم خلايا، وسيبها تعيش.',
    close: 'ارجع للموقع',
    command: 'العب Game of Life',
  },
  theme: {
    toDark: 'الوضع الغامق',
    toLight: 'الوضع الفاتح',
    command: 'بدّل بين الفاتح والغامق',
  },
  motion: {
    less: 'قلّل الحركة',
    more: 'رجّع الحركة',
  },
  palette: {
    label: 'بحث سريع',
    placeholder: 'اكتب اسم صفحة أو مشروع أو بوست (أو help)…',
    empty: 'مفيش حاجة بالاسم ده.',
    pages: 'روح على',
    projects: 'المشاريع',
    posts: 'المدونة',
    actions: 'أوامر',
    switchLang: 'Read the site in English',
    copyEmail: 'انسخ الإيميل',
    copied: 'الإيميل اتنسخ',
    open: 'بحث سريع',
  },
  nav: {
    openMenu: 'افتح المنيو',
    closeMenu: 'اقفل المنيو',
    menu: 'منيو الموقع',
    sections: 'أقسام الصفحة',
    home: `${site.name} — الرئيسية`,
    tagline: ['متاح لشغل الفريلانس', 'والتعاون'],
    email: 'الإيميل',
  },
  loading: 'كود × بيولوجي',
  cursor: { view: 'افتح', read: 'اقرا', watch: 'شوف', search: 'دوّر' },
  hero: {
    intro:
      'مطور Front-End من القاهرة. ببني مواقع وأبلكيشنز ويب سريعة ومتحركة بـ Next.js، وبسلّم مشاريع حقيقية.',
    cta: 'كلّمني',
    handNote: 'ده أنا',
    nowTitle: 'دلوقتي',
    nowAria: 'بعمل إيه دلوقتي',
    available: 'متاح لشغل فريلانس',
    photoAlt: 'صورة رشاد حسين',
  },
  services: {
    title: 'بعمل إيه /',
    srTitle: 'بعمل إيه — الخدمات',
    label: 'الخدمات',
    intro: 'الواجهة الحلوة مبتجيش بالصدفة، بتتبني بقصد. وده اللي أقدر أساعدك فيه.',
  },
  marquee: ['Front-End Developer', 'كود × بيولوجي'],
  works: {
    title: 'من شغلي /',
    srTitle: 'من شغلي',
    label: 'مشاريع',
    intro: 'مشاريع حقيقية لعملاء حقيقيين، وكل واحد ليه دراسة حالة قصيرة.',
    readCase: 'اقرا الحكاية',
    caseAria: 'اقرا دراسة الحالة',
    preview: 'معاينة',
    all: 'كل المشاريع',
  },
  about: {
    title: 'ببني حاجات، وبتعلم قدامكم /',
    srTitle: 'مين رشاد حسين',
    lead: ['أنا رشاد، مطور Front-End من القاهرة. بمسك المشروع من الفكرة لحد ما ينزل، ويهمني المنتج ', 'إحساسه', ' إيه، مش بس شغال إزاي.'],
    stats: ['بكتب كود من', 'تيمز اشتغلت معاهم', 'مشاريع سلّمتها'],
    label: 'عني',
    bio: [
      'دلوقتي أنا Front-end developer part-time في 3D Diagnostix. قبلها مسكت الـ IT في TEDx New Cairo STEM Youth، وسلّمت مواقع إيفنتات ومواقع براند شخصي وأدوات تعليم.',
      'وكمان بدرس علوم وبتعلم bioinformatics، وبشرح اللي بتعلمه بالعربي على',
    ],
    channel: 'Code with Rashad',
    stack: 'الأدوات',
    cv: 'نزّل الـ CV',
    place: 'القاهرة، مصر',
  },
  experience: {
    title: 'اشتغلت فين /',
    label: 'الخبرة',
    now: 'دلوقتي',
    learningTitle: 'بتعلم',
    details: 'عملت إيه',
    learningText: 'اتعلمت لوحدي من 2023، وبدرس علوم في الجامعة دلوقتي، وبتعلم كود × بيولوجي قدامكم.',
  },
  testimonials: {
    title: ['متصدقنيش أنا،', 'شوف قالوا إيه /'],
    label: 'قالوا عني',
    intro: 'الناس اللي اشتغلت معاهم بيقولوا إيه عن الشغل سوا.',
    invite: 'اشتغلت معايا، أو عايز حكايتك تبقى الجاية هنا؟',
    inviteCta: 'يلا نتكلم',
    fromClients: 'من العملاء',
    fromPeers: 'من ناس اشتغلت معاهم',
    swipe: 'اسحب للمزيد',
    onLinkedIn: 'التوصية على LinkedIn',
  },
  contact: {
    line: 'الديزاين بتاعك تحفة، مستنية حد يديها روح.',
    title: 'يلا نعملها',
    cta: 'كلّمني',
    global: 'شغال مع العالم كله',
    available: 'متاح',
    inquiries: 'لأي استفسار',
  },
  footer: {
    menu: 'المنيو',
    socials: 'السوشيال',
    projects: 'المشاريع',
    rights: 'كل الحقوق محفوظة.',
    myTime: 'الساعة عند رشاد',
    yourTime: 'الساعة عندك',
    toTop: 'اطلع لفوق',
    life: {
      hint: 'دوس على الخلايا تحييها أو تموّتها — code × biology.',
      play: 'شغّل',
      pause: 'وقّف',
      step: 'خطوة',
      random: 'عشوائي',
      next: 'الكلمة اللي بعدها',
      clear: 'امسح',
    },
  },
  work: {
    back: 'كل المشاريع',
    caseStudy: 'دراسة حالة',
    visit: 'افتح الموقع',
    preview: 'معاينة المشروع',
    year: 'السنة',
    type: 'النوع',
    role: 'دوري',
    stack: 'الأدوات',
    overview: 'الحكاية',
    challenge: 'المشكلة',
    solution: 'الحل',
    highlights: 'أهم حاجات',
    learned: 'اتعلمت إيه',
    results: 'بالأرقام',
    next: 'المشروع اللي بعده',
    screens: 'من جوه الموقع',
    shotDesktop: 'على الكمبيوتر',
    shotMobile: 'على الموبايل',
    viewCode: 'شوف الكود',
    lighthouse: 'متقاس على الموقع الحقيقي',
    lighthouseNote: 'Lighthouse، كمبيوتر',
    accessibility: 'سهولة الاستخدام',
    bestPractices: 'جودة الكود',
    seo: 'SEO',
    close: 'اقفل',
    prev: 'اللي قبلها',
    nextShot: 'اللي بعدها',
    open: 'افتح بالحجم الكامل',
  },
  content: {
    label: 'المحتوى',
    title: 'اتعلم اللي بيتعمل في الشغل بجد، مش في الكورسات بس.',
    intro:
      'بشارك المشاريع اللي ببنيها واللي بتعلمه في الـ bioinformatics، بالمصري البسيط. والمصطلحات التقنية بتفضل بالإنجليزي.',
    channelCta: 'قناة اليوتيوب',
    posts: 'بنزّل إيه',
    courseLabel: 'كورس · كود × بيولوجي',
    videos: 'فيديو',
    sections: 'أقسام',
    playlist: 'اتفرج على البلاي ليست',
    soon: 'أول الحلقات نازلة قريب',
    follow: 'تابعني',
    roadmaps: 'الـ Roadmaps',
    roadmapsIntro: 'اختار طريق. كل roadmap مواضيع مترتبة، وكل موضوع ليه فيديوهاته.',
    latest: 'آخر فيديو',
    continue: 'كمّل من مكانك',
    kinds: { course: 'كورس', series: 'سلسلة', shorts: 'شورتس' },
    stages: { published: 'نزل', in_progress: 'بيتعمل', planned: 'جاي' },
    outOf: (out: number, all: number) => `نزل ${out} من ${all}`,
    topics: 'موضوع',
    episodes: 'فيديو',
    comingSoon: 'الفيديوهات جاية قريب',
    empty: 'أول roadmaps جاية في السكة.',
    open: 'افتح الـ roadmap',
    part: (n: number, of: number) => `الجزء ${n} من ${of}`,
    play: 'شغّل الفيديو',
    watched: 'شفته',
    markWatched: 'علّم إني شفته',
    unmark: 'شفته ✓ (إلغاء)',
    prev: 'اللي قبله',
    next: 'اللي بعده',
    back: 'كل الـ roadmaps',
    watchOnYoutube: 'اتفرج على YouTube',
    lesson: 'الشرح مكتوب',
    lessonOtherLang: 'الشرح مكتوب بالإنجليزي لحد دلوقتي.',
    roadmapMeta: (title: string) => `${title}: الـ roadmap والفيديوهات`,
  },
  contactPage: {
    metaTitle: `كلّمني — اشتغل مع ${site.name}`,
    metaDescription: 'احكيلي عن مشروعك: موقع، أو web app، أو تسريع موقع موجود. بقرا كل رسالة بنفسي.',
    label: 'كلّمني',
    title: 'يلا نبني حاجة حقيقية.',
    intro:
      'احكيلي محتاج إيه: موقع، أو أبلكيشن ويب، أو تسريع موقع موجود. شوية تفاصيل هيساعدوني أرد عليك صح.',
    form: {
      name: 'اسمك',
      email: 'الإيميل',
      type: 'محتاج إيه؟',
      types: ['موقع', 'أبلكيشن ويب', 'Landing page', 'سرعة و SEO', 'حاجة تانية'],
      budget: 'الميزانية (بالدولار)',
      budgets: ['أقل من $500', '$500 – $1,500', '$1,500 – $5,000', '$5,000+', 'لسه مش عارف'],
      timeline: 'محتاجه إمتى؟',
      timelines: ['في أسرع وقت', 'خلال شهر', 'مفيش استعجال'],
      message: 'احكيلي عن المشروع',
      messageHint: 'هو إيه، ولمين، وأي حاجة مهم أعرفها.',
      send: 'ابعت الرسالة',
      sending: 'بيتبعت…',
    },
    success: {
      title: 'وصلت — شكرًا!',
      text: 'رسالتك وصلت عندي، وهرد عليك على الإيميل قريب.',
      again: 'ابعت رسالة تانية',
    },
    errors: {
      invalid: 'راجع الخانات المعلّمة.',
      name: 'اكتب اسمك.',
      email: 'اكتب إيميل صحيح.',
      message: 'كمان كلمتين لو سمحت (20 حرف على الأقل).',
      failed: 'حصلت مشكلة والرسالة متبعتتش. جرّب واتساب أو الإيميل.',
      tooFast: 'بسرعة أوي :) جرّب تاني بعد ثواني.',
    },
    other: 'عايز حاجة أسرع؟',
    whatsapp: 'واتساب',
    whatsappNote: 'أسرع رد',
    whatsappText: 'أهلًا رشاد! شفت البورتفوليو بتاعك، وعندي مشروع عايز أتكلم معاك فيه.',
    emailNote: 'للتفاصيل الكتير والملفات',
    call: 'احجز مكالمة 30 دقيقة',
    callNote: 'اختار الميعاد اللي يناسبك',
    location: 'في القاهرة (GMT+2) · وبشتغل مع عملاء من أي حتة',
  },
  blog: {
    metaTitle: `ببني قدامكم — المدونة | ${site.name}`,
    metaDescription: 'ملاحظات من مشاريع حقيقية: بنيت إيه، وإيه اللي باظ، واتعلمت إيه — بالمصري والإنجليزي.',
    label: 'المدونة',
    title: 'ببني قدامكم.',
    intro: 'ملاحظات من مشاريع حقيقية — بنيت إيه، وإيه اللي باظ، واتعلمت إيه في السكة.',
    read: 'اقرا',
    minutes: (n: number) => `${n} دقايق قراية`,
    empty: 'أول البوستات جاية في السكة.',
    draft: 'مسودة',
    back: 'كل البوستات',
    rss: 'RSS',
    otherLang: 'Read it in English',
    next: 'اقرا كمان',
    cta: 'عندك مشروع زي ده؟',
    ctaButton: 'يلا نتكلم',
    share: {
      heading: 'شارك البوست',
      share: 'شارك',
      linkedin: 'LinkedIn',
      card: 'صورة اقتباس',
      cardHint: 'ظلّل جملة من البوست الأول عشان تتحط في الصورة.',
      cardAlt: 'صورة اقتباس من البوست ده',
      download: 'نزّل الصورة',
      shareImage: 'شارك الصورة',
      copied: 'اللينك اتنسخ',
      close: 'اقفل',
    },
  },
  notFound: {
    label: 'خطأ 404',
    text: (name: string) => `الصفحة دي مش موجودة — يمكن لسه في الـ backlog بتاع ${name}.`,
    back: 'ارجع للرئيسية',
  },
  terminal: {
    label: 'Terminal',
    run: 'شغّل',
    hint: 'terminal صغير. اكتب help تشوف بيفهم إيه، و exit ترجع للبحث.',
    help: [
      ['ls', 'الصفحات والمشاريع والبوستات'],
      ['cat about|now|contact', 'اقرا ملف'],
      ['cat <project>', 'المشروع في فقرة'],
      ['open <name>', 'روح لصفحة أو مشروع أو بوست'],
      ['whoami', 'إنت مين؟'],
      ['date', 'الساعة كام في القاهرة'],
      ['theme', 'فاتح / غامق'],
      ['lang', 'Read the site in English'],
      ['clear', 'نضّف الشاشة'],
      ['exit', 'ارجع للبحث'],
    ] as [string, string][],
    empty: '(لسه فاضي)',
    usage: (example: string) => `اكتبها كده: ${example}`,
    more: (cmd: string) => `← ${cmd}`,
    noFile: (cmd: string, name: string) => `${cmd}: ${name}: مفيش ملف أو صفحة بالاسم ده. جرّب ls.`,
    notFound: (cmd: string) => `مفيش أمر اسمه ${cmd}. اكتب help.`,
    opening: (name: string) => `بفتح ${name}…`,
    whoami: 'ضيف. يمكن العميل الجاي؟ اكتب: open contact',
    sudo: 'محاولة حلوة. هبلّغ رشاد.',
    theme: 'بغيّر النور…',
    lang: 'Switching to English…',
  },
  nowPage: {
    metaTitle: `دلوقتي — بعمل إيه الشهر ده | ${site.name}`,
    metaDescription: 'رشاد حسين بيشتغل على إيه دلوقتي: الشغل والدراسة والكورس والمشاريع.',
    label: 'دلوقتي',
    title: 'بعمل إيه دلوقتي.',
    intro: 'الحاجات اللي واخدة وقتي الشهر ده. بحدّثها لما حاجة تتغير.',
    updated: 'آخر تحديث',
    more: 'كمان',
    idea: 'الفكرة من nownownow.com',
    github: 'أيام الكود على GitHub',
    githubTotal: (n: number) => `${n} مساهمة في آخر سنة`,
  },
  cvPage: {
    metaTitle: `السيرة الذاتية — ${site.name}، ${site.role}`,
    metaDescription: 'السيرة الذاتية لرشاد حسين: الخبرة والمشاريع والدراسة والمهارات. وموجودة PDF كمان.',
    label: 'CV',
    profile: 'نبذة',
    contact: 'التواصل',
    experience: 'الخبرة',
    projects: 'مشاريع مختارة',
    education: 'الدراسة والكورسات',
    skills: 'المهارات',
    download: 'حمّل الـ PDF',
    pdf: '/cv-ar.pdf',
  },
  usesPage: {
    metaTitle: `أدواتي — الأدوات اللي ورا الشغل | ${site.name}`,
    metaDescription: 'الأدوات والبرامج والـ stack اللي رشاد حسين بيستخدمها في الكود والديزاين والفيديو.',
    label: 'أدواتي',
    title: 'الأدوات اللي ورا الشغل.',
    intro: 'اللي بستخدمه فعلًا في الكود والديزاين والفيديو. مفيش لينكات affiliate.',
  },
  allWorks: {
    metaTitle: `المشاريع — كل اللي بنيته | ${site.name}`,
    metaDescription:
      'كل مشاريع رشاد حسين: منصات إيفنتات، ومواقع براند شخصي، ومنصة تعليمية، ومواقع شركات، ولكل واحد دراسة حالة قصيرة.',
    label: 'المشاريع',
    title: 'كل المشاريع /',
    intro: 'كل المشاريع، الأحدث الأول. افتح أي واحد تشوفه شغال وتقرا اتعمل إزاي.',
    cta: 'عندك مشروع في دماغك؟',
    ctaButton: 'يلا نتكلم',
  },
  guestbook: {
    metaTitle: `دفتر الزوار — سيب خلية عايشة | ${site.name}`,
    metaDescription: 'سيب اسمك كخلية عايشة على لوحة Game of Life، جنب كل اللي زاروا الموقع قبلك.',
    label: 'دفتر الزوار',
    title: 'سيب خلية عايشة.',
    intro:
      'كل زائر بيسيب خلية واحدة باسمه. والحياة بتكبر ما بينهم: خلايا جديدة بتتولد مكان ما الجيران بيتقابلوا، وبتختفي لما تبقى لوحدها.',
    board: (n: number) => `لوحة Game of Life فيها خلايا ${n} زائر`,
    hint: 'دوس على أي خلية ملوّنة تشوف مين سابها.',
    empty: 'لسه محدش. خليك أول خلية.',
    name: 'اسمك',
    placeholder: 'اسمك أو اسم الشهرة',
    submit: 'سيب خليتي',
    sending: 'بنزرعها…',
    yours: 'خليتك',
    welcome: (name: string) => `أهلًا يا ${name}. خليتك هي اللي حواليها حلقة.`,
    count: (n: number) => (n === 1 ? 'زائر واحد' : n === 2 ? 'زائرين' : `${n} زائر`),
    list: 'مين عدّى من هنا',
    privacy: 'بنحفظ الاسم اللي بتكتبه بس، ومفيش أي حاجة تانية.',
    errors: {
      short: 'اكتب حرفين على الأقل.',
      long: 'خليه ٢٤ حرف أو أقل.',
      chars: 'حروف وأرقام ومسافات بس (من غير لينكات).',
      blocked: 'اختار اسم تاني لو سمحت.',
      once: 'إنت سبت خلية النهارده. تعالى بكرة.',
      full: 'اللوحة اتملت دلوقتي.',
      failed: 'حصلت مشكلة. جرّب تاني كمان شوية.',
      tooFast: 'ثانية واحدة… وجرّب تاني.',
    },
  },
  chat: {
    open: 'اسأل عن رشاد',
    close: 'اقفل الشات',
    title: 'اسأل عن رشاد',
    subtitle: 'إجابات سريعة من الموقع نفسه. مفيش AI، ومفيش حاجة بتتسجل.',
    placeholder: 'اكتب سؤالك…',
    send: 'ابعت',
    suggestions: 'جرّب تسأل',
    typing: 'بيكتب…',
  },
  arrow: '←',
  dateLocale: 'ar-EG',
};
