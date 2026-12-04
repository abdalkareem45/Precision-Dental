import assert from 'node:assert/strict';
import { access } from 'node:fs/promises';
import test from 'node:test';
import { chromium } from 'playwright';
import { browserOptions, previewPrefix, startPreviewServer } from './preview-server.mjs';

const oralSurgeryLectures = [
  { number: 10, title: 'Laser and Cryosurgery in Oral & Maxillofacial Surgery', pdf: 'Laser_lec_10_2a20dc30.pdf' },
  { number: 11, title: 'Odontogenic Diseases of the Maxillary Sinus', pdf: 'Odontogenic_Diseases_lec_11_bb5c335d.pdf' },
  { number: 12, title: 'Oral Cancer: Diagnosis, Staging & Treatment Planning', pdf: 'oral_cancer_12_641813c2.pdf' },
  { number: 13, title: 'Oral Cancer Management: Surgery, Radiation, Chemotherapy & Neck Dissection', pdf: 'oral_cancer_2_lec_13_5864a136.pdf' },
  { number: 14, title: 'Dental Implantology: Advanced Placement, Augmentation & Zygomatic Concepts', pdf: 'dental_implant_lec_14_79ae178e.pdf' },
  { number: 15, title: 'Principles of Reconstructive Surgery of Jaw Defects (Part 1)', pdf: 'Principles_of_reconstructive_lec_15_72aeccf0.pdf' },
  { number: 16, title: 'Principles of Reconstructive Surgery: Surgical Principles, Maxilla, Flaps & VSP', pdf: 'Principles_of_reconstructive_surgery_2_lec_16_94033353.pdf' },
];
const omfsLectures = [
  { number: 17, title: 'Vascular Anomalies of the Head & Neck', pdf: 'Vascular_Anomalies_lec_17_b6946538.pdf' },
  { number: 18, title: 'Management of Temporomandibular Disorders', pdf: 'lec_18_91bffb56.pdf' },
  { number: 19, title: 'Cleft Lip and Palate Reconstruction', pdf: 'lec_19_351ece34.pdf' },
  { number: 20, title: 'Salivary Gland Diseases & Surgical Management', pdf: 'lec_20_cfbb4a83.pdf' },
  { number: 21, title: 'Odontogenic Tumors & Surgical Margin Strategy', pdf: 'lec_21_d1244ac9.pdf' },
  { number: 22, title: 'Non-Odontogenic Tumors of the Jaws', pdf: 'lec_22_ba98fd5a.pdf' },
];

async function assertPdf(page, href, fileName) {
  const url = new URL(href, page.url());
  assert.ok(url.pathname.endsWith(fileName));
  const response = await page.request.get(url.href);
  assert.equal(response.status(), 200, `${fileName} responds successfully`);
  assert.equal((await response.body()).subarray(0, 5).toString(), '%PDF-', `${fileName} is a PDF`);
}

test('Oral Surgery Lectures 10–22 remain separate tabs with source PDFs', { timeout: 240_000 }, async t => {
  await access(new URL('../_site/fe3afe4e5c5b6834c6eebbbcda33fefa5ca06160/index.html', import.meta.url)).catch(error => {
    throw new Error('Run the full Pages build first: the Oral Surgery production page is required', { cause: error });
  });
  const server = await startPreviewServer();
  let browser;
  t.after(async () => {
    try { await browser?.close(); } finally { await server.close(); }
  });
  browser = await chromium.launch({ ...browserOptions, timeout: 20_000 });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('response', response => {
    if (response.url().startsWith(server.origin) && response.status() >= 400) {
      errors.push(`${response.status()} ${response.url()}`);
    }
  });
  const collectionPicker = page.getByRole('group', { name: 'Choose an Oral Surgery lecture collection' });

  await page.goto(`${server.origin}${previewPrefix}fe3afe4e5c5b6834c6eebbbcda33fefa5ca06160/index.html`);
  await collectionPicker.getByRole('button', { name: /Oral Surgery 10–16/ }).click();
  const oralTabs = page.getByRole('navigation', { name: 'Oral Surgery Lectures' });
  await oralTabs.waitFor();
  for (const lecture of oralSurgeryLectures) {
    const tab = oralTabs.getByRole('button', { name: new RegExp(`Lec ${lecture.number}(?:\\s|·)`) });
    assert.equal(await tab.count(), 1, `Lecture ${lecture.number} has one navigation tab`);
    await tab.click();
    await page.getByRole('heading', { name: lecture.title, exact: true }).waitFor();
    if (lecture.pdf) {
      const sourcePdf = page.getByRole('link', { name: `Source PDF · Lecture ${lecture.number}`, exact: true });
      await assertPdf(page, await sourcePdf.getAttribute('href'), lecture.pdf);
    }
  }

  await collectionPicker.getByRole('button', { name: /Oral & Maxillofacial Surgery/ }).click();
  const omfsTabs = page.getByRole('tablist', { name: 'Oral and Maxillofacial Surgery Lectures' });
  await omfsTabs.waitFor();
  for (const lecture of omfsLectures) {
    const tab = omfsTabs.getByRole('tab', { name: new RegExp(`Lec ${lecture.number}`) });
    assert.equal(await tab.count(), 1, `Lecture ${lecture.number} has one navigation tab`);
    await tab.click();
    await page.getByRole('heading', { name: lecture.title, exact: true }).waitFor();
    const sourcePdf = page.getByRole('link', { name: `Source PDF · Lecture ${lecture.number}`, exact: true });
    await assertPdf(page, await sourcePdf.getAttribute('href'), lecture.pdf);
  }
  assert.deepEqual(errors, [], 'Added studios load without browser or asset errors');
});
