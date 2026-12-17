import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { chromium } from 'playwright';
import { browserOptions, previewPrefix, startPreviewServer } from './preview-server.mjs';

const publicDirectory = '40b5e7081aa8886e9b639e3dff92927c51b00497';
const lectures = [
  { number: 12, tab: 'Disturbances I', title: 'Acquired & Developmental Disturbances of Teeth & Oral Structures' },
  { number: 13, tab: 'Disturbances II', title: 'Inherited Dental Defects, Agenesis, Discoloration & Tongue Anomalies' },
  { number: 14, tab: 'Behavior: Child Cooperation', title: 'Classifying Children’s Cooperative Behavior & Clinical Communication' },
  { number: 15, tab: 'Behavior: Management Techniques', title: 'Non-Pharmacological Children’s Management Techniques' },
  { number: 16, tab: 'Pharmacologic Management I', title: 'Pharmacologic Management I: Pre-Op Assessment, ASA & Routes of Administration' },
  { number: 17, tab: 'Pharmacologic Management II', title: 'Pharmacologic Management II: Sedative Agents, N2O-O2 & Hospital Dentistry' },
  { number: 18, tab: 'Pediatric Gingivitis I', title: 'Gingivitis & Acute Gingival Infections in Children' },
  { number: 19, tab: 'Pediatric Gingivitis II', title: 'Chronic Gingivitis, Drug-Induced Enlargements & Aggressive Periodontitis' },
  { number: 20, tab: 'Periodontitis & Frenum', title: 'Localized Aggressive Periodontitis, Systemic Syndromes & Frenum Anomalies' },
  { number: 21, tab: 'Special Health Care Needs I', title: 'Special Health Care Needs I: Dental Home, Radiographs, Prevention & Stabilization' },
  { number: 22, tab: 'Special Health Care Needs II', title: 'Special Health Care Needs II: Intellectual Disability, Down, Fragile X, ASD & Cerebral Palsy' },
  { number: 23, tab: 'Advances: Caries & Preparation', title: 'Advances in Caries Diagnosis & Minimally Invasive Cavity Preparation' },
  { number: 24, tab: 'Advances: Endodontics & Anesthesia', title: 'Advances in Pediatric Endodontics & Modern Painless Local Anesthesia' },
  { number: 25, tab: 'Advances: Restorative & Surgery', title: 'Advances in Bioactive Restoratives, Piezo Surgery, SDF & Nanodentistry' },
];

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

test('Pediatric Dentistry preserves its modules and exposes the 22 available lectures', { timeout: 240_000 }, async () => {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('response', (response) => {
    if (response.url().startsWith(server.origin) && response.status() >= 400) {
      errors.push(`${response.status()} ${response.url()}`);
    }
  });

  try {
    await page.goto(`${server.origin}${previewPrefix}${publicDirectory}/index.html`, {
      waitUntil: 'domcontentloaded',
    });

    await page.locator('#precision-dental-lecture-shell').waitFor();
    const directoryCards = page.locator('[data-subject-lecture-card]');
    assert.equal(await directoryCards.count(), 22, 'The entry directory contains only lectures with source modules');
    assert.equal(await page.locator('[data-subject-curriculum-overview]').count(), 1);
    assert.match(await page.locator('[data-subject-lecture-directory]').innerText(), /child behavior management, dental trauma, pulp therapy, and preventive care/i);
    assert.equal(await directoryCards.first().locator('[data-lecture-badge]').innerText(), 'LECTURE 01');
    assert.deepEqual(await directoryCards.evaluateAll(cards => cards.map(card => Number(card.getAttribute('data-lecture-number')))), [1, 2, 3, ...Array.from({ length: 19 }, (_, index) => index + 7)]);
    assert.equal(await page.locator('[data-subject-lecture-card] [data-lecture-open]').filter({ hasText: 'Module In Preparation' }).count(), 0);
    await directoryCards.first().click();
    await page.waitForURL(/#lecture-1$/);
    await page.locator('[data-pd-open-drawer]').click();
    assert.equal(await page.locator('[data-pd-lecture-grid] > button').count(), 22);
    assert.equal(await page.locator('.pd-shell-unavailable').count(), 0);
    for (const number of [4, 5, 6]) {
      assert.equal(await page.locator(`[data-pd-lecture-grid] > button[data-pd-lecture-number="${number}"]`).count(), 0);
    }
    assert.equal(await page.locator('[data-pd-tools-section] .pd-shell-lecture').count(), 4);
    assert.equal(await page.locator('[data-pd-lecture-grid] > button').first().getAttribute('aria-current'), 'page');
    await page.locator('[data-pd-close-drawer]').click();
    await page.getByRole('heading', { name: 'Examination of the Mouth & Other Relevant Structures', exact: true }).waitFor();

    for (const lecture of lectures) {
      const drawer = page.locator('[data-pd-drawer]');
      if (!(await drawer.isVisible())) await page.locator('[data-pd-open-drawer]').click();
      await page.locator(`[data-pd-lecture-grid] > button[data-pd-lecture-number="${lecture.number}"]`).click();
      await page.getByRole('heading', { name: lecture.title, exact: true }).waitFor();
      assert.match(await page.locator('[data-pd-open-drawer]').innerText(), new RegExp(`Lecture ${String(lecture.number).padStart(2, '0')} of 22`));

      assert.equal(await page.locator('#root a[href*=".pdf"]:visible').count(), 0, 'Source PDF actions are hidden from lecture views');
      const sourceUrl = new URL(`./assets/pediatric-lectures/lecture-${lecture.number}-source.pdf`, page.url());
      const response = await page.request.get(sourceUrl.href);
      assert.equal(response.status(), 200);
      assert.equal((await response.body()).subarray(0, 4).toString(), '%PDF');
    }

    for (const number of [4, 5, 6]) {
      await page.goto(`${server.origin}${previewPrefix}${publicDirectory}/index.html#lecture-${number}`, {
        waitUntil: 'domcontentloaded',
      });
      await page.locator('[data-subject-lecture-directory]').waitFor();
      assert.equal(await page.locator('.pd-shell-unavailable').count(), 0, `Removed Lecture ${number} hashes return to the directory`);
    }

    assert.deepEqual(errors, [], 'all lecture panels and local assets load without browser errors');
  } finally {
    await page.close();
  }
});

test('Pediatric lecture views use the unified clinical shell, readable stages, and self-assessment', { timeout: 90_000 }, async () => {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  try {
    await page.goto(`${server.origin}${previewPrefix}${publicDirectory}/index.html#lecture-1`, {
      waitUntil: 'domcontentloaded',
    });
    await page.getByRole('heading', { name: 'Examination of the Mouth & Other Relevant Structures', exact: true }).waitFor();

    assert.equal(await page.getByRole('heading', { name: 'Timing of First Dental Examination:' }).isVisible(), true);
    assert.equal(await page.getByText(/SELF-ASSESSMENT • LECTURE 01 • 0\/3 ANSWERED/).count(), 1);
    assert.equal(await page.getByRole('button', { name: 'Check Answers' }).count(), 1);
    assert.equal(await page.getByText('Learning Objectives', { exact: true }).count(), 1);

    const sectionNavigation = page.getByRole('navigation', { name: 'Lecture section navigation' });
    assert.equal(await sectionNavigation.getByRole('button').count(), 4);
    await sectionNavigation.getByRole('button').nth(1).click();
    await page.waitForFunction(() => window.scrollY > 0);
    assert.equal(await page.locator('.pediatric-curriculum__main').evaluate((element) => getComputedStyle(element).maxWidth), '1200px');

    await page.goto(`${server.origin}${previewPrefix}${publicDirectory}/index.html#lecture-12`, {
      waitUntil: 'domcontentloaded',
    });
    await page.getByRole('heading', { name: 'Acquired & Developmental Disturbances of Teeth & Oral Structures', exact: true }).waitFor();
    const pageText = await page.locator('#root').innerText();
    assert.doesNotMatch(pageText, /Prof\. Dr\.|Baghdad College of Dentistry|Source lecture PDF|\b2D\b|\b3D\b|\(Lec\s*\d+\s*(?:p\.?|page)\s*\d+/i);
    assert.equal(await page.locator('#root a[href*=".pdf"]:visible').count(), 0);
    assert.equal(await page.getByText(/SELF-ASSESSMENT • LECTURE 12 • 0\/3 ANSWERED/).count(), 1);
    assert.equal(await page.locator('#pediatric-section-anatomy').count(), 1);
    assert.equal(await page.locator('#pediatric-section-cases').count(), 1);

    const laterNavigation = page.getByRole('navigation', { name: 'Lecture section navigation' });
    assert.equal(await laterNavigation.getByRole('button').count(), 4);
    const buttonColors = await laterNavigation.getByRole('button').evaluateAll((buttons) => buttons.map((button) => ({
      background: getComputedStyle(button).backgroundColor,
      color: getComputedStyle(button).color,
    })));
    assert.deepEqual(buttonColors[0], { background: 'rgb(201, 162, 75)', color: 'rgb(11, 31, 77)' });
    assert.deepEqual(buttonColors[1], { background: 'rgb(7, 20, 51)', color: 'rgb(250, 248, 243)' });
    await laterNavigation.getByRole('button').nth(3).click();
    await page.waitForFunction(() => document.activeElement?.id === 'pediatric-section-assessment');

    const stage = page.locator('[data-pediatric-sandbox-stage]').first();
    assert.match(await stage.evaluate((element) => getComputedStyle(element).backgroundImage), /radial-gradient/);
  } finally {
    await page.close();
  }
});
