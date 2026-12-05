// ---------------------------------------------------------------------------
// Data both languages share (links, project facts, course). data.ar.ts builds on it
// without importing data.ts, so the Arabic pages do not ship the English text.
// ---------------------------------------------------------------------------

export type navLinkType = {
  label: string;
  url: string;
};

export type Locale = 'en' | 'ar';

// Personal / brand
export type Site = {
  name: string;
  nameAr: string;
  shortName: string;
  role: string;
  roleAr: string;
  tagline: string;
  url: string;
  email: string;
  whatsapp: string;
  country: string;
  city: string;
  timeZone: string;
  description: string;
  availableFrom: string;
  cvUrl: string;
  youtube: string;
  calUrl: string;
};

export const site: Site = {
  name: 'Rashad Hussein',
  nameAr: 'رشاد حسين',
  shortName: 'Rashad',
  role: 'Front-End Developer',
  roleAr: 'مطور واجهات ويب',
  tagline: 'A developer who ships real projects, and is learning code × biology in public.',
  // Temporary address until the domain (rashadhussein.com) is bought — then change it back here only.
  url: 'https://rashad-hussein.vercel.app',
  email: 'rashadelrifai@gmail.com',
  whatsapp: 'https://wa.me/201036566152',
  country: 'Egypt',
  city: 'Cairo',
  timeZone: 'Africa/Cairo',
  description:
    'Rashad Hussein is a front-end developer from Cairo, Egypt. He builds fast, accessible, animated websites and web apps with Next.js, React and TypeScript, and is learning code × biology in public.',
  // Shown in hero/contact. Set to a real month (e.g. "JAN '27") or leave as 'Now'.
  availableFrom: 'Now',
  // PDF in public/ — leave '' to hide the "Download CV" buttons.
  cvUrl: '/cv.pdf',
  youtube: 'https://www.youtube.com/@code-with-rashad',
  // Booking link, e.g. 'https://cal.com/<username>/30min' — leave '' to hide the "Book a call" option.
  calUrl: '',
};

export const socialLinks: navLinkType[] = [
  { label: 'GitHub', url: 'https://github.com/Rashadhusien' },
  { label: 'LinkedIn', url: 'https://www.linkedin.com/in/rashad-al-rifai-2770622aa/' },
  { label: 'YouTube', url: site.youtube },
  { label: 'Instagram', url: 'https://www.instagram.com/rashadhussein.dev/' },
  { label: 'TikTok', url: 'https://www.tiktok.com/@rashadhussein.dev' },
  { label: 'WhatsApp', url: site.whatsapp },
];

// Works
export type Work = {
  slug: string;
  name: string;
  category: string;
  tags: string[];
  video: string; // path without extension; .webm (and optional .mp4) are looked up
  url: string;
  year: string;
  /** One-paragraph overview shown on the case-study page. */
  summary: string;
  /** What you did on the project. */
  role: string;
  // Optional case-study sections — fill them in to make each case study richer.
  challenge?: string;
  solution?: string;
  highlights?: string[];
  /** What you took away from the project. */
  learned?: string[];
  /** Real numbers from the project. */
  results?: { value: string; label: string }[];
  /** Real screenshots of the live site (public/images/work/<slug>/). */
  gallery?: { src: string; kind: 'desktop' | 'mobile' }[];
  /** Public source code, when the repo is public. */
  repo?: string;
  /** Measured with Lighthouse (desktop) on the live site. */
  lighthouse?: { accessibility: number; bestPractices: number; seo: number; measured: string };
};

const shots = (slug: string, kinds: ('desktop' | 'mobile')[]) =>
  kinds.map((kind, i) => ({ src: `/images/work/${slug}/${i + 1}-${kind}.webp`, kind }));

/** The still image a project card shows: its first desktop screenshot, else the video's first frame. */
export const workCover = (work: Work) =>
  work.gallery?.find((g) => g.kind === 'desktop')?.src ?? `${work.video}-poster.webp`;

export const works: Work[] = [
  {
    slug: 'tedx-event-management',
    gallery: shots('tedx-event-management', ['desktop', 'desktop', 'mobile']),
    lighthouse: { accessibility: 96, bestPractices: 100, seo: 100, measured: '2026-12' },
    name: 'TEDx New Cairo STEM Youth',
    category: 'Ticketing platform, landing page & CMS',
    tags: ['Next.js', 'Neon DB', 'Resend', 'shadcn/ui', 'GSAP'],
    video: '/videos/work4',
    url: 'https://www.tedxnewcairostemyouth.org/',
    year: '2026',
    summary:
      'The official TEDx New Cairo STEM Youth platform: people discover the event, its speakers and its goal, then book their tickets — while the team manages everything from a CMS. I led IT for the event and built it end-to-end.',
    role: 'IT Lead — designed, built and ran the platform',
    challenge:
      'The team needed one place where people could book tickets for the event and learn who the speakers and sponsors are and what the event is about — and where the organisers could manage speakers, sponsors and attendees themselves, without asking a developer.',
    solution:
      'I built a ticket system with booking and email notifications (Resend), a GSAP-animated landing page, and a CMS where the team adds and edits speakers, sponsors and attendees. It runs on Next.js and React with a Neon (PostgreSQL) database, styled with Tailwind and shadcn/ui.',
    results: [
      { value: '3,000+', label: 'people visited the site' },
      { value: '1,000+', label: 'registered and booked tickets' },
      { value: '~7', label: 'speakers presented on the platform' },
    ],
    highlights: [
      'Ticket booking with confirmation emails',
      'CMS for speakers, sponsors and attendees',
      'Animated landing page that tells the event story',
      'Responsive and accessible on every screen',
    ],
    learned: [
      'Building admin tools for non-technical people: if the team can update it alone, the site stays alive.',
      'A real deadline (the event day) forces clear priorities — ship the booking flow first, polish after.',
      'Email notifications are part of the product: every booking needs a reliable confirmation.',
    ],
  },
  {
    slug: 'books-with-arwa',
    gallery: shots('books-with-arwa', ['desktop', 'desktop', 'mobile']),
    lighthouse: { accessibility: 97, bestPractices: 100, seo: 92, measured: '2026-12' },
    name: 'Books with Arwa',
    category: 'Personal brand website & CMS',
    tags: ['Next.js', 'PostgreSQL', 'shadcn/ui', 'GSAP'],
    video: '/videos/work5',
    url: 'https://portfolio-arwa.vercel.app/',
    year: '2026',
    summary:
      'A personal brand website for Arwa, a book reviewer and content creator: her reviews, videos and book-marketing price list in one place, with a dashboard to manage all of it.',
    role: 'Design & full-stack development',
    challenge:
      'Arwa had no portfolio — when someone asked to work with her, she sent a PowerPoint or a PDF. She needed one place that shows her reviews, videos and prices, and that she can update herself.',
    solution:
      'A site that presents everything — reviews, videos and a price list for book marketing — plus a CMS dashboard to control every part of the site, including seasonal themes (Christmas, Ramadan) she switches on by period. Animated with GSAP and tuned for performance.',
    highlights: [
      'CMS dashboard for every section of the site',
      'Seasonal themes: Christmas, Ramadan and more',
      'Reviews, videos and a clear price list',
      'Animations without hurting performance',
    ],
    learned: [
      'A good CMS is invisible: Arwa edits content without thinking about the code behind it.',
      'Seasonal themes taught me to build the design on tokens, so a whole new look is a data change.',
    ],
  },
  {
    slug: 'cody-lms',
    gallery: shots('cody-lms', ['desktop', 'desktop', 'mobile']),
    repo: 'https://github.com/Rashadhusien/learning-management-system',
    lighthouse: { accessibility: 96, bestPractices: 96, seo: 100, measured: '2026-12' },
    name: 'Cody',
    category: 'Personal project · Course management (LMS)',
    tags: ['Next.js', 'Animation', 'SQL', 'shadcn/ui'],
    video: '/videos/work2',
    url: 'https://cody-nine-iota.vercel.app/',
    year: '2024',
    summary:
      'A personal project where I built a course management system (LMS) from scratch: courses, students and progress, with a playful animated interface.',
    role: 'Personal project — full-stack',
    challenge:
      'I wanted to learn how a real LMS works end to end — not just the pages, but who is allowed to do what.',
    solution:
      'A dashboard with the core LMS features, sign-in, and authentication plus role-based authorisation on every part of the app.',
    highlights: [
      'Admin dashboard with the core LMS features',
      'Sign-in with authentication and authorisation everywhere',
      'Animated, playful interface',
    ],
    learned: ['Authorisation is a design decision: deciding who can see and do what shapes the whole app.'],
  },
  {
    slug: 'plumbing-services',
    gallery: shots('plumbing-services', ['desktop', 'mobile']),
    name: 'Plumbing Services',
    category: 'Business website · WordPress',
    tags: ['WordPress', 'WooCommerce', 'Elementor'],
    video: '/videos/work1',
    url: 'https://linkdesign.site/',
    year: '2025',
    summary:
      'A business website for a plumbing and firefighting company that shows their services and their work, built with WordPress, WooCommerce and Elementor.',
    role: 'Website design & development',
    challenge: 'The client needed a website to show their plumbing and firefighting work to new customers.',
    solution: 'A WordPress site with their services, projects and an online shop, easy for them to update.',
    learned: [
      'WordPress, properly — it was the main thing this project taught me.',
      'Listening closely to what the client asks for, and checking it before building.',
    ],
  },
];

export type Course = {
  title: string;
  titleEn: string;
  summary: string;
  playlistUrl: string;
  sections: { name: string; en: string; videos: number }[];
};

export const course: Course = {
  title: 'Perl و BioPerl من الصفر',
  titleEn: 'Perl & BioPerl from zero',
  summary:
    'A free Arabic course for biologists and anyone starting to code: 27 videos in 7 sections, each idea explained with an example from biology.',
  // Set to the playlist URL once the first episode is published.
  playlistUrl: '',
  sections: [
    { name: 'التفكير قبل الكود', en: 'Thinking before code', videos: 3 },
    { name: 'أساسيات Perl', en: 'Perl basics', videos: 6 },
    { name: 'المجموعات واللوب', en: 'Collections & loops', videos: 6 },
    { name: 'النصوص والـ regex', en: 'Strings & regex', videos: 3 },
    { name: 'ملفات ودوال', en: 'Files & subroutines', videos: 3 },
    { name: 'BioPerl', en: 'BioPerl', videos: 4 },
    { name: 'تطبيق', en: 'Practice programs', videos: 2 },
  ],
};
