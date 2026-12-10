import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { after, before, test } from 'node:test';
import { chromium } from 'playwright';
import { browserOptions, previewPrefix, startPreviewServer } from './preview-server.mjs';

const modules = JSON.parse(await readFile(new URL('./modules.json', import.meta.url), 'utf8'));
const visibleModules = modules.filter(module => module.includeInLanding !== false);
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

test('homepage and subject hubs are responsive, searchable, and share theme preference', { timeout: 45_000 }, async () => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  try {
    await page.goto(`${server.origin}${previewPrefix}index.html`);
    assert.equal(await page.locator('#subjects-grid > .subject-card').count(), 9);
    assert.equal(await page.evaluate(() => getComputedStyle(document.body).backgroundColor), 'rgb(250, 248, 243)');
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth), false);
    await page.getByRole('searchbox', { name: 'Search subjects' }).fill('trauma');
    assert.equal(await page.locator('#subjects-grid > .subject-card:visible').count(), 2);
    await page.getByRole('searchbox', { name: 'Search subjects' }).clear();
    const endodontics = page.locator('.subject-card-link').filter({ hasText: 'Endodontics' });
    await endodontics.focus();
    await page.keyboard.press('Enter');
    await page.getByRole('heading', { name: 'Endodontics', exact: true }).waitFor();
    assert.match(new URL(page.url()).pathname, /\/endodontics\/$/);
    assert.equal(await page.getByRole('navigation', { name: 'Breadcrumbs' }).getByRole('link', { name: 'Endodontics' }).getAttribute('aria-current'), 'page');

    await page.getByRole('button', { name: 'Switch to dark theme' }).click();
    assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), 'dark');
    assert.equal(await page.locator('.subject-next').evaluate(element => getComputedStyle(element).backgroundColor), 'rgb(9, 23, 53)');
    await page.goto(`${server.origin}${previewPrefix}index.html`);
    assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), 'dark');
  } finally {
    await page.close();
  }
});

test('standalone Periodontics mechanics page uses local production styles', { timeout: 45_000 }, async () => {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'warning') errors.push(message.text()); });
  try {
    await page.goto(`${server.origin}${previewPrefix}perio-1-2-3-4-5-6-7-8--main/periodontics-mechanics.html`);
    await page.getByRole('heading', { name: /Periodontics by Kareem/ }).waitFor();
    assert.equal(await page.evaluate(() => getComputedStyle(document.body).backgroundColor), 'rgb(6, 10, 18)');
    assert.deepEqual(errors, []);
  } finally {
    await page.close();
  }
});

for (const module of visibleModules) {
  test(`${module.name} production entry renders without runtime errors`, { timeout: 45_000 }, async () => {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
    const errors = [];
    const warnings = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => {
      if (message.type() === 'warning') warnings.push(message.text());
    });
    page.on('response', response => {
      if (response.url().startsWith(server.origin) && response.status() >= 400) errors.push(`${response.status()} ${response.url()}`);
    });
    try {
      await page.goto(`${server.origin}${previewPrefix}${module.directory}/index.html`, { waitUntil: 'domcontentloaded' });
      await page.waitForFunction(() => (document.getElementById('root')?.innerText.trim().length ?? 0) > 30);
      // Allow initial effects, canvas setup, and a few animation frames to execute.
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      assert.deepEqual(errors, [], `${module.name}: runtime/local-asset errors`);
      assert.deepEqual(warnings, [], `${module.name}: browser warnings`);
    } finally {
      await page.close();
    }
  });
}

test('Oral Surgery exposes its foundations and seven studio modules in the 22-lecture drawer', { timeout: 45_000 }, async () => {
  const module = modules.find(entry => entry.name === 'Oral Surgery');
  assert.ok(module, 'Oral Surgery must remain in the subject map');
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  try {
    await page.goto(`${server.origin}${previewPrefix}${module.directory}/index.html`);
    await page.locator('#precision-dental-lecture-shell').waitFor();
    assert.match(await page.locator('[data-pd-position]').innerText(), /Lecture 1 of 22/);
    await page.locator('[data-pd-open-drawer]').click();
    assert.equal(await page.locator('[data-pd-lecture-grid] > button').count(), 22);
    await page.locator('[data-pd-lecture-grid] > button').nth(8).click();
    await page.waitForURL(/#lecture-7$/);
    await page.waitForFunction(() => document.querySelector('[data-pd-position]')?.textContent.includes('Lecture 9 of 22'));
    assert.equal(await page.locator('[data-pd-open-drawer]').innerText(), 'Lecture 9 of 22 ▾');

    await page.locator('[data-pd-prev]').click();
    await page.waitForURL(/#lecture-6$/);
    await page.locator('[data-pd-open-drawer]').click();
    await page.locator('[data-pd-lecture-grid] > button').first().click();
    assert.equal(new URL(page.url()).hash, '#foundation-1');
    await page.waitForFunction(() => document.querySelector('[data-pd-title]')?.textContent === 'Facial Fractures & ATLS');
    assert.equal(await page.locator('[data-pd-title]').innerText(), 'Facial Fractures & ATLS');
    assert.equal(await page.locator('#root [data-pd-legacy-header]:visible').count(), 0);
  } finally {
    await page.close();
  }
});
