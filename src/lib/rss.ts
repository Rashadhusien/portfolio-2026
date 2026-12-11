import { visiblePosts } from '@/lib/posts/live';
import { getDict, localePath, type Locale } from '@/lib/dict';

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** RSS 2.0 feed of the visible posts for one language. */
export async function rssFeed(locale: Locale): Promise<Response> {
  const { site, ui } = getDict(locale);
  const blogUrl = `${site.url}${localePath(locale, '/blog')}`;
  const items = (await visiblePosts())
    .filter((p) => !p.draft)
    .map((p) => {
      const url = `${site.url}${localePath(locale, `/blog/${p.slug}`)}`;
      return `    <item>
      <title>${esc(p.title[locale])}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <description>${esc(p.description[locale])}</description>
      <pubDate>${new Date(`${p.date}T12:00:00Z`).toUTCString()}</pubDate>
${p.tags.map((t) => `      <category>${esc(t)}</category>`).join('\n')}
    </item>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${esc(`${ui.blog.title} — ${site.name}`)}</title>
    <link>${blogUrl}</link>
    <description>${esc(ui.blog.metaDescription)}</description>
    <language>${locale}</language>
    <atom:link href="${site.url}${localePath(locale, '/rss.xml')}" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
}
