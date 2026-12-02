import { test, expect } from '@playwright/test';
test('branded login is accessible and has no public registration', async ({ page }) => {
  await page.goto('/login');
  await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible();
  await expect(page.getByLabel('Email address')).toBeVisible();
  await expect(page.getByLabel('Password', { exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: /register|sign up/i })).toHaveCount(0);
  await page.screenshot({
    path: 'output/screenshots/login-desktop.png',
    fullPage: true,
    caret: 'initial',
  });
});
test('private routes redirect unauthenticated users', async ({ page }) => {
  for (const route of [
    '/dashboard',
    '/customers',
    '/vehicles',
    '/job-cards/new',
    '/history',
    '/reminders',
    '/profile',
  ]) {
    await page.goto(route);
    await expect(page).toHaveURL(/\/login/);
  }
});
test('unauthenticated API and scheduler access are rejected', async ({ request }) => {
  for (const route of [
    '/api/search?q=test',
    '/api/job-options',
    '/api/job-cards/00000000-0000-4000-8000-000000000001/pdf',
  ])
    expect((await request.get(route)).status()).toBe(401);
  expect((await request.post('/api/cron/reminders')).status()).toBe(401);
});
test('login layout stays usable on mobile and reset is available', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/login');
  await expect(page.getByRole('button', { name: 'Sign in to your workspace' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  );
  await page.screenshot({
    path: 'output/screenshots/login-mobile.png',
    fullPage: true,
    caret: 'initial',
  });
  await page.getByRole('link', { name: 'Forgot your password?' }).click();
  await expect(page.getByRole('heading', { name: 'Reset your password' })).toBeVisible();
});
