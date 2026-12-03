/**
 * أسئلة وإجابات الشات بالعربي (مصري). بتتحمّل بس لما حد يفتح الشات.
 * الإجابات مبنية من بيانات الموقع (d)، فلو عدّلت data.ar.ts هي كمان بتتعدّل.
 * الكلمات فيها إنجليزي كمان، عشان ناس كتير بتكتب الكلمات التقنية بالإنجليزي.
 */
import { list, type Faq } from './chat';

const and = (items: string[]) => list(items, '، ', ' و');

export const faq: Faq = {
  greeting: (d) => ({
    text: `أهلًا! بجاوب على الأسئلة السريعة عن ${d.site.shortName}: شغله، وبيعمل إيه، وتكلّمه إزاي. اختار سؤال أو اكتب سؤالك.`,
  }),
  fallback: (d) => ({
    text: `السؤال ده لسه معرفش إجابته. ${d.site.shortName} يقدر يجاوبك بنفسه: ابعتله رسالة وهيرد عليك.`,
    links: [
      { label: 'صفحة التواصل', url: d.href('/contact') },
      { label: 'واتساب', url: d.site.whatsapp },
    ],
  }),
  start: ['about', 'services', 'projects', 'available', 'price', 'contact'],
  entries: [
    {
      id: 'hello',
      q: 'أهلًا',
      keys: ['اهلا', 'السلام', 'سلام', 'هاي', 'ازيك', 'صباح', 'مساء', 'hi', 'hello'],
      answer: () => ({ text: 'أهلًا بيك! عايز تعرف إيه؟' }),
    },
    {
      id: 'thanks',
      q: 'شكرًا',
      keys: ['شكرا', 'متشكر', 'تسلم', 'حلو', 'جميل', 'thanks'],
      answer: () => ({ text: 'العفو. عايز تسأل عن حاجة تانية؟' }),
    },
    {
      id: 'price',
      q: 'الموقع بيتكلف كام؟',
      keys: ['سعر', 'اسعار', 'بكام', 'تكلفه', 'يتكلف', 'بيتكلف', 'كام', 'ميزانيه', 'فلوس', 'عرض سعر', 'price', 'cost'],
      answer: (d) => ({
        text: `ده بيفرق من مشروع للتاني، فمفيش قايمة أسعار ثابتة. قول لـ${d.site.shortName} محتاج إيه (الصفحات، والمميزات، ومحتاجه إمتى) وهيرد عليك بعرض سعر.`,
        links: [{ label: 'اطلب عرض سعر', url: d.href('/contact') }],
      }),
    },
    {
      id: 'available',
      q: 'متاح لشغل فريلانس؟',
      keys: ['متاح', 'فاضي', 'فريلانس', 'اتعامل', 'اشغلك', 'نشتغل', 'امتي', 'تبدا', 'freelance', 'available', 'hire'],
      answer: (d) => ({
        text:
          d.site.availableFrom === 'دلوقتي'
            ? `أيوه. ${d.site.shortName} بياخد مشاريع فريلانس دلوقتي، وبيشتغل مع عملاء من أي حتة أونلاين.`
            : `${d.site.shortName} يقدر يبدأ مشاريع فريلانس جديدة من ${d.site.availableFrom}. وتقدر تحكيله عن مشروعك من دلوقتي.`,
        links: [{ label: 'ابدأ مشروع', url: d.href('/contact') }],
      }),
    },
    {
      id: 'contact',
      q: 'أكلّمه إزاي؟',
      keys: ['اكلمك', 'اكلمه', 'تواصل', 'اتواصل', 'ايميل', 'واتساب', 'رقم', 'تليفون', 'رساله', 'كلمني', 'email', 'whatsapp', 'contact'],
      answer: (d) => ({
        text: `على الإيميل ${d.site.email}، أو واتساب، أو من الفورم في صفحة التواصل.`,
        links: [
          { label: 'صفحة التواصل', url: d.href('/contact') },
          { label: 'واتساب', url: d.site.whatsapp },
          { label: 'إيميل', url: `mailto:${d.site.email}` },
        ],
      }),
    },
    {
      id: 'cv',
      q: 'أشوف الـ CV؟',
      keys: ['cv', 'سي في', 'سيره ذاتيه', 'السيره', 'resume', 'pdf'],
      answer: (d) => ({
        text: 'أيوه: فيه صفحة للـ CV، وفيه PDF صفحة واحدة تقدر تحمّله.',
        links: [
          { label: 'صفحة الـ CV', url: d.href('/cv') },
          ...(d.site.cvUrl ? [{ label: 'PDF', url: d.site.cvUrl }] : []),
        ],
      }),
    },
    {
      id: 'about',
      q: 'مين رشاد؟',
      keys: ['مين', 'رشاد', 'نفسك', 'عرفني', 'نبذه', 'about', 'who'],
      answer: (d) => ({
        text: `${d.site.name}، ${d.site.role} من ${d.site.city}. بيبني مواقع وweb apps سريعة ومتحركة بـ Next.js و React و TypeScript، وبيدرس علوم وبيتعلم bioinformatics وبيشرحها بالعربي.`,
        links: [{ label: 'مين أنا', url: `${d.href('/')}#about-me-section` }],
      }),
    },
    {
      id: 'services',
      q: 'يقدر يعملّي إيه؟',
      keys: ['تعمل', 'يعمل', 'تبني', 'يبني', 'خدمات', 'خدمه', 'موقع', 'ويب', 'ابليكيشن', 'متجر', 'لاندنج', 'website', 'service'],
      answer: (d) => ({
        text: `${d.site.shortName} بيشتغل على ٣ حاجات: ${d.services.map((s) => `${s.title} (${s.headings.join('، ')})`).join('؛ ')}.`,
        links: [{ label: 'الخدمات', url: `${d.href('/')}#services` }],
      }),
    },
    {
      id: 'projects',
      q: 'عمل مشاريع إيه؟',
      keys: ['مشاريع', 'مشروع', 'شغلك', 'شغله', 'اعمالك', 'اعمال', 'امثله', 'بورتفوليو', 'project', 'portfolio'],
      answer: (d) => ({
        text: `من المشاريع: ${and(d.works.map((w) => `${w.name} (${w.category})`))}.`,
        links: d.works.slice(0, 3).map((w) => ({ label: w.name, url: d.href(`/work/${w.slug}`) })),
      }),
    },
    {
      id: 'stack',
      q: 'بيستخدم تكنولوجيا إيه؟',
      keys: ['تكنولوجيا', 'تقنيات', 'ادوات', 'لغات', 'لغه', 'فريمورك', 'stack', 'react', 'next', 'typescript', 'tailwind', 'wordpress'],
      answer: (d) => ({
        text: d.stack.map((g) => `${g.group}: ${g.items.join('، ')}.`).join(' '),
        links: [{ label: 'أدواتي', url: d.href('/uses') }],
      }),
    },
    {
      id: 'experience',
      q: 'اشتغل فين قبل كده؟',
      keys: ['خبره', 'خبرتك', 'اشتغلت', 'اشتغل', 'شركه', 'شركات', 'وظيفه', 'تدريب', 'experience', 'job'],
      answer: (d) => ({
        text: d.experience.map((e) => `${e.role} في ${e.company} (${e.period}).`).join(' '),
        links: [{ label: 'الـ CV', url: d.href('/cv') }],
      }),
    },
    {
      id: 'course',
      q: 'إيه هو الكورس بتاعه؟',
      keys: ['كورس', 'الكورس', 'بيرل', 'يوتيوب', 'فيديوهات', 'بتشرح', 'بيشرح', 'محتوي', 'perl', 'bioperl', 'youtube', 'course'],
      answer: (d) => ({
        text: `${d.course.title}: ${d.course.summary}`,
        links: [{ label: 'المحتوى', url: d.href('/content') }],
      }),
    },
    {
      id: 'bio',
      q: 'ليه code × biology؟',
      keys: ['بيولوجي', 'احياء', 'علوم', 'بتدرس', 'بيدرس', 'جامعه', 'كليه', 'biology', 'bioinformatics', 'dna'],
      answer: (d) => ({
        text: `${d.site.shortName} بيدرس بكالوريوس علوم وبيتعلم bioinformatics: ${d.pillars.find((p) => p.key === 'bio')?.body ?? ''}`,
        links: [{ label: 'دلوقتي', url: d.href('/now') }],
      }),
    },
    {
      id: 'location',
      q: 'هو منين؟',
      keys: ['منين', 'فين', 'مكان', 'القاهره', 'مصر', 'ريموت', 'اونلاين', 'remote', 'where'],
      answer: (d) => ({
        text: `من ${d.site.city}، ${d.site.country}. وبيشتغل أونلاين مع عملاء من أي بلد.`,
      }),
    },
    {
      id: 'now',
      q: 'بيعمل إيه دلوقتي؟',
      keys: ['دلوقتي', 'حاليا', 'الايام دي', 'الشهر ده', 'now'],
      answer: (d) => ({
        text: d.now.map((n) => `${n.label}: ${n.text}.`).join(' '),
        links: [{ label: 'دلوقتي', url: d.href('/now') }],
      }),
    },
    {
      id: 'reviews',
      q: 'العملاء بيقولوا إيه؟',
      keys: ['اراء', 'رايهم', 'تقييم', 'توصيه', 'بيقولوا', 'العملاء', 'review', 'testimonial'],
      answer: (d) => {
        const t = d.testimonials.find((x) => x.client) ?? d.testimonials[0];
        return {
          text: `«${t.quote}» — ${t.author}، ${t.position}.`,
          links: [{ label: 'كل الآراء', url: `${d.href('/')}#testimonials-section` }],
        };
      },
    },
    {
      id: 'site',
      q: 'الموقع ده معمول بإيه؟',
      keys: ['الموقع ده', 'معمول', 'اتعمل', 'انيميشن', 'الحركه', 'لعبه الحياه', 'gsap', 'game of life'],
      answer: (d) => ({
        text: `${and((d.uses.at(-1)?.items ?? []).map((i) => i.name))}. والشبكة اللي بتعيش هي Conway’s Game of Life.`,
        links: [{ label: 'أدواتي', url: d.href('/uses') }],
      }),
    },
  ],
};
