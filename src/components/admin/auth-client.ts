'use client';

import { passkeyClient } from '@better-auth/passkey/client';
import { createAuthClient } from 'better-auth/client';

/** Only for passkeys (the browser has to run WebAuthn). GitHub sign-in stays a server action. */
export const authClient = createAuthClient({ plugins: [passkeyClient()] });

/** A short reason for a failed or cancelled passkey prompt. */
export function passkeyError(e: { message?: string; code?: string } | null | undefined): string {
  if (!e) return 'That didn’t work. Try again.';
  if (/cancel|abort|NotAllowed/i.test(`${e.code} ${e.message}`)) return 'The passkey prompt was closed. Try again.';
  return e.message || 'That didn’t work. Try again.';
}
