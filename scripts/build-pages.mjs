import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { applyInstallScriptPolicy, fixKnownDependencyConflicts } from './dependency-fixes.mjs';
import { resolveModuleSource } from './module-source.mjs';
import { migrateLegacyMechanicsHtml, migrateLegacyViteConfig, migrateThreeSource } from './vite-pages-options.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = path.join(root, '_site');
const modules = JSON.parse(await readFile(path.join(root, 'scripts/modules.json'), 'utf8'));
const subjects = JSON.parse(await readFile(path.join(root, 'subjects.json'), 'utf8'));
const ignored = new Set(['node_modules', '.git', 'dist', '__MACOSX', '.vite']);

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[character]);
}

const subjectIconPaths = {
  'crown-bridge': '<path d="m4 10 5 4 3-8 3 8 5-4-2 10H6L4 10Z"/><path d="M8 16h8"/>',
  endodontics: '<path d="M12 3c-3.5 0-5.5 2-5.5 5.2 0 4 2.2 7 3.2 11.1.4 1.5 1.2 2.2 2 2.2s1.3-2.1 2.3-5.6c1 3.5 1.5 5.6 2.3 5.6s1.6-.7 2-2.2c1-4.1 3.2-7.1 3.2-11.1C21.5 5 19.5 3 16 3c-1.6 0-2.7.7-4 1.1C10.7 3.7 9.6 3 8 3Z"/><path d="M12 7v6"/>',
  'oral-medicine': '<circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 5 5M10.5 7.5v6M7.5 10.5h6"/>',
  'oral-surgery': '<path d="M9 4 6 7l4 4m5-7 3 3-4 4"/><path d="m10 11 4 4m-7-8-3 3 7 7m5-5 3 3"/>',
  orthodontics: '<path d="M4 13c2-5 6-7 8-7s6 2 8 7"/><path d="M6 11h3v4H6zm9 0h3v4h-3zm-4-4h3v4h-3z"/>',
  'pediatric-dentistry': '<path d="M12 3c-3.5 0-5.5 2-5.5 5.2 0 4 2.2 7 3.2 11.1.4 1.5 1.2 2.2 2 2.2s1.3-2.1 2.3-5.6c1 3.5 1.5 5.6 2.3 5.6s1.6-.7 2-2.2c1-4.1 3.2-7.1 3.2-11.1C21.5 5 19.5 3 16 3c-1.6 0-2.7.7-4 1.1C10.7 3.7 9.6 3 8 3Z"/><path d="M9 9h6"/>',
  periodontics: '<path d="M12 3c-3.5 0-5.5 2-5.5 5.2 0 4 2.2 7 3.2 11.1.4 1.5 1.2 2.2 2 2.2s1.3-2.1 2.3-5.6c1 3.5 1.5 5.6 2.3 5.6s1.6-.7 2-2.2c1-4.1 3.2-7.1 3.2-11.1C21.5 5 19.5 3 16 3c-1.6 0-2.7.7-4 1.1C10.7 3.7 9.6 3 8 3Z"/><path d="M5 10c3 2 9 2 14 0"/>',
  'preventive-dentistry': '<path d="M12 3 20 6v5c0 5-3.4 8.2-8 10-4.6-1.8-8-5-8-10V6l8-3Z"/><path d="m8.5 12 2.3 2.3 4.8-5"/>',
  prosthodontics: '<path d="M4 12c2-4 5-6 8-6s6 2 8 6"/><path d="M5 12v4h3v-4m2-3v7h4V9m2 3v4h3v-4"/>',
};

function renderSubjectCards() {
  const cards = subjects.map(subject => {
    const name = escapeHtml(subject.name);
    const description = escapeHtml(subject.description);
    const directory = escapeHtml(subject.directory);
    const count = escapeHtml(subject.lectures);
    const icon = subjectIconPaths[subject.icon] ?? subjectIconPaths['crown-bridge'];
    return `        <article class="subject-card">
          <a class="subject-card-link" href="./${directory}/index.html">
            <span class="card-topline"><span class="card-count">${count} ${subject.lectures === 1 ? 'lecture' : 'lectures'}</span><span class="subject-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${icon}</svg></span></span>
            <h3>${name}</h3>
            <p>${description}</p>
            <span class="card-action">Browse lectures <span aria-hidden="true">→</span></span>
          </a>
        </article>`;
  }).join('\n');

  const overviewCard = `        <article class="subject-card overview-card">
          <a class="subject-card-link" href="./index.html#subjects">
            <span class="card-topline"><span class="card-count">9 subjects · 197 lectures</span><span class="subject-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5h6a2 2 0 0 1 2 2v12a2 2 0 0 0-2-2H4z"/><path d="M20 5.5h-6a2 2 0 0 0-2 2v12a2 2 0 0 1 2-2h6z"/></svg></span></span>
            <h3>5th-Year Curriculum Overview</h3>
            <p>Explore all nine subjects, 197 complete lectures, clinical case labs, and focused exam checkpoints.</p>
            <span class="card-action">View curriculum <span aria-hidden="true">→</span></span>
          </a>
        </article>`;

  const totalLectures = subjects.reduce((total, subject) => total + subject.lectures, 0);
  return { cards: `${cards}\n${overviewCard}`, totalLectures };
}

function renderSubjectLanding(template, subject) {
  const values = {
    '{{NAME}}': escapeHtml(subject.name),
    '{{DESCRIPTION}}': escapeHtml(subject.description),
    '{{DIRECTORY}}': escapeHtml(subject.directory),
    '{{LECTURES}}': escapeHtml(subject.lectures),
    '{{LECTURE_LABEL}}': subject.lectures === 1 ? 'lecture' : 'lectures'
  };
  return Object.entries(values).reduce((html, [placeholder, value]) => html.replaceAll(placeholder, value), template);
}

function npm(args, cwd, env = process.env) {
  // Use cmd explicitly on Windows because npm is normally a .cmd shim.
  const command = process.platform === 'win32' ? 'cmd.exe' : 'npm';
  const commandArgs = process.platform === 'win32'
    ? ['/d', '/s', '/c', `npm ${args.join(' ')}`]
    : args;
  const result = spawnSync(command, commandArgs, { cwd, stdio: 'inherit', env });
  if (result.error) throw result.error;
  if (result.status !== 0) {
    throw new Error(`npm ${args.join(' ')} failed in ${cwd} (exit ${result.status})`);
  }
}

function addSharedStudentUi(html, sharedAssetPrefix) {
  const additions = [];
  if (!html.includes('student-ui-standards.css')) {
    additions.push(`<link rel="stylesheet" href="${sharedAssetPrefix}student-ui-standards.css">`);
  }
  if (!html.includes('student-ui-runtime.js')) {
    additions.push(`<script src="${sharedAssetPrefix}student-ui-runtime.js" defer></script>`);
  }
  const missingFonts = [];
  if (!/fonts\.googleapis\.com[^\"']*family=Montserrat/i.test(html)) {
    missingFonts.push('family=Montserrat:wght@400;500;600;700;800');
  }
  if (!/fonts\.googleapis\.com[^\"']*family=Tajawal/i.test(html)) {
    missingFonts.push('family=Tajawal:wght@700');
  }
  if (missingFonts.length) {
    if (!/rel=["']preconnect["'][^>]*fonts\.googleapis\.com/i.test(html)) {
      additions.push('<link rel="preconnect" href="https://fonts.googleapis.com">');
    }
    if (!/rel=["']preconnect["'][^>]*fonts\.gstatic\.com/i.test(html)) {
      additions.push('<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>');
    }
    additions.push(`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${missingFonts.join('&amp;')}&amp;display=swap">`);
  }
  if (!additions.length) return html;
  if (!/<\/head>/i.test(html)) throw new Error('Production app page is missing its closing head tag');
  return html.replace(/<\/head>/i, `  ${additions.join('\n  ')}\n</head>`);
}

async function migrateArchivedSource(directory) {
  if (!existsSync(directory)) return;
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const filename = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      if (!ignored.has(entry.name)) await migrateArchivedSource(filename);
    } else if (/\.[cm]?[jt]sx?$/.test(entry.name)) {
      const original = await readFile(filename, 'utf8');
      const migrated = migrateThreeSource(original);
      if (migrated !== original) await writeFile(filename, migrated);
    }
  }
}

async function buildLegacyMechanicsPage(source) {
  const htmlPath = path.join(source, 'public/periodontics-mechanics.html');
  if (!existsSync(htmlPath)) return;
  const original = await readFile(htmlPath, 'utf8');
  if (!original.includes('cdn.tailwindcss.com') && !original.includes('./periodontics-mechanics.css')) return;
  await writeFile(htmlPath, migrateLegacyMechanicsHtml(original));
  const input = path.join(source, 'public/.periodontics-mechanics.input.css');
  await writeFile(input, `@import "tailwindcss" source(none);\n@source "./periodontics-mechanics.html";\n@custom-variant dark (&:where(.dark, .dark *));\n@theme { --color-slate-850: #151f32; --color-slate-950: #060a12; }\n`);
  try {
    // The source lives under OneDrive paths containing spaces: pass paths to Node
    // directly instead of interpolating them into the Windows npm shell command.
    const cli = path.join(root, 'scripts/node_modules/@tailwindcss/cli/dist/index.mjs');
    const result = spawnSync(process.execPath, [cli, '-i', input, '-o', path.join(source, 'public/periodontics-mechanics.css'), '--minify'], { cwd: root, stdio: 'inherit' });
    if (result.error) throw result.error;
    if (result.status !== 0) throw new Error('Failed to compile the standalone Periodontics page styles');
  } finally {
    await rm(input, { force: true });
  }
}

async function buildModule(module) {
  const source = await resolveModuleSource(root, module);
  console.log(`\n=== ${module.name}: ${path.relative(root, source)} ===`);
  const manifest = path.join(source, 'package.json');
  const pkg = JSON.parse(await readFile(manifest, 'utf8'));
  const fixes = [...fixKnownDependencyConflicts(pkg), ...applyInstallScriptPolicy(pkg)];
  if (fixes.length) {
    await writeFile(manifest, `${JSON.stringify(pkg, null, 2)}\n`);
    for (const fix of fixes) console.log(`Dependency fix: ${fix}`);
  }
  npm(['install', '--no-audit', '--no-fund'], source);
  await migrateArchivedSource(path.join(source, 'src'));
  await buildLegacyMechanicsPage(source);

  const configNames = ['vite.config.ts', 'vite.config.js', 'vite.config.mts', 'vite.config.mjs', 'vite.config.cts', 'vite.config.cjs'];
  const configName = configNames.find(name => existsSync(path.join(source, name)));
  if (configName) {
    const configPath = path.join(source, configName);
    const original = await readFile(configPath, 'utf8');
    const migrated = migrateLegacyViteConfig(original);
    if (migrated !== original) await writeFile(configPath, migrated);
  }
  const optionsImport = path.relative(source, path.join(root, 'scripts/vite-pages-options.mjs')).split(path.sep).join('/');
  const wrapper = path.join(source, '.vite.pages.config.mts');
  const originalImport = configName
    ? `import original from ${JSON.stringify(`./${configName}`)};`
    : 'const original = {};';
  const config = `import { defineConfig, mergeConfig } from 'vite';
import { pagesBuildOptions } from ${JSON.stringify(optionsImport.startsWith('.') ? optionsImport : `./${optionsImport}`)};
${originalImport}

// Keep the original plugins, aliases, and environment handling intact.
export default defineConfig(async (env) => {
  const existing = await (typeof original === 'function' ? original(env) : original);
  return mergeConfig(existing, {
    base: './',
    build: {
      ...pagesBuildOptions,
      outDir: 'dist',
      emptyOutDir: true,
      sourcemap: false
    }
  });
});
`;
  await writeFile(wrapper, config);
  try {
    // Standard scripts such as "tsc -b && vite build" forward these flags to Vite.
    npm(['run', 'build', '--', '--config', '.vite.pages.config.mts'], source);
    const dist = path.join(source, 'dist');
    if (!existsSync(path.join(dist, 'index.html'))) {
      throw new Error(`${module.name} did not produce dist/index.html. Check its build script and Vite root setting.`);
    }
    const builtIndex = path.join(dist, 'index.html');
    const sharedAssetPrefix = `${path.relative(path.join(output, module.directory), output).split(path.sep).join('/')}/`;
    await writeFile(builtIndex, addSharedStudentUi(await readFile(builtIndex, 'utf8'), sharedAssetPrefix));
    await cp(dist, path.join(output, module.directory), { recursive: true });
  } finally {
    await rm(wrapper, { force: true });
  }
}

async function buildViteSubpath(module) {
  const source = await resolveModuleSource(root, module);
  console.log(`\n=== ${module.name}: ${path.relative(root, source)} ===`);
  npm(['ci', '--no-audit', '--no-fund'], source);
  const env = {
    ...process.env,
    DS_BASE: `/${module.directory}/`,
    DS_SITE_URL: module.siteUrl,
    VITE_DS_REPO_URL: module.upstreamUrl
  };
  npm(['run', 'build'], source, env);
  const builtIndex = path.join(source, 'dist', 'index.html');
  if (!existsSync(builtIndex)) {
    throw new Error(`${module.name} did not produce dist/index.html`);
  }
  await cp(path.join(source, 'dist'), path.join(output, module.directory), { recursive: true });
}

try {
  // Resolve sources before deleting the previous site's generated output.
  for (const module of modules) {
    await resolveModuleSource(root, module);
  }
  const visibleModuleDirectories = new Set(
    modules.filter(module => module.includeInLanding !== false).map(module => module.directory)
  );
  const subjectSlugs = new Set();
  for (const subject of subjects) {
    if (!visibleModuleDirectories.has(subject.directory)) {
      throw new Error(`No visible production module is mapped for ${subject.name}`);
    }
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(subject.slug) || subjectSlugs.has(subject.slug)) {
      throw new Error(`Invalid or duplicate subject URL slug: ${subject.slug}`);
    }
    subjectSlugs.add(subject.slug);
  }
  const homeTemplate = await readFile(path.join(root, 'index.html'), 'utf8');
  const cardMarker = '<!-- SUBJECT_CARDS -->';
  if (homeTemplate.split(cardMarker).length !== 2) {
    throw new Error('Homepage must contain exactly one SUBJECT_CARDS marker');
  }
  const { cards, totalLectures } = renderSubjectCards();
  const homePage = homeTemplate
    .replace(cardMarker, cards)
    .replaceAll('{{TOTAL_LECTURES}}', String(totalLectures))
    .replaceAll('{{SUBJECT_COUNT}}', String(subjects.length));
  if (/\{\{(?:SUBJECT_CARDS|TOTAL_LECTURES|SUBJECT_COUNT)\}\}/.test(homePage)) {
    throw new Error('Homepage still has unrendered subject catalogue placeholders');
  }
  const subjectTemplate = await readFile(path.join(root, 'subject-page.html'), 'utf8');
  const requiredPlaceholders = ['{{NAME}}', '{{DESCRIPTION}}', '{{DIRECTORY}}', '{{LECTURES}}', '{{LECTURE_LABEL}}'];
  if (!requiredPlaceholders.every(placeholder => subjectTemplate.includes(placeholder))) {
    throw new Error('Subject page template is missing its required placeholders');
  }
  if (!existsSync(path.join(root, 'scripts/node_modules/@tailwindcss/cli/package.json'))) {
    npm(['ci', '--prefix', 'scripts', '--no-audit', '--no-fund'], root);
  }
  await rm(output, { recursive: true, force: true });
  await mkdir(output, { recursive: true });
  for (const file of ['brand-mark.svg', 'lunch.js', 'subject.html', 'subjects.json', 'site.css', 'theme.js']) {
    await cp(path.join(root, file), path.join(output, file));
  }
  for (const file of ['student-ui-standards.css', 'student-ui-runtime.js']) {
    await cp(path.join(root, 'scripts', file), path.join(output, file));
  }
  await writeFile(path.join(output, 'index.html'), homePage);
  for (const subject of subjects) {
    const directory = path.join(output, subject.slug);
    await mkdir(directory, { recursive: true });
    await writeFile(
      path.join(directory, 'index.html'),
      renderSubjectLanding(subjectTemplate, subject)
    );
  }
  npm(['exec', '--prefix', 'scripts', '--', 'tailwindcss', '-i', 'scripts/landing.css', '-o', '_site/landing.css', '--minify'], root);
  for (const module of modules) {
    if (module.buildStrategy === 'vite-subpath') await buildViteSubpath(module);
    else await buildModule(module);
  }
  await writeFile(path.join(output, '.nojekyll'), '');
  console.log('\nProduction site ready in _site/. Run: node --test scripts/pages.test.mjs');
} catch (error) {
  console.error(`\nPages build failed: ${error.message}`);
  process.exitCode = 1;
}
