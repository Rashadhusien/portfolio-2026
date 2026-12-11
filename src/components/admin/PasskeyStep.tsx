'use client';

import { KeyRound } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { authClient, passkeyError } from './auth-client';

/** The second step after GitHub: the passkey on this device (or a phone nearby). */
export function PasskeyStep() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  return (
    <div className="mt-6">
      {error && (
        <p role="alert" className="mb-4 rounded-lg bg-red-soft px-3 py-2 text-sm text-red-ink">
          {error}
        </p>
      )}
      <button
        type="button"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          setError(null);
          const res = await authClient.signIn.passkey().catch((e: Error) => ({ error: { message: e.message } }));
          if (res?.error) {
            setError(passkeyError(res.error));
            setBusy(false);
            return;
          }
          router.replace('/admin');
          router.refresh();
        }}
        className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-ink px-4 font-semibold text-paper disabled:opacity-60 mouse:hover:bg-red mouse:hover:text-on-red"
      >
        <KeyRound aria-hidden className="size-5" />
        {busy ? 'Waiting for the passkey…' : 'Use your passkey'}
      </button>
    </div>
  );
}
