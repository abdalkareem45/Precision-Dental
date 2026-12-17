import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import test from 'node:test';
import { chromium } from 'playwright';
import { browserOptions, previewPrefix, startPreviewServer } from './preview-server.mjs';

const subjectDirectory = '8666a648e8a3f5a983a00b19e5cc39db2ef0d29c';
const source = new URL('../orthodontics-main/orthodontics-main/', import.meta.url);

async function studioLectures() {
  const { transform } = createRequire(new URL('package.json', source))('esbuild');
  const lectures = [];

  for (let group = 1; group <= 4; group += 1) {
    const file = new URL(`src/lectures/lectures-08-30/src/data/lectures/group${group}.ts`, source);
    const { code } = await transform(await readFile(file, 'utf8'), { loader: 'ts', format: 'esm' });
    const module = await import(`data:text/javascript;base64,${Buffer.from(code).toString('base64')}`);
    lectures.push(...module[`LECTURES_GROUP_${group}`]);
  }

  return lectures.sort((a, b) => a.number - b.number);
}

test('Orthodontics integrates every studio lecture in the unified curriculum with deployed source files but no PDF controls', { timeout: 600_000 }, async () => {
  const lectures = await studioLectures();
  assert.deepEqual(lectures.map(lecture => lecture.number), [
    8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29,
  ]);
  assert.equal(new Set(lectures.map(lecture => lecture.id)).size, lectures.length);

  const server = await startPreviewServer();
  const browser = await chromium.launch({ ...browserOptions, timeout: 20_000 });
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' });
  const page = await context.newPage();
  page.setDefaultTimeout(30_000);
  page.setDefaultNavigationTimeout(30_000);

  const errors = [];
  page.on('pageerror', error => errors.push(error.stack || error.message));
  page.on('response', response => {
    if (new URL(response.url()).origin === server.origin && response.status() >= 400) {
      errors.push(`${response.status()} ${response.url()}`);
    }
  });
  page.on('requestfailed', request => {
    if (new URL(request.url()).origin === server.origin) {
      errors.push(`${request.failure()?.errorText} ${request.url()}`);
    }
  });

  try {
    const subjectUrl = `${server.origin}${previewPrefix}${subjectDirectory}/index.html`;
    await page.goto(`${subjectUrl}#lecture-8`, { waitUntil: 'domcontentloaded' });
    await page.locator('#precision-dental-lecture-shell').waitFor();
    await page.locator('[data-pd-open-drawer]').click();
    assert.equal(await page.locator('[data-pd-lecture-grid] > button').count(), 29);
    assert.equal(await page.locator('.pd-shell-unavailable').count(), 0);
    assert.equal(await page.locator('[data-pd-lecture-grid] > button[data-pd-lecture-number="30"]').count(), 0);
    await page.locator('[data-pd-close-drawer]').click();

    async function chooseLecture(number) {
      const drawer = page.locator('[data-pd-drawer]');
      if (!(await drawer.isVisible())) await page.locator('[data-pd-open-drawer]').click();
      await page.locator(`[data-pd-lecture-grid] > button[data-pd-lecture-number="${number}"]`).click();
    }

    for (const lecture of lectures) {
      await chooseLecture(lecture.number);

      await page.getByRole('heading', { level: 1, name: lecture.title, exact: true }).waitFor();
      assert.match(await page.locator('[data-pd-open-drawer]').innerText(), new RegExp(`Lecture ${String(lecture.number).padStart(2, '0')} of 29`));
      assert.equal(new URL(page.url()).hash, `#lecture-${lecture.number}`);
      assert.equal(await page.title(), `Lecture ${String(lecture.number).padStart(2, '0')}: ${lecture.title} | Precision Dental`);

      const quiz = page.locator('[data-quiz-section]');
      await quiz.getByRole('heading', { name: 'Clinical Concept Check', exact: true }).waitFor();
      const assessmentLabel = quiz.locator('p').first();
      assert.match(await assessmentLabel.innerText(), new RegExp(`^SELF-ASSESSMENT • LECTURE ${String(lecture.number).padStart(2, '0')} • 0/\\d+ ANSWERED$`));
      assert.equal(await quiz.getByRole('button', { name: 'Reset Quiz' }).count(), 1);
      assert.equal(await quiz.getByRole('button', { name: 'Check Answers' }).count(), 1);

      if (lecture.number === 8) {
        await quiz.locator('button[aria-pressed]').first().click();
        assert.match(await assessmentLabel.innerText(), /^SELF-ASSESSMENT • LECTURE 08 • 1\/\d+ ANSWERED$/);
        await quiz.getByRole('button', { name: 'Check Answers' }).click();
        assert.equal(await quiz.getByRole('button', { name: 'Check Answers' }).count(), 0);
        assert.match(await quiz.getByRole('status').innerText(), /Score:/);
        await quiz.getByRole('button', { name: 'Reset Quiz' }).click();
        assert.match(await assessmentLabel.innerText(), /^SELF-ASSESSMENT • LECTURE 08 • 0\/\d+ ANSWERED$/);
      }

      assert.equal(await page.locator('#root a[href*=".pdf"]:visible').count(), 0, `Lecture ${lecture.number}: source PDF actions are hidden`);
      const pdfUrl = new URL(`${previewPrefix}${subjectDirectory}/assets/orthodontics-studio/${lecture.pdfFile}`, server.origin);
      assert.equal(pdfUrl.origin, server.origin);
      assert.ok(pdfUrl.pathname.startsWith(`${previewPrefix}${subjectDirectory}/assets/orthodontics-studio/`));
      const response = await context.request.get(pdfUrl.href);
      assert.equal(response.status(), 200, `Lecture ${lecture.number}: source PDF`);
      assert.equal((await response.body()).subarray(0, 5).toString(), '%PDF-', `Lecture ${lecture.number}: valid PDF header`);
      await response.dispose();
    }

    await page.goto(`${subjectUrl}#lecture-7`, { waitUntil: 'domcontentloaded' });
    await page.getByRole('heading', { level: 2, name: 'Orthodontic Study Models & Analyses', exact: true }).waitFor();
    assert.match(await page.locator('[data-pd-open-drawer]').innerText(), /Lecture 07 of 29/);

    await page.goto(`${subjectUrl}#lecture-22`, { waitUntil: 'domcontentloaded' });
    await page.getByRole('heading', { level: 1, name: lectures.find(lecture => lecture.number === 22).title, exact: true }).waitFor();
    assert.match(await page.locator('[data-pd-open-drawer]').innerText(), /Lecture 22 of 29/);

    await page.goto(subjectUrl, { waitUntil: 'domcontentloaded' });
    const directory = page.locator('[data-subject-lecture-directory="Orthodontics"]');
    await directory.waitFor();
    assert.equal(await directory.locator('[data-subject-lecture-card]').count(), 29);
    assert.equal(await directory.locator('[data-subject-lecture-card]').last().getAttribute('data-lecture-number'), '29');
    assert.equal(await directory.locator('[data-orthodontic-icon]').count(), 29);
    assert.equal(await directory.locator('[data-subject-curriculum-overview]').count(), 1);
    assert.match(await directory.innerText(), /All 29 lectures organized for craniofacial growth, cephalometrics, biomechanics, and clinical treatment planning/);
  } finally {
    await context.close();
    await browser.close();
    await server.close();
  }

  assert.deepEqual(errors, [], 'new lecture tabs must not produce browser errors or failed local requests');
});
