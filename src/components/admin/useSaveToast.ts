'use client';

import { useEffect } from 'react';
import { toast } from 'sonner';

/** Shows a toast when a save action answers. The form keeps the detailed issues list itself. */
export function useSaveToast(state: { status: string; message?: string }) {
  useEffect(() => {
    if (state.status === 'saved') toast.success('Saved. The site is updated.');
    else if (state.status === 'error' && state.message) toast.error(state.message);
  }, [state]);
}
