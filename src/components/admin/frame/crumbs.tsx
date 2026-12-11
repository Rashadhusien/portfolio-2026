'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Fragment, createContext, use, useEffect, useState, type ReactNode } from 'react';
import { crumbsFor, type Crumb } from '../nav';
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from '../ui/breadcrumb';

const CrumbsContext = createContext<{ extra: Crumb[] | null; setExtra: (c: Crumb[] | null) => void }>({ extra: null, setExtra: () => {} });

export function CrumbsProvider({ children }: { children: ReactNode }) {
  const [extra, setExtra] = useState<Crumb[] | null>(null);
  return <CrumbsContext value={{ extra, setExtra }}>{children}</CrumbsContext>;
}

/**
 * A page names itself in the header's breadcrumbs (what comes after the section), e.g.
 * `<PageCrumbs items={[{ label: 'Perl', href: '/admin/content/x' }, { label: 'EP03' }]} />`.
 */
export function PageCrumbs({ items }: { items: Crumb[] }) {
  const { setExtra } = use(CrumbsContext);
  const key = JSON.stringify(items);
  useEffect(() => {
    setExtra(JSON.parse(key) as Crumb[]);
    return () => setExtra(null);
  }, [key, setExtra]);
  return null;
}

/** The header's breadcrumbs. Phones show the section and the page; the middle shows from md up. */
export function HeaderCrumbs() {
  const path = usePathname();
  const { extra } = use(CrumbsContext);
  const crumbs = crumbsFor(path, extra);
  const last = crumbs.length - 1;
  return (
    <Breadcrumb className="min-w-0">
      <BreadcrumbList className="flex-nowrap">
        {crumbs.map((c, i) => {
          const middle = i > 0 && i < last;
          return (
            <Fragment key={`${i}-${c.label}`}>
              {i > 0 && <BreadcrumbSeparator className={middle ? 'hidden md:block' : undefined} />}
              <BreadcrumbItem className={`min-w-0 ${middle ? 'hidden md:inline-flex' : ''}`}>
                {i === last || !c.href ? (
                  <BreadcrumbPage className="truncate font-semibold">{c.label}</BreadcrumbPage>
                ) : (
                  <BreadcrumbLink asChild>
                    <Link href={c.href} className="inline-flex min-h-11 items-center truncate">
                      {c.label}
                    </Link>
                  </BreadcrumbLink>
                )}
              </BreadcrumbItem>
            </Fragment>
          );
        })}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
