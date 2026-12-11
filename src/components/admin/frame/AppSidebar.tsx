'use client';

import { ChevronsUpDown, ExternalLink, LogOut, Moon, Sun } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useRef } from 'react';
import { signOut } from '@/lib/actions/admin-auth';
import { toggleTheme, useSiteTheme } from '@/lib/theme';
import { NAV_GROUPS, isCurrent } from '../nav';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '../ui/dropdown-menu';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from '../ui/sidebar';

export type FrameAdmin = { name: string; image: string | null };

const initials = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');

/** You, the site and light/dark, at the bottom of the sidebar. */
function AccountMenu({ admin }: { admin: FrameAdmin }) {
  const { isMobile } = useSidebar();
  const theme = useSiteTheme();
  const signOutForm = useRef<HTMLFormElement>(null);
  const item = 'min-h-11 gap-3';
  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <form ref={signOutForm} action={signOut} hidden />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton size="lg" tooltip={admin.name} className="data-[state=open]:bg-sidebar-accent group-data-[collapsible=icon]:justify-center">
              <Avatar className="size-8 rounded-lg">
                {admin.image && <AvatarImage src={admin.image} alt="" />}
                <AvatarFallback className="rounded-lg">{initials(admin.name)}</AvatarFallback>
              </Avatar>
              <span className="grid flex-1 text-start leading-tight group-data-[collapsible=icon]:hidden">
                <span className="truncate font-semibold">{admin.name}</span>
                <span className="text-ink-muted truncate text-xs">Admin</span>
              </span>
              <ChevronsUpDown className="ms-auto group-data-[collapsible=icon]:hidden" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent side={isMobile ? 'top' : 'right'} align="end" className="min-w-56 rounded-lg">
            <DropdownMenuLabel className="truncate">{admin.name}</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild className={item}>
              <a href="/" target="_blank" rel="noopener">
                <ExternalLink /> Open the site
              </a>
            </DropdownMenuItem>
            <DropdownMenuItem className={item} onSelect={(e) => (e.preventDefault(), toggleTheme())}>
              {theme === 'dark' ? <Sun /> : <Moon />} {theme === 'dark' ? 'Light mode' : 'Dark mode'}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className={item} onSelect={() => signOutForm.current?.requestSubmit()}>
              <LogOut /> Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}

/**
 * The dashboard's sidebar, in groups. Desktop: folds to icons (Ctrl+B, or the edge); the choice is kept in a cookie.
 * Phones: the same list opens as a sheet from "More" in the bottom bar.
 */
export function AppSidebar({ admin, unread }: { admin: FrameAdmin; unread: number }) {
  const path = usePathname();
  const { isMobile, setOpenMobile } = useSidebar();
  const close = () => isMobile && setOpenMobile(false);
  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild tooltip="Overview" className="group-data-[collapsible=icon]:justify-center">
              <Link href="/admin" onClick={close}>
                <span aria-hidden className="bg-red text-on-red font-display flex size-8 shrink-0 items-center justify-center rounded-lg text-base font-semibold">
                  R
                </span>
                <span className="grid leading-tight group-data-[collapsible=icon]:hidden">
                  <span className="font-display truncate font-semibold">
                    Rashad <span className="text-red">·</span> Admin
                  </span>
                  <span className="text-ink-muted truncate text-xs">The site, from one place</span>
                </span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        {NAV_GROUPS.map((g) => (
          <SidebarGroup key={g.label}>
            <SidebarGroupLabel>{g.label}</SidebarGroupLabel>
            <SidebarMenu>
              {g.items.map((n) => (
                <SidebarMenuItem key={n.href}>
                  <SidebarMenuButton asChild isActive={isCurrent(path, n.href)} tooltip={n.label}>
                    <Link href={n.href} onClick={close} aria-current={isCurrent(path, n.href) ? 'page' : undefined}>
                      <n.icon />
                      <span>{n.label}</span>
                    </Link>
                  </SidebarMenuButton>
                  {n.href === '/admin/inbox' && unread > 0 && (
                    <SidebarMenuBadge className="bg-red text-on-red rounded-full">
                      {unread > 99 ? '99+' : unread}
                      <span className="sr-only"> new</span>
                    </SidebarMenuBadge>
                  )}
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
        ))}
      </SidebarContent>
      <SidebarFooter>
        <AccountMenu admin={admin} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
