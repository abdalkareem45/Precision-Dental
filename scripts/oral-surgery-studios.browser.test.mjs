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
const subjectDirectory = 'fe3afe4e5c5b6834c6eebbbcda33fefa5ca06160';

async function assertPdf(page, href, fileName) {
  const url = new URL(href, page.url());
  assert.ok(url.pathname.endsWith(fileName));
  const response = await page.request.get(url.href);
  assert.equal(response.status(), 200, `${fileName} responds successfully`);
  assert.equal((await response.body()).subarray(0, 5).toString(), '%PDF-', `${fileName} is a PDF`);
}

test('Oral Surgery Lectures 10–22 remain in the unified curriculum with source PDFs', { timeout: 240_000 }, async t => {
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
  await page.goto(`${server.origin}${previewPrefix}${subjectDirectory}/index.html`);
  await page.locator('#precision-dental-lecture-shell').waitFor();
  async function chooseLecture(number) {
    const directory = page.locator('[data-subject-lecture-directory]');
    if (await directory.isVisible()) {
      await directory.locator(`[data-subject-lecture-card][data-lecture-number="${number}"]`).click();
      return;
    }
    const drawer = page.locator('[data-pd-drawer]');
    if (!(await drawer.isVisible())) await page.locator('[data-pd-open-drawer]').click();
    await page.locator('[data-pd-lecture-grid] > button').nth(number - 1).click();
  }
  for (const lecture of oralSurgeryLectures) {
    await chooseLecture(lecture.number);
    await page.getByRole('heading', { name: lecture.title, exact: true }).waitFor();
    await assertPdf(page, `${server.origin}${previewPrefix}${subjectDirectory}/assets/oral-surgery-10-16/${lecture.pdf}`, lecture.pdf);
  }

  for (const lecture of omfsLectures) {
    await chooseLecture(lecture.number);
    await page.getByRole('heading', { name: lecture.title, exact: true }).waitFor();
    assert.equal(await page.getByText('Precision Dental Palette', { exact: true }).count(), 0, 'developer palette is hidden from student lectures');
    await page.getByRole('region', { name: 'Clinical Anatomy & Pathology' }).waitFor();
    if (lecture.number === 17) {
      await page.locator('#root canvas').first().waitFor({ state: 'visible' });
      const obliquePreset = page.getByRole('button', { name: 'Oblique View', exact: true }).first();
      await obliquePreset.click();
      assert.equal(await obliquePreset.getAttribute('aria-pressed'), 'true');
      const viewportBackground = await page.locator('#root canvas').first().evaluate(canvas => {
        let current = canvas.parentElement;
        while (current) {
          const background = getComputedStyle(current).backgroundColor;
          if (background !== 'rgba(0, 0, 0, 0)' && background !== 'transparent') return background;
          current = current.parentElement;
        }
        return null;
      });
      assert.equal(viewportBackground, 'rgb(6, 16, 41)', 'clinical viewer uses the Deep Navy studio stage');
    }
    const lectureText = await page.locator('#root').innerText();
    assert.doesNotMatch(lectureText, /\bSandbox\s+(?:17|18|19|20|21|22)\.\d+/i, `Lecture ${lecture.number} has no developer sandbox index labels`);
    assert.doesNotMatch(lectureText, /Interactive\s+[23]D\s*&/i, `Lecture ${lecture.number} has no technical simulator banner`);
    await assertPdf(page, `${server.origin}${previewPrefix}${subjectDirectory}/assets/omfs-17-22/${lecture.pdf}`, lecture.pdf);
  }
  assert.deepEqual(errors, [], 'Added studios load without browser or asset errors');
});
