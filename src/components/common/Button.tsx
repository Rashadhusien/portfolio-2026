'use client';

import { gotoSection } from '@/lib/functions';

type ButtonProps = {
  label: string;
  /** "ink" (default) or "red" for the main call to action */
  variant?: 'ink' | 'red';
  url?: string;
  onClick?: () => void;
  className?: string;
};

export function Button({ label, url, onClick, className, variant = 'ink' }: ButtonProps) {
  const handleClick = () => {
    if (onClick) {
      onClick();
      return;
    }
    if (url?.startsWith('#')) {
      gotoSection(url);
    }
  };

  const sharedClass =
    'leading-base group pointer-events-auto relative inline-flex min-h-11 items-center justify-center h-full max-w-full transform-none overflow-clip rounded-full px-5 py-2 text-[1rem] font-semibold uppercase tracking-normal sm:text-sm ease-expo ' +
    (variant === 'red' ? 'bg-red text-on-red' : 'bg-ink text-paper');
  const fillClass = variant === 'red' ? 'bg-ink text-paper' : 'bg-red text-on-red';

  if (url && !url.startsWith('#')) {
    return (
      <a
        href={url}
        className={`${sharedClass} ${className ?? ''}`}
        {...(url.startsWith('/') && !url.endsWith('.pdf')
          ? {}
          : { target: '_blank', rel: 'noopener noreferrer' })}
      >
        <span aria-hidden="true" className={`ease-expo flex-center absolute bottom-0 left-0 z-10 my-auto size-full w-full will-change-auto translate-y-full text-nowrap rounded-t-[15rem] ${fillClass} transition-all duration-700 group-hover:translate-y-0 group-hover:rounded-none`}>
          {label}
        </span>
        <span className="after:ease-expo flex-center relative z-20 overflow-hidden transition-all after:absolute after:left-0 after:inline-block after:will-change-auto after:translate-y-0 after:text-current after:transition-all after:duration-700 after:content-[attr(after)] group-hover:after:-translate-y-[100%]">
          <span className="ease-expo text-nowrap transition-all duration-700 group-hover:-translate-y-full">
            {label}
          </span>
        </span>
      </a>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`${sharedClass} ${className ?? ''}`}
    >
      <span aria-hidden="true" className={`ease-expo flex-center absolute bottom-0 left-0 z-10 my-auto size-full w-full will-change-auto translate-y-full text-nowrap rounded-t-[15rem] ${fillClass} transition-all duration-700 group-hover:translate-y-0 group-hover:rounded-none`}>
        {label}
      </span>
      <span className="after:ease-expo flex-center relative z-20 overflow-hidden transition-all after:absolute after:left-0 after:inline-block after:will-change-auto after:translate-y-0 after:text-current after:transition-all after:duration-700 after:content-[attr(after)] group-hover:after:-translate-y-[100%]">
        <span className="ease-expo text-nowrap transition-all duration-700 group-hover:-translate-y-full">
          {label}
        </span>
      </span>
    </button>
  );
}
