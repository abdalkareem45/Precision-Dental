import assert from 'node:assert/strict';
import { access } from 'node:fs/promises';
import test from 'node:test';
import { chromium } from 'playwright';
import { previewPrefix, startPreviewServer, browserOptions } from './preview-server.mjs';

test('Oral Medicine exposes individual lecture tabs across all supplied ranges', { timeout: 90_000 }, async t => {
  await access(new URL('../_site/oral-med-12-main/index.html', import.meta.url)).catch(error => {
    throw new Error('Run the full Pages build first: _site/oral-med-12-main/index.html is required', { cause: error });
  });
  const server = await startPreviewServer();
  let browser;
  t.after(async () => {
    try { await browser?.close(); } finally { await server.close(); }
  });
  browser = await chromium.launch({ ...browserOptions, timeout: 20_000 });
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));

  await page.goto(`${server.origin}${previewPrefix}oral-med-12-main/index.html#lecture-1`);
  const tabs = page.getByRole('tablist', { name: 'Oral Medicine lectures 1 through 29' });
  await tabs.waitFor();
  const tabLabels = await tabs.getByRole('tab').allTextContents();
  const tabNumbers = tabLabels.map(label => Number(label.match(/Lec\s+(\d+)/)?.[1]));
  assert.deepEqual(tabNumbers, Array.from({ length: 29 }, (_, index) => index + 1));
  assert.equal(await tabs.getByRole('tab', { name: /^Lec 1 Intro & History$/ }).getAttribute('aria-selected'), 'true');
  await page.frameLocator('iframe').getByRole('heading', {
    name: 'Introduction to Oral Medicine & Clinical History Taking',
  }).waitFor();

  await tabs.getByRole('tab', { name: /^Lec 11 / }).click();
  await page.frameLocator('iframe').getByRole('heading', {
    name: 'Ulcerative, Vesicular & Bullous Lesions',
  }).waitFor();

  await tabs.getByRole('tab', { name: /^Lec 14 / }).click();
  await page.getByRole('heading', { name: 'Lecture 14 source unavailable' }).waitFor();
  assert.equal(await page.locator('iframe').count(), 0);

  await tabs.getByRole('tab', { name: /^Lec 21 / }).click();
  await page.frameLocator('iframe').getByRole('heading', {
    name: 'Pigmented Lesions of the Oral Mucosa (Endogenous & Exogenous)',
  }).waitFor();
  assert.match(page.url(), /#lecture-21$/);

  await tabs.getByRole('tab', { name: /^Lec 29 / }).click();
  await page.frameLocator('iframe').getByRole('heading', {
    name: 'Autoimmune Diseases Part 3: IBD (UC & Crohn’s), Multiple Sclerosis & GBS',
  }).waitFor();
  await tabs.getByRole('tab', { name: /^Lec 29 / }).press('ArrowRight');
  assert.equal(await tabs.getByRole('tab', { name: /^Lec 29 / }).getAttribute('aria-selected'), 'true');
  await tabs.getByRole('tab', { name: /^Lec 1 / }).press('Enter');
  assert.equal(await tabs.getByRole('tab', { name: /^Lec 1 / }).getAttribute('aria-selected'), 'true');
  assert.deepEqual(errors, [], 'Lecture tabs load without browser errors');
});
