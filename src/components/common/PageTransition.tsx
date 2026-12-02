import { ViewTransition, type ReactNode } from 'react';

/**
 * Wraps a page so in-app navigations animate: the old page lifts away, the new one
 * rises in (classes styled in globals.css). Named pairs inside (project screen, post
 * title) still morph on top of this. Lives in each page.tsx, since layouts persist.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter="page-enter" exit="page-exit" default="none">
      {children}
    </ViewTransition>
  );
}
