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
