# Precision Dental — GitHub Pages deployment

See [README.md](README.md) for what to keep and commit, and
[REPOSITORY_CONTENTS.md](REPOSITORY_CONTENTS.md) for the generated intended-source
inventory. Run commands below from the `website/` repository root.

## Source layout and public URLs

All thirteen Vite build targets are maintained as source trees, with their
`package.json` and `package-lock.json` files committed. No ZIP extraction is
required for setup or CI. `scripts/modules.json` explicitly maps each `source`
path to its existing public `directory`; these values serve different purposes.
Do not rename public directories to match source folders: existing subject links
must keep working.

| Subject | Maintained source path | Public directory under `_site/` |
| --- | --- | --- |
| Crown & Bridge | `crown/` | `f367df11cf62a3147e0a171e3f35c4a0333a68f9/` |
| Endodontics | `endo-1-main/` | `endo-1-main/` |
| Oral Surgery | `oral surgery/` | `fe3afe4e5c5b6834c6eebbbcda33fefa5ca06160/` |
| Oral Medicine — Lectures 1–29 | `oral-med-12-main/portal/` | `oral-med-12-main/` |
| Orthodontics | `orthodontics-main/orthodontics-main/` | `8666a648e8a3f5a983a00b19e5cc39db2ef0d29c/` |
| Pediatric Dentistry | `peidatiric-10-main/peidatiric-10-main/` | `40b5e7081aa8886e9b639e3dff92927c51b00497/` |
| Periodontics | `perio-1-2-3-4-5-6-7-8--main/perio-1-2-3-4-5-6-7-8--main/` | `perio-1-2-3-4-5-6-7-8--main/` |
| Preventive Dentistry | `prevention-1-9--main/prevention-1-9--main/` | `prevention-main/` |
| Prosthodontics | `pros-main/` | `pros-main/` |
| Dental Scope (standalone anatomy explorer) | `dental-scope/` | `dental-scope/` |

The nested paths and spelling above reflect the actual extracted layout; keep
those wrappers unless deliberately updating the source mapping. The build
requires each explicit source and must fail if it is missing or invalid. It must
never fall back to old `.build-sources/` contents or local ZIPs.

The Oral Medicine portal contains three additional hidden build targets at
`oral-med-12-main/lecture-1-10/`, `oral-med-12-main/lecture-11-20/`, and
`oral-med-12-main/lecture-21-29/`. They deploy below the public
`oral-med-12-main/` directory and are loaded by the portal's numbered tabs; they
are not separate launcher subjects. Lecture 14 has no source in the supplied
archives and is shown as unavailable.

Dental Scope is linked from the homepage as a separate anatomy tool at
`/dental-scope/`, not as a tenth curriculum subject. Its Vite build uses an
explicit subpath base so model assets, generated anatomy pages, and shareable
tooth routes continue to work under GitHub Pages. The upstream revision is pinned
in `scripts/modules.json`; MIT source-code terms and separate model/education
attributions are retained in `dental-scope/`.

Endodontics contains nine integrated modules in `endo-1-main/`. Preserve that
app rather than replacing it with the old nested copy or raw Lecture 2 export.
Preserve the fixed Vite app in `pros-main/`, not the raw `pros/` export.
The Oral Surgery app combines two foundational fracture lectures with seven
interactive lectures from the supplied Oral Surgery studio. Oral Medicine is
consolidated into one 29-tab subject. Its Explorer and previous course source
trees are removed; the three supplied lecture apps are embedded beneath the
unified portal.
Pediatric Dentistry preserves its original ten modules and includes fourteen
additional interactive lectures, each on its own tab.
Orthodontics keeps Lectures 1–7 and adds 22 interactive modules originally keyed
as Lectures 8–21 and 23–30; the student-facing sequence is continuous through
Lecture 29, with each interactive module available through an individual link.
Periodontics preserves its existing 15 lectures and adds eight interactive
modules as Lectures 16–23, each available from its own curriculum tab with
source PDFs.
Prosthodontics combines Lectures 1–3, the interactive Lectures 4–10, and twelve
atlas modules covering Lectures 11–23. Each of its 22 modules has an individual
lecture link; Lectures 13–14 share one combined module.

The homepage is `index.html`; the build renders its nine searchable subject cards
and catalog-derived lecture totals from `subjects.json` into static HTML. Each card
links to a branded subject overview at a readable route such as
`/crown-and-bridge/`, generated from `subject-page.html`. Those pages link to the
existing app directories. Dental Scope has a separate feature panel and navigation
link to its own route. The legacy `subject.html?id=LAUNCH_CODE` shortcut remains
available and validates IDs before redirecting. Relative links retain the repository
prefix on project Pages. Tailwind styles are compiled locally into
`_site/landing.css`; the shared navy/gold app stylesheet and clinical-copy
normalizer are published as `student-ui-standards.css` and
`student-ui-runtime.js` for every subject app. Montserrat and Tajawal are added
to app pages when their source entry does not already load them.

## Prerequisites

- Node.js 22.12+ with npm on PATH. GitHub Actions uses npm 11.19.1, matching
  the explicit dependency install-script policies. For equivalent enforcement,
  use `npm install --global npm@11.19.1` locally.
- Python 3 on PATH (`python` below; use `python3` where appropriate).
- Git for source control and, optionally, the GitHub CLI (`gh`).
- Internet access for npm packages, browser installation, and GitHub deployment.

Only install and build trusted source: dependency lifecycle scripts and project
build scripts can execute code. The narrow compatibility fix handles manifests
that declare Vite `^8.3.0` with incompatible direct esbuild `^0.25.0`, replacing
the latter with `^0.28.0`. It does not use `--force` or `--legacy-peer-deps`.

## Build locally

```sh
node --version
npm --version
python --version
python scripts/prepare-modules.py
node scripts/build-pages.mjs
node --test scripts/module-source.test.mjs scripts/dependency-fixes.test.mjs scripts/vite-pages-options.test.mjs scripts/pages.test.mjs
```

`prepare-modules.py` validates the explicit source paths in
`scripts/modules.json`; it does not extract archives or refresh temporary copies.
If validation fails, restore the tracked source at the mapped path or correct the
mapping after reviewing the intended app. Do not use `.build-sources/` as a fix.

`build-pages.mjs` validates sources before replacing the previous generated site.
It installs the locked build tools if the Tailwind CLI is missing and compiles
`scripts/landing.css` into `_site/landing.css`. For each of the thirteen mapped targets,
it then:

1. Uses the explicit `source` path, not the public `directory` as a source lookup.
2. Applies the narrow compatibility fix and install-script policy from
   `scripts/dependency-fixes.mjs`, then runs
   `npm install --no-audit --no-fund`. npm updates lockfiles normally. Review and
   commit relevant manifest/lockfile changes for all thirteen maintained targets.
3. Applies the known Three.js shadow-map/Clock migrations, including Timer
   updates and disposal, and compiles local styles for the standalone
   Periodontics mechanics page. These targeted migrations operate on maintained
   source, so review resulting source changes as well.
4. Generates `.vite.pages.config.mts` beside the app's original Vite config.
   This wrapper imports the original object/async config function, preserves
   plugins and aliases, and overrides:

   ```ts
   base: './',
   build: { outDir: 'dist', emptyOutDir: true, sourcemap: false }
   ```

   Shared options in `scripts/vite-pages-options.mjs` split application/vendor
   modules while preserving lazy lecture boundaries. The normal Vite 500 kB
   warning limit remains unchanged. The known legacy Vite template is migrated
   from `__dirname` to ESM-safe paths; custom configs with other path API usages
   are left unchanged. The generated wrapper is removed after the build attempt.
5. Runs `npm run build -- --config .vite.pages.config.mts`.
6. Copies the app's `dist/` contents into `_site/<directory>/` using its unchanged
   public directory value, never over the source entry HTML.

The app build scripts must forward Vite flags normally, e.g. `"build": "vite build"`
or `"build": "tsc -b && vite build"`. Update a custom build wrapper to forward
those flags if necessary. A nonstandard Vite `root` must still produce
`<source-path>/dist/index.html`; otherwise adjust its config/build script first.
The build stops if any app fails.

The result is:

```text
_site/
  .nojekyll
  index.html
  lunch.js
  landing.css
  subject.html
  subjects.json
  site.css
  theme.js
  crown-and-bridge/index.html
  endodontics/index.html
  oral-medicine/index.html
  oral-surgery/index.html
  orthodontics/index.html
  pediatric-dentistry/index.html
  periodontics/index.html
  preventive-dentistry/index.html
  prosthodontics/index.html
  f367df11cf62a3147e0a171e3f35c4a0333a68f9/index.html
  endo-1-main/index.html
  fe3afe4e5c5b6834c6eebbbcda33fefa5ca06160/index.html
  oral-med-12-main/index.html
  oral-med-12-main/lecture-1-10/index.html
  oral-med-12-main/lecture-11-20/index.html
  oral-med-12-main/lecture-21-29/index.html
  8666a648e8a3f5a983a00b19e5cc39db2ef0d29c/index.html
  40b5e7081aa8886e9b639e3dff92927c51b00497/index.html
  perio-1-2-3-4-5-6-7-8--main/index.html
  prevention-main/index.html
  pros-main/index.html
  ...each app's assets and public files...
```

`_site/` is regenerated from scratch. Source entry HTML remains source, not
compiled deployment HTML. Do not commit `_site/`, app `dist/`, or dependencies.

## Production checks and local preview

The Node tests above cover subject links, repository-prefixed redirects, invalid
IDs, module entry points, generated HTML asset references, and accidental
source/dependency files in the deployment artifact. They do not scan every asset
URL constructed dynamically in JavaScript or replace testing every tool.

Optional local preview (a long-running server; stop with Ctrl+C):

```sh
python -m http.server 8080 --directory _site
```

Open `http://localhost:8080/` and test all nine subject cards. Also test the actual
repository-prefixed deployed URL; a domain-root preview alone cannot prove that
runtime paths work under a Pages project prefix.

Endodontics opens a nine-module selector at `endo-1-main/index.html`. Direct
links use `#lecture-1`, `#lecture-2`, `#lecture-3`, `#lecture-4`, `#lecture-4b`,
`#lecture-5`, `#lecture-7`, `#lecture-8`, and `#lecture-9`, surviving refresh
without server routing. Original numbering is retained; no Lecture 6 was supplied.
Lecture tools are lazy-loaded. See `endo-1-main/README.md` for source locations
and development commands.

For automated desktop/mobile browser checks after a complete build:

```sh
npm ci --prefix scripts --no-audit --no-fund
node scripts/node_modules/playwright/cli.js install chromium
node endo-1-main/src/lectures/curriculum/tests/run.mjs
node --test --test-concurrency=1 scripts/endodontics.browser.test.mjs scripts/endodontics-curriculum.browser.test.mjs scripts/subjects.browser.test.mjs scripts/oral-medicine.browser.test.mjs
npm --prefix endo-1-main run lint
npm --prefix oral-med-12-main/portal run lint
npm --prefix oral-med-12-main/lecture-1-10 run lint
npm --prefix oral-med-12-main/lecture-11-20 run lint
npm --prefix oral-med-12-main/lecture-21-29 run lint
npm --prefix pros-main run lint
```

On Windows, browser tests use installed Google Chrome; on Linux they use
Playwright's Chromium. Linux hosts may need browser system dependencies:

```sh
node scripts/node_modules/playwright/cli.js install --with-deps chromium
```

Browser tests start and stop their own repository-prefixed preview server.
GitHub Actions runs all nine subject startup checks, mobile landing checks,
detailed Endodontics and Oral Medicine lecture interactions, standalone
Periodontics checks, and the maintained TypeScript checks before deployment.
It also audits the Endodontics and Oral Medicine build targets, Prosthodontics,
the Crown app, and build tools:

```sh
npm audit --prefix endo-1-main --audit-level=high
npm audit --prefix oral-med-12-main/portal --audit-level=high
npm audit --prefix oral-med-12-main/lecture-1-10 --audit-level=high
npm audit --prefix oral-med-12-main/lecture-11-20 --audit-level=high
npm audit --prefix oral-med-12-main/lecture-21-29 --audit-level=high
npm audit --prefix pros-main --audit-level=high
npm audit --prefix crown --audit-level=high
npm audit --prefix scripts --audit-level=high
```

These audits are not a claim that every module or external service has been
security-reviewed. Browser/build tooling is development-only and not published.
The commands here describe validation to run; they do not assert a new successful
build or test run.

## Zed editor support

`.zed/settings.json` uses the Endodontics TypeScript 5.9 SDK and Zed's
Tailwind-aware CSS language server. This preserves CSS validation while
recognizing Tailwind 4 directives rather than globally suppressing unknown
at-rule warnings. Install the relevant app's dependencies before opening source;
after the initial install, restart the language server if resolution is stale.

## Review and commit the source inventory

This project is already associated with its intended GitHub repository. Before
publishing, verify the current branch and remote and review the exact staged diff.
Do not initialize another repository or change the remote as part of routine
deployment.

Generate the intended-source inventory after source/documentation changes:

```sh
node scripts/list-repository.mjs
```

Review the resulting [REPOSITORY_CONTENTS.md](REPOSITORY_CONTENTS.md). It lists
intended repository contents, not ZIP backups, ignored dependencies, or production
output. Regenerate it when adding, removing, or moving intended source files.
Review it alongside the staged diff; it is not a substitute for a secrets review.

Once working in the intended existing Git repository, inspect the branch and
remote, then stage these explicit paths (the space in `oral surgery` is quoted):

```sh
git --no-optional-locks status
git --no-pager branch --show-current
git --no-pager remote -v
git add -- index.html lunch.js subject.html subject-page.html subjects.json site.css theme.js .gitignore README.md DEPLOYMENT.md REPOSITORY_CONTENTS.md scripts .github .zed crown endo-1-main "oral surgery" oral-med-12-main orthodontics-main peidatiric-10-main perio-1-2-3-4-5-6-7-8--main prevention-1-9--main pros-main
git --no-pager diff --cached --stat
git --no-pager diff --cached --name-status
git --no-pager diff --cached
```

Commit the thirteen complete maintained build targets, including source assets,
configuration, package manifests and every app's `package-lock.json`, plus the
`scripts/` manifest/lockfile and tooling. Do not stage private `.env` files;
review `.env.example` and any public assets for secrets too.

Keep these local files out of the commit; **do not delete them** as part of setup:

- Root ZIP backups (`/*.zip`). They are no longer build inputs.
- Raw duplicate `/endo-2-/`, `/pros/`, and `/endo-1-main/endo-1-main/`.
- `bun.lock` and `.aistudio` metadata; npm lockfiles are the maintained locks.
- `.build-sources/`, `_site/`, `node_modules/`, `dist/`, Vite caches/generated
  deployment wrappers, and other generated output covered by `.gitignore`.
- Local secrets and OS metadata.

Ignoring a path does not untrack it if it was committed previously. In an existing
repository, inspect any such tracked paths individually and, only if appropriate,
remove them from Git's index with `git rm -r --cached -- <reviewed-path>`.
`--cached` retains the local files; do not use a broad deletion command.

After reviewing staged contents, an intentional commit can be made with:

```sh
GIT_EDITOR=true git commit -m "Track extracted dental module sources"
```

The `GIT_EDITOR=true` prefix is POSIX/Git Bash syntax. In PowerShell, set
`$env:GIT_EDITOR = 'true'` before invoking the same `git commit` command without
the prefix. A push to `main` triggers the GitHub Pages build and deployment
workflow; verify the workflow's build and deploy jobs before treating the update
as live.

### First-time Git setup (optional)

If this folder is not already a Git repository, initialize it only when ready to
publish. These commands create a **public** GitHub repository; review secrets,
content ownership and the staging list above first. GitHub CLI login is interactive.

```sh
git init -b main
gh auth login
```

Then run the explicit `git add` and staged-diff review commands above. In
PowerShell, commit and publish with:

```powershell
$env:GIT_EDITOR = 'true'
git commit -m "Track extracted dental module sources"
gh repo create precision-dental --public --source=. --remote=origin --push
```

For an existing linked repository, after reviewing the branch and remote:

```sh
git push -u origin HEAD
```

## Enable Pages and deploy

After source has intentionally been published to the intended GitHub repository:

1. Open the repository → **Settings → Pages**.
2. Under **Build and deployment → Source**, select **GitHub Actions**.
3. Open **Actions → Deploy Precision Dental to GitHub Pages → Run workflow**.
   A manual run is useful if the source push preceded enabling Pages.
4. Check that both `build` and `deploy` complete. The deployment job outputs the
   live URL. Later pushes to the configured branch deploy automatically.

Optional GitHub CLI commands, from the linked repository:

```sh
gh workflow run deploy.yml
gh run list --workflow deploy.yml --limit 5
```

For a repository named `precision-dental`, a typical project URL is
`https://YOUR_GITHUB_USERNAME.github.io/precision-dental/`. Use the actual URL
shown by the deployment job; user/organization Pages repositories have a different
base path. No username/repository value needs hardcoding in the scripts.

This uses official **GitHub Actions artifact deployment**, not a `gh-pages`
source branch. Only `_site/` is uploaded. Source trees, ZIPs, build scripts,
dependencies, and `.github/` are not uploaded as source directories. Assets in an
app's `public/` directory can still be copied into the build, so inspect those
contents. There is no deploy branch to clean or force-push. Keep all thirteen build
trees and npm lockfiles on the source branch so a clean checkout can rebuild.
The twelve curriculum targets use `npm install` and may update their lockfiles;
Dental Scope uses `npm ci` and its committed lockfile. Review any generated source
or lockfile changes rather than assuming builds are side-effect-free.

## Recovering from a failed or interrupted build

- Missing source: restore the mapped tracked source and its package files, then
  rerun validation. Old ZIPs or `.build-sources/` copies are not fallback inputs.
- Known Vite/esbuild `ERESOLVE`: rerun with the current compatibility scripts;
  do not bypass dependency validation with force flags.
- Interrupted installation/build: rerun the build. It may take several minutes
  across all thirteen targets; review resulting maintained-source/lockfile changes.

```sh
python scripts/prepare-modules.py
node scripts/build-pages.mjs
node --test scripts/dependency-fixes.test.mjs scripts/vite-pages-options.test.mjs scripts/pages.test.mjs
```

Wait for `Production site ready in _site/` before production tests. A missing
`.nojekyll` / `Run the complete build first` error means the build is incomplete,
not a separate navigation failure. No archive re-extraction is necessary.

## Module-specific deployment and security checks

- `base: './'` fixes Vite-generated asset paths for the curriculum apps. Dental
  Scope intentionally builds with `/dental-scope/`; its runtime asset paths must
  retain that prefix. Hardcoded runtime fetch/image
  paths such as `/assets/photo.png` still need source changes. Prefer imports for
  bundled assets and `import.meta.env.BASE_URL` for public assets. Test under
  the actual repository prefix.
- Pages cannot resolve `BrowserRouter` deep URLs on refresh. Use `HashRouter`
  where appropriate after inspecting the app; no global 404 redirect is added.
- Pages cannot run backends. Host APIs elsewhere with HTTPS and suitable CORS.
  Never embed private keys in `VITE_*` variables: compiled browser JavaScript is
  public. Do not commit local `.env` files or place secrets in public assets.
- Landing styles are compiled locally. Google Fonts and Font Awesome still use
  external services, requiring network access and sending requests to those
  providers; system fonts remain a fallback.
- Install-script policies allow the reviewed esbuild `0.28.2` installer and deny
  unnecessary Google AI/protobuf lifecycle scripts. The build-tool watcher
  fallback build script is denied in favor of prebuilt binaries. Existing owner
  decisions are preserved. Review future unapproved versions individually;
  never blanket-approve dependency scripts.
- The tooling lockfile overrides `@parcel/watcher` to a compatible fixed 2.6.x
  release to avoid the vulnerable braces/micromatch dependency chain.
- Fresh installs may print an upstream `node-domexception` deprecation from AI
  SDK dependencies. Do not add a shim or force incompatible upgrades just to
  hide an upstream notice.
- Dependency, TypeScript, or application errors must be fixed in the maintained
  source path and retested. Deployment deliberately fails if any app fails.
