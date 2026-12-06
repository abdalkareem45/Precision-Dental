import React, { useState } from 'react';

export const Lec21HpaAxis2D: React.FC = () => {
  const [autoantibodyLevel, setAutoantibodyLevel] = useState(70); // 21-hydroxylase antibodies
  const [steroidReplaced, setSteroidReplaced] = useState(false);

  const cortisol = steroidReplaced ? 320 : Math.max(25, Math.round(420 - autoantibodyLevel * 4.2));
  const acthMsh = steroidReplaced ? 35 : Math.min(280, Math.round(25 + autoantibodyLevel * 2.5));
  const sodium = steroidReplaced ? 139 : Math.max(122, Math.round(140 - autoantibodyLevel * 0.16));
  const potassium = steroidReplaced ? 4.2 : Number((3.9 + autoantibodyLevel * 0.022).toFixed(1));
  const lowCortisol = cortisol < 100;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
        <div className="md:col-span-7 bg-[#FAF8F3] dark:bg-[#07122C] rounded-xl border border-[#E6E8EC] dark:border-[#1E3A8A]/70 p-4">
          <svg viewBox="0 0 420 230" className="w-full h-auto" role="img" aria-label="HPA Axis POMC to ACTH and alpha-MSH melanogenesis diagram">
            {/* Pituitary */}
            <rect x="20" y="18" width="150" height="58" rx="10" fill="#1B3A8C" />
            <text x="95" y="42" textAnchor="middle" fill="#FAF8F3" fontSize="11" fontWeight="700">
              Anterior Pituitary (POMC)
            </text>
            <text x="95" y="59" textAnchor="middle" fill="#E6C97A" fontSize="10">
              ACTH + α-MSH (13 shared AA)
            </text>

            {/* Adrenal */}
            <rect x="250" y="18" width="150" height="58" rx="10" fill={lowCortisol ? '#991B1B' : '#0B1F4D'} />
            <text x="325" y="42" textAnchor="middle" fill="#FAF8F3" fontSize="11" fontWeight="700">
              Adrenal Cortex
            </text>
            <text x="325" y="59" textAnchor="middle" fill="#FAF8F3" fontSize="10">
              21-Hydroxylase {lowCortisol ? '(Blocked)' : '(Active)'}
            </text>

            {/* Negative feedback arrow */}
            <path
              d="M 250 38 L 176 38"
              stroke={steroidReplaced ? '#16A34A' : '#DC2626'}
              strokeWidth={steroidReplaced ? '3' : '1.5'}
              strokeDasharray={steroidReplaced ? '0' : '4 3'}
            />
            <text x="213" y="30" textAnchor="middle" fill="#C9A24B" fontSize="9" fontWeight="700">
              {steroidReplaced ? 'Feedback Restored' : 'Lost Feedback'}
            </text>

            {/* ACTH -> Basal Melanocyte */}
            <path
              d="M 95 76 L 95 142"
              stroke="#C9A24B"
              strokeWidth={1.5 + (acthMsh / 280) * 4}
            />
            <rect x="20" y="144" width="380" height="70" rx="10" fill={acthMsh > 130 ? '#7C4A3A' : '#E5989B'} />
            <text x="210" y="172" textAnchor="middle" fill="#FAF8F3" fontSize="12" fontWeight="700">
              Basal Oral Melanocytes → Diffuse Patchy Oral Melanosis
            </text>
            <text x="210" y="192" textAnchor="middle" fill="#FAF8F3" fontSize="10">
              Any intraoral site · May be 1st clinical sign · Chronic &gt; Acute Addison&apos;s
            </text>
          </svg>
        </div>

        <div className="md:col-span-5 space-y-3">
          <div className="grid grid-cols-2 gap-2.5">
            <div className="p-3 rounded-lg border border-[#E6E8EC] dark:border-[#1E3A8A]/70 bg-white dark:bg-[#0B1F4D]">
              <div className="text-[11px] text-[#0B1F4D]/70 dark:text-[#E6E8EC]/70">9 AM Cortisol</div>
              <div className={`text-lg font-bold font-mono-tabular ${lowCortisol ? 'text-red-600 dark:text-red-400' : 'text-[#1B3A8C] dark:text-[#C9A24B]'}`}>
                {cortisol} nmol/L
              </div>
              <div className="text-[10px] text-[#0B1F4D]/65 dark:text-[#E6E8EC]/65">
                {lowCortisol ? 'Diagnostic < 100 nmol/L' : 'Normal / Replaced'}
              </div>
            </div>
            <div className="p-3 rounded-lg border border-[#E6E8EC] dark:border-[#1E3A8A]/70 bg-white dark:bg-[#0B1F4D]">
              <div className="text-[11px] text-[#0B1F4D]/70 dark:text-[#E6E8EC]/70">POMC / α-MSH Drive</div>
              <div className="text-lg font-bold font-mono-tabular text-[#1B3A8C] dark:text-[#C9A24B]">
                {acthMsh} pg/mL
              </div>
              <div className="text-[10px] text-[#0B1F4D]/65 dark:text-[#E6E8EC]/65">Melanocyte stimulus</div>
            </div>
            <div className="p-3 rounded-lg border border-[#E6E8EC] dark:border-[#1E3A8A]/70 bg-white dark:bg-[#0B1F4D]">
              <div className="text-[11px] text-[#0B1F4D]/70 dark:text-[#E6E8EC]/70">Serum Na⁺</div>
              <div className="text-lg font-bold font-mono-tabular text-[#0B1F4D] dark:text-[#FAF8F3]">
                {sodium} mmol/L
              </div>
              <div className="text-[10px] text-[#0B1F4D]/65 dark:text-[#E6E8EC]/65">
                {sodium < 135 ? 'Hyponatremia' : 'Normonatremia'}
              </div>
            </div>
            <div className="p-3 rounded-lg border border-[#E6E8EC] dark:border-[#1E3A8A]/70 bg-white dark:bg-[#0B1F4D]">
              <div className="text-[11px] text-[#0B1F4D]/70 dark:text-[#E6E8EC]/70">Serum K⁺</div>
              <div className="text-lg font-bold font-mono-tabular text-[#0B1F4D] dark:text-[#FAF8F3]">
                {potassium} mmol/L
              </div>
              <div className="text-[10px] text-[#0B1F4D]/65 dark:text-[#E6E8EC]/65">
                {potassium > 5.0 ? 'Hyperkalemia' : 'Normal range'}
              </div>
            </div>
          </div>

          <label className="block text-xs font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">
            Autoimmune 21-Hydroxylase Destruction: <span className="font-mono-tabular text-[#1B3A8C] dark:text-[#C9A24B]">{autoantibodyLevel}%</span>
            <input
              type="range"
              min={0}
              max={100}
              value={autoantibodyLevel}
              onChange={(e) => setAutoantibodyLevel(Number(e.target.value))}
              className="w-full mt-1.5 accent-[#1B3A8C] dark:accent-[#C9A24B]"
            />
          </label>

          <button
            type="button"
            onClick={() => setSteroidReplaced((s) => !s)}
            className={`w-full min-h-[42px] px-3 py-2 rounded-lg text-xs font-semibold border transition-colors ${
              steroidReplaced
                ? 'bg-[#C9A24B] text-[#0B1F4D] border-[#C9A24B]'
                : 'bg-[#1B3A8C] text-[#FAF8F3] border-[#1B3A8C]'
            }`}
          >
            {steroidReplaced
              ? 'Glucocorticoid + Mineralocorticoid + DHEA Active (Click to Stop)'
              : 'Administer Glucocorticoid + Mineralocorticoid Replacement'}
          </button>
        </div>
      </div>
    </div>
  );
};

export const Lec21SystemicDdx2D: React.FC = () => {
  const [selectedId, setSelectedId] = useState<'pbc' | 'carotenemia' | 'b12' | 'hemochromatosis' | 'graves'>('pbc');

  const items = {
    pbc: {
      name: 'Primary Biliary Cirrhosis (PBC)',
      marker: 'Antimitochondrial Antibodies (AMA)',
      skin: 'Yellow-green jaundice (end-stage) + up to 47% early diffuse melanosis',
      oral: 'INVOLVED — Diffuse oral melanosis early; mucosal icterus in late bile duct failure',
      skinFill: '#EAB308',
      oralFill: '#D97706',
      note: 'Middle-aged women. Stage 1–2 has normal life expectancy; advanced stages average 10–15 years.',
    },
    carotenemia: {
      name: 'Carotenemia / Lycopenemia',
      marker: 'Dietary β-carotene / lycopene excess',
      skin: 'Yellow-orange skin (palms, soles, nasolabial folds)',
      oral: 'SPARED — Does NOT stain oral mucosa or sclera (key DDx from jaundice)',
      skinFill: '#F59E0B',
      oralFill: '#F2A3A9',
      note: 'Crucial clinical discriminator: normal sclera and pink oral mucosa rule out hyperbilirubinemia.',
    },
    b12: {
      name: 'Vitamin B12 (Cobalamin) Deficiency',
      marker: 'Megaloblastic anemia · Neurologic symptoms',
      skin: 'Pale lemon-yellow tint + occasional hyperpigmentation',
      oral: 'INVOLVED — Glossitis/burning/erythema + rare Addison-like melanosis resolving on B12 therapy',
      skinFill: '#FDE68A',
      oralFill: '#B94854',
      note: 'Oral melanosis and mucosal burning resolve once cobalamin levels are restored.',
    },
    hemochromatosis: {
      name: 'Hemochromatosis ("Bronze Diabetes")',
      marker: 'Excess Hemosiderin · Cirrhosis, DM, Heart Failure',
      skin: '>90% Bronze skin pigmentation',
      oral: 'INVOLVED — Blue-gray to brown palate & gingiva (Lower labial gland biopsy)',
      skinFill: '#92400E',
      oralFill: '#475569',
      note: 'Lower labial minor salivary gland biopsy demonstrates basilar melanin + golden-brown hemosiderin.',
    },
    graves: {
      name: "Hyperthyroidism (Graves' Disease)",
      marker: 'Elevated T3/T4 · Suppressed TSH',
      skin: 'Warm moist skin; hyperpigmentation prominent in darker skin tones',
      oral: 'INVOLVED in ≥40% of Black patients (rare in Caucasians); resolves with thyroid tx',
      skinFill: '#B45309',
      oralFill: '#7C4A3A',
      note: 'Melanosis fades progressively once euthyroid state is achieved.',
    },
  };

  const cur = items[selectedId];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {(Object.keys(items) as Array<keyof typeof items>).map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => setSelectedId(k)}
            className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
              selectedId === k
                ? 'bg-[#1B3A8C] text-[#FAF8F3] border-[#1B3A8C] dark:bg-[#C9A24B] dark:text-[#0B1F4D] dark:border-[#C9A24B]'
                : 'bg-white dark:bg-[#0B1F4D] text-[#0B1F4D] dark:text-[#E6E8EC] border-[#E6E8EC] dark:border-[#1E3A8A]'
            }`}
          >
            {items[k].name}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
        <div className="md:col-span-5 bg-[#FAF8F3] dark:bg-[#07122C] rounded-xl border border-[#E6E8EC] dark:border-[#1E3A8A]/70 p-4">
          <svg viewBox="0 0 260 190" className="w-full h-auto" role="img" aria-label="Skin versus Oral Mucosa involvement comparator">
            <rect x="20" y="20" width="100" height="145" rx="14" fill={cur.skinFill} stroke="#0B1F4D" strokeWidth="2" />
            <text x="70" y="88" textAnchor="middle" fill="#0B1F4D" fontSize="12" fontWeight="700">SKIN</text>
            <text x="70" y="106" textAnchor="middle" fill="#0B1F4D" fontSize="9">Systemic Surface</text>

            <rect x="140" y="20" width="100" height="145" rx="14" fill={cur.oralFill} stroke="#0B1F4D" strokeWidth="2" />
            <text x="190" y="88" textAnchor="middle" fill="#FAF8F3" fontSize="12" fontWeight="700">ORAL MUCOSA</text>
            <text x="190" y="106" textAnchor="middle" fill="#FAF8F3" fontSize="9">
              {selectedId === 'carotenemia' ? 'SPARED' : 'INVOLVED'}
            </text>
          </svg>
        </div>

        <div className="md:col-span-7 space-y-2.5 text-sm">
          <div className="p-3 rounded-lg bg-white dark:bg-[#0B1F4D] border border-[#E6E8EC] dark:border-[#1E3A8A]">
            <div className="text-xs font-bold text-[#1B3A8C] dark:text-[#C9A24B]">Diagnostic Hallmark</div>
            <p className="text-[#0B1F4D] dark:text-[#FAF8F3] font-medium mt-0.5">{cur.marker}</p>
          </div>
          <div className="p-3 rounded-lg bg-white dark:bg-[#0B1F4D] border border-[#E6E8EC] dark:border-[#1E3A8A]">
            <div className="text-xs font-bold text-[#1B3A8C] dark:text-[#C9A24B]">Skin vs Oral Presentation</div>
            <p className="text-xs text-[#0B1F4D]/85 dark:text-[#E6E8EC]/90 mt-1"><strong>Skin:</strong> {cur.skin}</p>
            <p className="text-xs text-[#0B1F4D]/85 dark:text-[#E6E8EC]/90 mt-1"><strong>Oral:</strong> {cur.oral}</p>
          </div>
          <p className="text-xs text-[#0B1F4D]/80 dark:text-[#E6E8EC]/80">{cur.note}</p>
        </div>
      </div>
    </div>
  );
};

export const Lec21SyndromesLab2D: React.FC = () => {
  const [syndrome, setSyndrome] = useState<'pjs' | 'nf1' | 'hiv' | 'vitiligo'>('pjs');

  const data = {
    pjs: {
      title: 'Peutz-Jeghers Syndrome',
      gene: 'STK11 / LKB1 Tumor Suppressor (AD)',
      lesion: '<0.5 cm perioral/lip/hand/foot macules (NOT sun-dependent)',
      histology: '↑ Basilar melanin WITHOUT ↑ melanocyte number',
      systemic: 'Intestinal hamartomatous polyposis + elevated GI/extracolonic cancer risk',
      badge: 'Circumoral Macules',
    },
    nf1: {
      title: 'Neurofibromatosis Type 1 (NF-1)',
      gene: 'NF1 Gene (Chromosome 17, AD)',
      lesion: 'Multiple Café au Lait macules + oral neurofibromas',
      histology: 'Basilar melanosis + Giant Melanosomes (Macromelanosomes)',
      systemic: "Crowe's sign (axillary/inguinal freckling) + Lisch nodules (iris hamartomas)",
      badge: 'Macromelanosomes',
    },
    hiv: {
      title: 'HIV / AIDS Melanosis',
      gene: 'CD4 < 200 cells/µL correlation',
      lesion: 'Buccal mucosa most common site; diffuse brown macules',
      histology: 'Drug-induced (antifungals/antiretrovirals), adrenalitis, or ↑ α-MSH',
      systemic: 'Also linked to Kaposi sarcoma & oral candidiasis when CD4 drops',
      badge: 'CD4 < 200',
    },
    vitiligo: {
      title: 'Labial & Oral Vitiligo',
      gene: 'Autoimmune Melanocyte Loss (0.5–2% pop)',
      lesion: 'Depigmented lip/perioral patches (up to 20% in vitiligo pts)',
      histology: 'Segmental (dermatomeric, stable) vs Non-segmental (linked T1DM/SLE/RA)',
      systemic: 'Resists topicals (lacks hair follicle reservoir) → Split-thickness skin graft highest success',
      badge: 'No Follicle Reservoir',
    },
  };

  const c = data[syndrome];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {(Object.keys(data) as Array<keyof typeof data>).map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => setSyndrome(k)}
            className={`min-h-[42px] px-3 py-2 rounded-lg text-xs font-semibold border transition-colors ${
              syndrome === k
                ? 'bg-[#1B3A8C] text-[#FAF8F3] border-[#1B3A8C] dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                : 'bg-white dark:bg-[#0B1F4D] text-[#0B1F4D] dark:text-[#E6E8EC] border-[#E6E8EC] dark:border-[#1E3A8A]'
            }`}
          >
            {data[k].title}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="p-4 rounded-xl bg-[#FAF8F3] dark:bg-[#07122C] border border-[#E6E8EC] dark:border-[#1E3A8A]">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#C9A24B]">Genetics / Mechanism</div>
          <div className="text-sm font-bold text-[#0B1F4D] dark:text-[#FAF8F3] mt-1">{c.gene}</div>
          <div className="text-xs text-[#0B1F4D]/80 dark:text-[#E6E8EC]/80 mt-2">{c.histology}</div>
        </div>
        <div className="p-4 rounded-xl bg-[#FAF8F3] dark:bg-[#07122C] border border-[#E6E8EC] dark:border-[#1E3A8A]">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#C9A24B]">Mucocutaneous Pattern</div>
          <div className="text-sm font-bold text-[#0B1F4D] dark:text-[#FAF8F3] mt-1">{c.badge}</div>
          <div className="text-xs text-[#0B1F4D]/80 dark:text-[#E6E8EC]/80 mt-2">{c.lesion}</div>
        </div>
        <div className="p-4 rounded-xl bg-[#FAF8F3] dark:bg-[#07122C] border border-[#E6E8EC] dark:border-[#1E3A8A]">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#C9A24B]">Systemic / Management Pearl</div>
          <div className="text-xs text-[#0B1F4D] dark:text-[#FAF8F3] mt-2 leading-relaxed">{c.systemic}</div>
        </div>
      </div>
    </div>
  );
};

export const Lec21ExogenousTimeline2D: React.FC = () => {
  const [day, setDay] = useState(1);
  const [hydroquinoneChronic, setHydroquinoneChronic] = useState(false);

  const stageLabel =
    day <= 3
      ? 'Acute Extravasation (Bright Red Oxyhemoglobin)'
      : day <= 9
      ? 'Degrading Hemoglobin (Blue-Purple → Greenish)'
      : day <= 14
      ? 'Hemosiderin Macrophage Clearance (Brown → Fading)'
      : 'Beyond 14 Days: Persistent Lesion → Rule Out Coagulopathy / Biopsy';

  const stageColor = day <= 3 ? '#DC2626' : day <= 9 ? '#6D28D9' : day <= 14 ? '#92400E' : '#1E293B';

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-4 rounded-xl bg-[#FAF8F3] dark:bg-[#07122C] border border-[#E6E8EC] dark:border-[#1E3A8A] space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#1B3A8C] dark:text-[#C9A24B]">
              Ecchymosis 2-Week Resolution Lab
            </span>
            <span className="font-mono-tabular text-xs font-bold px-2 py-0.5 rounded bg-[#E6E8EC] dark:bg-[#10265E] text-[#0B1F4D] dark:text-[#FAF8F3]">
              Day {day}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <div
              className="w-14 h-14 rounded-full border-2 border-[#0B1F4D]/20 shrink-0 transition-colors"
              style={{ backgroundColor: stageColor }}
              aria-hidden="true"
            />
            <div>
              <p className="text-xs font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">{stageLabel}</p>
              <p className="text-[11px] text-[#0B1F4D]/75 dark:text-[#E6E8EC]/75 mt-1">
                Spontaneous unexplained ecchymosis requires BT, PT, PTT &amp; INR coagulation workup.
              </p>
            </div>
          </div>
          <input
            type="range"
            min={1}
            max={21}
            value={day}
            onChange={(e) => setDay(Number(e.target.value))}
            className="w-full accent-[#1B3A8C] dark:accent-[#C9A24B]"
            aria-label="Ecchymosis timeline in days"
          />
        </div>

        <div className="p-4 rounded-xl bg-[#FAF8F3] dark:bg-[#07122C] border border-[#E6E8EC] dark:border-[#1E3A8A] space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#1B3A8C] dark:text-[#C9A24B]">
              Melanosis Tx &amp; Exogenous Ochronosis Risk
            </span>
            <button
              type="button"
              onClick={() => setHydroquinoneChronic((v) => !v)}
              className={`min-h-[34px] px-2.5 py-1 rounded-md text-[11px] font-semibold border ${
                hydroquinoneChronic
                  ? 'bg-amber-600 text-white border-amber-600'
                  : 'bg-[#1B3A8C] text-white border-[#1B3A8C]'
              }`}
            >
              {hydroquinoneChronic ? 'Chronic Overuse: Ochronosis' : 'Short-Course Triple Cream'}
            </button>
          </div>
          <p className="text-xs text-[#0B1F4D] dark:text-[#FAF8F3] leading-relaxed">
            {hydroquinoneChronic
              ? 'Chronic hydroquinone use (notably in Black females) inhibits homogentisic acid oxidase → permanent yellow-brown non-melanin dermal deposits (Exogenous Ochronosis; Q-switched Nd:YAG may help).'
              : 'First-line topical regimen (4% hydroquinone + 0.05% retinoic acid + 0.01% fluocinolone acetonide) achieves >90% response; surgical gingival ablation carries ≥20% recurrence.'}
          </p>
          <div className="text-[11px] text-[#0B1F4D]/75 dark:text-[#E6E8EC]/75 pt-1 border-t border-[#E6E8EC] dark:border-[#1E3A8A]">
            <strong>Heavy-metal quick check:</strong> Argyria (silver) = blue-gray · Chrysiasis (gold) = purple + lichenoid · Bismuth = black tongue (reversible, no papillary change).
          </div>
        </div>
      </div>
    </div>
  );
};
