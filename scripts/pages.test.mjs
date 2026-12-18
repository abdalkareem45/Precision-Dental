import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import test from 'node:test';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

const root = fileURLToPath(new URL('../', import.meta.url));
const modules = JSON.parse(await readFile(path.join(root, 'scripts/modules.json'), 'utf8'));
const subjects = JSON.parse(await readFile(path.join(root, 'subjects.json'), 'utf8'));
const visibleModules = modules.filter(module => module.includeInLanding !== false);
const launcher = await readFile(path.join(root, 'lunch.js'), 'utf8');
const subject = await readFile(path.join(root, 'subject.html'), 'utf8');
const redirectScript = subject.match(/<script>([\s\S]*?)<\/script>/)[1];
const escapeHtml = value => String(value)
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;')
  .replaceAll("'", '&#39;');

function redirect(id) {
  let destination;
  const status = { textContent: '' };
  vm.runInNewContext(redirectScript, {
    URL, URLSearchParams,
    document: { getElementById: () => status },
    window: { location: {
      search: `?id=${encodeURIComponent(id)}`,
      href: 'https://example.github.io/precision-dental/subject.html',
      replace: value => { destination = value; }
    } }
  });
  return { destination, status };
}

test('homepage source reserves a static subject-card slot and loads enhancements', async () => {
  const html = await readFile(path.join(root, 'index.html'), 'utf8');
  assert.match(html, /<script src="\.\/lunch\.js"><\/script>\s*<script src="\.\/theme\.js"><\/script>/);
  assert.match(html, /href="\.\/brand-mark\.svg"/);
  assert.match(html, /CURRICULUM OVERVIEW/);
  assert.match(html, /All 197 lectures/);
  assert.equal(html.split('<!-- SUBJECT_CARDS -->').length, 2);
});

test('subject catalogue has nine subjects, unique slugs, and 197 lectures', () => {
  assert.equal(subjects.length, 9);
  assert.equal(subjects.reduce((sum, item) => sum + item.lectures, 0), 197);
  assert.equal(subjects.find(item => item.slug === 'pediatric-dentistry').lectures, 22);
  assert.equal(new Set(subjects.map(item => item.slug)).size, subjects.length);
  assert.equal(subjects.length, visibleModules.length);
});

test('homepage search filters static cards and announces result counts', () => {
  const cards = [
    { textContent: 'Oral Surgery Facial trauma', hidden: false },
    { textContent: 'Endodontics Root canal', hidden: false }
  ];
  const listeners = {};
  const input = {
    value: '',
    addEventListener: (name, callback) => { listeners[name] = callback; }
  };
  const status = { textContent: '' };
  const emptyState = { hidden: true };
  const elements = { 'subject-search': input, 'search-status': status, 'no-results': emptyState };

  vm.runInNewContext(launcher, {
    document: {
      getElementById: id => elements[id],
      querySelectorAll: selector => selector === '.subject-card' ? cards : []
    }
  });

  input.value = 'trauma';
  listeners.input();
  assert.equal(cards[0].hidden, false);
  assert.equal(cards[1].hidden, true);
  assert.equal(status.textContent, '1 subject found');
  assert.equal(emptyState.hidden, true);

  input.value = 'not a subject';
  listeners.input();
  assert.equal(status.textContent, '0 subjects found');
  assert.equal(emptyState.hidden, false);
});

test('legacy subject links preserve the GitHub Pages repository prefix', () => {
  for (const module of visibleModules) {
    assert.equal(redirect(module.directory).destination,
      `https://example.github.io/precision-dental/${module.directory}/index.html`);
  }
});

test('invalid subject IDs cannot redirect outside the site', () => {
  for (const id of ['', '../private', 'https://evil.example', '//evil.example', 'unknown']) {
    const result = redirect(id);
    assert.equal(result.destination, undefined);
    assert.match(result.status.textContent, /Unknown or missing/);
  }
});

test('production homepage exposes all subject details and direct app routes in HTML', async () => {
  const site = path.join(root, '_site');
  const html = await readFile(path.join(site, 'index.html'), 'utf8');
  assert.ok(html.includes('Complete coverage of all 9 subjects and 197 lectures—organized into clear clinical topics, interactive case labs, and focused exam resources.'));
  assert.doesNotMatch(html, /\{\{(?:SUBJECT_CARDS|TOTAL_LECTURES|SUBJECT_COUNT)\}\}/);
  for (const item of subjects) {
    assert.ok(html.includes(`href="./${item.directory}/index.html"`), `${item.name}: homepage should open its lecture directory`);
    assert.ok(html.includes(escapeHtml(item.name)), `${item.name}: missing static name`);
    assert.ok(html.includes(item.description), `${item.name}: missing static description`);
  }
  assert.ok(html.includes('href="./dental-scope/"'), 'Homepage should link to the Dental Scope explorer');
  assert.ok(html.includes('Explore the mouth, one structure at a time.'), 'Homepage should feature Dental Scope separately from the lecture catalogue');
});

test('Dental Scope source is pinned and keeps its model and education attributions', async () => {
  const module = modules.find(entry => entry.name === 'Dental Scope');
  assert.ok(module, 'Dental Scope must be present in the production map');
  assert.equal(module.includeInLanding, false, 'Dental Scope is not an additional curriculum subject');
  assert.equal(module.buildStrategy, 'vite-subpath');
  assert.equal(module.upstreamRevision, '0eb603bb44022018a5fe95aa6bf06c15bee8c761');
  assert.equal(module.siteUrl, 'https://precisiondental.me/dental-scope/');
  assert.ok((await readFile(path.join(root, 'dental-scope/LICENSE'), 'utf8')).includes('MIT License'));
  assert.ok((await readFile(path.join(root, 'dental-scope/CREDITS.md'), 'utf8')).includes('Creative Commons Attribution-Share Alike'));
  assert.ok((await readFile(path.join(root, 'dental-scope/UPSTREAM.md'), 'utf8')).includes(module.upstreamUrl));
});

test('each subject has a branded landing page linking to its production app', async () => {
  const site = path.join(root, '_site');
  for (const item of subjects) {
    const pageDirectory = path.join(site, item.slug);
    const page = await readFile(path.join(pageDirectory, 'index.html'), 'utf8');
    assert.ok(page.includes(`<title>${escapeHtml(item.name)} | Precision Dental</title>`));
    assert.ok(page.includes(item.description));
    assert.ok(page.includes(`../${item.directory}/index.html`));
    assert.ok(page.includes('../brand-mark.svg'));
    assert.match(page, /aria-label="Breadcrumbs"/);
    assert.match(page, /For educational purposes only/);
    for (const asset of ['../landing.css', '../site.css', '../theme.js']) {
      assert.ok(existsSync(path.resolve(pageDirectory, asset)), `${item.name}: missing ${asset}`);
    }
  }
});

test('Preventive Dentistry source and production titles use clinical curriculum terminology', async () => {
  const expectedTitle = '<title>Preventive Dentistry — 5th-Year Curriculum | Precision Dental</title>';
  const sourceHtml = await readFile(path.join(root, 'prevention-1-9--main/prevention-1-9--main/index.html'), 'utf8');
  const productionHtml = await readFile(path.join(root, '_site/prevention-main/index.html'), 'utf8');
  for (const html of [sourceHtml, productionHtml]) {
    assert.ok(html.includes(expectedTitle));
    assert.doesNotMatch(html, /<title>[^<]*\b(?:2D|3D)\b[^<]*<\/title>/i);
  }
});

test('production artifact contains every module and no source/dependency archives', async () => {
  const site = path.join(root, '_site');
  assert.ok(existsSync(path.join(site, '.nojekyll')), 'Run the complete build first');
  for (const file of ['index.html', 'subject.html', 'lunch.js', 'landing.css', 'site.css', 'theme.js', 'subjects.json', 'brand-mark.svg', 'student-ui-standards.css', 'student-ui-runtime.js']) {
    assert.ok(existsSync(path.join(site, file)), `Missing ${file}`);
  }
  for (const module of modules) {
    const directory = path.join(site, module.directory);
    const html = await readFile(path.join(directory, 'index.html'), 'utf8');
    if (module.buildStrategy === 'vite-subpath') {
      assert.match(html, /Dental Scope/);
      assert.match(html, /\/dental-scope\/assets\//);
      assert.ok(existsSync(path.join(directory, 'models', 'manifest.json')), 'Dental Scope model manifest must be deployed');
    for (const match of html.matchAll(/<(?:script|link|img)\b[^>]*?\b(?:src|href)=["']([^"']+)["']/g)) {
      const reference = match[1];
      if (/^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i.test(reference)) continue;
        const asset = decodeURIComponent(reference.split(/[?#]/)[0]);
        if (module.buildStrategy === 'vite-subpath' && asset.startsWith('/')) {
          const assetPrefix = `/${module.directory}/`;
          assert.ok(asset.startsWith(assetPrefix), `${module.name}: asset escapes its deployment prefix ${reference}`);
          assert.ok(existsSync(path.resolve(site, asset.slice(1))), `${module.name}: missing asset ${reference}`);
          continue;
        }
        assert.ok(!asset.startsWith('/'), `${module.name}: unexpected non-deployable asset ${reference}`);
        assert.ok(existsSync(path.resolve(directory, asset)), `${module.name}: missing asset ${reference}`);
    }
      continue;
    }
    const sharedAssetPrefix = `${path.relative(directory, site).split(path.sep).join('/')}/`;
    assert.ok(html.includes(`href="${sharedAssetPrefix}student-ui-standards.css"`), `${module.name}: missing shared brand styles`);
    assert.ok(html.includes(`src="${sharedAssetPrefix}student-ui-runtime.js"`), `${module.name}: missing shared clinical copy cleanup`);
    for (const match of html.matchAll(/<(?:script|link|img)\b[^>]*?\b(?:src|href)=["']([^"']+)["']/g)) {
      const reference = match[1];
      if (/^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i.test(reference)) continue;
      assert.ok(!reference.startsWith('/'), `${module.name}: root-absolute asset ${reference}`);
      const asset = decodeURIComponent(reference.split(/[?#]/)[0]);
      assert.ok(existsSync(path.resolve(directory, asset)), `${module.name}: missing asset ${reference}`);
    }
  }
  async function check(directory) {
    for (const entry of await readdir(directory, { withFileTypes: true })) {
      assert.ok(!['node_modules', '.git', 'src', 'package.json', 'package-lock.json'].includes(entry.name),
        `Non-production file: ${path.join(directory, entry.name)}`);
      assert.ok(!/\.(?:zip|tsx?|map)$/.test(entry.name), `Source/archive file: ${entry.name}`);
      if (entry.name.endsWith('.js')) {
        const compressedSize = gzipSync(await readFile(path.join(directory, entry.name))).byteLength;
        assert.ok(compressedSize <= 500_000, `Oversized production transfer chunk: ${entry.name} (${compressedSize} gzip bytes)`);
      }
      if (entry.name.endsWith('.html')) {
        const html = await readFile(path.join(directory, entry.name), 'utf8');
        assert.ok(!html.includes('cdn.tailwindcss.com'), `Development Tailwind CDN in ${entry.name}`);
        assert.ok(!html.includes('text/babel'), `Browser-side JSX compilation in ${entry.name}`);
      }
      if (entry.isDirectory()) await check(path.join(directory, entry.name));
    }
  }
  await check(site);
});
