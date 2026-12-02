import { chromium, expect } from '@playwright/test';
import { PDFDocument } from 'pdf-lib';
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
await mkdir('output/design', { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage();
const errors = [];
page.on('pageerror', (error) => errors.push(error.message));
const routes = [
  '/dashboard',
  '/dashboard?empty=1',
  '/customers',
  '/vehicles',
  '/customers/new',
  '/vehicles/new',
  '/job-cards/new',
  '/history',
  '/reminders',
  '/customers/00000000-0000-4000-8000-000000000000',
  '/vehicles/00000000-0000-4000-8000-000000000010',
  '/job-cards/00000000-0000-4000-8000-000000000022',
  '/loading',
  '/error',
];
const results = [];
for (const [device, width, height] of [
  ['desktop', 1440, 1000],
  ['laptop', 1280, 800],
  ['tablet', 768, 1024],
  ['mobile', 390, 844],
]) {
  await page.setViewportSize({ width, height });
  for (const route of routes) {
    console.log(device, route);
    await page.goto('http://127.0.0.1:3001' + route);
    await page.locator('main').waitFor();
    await page.evaluate(() => document.fonts.ready);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
    assert.equal(overflow, false, device + ' overflow ' + route);
    const name = route.replaceAll('/', '-').replaceAll('?', '-').slice(1);
    await page.screenshot({
      animations: 'disabled',
      path: `output/design/after-${device}-${name}.png`,
      fullPage: true,
    });
    results.push({ device, route, overflow });
  }
}
await page.goto('http://127.0.0.1:3001/dashboard');
await page.getByRole('button', { name: 'Toggle navigation' }).click();
await expect(page.locator('#workshop-navigation nav a').first()).toBeFocused();
for (let i = 0; i < 12; i++) {
  await page.keyboard.press('Tab');
  assert.equal(
    await page.evaluate(
      () => !!document.activeElement.closest('#workshop-navigation, .mobile-menu'),
    ),
    true,
  );
}
await page.keyboard.press('Escape');
assert.equal(
  await page.getByRole('button', { name: 'Toggle navigation' }).getAttribute('aria-expanded'),
  'false',
);
await page.screenshot({
  animations: 'disabled',
  path: 'output/design/after-mobile-navigation-closed.png',
});
await page.getByRole('button', { name: 'Toggle navigation' }).click();
await page.screenshot({
  animations: 'disabled',
  path: 'output/design/after-mobile-navigation-open.png',
});
await page.keyboard.press('Escape');
await page.route('**/api/search?*', (route) =>
  route.fulfill({
    json: [
      {
        customer_id: 'demo',
        customer_name: 'Synthetic search result',
        phone: '0400 000 000',
        vehicle_id: null,
      },
    ],
  }),
);
await page.getByRole('textbox', { name: 'Search all workshop records' }).fill('demo');
await page.getByText('Synthetic search result').waitFor();
await page.screenshot({ animations: 'disabled', path: 'output/design/after-mobile-search.png' });
await page.getByRole('button', { name: 'Clear search' }).click();
assert.equal(await page.locator('.search-results').count(), 0);
await page.emulateMedia({ reducedMotion: 'reduce' });
assert.equal(
  await page
    .locator('.button')
    .first()
    .evaluate((el) => getComputedStyle(el).transitionDuration),
  '0s',
);
await page.setViewportSize({ width: 1440, height: 1000 });
await page.goto('http://127.0.0.1:3001/job-cards/00000000-0000-4000-8000-000000000022');
const pdf = await PDFDocument.create();
pdf.addPage().drawText('Synthetic job card - design preview');
const pdfBytes = Buffer.from(await pdf.save());
await page.route('**/api/job-cards/*/pdf', (route) =>
  route.fulfill({ body: pdfBytes, contentType: 'application/pdf' }),
);
await page.getByRole('button', { name: 'Preview PDF' }).click();
await expect(page.getByRole('dialog')).toBeVisible();
await page.screenshot({
  animations: 'disabled',
  path: 'output/design/after-desktop-pdf-dialog.png',
});
await page.getByRole('button', { name: 'Close preview' }).click();
await expect(page.getByRole('button', { name: 'Preview PDF' })).toBeFocused();
assert.deepEqual(errors, []);
await writeFile(
  'output/design/verification.json',
  JSON.stringify(
    {
      layouts: results,
      checks: [
        'No page overflow',
        'No browser exceptions',
        'Mobile menu focus and Escape',
        'Search results and clear',
        'Reduced motion',
      ],
      errors,
    },
    null,
    2,
  ),
);
console.log(`Passed ${results.length} responsive layouts and interaction checks.`);
await browser.close();
