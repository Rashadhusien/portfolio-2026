'use client';

import type { ReactNode } from 'react';
import * as en from './data';
import { buildDict } from './dict-build';
import { DictProvider } from './i18n-client';
import type { LiveStrings } from './settings/apply';

const dict = buildDict(en);

/** English strings for client components (only the English layout imports this). */
export function EnglishProvider({ children, live }: { children: ReactNode; live?: LiveStrings }) {
  return (
    <DictProvider dict={dict} locale="en" live={live}>
      {children}
    </DictProvider>
  );
}
