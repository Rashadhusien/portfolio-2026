// ---------------------------------------------------------------------------
// Single source of truth for all personal content on the site.
// Edit this file to update the portfolio — components only read from here.
// ---------------------------------------------------------------------------
import { visiblePosts } from '@/content/blog/posts';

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

// Nav — header links (kept short) and the full menu
export const navLinks: navLinkType[] = [
  { label: 'Services', url: '#services' },
  { label: 'Projects', url: '#works' },
  { label: 'About', url: '#about-me-section' },
  { label: 'Content', url: '/content' },
  ...(visiblePosts().length ? [{ label: 'Blog', url: '/blog' }] : []),
  { label: 'Contact', url: '/contact' },
];

export const navbarLinks: navLinkType[] = [
  { label: 'Home', url: '#app' },
  { label: 'Services', url: '#services' },
  { label: 'Projects', url: '#works' },
  { label: 'About', url: '#about-me-section' },
  { label: 'Experience', url: '#experience' },
  { label: 'Testimonials', url: '#testimonials-section' },
  { label: 'Content', url: '/content' },
  // Only once there's something to read (drafts are hidden in production).
  ...(visiblePosts().length ? [{ label: 'Blog', url: '/blog' }] : []),
  { label: 'Contact', url: '/contact' },
];

export const socialLinks: navLinkType[] = [
  { label: 'GitHub', url: 'https://github.com/Rashadhusien' },
  { label: 'LinkedIn', url: 'https://www.linkedin.com/in/rashad-al-rifai-2770622aa/' },
  { label: 'YouTube', url: site.youtube },
  { label: 'Instagram', url: 'https://www.instagram.com/rashadhussein.dev/' },
  { label: 'TikTok', url: 'https://www.tiktok.com/@rashadhussein.dev' },
  { label: 'WhatsApp', url: site.whatsapp },
];

// "Currently" card in the hero
export const now: { label: string; text: string; href?: string }[] = [
  { label: 'Working', text: 'Front-end developer (part-time) at 3D Diagnostix' },
  { label: 'Learning', text: 'Bioinformatics — code × biology' },
  { label: 'Teaching', text: 'Perl & BioPerl from zero, in Arabic', href: '/content' },
];

// Tech stack shown in the About section (from the CV)
export const stack: { group: string; items: string[] }[] = [
  { group: 'Frontend', items: ['React', 'Next.js', 'TypeScript', 'JavaScript', 'HTML5 & CSS3'] },
  { group: 'Styling & motion', items: ['Tailwind CSS', 'shadcn/ui', 'Bootstrap', 'GSAP'] },
  { group: 'Backend & data', items: ['REST APIs', 'Next.js API Routes', 'PostgreSQL'] },
  { group: 'Tools', items: ['Git', 'Vercel', 'Cloudinary', 'WordPress'] },
];

// Work experience (newest first)
export type Experience = {
  role: string;
  company: string;
  type: string;
  period: string;
  points: string[];
  current?: boolean;
};

export const experience: Experience[] = [
  {
    role: 'Front-End Developer',
    company: '3D Diagnostix Inc.',
    type: 'Part-time · Remote',
    current: true,
    period: 'Jul 2026 — Present',
    points: [
      'Develop responsive web applications with Next.js, React and TypeScript.',
      'Build reusable UI components with Tailwind CSS and integrate REST APIs.',
      'Work with the team on new features and application performance.',
    ],
  },
  {
    role: 'IT Lead',
    company: 'TEDx New Cairo STEM Youth',
    type: 'Remote',
    period: 'Jan 2026 — Jul 2026',
    points: [
      'Built and maintained the official TEDx event website with Next.js.',
      'Shipped responsive, accessible interfaces for participants.',
      'Optimized website performance for a smooth event experience.',
    ],
  },
  {
    role: 'Front-End Developer Intern',
    company: 'Huma-volve',
    type: 'Remote',
    period: 'Nov 2025 — Jan 2026',
    points: [
      'Built responsive user interfaces with React, JavaScript, HTML and CSS.',
      'Worked with designers and backend developers on production features.',
      'Took part in sprint planning, stand-ups and code reviews (Agile).',
    ],
  },
];

// Learning: education and courses
export const learning: { title: string; place: string; year: string; note: string }[] = [
  { title: "Bachelor's Degree in Science", place: 'Capital University', year: '2025 — 2029', note: 'Studying now' },
  { title: 'Advanced Frontend Development', place: 'JS Mastery Academy', year: '2025', note: 'Next.js, SSR, routing, state management' },
  { title: 'Programming Fundamentals Diploma', place: 'Route Academy', year: '2024', note: 'C++, OOP, data structures, algorithms' },
  { title: 'Frontend Development', place: 'Elzero Academy', year: '2023', note: 'HTML, CSS, JavaScript, Git' },
];

// Services
export type Service = {
  title: string;
  body: string;
  headings: string[];
  /** Game of Life pattern shown next to the service */
  shape: 'glider' | 'beacon' | 'blinker';
};

export const services: Service[] = [
  {
    title: 'Web Development',
    body: 'I build custom-coded websites for your brand — scalable, fast, accessible, and with engaging animations that give users a memorable experience.',
    headings: ['Modern Websites', 'Motion & Animations', 'Scalability'],
    shape: 'glider',
  },
  {
    title: 'Full-Stack Apps',
    body: 'I develop complete web applications — from database and API to dashboard and UI — like event management systems, learning platforms and content platforms.',
    headings: ['Next.js & PostgreSQL', 'Dashboards & Auth', 'Complex Integrations'],
    shape: 'beacon',
  },
  {
    title: 'Optimization',
    body: 'Your website deserves to be seen. I improve load times, SEO and responsiveness so your site runs smoothly on every device.',
    headings: ['Performance', 'Responsive Design', 'SEO'],
    shape: 'blinker',
  },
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

// Testimonials
export type Testimonial = {
  quote: string;
  author: string;
  position: string;
  /** How they know Rashad (shown under the name). */
  relation?: string;
  tags: string[];
  profile?: string;
  link?: string;
  /** Client testimonials are shown first. */
  client?: boolean;
};

export const testimonials: Testimonial[] = [
  {
    quote:
      'The website was amazing. Rashad put a lot of effort into it with us, and so many people asked me about the site.',
    author: 'Nazan',
    position: 'TEDx New Cairo STEM Youth',
    relation: 'Client',
    tags: ['Event platform', 'Ticketing'],
    client: true,
  },
  {
    quote:
      'I love my website — it is exactly what I wanted. Now, instead of sending a PowerPoint or a PDF, I just send the link.',
    author: 'Arwa',
    position: 'Books with Arwa',
    relation: 'Client',
    tags: ['Personal brand', 'CMS'],
    client: true,
  },
  {
    quote:
      'A highly skilled Frontend Developer with strong expertise in React and modern frontend technologies. Demonstrates an excellent ability to build clean, scalable, and high-performance user interfaces. Consistently delivers high-quality work, follows best practices, and collaborates effectively with cross-functional teams. A reliable professional who adds real value to any project.',
    author: 'Abanoub Talaat',
    position: 'Full-stack Developer',
    relation: 'Managed Rashad directly',
    tags: ['React', 'Scalable UI'],
    link: 'https://www.linkedin.com/in/abanoub-talaat/',
  },
  {
    quote:
      'I had the chance to work with Rashad, and I was impressed by his front-end skills. He builds clean, responsive, and user-friendly interfaces, and always delivers on time. I truly recommend him for any front-end role.',
    author: 'Hoda Yousry',
    position: 'Frontend Developer',
    relation: 'Rashad’s mentor',
    tags: ['Responsive UI', 'On time'],
    link: 'https://www.linkedin.com/in/hoda-yousry-240257215/',
  },
  {
    quote:
      'Collaborating with Rashad on multiple projects has been a true pleasure. His exceptional skills, attention to detail, and commitment to quality consistently made him an invaluable asset to the team.',
    author: 'Ahmed Basuony',
    position: 'Full Stack Developer',
    relation: 'Teammate',
    tags: ['Web Development', 'Animation', 'UI/UX'],
    profile: '/images/Ahmed.webp',
  },
  {
    quote:
      'I had the pleasure of working with Rashad as a Front-End Developer at Huma Volve. I strongly believe he has a very promising future in the tech industry, and he would be a valuable asset to any team.',
    author: 'Reda Salem',
    position: 'Full Stack Developer',
    relation: 'Worked together at Huma-volve',
    tags: ['Web Development', 'SEO', 'React'],
    profile: '/images/reda.webp',
  },
  {
    quote:
      'I had the pleasure of working with Rashad during the same Frontend Development training. Rashad is a talented and dedicated frontend developer with a solid understanding of core frontend concepts and best practices. Collaborating with him was smooth and productive, and I benefited from his approach to problem-solving and teamwork throughout the projects. He is a reliable professional who would be a valuable addition to any frontend team.',
    author: 'Wafaa Hamdy',
    position: 'Front-End Developer',
    relation: 'Same team, Frontend training',
    tags: ['Teamwork', 'Problem solving'],
    link: 'https://www.linkedin.com/in/wafaahamdy/',
  },
];

// ---------------------------------------------------------------------------
// Content hub (/content) — from rashad-brand-system/README.md and course/PLAN.md
// ---------------------------------------------------------------------------
export type Pillar = {
  key: 'build' | 'bio' | 'shorts';
  title: string;
  /** Secondary line in the other language */
  subtitle: string;
  body: string;
  color: 'red' | 'teal' | 'mustard';
};

export const pillars: Pillar[] = [
  {
    key: 'build',
    title: 'Build in public',
    subtitle: 'ببني قدامكم',
    body: 'Real projects — freelance, products and work — and how they were built, step by step. Bugs included.',
    color: 'red',
  },
  {
    key: 'bio',
    title: 'Code × Biology',
    subtitle: 'كود × بيولوجي',
    body: 'Perl and Python for biology and bioinformatics, from someone studying it right now.',
    color: 'teal',
  },
  {
    key: 'shorts',
    title: 'Cody in a minute',
    subtitle: 'كودي في دقيقة',
    body: '1–2 minute shorts on design patterns, system design and AI.',
    color: 'mustard',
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

// ---------------------------------------------------------------------------
// Interface text (everything that isn't content above)
// ---------------------------------------------------------------------------
export const ui = {
  meta: {
    title: `${site.name} — ${site.role}`,
    description: site.description,
    contentTitle: `Content — Code with Rashad | ${site.name}`,
    contentDescription:
      'Videos, shorts and courses by Rashad Hussein: building real projects in public, and code × biology in Arabic.',
    caseStudy: 'Case study',
    notFoundTitle: `Page not found | ${site.name}`,
  },
  langSwitch: { label: 'عربي', aria: 'اقرأ الموقع بالعربي' },
  egg: {
    title: 'You found it.',
    text: 'This is Conway’s Game of Life — the code × biology idea behind my brand. Click to draw cells, then watch them live.',
    close: 'Back to the site',
    command: 'Play the Game of Life',
  },
  theme: {
    toDark: 'Switch to dark mode',
    toLight: 'Switch to light mode',
    command: 'Switch light / dark mode',
  },
  palette: {
    label: 'Quick search',
    placeholder: 'Type a page, project or post…',
    empty: 'Nothing matches that.',
    pages: 'Go to',
    projects: 'Projects',
    posts: 'Blog',
    actions: 'Actions',
    switchLang: 'اقرأ الموقع بالعربي',
    copyEmail: 'Copy my email',
    copied: 'Email copied',
    open: 'Quick search',
  },
  nav: {
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
    menu: 'Site menu',
    home: `${site.name} — home`,
    tagline: ['available for freelance', 'work and collaboration'],
    email: 'Email address',
  },
  loading: 'code × biology',
  cursor: 'view',
  hero: {
    intro:
      'A front-end developer from Cairo. I build fast, animated websites and web apps with Next.js, and I ship real projects.',
    cta: 'Get in touch',
    handNote: "that's me",
    nowTitle: 'Currently',
    nowAria: "What I'm doing now",
    available: 'Available for freelance work',
    photoAlt: 'Portrait of Rashad Hussein',
  },
  services: {
    title: 'What I do /',
    srTitle: 'What I do — Services',
    label: 'Services',
    intro:
      "Good interfaces don't happen by chance — they're built with intention. Here's how I can help.",
  },
  marquee: ['Front-End Developer', 'Code × Biology'],
  works: {
    title: 'Selected Works /',
    srTitle: 'Selected Works',
    label: 'Projects',
    intro: 'Real projects for real clients — each one has a short case study.',
    readCase: 'Read the case study',
    caseAria: 'read the case study',
    preview: 'preview',
  },
  about: {
    title: 'Builds things, learns in public /',
    srTitle: 'About Rashad Hussein',
    lead: ['I’m Rashad, a front-end developer from Cairo. I take projects from idea to launch, and I care about how a product ', 'feels', ', not only how it works.'],
    stats: ['Writing code since', 'Teams I worked with', 'Projects shipped'],
    label: 'About me',
    bio: [
      'Right now I’m a part-time front-end developer at 3D Diagnostix. Before that I led IT for TEDx New Cairo STEM Youth, and I’ve shipped event platforms, personal brand sites and learning tools.',
      'I’m also studying science and learning bioinformatics, and I teach what I learn in Arabic on',
    ],
    channel: 'Code with Rashad',
    stack: 'Stack',
    cv: 'Download CV',
    place: 'Cairo, EG',
  },
  experience: {
    title: 'Where I’ve worked /',
    label: 'Experience',
    now: 'Now',
    learningTitle: 'Learning',
    learningText:
      'Self-taught since 2023, now studying science at university, and learning code × biology in public.',
  },
  testimonials: {
    title: ['Don’t take my', 'word for it /'],
    label: 'Testimonials',
    intro: 'What people I’ve worked with say about working together.',
    invite: 'Worked with me, or want to be the next story here?',
    inviteCta: 'Let’s talk',
    fromClients: 'From clients',
    fromPeers: 'From people I worked with',
    onLinkedIn: 'recommendation on LinkedIn',
  },
  contact: {
    line: 'Your design is a masterpiece waiting to become alive.',
    title: 'Let’s make it happen',
    cta: 'Get in touch',
    global: 'Working Globally',
    available: 'Available',
    inquiries: 'For further inquiries',
  },
  footer: {
    menu: 'Menu',
    socials: 'Socials',
    projects: 'Projects',
    rights: 'All rights reserved.',
    myTime: `${site.shortName}’s local time`,
    yourTime: 'Your local time',
    toTop: 'Scroll back to top',
    life: {
      hint: 'Click the cells to bring them to life — code × biology.',
      play: 'Play',
      pause: 'Pause',
      step: 'Step',
      random: 'Shuffle',
      next: 'Next word',
      clear: 'Clear',
    },
  },
  work: {
    back: 'All projects',
    caseStudy: 'Case study',
    visit: 'Visit live site',
    preview: 'Project preview',
    year: 'Year',
    type: 'Type',
    role: 'Role',
    stack: 'Stack',
    overview: 'Overview',
    challenge: 'Challenge',
    solution: 'Solution',
    highlights: 'Highlights',
    learned: 'What I learned',
    results: 'By the numbers',
    next: 'Next project',
    screens: 'Screens',
    shotDesktop: 'on desktop',
    shotMobile: 'on a phone',
    viewCode: 'View the code',
    lighthouse: 'Measured on the live site',
    lighthouseNote: 'Lighthouse, desktop',
    accessibility: 'Accessibility',
    bestPractices: 'Best practices',
    seo: 'SEO',
    close: 'Close',
    prev: 'Previous',
    nextShot: 'Next',
    open: 'Open full size',
  },
  content: {
    label: 'Content',
    title: 'Learn what’s done at work, not just in courses.',
    intro:
      'I share the projects I build and what I’m learning in bioinformatics, in simple Egyptian Arabic. Technical terms stay in English.',
    channelCta: 'YouTube channel',
    posts: 'What I post',
    courseLabel: 'Course · Code × Biology',
    videos: 'videos',
    sections: 'sections',
    playlist: 'watch the playlist',
    soon: 'first episodes coming soon',
    follow: 'Follow along',
  },
  contactPage: {
    metaTitle: `Contact — work with ${site.name}`,
    metaDescription:
      'Tell me about your project: a website, a web app or a speed-up. I read every message myself.',
    label: 'Contact',
    title: 'Let’s build something real.',
    intro:
      'Tell me what you need — a website, a web app, or making an existing one faster. A few details help me answer properly.',
    form: {
      name: 'Your name',
      email: 'Email',
      type: 'What do you need?',
      types: ['Website', 'Web app', 'Landing page', 'Speed & SEO', 'Something else'],
      budget: 'Budget (USD)',
      budgets: ['Under $500', '$500 – $1,500', '$1,500 – $5,000', '$5,000+', 'Not sure yet'],
      timeline: 'When do you need it?',
      timelines: ['As soon as possible', 'Within a month', 'Flexible'],
      message: 'Tell me about the project',
      messageHint: 'What is it, who is it for, and anything I should know.',
      send: 'Send message',
      sending: 'Sending…',
    },
    success: {
      title: 'Got it — thank you!',
      text: 'Your message is in my inbox. I’ll reply to your email soon.',
      again: 'Send another message',
    },
    errors: {
      invalid: 'Please check the highlighted fields.',
      name: 'Please write your name.',
      email: 'Please write a valid email.',
      message: 'A few more words please (at least 20 characters).',
      failed: 'Something went wrong sending your message. Please try WhatsApp or email instead.',
      tooFast: 'That was fast — please try again in a few seconds.',
    },
    other: 'Prefer something faster?',
    whatsapp: 'WhatsApp',
    whatsappNote: 'Quickest reply',
    whatsappText: 'Hi Rashad! I found your portfolio and I have a project I’d like to talk about.',
    emailNote: 'For longer briefs and files',
    call: 'Book a 30-min call',
    callNote: 'Pick a time that suits you',
    location: 'Based in Cairo (GMT+2) · working with clients anywhere',
  },
  blog: {
    metaTitle: `Build in public — blog | ${site.name}`,
    metaDescription:
      'Notes from real projects: what I built, what broke and what I learned — in English and Egyptian Arabic.',
    label: 'Blog',
    title: 'Build in public.',
    intro: 'Notes from real projects — what I built, what broke, and what I learned along the way.',
    read: 'Read',
    minutes: (n: number) => `${n} min read`,
    empty: 'The first posts are on their way.',
    draft: 'Draft',
    back: 'All posts',
    rss: 'RSS',
    otherLang: 'اقرأها بالعربي',
    next: 'Read next',
    cta: 'Have a project like this?',
    ctaButton: 'Let’s talk',
  },
  notFound: {
    label: 'Error 404',
    text: (name: string) => `This page doesn’t exist — maybe it’s still in ${name}’s backlog.`,
    back: 'Back home',
  },
  arrow: '→',
  dateLocale: 'en-US',
};

export type UI = typeof ui;
