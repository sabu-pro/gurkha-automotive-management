import { test, expect as baseExpect } from '@playwright/test';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const expect = baseExpect.configure({ timeout: 30000 });

test('persisted synthetic lifecycle, filters, dashboard and PDF', async ({ page }) => {
  test.skip(
    process.env.RUN_LIFECYCLE_BROWSER !== 'true',
    'Requires scripts/verify-lifecycle.mjs setup',
  );
  test.setTimeout(300000);
  page.setDefaultTimeout(20000);
  const f = JSON.parse(readFileSync('output/lifecycle-fixture.json', 'utf8'));
  await page.goto('/login');
  await page.getByLabel('Email address').fill(f.email);
  await page.getByLabel('Password', { exact: true }).fill(f.password);
  await page.getByRole('button', { name: 'Sign in to your workspace' }).click();
  await expect(page).toHaveURL(/dashboard/, { timeout: 30000 });
  console.log('Synthetic login passed');
  const customerCount = async () => {
    await page.goto('/dashboard');
    return Number(
      await page
        .locator('.stat-card')
        .filter({ hasText: 'Customers' })
        .locator('strong')
        .innerText(),
    );
  };
  const initial = await customerCount();
  async function action(path: string, selected: string, accept = true) {
    console.log('Testing', selected, path, accept);
    await page.goto(path);
    await page.locator('details.archive-box').evaluate((element) => {
      (element as HTMLDetailsElement).open = true;
    });
    await page.getByRole('button', { name: 'Review affected records' }).click();
    console.log('Review requested');
    await page.locator('select[name=action]').selectOption(selected);
    await page.locator('textarea[name=reason]').fill('Synthetic browser lifecycle verification');
    await page.locator('input[name=confirm]').check();
    if (selected === 'delete') await page.locator('input[name=dummy]').check();
    page.once('dialog', (dialog) => (accept ? dialog.accept() : dialog.dismiss()));
    await page.getByRole('button', { name: 'Apply record action' }).click();
    if (accept)
      await expect(page.getByRole('status')).toContainText(
        selected === 'delete'
          ? 'permanently deleted'
          : selected === 'archive'
            ? 'archived'
            : 'restored',
      );
  }
  // Cancelling the confirmation must leave the persisted record active.
  await action('/customers/' + f.customer, 'archive', false);
  await page.reload();
  await expect(page.getByText('Archived', { exact: true })).toHaveCount(0);
  for (const [base, detail, id] of [
    ['/customers', '/customers/', f.customer],
    ['/vehicles', '/vehicles/', f.vehicle],
    ['/history', '/job-cards/', f.job],
  ]) {
    await action(detail + id, 'archive');
    await page.reload();
    await page.goto(base);
    await expect(page.locator(`a[href="${detail}${id}"]`)).toHaveCount(0);
    await page.goto(base + '?archived=1');
    await expect(page.locator(`a[href="${detail}${id}"]`).first()).toBeVisible();
    if (base === '/customers') expect(await customerCount()).toBe(initial - 1);
    await action(detail + id, 'restore');
    await page.reload();
    await page.goto(base);
    await expect(page.locator(`a[href="${detail}${id}"]`).first()).toBeVisible();
    if (base === '/customers') {
      await expect(
        page
          .getByRole('navigation', { name: 'Archive filter' })
          .getByRole('link', { name: 'Active only' }),
      ).toHaveAttribute('aria-current', 'page');
      expect(await customerCount()).toBe(initial);
    }
  }
  await page.goto('/job-cards/' + f.job);
  await page.getByRole('button', { name: 'Preview PDF', exact: true }).click();
  await expect(page.getByTitle('Saved job card PDF preview')).toHaveAttribute(
    'src',
    `/api/job-cards/${f.job}/pdf`,
  );
  await page.getByRole('button', { name: 'Close preview' }).click();
  await page.getByRole('button', { name: 'Print job card', exact: true }).click();
  await expect(page.getByTitle('Saved job card PDF preview')).toHaveAttribute(
    'src',
    `/api/job-cards/${f.job}/pdf`,
  );
  await page.getByRole('button', { name: 'Close preview' }).click();
  mkdirSync('output/pdf', { recursive: true });
  for (const suffix of ['', '?download=1']) {
    const response = await page.request.get(`/api/job-cards/${f.job}/pdf${suffix}`);
    expect(response.status()).toBe(200);
    expect(response.headers()['content-disposition']).toContain(suffix ? 'attachment' : 'inline');
    writeFileSync(
      `output/pdf/hosted-${suffix ? 'download' : 'preview'}.pdf`,
      await response.body(),
    );
  }
  if (process.env.APPROVED_SYNTHETIC_DELETE === f.customer) {
    for (const [base, detail, id] of [
      ['/history', '/job-cards/', f.job],
      ['/vehicles', '/vehicles/', f.vehicle],
      ['/customers', '/customers/', f.customer],
    ]) {
      await action(detail + id, 'delete');
      for (const suffix of ['', '?archived=1']) {
        await page.goto(base + suffix);
        await page.reload();
        await expect(page.locator(`a[href="${detail}${id}"]`)).toHaveCount(0);
      }
    }
    expect(await customerCount()).toBe(initial - 1);
  }
});
