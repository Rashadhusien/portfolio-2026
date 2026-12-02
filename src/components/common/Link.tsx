'use client';

import NextLink from 'next/link';
import { gotoSection } from '@/lib/functions';

type LinkProps = {
  tag?: 'div' | 'li';
  label: string;
  url: string;
  icon?: boolean;
  className?: string;
};

export function Link({ tag = 'div', label, url, icon = false, className }: LinkProps) {
  const handleClick = (e: React.MouseEvent) => {
    if (url.startsWith('#')) {
      e.preventDefault();
      gotoSection(url);
    }
  };

  const lineClass = (hover: boolean) =>
    ` block h-(--lh) leading-(--lh) transition-all duration-300 ease-in-out will-change-auto ${hover ? 'group-hover:translate-y-[-100%]' : '-translate-y-0'} ${icon ? 'flex' : ''}`;

  const isExternal = /^https?:\/\//.test(url);

  // Internal pages ("/blog", "/ar/contact") navigate in-app so page transitions play.
  const isPage = url.startsWith('/');
  const Anchor = isPage ? NextLink : 'a';

  const content = (
    <Anchor
      onClick={handleClick}
      href={url}
      className="group block py-(--tap-pad) pointer-coarse:min-w-11"
      {...(isExternal ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
    >
      {/* The roll is clipped here, so the padding around it stays tappable. */}
      <span className="block h-(--lh) overflow-y-hidden">
        <span className={lineClass(false)}>
          {icon && (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              aria-hidden="true"
              className="-scale-x-75 scale-y-75 fill-current"
            >
              <path d="M7.82834 17.2929L10.1213 19.586L8.70709 21.0001L4 16.2929L8.7071 11.5858L10.1213 13L7.82844 15.2929L18 15.2928L17.9999 3H19.9999L20 16.2928C20 16.8451 19.5523 17.2928 19 17.2928L7.82834 17.2929Z" />
            </svg>
          )}
          {label}
        </span>
        <span className={lineClass(true)} aria-hidden="true">
          {icon && (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              aria-hidden="true"
              className="-scale-x-75 scale-y-75 fill-current"
            >
              <path d="M7.82834 17.2929L10.1213 19.586L8.70709 21.0001L4 16.2929L8.7071 11.5858L10.1213 13L7.82844 15.2929L18 15.2928L17.9999 3H19.9999L20 16.2928C20 16.8451 19.5523 17.2928 19 17.2928L7.82834 17.2929Z" />
            </svg>
          )}
          {label}
        </span>
      </span>
    </Anchor>
  );

  const wrapperClass = `link-roll w-fit select-none ${className ?? ''}`;

  if (tag === 'li') {
    return <li className={wrapperClass}>{content}</li>;
  }

  return <div className={wrapperClass}>{content}</div>;
}
