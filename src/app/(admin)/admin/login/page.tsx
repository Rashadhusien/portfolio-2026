import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { PasskeyStep } from '@/components/admin/PasskeyStep';
import { signInWithGithub, signOut } from '@/lib/actions/admin-auth';
import { getAuthState } from '@/lib/auth/dal';

export const metadata: Metadata = { title: 'Sign in' };

const ERRORS: Record<string, string> = {
  too_many: 'Too many tries. Wait a few minutes.',
  failed: 'Sign-in could not start. Try again.',
};

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const state = await getAuthState();
  if (state && 'admin' in state) redirect('/admin');
  const { error } = await searchParams;
  // Better Auth sends its own codes (e.g. a GitHub account that is not on the list).
  const message = error ? (ERRORS[error] ?? 'This account cannot open the dashboard.') : null;

  return (
    <main className="grid min-h-dvh place-items-center px-4 py-[max(1.5rem,env(safe-area-inset-top))]">
      <div className="w-full max-w-sm rounded-2xl border border-line bg-paper-raised p-6">
        <h1 className="font-display text-3xl font-semibold">Dashboard</h1>
        <p className="mt-2 text-sm text-ink-muted">Only the site owner can sign in.</p>
        {message && (
          <p role="alert" className="mt-4 rounded-lg bg-red-soft px-3 py-2 text-sm text-red-ink">
            {message}
          </p>
        )}
        {state && 'pending' in state ? (
          <>
            <p className="mt-4 text-sm">
              Signed in with GitHub as <b className="font-semibold">{state.pending.name}</b>. One more step: your passkey.
            </p>
            <PasskeyStep />
            <form action={signOut} className="mt-3">
              <button className="inline-flex min-h-11 w-full items-center justify-center text-sm font-semibold text-ink-muted underline underline-offset-4">Not you? Sign out</button>
            </form>
          </>
        ) : (
        <form action={signInWithGithub} className="mt-6">
          <button className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-ink px-4 font-semibold text-paper mouse:hover:bg-red mouse:hover:text-on-red">
            <svg aria-hidden viewBox="0 0 16 16" className="size-5 fill-current">
              <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
            </svg>
            Sign in with GitHub
          </button>
        </form>
        )}
      </div>
    </main>
  );
}
