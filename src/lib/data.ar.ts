// ---------------------------------------------------------------------------
// النسخة العربي (مصري) — نفس شكل data.ts بالظبط.
// القاعدة: مصري بسيط وصادق، والمصطلحات التقنية تفضل بالإنجليزي زي ما هي.
// ---------------------------------------------------------------------------
import {
  site as siteEn,
  socialLinks as socialEn,
  type Course,
  type Experience,
  type navLinkType,
  type Pillar,
  type Service,
  type Site,
  type Testimonial,
  type UI,
  type Work,
  works as worksEn,
  course as courseEn,
} from './data';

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
};

export const navLinks: navLinkType[] = [
  { label: 'بعمل إيه', url: '#services' },
  { label: 'شغلي', url: '#works' },
  { label: 'مين أنا', url: '#about-me-section' },
  { label: 'المحتوى', url: '/content' },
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
  { label: 'كلّمني', url: '/contact' },
];

// أسامي المنصات بتفضل زي ما هي
export const socialLinks: navLinkType[] = socialEn;

export const now: { label: string; text: string; href?: string }[] = [
  { label: 'شغال', text: 'Front-end developer (part-time) في 3D Diagnostix' },
  { label: 'بتعلم', text: 'Bioinformatics — يعني كود × بيولوجي' },
  { label: 'بشرح', text: 'Perl و BioPerl من الصفر، بالعربي', href: '/content' },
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

const worksAr: Record<string, Pick<Work, 'category' | 'summary' | 'role' | 'highlights' | 'learned'>> = {
  'tedx-event-management': {
    category: 'موقع إيفنت وسيستم إدارة',
    summary:
      'الموقع الرسمي وسيستم إدارة إيفنت TEDx New Cairo STEM Youth. مسكت الـ IT في الإيفنت، وبنيت الموقع من الأول للآخر بـ Next.js و PostgreSQL.',
    role: 'IT Lead — بنيت الموقع وفضلت ماسكه ورفعته',
    highlights: [
      'لوجين وتسجيل في الإيفنت',
      'إدارة محتوى ديناميك',
      'متجاوب وaccessible على أي مقاس شاشة',
      'مرفوع على Vercel، والميديا متدارة على Cloudinary',
    ],
  },
  'plumbing-services': {
    category: 'موقع بيزنس',
    summary:
      'موقع ومتجر أونلاين لشركة خدمات سباكة، معمول بـ WordPress و WooCommerce و Elementor.',
    role: 'تصميم وتطوير الموقع',
  },
  'books-with-arwa': {
    category: 'موقع براند شخصي',
    summary:
      'موقع براند شخصي لأروى بيعرض خدماتها والسوشيال بتاعتها وشغلها وباقات الأسعار، ومعاه داشبورد تدير منه المحتوى.',
    role: 'تصميم وتطوير Full-Stack',
    highlights: [
      'عرض واضح للخدمات والأسعار، معمول عشان يجيب عملاء',
      'UI components بتتعاد وlayouts متجاوبة مع كل الشاشات',
      'سكشنز متحركة بـ GSAP وتواصل سهل',
    ],
  },
  'cody-lms': {
    category: 'Full Stack وأنيميشن و LMS',
    summary: 'Cody منصة تعليم (LMS) بواجهة متحركة ولطيفة، معمولة بـ Next.js و SQL.',
    role: 'تطوير Full-Stack وأنيميشن',
  },
  storeit: {
    category: 'Full Stack وتخزين',
    summary: 'Storeit أبلكيشن لتخزين الملفات وتنظيمها، معمول بـ Next.js وفيه features بالـ AI.',
    role: 'تطوير Full-Stack',
  },
};

export const works: Work[] = worksEn.map((w) => ({ ...w, ...worksAr[w.slug] }));

// ترجمة بالمصري لكلامهم (بمعناه)
export const testimonials: Testimonial[] = [
  {
    quote:
      'اشتغلت مع رشاد في كذا مشروع وكانت تجربة حلوة بجد. شاطر جدًا، وبيهتم بأصغر تفصيلة، وملتزم بالجودة، وده خلاه دايمًا إضافة مهمة للتيم.',
    author: 'أحمد بسيوني',
    position: 'Full Stack Developer',
    tags: ['Web Development', 'Animation', 'UI/UX'],
    profile: '/images/Ahmed.webp',
  },
  {
    quote:
      'اتبسطت إني اشتغلت مع رشاد كـ Front-End Developer في Huma Volve. أنا متأكد إن قدامه مستقبل كبير في التك، وإنه هيبقى إضافة لأي تيم يدخله.',
    author: 'رضا سالم',
    position: 'Full Stack Developer',
    tags: ['Web Development', 'SEO', 'React'],
    profile: '/images/reda.webp',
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
  nav: {
    openMenu: 'افتح المنيو',
    closeMenu: 'اقفل المنيو',
    menu: 'منيو الموقع',
    home: `${site.name} — الرئيسية`,
    tagline: ['متاح لشغل الفريلانس', 'والتعاون'],
    email: 'الإيميل',
  },
  loading: 'كود × بيولوجي',
  cursor: 'افتح',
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
    learningText: 'اتعلمت لوحدي من 2023، وبدرس علوم في الجامعة دلوقتي، وبتعلم كود × بيولوجي قدامكم.',
  },
  testimonials: {
    title: ['متصدقنيش أنا،', 'شوف قالوا إيه /'],
    label: 'قالوا عني',
    intro: 'الناس اللي اشتغلت معاهم بيقولوا إيه عن الشغل سوا.',
    invite: 'اشتغلت معايا، أو عايز حكايتك تبقى الجاية هنا؟',
    inviteCta: 'يلا نتكلم',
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
  notFound: {
    label: 'خطأ 404',
    text: (name: string) => `الصفحة دي مش موجودة — يمكن لسه في الـ backlog بتاع ${name}.`,
    back: 'ارجع للرئيسية',
  },
  arrow: '←',
  dateLocale: 'ar-EG',
};
