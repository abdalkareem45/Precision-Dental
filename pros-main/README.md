# Prosthodontics

The Prosthodontics app combines the supplied interactive foundation Lectures
1–3 (ACP classification; abnormal jaw relations; single complete denture and
Kelly's syndrome), the
interactive simulation studio for Lectures 4–10, and twelve Prosthodontics Atlas
modules covering Lectures 11–23. All 22 modules have an individual link in the
shared lecture navigation; Lectures 13–14 are one combined module.

The supplied lecture views live in `src/provided-lectures/`; their source PDFs
are kept in `public/assets/aistudio/`.

The atlas modules retain their interactive 3D/2D labs, quizzes, and source PDFs
in `public/assets/prostho-atlas/`. Quiz results and the shared light/dark theme
are saved locally in the browser.

Run `npm install` and `npm run dev` from this directory. Use `npm run lint` for
the TypeScript check, or run the root GitHub Pages build and tests described in
[`../DEPLOYMENT.md`](../DEPLOYMENT.md).
