import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { after, before, test } from 'node:test';
import { chromium } from 'playwright';
import { browserOptions, previewPrefix, startPreviewServer } from './preview-server.mjs';

const modules = JSON.parse(await readFile(new URL('./modules.json', import.meta.url), 'utf8'));
const subjects = JSON.parse(await readFile(new URL('../subjects.json', import.meta.url), 'utf8'));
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

test('homepage and subject entries are responsive, searchable, and keep the fixed dark brand palette', { timeout: 45_000 }, async () => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  try {
    await page.goto(`${server.origin}${previewPrefix}index.html`, { waitUntil: 'domcontentloaded' });
    assert.equal(await page.locator('#subjects-grid > .subject-card').count(), 10);
    assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), 'dark');
    assert.equal(await page.evaluate(() => getComputedStyle(document.body).backgroundColor), 'rgb(11, 31, 77)');
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth), false);
    await page.getByRole('searchbox', { name: 'Search subjects' }).fill('trauma');
    assert.equal(await page.locator('#subjects-grid > .subject-card:visible').count(), 2);
    await page.getByRole('searchbox', { name: 'Search subjects' }).clear();
    const endodontics = page.locator('.subject-card-link').filter({ hasText: 'Endodontics' });
    const endodonticsSubject = subjects.find(subject => subject.name === 'Endodontics');
    assert.equal(await endodontics.getAttribute('href'), `./${endodonticsSubject.directory}/index.html`);
    await endodontics.focus();
    await page.keyboard.press('Enter');
    await page.getByRole('heading', { name: 'Endodontics', exact: true }).waitFor();
    assert.match(new URL(page.url()).pathname, new RegExp(`/${endodonticsSubject.directory}/index\\.html$`));
    assert.equal(await page.locator('[data-subject-lecture-card]').count(), 13);
    assert.equal(await page.evaluate(() => document.documentElement.dataset.pdTheme), 'dark');
    await page.getByRole('link', { name: 'All Subjects' }).first().click();
    await page.locator('#subjects-grid').waitFor();
    assert.equal(new URL(page.url()).pathname.endsWith('/index.html'), true);

    await page.goto(`${server.origin}${previewPrefix}endodontics/`, { waitUntil: 'domcontentloaded' });
    assert.equal(await page.getByRole('navigation', { name: 'Breadcrumbs' }).getByRole('link', { name: 'Endodontics' }).getAttribute('aria-current'), 'page');

    assert.equal(await page.getByRole('button', { name: /switch to .* theme/i }).count(), 0);
    assert.equal(await page.locator('.subject-next').evaluate(element => getComputedStyle(element).backgroundColor), 'rgb(11, 31, 77)');
    await page.goto(`${server.origin}${previewPrefix}index.html`, { waitUntil: 'domcontentloaded' });
    assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), 'dark');
    assert.equal(await page.evaluate(() => localStorage.getItem('precision-dental-theme')), null);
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
    await page.goto(`${server.origin}${previewPrefix}perio-1-2-3-4-5-6-7-8--main/periodontics-mechanics.html`, { waitUntil: 'domcontentloaded' });
    await page.getByRole('heading', { name: /Periodontics.*Lectures 01–04/ }).waitFor();
    assert.equal(await page.evaluate(() => getComputedStyle(document.body).backgroundColor), 'rgb(11, 31, 77)');
    assert.match(await page.locator('footer').innerText(), /Precision Dental — 5th-Year Curriculum • Periodontics \(23 Lectures\)/);
    assert.match(await page.locator('footer').innerText(), /For educational purposes only/);
    assert.doesNotMatch(await page.locator('body').innerText(), /Periodontics by Kareem|\b(?:2D|3D)\b|\bDr\.|\bPDF\b/i);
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
    const startupDiagnostics = [];
    page.on('pageerror', error => {
      errors.push(error.message);
      startupDiagnostics.push(`page error: ${error.stack ?? error.message}`);
    });
    page.on('console', message => {
      if (message.type() === 'warning') warnings.push(message.text());
      if (message.type() === 'error') startupDiagnostics.push(`console error: ${message.text()}`);
    });
    page.on('requestfailed', request => {
      startupDiagnostics.push(`request failed: ${request.url()} (${request.failure()?.errorText ?? 'unknown error'})`);
    });
    page.on('response', response => {
      if (response.url().startsWith(server.origin) && response.status() >= 400) {
        const detail = `${response.status()} ${response.url()}`;
        errors.push(detail);
        startupDiagnostics.push(`HTTP error: ${detail}`);
      }
    });
    try {
      await page.goto(`${server.origin}${previewPrefix}${module.directory}/index.html`, { waitUntil: 'domcontentloaded' });
      try {
        await page.waitForFunction(() => (document.getElementById('root')?.innerText.trim().length ?? 0) > 30);
      } catch (error) {
        const diagnostics = startupDiagnostics.length ? startupDiagnostics.join('\n') : 'No browser, request, or local HTTP errors were reported.';
        throw new Error(`${module.name}: production entry did not render its root content. ${error.message}\n${diagnostics}`);
      }
      // Allow initial effects, canvas setup, and a few animation frames to execute.
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      assert.deepEqual(errors, [], `${module.name}: runtime/local-asset errors`);
      assert.deepEqual(warnings, [], `${module.name}: browser warnings`);
      const subject = subjects.find(entry => entry.directory === module.directory);
      const directory = page.locator('[data-subject-lecture-directory]');
      await directory.waitFor();
      const cards = directory.locator('[data-subject-lecture-card]');
      assert.equal(await cards.count(), subject.lectures, `${module.name}: lecture directory count`);
      const cardStyle = await cards.first().evaluate(element => {
        const style = getComputedStyle(element);
        const badge = getComputedStyle(element.querySelector('span'));
        const title = getComputedStyle(element.querySelector('h2'));
        const summary = getComputedStyle(element.querySelector('p'));
        const action = getComputedStyle(element.querySelector('[data-lecture-open]'));
        return {
          backgroundImage: style.backgroundImage,
          backgroundColor: style.backgroundColor,
          borderColor: style.borderColor,
          borderRadius: style.borderRadius,
          badgeColor: badge.color,
          titleColor: title.color,
          summaryColor: summary.color,
          actionColor: action.color,
        };
      });
      assert.deepEqual(cardStyle, {
        backgroundImage: 'none',
        backgroundColor: 'rgb(11, 31, 77)',
        borderColor: 'rgba(230, 232, 236, 0.14)',
        borderRadius: '16px',
        badgeColor: 'rgb(201, 162, 75)',
        titleColor: 'rgb(250, 248, 243)',
        summaryColor: 'rgb(230, 232, 236)',
        actionColor: 'rgb(201, 162, 75)',
      }, `${module.name}: Deep Navy lecture card contrast`);
      if (module.name === 'Endodontics') {
        assert.equal(await page.locator('[data-endo-root-icon]').count(), 13);
      }
      const theme = await page.evaluate(() => document.documentElement.dataset.pdTheme ?? document.documentElement.dataset.theme);
      assert.equal(theme, 'dark', `${module.name}: dark theme should be the initial preference`);
      for (const width of [1024, 768, 390]) {
        await page.setViewportSize({ width, height: 900 });
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth), false, `${module.name}: horizontal overflow at ${width}px`);
      }
      await cards.first().click();
      await page.waitForFunction(() => window.location.hash.length > 0);
      const forbiddenActions = page.locator('#root a, #root button, #root [role="button"]').filter({ hasText: /(?:source\s+pdf|lecture\s+pdf|mark\s+as\s+studied)/i });
      assert.equal(await forbiddenActions.locator(':visible').count(), 0, `${module.name}: source/progress actions must not be visible`);
      assert.equal(await page.locator('#root a[href*=".pdf"]:visible').count(), 0, `${module.name}: no PDF action remains visible in the rendered app`);
      const allLecturesLink = page.locator('#precision-dental-lecture-shell [data-pd-all-lectures]');
      if (await allLecturesLink.count()) {
        await allLecturesLink.click();
      } else {
        await page.getByRole('button', { name: 'All Lectures' }).click();
      }
      await page.locator('[data-subject-lecture-directory]').waitFor();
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
    await page.goto(`${server.origin}${previewPrefix}${module.directory}/index.html`, { waitUntil: 'domcontentloaded' });
    await page.locator('#precision-dental-lecture-shell').waitFor();
    assert.equal(await page.locator('[data-subject-lecture-card]').count(), 22);
    assert.match(await page.locator('[data-pd-position]').innerText(), /22 lectures/);
    await page.locator('[data-subject-lecture-card]').nth(8).click();
    await page.waitForURL(/#lecture-7$/);
    await page.waitForFunction(() => document.querySelector('[data-pd-position]')?.textContent.includes('Lecture 09 of 22'));
    assert.equal(await page.locator('[data-pd-open-drawer]').innerText(), 'Lecture 09 of 22 ▾');

    await page.locator('[data-pd-prev]').click();
    await page.waitForURL(/#lecture-6$/);
    await page.locator('[data-pd-open-drawer]').click();
    assert.equal(await page.locator('[data-pd-lecture-grid] > button').count(), 22);
    await page.locator('[data-pd-lecture-grid] > button').first().click();
    assert.equal(new URL(page.url()).hash, '#foundation-1');
    await page.waitForFunction(() => document.querySelector('[data-pd-title]')?.textContent === 'Facial Fractures & ATLS');
    assert.equal(await page.locator('[data-pd-title]').innerText(), 'Facial Fractures & ATLS');
    assert.equal(await page.locator('#root [data-pd-legacy-header]:visible').count(), 0);
  } finally {
    await page.close();
  }
});
