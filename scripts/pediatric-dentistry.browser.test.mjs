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

test('Pediatric Dentistry preserves its previous modules and exposes each new lecture in its own tab', { timeout: 240_000 }, async () => {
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

    const tabs = page.getByRole('tablist', { name: 'Pediatric Dentistry lecture tabs' });
    await tabs.waitFor();
    assert.equal(await tabs.getByRole('tab').count(), 24, '10 previous modules and 14 new lecture tabs remain available');
    const originalLecture = tabs.getByRole('tab', { name: /Lec 1.*Mouth & TMJ Exam/ });
    assert.equal(await originalLecture.getAttribute('aria-selected'), 'true');
    await page.getByRole('heading', { name: 'Examination of the Mouth & Other Relevant Structures', exact: true }).waitFor();

    for (const lecture of lectures) {
      const tab = tabs.getByRole('tab', { name: new RegExp(`Lec ${lecture.number}.*${lecture.tab}`) });
      await tab.click();
      await page.getByRole('heading', { name: lecture.title, exact: true }).waitFor();
      assert.equal(await tab.getAttribute('aria-selected'), 'true');

      const pdf = page.getByRole('link', { name: 'Source lecture PDF' });
      const href = await pdf.getAttribute('href');
      assert.equal(href, `./assets/pediatric-lectures/lecture-${lecture.number}-source.pdf`);
      const response = await page.request.get(new URL(href, page.url()).href);
      assert.equal(response.status(), 200);
      assert.equal((await response.body()).subarray(0, 4).toString(), '%PDF');
    }

    assert.deepEqual(errors, [], 'all lecture panels and local assets load without browser errors');
  } finally {
    await page.close();
  }
});
