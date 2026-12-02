'use client';

import type { ReactNode } from 'react';
import * as ar from './data.ar';
import { buildDict } from './dict-build';
import { DictProvider } from './i18n-client';

const dict = buildDict(ar);

/** Arabic strings for client components (only the Arabic layout imports this). */
export function ArabicProvider({ children }: { children: ReactNode }) {
  return <DictProvider dict={dict} locale="ar">{children}</DictProvider>;
}
