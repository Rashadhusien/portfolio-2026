'use client';

import type { ReactNode } from 'react';
import * as ar from './data.ar';
import { buildDict } from './dict-build';
import { DictProvider } from './i18n-client';
import type { LiveStrings } from './settings/apply';

const dict = buildDict(ar);

/** Arabic strings for client components (only the Arabic layout imports this). */
export function ArabicProvider({ children, live }: { children: ReactNode; live?: LiveStrings }) {
  return (
    <DictProvider dict={dict} locale="ar" live={live}>
      {children}
    </DictProvider>
  );
}
