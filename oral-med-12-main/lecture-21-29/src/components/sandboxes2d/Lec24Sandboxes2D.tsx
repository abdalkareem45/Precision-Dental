import React, { useState } from 'react';

export const Lec24VariantsAtlas2D: React.FC = () => {
  const [variant, setVariant] = useState<'fordyce' | 'leukoedema' | 'lymphoid' | 'geo'>('leukoedema');

  const variants = {
    fordyce: {
      name: 'Fordyce Spots (up to 80%)',
      site: 'Buccal mucosa & upper lip vermilion',
      sign: 'Asymptomatic 1–2 mm yellowish-white papules (ectopic sebaceous glands)',
      rule: 'No association with hyperlipidemia; reassurance only.',
    },
    leukoedema: {
      name: 'Leukoedema',
      site: 'Bilateral buccal mucosa (more common in darker-skinned individuals)',
      sign: 'Diffuse milky opalescent white-gray fold that DISAPPEARS when stretched',
      rule: 'Intracellular edema of spinous cells; stretch test distinguishes it from leukoplakia.',
    },
    lymphoid: {
      name: 'Unencapsulated Lymphoid Aggregates',
      site: 'Posterolateral tongue, tonsillar pillars & soft palate (Waldeyer ring)',
      sign: 'Smooth pink-yellow dome-shaped mucosal nodules',
      rule: 'Biopsy ONLY if unilateral and progressively enlarging (to exclude lymphoma/SCC).',
    },
    geo: {
      name: 'Geographic vs Fissured Tongue',
      site: 'Dorsal and lateral tongue',
      sign: 'Migratory bald erythematous patches with raised irregular white borders',
      rule: 'Benign condition; often co-exists with fissured tongue and mimics candidiasis.',
    },
  };

  const v = variants[variant];

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {(Object.keys(variants) as Array<keyof typeof variants>).map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => setVariant(k)}
            className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold border ${
              variant === k
                ? 'bg-[#1B3A8C] text-[#FAF8F3] border-[#1B3A8C] dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                : 'bg-white dark:bg-[#0B1F4D] text-[#0B1F4D] dark:text-[#E6E8EC] border-[#E6E8EC] dark:border-[#1E3A8A]'
            }`}
          >
            {variants[k].name.split(' (')[0]}
          </button>
        ))}
      </div>
      <div className="p-4 rounded-xl bg-[#FAF8F3] dark:bg-[#07122C] border border-[#E6E8EC] dark:border-[#1E3A8A] text-xs space-y-2 text-[#0B1F4D] dark:text-[#FAF8F3]">
        <div className="text-sm font-bold text-[#1B3A8C] dark:text-[#C9A24B]">{v.name}</div>
        <p><strong>Typical Site:</strong> {v.site}</p>
        <p><strong>Key Finding:</strong> {v.sign}</p>
        <p className="text-[#1B3A8C] dark:text-[#E6C97A]"><strong>Clinical Rule:</strong> {v.rule}</p>
      </div>
    </div>
  );
};

export const Lec24GingivalLumps2D: React.FC = () => {
  const [lump, setLump] = useState<'pg' | 'pof' | 'pgcg' | 'fibroma'>('pg');

  const lumps = {
    pg: {
      name: 'Pyogenic Granuloma / Pregnancy Tumor',
      demog: '>2:1 Female predilection · <5% of biopsies',
      histology: 'Lobular proliferation of endothelial vascular channels + acute/chronic inflammation.',
      course: 'High estrogen vascularity; pregnancy tumor often shrinks postpartum.',
    },
    pof: {
      name: 'Peripheral Ossifying / Cementifying Fibroma',
      demog: 'Teens & young women · Interdental papilla exclusively',
      histology: 'Calcifications (bone/cementum) inside hypercellular fibroblastic stroma.',
      course: 'Excise down to periosteum/PDL to reduce recurrence.',
    },
    pgcg: {
      name: 'Peripheral Giant Cell Granuloma (PGCG)',
      demog: 'Exclusively gingival · 5× more common than central GCG',
      histology: 'Multinucleated osteoclast-like giant cells in vascular hemorrhagic stroma.',
      course: 'Blue-purple gingival mass; occasionally causes superficial "cupping" alveolar bone resorption.',
    },
    fibroma: {
      name: 'Irritation Fibroma vs Giant Cell Fibroma',
      demog: 'Irritation (1% prevalence; cheek/lip bite) vs Giant Cell (<5%, gingiva)',
      histology: 'Irritation: dense hypocellular collagen. Giant cell: stellate & multinucleated fibroblasts.',
      course: 'Conservative surgical excision; low recurrence if irritant removed.',
    },
  };

  const c = lumps[lump];

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {(Object.keys(lumps) as Array<keyof typeof lumps>).map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => setLump(k)}
            className={`min-h-[40px] px-2.5 py-1.5 rounded-lg text-xs font-semibold border ${
              lump === k
                ? 'bg-[#1B3A8C] text-[#FAF8F3] border-[#1B3A8C] dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                : 'bg-white dark:bg-[#0B1F4D] text-[#0B1F4D] dark:text-[#E6E8EC] border-[#E6E8EC] dark:border-[#1E3A8A]'
            }`}
          >
            {k.toUpperCase()}
          </button>
        ))}
      </div>
      <div className="p-4 rounded-xl bg-[#FAF8F3] dark:bg-[#07122C] border border-[#E6E8EC] dark:border-[#1E3A8A] text-xs space-y-2 text-[#0B1F4D] dark:text-[#FAF8F3]">
        <div className="text-sm font-bold text-[#1B3A8C] dark:text-[#C9A24B]">{c.name}</div>
        <p><strong>Epidemiology:</strong> {c.demog}</p>
        <p><strong>Histopathology:</strong> {c.histology}</p>
        <p><strong>Management / Course:</strong> {c.course}</p>
      </div>
    </div>
  );
};

export const Lec24DentureLesions2D: React.FC = () => {
  const [entity, setEntity] = useState<'epulis' | 'iph'>('epulis');

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setEntity('epulis')}
          className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold border ${
            entity === 'epulis'
              ? 'bg-[#1B3A8C] text-[#FAF8F3] border-[#1B3A8C] dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
              : 'bg-white dark:bg-[#0B1F4D] text-[#0B1F4D] dark:text-[#E6E8EC] border-[#E6E8EC] dark:border-[#1E3A8A]'
          }`}
        >
          Epulis Fissuratum (&lt;0.5%)
        </button>
        <button
          type="button"
          onClick={() => setEntity('iph')}
          className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold border ${
            entity === 'iph'
              ? 'bg-[#1B3A8C] text-[#FAF8F3] border-[#1B3A8C] dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
              : 'bg-white dark:bg-[#0B1F4D] text-[#0B1F4D] dark:text-[#E6E8EC] border-[#E6E8EC] dark:border-[#1E3A8A]'
          }`}
        >
          Inflammatory Papillary Hyperplasia (3–4%)
        </button>
      </div>
      <div className="p-4 rounded-xl bg-[#FAF8F3] dark:bg-[#07122C] border border-[#E6E8EC] dark:border-[#1E3A8A] text-xs space-y-2 text-[#0B1F4D] dark:text-[#FAF8F3]">
        {entity === 'epulis' ? (
          <>
            <p className="font-bold text-[#1B3A8C] dark:text-[#C9A24B]">Epulis Fissuratum (Inflammatory Fibrous Hyperplasia)</p>
            <p>Forms dual/multiple hyperplastic folds in the alveolar vestibule <strong>split cleanly by an overextended denture flange</strong>.</p>
            <p><strong>Treatment:</strong> Relieve or remake the denture flange; excise residual fibrous tissue.</p>
          </>
        ) : (
          <>
            <p className="font-bold text-[#1B3A8C] dark:text-[#C9A24B]">Inflammatory Papillary Hyperplasia (Palatal)</p>
            <p>Affects 3–4% of ill-fitting/24-hour denture wearers with chronic <em>Candida</em> colonization. Resembles an <strong>&quot;overripe berry&quot;</strong> cobble surface on the hard palate.</p>
            <p><strong>Treatment:</strong> Antifungal therapy, nocturnal denture removal/hygiene; severe fibrous nodules may need surgical smoothing.</p>
          </>
        )}
      </div>
    </div>
  );
};

export const Lec24DrugHyperplasia2D: React.FC = () => {
  const [drug, setDrug] = useState<'phenytoin' | 'cyclosporine' | 'nifedipine'>('phenytoin');

  const drugs = {
    phenytoin: {
      title: 'Phenytoin (Anticonvulsant)',
      prevalence: '~50%',
      fibrosis: 92,
      detail: 'Produces the MOST dense fibrous collagenous enlargement among the 3 classic drug classes. Begins ~1 month post-initiation, favoring maxillary anterior gingiva.',
    },
    cyclosporine: {
      title: 'Cyclosporine (Immunosuppressant)',
      prevalence: '25–30%',
      fibrosis: 38,
      detail: 'Produces the LEAST fibrosis (more edematous, hyperemic, inflamed tissue). Synergizes severely when co-prescribed with calcium channel blockers.',
    },
    nifedipine: {
      title: 'Nifedipine & CCBs (Antihypertensive)',
      prevalence: '5–20%',
      fibrosis: 65,
      detail: 'Drives gingival fibroblast cytokine dysregulation and reduced matrix degradation; strict plaque control reduces clinical severity.',
    },
  };

  const cur = drugs[drug];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {(Object.keys(drugs) as Array<keyof typeof drugs>).map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => setDrug(k)}
            className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold border ${
              drug === k
                ? 'bg-[#1B3A8C] text-[#FAF8F3] border-[#1B3A8C] dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                : 'bg-white dark:bg-[#0B1F4D] text-[#0B1F4D] dark:text-[#E6E8EC] border-[#E6E8EC] dark:border-[#1E3A8A]'
            }`}
          >
            {drugs[k].title}
          </button>
        ))}
      </div>

      <div className="p-4 rounded-xl bg-[#FAF8F3] dark:bg-[#07122C] border border-[#E6E8EC] dark:border-[#1E3A8A] space-y-3 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-bold text-sm text-[#1B3A8C] dark:text-[#C9A24B]">{cur.title}</span>
          <span className="font-mono-tabular font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">Prevalence: {cur.prevalence}</span>
        </div>
        <div>
          <div className="flex justify-between font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">
            <span>Collagen Fibrosis Density</span>
            <span className="font-mono-tabular">{cur.fibrosis}%</span>
          </div>
          <div className="h-2.5 rounded-full bg-[#E6E8EC] dark:bg-[#10265E] mt-1 overflow-hidden">
            <div className="h-full bg-[#1B3A8C] dark:bg-[#C9A24B]" style={{ width: `${cur.fibrosis}%` }} />
          </div>
        </div>
        <p className="text-[#0B1F4D] dark:text-[#FAF8F3] leading-relaxed">{cur.detail}</p>
      </div>
    </div>
  );
};
