import React, { useState } from 'react';
import { Sandbox2DCard } from '../../components/SandboxShells';

/**
 * 2D Sandbox 21.1: Radiographic Differential & Odontoma 3-Stage Maturation Simulator
 */
export const Sandbox2D21RadiographicDiff: React.FC = () => {
  const [lesion, setLesion] = useState<'ameloblastoma' | 'okc' | 'dentigerous' | 'odontoma' | 'afo' | 'osteoma'>('ameloblastoma');
  const [odontomaStage, setOdontomaStage] = useState<1 | 2 | 3>(3);

  const info = {
    ameloblastoma: {
      title: 'Ameloblastoma (Without Mineralization)',
      features: 'Posterior mandible/angle (70%); multilocular "soap-bubble" or "honeycomb"; marked buccolingual expansion ("eggshell crackling") + root resorption.',
    },
    okc: {
      title: 'Odontogenic Keratocyst — OKC (Differential)',
      features: 'Grows anteroposteriorly through medullary bone with minimal buccolingual expansion and infrequent root resorption.',
    },
    dentigerous: {
      title: 'Dentigerous Cyst (Differential)',
      features: 'Unilocular pericoronal radiolucency strictly attached at the cementoenamel junction (CEJ) of an unerupted crown.',
    },
    odontoma: {
      title: `Odontoma — Radiologic Stage ${odontomaStage} of 3`,
      features:
        odontomaStage === 1
          ? 'Stage 1 (Radiolucent): Early lesion before mineralization — radiolucent zone lacking radiodense calcifications.'
          : odontomaStage === 2
          ? 'Stage 2 (Partial Calcification): Scattered central radiopacities emerging inside the radiolucent crypt (differentiate from peripheral AFO).'
          : 'Stage 3 (Mature Radiopaque Mass): Dense tooth-like mass (Compound = anterior mini-denticles; Complex = posterior amorphous mass) surrounded by thin radiolucent follicle rim.',
    },
    afo: {
      title: 'Ameloblastic Fibro-Odontoma (AFO)',
      features: 'Mixed radiolucent-radiopaque tumor with scattered radiopaque foci rather than the central cohesive radiodense mass of mature odontoma.',
    },
    osteoma: {
      title: 'Benign Osteoma',
      features: 'Dense homogeneous radiopaque bony mass that lacks a peripheral radiolucent dental follicle rim and lacks tooth-like radiodensity.',
    },
  }[lesion];

  return (
    <Sandbox2DCard
      indexLabel="Sandbox 21.1"
      title="Radiographic Differential & Odontoma 3-Stage Maturation Comparator"
      subtitle="Inspect panoramic/periapical lucency vs mineralization signatures differentiating Ameloblastoma, OKC, Dentigerous Cyst, Odontoma (Stages 1–3), AFO, and Osteoma."
    >
      <div className="mb-4 flex flex-wrap gap-1.5">
        {(
          [
            ['ameloblastoma', 'Ameloblastoma'],
            ['okc', 'OKC'],
            ['dentigerous', 'Dentigerous Cyst'],
            ['odontoma', 'Odontoma (3 Stages)'],
            ['afo', 'AFO'],
            ['osteoma', 'Osteoma'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setLesion(id)}
            className={`min-h-[36px] rounded-lg border px-3 py-1 text-xs font-semibold ${
              lesion === id
                ? 'border-[#C9A24B] bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                : 'border-[#E6E8EC] bg-[#FAF8F3] text-[#0B1F4D] dark:border-[#1E356D] dark:bg-[#081638] dark:text-[#FAF8F3]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-lg border border-[#E6E8EC] bg-[#FAF8F3] p-4 dark:border-[#1E356D] dark:bg-[#081638] lg:col-span-6">
          <svg viewBox="0 0 380 185" className="w-full" role="img" aria-label="Simulated jaw radiograph panel">
            <rect x="8" y="8" width="364" height="169" rx="8" fill="#0B162C" />
            {/* Cortical bone silhouette */}
            <path d="M 35 72 L 265 72 Q 305 72 315 28 L 342 30 L 332 142 Q 318 154 250 152 L 35 148 Z" fill="#1E293B" stroke="#64748B" strokeWidth="1.5" />
            {/* Molar Teeth */}
            <g fill="#E2E8F0">
              <rect x="75" y="42" width="24" height="28" rx="4" />
              <path d="M 80 70 L 76 108 L 86 70 M 94 70 L 98 108 L 88 70" fill="#CBD5E1" />
              <rect x="122" y="42" width="24" height="28" rx="4" />
              <path
                d={lesion === 'ameloblastoma' ? 'M 127 70 L 125 84 L 132 70 M 140 70 L 142 84 L 135 70' : 'M 127 70 L 123 108 L 133 70 M 141 70 L 145 108 L 135 70'}
                fill="#CBD5E1"
              />
            </g>

            {/* Lesion Visualization */}
            {lesion === 'ameloblastoma' && (
              <g>
                <circle cx="195" cy="108" r="24" fill="#020617" stroke="#94A3B8" strokeWidth="1.5" />
                <circle cx="222" cy="96" r="20" fill="#020617" stroke="#94A3B8" strokeWidth="1.5" />
                <circle cx="242" cy="118" r="19" fill="#020617" stroke="#94A3B8" strokeWidth="1.5" />
                <circle cx="172" cy="114" r="16" fill="#020617" stroke="#94A3B8" strokeWidth="1.5" />
                <text x="208" y="162" textAnchor="middle" className="fill-[#C9A24B] text-[9px] font-semibold">
                  Multilocular "Soap-Bubble" + Root Resorption
                </text>
              </g>
            )}

            {lesion === 'okc' && (
              <g>
                <ellipse cx="225" cy="110" rx="58" ry="18" fill="#020617" stroke="#94A3B8" strokeDasharray="3 2" />
                <text x="225" y="162" textAnchor="middle" className="fill-sky-300 text-[9px] font-semibold">
                  Anteroposterior Medullary Growth (Minimal Cortex Bulge)
                </text>
              </g>
            )}

            {lesion === 'dentigerous' && (
              <g>
                <circle cx="235" cy="96" r="28" fill="#020617" stroke="#94A3B8" strokeWidth="1.5" />
                <rect x="223" y="84" width="22" height="22" rx="4" fill="#E2E8F0" transform="rotate(-25 235 95)" />
                <text x="225" y="162" textAnchor="middle" className="fill-sky-300 text-[9px] font-semibold">
                  Pericoronal Lucency Attached at CEJ
                </text>
              </g>
            )}

            {lesion === 'odontoma' && (
              <g>
                <circle cx="210" cy="102" r="28" fill="#020617" stroke="#38BDF8" strokeWidth="1.5" />
                {odontomaStage === 2 && (
                  <g fill="#E2E8F0">
                    <circle cx="204" cy="98" r="6" />
                    <circle cx="218" cy="106" r="5" />
                    <circle cx="212" cy="92" r="4" />
                  </g>
                )}
                {odontomaStage === 3 && (
                  <path d="M 192 102 Q 198 84 218 86 Q 230 96 225 114 Q 204 122 192 102 Z" fill="#F8FAFC" stroke="#CBD5E1" />
                )}
                <text x="210" y="162" textAnchor="middle" className="fill-[#C9A24B] text-[9px] font-semibold">
                  Stage {odontomaStage} · Peripheral Radiolucent Follicle Rim
                </text>
              </g>
            )}

            {lesion === 'afo' && (
              <g>
                <circle cx="215" cy="102" r="28" fill="#020617" stroke="#94A3B8" strokeWidth="1.5" />
                <circle cx="198" cy="92" r="3.5" fill="#E2E8F0" />
                <circle cx="226" cy="90" r="3" fill="#E2E8F0" />
                <circle cx="210" cy="112" r="4" fill="#E2E8F0" />
                <circle cx="228" cy="112" r="3" fill="#E2E8F0" />
                <text x="215" y="162" textAnchor="middle" className="fill-amber-300 text-[9px] font-semibold">
                  Scattered Radiopaque Foci Within Radiolucency
                </text>
              </g>
            )}

            {lesion === 'osteoma' && (
              <g>
                <circle cx="215" cy="106" r="24" fill="#F1F5F9" />
                <text x="215" y="162" textAnchor="middle" className="fill-rose-300 text-[9px] font-semibold">
                  No Radiolucent Follicle Rim · Continuous With Bone
                </text>
              </g>
            )}
          </svg>

          {lesion === 'odontoma' && (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">Maturation Stage:</span>
              {([1, 2, 3] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setOdontomaStage(st)}
                  className={`min-h-[34px] rounded-md border px-3 py-1 text-xs font-semibold ${
                    odontomaStage === st
                      ? 'border-[#C9A24B] bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                      : 'border-[#E6E8EC] bg-white text-[#0B1F4D] dark:border-[#1E356D] dark:bg-[#0B1F4D] dark:text-[#FAF8F3]'
                  }`}
                >
                  Stage {st}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col justify-center space-y-3 rounded-lg border border-[#E6E8EC] bg-[#FAF8F3] p-4 text-xs dark:border-[#1E356D] dark:bg-[#081638] lg:col-span-6">
          <div className="font-bold text-[#1B3A8C] dark:text-[#C9A24B]">{info.title}</div>
          <p className="leading-relaxed text-[#334155] dark:text-[#CBD5E1]">{info.features}</p>
          <div className="rounded-md border border-[#E6E8EC] bg-white p-3 text-[11px] text-[#475569] dark:border-[#1E356D] dark:bg-[#0B1F4D] dark:text-[#CBD5E1]">
            <strong className="text-[#0B1F4D] dark:text-[#FAF8F3]">Clinical Pearl: </strong>
            Compound odontomas favor the anterior maxilla (multiple small denticles), while complex odontomas favor the posterior mandible (amorphous mass).
          </div>
        </div>
      </div>
    </Sandbox2DCard>
  );
};

/**
 * 2D Sandbox 21.2: BRAF p.V600E Molecular Pathway & Biopsy Strategy Planner
 */
export const Sandbox2D21BrafAndBiopsy: React.FC = () => {
  const [inhibitorActive, setInhibitorActive] = useState(false);
  const [biopsyType, setBiopsyType] = useState<'incisional' | 'excisional' | 'frozen'>('incisional');

  const biopsySpecs = {
    incisional: {
      title: 'Incisional Biopsy (Standard Pre-Operative Workup)',
      rule: 'Performed several weeks before definitive surgery to obtain an accurate histologic diagnosis and preclude surgical surprises.',
    },
    excisional: {
      title: 'Excisional Biopsy Indications',
      rule: 'Appropriate when radiographically completely calcified (teeth/cementum-like), in medically compromised patients avoiding two procedures, or small tumors (1.0–1.5 cm).',
    },
    frozen: {
      title: 'Intraoperative Frozen Section Constraints',
      rule: 'Useful for questionable soft-tissue margins, but dense cortical/calcified bone cannot be sectioned on a cryostat (nicks the microtome blade).',
    },
  }[biopsyType];

  return (
    <Sandbox2DCard
      indexLabel="Sandbox 21.2"
      title="BRAF p.V600E Signaling Cascade & Surgical Biopsy Selector"
      subtitle="Toggle targeted BRAF inhibition (>60% of mandibular ameloblastomas carry BRAF-V600E) and verify biopsy & curettage recurrence rules."
    >
      <div className="grid gap-6 lg:grid-cols-12">
        {/* BRAF Cascade */}
        <div className="rounded-lg border border-[#E6E8EC] bg-[#FAF8F3] p-4 dark:border-[#1E356D] dark:bg-[#081638] lg:col-span-6">
          <svg viewBox="0 0 380 155" className="w-full" role="img" aria-label="BRAF V600E pathway diagram">
            <rect x="12" y="20" width="110" height="48" rx="6" fill="#1B3A8C" />
            <text x="67" y="42" textAnchor="middle" className="fill-white text-[10px] font-bold">BRAF p.V600E</text>
            <text x="67" y="56" textAnchor="middle" className="fill-[#E6E8EC] text-[8.5px]">&gt;60% Mandibular</text>

            <path d="M 122 44 L 184 44" stroke={inhibitorActive ? '#64748B' : '#DC2626'} strokeWidth="3" strokeDasharray={inhibitorActive ? '4 3' : 'none'} />
            {inhibitorActive && (
              <g>
                <rect x="132" y="14" width="42" height="18" rx="4" fill="#C9A24B" />
                <text x="153" y="26" textAnchor="middle" className="fill-[#0B1F4D] text-[8.5px] font-bold">Inhibitor</text>
              </g>
            )}

            <rect x="186" y="20" width="182" height="48" rx="6" fill={inhibitorActive ? '#065F46' : '#991B1B'} />
            <text x="277" y="40" textAnchor="middle" className="fill-white text-[10px] font-bold">
              {inhibitorActive ? 'Substantial Tumor Regression' : 'Constitutive Proliferation'}
            </text>
            <text x="277" y="56" textAnchor="middle" className="fill-white/85 text-[8.5px]">
              {inhibitorActive ? 'Enables Bone-Preserving Removal' : 'Aggressive Expansion (1.5 cm Margin)'}
            </text>

            <text x="190" y="112" textAnchor="middle" className="fill-[#0B1F4D] dark:fill-[#FAF8F3] text-[10px] font-bold">
              Curettage Caution: "Shotgun Pattern of Recurrence"
            </text>
            <text x="190" y="129" textAnchor="middle" className="fill-[#475569] dark:fill-[#CBD5E1] text-[9px]">
              Raking tumor + 1–2 mm bone scatters residual ameloblastic cells into multiple marrow foci.
            </text>
          </svg>

          <button
            type="button"
            onClick={() => setInhibitorActive((v) => !v)}
            className="mt-2 min-h-[38px] w-full rounded-lg bg-[#1B3A8C] px-3 py-1.5 text-xs font-semibold text-white dark:bg-[#C9A24B] dark:text-[#0B1F4D]"
          >
            {inhibitorActive ? 'Targeted BRAF Inhibitor: ACTIVE (Neoadjuvant Shrinkage)' : 'Simulate Targeted BRAF Inhibitor'}
          </button>
        </div>

        {/* Biopsy Planner */}
        <div className="space-y-3 lg:col-span-6">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ['incisional', 'Incisional Biopsy'],
                ['excisional', 'Excisional Biopsy'],
                ['frozen', 'Frozen Section'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setBiopsyType(id)}
                className={`min-h-[36px] rounded-lg border px-3 py-1 text-xs font-semibold ${
                  biopsyType === id
                    ? 'border-[#C9A24B] bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                    : 'border-[#E6E8EC] bg-[#FAF8F3] text-[#0B1F4D] dark:border-[#1E356D] dark:bg-[#081638] dark:text-[#FAF8F3]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="rounded-lg border border-[#E6E8EC] bg-[#FAF8F3] p-4 text-xs dark:border-[#1E356D] dark:bg-[#081638]">
            <div className="font-bold text-[#1B3A8C] dark:text-[#C9A24B]">{biopsySpecs.title}</div>
            <p className="mt-1.5 leading-relaxed text-[#334155] dark:text-[#CBD5E1]">{biopsySpecs.rule}</p>
            <p className="mt-3 text-[11px] text-[#64748B] dark:text-[#94A3B8]">
              Note: Carnoy solution lacks proven efficacy in ameloblastoma; cryosurgery carries risk of pathologic fracture and bone sequestration.
            </p>
          </div>
        </div>
      </div>
    </Sandbox2DCard>
  );
};

/**
 * 2D Sandbox 21.3: WHO 5th Ed (2022) Taxonomy & Malignant Ameloblastoma Variants
 */
export const Sandbox2D21WhoAndMalignant: React.FC = () => {
  const [group, setGroup] = useState<'epithelial' | 'mesenchymal' | 'mixed' | 'malignant'>('epithelial');

  const items = {
    epithelial: [
      { name: 'Adenomatoid Odontogenic Tumour (AOT)', note: 'Benign epithelial tumor (WHO 2022).' },
      { name: 'Squamous Odontogenic Tumour', note: 'Benign epithelial tumor.' },
      { name: 'Calcifying Epithelial Odontogenic Tumour (CEOT)', note: 'Pindborg tumor; benign epithelial.' },
      { name: 'Ameloblastoma (Conventional, Unicystic, Extraosseous, Adenoid, Metastasizing)', note: '2nd most common odontogenic tumor; 70% posterior mandible.' },
    ],
    mesenchymal: [
      { name: 'Odontogenic Fibroma', note: 'Benign mesenchymal odontogenic tumor.' },
      { name: 'Odontogenic Myxoma', note: 'Locally aggressive mesenchymal tumor (radiolucent/trabeculated differential).' },
      { name: 'Cementoblastoma', note: 'True benign neoplasm of cementoblasts attached to root.' },
      { name: 'Cemento-ossifying Fibroma', note: 'Included under benign mesenchymal odontogenic tumors in WHO 5th Ed.' },
    ],
    mixed: [
      { name: 'Odontoma (Compound & Complex)', note: 'Most common odontogenic tumor (hamartoma); 2nd–3rd decade.' },
      { name: 'Ameloblastic Fibroma', note: 'True mixed epithelial & mesenchymal neoplasm.' },
      { name: 'Primordial Odontogenic Tumour', note: 'Benign mixed tumor.' },
      { name: 'Dentinogenic Ghost Cell Tumour', note: 'Solid counterpart of calcifying odontogenic cyst.' },
    ],
    malignant: [
      {
        name: 'Metastasizing (Malignant) Ameloblastoma',
        note: 'Demonstrates benign ameloblastoma histopathology in BOTH the primary jaw tumor and distant metastases (most commonly to the lungs).',
      },
      {
        name: 'Ameloblastic Carcinoma',
        note: 'Exhibits overt cytologic features of malignancy within the primary tumor; locally aggressive without necessarily metastasizing. Radiation/chemo reserved for palliation.',
      },
    ],
  }[group];

  return (
    <Sandbox2DCard
      indexLabel="Sandbox 21.3"
      title="WHO 5th Edition (2022) Taxonomy & Malignant Ameloblastoma Comparison"
      subtitle="Navigate WHO 2022 odontogenic tumor lineages and distinguish Metastasizing Ameloblastoma from Ameloblastic Carcinoma."
    >
      <div className="mb-4 flex flex-wrap gap-1.5">
        {(
          [
            ['epithelial', 'Benign Epithelial'],
            ['mesenchymal', 'Benign Mesenchymal'],
            ['mixed', 'Benign Mixed'],
            ['malignant', 'Malignant Variants'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setGroup(id)}
            className={`min-h-[38px] rounded-lg border px-3 py-1.5 text-xs font-semibold ${
              group === id
                ? 'border-[#C9A24B] bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                : 'border-[#E6E8EC] bg-[#FAF8F3] text-[#0B1F4D] dark:border-[#1E356D] dark:bg-[#081638] dark:text-[#FAF8F3]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {items.map((item) => (
          <div
            key={item.name}
            className="rounded-lg border border-[#E6E8EC] bg-[#FAF8F3] p-4 dark:border-[#1E356D] dark:bg-[#081638]"
          >
            <div className="text-xs font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">{item.name}</div>
            <p className="mt-1 text-xs leading-relaxed text-[#475569] dark:text-[#CBD5E1]">{item.note}</p>
          </div>
        ))}
      </div>
    </Sandbox2DCard>
  );
};
