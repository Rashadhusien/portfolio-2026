// ---------------------------------------------------------------------------
// Single source of truth for all personal content on the site.
// Edit this file to update the portfolio — components only read from here.
// ---------------------------------------------------------------------------

export type navLinkType = {
  label: string;
  url: string;
};

// Personal / brand
export const site = {
  name: 'Rashad Hussein',
  nameAr: 'رشاد حسين',
  shortName: 'Rashad',
  role: 'Front-End Developer',
  roleAr: 'مطور واجهات ويب',
  tagline: 'A developer who ships real projects, and is learning code × biology in public.',
  url: 'https://www.rashadhussein.com',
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
} as const;

// Nav — header links (kept short) and the full menu
export const navLinks: navLinkType[] = [
  { label: 'Services', url: '#services' },
  { label: 'Projects', url: '#works' },
  { label: 'About', url: '#about-me-section' },
  { label: 'Content', url: '/content' },
  { label: 'Contact', url: '#contact-section' },
];

export const navbarLinks: navLinkType[] = [
  { label: 'Home', url: '#app' },
  { label: 'Services', url: '#services' },
  { label: 'Projects', url: '#works' },
  { label: 'About', url: '#about-me-section' },
  { label: 'Experience', url: '#experience' },
  { label: 'Testimonials', url: '#testimonials-section' },
  { label: 'Content', url: '/content' },
  { label: 'Contact', url: '#contact-section' },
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
};

export const works: Work[] = [
  {
    slug: 'tedx-event-management',
    name: 'TEDx New Cairo STEM Youth',
    category: 'Event website & management system',
    tags: ['Next.js', 'PostgreSQL', 'shadcn/ui', 'Cloudinary'],
    video: '/videos/work4',
    url: 'https://www.tedxnewcairostemyouth.org/',
    year: '2026',
    summary:
      'The official website and event management system for TEDx New Cairo STEM Youth. I led the IT side of the event and built the site end-to-end with Next.js and PostgreSQL.',
    role: 'IT Lead — built, maintained and deployed the website',
    highlights: [
      'User authentication and event registration',
      'Dynamic content management',
      'Responsive and accessible on every screen size',
      'Deployed on Vercel, with media managed on Cloudinary',
    ],
  },
  {
    slug: 'plumbing-services',
    name: 'Plumbing Services',
    category: 'Business Website',
    tags: ['WordPress', 'WooCommerce', 'Elementor'],
    video: '/videos/work1',
    url: 'https://linkdesign.site/',
    year: '2025',
    summary:
      'A business website and online store for a plumbing services company, built with WordPress, WooCommerce and Elementor.',
    role: 'Website design & development',
  },
  {
    slug: 'books-with-arwa',
    name: 'Books with Arwa',
    category: 'Personal brand website',
    tags: ['Next.js', 'PostgreSQL', 'shadcn/ui', 'GSAP'],
    video: '/videos/work5',
    url: 'https://portfolio-arwa.vercel.app/',
    year: '2026',
    summary:
      'A personal brand website for Arwa that shows her services, social media, portfolio and pricing packages, with a dashboard to manage the content.',
    role: 'Design & full-stack development',
    highlights: [
      'Clear service and pricing presentation built for conversions',
      'Reusable UI components and responsive layouts for every screen size',
      'Animated sections with GSAP and easy contact interactions',
    ],
  },
  {
    slug: 'cody-lms',
    name: 'Cody',
    category: 'Full Stack & Animation & LMS',
    tags: ['Next.js', 'Animation', 'SQL', 'shadcn/ui'],
    video: '/videos/work2',
    url: 'https://cody-nine-iota.vercel.app/',
    year: '2024',
    summary:
      'Cody is a learning management system (LMS) with a playful, animated interface, built with Next.js and SQL.',
    role: 'Full-stack development & animation',
  },
  {
    slug: 'storeit',
    name: 'Storeit',
    category: 'Full Stack & Storage',
    tags: ['Next.js', 'Tailwind', 'AI'],
    video: '/videos/work3',
    url: 'https://storage-managment-indol.vercel.app/',
    year: '2024',
    summary:
      'Storeit is a file storage and management app built with Next.js, with AI-powered features.',
    role: 'Full-stack development',
  },
];

// Testimonials
export type Testimonial = {
  quote: string;
  author: string;
  position: string;
  tags: string[];
  profile: string;
};

export const testimonials: Testimonial[] = [
  {
    quote:
      'Collaborating with Rashad on multiple projects has been a true pleasure. His exceptional skills, attention to detail, and commitment to quality consistently made him an invaluable asset to the team.',
    author: 'Ahmed Basuony',
    position: 'Full Stack Developer',
    tags: ['Web Development', 'Animation', 'UI/UX'],
    profile: '/images/Ahmed.webp',
  },
  {
    quote:
      'I had the pleasure of working with Rashad as a Front-End Developer at Huma Volve. I strongly believe he has a very promising future in the tech industry, and he would be a valuable asset to any team.',
    author: 'Reda Salem',
    position: 'Full Stack Developer',
    tags: ['Web Development', 'SEO', 'React'],
    profile: '/images/reda.webp',
  },
];

// ---------------------------------------------------------------------------
// Content hub (/content) — from rashad-brand-system/README.md and course/PLAN.md
// ---------------------------------------------------------------------------
export type Pillar = {
  key: 'build' | 'bio' | 'shorts';
  title: string;
  titleAr: string;
  body: string;
  color: 'red' | 'teal' | 'mustard';
};

export const pillars: Pillar[] = [
  {
    key: 'build',
    title: 'Build in public',
    titleAr: 'ببني قدامكم',
    body: 'Real projects — freelance, products and work — and how they were built, step by step. Bugs included.',
    color: 'red',
  },
  {
    key: 'bio',
    title: 'Code × Biology',
    titleAr: 'كود × بيولوجي',
    body: 'Perl and Python for biology and bioinformatics, from someone studying it right now.',
    color: 'teal',
  },
  {
    key: 'shorts',
    title: 'Cody in a minute',
    titleAr: 'كودي في دقيقة',
    body: '1–2 minute shorts on design patterns, system design and AI.',
    color: 'mustard',
  },
];

export const course = {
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
