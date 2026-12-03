import type { Post } from '@/content/blog/posts';
import type { Dict } from './dict-build';
import type { Locale } from './locale';

/**
 * The tiny terminal inside the quick search (Ctrl K → "help").
 * Loaded only when someone types a command, so the palette stays light.
 * Command names stay English on both sites; the answers follow the page language.
 */

export type TerminalEffect =
  | { kind: 'go'; url: string }
  | { kind: 'lang' }
  | { kind: 'theme' }
  | { kind: 'clear' };

export type TerminalResult = { lines: string[]; effect?: TerminalEffect };

type Ctx = Dict & { locale: Locale; href: (path: string) => string; pathname: string; posts: Post[] };

/** Every place `open` and `cat` know, by the short name you type. */
function places(ctx: Ctx) {
  const pages: Record<string, string> = {
    home: '/',
    now: '/now',
    uses: '/uses',
    content: '/content',
    contact: '/contact',
    ...(ctx.posts.length ? { blog: '/blog' } : {}),
  };
  const projects = Object.fromEntries(ctx.works.map((w) => [w.slug, `/work/${w.slug}`]));
  const posts = Object.fromEntries(ctx.posts.map((p) => [p.slug, `/blog/${p.slug}`]));
  return { pages, projects, posts };
}

const clean = (s: string) => s.trim().replace(/^\.?\//, '').replace(/\/$/, '').replace(/\.(txt|md)$/, '').toLowerCase();

export function runCommand(input: string, ctx: Ctx): TerminalResult {
  const t = ctx.ui.terminal;
  const [rawCmd = '', ...args] = input.trim().replace(/^[>$]\s*/, '').split(/\s+/);
  const cmd = rawCmd.toLowerCase();
  const arg = clean(args.join(' '));
  const { pages, projects, posts } = places(ctx);
  const all = { ...pages, ...projects, ...posts };

  switch (cmd) {
    case '':
      return { lines: [t.hint] };
    case 'help':
      return { lines: t.help.map(([c, d]) => `${c.padEnd(22)} ${d}`) };
    case 'ls': {
      if (arg === 'projects' || arg === 'work') return { lines: Object.keys(projects) };
      if (arg === 'posts' || arg === 'blog') return { lines: Object.keys(posts).length ? Object.keys(posts) : [t.empty] };
      if (arg === 'pages') return { lines: Object.keys(pages) };
      if (arg) return { lines: [t.noFile('ls', arg)] };
      return { lines: ['pages/  projects/  posts/', 'about.txt  now.txt  contact.txt'] };
    }
    case 'cat': {
      if (!arg) return { lines: [t.usage('cat about')] };
      if (arg === 'about') return { lines: [ctx.site.description] };
      if (arg === 'now') return { lines: ctx.nowPage.entries.map((e) => `${e.label}: ${e.title}`) };
      if (arg === 'contact')
        return { lines: [`email     ${ctx.site.email}`, `whatsapp  ${ctx.site.whatsapp}`, `form      ${ctx.href('/contact')}`] };
      const work = ctx.works.find((w) => w.slug === arg || w.slug.startsWith(arg));
      if (work) return { lines: [`${work.name} (${work.year})`, work.summary, t.more(`open ${work.slug}`)] };
      return { lines: [t.noFile('cat', arg)] };
    }
    case 'open':
    case 'cd': {
      if (!arg || arg === '~') return { lines: [t.opening('home')], effect: { kind: 'go', url: ctx.href('/') } };
      if (arg === '..') return { lines: [t.opening('..')], effect: { kind: 'go', url: ctx.href('/') } };
      const key = all[arg] ? arg : Object.keys(all).find((k) => k.startsWith(arg));
      if (!key) return { lines: [t.noFile(cmd, arg)] };
      return { lines: [t.opening(key)], effect: { kind: 'go', url: ctx.href(all[key]) } };
    }
    case 'whoami':
      return { lines: [t.whoami] };
    case 'pwd':
      return { lines: [ctx.pathname] };
    case 'date':
      return {
        lines: [
          `${ctx.site.city}: ${new Intl.DateTimeFormat(ctx.ui.dateLocale, {
            dateStyle: 'full',
            timeStyle: 'short',
            timeZone: ctx.site.timeZone,
          }).format(new Date())}`,
        ],
      };
    case 'theme':
      return { lines: [t.theme], effect: { kind: 'theme' } };
    case 'lang':
      return { lines: [t.lang], effect: { kind: 'lang' } };
    case 'echo':
      return { lines: [args.join(' ')] };
    case 'clear':
    case 'exit': // both empty the screen, which also takes the palette back to search
      return { lines: [], effect: { kind: 'clear' } };
    case 'sudo':
      return { lines: [t.sudo] };
    default:
      return { lines: [t.notFound(rawCmd)] };
  }
}
