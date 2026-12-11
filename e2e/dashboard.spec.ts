import { expect, test } from '@playwright/test';
import { signIn, toastSays } from './helpers';

/*
 * The paths that matter in the dashboard. They change data, so run them only against the preview
 * database (never production). Each test cleans up after itself through the trash.
 */
test.describe.configure({ mode: 'serial' });
test.beforeEach(({}, info) => test.skip(info.project.name !== 'phone', 'Once is enough: on the phone.'));

const stamp = `e2e-${Date.now()}`;

test('signed in, the dashboard opens', async ({ page, baseURL }) => {
  await signIn(page, baseURL);
  await page.goto('/admin');
  await expect(page).toHaveURL(/\/admin$/);
  await expect(page.getByRole('link', { name: 'Skip to the page' })).toBeAttached();
});

test('write a post, publish it, delete it and put it back from the trash', async ({ page, baseURL }) => {
  await signIn(page, baseURL);
  await page.goto('/admin/blog/new');
  await page.getByLabel(/address/i).first().fill(stamp);
  await page.getByLabel(/title/i).first().fill(`Test ${stamp}`);
  await page.getByRole('radio', { name: /now/i }).click();
  await page.getByRole('button', { name: /^save/i }).first().click();
  await toastSays(page, /saved/i);

  await page.getByRole('button', { name: /delete/i }).first().click();
  await page.getByRole('alertdialog').getByRole('button', { name: /delete/i }).click();
  await toastSays(page, 'Moved to the trash');
  await page.locator('[data-sonner-toast]').getByRole('button', { name: 'Undo' }).click();
  await toastSays(page, /put back/i);
  await expect(page).toHaveURL(/\/admin\/blog\/.+/);

  // Clean up: delete it, then for good.
  await page.getByRole('button', { name: /delete/i }).first().click();
  await page.getByRole('alertdialog').getByRole('button', { name: /delete/i }).click();
  await page.goto('/admin/trash');
  const row = page.getByRole('listitem').filter({ hasText: `Test ${stamp}` });
  await row.getByRole('button', { name: /delete .* for good/i }).click();
  await toastSays(page, 'Deleted for good.');
});

test('save an episode', async ({ page, baseURL }) => {
  await signIn(page, baseURL);
  await page.goto('/admin/content');
  await page.getByRole('link').filter({ hasText: /episodes?/i }).first().click();
  await page.locator('a[href*="/admin/content/"][href*="-"]').filter({ hasNotText: /all topics/i }).last().click();
  const title = page.getByLabel(/title/i).first();
  const before = await title.inputValue();
  await title.fill(`${before} `);
  await page.keyboard.press('Control+s');
  await toastSays(page, /saved/i);
  await title.fill(before);
  await page.keyboard.press('Control+s');
  await toastSays(page, /saved/i);
});
