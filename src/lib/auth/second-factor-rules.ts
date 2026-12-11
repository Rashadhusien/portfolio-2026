/*
 * The rule behind the passkey step, kept apart from the database so it can be tested.
 * A passkey sign-in counts only on top of a live session of the same user (the GitHub one).
 */

export const PASSKEY_SIGN_IN = '/passkey/verify-authentication';

/** The part of Better Auth's request context this rule reads. */
export type SignInContext = {
  path?: string;
  getSignedCookie: (name: string, secret: string) => Promise<string | null | false>;
  context: {
    secret: string;
    authCookies: { sessionToken: { name: string } };
    internalAdapter: {
      findSession: (token: string) => Promise<{ session: { expiresAt: Date }; user: { id: string } } | null>;
      deleteSession: (token: string) => Promise<unknown>;
    };
  };
};

/** session.create.before: runs for every new session. Returns the data to store, or false. */
export async function markSecondFactor<S extends { userId: string }>(s: S, ctx: SignInContext | null): Promise<false | { data: S & { secondFactor: boolean } } | undefined> {
  if (ctx?.path !== PASSKEY_SIGN_IN) return undefined;
  const token = await ctx.getSignedCookie(ctx.context.authCookies.sessionToken.name, ctx.context.secret);
  if (!token) return false;
  const first = await ctx.context.internalAdapter.findSession(token);
  if (!first || first.user.id !== s.userId || first.session.expiresAt.getTime() < Date.now()) return false;
  // The GitHub session is replaced by the stronger one.
  await ctx.context.internalAdapter.deleteSession(token);
  return { data: { ...s, secondFactor: true } };
}

