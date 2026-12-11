// ---------------------------------------------------------------------------
// Single source of truth for all personal content on the site.
// Edit this file to update the portfolio — components only read from here.
// ---------------------------------------------------------------------------
import { visiblePosts } from '@/content/blog/posts';
import { site, type navLinkType } from './data.common';

export * from './data.common';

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

// "Currently" card in the hero
export const now: { label: string; text: string; href?: string }[] = [
  { label: 'Working', text: 'Front-end developer (part-time) at 3D Diagnostix' },
  { label: 'Learning', text: 'Bioinformatics — code × biology' },
  { label: 'Teaching', text: 'Perl & BioPerl from zero, in Arabic', href: '/content' },
];

// Smaller pages: in the footer menu and the quick search, not the main menu.
export const morePages: navLinkType[] = [
  { label: 'All projects', url: '/work' },
  { label: 'Now', url: '/now' },
  { label: 'Uses', url: '/uses' },
  { label: 'CV', url: '/cv' },
  { label: 'Guestbook', url: '/guestbook' },
];

// /now page: what I'm focused on this month. Change `updated` whenever you edit it.
export type NowEntry = { label: string; title: string; body: string; href?: string };
export const nowPage: { updated: string; entries: NowEntry[] } = {
  updated: '2026-12',
  entries: [
    {
      label: 'Work',
      title: 'Front-end developer at 3D Diagnostix',
      body: 'Part-time and remote since July 2026: building screens with Next.js, React and TypeScript, and helping the app get faster.',
    },
    {
      label: 'Study',
      title: 'Bachelor’s in Science, Capital University',
      body: 'Second year (2025 — 2029). The biology side of code × biology.',
    },
    {
      label: 'Learning',
      title: 'Bioinformatics',
      body: 'Reading DNA and protein data with code: Perl, BioPerl and Python, one small program at a time.',
    },
    {
      label: 'Making',
      title: 'Perl & BioPerl from zero, in Arabic',
      body: 'A free course for biologists: 27 videos in 7 sections. The first episodes are being recorded now.',
      href: '/content',
    },
    {
      label: 'Building',
      title: 'This website',
      body: 'Adding small tools to it: this page, a /uses page, a terminal in the quick search (press Ctrl K and type help).',
      href: '/uses',
    },
    {
      label: 'Open to',
      title: 'Freelance projects',
      body: 'Websites and web apps for brands, events and creators. Tell me about yours.',
      href: '/contact',
    },
  ],
};

// /uses page: the tools behind the work. Only what I really use.
export type UsesGroup = { group: string; items: { name: string; note: string; url?: string }[] };
export const uses: UsesGroup[] = [
  {
    group: 'Writing code',
    items: [
      { name: 'VS Code', note: 'My editor, with Tailwind CSS IntelliSense, ESLint, Prettier and GitLens.', url: 'https://code.visualstudio.com/' },
      { name: 'Claude Code', note: 'An AI pair programmer in the terminal and the editor.', url: 'https://claude.com/claude-code' },
      { name: 'Git & GitHub', note: 'Every project, with one branch per piece of work.', url: 'https://github.com/Rashadhusien' },
      { name: 'Windows', note: 'The machine I work on every day.' },
    ],
  },
  {
    group: 'Building for clients',
    items: [
      { name: 'Next.js, React & TypeScript', note: 'The base of almost every site and app I ship.', url: 'https://nextjs.org/' },
      { name: 'Tailwind CSS & shadcn/ui', note: 'Fast, consistent styling built on design tokens.', url: 'https://tailwindcss.com/' },
      { name: 'GSAP & Lenis', note: 'Animation and smooth scrolling.', url: 'https://gsap.com/' },
      { name: 'PostgreSQL (Neon)', note: 'The database behind dashboards and ticketing.', url: 'https://neon.com/' },
      { name: 'Resend', note: 'Emails: booking confirmations and contact forms.', url: 'https://resend.com/' },
      { name: 'Vercel', note: 'Hosting, preview links for every branch, and analytics.', url: 'https://vercel.com/' },
      { name: 'WordPress', note: 'When a client wants to run the site themselves on WordPress.', url: 'https://wordpress.org/' },
    ],
  },
  {
    group: 'Design',
    items: [
      { name: 'Figma', note: 'Layouts and design systems before code.', url: 'https://www.figma.com/' },
      { name: 'Photoshop & Illustrator', note: 'Images, thumbnails and brand pieces.', url: 'https://www.adobe.com/' },
    ],
  },
  {
    group: 'Video & content',
    items: [
      { name: 'OBS Studio', note: 'Recording the screen and the camera for the course.', url: 'https://obsproject.com/' },
      { name: 'Audacity', note: 'Cleaning up voice recordings.', url: 'https://www.audacityteam.org/' },
      { name: 'FFmpeg', note: 'Cutting, converting and compressing video from the command line.', url: 'https://ffmpeg.org/' },
    ],
  },
  {
    group: 'This website',
    items: [
      { name: 'Next.js 16 & React 19', note: 'Server Components, with the React Compiler on.' },
      { name: 'Tailwind CSS 4', note: 'Light and dark themes from one set of tokens.' },
      { name: 'CSS scroll animations', note: 'Most motion runs in CSS; GSAP only for the intro and the menu.' },
      { name: 'Markdown & Shiki', note: 'Blog posts in both languages, written in my own dashboard, with highlighted code.' },
      { name: 'Conway’s Game of Life', note: 'The living grid in the hero and the footer: code × biology.' },
    ],
  },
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
  motion: {
    less: 'Turn animations down',
    more: 'Turn animations back on',
  },
  palette: {
    label: 'Quick search',
    placeholder: 'Type a page, project or post (or help)…',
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
    sections: 'Page sections',
    home: `${site.name} — home`,
    tagline: ['available for freelance', 'work and collaboration'],
    email: 'Email address',
  },
  loading: 'code × biology',
  // Label on the custom cursor (mouse only): over projects, posts, videos, and a hint after a pause.
  cursor: { view: 'view', read: 'read', watch: 'watch', search: 'search' },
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
    all: 'All projects',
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
    details: 'What I did',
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
    swipe: 'Swipe for more',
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
    roadmaps: 'Roadmaps',
    roadmapsIntro: 'Pick a path. Each one is a list of topics in order, and every topic has its videos.',
    latest: 'Latest video',
    continue: 'Continue where you stopped',
    kinds: { course: 'Course', series: 'Series', shorts: 'Shorts' },
    stages: { published: 'Out', in_progress: 'In production', planned: 'Coming' },
    outOf: (out: number, all: number) => `${out} of ${all} out`,
    topics: 'topics',
    episodes: 'episodes',
    comingSoon: 'Videos coming soon',
    empty: 'The first roadmaps are on their way.',
    open: 'Open the roadmap',
    part: (n: number, of: number) => `Part ${n} of ${of}`,
    play: 'Play the video',
    watched: 'Watched',
    markWatched: 'Mark as watched',
    unmark: 'Watched ✓ (undo)',
    prev: 'Previous',
    next: 'Next',
    back: 'All roadmaps',
    watchOnYoutube: 'Watch on YouTube',
    lesson: 'The written lesson',
    lessonOtherLang: 'Written in Arabic for now.',
    roadmapMeta: (title: string) => `${title}: roadmap and videos`,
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
    share: {
      heading: 'Share this post',
      share: 'Share',
      linkedin: 'LinkedIn',
      card: 'Quote card',
      cardHint: 'Select a sentence in the post first to put it on the card.',
      cardAlt: 'Quote card for this post',
      download: 'Download image',
      shareImage: 'Share image',
      copied: 'Link copied',
      close: 'Close',
    },
  },
  notFound: {
    label: 'Error 404',
    text: (name: string) => `This page doesn’t exist — maybe it’s still in ${name}’s backlog.`,
    back: 'Back home',
  },
  // The terminal inside the quick search. Command names stay English on both sites.
  terminal: {
    label: 'Terminal',
    run: 'run',
    hint: 'A small terminal. Type help to see what it understands, exit to search again.',
    help: [
      ['ls', 'list pages, projects and posts'],
      ['cat about|now|contact', 'read a file'],
      ['cat <project>', 'a project in one paragraph'],
      ['open <name>', 'go to a page, project or post'],
      ['whoami', 'who are you?'],
      ['date', 'the time in Cairo'],
      ['theme', 'switch light / dark'],
      ['lang', 'read the site in Arabic'],
      ['clear', 'clean the screen'],
      ['exit', 'back to search'],
    ] as [string, string][],
    empty: '(empty for now)',
    usage: (example: string) => `usage: ${example}`,
    more: (cmd: string) => `→ ${cmd}`,
    noFile: (cmd: string, name: string) => `${cmd}: ${name}: no such file or page. Try ls.`,
    notFound: (cmd: string) => `command not found: ${cmd}. Type help.`,
    opening: (name: string) => `opening ${name}…`,
    whoami: 'A guest. Maybe my next client? Type: open contact',
    sudo: 'Nice try. This will be reported to Rashad.',
    theme: 'switching the lights…',
    lang: 'جاري التحويل للعربي…',
  },
  nowPage: {
    metaTitle: `Now — what I'm doing this month | ${site.name}`,
    metaDescription: 'What Rashad Hussein is focused on right now: work, study, the course and side projects.',
    label: 'Now',
    title: 'What I’m doing now.',
    intro: 'What takes my time this month. I update it when something changes.',
    updated: 'Last updated',
    more: 'more',
    idea: 'Idea from nownownow.com',
    github: 'Coding days on GitHub',
    githubTotal: (n: number) => `${n} contributions in the last year`,
  },
  cvPage: {
    metaTitle: `CV — ${site.name}, ${site.role}`,
    metaDescription: 'Rashad Hussein’s CV: experience, projects, education and skills. Also as a PDF.',
    label: 'CV',
    profile: 'Profile',
    contact: 'Contact',
    experience: 'Experience',
    projects: 'Selected projects',
    education: 'Education & courses',
    skills: 'Skills',
    download: 'Download PDF',
    pdf: '/cv-en.pdf',
  },
  usesPage: {
    metaTitle: `Uses — the tools behind the work | ${site.name}`,
    metaDescription: 'The tools, apps and stack Rashad Hussein uses for code, design and video.',
    label: 'Uses',
    title: 'The tools behind the work.',
    intro: 'What I really use for code, design and video. No affiliate links.',
  },
  allWorks: {
    metaTitle: `Projects — everything I've built | ${site.name}`,
    metaDescription:
      'All of Rashad Hussein’s projects: event platforms, personal brand sites, a learning platform and business websites, each with a short case study.',
    label: 'Projects',
    title: 'All projects /',
    intro: 'Every project, newest first. Open one to watch it in action and read how it was built.',
    cta: 'Have a project in mind?',
    ctaButton: 'Let’s talk',
  },
  guestbook: {
    metaTitle: `Guestbook — leave a living cell | ${site.name}`,
    metaDescription:
      'Leave your name as a living cell on a Game of Life board, next to everyone who visited before you.',
    label: 'Guestbook',
    title: 'Leave a living cell.',
    intro:
      'Every visitor leaves one cell with their name. Life grows between them: new cells are born where neighbours meet, and fade where they are alone.',
    board: (n: number) => `Game of Life board with ${n === 1 ? "1 visitor's cell" : `${n} visitors' cells`}`,
    hint: 'Tap a coloured cell to see who left it.',
    empty: 'No one yet. Be the first cell.',
    name: 'Your name',
    placeholder: 'Your name or nickname',
    submit: 'Leave my cell',
    sending: 'Planting…',
    yours: 'your cell',
    welcome: (name: string) => `Welcome, ${name}. Your cell is the one with the ring.`,
    count: (n: number) => (n === 1 ? '1 visitor' : `${n} visitors`),
    list: 'Who has been here',
    privacy: 'Only the name you type is saved, nothing else.',
    errors: {
      short: 'Use at least 2 letters.',
      long: 'Keep it to 24 letters or fewer.',
      chars: 'Letters, numbers and spaces only (no links).',
      blocked: 'Please choose another name.',
      once: 'You already left a cell today. Come back tomorrow.',
      full: 'The board is full for now.',
      failed: "That didn't work. Please try again in a moment.",
      tooFast: 'One second… then try again.',
    },
  },
  // The FAQ bot (bottom corner). Its questions and answers live in src/lib/faq.ts and load on first open.
  chat: {
    open: 'Ask about Rashad',
    close: 'Close the chat',
    title: 'Ask about Rashad',
    subtitle: 'Quick answers from this site. No AI, nothing saved.',
    placeholder: 'Type a question…',
    send: 'Send',
    suggestions: 'Try asking',
    typing: 'Typing…',
  },
  arrow: '→',
  dateLocale: 'en-US',
};

export type UI = typeof ui;
