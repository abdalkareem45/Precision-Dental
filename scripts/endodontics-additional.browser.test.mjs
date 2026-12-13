import assert from 'node:assert/strict';
import { access } from 'node:fs/promises';
import test from 'node:test';
import { chromium } from 'playwright';
import { browserOptions, previewPrefix, startPreviewServer } from './preview-server.mjs';

const expectedLectures = [
  { number: 10, title: 'Restoration of Endodontically Treated Teeth', pdf: 'endo_10_65a2396e.pdf' },
  { number: 11, title: 'Endodontic-Periodontal Relation', pdf: 'endo_11_22d06132.pdf' },
  { number: 12, title: 'Microbiology in Endodontics', pdf: 'micro_lec_12_endo_bdc4d217.pdf' },
  { number: 13, title: 'Tooth Discoloration and Bleaching', pdf: 'endo_13_e634a21f.pdf' },
];

test('Endodontics Lectures 10–13 have individual tabs and deployed source files without PDF controls', { timeout: 180_000 }, async t => {
  await access(new URL('../_site/endo-1-main/index.html', import.meta.url)).catch(error => {
    throw new Error('Run the full Pages build first: _site/endo-1-main/index.html is required', { cause: error });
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

  await page.goto(`${server.origin}${previewPrefix}endo-1-main/index.html`);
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
  for (const lecture of expectedLectures) {
    await chooseLecture(lecture.number);
    await page.getByRole('heading', { name: lecture.title, exact: true }).waitFor();

    assert.equal(await page.locator('#root a[href*=".pdf"]:visible').count(), 0, 'Lecture views expose no source PDF actions');
    const pdfUrl = new URL(`${previewPrefix}endo-1-main/assets/endo-studio/aistudio/${lecture.pdf}`, server.origin);
    assert.ok(pdfUrl.pathname.endsWith(`/assets/endo-studio/aistudio/${lecture.pdf}`));
    const response = await page.request.get(pdfUrl.href);
    assert.equal(response.status(), 200, `Lecture ${lecture.number} PDF responds successfully`);
    assert.equal((await response.body()).subarray(0, 5).toString(), '%PDF-', `Lecture ${lecture.number} is a PDF`);
  }
  assert.deepEqual(errors, [], 'New lecture views load without browser or asset errors');
});
