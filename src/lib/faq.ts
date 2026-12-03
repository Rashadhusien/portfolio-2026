/**
 * English questions and answers for the FAQ bot. Loaded only when someone opens the chat.
 * Answers are built from the site data (the `d` passed in), so editing data.ts updates them too.
 */
import { list, type Faq } from './chat';

const and = (items: string[]) => list(items, ', ', ' and ');

export const faq: Faq = {
  greeting: (d) => ({
    text: `Hi! I answer quick questions about ${d.site.shortName}: his work, his services and how to reach him. Pick a question or type your own.`,
  }),
  fallback: (d) => ({
    text: `I don't know that one yet. ${d.site.shortName} can answer it himself: send him a message and he'll get back to you.`,
    links: [
      { label: 'Contact page', url: d.href('/contact') },
      { label: 'WhatsApp', url: d.site.whatsapp },
    ],
  }),
  start: ['about', 'services', 'projects', 'available', 'price', 'contact'],
  entries: [
    {
      id: 'hello',
      q: 'Hi',
      keys: ['hi', 'hello', 'hey', 'salam', 'good morning', 'good evening'],
      answer: () => ({ text: 'Hello! What would you like to know?' }),
    },
    {
      id: 'thanks',
      q: 'Thanks',
      keys: ['thanks', 'thank', 'thx', 'great', 'cool'],
      answer: () => ({ text: "You're welcome. Anything else?" }),
    },
    {
      id: 'price',
      q: 'How much does a website cost?',
      keys: ['price', 'cost', 'budget', 'quote', 'how much', 'rate', 'pay', 'charge', 'fee', 'expensive'],
      answer: (d) => ({
        text: `It depends on the project, so there is no fixed price list. Tell ${d.site.shortName} what you need (the pages, the features and when you need it) and he'll reply with a quote.`,
        links: [{ label: 'Ask for a quote', url: d.href('/contact') }],
      }),
    },
    {
      id: 'available',
      q: 'Is he available for freelance?',
      keys: ['available', 'availability', 'freelance', 'hire', 'start', 'when', 'busy', 'open to'],
      answer: (d) => ({
        text:
          d.site.availableFrom === 'Now'
            ? `Yes. ${d.site.shortName} is taking freelance projects now, and works with clients anywhere, remotely.`
            : `${d.site.shortName} can start new freelance projects from ${d.site.availableFrom}. You can still tell him about yours now.`,
        links: [{ label: 'Start a project', url: d.href('/contact') }],
      }),
    },
    {
      id: 'contact',
      q: 'How do I reach him?',
      keys: ['contact', 'email', 'mail', 'whatsapp', 'reach', 'call', 'talk', 'message', 'phone', 'number'],
      answer: (d) => ({
        text: `By email at ${d.site.email}, on WhatsApp, or through the form on the contact page.`,
        links: [
          { label: 'Contact page', url: d.href('/contact') },
          { label: 'WhatsApp', url: d.site.whatsapp },
          { label: 'Email', url: `mailto:${d.site.email}` },
        ],
      }),
    },
    {
      id: 'cv',
      q: 'Can I see his CV?',
      keys: ['cv', 'resume', 'résumé', 'pdf'],
      answer: (d) => ({
        text: 'Yes: there is a CV page, and a one-page PDF you can download.',
        links: [
          { label: 'CV page', url: d.href('/cv') },
          ...(d.site.cvUrl ? [{ label: 'PDF', url: d.site.cvUrl }] : []),
        ],
      }),
    },
    {
      id: 'about',
      q: 'Who is Rashad?',
      keys: ['who', 'about', 'rashad', 'yourself', 'introduce', 'background', 'him'],
      answer: (d) => ({
        text: d.site.description,
        links: [{ label: 'About', url: `${d.href('/')}#about-me-section` }],
      }),
    },
    {
      id: 'services',
      q: 'What can he build for me?',
      keys: ['build', 'service', 'offer', 'website', 'web app', 'landing', 'store', 'help me', 'make', 'freelance work'],
      answer: (d) => ({
        text: `${d.site.shortName} works on three things: ${d.services
          .map((s) => `${s.title} (${s.headings.join(', ').toLowerCase()})`)
          .join('; ')}.`,
        links: [{ label: 'Services', url: `${d.href('/')}#services` }],
      }),
    },
    {
      id: 'projects',
      q: 'What has he built?',
      keys: ['project', 'work', 'portfolio', 'example', 'built', 'case study', 'clients', 'shipped'],
      answer: (d) => ({
        text: `A few projects: ${and(d.works.map((w) => `${w.name} (${w.category.toLowerCase()})`))}.`,
        links: d.works.slice(0, 3).map((w) => ({ label: w.name, url: d.href(`/work/${w.slug}`) })),
      }),
    },
    {
      id: 'stack',
      q: 'What tech does he use?',
      keys: ['stack', 'tech', 'technology', 'react', 'next', 'typescript', 'tools', 'framework', 'language', 'tailwind', 'wordpress'],
      answer: (d) => ({
        text: d.stack.map((g) => `${g.group}: ${g.items.join(', ')}.`).join(' '),
        links: [{ label: 'Uses', url: d.href('/uses') }],
      }),
    },
    {
      id: 'experience',
      q: 'Where has he worked?',
      keys: ['experience', 'worked', 'job', 'company', 'intern', 'career', 'years', 'employ'],
      answer: (d) => ({
        text: d.experience.map((e) => `${e.role} at ${e.company} (${e.period}).`).join(' '),
        links: [{ label: 'CV', url: d.href('/cv') }],
      }),
    },
    {
      id: 'course',
      q: 'What is his course?',
      keys: ['course', 'perl', 'bioperl', 'youtube', 'teach', 'video', 'content', 'learn from'],
      answer: (d) => ({
        text: `${d.course.titleEn}: ${d.course.summary}`,
        links: [{ label: 'Content', url: d.href('/content') }],
      }),
    },
    {
      id: 'bio',
      q: 'Why code × biology?',
      keys: ['biology', 'bio', 'bioinformatics', 'science', 'study', 'university', 'student', 'dna'],
      answer: (d) => ({
        text: `${d.site.shortName} is studying for a bachelor's in science and learning bioinformatics: ${d.pillars.find((p) => p.key === 'bio')?.body ?? ''}`,
        links: [{ label: 'Now', url: d.href('/now') }],
      }),
    },
    {
      id: 'location',
      q: 'Where is he based?',
      keys: ['where', 'location', 'based', 'cairo', 'egypt', 'remote', 'country', 'live', 'time zone', 'timezone'],
      answer: (d) => ({
        text: `${d.site.city}, ${d.site.country}. He works remotely with clients in any country.`,
      }),
    },
    {
      id: 'now',
      q: 'What is he doing now?',
      keys: ['now', 'currently', 'these days', 'this month', 'busy with'],
      answer: (d) => ({
        text: d.now.map((n) => `${n.label}: ${n.text}.`).join(' '),
        links: [{ label: 'Now', url: d.href('/now') }],
      }),
    },
    {
      id: 'reviews',
      q: 'What do clients say?',
      keys: ['review', 'testimonial', 'clients say', 'feedback', 'recommend', 'trust'],
      answer: (d) => {
        const t = d.testimonials.find((x) => x.client) ?? d.testimonials[0];
        return {
          text: `“${t.quote}” — ${t.author}, ${t.position}.`,
          links: [{ label: 'All testimonials', url: `${d.href('/')}#testimonials-section` }],
        };
      },
    },
    {
      id: 'site',
      q: 'How was this site made?',
      keys: ['this site', 'this website', 'made this', 'built this', 'gsap', 'game of life', 'animation', 'source'],
      answer: (d) => ({
        text: `${and((d.uses.at(-1)?.items ?? []).map((i) => i.name))}. The living grid is Conway’s Game of Life.`,
        links: [{ label: 'Uses', url: d.href('/uses') }],
      }),
    },
  ],
};
