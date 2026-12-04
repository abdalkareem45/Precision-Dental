import React, { useState } from 'react';
import { Sandbox2DCard } from '../../components/SandboxShells';

/**
 * 2D Sandbox 22.1: Giant Cell Diagnostic Dilemma — Serum Chemistry & Genetics Lab
 */
export const Sandbox2D22GiantCellDilemma: React.FC = () => {
  const [entity, setEntity] = useState<'cgcg' | 'brown_tumor' | 'cherubism' | 'abc' | 'fd_giant'>('brown_tumor');

  const profiles = {
    cgcg: {
      title: 'Central Giant Cell Granuloma (CGCG)',
      pth: 'Normal',
      ca: 'Normal',
      alp: 'Normal',
      phos: 'Normal',
      pthPct: 45,
      caPct: 50,
      phosPct: 50,
      genetics: 'Sporadic (<30 yrs, ~60% female, anterior mandible crossing midline)',
      clinicalRule: 'Microscopically identical to Brown Tumor and Cherubism — normal serum PTH/Ca/PO4 rules out hyperparathyroidism.',
    },
    brown_tumor: {
      title: 'Brown Tumor of Hyperparathyroidism',
      pth: 'HIGH ↑',
      ca: 'HIGH ↑',
      alp: 'HIGH ↑',
      phos: 'LOW ↓',
      pthPct: 92,
      caPct: 88,
      phosPct: 18,
      genetics: 'In children, commonly secondary HPT from chronic renal failure (↑ Creatinine & BUN)',
      clinicalRule: 'Indistinguishable from CGCG on biopsy! High PTH + High Ca + High ALP + LOW Phosphate establishes diagnosis; jaw lesions regress once endocrine cause resolves.',
    },
    cherubism: {
      title: 'Cherubism',
      pth: 'Normal',
      ca: 'Normal',
      alp: 'Normal / Mild ↑',
      phos: 'Normal',
      pthPct: 45,
      caPct: 50,
      phosPct: 50,
      genetics: 'Autosomal dominant — Chromosome 4p16.3 (c-Abl binding protein mutation)',
      clinicalRule: 'Presents as early as 14 months with symmetric bilateral mandibular angles + maxillary tuberosities/orbits, sparing condyle & body; regresses at skeletal maturity.',
    },
    abc: {
      title: 'Aneurysmal Bone Cyst (ABC)',
      pth: 'Normal',
      ca: 'Normal',
      alp: 'Normal',
      phos: 'Normal',
      pthPct: 45,
      caPct: 50,
      phosPct: 50,
      genetics: '<30 yrs (peak 2nd decade), posterior mandible',
      clinicalRule: 'Unilocular or multilocular radiolucency with multinucleated giant cells and reactive bone; soft-tissue extension raises recurrence risk.',
    },
    fd_giant: {
      title: 'Fibrous Dysplasia (Limited Giant Cell Foci)',
      pth: 'Normal',
      ca: 'Normal',
      alp: 'May ↑',
      phos: 'May ↓ (FGF23)',
      pthPct: 45,
      caPct: 50,
      phosPct: 35,
      genetics: 'Somatic GNAS1 mutation; FGF23 mediates renal phosphate wasting in polyostotic FD',
      clinicalRule: 'Giant cells are restricted to limited foci rather than diffuse sheets; ill-defined ground-glass radiographic appearance confirms FD.',
    },
  }[entity];

  return (
    <Sandbox2DCard
      indexLabel="Sandbox 22.1"
      title="Giant Cell Diagnostic Dilemma: Serum Chemistry & Genetics Resolver"
      subtitle="Multinucleated giant cells look identical under the microscope. Select each entity to compare PTH, Calcium, Phosphate, Alkaline Phosphatase, and genetic markers."
    >
      <div className="mb-4 flex flex-wrap gap-1.5">
        {(
          [
            ['brown_tumor', 'Brown Tumor (HPT)'],
            ['cgcg', 'CGCG'],
            ['cherubism', 'Cherubism (4p16.3)'],
            ['abc', 'Aneurysmal Bone Cyst'],
            ['fd_giant', 'Fibrous Dysplasia'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setEntity(id)}
            className={`min-h-[38px] rounded-lg border px-3 py-1.5 text-xs font-semibold ${
              entity === id
                ? 'border-[#C9A24B] bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                : 'border-[#E6E8EC] bg-[#FAF8F3] text-[#0B1F4D] dark:border-[#1E356D] dark:bg-[#081638] dark:text-[#FAF8F3]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-3 rounded-lg border border-[#E6E8EC] bg-[#FAF8F3] p-4 dark:border-[#1E356D] dark:bg-[#081638] lg:col-span-6">
          <div className="text-xs font-bold text-[#1B3A8C] dark:text-[#C9A24B]">Serum Biochemistry Panel</div>

          {[
            { label: 'Parathyroid Hormone (PTH)', val: profiles.pth, pct: profiles.pthPct, color: 'bg-[#1B3A8C] dark:bg-[#C9A24B]' },
            { label: 'Serum Calcium (Ca²⁺)', val: profiles.ca, pct: profiles.caPct, color: 'bg-amber-600' },
            { label: 'Serum Phosphate (PO₄³⁻)', val: profiles.phos, pct: profiles.phosPct, color: 'bg-sky-600' },
          ].map((row) => (
            <div key={row.label} className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="font-medium text-[#0B1F4D] dark:text-[#FAF8F3]">{row.label}</span>
                <span className="font-mono-tabular font-bold text-[#0B1F4D] dark:text-[#C9A24B]">{row.val}</span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#E6E8EC] dark:bg-[#1E356D]">
                <div className={`h-full transition-all duration-300 ${row.color}`} style={{ width: `${row.pct}%` }} />
              </div>
            </div>
          ))}

          <div className="pt-1 text-xs text-[#334155] dark:text-[#CBD5E1]">
            <strong className="text-[#0B1F4D] dark:text-[#FAF8F3]">Alkaline Phosphatase (ALP): </strong>
            <span className="font-mono-tabular">{profiles.alp}</span>
          </div>
        </div>

        <div className="space-y-3 rounded-lg border border-[#E6E8EC] bg-[#FAF8F3] p-4 text-xs dark:border-[#1E356D] dark:bg-[#081638] lg:col-span-6">
          <div className="font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">{profiles.title}</div>
          <div className="rounded-md border border-[#E6E8EC] bg-white p-3 dark:border-[#1E356D] dark:bg-[#0B1F4D]">
            <span className="font-bold text-[#1B3A8C] dark:text-[#C9A24B]">Genetics & Site: </span>
            <span className="text-[#334155] dark:text-[#CBD5E1]">{profiles.genetics}</span>
          </div>
          <p className="leading-relaxed text-[#334155] dark:text-[#CBD5E1]">{profiles.clinicalRule}</p>
        </div>
      </div>
    </Sandbox2DCard>
  );
};

/**
 * 2D Sandbox 22.2: Desmoplastic Fibroma vs Low-Grade Fibrosarcoma & Coast of Maine vs California
 */
export const Sandbox2D22HistologyAndCafeAuLait: React.FC = () => {
  const [histoMode, setHistoMode] = useState<'desmoplastic' | 'fibrosarcoma'>('desmoplastic');
  const [maculeMode, setMaculeMode] = useState<'maine' | 'california'>('maine');

  return (
    <Sandbox2DCard
      indexLabel="Sandbox 22.2"
      title="Microscopic Patterns (Desmoplastic Fibroma vs Fibrosarcoma) & Café-au-Lait Borders"
      subtitle="Contrast single-cell collagenous Desmoplastic Fibroma against herring-bone Low-Grade Fibrosarcoma, and Coast of Maine vs Coast of California macules."
    >
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Desmoplastic Fibroma vs Low-Grade Fibrosarcoma */}
        <div className="space-y-3 rounded-lg border border-[#E6E8EC] bg-[#FAF8F3] p-4 dark:border-[#1E356D] dark:bg-[#081638] lg:col-span-6">
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setHistoMode('desmoplastic')}
              className={`min-h-[34px] rounded-md border px-2.5 py-1 text-xs font-semibold ${
                histoMode === 'desmoplastic'
                  ? 'border-[#C9A24B] bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                  : 'border-[#E6E8EC] bg-white text-[#0B1F4D] dark:border-[#1E356D] dark:bg-[#0B1F4D] dark:text-[#FAF8F3]'
              }`}
            >
              Desmoplastic Fibroma
            </button>
            <button
              type="button"
              onClick={() => setHistoMode('fibrosarcoma')}
              className={`min-h-[34px] rounded-md border px-2.5 py-1 text-xs font-semibold ${
                histoMode === 'fibrosarcoma'
                  ? 'border-[#C9A24B] bg-[#DC2626] text-white'
                  : 'border-[#E6E8EC] bg-white text-[#0B1F4D] dark:border-[#1E356D] dark:bg-[#0B1F4D] dark:text-[#FAF8F3]'
              }`}
            >
              Low-Grade Fibrosarcoma
            </button>
          </div>

          <svg viewBox="0 0 340 135" className="w-full" role="img" aria-label="Spindle cell histology pattern">
            <rect x="4" y="4" width="332" height="127" rx="8" fill="#FDF2F8" stroke="#CBD5E1" />
            {histoMode === 'desmoplastic' ? (
              <g>
                {/* Abundant thick pink collagen fibers + sparse single-cell fibroblasts */}
                <path d="M 20 28 Q 160 18 320 35 M 15 58 Q 170 48 325 62 M 20 88 Q 165 78 320 94" stroke="#F472B6" strokeWidth="5" fill="none" opacity="0.6" />
                {[60, 145, 225, 95, 195, 275].map((x, idx) => (
                  <ellipse key={x} cx={x} cy={idx % 2 === 0 ? 32 : 76} rx="8" ry="2.6" fill="#4C1D95" />
                ))}
                <text x="170" y="120" textAnchor="middle" className="fill-[#0B1F4D] text-[10px] font-bold">
                  Single-Cell Pattern · Abundant Collagen · No Mitoses/Pleomorphism
                </text>
              </g>
            ) : (
              <g>
                {/* Interlacing Herring-Bone Fascicles + High cellularity */}
                {[0, 1, 2, 3].map((row) => (
                  <g key={row}>
                    <line x1={30 + row * 70} y1="20" x2={80 + row * 70} y2="62" stroke="#7C3AED" strokeWidth="3.5" />
                    <line x1={80 + row * 70} y1="62" x2={30 + row * 70} y2="104" stroke="#5B21B6" strokeWidth="3.5" />
                  </g>
                ))}
                <text x="170" y="120" textAnchor="middle" className="fill-[#991B1B] text-[10px] font-bold">
                  Herring-Bone Spindle Pattern · ↑ Mitoses/Pleomorphism · ↓ Collagen
                </text>
              </g>
            )}
          </svg>

          <p className="text-xs leading-relaxed text-[#334155] dark:text-[#CBD5E1]">
            {histoMode === 'desmoplastic'
              ? 'Presentation: 65% asymptomatic, 15% pain, 11% trismus/malocclusion, 7% tooth mobility, 2.65% dysesthesia. Ascending ramus is the most common jaw site.'
              : 'Low-Grade Fibrosarcoma: More common in paranasal sinuses & nose; 40–50% 5-year survival rate.'}
          </p>
        </div>

        {/* Coast of Maine vs Coast of California */}
        <div className="space-y-3 rounded-lg border border-[#E6E8EC] bg-[#FAF8F3] p-4 dark:border-[#1E356D] dark:bg-[#081638] lg:col-span-6">
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setMaculeMode('maine')}
              className={`min-h-[34px] rounded-md border px-2.5 py-1 text-xs font-semibold ${
                maculeMode === 'maine'
                  ? 'border-[#C9A24B] bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                  : 'border-[#E6E8EC] bg-white text-[#0B1F4D] dark:border-[#1E356D] dark:bg-[#0B1F4D] dark:text-[#FAF8F3]'
              }`}
            >
              "Coast of Maine" (PFD / McCune-Albright)
            </button>
            <button
              type="button"
              onClick={() => setMaculeMode('california')}
              className={`min-h-[34px] rounded-md border px-2.5 py-1 text-xs font-semibold ${
                maculeMode === 'california'
                  ? 'border-[#C9A24B] bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                  : 'border-[#E6E8EC] bg-white text-[#0B1F4D] dark:border-[#1E356D] dark:bg-[#0B1F4D] dark:text-[#FAF8F3]'
              }`}
            >
              "Coast of California" (Neurofibromatosis)
            </button>
          </div>

          <svg viewBox="0 0 340 135" className="w-full" role="img" aria-label="Cafe-au-lait macule border morphology">
            <rect x="4" y="4" width="332" height="127" rx="8" fill="#FDE6D8" stroke="#CBD5E1" />
            {maculeMode === 'maine' ? (
              <g>
                <path
                  d="M 95 45 L 118 28 L 132 42 L 155 24 L 178 39 L 204 26 L 222 48 L 245 45 L 235 68 L 252 82 L 220 96 L 195 85 L 172 104 L 145 86 L 118 100 L 106 78 L 82 68 Z"
                  fill="#9A6B43"
                  stroke="#784C28"
                  strokeWidth="2"
                />
                <text x="170" y="120" textAnchor="middle" className="fill-[#0B1F4D] text-[10px] font-bold">
                  Irregular Jagged Border ("Coast of Maine") — Polyostotic FD
                </text>
              </g>
            ) : (
              <g>
                <path
                  d="M 105 42 C 135 24, 210 26, 238 48 C 254 62, 248 92, 215 98 C 175 106, 125 98, 102 82 C 88 70, 90 50, 105 42 Z"
                  fill="#9A6B43"
                  stroke="#784C28"
                  strokeWidth="2"
                />
                <text x="170" y="120" textAnchor="middle" className="fill-[#0B1F4D] text-[10px] font-bold">
                  Smooth Regular Border ("Coast of California") — Neurofibromatosis
                </text>
              </g>
            )}
          </svg>

          <p className="text-xs leading-relaxed text-[#334155] dark:text-[#CBD5E1]">
            {maculeMode === 'maine'
              ? 'Seen in Jaffe-Lichtenstein syndrome (PFD + café-au-lait) and McCune-Albright syndrome (PFD + café-au-lait + endocrinopathies). Respects dorsal midline.'
              : 'Smooth-bordered café-au-lait macules are characteristic of neurofibromatosis rather than polyostotic fibrous dysplasia.'}
          </p>
        </div>
      </div>
    </Sandbox2DCard>
  );
};

/**
 * 2D Sandbox 22.3: Recurrence Rates & Therapy Contraindications Board
 */
export const Sandbox2D22RecurrenceAndTherapy: React.FC = () => {
  const [selectedMetric, setSelectedMetric] = useState<'df_recurrence' | 'fd_regrowth' | 'cgcg_adjuncts'>('df_recurrence');

  return (
    <Sandbox2DCard
      indexLabel="Sandbox 22.3"
      title="Surgical Recurrence Rates, Skeletal Maturity Regrowth & Therapy Contraindications"
      subtitle="Compare quantitative outcomes across Desmoplastic Fibroma (70% vs 20%), Fibrous Dysplasia (25–50% early regrowth & radiation sarcoma risk), and CGCG adjuncts."
    >
      <div className="mb-4 flex flex-wrap gap-1.5">
        {(
          [
            ['df_recurrence', 'Desmoplastic Fibroma Recurrence'],
            ['fd_regrowth', 'Fibrous Dysplasia Timing & RT Risk'],
            ['cgcg_adjuncts', 'Aggressive CGCG Medical Adjuncts'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setSelectedMetric(id)}
            className={`min-h-[38px] rounded-lg border px-3 py-1.5 text-xs font-semibold ${
              selectedMetric === id
                ? 'border-[#C9A24B] bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                : 'border-[#E6E8EC] bg-[#FAF8F3] text-[#0B1F4D] dark:border-[#1E356D] dark:bg-[#081638] dark:text-[#FAF8F3]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {selectedMetric === 'df_recurrence' && (
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-rose-300 bg-rose-50 p-4 dark:border-rose-800 dark:bg-rose-950/30">
            <div className="font-mono-tabular text-2xl font-bold text-rose-700 dark:text-rose-300">70%</div>
            <div className="mt-1 text-xs font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">Curettage Alone</div>
            <p className="mt-1 text-xs text-[#334155] dark:text-[#CBD5E1]">
              High local recurrence rate; chemotherapy and radiation show limited success and radiotherapy carries malignant transformation risk.
            </p>
          </div>
          <div className="rounded-lg border border-emerald-300 bg-emerald-50 p-4 dark:border-emerald-800 dark:bg-emerald-950/30">
            <div className="font-mono-tabular text-2xl font-bold text-emerald-700 dark:text-emerald-300">20%</div>
            <div className="mt-1 text-xs font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">Surgical Resection With Margins</div>
            <p className="mt-1 text-xs text-[#334155] dark:text-[#CBD5E1]">
              Definitive treatment of choice for intraosseous desmoplastic fibroma to dramatically lower recurrence.
            </p>
          </div>
        </div>
      )}

      {selectedMetric === 'fd_regrowth' && (
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-lg border border-[#E6E8EC] bg-[#FAF8F3] p-4 dark:border-[#1E356D] dark:bg-[#081638]">
            <div className="font-mono-tabular text-xl font-bold text-[#1B3A8C] dark:text-[#C9A24B]">25–50%</div>
            <div className="mt-1 text-xs font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">Early Recontouring Regrowth</div>
            <p className="mt-1 text-xs text-[#334155] dark:text-[#CBD5E1]">
              Cosmetic recontouring should wait until skeletal maturity because FD stabilizes after growth ceases.
            </p>
          </div>
          <div className="rounded-lg border border-[#E6E8EC] bg-[#FAF8F3] p-4 dark:border-[#1E356D] dark:bg-[#081638]">
            <div className="text-sm font-bold text-[#1B3A8C] dark:text-[#C9A24B]">IV Pamidronate / Alendronate</div>
            <p className="mt-1 text-xs text-[#334155] dark:text-[#CBD5E1]">
              Used in polyostotic FD to relieve bone pain, improve bone strength, and reduce osteolytic lesion progression.
            </p>
          </div>
          <div className="rounded-lg border border-rose-400 bg-rose-50 p-4 dark:border-rose-800 dark:bg-rose-950/30">
            <div className="text-sm font-bold text-rose-700 dark:text-rose-300">CONTRAINDICATED: Radiotherapy</div>
            <p className="mt-1 text-xs text-[#334155] dark:text-[#CBD5E1]">
              Radiation carries a severe risk of malignant transformation into osteosarcoma!
            </p>
          </div>
        </div>
      )}

      {selectedMetric === 'cgcg_adjuncts' && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { name: 'Resection (1.0 cm Margin)', note: 'Primary definitive treatment for aggressive CGCG with cortical perforation or root resorption.' },
            { name: 'Intralesional Corticosteroids', note: 'Medical adjunct to suppress osteoclastic giant cell activity and reduce surgical morbidity.' },
            { name: 'Calcitonin & Bisphosphonates', note: 'Inhibit osteoclastic bone resorption as non-surgical or neoadjuvant adjuncts.' },
            { name: 'Interferon Alfa', note: 'Anti-angiogenic adjuvant option in aggressive recurrent giant cell granulomas.' },
          ].map((item) => (
            <div key={item.name} className="rounded-lg border border-[#E6E8EC] bg-[#FAF8F3] p-3.5 text-xs dark:border-[#1E356D] dark:bg-[#081638]">
              <div className="font-bold text-[#1B3A8C] dark:text-[#C9A24B]">{item.name}</div>
              <p className="mt-1 text-[#334155] dark:text-[#CBD5E1]">{item.note}</p>
            </div>
          ))}
        </div>
      )}
    </Sandbox2DCard>
  );
};
