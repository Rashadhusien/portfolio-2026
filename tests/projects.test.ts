import assert from 'node:assert/strict';
import { test } from 'node:test';
import { works as worksAr } from '../src/lib/data.ar';
import { works as worksEn } from '../src/lib/data.common';
import { defaultProjects } from '../src/lib/projects/defaults';
import { imageSrc, projects, toWorks } from '../src/lib/projects/schema';

test('the projects in the data files come back unchanged, in both languages', () => {
  for (const [list, locale] of [[worksEn, 'en'], [worksAr, 'ar']] as const) {
    const live = toWorks(defaultProjects, locale);
    assert.deepEqual(live.map((w) => w.slug), list.map((w) => w.slug));
    live.forEach((w, i) => {
      const src = list[i];
      for (const k of ['name', 'category', 'summary', 'role', 'challenge', 'solution', 'url', 'year', 'video'] as const) assert.equal(w[k], src[k], `${locale} ${w.slug} ${k}`);
      assert.deepEqual(w.gallery, src.gallery);
      assert.deepEqual(w.results, src.results);
      assert.deepEqual(w.highlights, src.highlights);
    });
  }
});

test('pictures: site images and Blob uploads only', () => {
  assert.ok(imageSrc.safeParse('/images/work/x/1-desktop.webp').success);
  assert.ok(imageSrc.safeParse('https://abc123.public.blob.vercel-storage.com/work/x/shot-AbC.webp').success);
  for (const bad of ['https://evil.com/a.webp', '/images/../../etc/passwd', 'javascript:alert(1)', '/images/a.svg']) assert.ok(!imageSrc.safeParse(bad).success, bad);
});

test('a project needs a card picture; addresses are unique; one stays visible; hidden ones leave the site', () => {
  const items = structuredClone(defaultProjects.items);
  const noPicture = { ...items[0], video: undefined, gallery: [] };
  assert.ok(!projects.safeParse({ items: [noPicture, ...items.slice(1)] }).success);
  assert.ok(!projects.safeParse({ items: [...items, items[0]] }).success);
  assert.ok(!projects.safeParse({ items: items.map((p) => ({ ...p, hidden: true })) }).success);
  const hidden = projects.parse({ items: items.map((p, i) => (i === 0 ? { ...p, hidden: true } : p)) });
  assert.equal(toWorks(hidden, 'en').length, items.length - 1);
  assert.ok(!projects.safeParse({ items: [{ ...items[0], url: 'javascript:alert(1)' }] }).success);
});
