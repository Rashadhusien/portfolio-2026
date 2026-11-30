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
  role: 'Full-Stack Developer',
  roleAr: 'مطور ويب',
  url: 'https://www.rashadhussein.com',
  email: 'rashadelrifai@gmail.com',
  whatsapp: 'https://wa.me/201036566152',
  country: 'Egypt',
  timeZone: 'Africa/Cairo',
  description:
    'Rashad Hussein is a full-stack developer from Egypt building fast, animated Next.js websites and web apps — from event platforms and LMS systems to content platforms.',
  // Shown in hero/contact. Set to a real month (e.g. "JAN '27") or leave as 'Now'.
  availableFrom: 'Now',
  // Put your CV at public/cv.pdf and set this to '/cv.pdf' to show a "Download CV" button.
  cvUrl: '',
} as const;

// Nav
export const navLinks: navLinkType[] = [
  { label: 'Services', url: '#services' },
  { label: 'Projects', url: '#works' },
  { label: 'About', url: '#about-me-section' },
  { label: 'Testimonials', url: '#testimonials-section' },
  { label: 'Contact', url: '#contact-section' },
];

export const navbarLinks: navLinkType[] = [{ label: 'Home', url: '#app' }, ...navLinks];

export const socialLinks: navLinkType[] = [
  { label: 'GitHub', url: 'https://github.com/Rashadhusien' },
  { label: 'LinkedIn', url: 'https://www.linkedin.com/in/rashad-al-rifai-2770622aa/' },
  { label: 'Instagram', url: 'https://www.instagram.com/rashadhussein.dev/' },
  { label: 'TikTok', url: 'https://www.tiktok.com/@rashadhussein.dev' },
  { label: 'WhatsApp', url: site.whatsapp },
];

// Tech stack shown in the About section
export const stack: { group: string; items: string[] }[] = [
  { group: 'Frontend', items: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'shadcn/ui'] },
  { group: 'Motion', items: ['GSAP', 'Lenis', 'CSS animations'] },
  { group: 'Backend', items: ['Node.js', 'PostgreSQL', 'SQL', 'REST APIs'] },
  { group: 'CMS & tools', items: ['WordPress', 'WooCommerce', 'Git', 'Vercel'] },
];

// Services
export type Service = {
  title: string;
  body: string;
  headings: string[];
  shape: 'star' | 'blob' | 'octagon';
};

export const services: Service[] = [
  {
    title: 'Web Development',
    body: 'I build custom-coded websites for your brand — scalable, fast, accessible, and with engaging animations that give users a memorable experience.',
    headings: ['Modern Websites', 'Motion & Animations', 'Scalability'],
    shape: 'star',
  },
  {
    title: 'Full-Stack Apps',
    body: 'I develop complete web applications — from database and API to dashboard and UI — like event management systems, learning platforms and content platforms.',
    headings: ['Next.js & PostgreSQL', 'Dashboards & Auth', 'Complex Integrations'],
    shape: 'blob',
  },
  {
    title: 'Optimization',
    body: 'Your website deserves to be seen. I improve load times, SEO and responsiveness so your site runs smoothly on every device.',
    headings: ['Performance', 'Responsive Design', 'SEO'],
    shape: 'octagon',
  },
];

// Works
export type Work = {
  slug: string;
  name: string;
  category: string;
  tags: string[];
  video: string; // path without extension; .webm (and optional .mp4) are looked up
  imageBg: string;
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
    name: 'Event Management System',
    category: 'Frontend & Backend',
    tags: ['Next.js', 'PostgreSQL', 'shadcn/ui', 'TEDx'],
    video: '/videos/work4',
    imageBg: '/images/4.webp',
    url: 'https://www.tedxnewcairostemyouth.org/',
    year: '2026',
    summary:
      'The official website and event management system for TEDx New Cairo STEM Youth, built end-to-end with Next.js and PostgreSQL.',
    role: 'Full-stack development — frontend, backend and database',
  },
  {
    slug: 'plumbing-services',
    name: 'Plumbing Services',
    category: 'Business Website',
    tags: ['WordPress', 'WooCommerce', 'Elementor'],
    video: '/videos/work1',
    imageBg: '/images/1.webp',
    url: 'https://linkdesign.site/',
    year: '2025',
    summary:
      'A business website and online store for a plumbing services company, built with WordPress, WooCommerce and Elementor.',
    role: 'Website design & development',
  },
  {
    slug: 'full-stack-content-platform',
    name: 'Content Platform',
    category: 'Full Stack & Content Management',
    tags: ['Next.js', 'PostgreSQL', 'shadcn/ui', 'GSAP'],
    video: '/videos/work5',
    imageBg: '/images/5.webp',
    url: 'https://portfolio-arwa.vercel.app/',
    year: '2025',
    summary:
      'A full-stack content platform with an animated GSAP front end and a PostgreSQL-backed dashboard for managing content.',
    role: 'Full-stack development & animation',
  },
  {
    slug: 'cody-lms',
    name: 'Cody',
    category: 'Full Stack & Animation & LMS',
    tags: ['Next.js', 'Animation', 'SQL', 'shadcn/ui'],
    video: '/videos/work2',
    imageBg: '/images/2.webp',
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
    imageBg: '/images/3.webp',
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
