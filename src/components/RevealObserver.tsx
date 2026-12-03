'use client';

import { useEffect } from 'react';

/**
 * One IntersectionObserver for every [data-reveal] element on the page (sections can be
 * Server Components: they only add the attribute). When an element scrolls into view it
 * gets .is-revealed once, and CSS (globals.css, "Scroll reveals") animates it.
 * Nothing is read from the layout while scrolling, unlike a ScrollTrigger per element.
 */
export function RevealObserver() {
  // Printing: lazy images below the fold would print empty, so load them all first.
  useEffect(() => {
    const loadAll = () =>
      document.querySelectorAll<HTMLImageElement>('img[loading="lazy"]').forEach((img) => (img.loading = 'eager'));
    window.addEventListener('beforeprint', loadAll);
    return () => window.removeEventListener('beforeprint', loadAll);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (!root.classList.contains('reveal-on')) return;

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          // In view, or already scrolled past (a reload halfway down the page).
          if (entry.isIntersecting || entry.boundingClientRect.bottom < 0) {
            entry.target.classList.add('is-revealed');
            io.unobserve(entry.target);
          }
        }
      },
      // Start a little before the bottom edge, like "top 85%".
      { rootMargin: '0px 0px -12% 0px' },
    );

    const watch = (scope: ParentNode) =>
      scope.querySelectorAll('[data-reveal]:not(.is-revealed)').forEach((el) => io.observe(el));
    watch(document);

    // Pages that arrive later (client-side navigation, streamed sections).
    const mo = new MutationObserver((records) => {
      for (const record of records) {
        record.addedNodes.forEach((node) => {
          if (!(node instanceof Element)) return;
          if (node.matches('[data-reveal]:not(.is-revealed)')) io.observe(node);
          watch(node);
        });
      }
    });
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, []);

  return null;
}
