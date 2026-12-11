import type { Root as Hast } from 'hast';
import { toJsxRuntime } from 'hast-util-to-jsx-runtime';
import type { Root as Mdast, RootContent } from 'mdast';
import type { ReactNode } from 'react';
import { Fragment, jsx, jsxs } from 'react/jsx-runtime';
import rehypePrettyCode from 'rehype-pretty-code';
import rehypeSlug from 'rehype-slug';
import remarkGfm from 'remark-gfm';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import { unified } from 'unified';
import { proseComponents } from '@/components/blog/prose';

/*
 * Markdown → React, for text written in the dashboard. Markdown, not MDX: MDX from a database
 * would be code run on the server. Raw HTML is dropped (remark-rehype's default), links and
 * pictures are checked in proseComponents, and the only extra block is the callout:
 *
 *   > [!NOTE]  (or TIP, WARNING)
 *   > The text.
 */

const ALERT = /^\[!(NOTE|TIP|WARNING)\]\s*/i;

/** Turns a blockquote that starts with [!NOTE] / [!TIP] / [!WARNING] into a callout. */
function remarkCallouts() {
  const walk = (nodes: RootContent[]) => {
    for (const node of nodes) {
      if (node.type === 'blockquote') {
        const first = node.children[0];
        const text = first?.type === 'paragraph' ? first.children[0] : undefined;
        const m = text?.type === 'text' ? ALERT.exec(text.value) : null;
        if (m && text?.type === 'text' && first?.type === 'paragraph') {
          text.value = text.value.slice(m[0].length);
          if (!text.value) first.children.shift();
          if (!first.children.length) node.children.shift();
          node.data = { hName: 'aside', hProperties: { dataCallout: m[1].toLowerCase() } };
        }
      }
      if ('children' in node && Array.isArray(node.children)) walk(node.children as RootContent[]);
    }
  };
  return (tree: Mdast) => walk(tree.children);
}

const processor = unified()
  .use(remarkParse)
  .use(remarkGfm)
  .use(remarkCallouts)
  .use(remarkRehype)
  .use(rehypeSlug)
  .use(rehypePrettyCode, { theme: { light: 'github-light', dark: 'github-dark-dimmed' }, keepBackground: false });

export const MAX_MARKDOWN = 100_000;

export async function renderMarkdown(markdown: string): Promise<ReactNode> {
  const tree = (await processor.run(processor.parse(markdown.slice(0, MAX_MARKDOWN)))) as Hast;
  return toJsxRuntime(tree, { Fragment, jsx, jsxs, components: proseComponents });
}
