'use client';

import { CircleCheckIcon, InfoIcon, Loader2Icon, OctagonXIcon, TriangleAlertIcon } from 'lucide-react';
import { Toaster as Sonner, type ToasterProps } from 'sonner';

/** Toasts in the site's colours (they change with the theme by themselves). */
const Toaster = ({ ...props }: ToasterProps) => (
  <Sonner
    className="toaster group"
    position="top-center"
    icons={{
      success: <CircleCheckIcon className="size-4 text-teal-ink" />,
      info: <InfoIcon className="size-4" />,
      warning: <TriangleAlertIcon className="size-4" />,
      error: <OctagonXIcon className="size-4 text-red-ink" />,
      loading: <Loader2Icon className="size-4 animate-spin" />,
    }}
    style={
      {
        '--normal-bg': 'var(--color-paper-raised)',
        '--normal-text': 'var(--color-ink)',
        '--normal-border': 'var(--color-line)',
        '--border-radius': '0.75rem',
      } as React.CSSProperties
    }
    {...props}
  />
);

export { Toaster };
