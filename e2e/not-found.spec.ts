import { expect, test } from '@playwright/test';

test('unknown routes show the not found page', async ({ page }) => {
  const response = await page.goto('/e2e-route-that-does-not-exist');

  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
});
