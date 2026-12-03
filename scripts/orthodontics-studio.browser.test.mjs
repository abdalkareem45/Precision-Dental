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

test('Orthodontics integrates every studio lecture with its own tab and source PDF', { timeout: 240_000 }, async () => {
  const lectures = await studioLectures();
  assert.deepEqual(lectures.map(lecture => lecture.number), [
    8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 23, 24, 25, 26, 27, 28, 29, 30,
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
    const navigation = page.getByRole('navigation', { name: 'Orthodontics lectures and tools', exact: true });
    await navigation.waitFor();
    assert.equal(await navigation.getByRole('link', { name: /^Lec / }).count(), 28, 'previous lecture links remain alongside all 22 studio lectures');
    assert.equal(await navigation.getByRole('link', { name: 'Lec 1 & 2: History & Exam', exact: true }).count(), 1);
    assert.equal(await navigation.getByRole('link', { name: 'Lec 7: Orthodontic Study Models & Analyses', exact: true }).count(), 1);

    for (const lecture of lectures) {
      const tab = navigation.getByRole('link', { name: `Lec ${lecture.number}: ${lecture.title}`, exact: true });
      assert.equal(await tab.getAttribute('href'), `#lecture-${lecture.number}`);
      await tab.click();

      await page.getByRole('heading', { level: 1, name: lecture.title, exact: true }).waitFor();
      assert.equal(await tab.getAttribute('aria-current'), 'page');
      assert.equal(new URL(page.url()).hash, `#lecture-${lecture.number}`);
      assert.equal(await page.title(), `Lecture ${lecture.number}: ${lecture.title} | Precision Dental`);

      const pdf = page.getByRole('link', { name: `Source PDF (${lecture.pdfFile})`, exact: true });
      const pdfUrl = new URL(await pdf.getAttribute('href'), page.url());
      assert.equal(pdfUrl.origin, server.origin);
      assert.ok(pdfUrl.pathname.startsWith(`${previewPrefix}${subjectDirectory}/assets/orthodontics-studio/`));
      const response = await context.request.get(pdfUrl.href);
      assert.equal(response.status(), 200, `Lecture ${lecture.number}: source PDF`);
      assert.equal((await response.body()).subarray(0, 5).toString(), '%PDF-', `Lecture ${lecture.number}: valid PDF header`);
      await response.dispose();
    }

    await page.goto(`${subjectUrl}#lecture-7`, { waitUntil: 'domcontentloaded' });
    await page.getByRole('heading', { level: 2, name: 'Lecture 7: Orthodontic Study Models & Analyses', exact: true }).waitFor();
    assert.equal(await navigation.getByRole('link', { name: 'Lec 7: Orthodontic Study Models & Analyses', exact: true }).getAttribute('aria-current'), 'page');
  } finally {
    await context.close();
    await browser.close();
    await server.close();
  }

  assert.deepEqual(errors, [], 'new lecture tabs must not produce browser errors or failed local requests');
});
