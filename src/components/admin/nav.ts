import {
  Briefcase,
  ChartColumn,
  FolderKanban,
  History,
  Inbox,
  LayoutDashboard,
  Map,
  MessagesSquare,
  NotebookPen,
  PenLine,
  Settings,
  Trash2,
  ShieldCheck,
  type LucideIcon,
} from 'lucide-react';

/** `bar`: one of the four pages in the phone's bottom bar (the rest open from "More"). `hint` helps the search find it. */
export type NavItem = { href: string; label: string; short?: string; icon: LucideIcon; hint: string; bar?: boolean };

export const NAV_GROUPS: { label: string; items: NavItem[] }[] = [
  {
    label: 'Home',
    items: [{ href: '/admin', label: 'Overview', short: 'Home', icon: LayoutDashboard, hint: 'dashboard home start', bar: true }],
  },
  {
    label: 'Content',
    items: [
      { href: '/admin/content', label: 'Roadmaps', short: 'Content', icon: Map, hint: 'content episodes topics videos lessons youtube', bar: true },
      { href: '/admin/blog', label: 'Blog', icon: PenLine, hint: 'posts articles writing markdown', bar: true },
      { href: '/admin/projects', label: 'Projects', icon: FolderKanban, hint: 'case studies work screenshots' },
    ],
  },
  {
    label: 'People',
    items: [
      { href: '/admin/inbox', label: 'Inbox', icon: Inbox, hint: 'messages contact form email', bar: true },
      { href: '/admin/guestbook', label: 'Guestbook', icon: NotebookPen, hint: 'names board visitors' },
      { href: '/admin/chat', label: 'Chat answers', icon: MessagesSquare, hint: 'faq questions chat button' },
    ],
  },
  {
    label: 'Site',
    items: [
      { href: '/admin/portfolio', label: 'Portfolio', icon: Briefcase, hint: 'experience learning services testimonials uses' },
      { href: '/admin/settings', label: 'Settings', icon: Settings, hint: 'available currently now page' },
    ],
  },
  {
    label: 'System',
    items: [
      { href: '/admin/stats', label: 'Numbers', icon: ChartColumn, hint: 'stats analytics charts' },
      { href: '/admin/activity', label: 'Activity', icon: History, hint: 'audit log changes history' },
      { href: '/admin/security', label: 'Security', icon: ShieldCheck, hint: 'passkey sign in sessions' },
      { href: '/admin/trash', label: 'Trash', icon: Trash2, hint: 'deleted restore undo bin' },
    ],
  },
];

export const NAV = NAV_GROUPS.flatMap((g) => g.items);

/** Whether `href` is the current section (Overview only on /admin itself). */
export function isCurrent(path: string, href: string) {
  return path === href || (href !== '/admin' && path.startsWith(`${href}/`));
}

export type Crumb = { label: string; href?: string };

/** What the page below a section is called when the page doesn't name itself. */
const CHILD: Record<string, string> = { blog: 'Post', content: 'Roadmap', inbox: 'Message', projects: 'Project' };

/** Breadcrumbs from the path: the section, then the page under it. `extra` (from the page) replaces the part under the section. */
export function crumbsFor(path: string, extra: Crumb[] | null): Crumb[] {
  const parts = path.split('/').filter(Boolean); // ['admin', 'content', ...]
  if (parts.length < 2) return [{ label: 'Overview' }];
  const section = NAV.find((n) => n.href === `/admin/${parts[1]}`);
  const head: Crumb = { label: section?.label ?? 'Not found', href: section ? section.href : undefined };
  if (extra) return [head, ...extra];
  const rest = parts.slice(2);
  if (rest.length === 0) return [{ label: head.label }];
  const label = rest[0] === 'new' ? 'New' : rest[0] === 'lesson' ? 'Lesson' : (CHILD[parts[1]] ?? 'Page');
  return [head, { label }];
}
