/* What Markdown written in the dashboard may link to and show. Used by the renderer and by the editor's checks. */

/** Links: site paths, #anchors, https/http and mailto. Anything else is plain text. */
export function safeLink(href: string | undefined): string | null {
  if (!href) return null;
  const h = href.trim();
  if (/^\/(?!\/)/.test(h) || h.startsWith('#')) return h;
  if (/^(https?:\/\/|mailto:)/i.test(h)) return h;
  return null;
}

/** Pictures: the site's own /images, or uploads in Vercel Blob. */
export function safeImage(src: unknown): string | null {
  if (typeof src !== 'string') return null;
  if (/^\/images\/[\w./-]+$/.test(src) && !src.includes('..')) return src;
  if (/^https:\/\/[a-z0-9]+\.public\.blob\.vercel-storage\.com\/[\w./%-]+$/i.test(src)) return src;
  return null;
}
