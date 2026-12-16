import assert from 'node:assert/strict';
import { access } from 'node:fs/promises';
import test from 'node:test';
import { chromium } from 'playwright';
import { previewPrefix, startPreviewServer, browserOptions } from './preview-server.mjs';

test('Oral Medicine exposes only the 28 available lectures across all supplied ranges', { timeout: 90_000 }, async t => {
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
  await page.locator('#precision-dental-lecture-shell').waitFor();
  async function chooseLecture(number) {
    const drawer = page.locator('[data-pd-drawer]');
    const directory = page.locator('[data-subject-lecture-directory]');
    if (await directory.isVisible()) {
      await directory.locator(`[data-subject-lecture-card][data-lecture-id="${number}"]`).click();
      return;
    }
    if (!(await drawer.isVisible())) await page.locator('[data-pd-open-drawer]').click();
    await page.locator(`[data-pd-lecture-grid] > button[data-pd-lecture-id="${number}"]`).click();
  }
  await page.locator('[data-pd-open-drawer]').click();
  assert.equal(await page.locator('[data-pd-lecture-grid] > button').count(), 28);
  assert.equal(await page.locator('.pd-shell-unavailable').count(), 0);
  assert.equal(await page.locator('[data-pd-lecture-grid] > button[data-pd-lecture-id="14"]').count(), 0);
  assert.equal(await page.locator('[data-pd-lecture-grid] > button').first().getAttribute('aria-current'), 'page');
  await page.locator('[data-pd-close-drawer]').click();
  await page.frameLocator('iframe').getByRole('heading', {
    name: 'Introduction to Oral Medicine & Clinical History Taking',
  }).waitFor();

  await chooseLecture(11);
  await page.frameLocator('iframe').getByRole('heading', {
    name: 'Ulcerative, Vesicular & Bullous Lesions',
  }).waitFor();

  await chooseLecture(13);
  await page.locator('[data-pd-next]').click();
  await page.waitForURL(/#lecture-15$/);
  assert.equal(await page.getByRole('heading', { name: 'Lecture 14 source unavailable' }).count(), 0);
  assert.equal(await page.locator('iframe').count(), 1);

  await chooseLecture(21);
  await page.frameLocator('iframe').getByRole('heading', {
    name: 'Pigmented Lesions of the Oral Mucosa (Endogenous & Exogenous)',
  }).waitFor();
  assert.match(page.url(), /#lecture-21$/);

  await chooseLecture(29);
  await page.frameLocator('iframe').getByRole('heading', {
    name: 'Autoimmune Diseases Part 3: IBD (UC & Crohn’s), Multiple Sclerosis & GBS',
  }).waitFor();
  await page.locator('[data-pd-prev]').click();
  await page.waitForURL(/#lecture-28$/);
  await chooseLecture(1);
  await page.waitForURL(/#lecture-1$/);
  await page.waitForFunction(() => document.querySelector('[data-pd-position]')?.textContent.includes('Lecture 01 of 28'));
  assert.equal(await page.locator('[data-pd-open-drawer]').innerText(), 'Lecture 01 of 28 ▾');
  await page.goto(`${server.origin}${previewPrefix}oral-med-12-main/index.html#lecture-14`);
  await page.locator('[data-subject-lecture-directory]').waitFor();
  assert.equal(await page.locator('[data-subject-lecture-card]').count(), 28);
  assert.equal(await page.locator('.pd-shell-unavailable').count(), 0, 'Removed Lecture 14 hashes return to the directory');
  assert.deepEqual(errors, [], 'Lecture navigation loads without browser errors');
});

test('Oral Medicine shows a dark loading state until a lecture iframe has loaded', { timeout: 60_000 }, async t => {
  const server = await startPreviewServer();
  let browser;
  t.after(async () => {
    try { await browser?.close(); } finally { await server.close(); }
  });
  browser = await chromium.launch({ ...browserOptions, timeout: 20_000 });
  const page = await browser.newPage();
  let continueFrameRequest;
  const frameRequestPaused = new Promise(resolve => { continueFrameRequest = resolve; });
  await page.route(/\/lecture-1-10\/index\.html\?embedded=1/, async route => {
    await frameRequestPaused;
    await route.continue();
  });

  await page.goto(`${server.origin}${previewPrefix}oral-med-12-main/index.html#lecture-1`, { waitUntil: 'domcontentloaded' });
  const loading = page.getByRole('status', { name: 'Loading lecture' });
  await loading.waitFor({ state: 'visible', timeout: 5_000 });
  assert.equal(await loading.evaluate(element => getComputedStyle(element).backgroundColor), 'rgb(10, 25, 47)');

  continueFrameRequest();
  await page.frameLocator('iframe').getByRole('heading', {
    name: 'Introduction to Oral Medicine & Clinical History Taking',
  }).waitFor();
  await loading.waitFor({ state: 'hidden' });
});
