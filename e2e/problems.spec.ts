import { expect, test } from '@playwright/test';

async function signUp(
  page: import('@playwright/test').Page,
  testInfo: import('@playwright/test').TestInfo
) {
  const suffix = `${Date.now()}${testInfo.workerIndex}${testInfo.retry}`;
  await page.goto('/signup');
  await page.getByLabel('Username').fill(`e2e${suffix}`);
  await page.getByLabel('Email').fill(`e2e-${suffix}@example.test`);
  await page.getByLabel('Password').fill('E2e!Password1234');
  await page.getByRole('button', { name: 'Sign up' }).click();
  await expect(page.getByRole('button', { name: 'Open user menu' })).toBeVisible();
}

test('lists, filters, and opens a seeded problem', async ({ page }) => {
  test.fixme(true, 'Blocked by API seed / SPA-017');
  await page.goto('/problems');

  await expect(page.getByRole('table', { name: 'Problems' })).toBeVisible();
  await page.getByLabel('Search problems').fill('Sum Two Integers');
  await expect(page.getByRole('link', { name: 'Sum Two Integers' })).toBeVisible();

  await page.getByLabel('Difficulty').selectOption('Medium');
  await expect(page).toHaveURL(/difficulty=Medium/);
  await expect(page.getByText('No problems found.')).toBeVisible();

  await page.getByLabel('Difficulty').selectOption('Easy');
  await expect(page).toHaveURL(/difficulty=Easy/);
  await expect(page.getByRole('link', { name: 'Sum Two Integers' })).toBeVisible();
  await expect(page.getByRole('cell', { name: 'Easy' })).toBeVisible();

  const detailResponse = await page.request.get(
    'http://127.0.0.1:4321/api/problems/00000000-0000-4000-8000-000000000501'
  );
  expect(detailResponse.status(), await detailResponse.text()).toBe(200);
  await expect(detailResponse.json()).resolves.toMatchObject({
    id: '00000000-0000-4000-8000-000000000501',
    title: 'Sum Two Integers',
  });

  await page.getByRole('link', { name: 'Sum Two Integers' }).click();
  await expect(page).toHaveURL(/\/problems\/[0-9a-f-]+$/i);
  await expect(page.getByRole('heading', { name: 'Sum Two Integers', level: 1 })).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Code editor' })).toBeVisible();
});

test('redirects protected pages to login and remembers the destination', async ({ page }) => {
  await page.goto('/submissions?tab=recent');

  await expect(page).toHaveURL(/\/\?authRequired=true&redirect=%2Fsubmissions%3Ftab%3Drecent/);
  await expect(page.getByLabel('Email')).toBeVisible();
});

test('runs and submits edited code for a seeded problem', async ({ page }, testInfo) => {
  test.fixme(true, 'Blocked by api-leetcode#164');
  await signUp(page, testInfo);
  await page.goto('/problems');
  await page.getByRole('link', { name: 'Sum Two Integers' }).click();

  await page.getByTestId('language-select').click();
  await page.getByRole('option', { name: 'Python' }).click();

  const editor = page.getByRole('textbox', { name: 'Code editor' });
  await editor.fill(
    'import sys\nnumbers = list(map(int, sys.stdin.read().split()))\nprint(sum(numbers))'
  );
  await page.getByTestId('run-code-button').click();
  await expect(page.getByRole('status', { name: 'Execution result' })).toContainText('Accepted');

  await page.getByTestId('submit-code-button').click();
  await expect(page.getByRole('status', { name: 'Execution result' })).toContainText('Accepted');
});
