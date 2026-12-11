'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import { authClient, passkeyError } from './auth-client';
import { Button } from './ui/button';
import { Input } from './ui/input';

/** Adds a passkey to the account. The first one turns on the second step for every sign-in. */
export function AddPasskey({ first }: { first: boolean }) {
  const router = useRouter();
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  return (
    <form
      className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        const res = await authClient.passkey.addPasskey({ name: name.trim().slice(0, 60) || undefined }).catch((err: Error) => ({ error: { message: err.message } }));
        setBusy(false);
        if (res?.error) {
          toast.error(passkeyError(res.error));
          return;
        }
        setName('');
        toast.success(first ? 'Passkey added. Next sign-in asks for it after GitHub.' : 'Passkey added.');
        router.refresh();
      }}
    >
      <label className="grid flex-1 gap-1 text-sm font-semibold">
        Name (optional)
        <Input value={name} maxLength={60} onChange={(e) => setName(e.target.value)} placeholder="Phone, laptop…" autoComplete="off" />
      </label>
      <Button size="lg" disabled={busy}>
        {busy ? 'Waiting…' : 'Add a passkey'}
      </Button>
    </form>
  );
}
