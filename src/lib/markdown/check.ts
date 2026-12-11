import { safeImage, safeLink } from './safe';

/*
 * Checks on Markdown before it is saved, for the editor: how long it is, and links or pictures
 * the site would drop (a link shows as plain text, a picture not at all). Plain functions: they run
 * in the browser while typing, and in tests.
 */

export type MarkdownCheck = { words: number; minutes: number; badLinks: string[]; badImages: string[] };

/** Text without code blocks, so `const x = 1` isn't counted or checked for links. */
const withoutCode = (md: string) => md.replace(/^(```|~~~)[^\n]*\n[\s\S]*?^\1[ \t]*$/gm, '').replace(/`[^`\n]*`/g, '');

export function checkMarkdown(md: string): MarkdownCheck {
  const text = withoutCode(md);
  const words = (text.replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1').match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu) ?? []).length;
  const badLinks: string[] = [];
  const badImages: string[] = [];
  for (const m of text.matchAll(/(!?)\[[^\]]*\]\(\s*<?([^)\s>]*)>?(?:\s+"[^"]*")?\s*\)/g)) {
    const [, bang, url] = m;
    if (bang) {
      if (!safeImage(url)) badImages.push(url || '(empty)');
    } else if (!safeLink(url) || url === 'https://') badLinks.push(url || '(empty)');
  }
  // About 200 words a minute; never "0 min" for a short text.
  return { words, minutes: words ? Math.max(1, Math.round(words / 200)) : 0, badLinks: [...new Set(badLinks)], badImages: [...new Set(badImages)] };
}

/** The headings of a text (## …), in order, to start a translation with the same parts. */
export function headingsOf(md: string): string[] {
  return withoutCode(md)
    .split('\n')
    .filter((l) => /^#{1,6}\s+\S/.test(l))
    .map((l) => l.trimEnd());
}
