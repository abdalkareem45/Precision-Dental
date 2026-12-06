import React, { useState } from 'react';

export const Lec26BfolComparator2D: React.FC = () => {
  const [bfol, setBfol] = useState<'fd' | 'of' | 'cod'>('cod');
  const [codStage, setCodStage] = useState<1 | 2 | 3>(3);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => setBfol('fd')} className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold border ${bfol === 'fd' ? 'bg-[#1B3A8C] text-white border-[#1B3A8C] dark:bg-[#C9A24B] dark:text-[#0B1F4D]' : 'bg-white dark:bg-[#0B1F4D] text-[#0B1F4D] dark:text-[#E6E8EC] border-[#E6E8EC] dark:border-[#1E3A8A]'}`}>Fibrous Dysplasia (GNAS)</button>
        <button type="button" onClick={() => setBfol('of')} className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold border ${bfol === 'of' ? 'bg-[#1B3A8C] text-white border-[#1B3A8C] dark:bg-[#C9A24B] dark:text-[#0B1F4D]' : 'bg-white dark:bg-[#0B1F4D] text-[#0B1F4D] dark:text-[#E6E8EC] border-[#E6E8EC] dark:border-[#1E3A8A]'}`}>Ossifying Fibroma</button>
        <button type="button" onClick={() => setBfol('cod')} className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold border ${bfol === 'cod' ? 'bg-[#1B3A8C] text-white border-[#1B3A8C] dark:bg-[#C9A24B] dark:text-[#0B1F4D]' : 'bg-white dark:bg-[#0B1F4D] text-[#0B1F4D] dark:text-[#E6E8EC] border-[#E6E8EC] dark:border-[#1E3A8A]'}`}>Cemento-Osseous Dysplasia (COD)</button>
      </div>

      <div className="p-4 rounded-xl bg-[#FAF8F3] dark:bg-[#07122C] border border-[#E6E8EC] dark:border-[#1E3A8A] text-xs space-y-2.5 text-[#0B1F4D] dark:text-[#FAF8F3]">
        {bfol === 'fd' && (
          <>
            <div className="font-bold text-sm text-[#1B3A8C] dark:text-[#C9A24B]">Fibrous Dysplasia — Developmental Hamartoma (GNAS Mutation)</div>
            <p><strong>Radiograph:</strong> Ill-defined homogeneous <strong>&quot;ground-glass&quot;</strong> appearance blending imperceptibly into surrounding bone. Typically begins in childhood and ceases growth at puberty; elevated serum ALP.</p>
            <p><strong>Clinical Forms:</strong> Monostotic vs Polyostotic (McCune-Albright). Gritty feel during surgical recontouring.</p>
          </>
        )}
        {bfol === 'of' && (
          <>
            <div className="font-bold text-sm text-[#1B3A8C] dark:text-[#C9A24B]">Ossifying Fibroma — True Benign Neoplasm (PDL Origin)</div>
            <p><strong>Demographics &amp; Radiograph:</strong> 3rd–4th decade females; <strong>well-circumscribed</strong> mandibular lesion surrounded by a radiolucent rim (shells out cleanly). Juvenile ossifying fibroma behaves aggressively.</p>
          </>
        )}
        {bfol === 'cod' && (
          <>
            <div className="font-bold text-sm text-[#1B3A8C] dark:text-[#C9A24B]">Cemento-Osseous Dysplasia — 3-Stage Reactive Maturation</div>
            <div className="flex gap-2 py-1">
              {([1, 2, 3] as const).map((s) => (
                <button key={s} type="button" onClick={() => setCodStage(s)} className={`px-2.5 py-1 rounded font-semibold border ${codStage === s ? 'bg-[#C9A24B] text-[#0B1F4D] border-[#C9A24B]' : 'bg-white dark:bg-[#0B1F4D] border-[#E6E8EC] dark:border-[#1E3A8A]'}`}>
                  Stage {s}
                </button>
              ))}
            </div>
            <p>
              {codStage === 1
                ? 'Stage 1 (Osteolytic): Well-defined periapical radiolucencies at VITAL teeth (mimics radicular cyst — ALWAYS vitality test before endodontics!).'
                : codStage === 2
                ? 'Stage 2 (Cementoblastic): Mixed radiolucent-radiopaque foci as woven bone/cementum coalesces.'
                : 'Stage 3 (Mature Sclerotic): Dense avascular radiopaque masses with thin radiolucent rim.'}
            </p>
            <p className="text-red-700 dark:text-red-400 font-semibold">
              Subtypes: Periapical (vital anterior mandible) · Focal (posterior) · Florid (Black women &gt;40, multiple quadrants). AVOID extractions, surgery &amp; implants in Florid COD → high risk of chronic osteomyelitis!
            </p>
          </>
        )}
      </div>
    </div>
  );
};

export const Lec26GiantCellLab2D: React.FC = () => {
  const [entity, setEntity] = useState<'cgcg' | 'abc' | 'cherubism' | 'paget'>('cgcg');

  const data = {
    cgcg: {
      title: 'Central Giant Cell Granuloma (CGCG)',
      ca: 'Normal (Unless Hyperparathyroidism!)',
      alp: 'Normal',
      pth: 'MUST CHECK PTH to exclude Brown Tumor',
      pearl: '<30 yrs, anterior to 1st molar, often crosses midline. Tx: curettage, calcitonin, intralesional steroids, or denosumab (11–49% recurrence).',
    },
    abc: {
      title: 'Aneurysmal Bone Cyst (ABC)',
      ca: 'Normal',
      alp: 'Normal',
      pth: 'Normal (USP6 gene rearrangement 17p13)',
      pearl: '<30 yrs; rapid painful swelling with blood-filled sinusoidal spaces lacking endothelial lining.',
    },
    cherubism: {
      title: 'Cherubism (Autosomal Dominant)',
      ca: 'Normal Ca & Phosphorus',
      alp: 'Elevated ALP',
      pth: 'Normal',
      pearl: '100% penetrance males / 50–75% females. Symmetrical jaw expansion, displaced teeth, "eyes looking toward heaven", lymphadenopathy regresses by age 12; stabilizes/resolves in adulthood.',
    },
    paget: {
      title: "Paget's Disease of Bone (>45 yrs)",
      ca: 'Normal Serum Ca / ↑ Urinary Ca & Hydroxyproline',
      alp: 'Markedly Elevated Serum ALP',
      pth: 'Normal',
      pearl: 'Viral intranuclear inclusions in osteoclasts; maxilla "leontiasis ossea" (dentures become tight), "cotton-wool" radiopacities, loss of lamina dura, hypercementosis.',
    },
  };

  const c = data[entity];

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {(Object.keys(data) as Array<keyof typeof data>).map((k) => (
          <button key={k} type="button" onClick={() => setEntity(k)} className={`min-h-[40px] px-2.5 py-1.5 rounded-lg text-xs font-semibold border ${entity === k ? 'bg-[#1B3A8C] text-white border-[#1B3A8C] dark:bg-[#C9A24B] dark:text-[#0B1F4D]' : 'bg-white dark:bg-[#0B1F4D] text-[#0B1F4D] dark:text-[#E6E8EC] border-[#E6E8EC] dark:border-[#1E3A8A]'}`}>
            {data[k].title.split(' (')[0]}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
        <div className="p-3 rounded-lg bg-[#FAF8F3] dark:bg-[#07122C] border border-[#E6E8EC] dark:border-[#1E3A8A]">
          <div className="text-[11px] font-bold text-[#C9A24B]">Calcium / Phosphorus</div>
          <div className="font-semibold text-[#0B1F4D] dark:text-[#FAF8F3] mt-1">{c.ca}</div>
        </div>
        <div className="p-3 rounded-lg bg-[#FAF8F3] dark:bg-[#07122C] border border-[#E6E8EC] dark:border-[#1E3A8A]">
          <div className="text-[11px] font-bold text-[#C9A24B]">Serum ALP</div>
          <div className="font-semibold text-[#0B1F4D] dark:text-[#FAF8F3] mt-1">{c.alp}</div>
        </div>
        <div className="p-3 rounded-lg bg-[#FAF8F3] dark:bg-[#07122C] border border-[#E6E8EC] dark:border-[#1E3A8A]">
          <div className="text-[11px] font-bold text-[#C9A24B]">PTH / Molecular Marker</div>
          <div className="font-semibold text-[#0B1F4D] dark:text-[#FAF8F3] mt-1">{c.pth}</div>
        </div>
      </div>
      <div className="p-3.5 rounded-xl bg-white dark:bg-[#0B1F4D] border border-[#E6E8EC] dark:border-[#1E3A8A] text-xs text-[#0B1F4D] dark:text-[#FAF8F3]">
        {c.pearl}
      </div>
    </div>
  );
};

export const Lec26CystsMap2D: React.FC = () => {
  const [cyst, setCyst] = useState<'radicular' | 'dentigerous' | 'okc' | 'lpc' | 'goc' | 'pseudocyst'>('okc');

  const map = {
    radicular: 'Radicular / Residual Cyst: Most common inflammatory odontogenic cyst; nonvital tooth apex, derived from epithelial rests of Malassez.',
    dentigerous: 'Dentigerous & Eruption Cyst: Attaches at CEJ around crown of impacted mandibular 3rd molar or maxillary canine.',
    okc: 'Odontogenic Keratocyst (OKC): 8–10 cell parakeratinized wavy lining; anteroposterior medullary growth; high recurrence; linked to Gorlin-Goltz (nevoid basal cell carcinoma) syndrome.',
    lpc: 'Lateral Periodontal / Botryoid Cyst: Vital mandibular premolar/canine lateral root; grape-like multilocular botryoid variant.',
    goc: 'Glandular Odontogenic Cyst vs Calcifying (Gorlin) Cyst: GOC shows hobnail/clear cells + microcysts (aggressive). Gorlin cyst (~20% associated with odontoma) shows ghost cells & calcifications.',
    pseudocyst: 'Traumatic / Simple Bone Cyst (Pseudocyst) vs Nasopalatine: No epithelial lining, young trauma history, scallops between vital roots. Nasopalatine = 4:1 female/male non-odontogenic duct cyst.',
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {(Object.keys(map) as Array<keyof typeof map>).map((k) => (
          <button key={k} type="button" onClick={() => setCyst(k)} className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold border ${cyst === k ? 'bg-[#1B3A8C] text-white border-[#1B3A8C] dark:bg-[#C9A24B] dark:text-[#0B1F4D]' : 'bg-white dark:bg-[#0B1F4D] text-[#0B1F4D] dark:text-[#E6E8EC] border-[#E6E8EC] dark:border-[#1E3A8A]'}`}>
            {k.toUpperCase()}
          </button>
        ))}
      </div>
      <div className="p-4 rounded-xl bg-[#FAF8F3] dark:bg-[#07122C] border border-[#E6E8EC] dark:border-[#1E3A8A] text-xs text-[#0B1F4D] dark:text-[#FAF8F3] leading-relaxed">
        {map[cyst]}
      </div>
    </div>
  );
};

export const Lec26TumorsLab2D: React.FC = () => {
  const [tumor, setTumor] = useState<'aot' | 'ceot' | 'odontoma' | 'gardner'>('aot');

  const items = {
    aot: {
      title: 'Adenomatoid Odontogenic Tumor (AOT)',
      detail: 'Anterior maxilla, females <20 yrs, ~70% associated with impacted canine ("two-thirds tumor"); often extends beyond CEJ with snowflake calcifications.',
    },
    ceot: {
      title: 'Pindborg Tumor (CEOT)',
      detail: 'Epithelial tumor containing eosinophilic amyloid + concentric calcifications (Liesegang rings); ~20% recurrence rate.',
    },
    odontoma: {
      title: 'Compound vs Complex Odontoma (Mixed)',
      detail: 'Compound: anterior maxilla miniature tooth-like structures. Complex: posterior mandible amorphous radiopaque calcified mass.',
    },
    gardner: {
      title: 'Gardner Syndrome & Osteoma / Osteoblastoma',
      detail: 'Gardner syndrome (AD): multiple jaw osteomas PRECEDE familial adenomatous colonic polyps (100% malignant potential if untreated) + supernumerary teeth + CHRPE + epidermoid/desmoid tumors.',
    },
  };

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {(Object.keys(items) as Array<keyof typeof items>).map((k) => (
          <button key={k} type="button" onClick={() => setTumor(k)} className={`min-h-[38px] px-2.5 py-1.5 rounded-lg text-xs font-semibold border ${tumor === k ? 'bg-[#1B3A8C] text-white border-[#1B3A8C] dark:bg-[#C9A24B] dark:text-[#0B1F4D]' : 'bg-white dark:bg-[#0B1F4D] text-[#0B1F4D] dark:text-[#E6E8EC] border-[#E6E8EC] dark:border-[#1E3A8A]'}`}>
            {items[k].title.split(' (')[0]}
          </button>
        ))}
      </div>
      <div className="p-4 rounded-xl bg-[#FAF8F3] dark:bg-[#07122C] border border-[#E6E8EC] dark:border-[#1E3A8A] text-xs text-[#0B1F4D] dark:text-[#FAF8F3] leading-relaxed">
        <div className="font-bold text-sm text-[#1B3A8C] dark:text-[#C9A24B] mb-1">{items[tumor].title}</div>
        {items[tumor].detail}
      </div>
    </div>
  );
};
