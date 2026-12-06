import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { chromium } from 'playwright';
import { browserOptions, previewPrefix, startPreviewServer } from './preview-server.mjs';

const modulePath = 'perio-1-2-3-4-5-6-7-8--main';
const lectures = [
  {
    number: 9,
    title: 'Dentine Hypersensitivity: Mechanisms, Diagnosis & Management',
    pdf: 'lecture-09-dentine-hypersensitivity.pdf',
  },
  {
    number: 10,
    title: 'Gingival Crevicular Fluid (GCF): Physiology, Collection & Biomarkers',
    pdf: 'lecture-10-gingival-crevicular-fluid.pdf',
  },
  {
    number: 11,
    title: 'Locally Delivered, Controlled-Release Antimicrobials in Periodontitis',
    pdf: 'lecture-11-controlled-release-antimicrobials.pdf',
  },
  {
    number: 12,
    title: 'Epidemiology of Periodontal Diseases: Metrics, Indices & Study Designs',
    pdf: 'lecture-12-periodontal-epidemiology.pdf',
  },
  {
    number: 13,
    title: 'Mucosa–Implant Interface: Epithelial Seal, Vascularity & Biomechanics',
    pdf: 'lecture-13-mucosa-implant-interface.pdf',
  },
  {
    number: 14,
    title: 'Treatment of Furcation Involvement: Part II (Surgical & Regenerative)',
    pdf: 'lecture-14-furcation-therapy-part-ii.pdf',
  },
  {
    number: 15,
    title: 'Tooth Mobility: Biomechanics, Grading & Clinical Management',
    pdf: 'lecture-15-tooth-mobility.pdf',
  },
];

const archivedLectures = [
  {
    number: 16,
    title: 'Healing of Periodontal Wounds',
    pdfs: ['new_1_80f07bdd.pdf'],
  },
  {
    number: 17,
    title: 'Trauma from Occlusion & Pathologic Migration',
    pdfs: ['new_2_237efe0b.pdf'],
  },
  {
    number: 18,
    title: 'Periodontal Regeneration, Biologic Width & GTR',
    pdfs: ['new_3_2cfab8ee.pdf'],
  },
  {
    number: 19,
    title: 'Periodontal Surgical Therapy: Incisions, Flaps & Osseous',
    pdfs: ['new_5_6b4b82d6.pdf', 'surgery_1_saif_c0882ff8.pdf'],
  },
  {
    number: 20,
    title: 'Suturing Techniques, Dressings & Post-Op Protocol',
    pdfs: ['surgery_1_saif_c0882ff8.pdf'],
  },
  {
    number: 21,
    title: 'Mucogingival Plastic Surgery & Papilla Reconstruction',
    pdfs: ['new_4_68a53d88.pdf', 'plastic_surgery_saif_a38f7b58.pdf'],
  },
  {
    number: 22,
    title: 'Smile Aesthetics, Gummy Smile (APE/VME) & Depigmentation',
    pdfs: ['plastic_surgery_saif_a38f7b58.pdf'],
  },
  {
    number: 23,
    title: 'Peri-Implant Health, Mucositis & Peri-Implantitis',
    pdfs: ['new_6_a0bfd245.pdf'],
  },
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

test('Periodontics keeps all 23 lecture tabs and loads each added lecture and source PDF', { timeout: 120_000 }, async () => {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('response', response => {
    if (response.url().startsWith(server.origin) && response.status() >= 400) {
      errors.push(`${response.status()} ${response.url()}`);
    }
  });

  try {
    await page.goto(`${server.origin}${previewPrefix}${modulePath}/index.html`, {
      waitUntil: 'domcontentloaded',
    });
    const tabs = page.getByRole('group', { name: 'Periodontology lecture tabs' });
    await tabs.waitFor();
    assert.equal(await tabs.getByRole('button').count(), 23);
    const existingLecture = tabs.getByRole('button', { name: /Lec 2: Furcation Part/ });
    assert.equal(await existingLecture.getAttribute('aria-pressed'), 'true');

    for (const lecture of lectures) {
      const tab = tabs.getByRole('button', { name: new RegExp(`Lec ${lecture.number}:`) });
      await tab.click();
      await page.getByRole('heading', { name: lecture.title, exact: true }).waitFor();
      assert.equal(await tab.getAttribute('aria-pressed'), 'true');

      const pdf = page.getByRole('link', { name: 'Open source lecture PDF' });
      const href = await pdf.getAttribute('href');
      assert.equal(href, `./assets/periodontology-lectures/${lecture.pdf}`);
      const response = await page.request.get(new URL(href, page.url()).href);
      assert.equal(response.status(), 200);
      assert.equal((await response.body()).subarray(0, 4).toString(), '%PDF');
    }

    for (const lecture of archivedLectures) {
      const tab = tabs.getByRole('button', { name: new RegExp(`Lec ${lecture.number}:`) });
      await tab.click();
      await page.getByRole('heading', { name: lecture.title, exact: true }).waitFor();
      assert.equal(await tab.getAttribute('aria-pressed'), 'true');

      const pdfLinks = page.getByRole('link', { name: 'Open source PDF' });
      assert.equal(await pdfLinks.count(), lecture.pdfs.length);
      for (const [index, filename] of lecture.pdfs.entries()) {
        const href = await pdfLinks.nth(index).getAttribute('href');
        assert.equal(href, `./assets/periodontics-interactive/${filename}`);
        const response = await page.request.get(new URL(href, page.url()).href);
        assert.equal(response.status(), 200);
        assert.equal((await response.body()).subarray(0, 4).toString(), '%PDF');
      }
    }

    assert.deepEqual(errors, [], 'Periodontics lectures load without browser or asset errors');
  } finally {
    await page.close();
  }
});
