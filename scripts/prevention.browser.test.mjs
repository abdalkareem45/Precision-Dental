import assert from 'node:assert/strict';
import test from 'node:test';
import { chromium } from 'playwright';
import { browserOptions, previewPrefix, startPreviewServer } from './preview-server.mjs';

const moduleDirectory = 'prevention-main';

test('Preventive Dentistry redesign navigates all 25 lectures and preserves theme preference', { timeout: 60_000 }, async t => {
  const server = await startPreviewServer();
  t.after(server.close);
  const browser = await chromium.launch(browserOptions);
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));

  await page.goto(`${server.origin}${previewPrefix}${moduleDirectory}/#lecture-1`);
  await page.getByRole('heading', { level: 1, name: /Introduction to Preventive Dentistry/ }).waitFor();
  assert.equal(await page.locator('main h1').count(), 1);
  assert.equal(await page.locator('.pd-app').getAttribute('data-theme'), 'dark');
  assert.equal(await page.locator('main p[lang="ar"]').first().isVisible(), true);
  assert.equal(await page.getByRole('navigation', { name: 'Lecture progress roadmap' }).getByRole('button').count(), 5);

  await page.setViewportSize({ width: 390, height: 844 });
  assert.equal(await page.getByRole('button', { name: 'Choose a lecture, currently Lecture 1 of 25' }).isVisible(), true);
  assert.equal(await page.getByRole('button', { name: 'Previous Lecture' }).isVisible(), true);
  assert.equal(await page.getByRole('button', { name: 'Next Lecture' }).isVisible(), true);
  await page.setViewportSize({ width: 1280, height: 900 });

  const lec1Text = await page.locator('main').innerText();
  assert.equal(/\bSandbox\b/i.test(lec1Text), false, 'Technical jargon "Sandbox" should not appear in Lecture 1');
  assert.equal(/Mark as Studied|Lecture PDF/i.test(await page.getByRole('banner').innerText()), false);

  await page.getByRole('button', { name: 'Full Screen', exact: true }).first().click();
  await page.getByRole('button', { name: 'Exit Full Screen', exact: true }).waitFor();
  await page.getByRole('button', { name: 'Exit Full Screen', exact: true }).click();

  const lec1Quiz = page.getByRole('region', { name: 'Board Exam Knowledge Check' });
  await lec1Quiz.locator('fieldset').first().getByRole('button').first().click();
  await lec1Quiz.getByText(/Correct Answer/).waitFor();

  await page.getByRole('button', { name: 'Choose a lecture, currently Lecture 1 of 25' }).click();
  const drawer = page.getByRole('dialog', { name: 'Choose a lecture' });
  assert.equal(await drawer.getByRole('button', { name: /^LECTURE \d{2}/ }).count(), 25);
  await drawer.getByRole('button', { name: /^LECTURE 10 Health Education & Motivation/ }).click();
  await page.waitForURL(/#lecture-10$/);
  await page.getByRole('heading', { level: 1, name: 'Health Education & Motivation' }).waitFor();
  assert.equal(await page.locator('main h1').count(), 1);
  assert.equal(await page.locator('main p[lang="ar"]').first().isVisible(), true);

  const lec10Text = await page.locator('main').innerText();
  assert.equal(/\bSandbox\b/i.test(lec10Text), false, 'Technical jargon "Sandbox" should not appear in Lecture 10');

  const lec10Quiz = page.getByRole('region', { name: 'Board Exam Knowledge Check' });
  await lec10Quiz.locator('fieldset').first().getByRole('button').first().click();
  await lec10Quiz.getByText(/Clinical Explanation:/).waitFor();

  await page.getByRole('button', { name: 'Search all 25 lectures' }).click();
  const search = page.getByRole('searchbox', { name: 'Search all 25 lectures' });
  await search.fill('Professionally Applied Fluorides');
  const result = page.getByRole('button', { name: /^25 Professionally Applied Fluorides/ });
  await result.waitFor();
  assert.equal(await page.getByRole('dialog', { name: 'Search all 25 lectures' }).getByRole('button', { name: /^25 / }).count(), 1);
  await result.click();
  await page.waitForURL(/#lecture-25$/);
  await page.getByRole('heading', { level: 1, name: 'Professionally Applied Fluorides' }).waitFor();

  await page.getByRole('button', { name: 'View clinical pearls from all 25 lectures' }).click();
  const pearls = page.getByRole('dialog', { name: 'Clinical Pearls & Golden Rules' });
  assert.equal(await pearls.locator('section').count(), 25);
  await pearls.getByRole('button', { name: 'Close', exact: true }).click();

  await page.getByRole('button', { name: 'Switch to light mode' }).click();
  assert.equal(await page.locator('.pd-app').getAttribute('data-theme'), 'light');
  await page.reload();
  assert.equal(await page.locator('.pd-app').getAttribute('data-theme'), 'light');

  await page.getByRole('button', { name: 'Previous Lecture' }).click();
  await page.waitForURL(/#lecture-24$/);
  await page.getByRole('button', { name: 'Next Lecture' }).click();
  await page.waitForURL(/#lecture-25$/);
  assert.deepEqual(pageErrors, []);
});
