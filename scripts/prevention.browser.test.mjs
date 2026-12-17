import assert from 'node:assert/strict';
import test from 'node:test';
import { chromium } from 'playwright';
import { browserOptions, previewPrefix, startPreviewServer } from './preview-server.mjs';

const moduleDirectory = 'prevention-main';

const assertStudentTitlesAreClean = async page => {
  const visibleTitles = (await page.locator('main h1, main h2, main h3, main h4, main h5, main h6, main [role="tab"], main [data-module-title], main [data-module-badge]').allTextContents()).join(' ');
  assert.doesNotMatch(visibleTitles, /\b(?:3D|2D|Sandboxes?)\b/i, 'student-facing module titles and tabs omit implementation jargon');
};

const assertUnifiedLecturePresentation = async (page, lectureNumber) => {
  const number = String(lectureNumber).padStart(2, '0');
  const mainText = await page.locator('main').innerText();
  const appText = await page.locator('.pd-app').innerText();
  assert.match(mainText, new RegExp(`5TH-YEAR CURRICULUM\\s*•\\s*PREVENTIVE DENTISTRY\\s*•\\s*LECTURE\\s*${number}`, 'i'));
  assert.equal(await page.getByRole('region', { name: 'Clinical Anatomy & Preventive Models' }).count(), 1);
  assert.equal(await page.getByRole('region', { name: 'Clinical Case & Diagnostic Labs' }).count(), 1);
  assert.match(mainText, new RegExp(`SELF-ASSESSMENT\\s*•\\s*LECTURE\\s*${number}\\s*•\\s*0/3 ANSWERED`, 'i'));
  assert.equal(await page.getByRole('region', { name: 'Clinical Concept Check' }).count(), 1);
  assert.equal(await page.locator('#section-core-concepts details[open], #section-core-concepts button[aria-expanded="true"]').count(), 0);
  assert.equal(await page.getByRole('navigation', { name: 'Lecture progress roadmap' }).count(), 0);
  assert.doesNotMatch(appText, /Prof(?:essor)?\.?\s*Dr\.|College of Dentistry, University of Baghdad|Read Full PDF Lecture|Complete Note Text|Source Notes|Lecture Source Material|\bSource\s*(?:Material|Notes|Reference)?\b|\(\s*(?:Lect|Lecture)\s*\d+[^)]*\)|pp\.\s*\d+/i);
  assert.doesNotMatch(appText, /\b(?:2D|3D)\b/i);
  assert.equal(await page.getByRole('button', { name: /PDF|Complete Note Text|Procedures & Protocols/i }).count(), 0);
  assert.equal(await page.getByRole('button', { name: `Choose a lecture, currently Lecture ${number} of 25` }).count(), 1);
};

test('Preventive Dentistry navigates all 25 lectures and keeps a permanent dark theme', { timeout: 120_000 }, async t => {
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
  await assertUnifiedLecturePresentation(page, 1);
  assert.match(await page.title(), /^Lecture 01:/);
  assert.equal(await page.locator('.pd-app').getAttribute('data-theme'), 'dark');
  assert.equal(await page.getByRole('button', { name: /Switch to (light|dark) mode/ }).count(), 0, 'the permanent dark theme has no toggle');
  const themeColors = await page.locator('.pd-app').evaluate(app => {
    const card = app.querySelector('main > header');
    const viewport = app.querySelector('[data-pd-viewport]');
    const defaultButton = app.querySelector('[data-pd-controls-target] button[aria-pressed="false"]');
    return {
      page: getComputedStyle(app).backgroundColor,
      card: card ? getComputedStyle(card).backgroundColor : null,
      viewport: viewport ? getComputedStyle(viewport).backgroundImage : null,
      defaultButton: defaultButton ? getComputedStyle(defaultButton).backgroundColor : null,
      defaultButtonText: defaultButton ? getComputedStyle(defaultButton).color : null,
    };
  });
  assert.equal(themeColors.page, 'rgb(11, 31, 77)');
  assert.equal(themeColors.card, 'rgb(7, 20, 51)');
  assert.match(themeColors.viewport, /^radial-gradient\(circle at 50% 42%/);
  assert.match(themeColors.viewport, /rgb\(22, 47, 107\).*rgb\(9, 24, 59\).*rgb\(6, 16, 41\)/);
  assert.equal(themeColors.defaultButton, 'rgb(7, 20, 51)');
  assert.equal(themeColors.defaultButtonText, 'rgb(250, 248, 243)');
  assert.equal(await page.locator('.pd-shell-global-footer').count(), 1);
  await assertStudentTitlesAreClean(page);
  assert.equal(await page.locator('main p[lang="ar"]').first().isVisible(), true);
  assert.equal(await page.getByRole('navigation', { name: 'Lecture progress roadmap' }).count(), 0);

  const rotationButton = page.getByRole('button', { name: 'Toggle model rotation' });
  await rotationButton.click();
  assert.equal(await rotationButton.getAttribute('aria-pressed'), 'true');
  await page.waitForFunction(button => getComputedStyle(button).backgroundColor === 'rgb(201, 162, 75)', await rotationButton.elementHandle());
  assert.equal(await rotationButton.evaluate(button => getComputedStyle(button).backgroundColor), 'rgb(201, 162, 75)');
  assert.equal(await rotationButton.evaluate(button => getComputedStyle(button).color), 'rgb(11, 31, 77)');

  await page.setViewportSize({ width: 390, height: 844 });
  assert.equal(await page.getByRole('button', { name: 'Choose a lecture, currently Lecture 01 of 25' }).isVisible(), true);
  assert.equal(await page.getByRole('button', { name: 'Previous Lecture' }).isVisible(), true);
  assert.equal(await page.getByRole('button', { name: 'Next Lecture' }).isVisible(), true);
  await page.setViewportSize({ width: 1280, height: 900 });

  await page.getByRole('button', { name: 'Next Lecture' }).click();
  await page.waitForURL(/#lecture-2$/);
  await page.getByRole('heading', { level: 1, name: /Dental Sealants/ }).waitFor();
  await assertUnifiedLecturePresentation(page, 2);
  await page.mouse.move(8, 8);
  const defaultFissure = page.getByRole('button', { name: /^V-Type/ });
  const selectedFissure = page.getByRole('button', { name: /^I-Type/ });
  assert.equal(await defaultFissure.getAttribute('aria-pressed'), 'false');
  assert.equal(await selectedFissure.getAttribute('aria-pressed'), 'true');
  const defaultFissureStyle = await defaultFissure.evaluate(button => ({
    background: getComputedStyle(button).backgroundColor,
    className: button.className,
    inLectureMain: Boolean(button.closest('main')),
    theme: button.closest('.pd-app')?.getAttribute('data-theme'),
  }));
  assert.equal(defaultFissureStyle.background, 'rgb(7, 20, 51)', JSON.stringify(defaultFissureStyle));
  assert.equal(await selectedFissure.evaluate(button => getComputedStyle(button).backgroundColor), 'rgb(201, 162, 75)');
  await defaultFissure.click();
  assert.equal(await defaultFissure.getAttribute('aria-pressed'), 'true');
  await page.waitForFunction(button => getComputedStyle(button).backgroundColor === 'rgb(201, 162, 75)', await defaultFissure.elementHandle());
  assert.equal(await defaultFissure.evaluate(button => getComputedStyle(button).color), 'rgb(11, 31, 77)');
  await page.getByRole('button', { name: 'Previous Lecture' }).click();
  await page.waitForURL(/#lecture-1$/);

  const lec1Text = await page.locator('main').innerText();
  assert.equal(/\bSandbox\b/i.test(lec1Text), false, 'Technical jargon "Sandbox" should not appear in Lecture 1');
  assert.equal(/Mark as Studied|Lecture PDF/i.test(await page.getByRole('banner').innerText()), false);

  const lec1Quiz = page.getByRole('region', { name: 'Clinical Concept Check' });
  for (const fieldset of await lec1Quiz.locator('fieldset').all()) {
    await fieldset.getByRole('button').first().click();
  }
  await lec1Quiz.getByRole('button', { name: 'Check Answers' }).click();
  const answerResults = lec1Quiz.getByText(/Correct Answer/);
  await answerResults.first().waitFor();
  assert.equal(await answerResults.count(), 3);

  await page.getByRole('button', { name: 'Choose a lecture, currently Lecture 01 of 25' }).click();
  const drawer = page.getByRole('dialog', { name: 'Choose a lecture' });
  assert.equal(await drawer.getByRole('button', { name: /^LECTURE\s?\d{2}/i }).count(), 25);
  await drawer.getByRole('button', { name: /^LECTURE\s?03/i }).click();
  await page.waitForURL(/#lecture-3$/);
  await page.locator('main h1').waitFor();
  await assertUnifiedLecturePresentation(page, 3);
  const infectedLayer = page.getByRole('button', { name: /1\. Outer Infected Layer/ });
  assert.equal(await infectedLayer.getAttribute('aria-pressed'), 'true');
  await page.waitForFunction(button => getComputedStyle(button).backgroundColor === 'rgb(201, 162, 75)', await infectedLayer.elementHandle());
  const insetDiagnosisPanel = page.locator('main div[class~="bg-white"]').first();
  await page.waitForFunction(panel => getComputedStyle(panel).backgroundColor === 'rgb(7, 20, 51)', await insetDiagnosisPanel.elementHandle());

  await page.getByRole('button', { name: 'Choose a lecture, currently Lecture 03 of 25' }).click();
  await drawer.getByRole('button', { name: /^LECTURE\s?10\s?Health Education & Motivation/i }).click();
  await page.waitForURL(/#lecture-10$/);
  await page.getByRole('heading', { level: 1, name: 'Health Education & Motivation' }).waitFor();
  await assertUnifiedLecturePresentation(page, 10);
  await assertStudentTitlesAreClean(page);
  assert.equal(await page.locator('main h1').count(), 1);
  assert.equal(await page.locator('main p[lang="ar"]').first().isVisible(), true);

  const lec10Text = await page.locator('main').innerText();
  assert.equal(/\bSandbox\b/i.test(lec10Text), false, 'Technical jargon "Sandbox" should not appear in Lecture 10');

  const lec10Quiz = page.getByRole('region', { name: 'Clinical Concept Check' });
  for (const fieldset of await lec10Quiz.locator('fieldset').all()) {
    await fieldset.getByRole('button').first().click();
  }
  await lec10Quiz.getByRole('button', { name: 'Check Answers' }).click();
  const lec10Explanations = lec10Quiz.getByText(/Clinical Explanation:/);
  await lec10Explanations.first().waitFor();
  assert.equal(await lec10Explanations.count(), 3);

  await page.getByRole('button', { name: 'Search all 25 lectures' }).click();
  const search = page.getByRole('searchbox', { name: 'Search all 25 lectures' });
  await search.fill('Professionally Applied Fluorides');
  const result = page.getByRole('button', { name: /^25 Professionally Applied Fluorides/ });
  await result.waitFor();
  assert.equal(await page.getByRole('dialog', { name: 'Search all 25 lectures' }).getByRole('button', { name: /^25 / }).count(), 1);
  await result.click();
  await page.waitForURL(/#lecture-25$/);
  await page.getByRole('heading', { level: 1, name: 'Professionally Applied Fluorides' }).waitFor();
  await assertUnifiedLecturePresentation(page, 25);
  await assertStudentTitlesAreClean(page);

  await page.getByRole('button', { name: 'All Lectures' }).click();
  const directory = page.locator('[data-subject-lecture-directory="Preventive Dentistry"]');
  const directoryCards = directory.locator('[data-subject-lecture-card]');
  assert.equal(await directoryCards.count(), 25);
  const directoryBadges = await directory.locator('[data-lecture-badge]').allTextContents();
  assert.equal(directoryBadges.length, 25);
  directoryBadges.forEach((badge, index) => {
    assert.equal(badge, `LECTURE ${String(index + 1).padStart(2, '0')}`);
  });
  assert.equal(await directoryCards.nth(24).getAttribute('data-lecture-number'), '25');
  assert.equal(await directory.locator('a').count(), 26);
  assert.equal(await directory.locator('[data-subject-curriculum-overview]').count(), 1);
  await directoryCards.nth(24).click();
  await page.waitForURL(/#lecture-25$/);

  await page.getByRole('button', { name: 'View clinical pearls from all 25 lectures' }).click();
  const pearls = page.getByRole('dialog', { name: 'Clinical Pearls & Golden Rules' });
  assert.equal(await pearls.locator('section').count(), 25);
  await pearls.getByRole('button', { name: 'Close', exact: true }).click();

  await page.reload();
  assert.equal(await page.locator('.pd-app').getAttribute('data-theme'), 'dark');

  await page.getByRole('button', { name: 'Previous Lecture' }).click();
  await page.waitForURL(/#lecture-24$/);
  await page.getByRole('button', { name: 'Next Lecture' }).click();
  await page.waitForURL(/#lecture-25$/);
  assert.deepEqual(pageErrors, []);
});
