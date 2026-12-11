import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { renderToStaticMarkup } from 'react-dom/server';
import { posts as filePostList } from '../src/content/blog/posts';
import { renderMarkdown } from '../src/lib/markdown/pipeline';
import { isLive, postInput, type PostInput } from '../src/lib/posts/schema';

const html = async (md: string) => renderToStaticMarkup(await renderMarkdown(md));

test('markdown: no HTML, no script links, pictures only from the site or Blob', async () => {
  const out = await html(
    [
      '<script>alert(1)</script>',
      '<img src=x onerror=alert(1)>',
      '[bad](javascript:alert(1)) [ok](https://example.com) [home](/work)',
      '![x](https://evil.example/x.png) ![me](/images/profile.webp) ![up](https://abc123.public.blob.vercel-storage.com/blog/a/b.png)',
    ].join('\n\n'),
  );
  assert.ok(!/<script|onerror|javascript:/i.test(out), out);
  assert.ok(!out.includes('evil.example'));
  assert.ok(out.includes('href="https://example.com"') && out.includes('rel="noopener noreferrer"'));
  assert.ok(out.includes('href="/work"'));
  assert.ok(out.includes('src="/images/profile.webp"') && out.includes('blob.vercel-storage.com/blog/a/b.png'));
  assert.ok(out.includes('<span>bad</span>'));
});

test('markdown: callouts, headings with ids, highlighted code', async () => {
  const out = await html('## Why it works\n\n> [!WARNING]\n> Careful here.\n\n> Just a quote.\n\n```ts\nconst x = 1;\n```');
  assert.match(out, /<h2[^>]*id="why-it-works"/);
  assert.match(out, /<aside role="note" data-callout="warning"[^>]*>[\s\S]*Careful here\./);
  assert.ok(!out.includes('[!WARNING]'));
  assert.match(out, /<blockquote[\s\S]*Just a quote/);
  assert.match(out, /data-language="ts"/);
});

const sample = (over: Partial<PostInput> = {}): PostInput => ({
  slug: 'hello',
  date: '2026-12-11',
  tags: ['Next.js'],
  status: 'published',
  publishAt: null,
  title: { en: 'Hello', ar: 'أهلا' },
  description: { en: 'Hi', ar: 'هاي' },
  body: { en: 'Text', ar: 'كلام' },
  ...over,
});

test('posts: a draft may be half written, a published post needs both languages; planned posts wait', () => {
  assert.ok(postInput.safeParse(sample({ status: 'draft', body: { en: '', ar: '' } })).success);
  const r = postInput.safeParse(sample({ body: { en: 'Text', ar: '' } }));
  assert.ok(!r.success && r.error.issues.some((i) => i.path.join('.') === 'body.ar'));
  assert.ok(!postInput.safeParse(sample({ slug: 'Bad Slug' })).success);
  const later = new Date(Date.now() + 3600_000).toISOString();
  assert.equal(isLive(sample({ publishAt: later })), false);
  assert.equal(isLive(sample({ publishAt: new Date(Date.now() - 1000).toISOString() })), true);
  assert.equal(isLive(sample({ status: 'draft' })), false);
});

test('the posts in the code pass the schema, as Markdown files', () => {
  for (const p of filePostList) {
    const body = { en: readFileSync(`src/content/blog/${p.slug}/en.md`, 'utf8'), ar: readFileSync(`src/content/blog/${p.slug}/ar.md`, 'utf8') };
    assert.ok(postInput.safeParse({ ...p, status: p.draft ? 'draft' : 'published', publishAt: null, body }).success, p.slug);
  }
});

