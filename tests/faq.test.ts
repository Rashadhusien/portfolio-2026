import assert from 'node:assert/strict';
import { test } from 'node:test';
import { match } from '../src/lib/chat';
import * as en from '../src/lib/data';
import { buildDict } from '../src/lib/dict-build';
import { faq } from '../src/lib/faq';
import { applyFaq } from '../src/lib/faq-settings/apply';
import { defaultFaq } from '../src/lib/faq-settings/defaults';
import { faqLocale, faqSettings } from '../src/lib/faq-settings/schema';
import type { ClientDict } from '../src/lib/i18n-client';
import { localePortfolio } from '../src/lib/portfolio/schema';

const d = { ...buildDict(en), locale: 'en', href: (p: string) => p } as unknown as ClientDict;

test('the built-in chat passes the schema, and unchanged it answers exactly like before', () => {
  assert.ok(faqSettings.safeParse(defaultFaq).success);
  const same = applyFaq(faq, defaultFaq.en);
  for (const q of ['how much is a website', 'are you available', 'show me your projects', 'what stack', 'xyz']) {
    assert.equal(match(same, q)?.id, match(faq, q)?.id, q);
  }
  assert.deepEqual(same.start, faq.start);
});

test('dashboard changes: written answer with placeholders, hidden question, new question, keywords', () => {
  const s = structuredClone(defaultFaq.en);
  const price = s.entries.find((e) => e.id === 'price')!;
  price.text = '{name} starts at a fixed price. Write to {email}.';
  price.links = [{ label: 'Contact', url: '/contact' }];
  s.entries.find((e) => e.id === 'cv')!.hidden = true;
  s.entries.push({ id: 'arabic', builtIn: false, q: 'Do you speak Arabic?', keys: ['arabic', 'عربي'], text: 'Yes, Egyptian Arabic.', links: [] });
  const live = applyFaq(faq, faqLocale.parse(s));
  const reply = match(live, 'how much is a website')!.answer(d);
  assert.equal(reply.text, `${en.site.shortName} starts at a fixed price. Write to ${en.site.email}.`);
  assert.deepEqual(reply.links, [{ label: 'Contact', url: '/contact' }]);
  assert.notEqual(match(live, 'can I see your cv resume')?.id, 'cv');
  assert.equal(match(live, 'do you speak arabic')?.id, 'arabic');
});

test('refused: a new question without an answer, a first question that is hidden, a bad link', () => {
  const s = structuredClone(defaultFaq.en);
  s.entries.push({ id: 'empty', builtIn: false, q: 'Q?', keys: ['q'], text: '', links: [] });
  assert.ok(!faqLocale.safeParse(s).success);
  const t = structuredClone(defaultFaq.en);
  t.entries.find((e) => e.id === t.start[0])!.hidden = true;
  assert.ok(!faqLocale.safeParse(t).success);
  const u = structuredClone(defaultFaq.en);
  u.entries[0].links = [{ label: 'x', url: 'javascript:alert(1)' }];
  assert.ok(!faqLocale.safeParse(u).success);
});

test('testimonial photos: site images or Blob uploads only', () => {
  const base = localePortfolio.shape.testimonials.parse(en.testimonials)[0];
  const ok = localePortfolio.shape.testimonials.safeParse([{ ...base, profile: 'https://abc.public.blob.vercel-storage.com/people/photo/x-Ab1.webp' }]);
  assert.ok(ok.success);
  assert.ok(!localePortfolio.shape.testimonials.safeParse([{ ...base, profile: 'https://evil.com/x.webp' }]).success);
});
