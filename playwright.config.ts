import { defineConfig, devices } from '@playwright/test';

/*
 * End-to-end tests (npm run e2e). They run against E2E_BASE_URL, or start `next start` on a built
 * app. The dashboard paths need a signed-in session: set E2E_SESSION_TOKEN to the value of the
 * `better-auth.session_token` cookie from a browser that signed in (GitHub, then the passkey) on a
 * preview deployment or a local server using the preview database. Without it they are skipped.
 */
const base = process.env.E2E_BASE_URL ?? 'http://localhost:3100';

export default defineConfig({
  testDir: 'e2e',
  timeout: 60_000,
  retries: process.env.CI ? 1 : 0,
  reporter: 'list',
  use: { baseURL: base, trace: 'retain-on-failure' },
  // Phone first, then desktop.
  projects: [
    { name: 'phone', use: { ...devices['Pixel 7'] } },
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
  ],
  webServer: process.env.E2E_BASE_URL ? undefined : { command: 'npx next start -p 3100', url: base, reuseExistingServer: true, timeout: 120_000 },
});
