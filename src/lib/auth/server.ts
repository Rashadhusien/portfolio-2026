import 'server-only';
import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { nextCookies } from 'better-auth/next-js';
import { and, eq, inArray } from 'drizzle-orm';
import { getDb } from '@/db';
import { account, authSchema } from '@/db/schema';
import { adminGithubIds, isAdminAccount } from './admins';
import { afterPasskeyAdded, guardPasskeyRoutes, markSecondFactor, passkeyAuth } from './second-factor';

/** True when the user has a GitHub account on the admin list. */
export async function userIsAdmin(userId: string): Promise<boolean> {
  const [row] = await getDb()
    .select({ id: account.id })
    .from(account)
    .where(and(eq(account.userId, userId), eq(account.providerId, 'github'), inArray(account.accountId, adminGithubIds())))
    .limit(1);
  return Boolean(row);
}

function create() {
  return betterAuth({
    appName: 'Rashad Hussein · Admin',
    // BETTER_AUTH_SECRET and BETTER_AUTH_URL come from env.
    database: drizzleAdapter(getDb(), { provider: 'pg', schema: authSchema }),
    // GitHub only: no passwords to steal or reset.
    emailAndPassword: { enabled: false },
    socialProviders: {
      github: {
        clientId: process.env.GITHUB_CLIENT_ID ?? '',
        clientSecret: process.env.GITHUB_CLIENT_SECRET ?? '',
      },
    },
    // Never join a GitHub sign-in to another user by matching email.
    account: { accountLinking: { enabled: false } },
    session: {
      additionalFields: { secondFactor: { type: 'boolean', required: false, defaultValue: false, input: false } },
      expiresIn: 60 * 60 * 24 * 7, // a week
      updateAge: 60 * 60 * 24, // refreshed at most once a day
    },
    advanced: { useSecureCookies: process.env.NODE_ENV === 'production' },
    rateLimit: { enabled: true, window: 60, max: 20 },
    // Errors (an account that is not on the list, a cancelled sign-in) land on the sign-in page.
    onAPIError: { errorURL: '/admin/login' },
    databaseHooks: {
      // Anyone not on the list is turned away before an account or a session is written.
      account: {
        create: {
          before: async (acc) => (isAdminAccount(acc.providerId, acc.accountId) ? undefined : false),
        },
      },
      session: {
        create: {
          before: async (s, ctx) => ((await userIsAdmin(s.userId)) ? markSecondFactor(s, ctx) : false),
        },
      },
    },
    hooks: { before: guardPasskeyRoutes, after: afterPasskeyAdded },
    plugins: [passkeyAuth(), nextCookies()],
  });
}

let instance: ReturnType<typeof create> | null = null;

/** Built on first use, so a build without the auth env vars still works. */
export function getAuth() {
  instance ??= create();
  return instance;
}
