import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { chromium } from 'playwright';
import { browserOptions, previewPrefix, startPreviewServer } from './preview-server.mjs';

let server;
let browser;

before(async () => {
  server = await startPreviewServer();
  browser = await chromium.launch(browserOptions);
});

after(async () => {
  await browser?.close();
  await server?.close();
});

test('homepage launches the branded Dental Scope app and its return link works', { timeout: 120_000 }, async () => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const pageErrors = [];
  const consoleErrors = [];
  const failedAppRequests = [];
  page.on('pageerror', error => pageErrors.push(error.message));
  page.on('console', message => {
    if (message.type() === 'error') consoleErrors.push(message.text());
  });
  page.on('requestfailed', request => {
    if (new URL(request.url()).pathname.startsWith('/dental-scope/')) {
      failedAppRequests.push(`${request.failure()?.errorText} ${request.url()}`);
    }
  });
  page.on('response', response => {
    const url = new URL(response.url());
    if (url.pathname.startsWith('/dental-scope/') && response.status() >= 400) {
      failedAppRequests.push(`${response.status()} ${url.pathname}`);
    }
  });

  try {
    await page.goto(`${server.origin}${previewPrefix}index.html`, { waitUntil: 'domcontentloaded' });
    const dentalScopeLink = page.getByRole('link', { name: 'Dental Scope', exact: true });
    assert.equal(await dentalScopeLink.getAttribute('href'), './dental-scope/');
    assert.equal(await page.getByRole('heading', { name: 'Explore the mouth, one structure at a time.' }).count(), 1);

    await dentalScopeLink.click();
    try {
      await page.getByRole('heading', { name: 'Dental Scope', exact: true }).waitFor({ timeout: 10_000 });
    } catch (error) {
      const body = await page.locator('body').innerText();
      throw new Error(`${error.message}\nURL: ${page.url()}\nBody: ${body}\nPage errors: ${pageErrors.join(' | ')}\nConsole errors: ${consoleErrors.join(' | ')}\nFailed requests: ${failedAppRequests.join(' | ')}`);
    }
    await page.locator('.ds-stage canvas').waitFor({ state: 'attached', timeout: 60_000 });
    await page.waitForFunction(() => document.title === 'Dental Scope');

    const brandTokens = await page.evaluate(() => ({
      theme: document.documentElement.dataset.theme,
      accent: getComputedStyle(document.documentElement).getPropertyValue('--accent').trim(),
      background: getComputedStyle(document.documentElement).getPropertyValue('--bg-0').trim(),
    }));
    assert.equal(brandTokens.theme, 'dark');
    assert.equal(brandTokens.accent, '#c9a24b');
    assert.equal(brandTokens.background, '#0b1f4d');

    const manifest = await page.request.get(`${server.origin}/dental-scope/models/manifest.json`);
    assert.equal(manifest.status(), 200, 'the anatomy asset manifest must load from the deployed subpath');
    assert.ok(Object.keys(await manifest.json()).length > 0);
    assert.equal(await page.getByRole('link', { name: 'Return to Precision Dental curriculum' }).count(), 1);

    await page.getByRole('button', { name: 'Skip guide', exact: true }).click();
    const returnLink = page.getByRole('link', { name: 'Return to Precision Dental curriculum' });
    const homeHref = await returnLink.getAttribute('href');
    assert.ok(homeHref);
    const linkBounds = await returnLink.boundingBox();
    assert.ok(linkBounds);
    const homeNavigation = page.waitForURL(homeHref, { waitUntil: 'domcontentloaded' });
    await page.mouse.click(linkBounds.x + linkBounds.width / 2, linkBounds.y + linkBounds.height / 2);
    await homeNavigation;
    await page.locator('#subjects-grid').waitFor();
    await page.setViewportSize({ width: 390, height: 844 });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth), false);
    assert.deepEqual(pageErrors, [], 'Dental Scope should not produce uncaught browser errors');
    assert.deepEqual(failedAppRequests, [], 'all Dental Scope scripts, styles, and model resources should load');
  } finally {
    await page.close();
  }
});
