import { expect, test } from '@playwright/test';

test('a user can sign up, sign out, and sign in', async ({ page }, testInfo) => {
  const username = `e2e${Date.now()}${testInfo.workerIndex}`;
  const email = `e2e-${Date.now()}-${testInfo.workerIndex}-${testInfo.retry}@example.test`;
  const password = 'E2e!Password1234';

  await page.goto('/signup');
  await page.getByLabel('Username').fill(username);
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: 'Sign up' }).click();

  await expect(page.getByRole('button', { name: 'Open user menu' })).toBeVisible();
  await page.getByRole('button', { name: 'Open user menu' }).click();
  await page.getByRole('menuitem', { name: 'Sign out' }).click();
  await expect(page.getByTestId('user-menu-sign-in')).toBeVisible();

  await page.goto('/login');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: 'Sign in' }).click();

  await expect(page.getByRole('button', { name: 'Open user menu' })).toBeVisible();
});
