/**
 * Who may sign in to /admin: GitHub accounts by their numeric id (it never changes, a username can).
 * ADMIN_GITHUB_IDS in env overrides it, comma-separated. The default is Rashad's account.
 */
const DEFAULT_ADMIN_GITHUB_IDS = ['116719716'];

export function adminGithubIds(env: string | undefined = process.env.ADMIN_GITHUB_IDS): string[] {
  const ids = (env ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter((s) => /^\d+$/.test(s));
  return ids.length ? ids : DEFAULT_ADMIN_GITHUB_IDS;
}

/** True only for a GitHub account on the list. */
export function isAdminAccount(providerId: string, accountId: string, ids = adminGithubIds()): boolean {
  return providerId === 'github' && ids.includes(accountId);
}
