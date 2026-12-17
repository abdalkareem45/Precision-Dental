import assert from 'node:assert/strict';
import test from 'node:test';
import { chromium } from 'playwright';
import { browserOptions, previewPrefix, startPreviewServer } from './preview-server.mjs';

const specialties = [
  { directory: 'f367df11cf62a3147e0a171e3f35c4a0333a68f9', name: 'Crown & Bridge', lectures: 12, unavailable: 0 },
  { directory: 'endo-1-main', name: 'Endodontics', lectures: 13, unavailable: 0 },
  { directory: 'fe3afe4e5c5b6834c6eebbbcda33fefa5ca06160', name: 'Oral Surgery', label: 'Oral & Maxillofacial Surgery', lectures: 22, unavailable: 0 },
  { directory: 'oral-med-12-main', name: 'Oral Medicine', lectures: 28, unavailable: 0 },
  { directory: '8666a648e8a3f5a983a00b19e5cc39db2ef0d29c', name: 'Orthodontics', lectures: 29, unavailable: 0, tools: 6 },
  { directory: '40b5e7081aa8886e9b639e3dff92927c51b00497', name: 'Pediatric Dentistry', lectures: 22, unavailable: 0, tools: 4 },
  { directory: 'perio-1-2-3-4-5-6-7-8--main', name: 'Periodontics', lectures: 23, unavailable: 0, tools: 11 },
  { directory: 'pros-main', name: 'Prosthodontics', lectures: 23, unavailable: 0 },
];

async function visibleGridColumns(page) {
  return page.evaluate(() => {
    const documents = [document, ...[...document.querySelectorAll('iframe')].map(frame => frame.contentDocument).filter(Boolean)];
    return documents.flatMap(owner => [...owner.querySelectorAll('#root [data-pd-bento-grid]')]
      .map(grid => {
        const style = grid.ownerDocument.defaultView.getComputedStyle(grid);
        const rect = grid.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return null;
        const cards = [...grid.children].map(child => child.getBoundingClientRect()).filter(card => card.width > 0 && card.height > 0);
        const rows = new Set(cards.map(card => Math.round(card.top)));
        return {
          display: style.display,
          columns: rows.size ? Math.ceil(cards.length / rows.size) : 0,
          className: grid.className,
          layout: grid.dataset.pdGridLayout ?? null,
          childCount: cards.length,
          template: style.gridTemplateColumns,
          preview: grid.innerText.trim().slice(0, 80),
        };
      }).filter(Boolean));
  });
}

async function sharedUiColors(page) {
  return page.evaluate(() => {
    const root = document.querySelector('#root');
    const active = document.createElement('button');
    const inactive = document.createElement('button');
    const viewport = document.createElement('div');
    active.setAttribute('aria-pressed', 'true');
    inactive.setAttribute('aria-pressed', 'false');
    viewport.className = 'standards-viewport';
    root.append(active, inactive, viewport);
    const colors = {
      activeBackground: getComputedStyle(active).backgroundColor,
      activeText: getComputedStyle(active).color,
      inactiveBackground: getComputedStyle(inactive).backgroundColor,
      inactiveText: getComputedStyle(inactive).color,
      viewport: getComputedStyle(viewport).backgroundColor,
    };
    active.remove();
    inactive.remove();
    viewport.remove();
    return colors;
  });
}

async function sanitizedStudentTitle(page, value) {
  return page.evaluate(async title => {
    const heading = document.createElement('h3');
    heading.textContent = title;
    document.querySelector('#root').append(heading);
    await new Promise(resolve => requestAnimationFrame(resolve));
    const result = heading.textContent;
    heading.remove();
    return result;
  }, value);
}

test('specialty lecture shells render complete navigation and preserve key routes', { timeout: 120_000 }, async t => {
  const server = await startPreviewServer();
  t.after(server.close);
  const browser = await chromium.launch(browserOptions);
  t.after(() => browser.close());

  for (const specialty of specialties) {
    await t.test(specialty.name, async () => {
      const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
      const page = await context.newPage();
      const pageErrors = [];
      page.on('pageerror', error => pageErrors.push(error.message));

      await page.goto(`${server.origin}${previewPrefix}${specialty.directory}/index.html`);
      await page.locator('#precision-dental-lecture-shell').waitFor();
      assert.match(await page.locator('[data-pd-position]').innerText(), new RegExp(`${specialty.label ?? specialty.name}.*(?:${specialty.lectures} lectures|of ${specialty.lectures})`));
      assert.equal(await page.evaluate(() => document.documentElement.dataset.pdTheme), 'dark');
      assert.deepEqual(await sharedUiColors(page), {
        activeBackground: 'rgb(201, 162, 75)',
        activeText: 'rgb(11, 31, 77)',
        inactiveBackground: 'rgb(7, 20, 51)',
        inactiveText: 'rgb(250, 248, 243)',
        viewport: 'rgb(6, 16, 41)',
      });
      for (const title of ['3D Interactive Sandbox 1', 'Interactive 3D Anatomy & Pathology Sandboxes', 'Sandbox 17.1: Clinical Lab']) {
        assert.doesNotMatch(await sanitizedStudentTitle(page, title), /\b(?:2D|3D|Sandboxes?)\b/i);
      }
      const topHeaderPdfLinks = await page.locator('#root header:visible').evaluateAll(headers => headers
        .filter(header => !header.closest('main'))
        .flatMap(header => [...header.querySelectorAll('a,button')])
        .filter(control => /\.pdf(?:$|[?#])/i.test(control.getAttribute('href') ?? '') || /(?:source|open)\s+(?:lecture\s+)?pdf/i.test(control.textContent ?? '')).length);
      assert.equal(topHeaderPdfLinks, 0);
      assert.equal(await page.locator('[data-pd-roadmap] > button').count(), 5);
      assert.equal(await page.locator('[data-subject-lecture-card]').count(), specialty.lectures);
      if (specialty.name === 'Endodontics' || specialty.name === 'Oral Surgery') {
        assert.equal(await page.locator('[data-subject-curriculum-overview]').count(), 1);
      }
      await page.locator('[data-subject-lecture-card]').first().click();
      await page.waitForFunction(() => window.location.hash.length > 0);
      await page.locator('[data-subject-lecture-directory]').waitFor({ state: 'detached' });
      const bentoColumns = await visibleGridColumns(page);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth), false, `${specialty.name}: no horizontal overflow on laptop`);
      assert.ok(bentoColumns.every(grid => grid.display === 'grid' && grid.columns === 2), `${specialty.name}: clinical card grids use two columns on laptop; measured ${JSON.stringify(bentoColumns)}`);

      await page.setViewportSize({ width: 390, height: 844 });
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      const mobileBentoColumns = await visibleGridColumns(page);
      assert.ok(mobileBentoColumns.every(grid => grid.display === 'grid' && grid.columns === 1), `${specialty.name}: clinical card grids stack on phone; measured ${JSON.stringify(mobileBentoColumns)}`);
      const visibleLabels = await page.locator('#root h1:visible, #root h2:visible, #root h3:visible, #root button:visible, #root a:visible').allInnerTexts();
      assert.equal(visibleLabels.some(label => /\b(?:2D|3D)\s+(?:Interactive\s+)?Sandbox\b/i.test(label)), false);

      await page.locator('[data-pd-open-drawer]').click();
      assert.equal(await page.locator('[data-pd-lecture-grid] > button').count(), specialty.lectures);
      assert.equal(await page.locator('.pd-shell-unavailable').count(), specialty.unavailable);
      if (specialty.tools !== undefined) assert.equal(await page.locator('[data-pd-tools-section] .pd-shell-lecture').count(), specialty.tools);
      assert.equal(await page.locator('.pd-shell-lecture-number').first().innerText(), '01');

      if (specialty.name === 'Endodontics') {
        await page.locator('[data-pd-lecture-grid] > button').nth(0).click();
        await page.waitForURL(/#lecture-1$/);
        await page.locator('[data-pd-next]').click();
        await page.waitForURL(/#lecture-2$/);
        await page.getByText('Pain Control in Endodontics', { exact: true }).first().waitFor();
      }

      if (specialty.name === 'Oral Medicine') {
        await page.goto(`${server.origin}${previewPrefix}${specialty.directory}/index.html#lecture-14`);
        await page.locator('[data-subject-lecture-directory]').waitFor();
        assert.equal(await page.locator('.pd-shell-unavailable').count(), 0);
      }

      if (specialty.name === 'Orthodontics') {
        await page.goto(`${server.origin}${previewPrefix}${specialty.directory}/index.html#lecture-22`);
        await page.getByRole('heading', { level: 1, name: 'Treatment of Class I Malocclusion (Crowding, Spacing, Rotations & Bimaxillary)', exact: true }).waitFor();
        assert.match(await page.locator('[data-pd-open-drawer]').innerText(), /Lecture 22 of 29/);
        assert.equal(await page.locator('.pd-shell-unavailable').count(), 0);
      }

      if (specialty.name === 'Pediatric Dentistry') {
        for (const number of [4, 5, 6]) {
          await page.goto(`${server.origin}${previewPrefix}${specialty.directory}/index.html#lecture-${number}`);
          await page.locator('[data-subject-lecture-directory]').waitFor();
          assert.equal(await page.locator('.pd-shell-unavailable').count(), 0);
        }
      }

      if (specialty.name === 'Prosthodontics') {
        await page.locator('[data-pd-lecture-grid] > button').nth(13).click();
        await page.waitForURL(/#lecture-14$/);
        await page.waitForFunction(() => document.querySelector('[data-pd-position]')?.textContent.includes('Lecture 14 of 23'));
      }

      if (await page.locator('[data-pd-drawer]').isVisible()) await page.locator('[data-pd-close-drawer]').click();
      assert.equal(await page.locator('[data-pd-theme-toggle]:visible').count(), 0);
      assert.equal(await page.evaluate(() => document.documentElement.dataset.pdTheme), 'dark');
      await page.reload();
      assert.equal(await page.evaluate(() => document.documentElement.dataset.pdTheme), 'dark');
      assert.deepEqual(pageErrors, []);
      await context.close();
    });
  }
});