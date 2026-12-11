import { expect, test, type Page } from '@playwright/test';

export const token = process.env.E2E_SESSION_TOKEN;

/** Skips the test unless a signed-in session was given; otherwise puts its cookie in the browser. */
export async function signIn(page: Page, baseURL: string | undefined) {
  test.skip(!token, 'Set E2E_SESSION_TOKEN to run the dashboard paths.');
  const url = new URL(baseURL ?? 'http://localhost:3100');
  const secure = url.protocol === 'https:';
  await page.context().addCookies([
    { name: `${secure ? '__Secure-' : ''}better-auth.session_token`, value: token!, domain: url.hostname, path: '/', httpOnly: true, secure, sameSite: 'Lax' },
  ]);
}

/** Waits for the toast that says how a change went. */
export async function toastSays(page: Page, text: string | RegExp) {
  await expect(page.locator('[data-sonner-toast]').filter({ hasText: text }).first()).toBeVisible();
}
