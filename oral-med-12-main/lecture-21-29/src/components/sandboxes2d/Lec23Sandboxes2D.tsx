import React, { useState } from 'react';

export const Lec23SynergyRisk2D: React.FC = () => {
  const [smoking, setSmoking] = useState(true);
  const [alcohol, setAlcohol] = useState(true);
  const [yearsQuit, setYearsQuit] = useState(0);

  const quitDrop = smoking ? 1 : Math.max(0.2, 1 - yearsQuit * 0.08);
  const baseTobacco = smoking ? 6 : 6 * quitDrop;
  const riskScore = Math.round((smoking || yearsQuit > 0 ? baseTobacco : 1) * (alcohol ? 2.5 : 1) * 6);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
        <div className="p-4 rounded-xl bg-[#FAF8F3] dark:bg-[#07122C] border border-[#E6E8EC] dark:border-[#1E3A8A] space-y-3">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSmoking((v) => !v)}
              className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                smoking
                  ? 'bg-red-700 text-white border-red-700'
                  : 'bg-white dark:bg-[#0B1F4D] text-[#0B1F4D] dark:text-[#FAF8F3] border-[#E6E8EC] dark:border-[#1E3A8A]'
              }`}
            >
              Active Tobacco (80% of OSCC pts)
            </button>
            <button
              type="button"
              onClick={() => setAlcohol((v) => !v)}
              className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                alcohol
                  ? 'bg-amber-600 text-white border-amber-600'
                  : 'bg-white dark:bg-[#0B1F4D] text-[#0B1F4D] dark:text-[#FAF8F3] border-[#E6E8EC] dark:border-[#1E3A8A]'
              }`}
            >
              Alcohol Co-Exposure (Synergistic)
            </button>
          </div>
          {!smoking && (
            <label className="block text-xs font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">
              Years Since Smoking Cessation (Drops significantly at 5–10 yrs):{' '}
              <span className="font-mono-tabular text-[#1B3A8C] dark:text-[#C9A24B]">{yearsQuit} yrs</span>
              <input
                type="range"
                min={0}
                max={10}
                value={yearsQuit}
                onChange={(e) => setYearsQuit(Number(e.target.value))}
                className="w-full mt-1.5 accent-[#1B3A8C] dark:accent-[#C9A24B]"
              />
            </label>
          )}
          <p className="text-[11px] text-[#0B1F4D]/80 dark:text-[#E6E8EC]/80">
            <strong>Recurrence Data:</strong> 18% recurrence at 1 year overall, rising to <strong>30%</strong> if patients continue smoking.
          </p>
        </div>

        <div className="p-4 rounded-xl bg-[#FAF8F3] dark:bg-[#07122C] border border-[#E6E8EC] dark:border-[#1E3A8A] space-y-2.5">
          <div className="flex justify-between text-xs font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
            <span>Relative Educational Carcinogen Exposure Index</span>
            <span className="font-mono-tabular text-[#1B3A8C] dark:text-[#C9A24B]">{Math.min(100, riskScore)}%</span>
          </div>
          <div className="h-3 rounded-full bg-[#E6E8EC] dark:bg-[#10265E] overflow-hidden">
            <div className="h-full bg-[#1B3A8C] dark:bg-[#C9A24B] transition-all" style={{ width: `${Math.min(100, riskScore)}%` }} />
          </div>
          <ul className="text-[11px] space-y-1 text-[#0B1F4D]/85 dark:text-[#E6E8EC]/85">
            <li>• <strong>Tobacco carcinogens:</strong> Nitrosamines, polycyclic aromatic hydrocarbons (PAHs), radioactive polonium.</li>
            <li>• <strong>Alcohol synergy mechanism:</strong> Mucosal dehydration + ↑ membrane permeability + solubilizes tobacco carcinogens + hepatic enzyme induction.</li>
            <li>• <strong>Betel quid / Areca nut:</strong> Alkaloids injure buccal fibroblasts → Oral Submucous Fibrosis &amp; trismus.</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export const Lec23LohCascade2D: React.FC = () => {
  const [selectedArm, setSelectedArm] = useState<'3p' | '9p' | '17p' | 'epigenetic'>('9p');

  const arms = {
    '3p': {
      title: 'Chromosome 3p (FHIT) · Early LOH',
      detail: 'Loss of heterozygosity at 3p together with 9p and 17p predicts malignant progression to SCC even in benign-appearing or mildly dysplastic epithelium.',
    },
    '9p': {
      title: 'Chromosome 9p (p16INK4A)',
      detail: 'Inactivation of p16INK4A removes cyclin-dependent kinase cell-cycle braking, driving early dysplastic expansion.',
    },
    '17p': {
      title: 'Chromosome 17p (TP53 Tumor Suppressor)',
      detail: 'Follows "Two-Hit" hypothesis; impairs DNA repair and apoptosis. HPV E6 degrades p53 protein even without gene mutation.',
    },
    epigenetic: {
      title: 'Epigenetic & Microenvironmental Drivers',
      detail: 'CpG promoter hypermethylation, MicroRNAs, MMP-2 (vs TIMPs) invasion, ↓ Syndecan-1 adhesion, VEGF angiogenesis, and PD-1 T-cell evasion.',
    },
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {(Object.keys(arms) as Array<keyof typeof arms>).map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => setSelectedArm(k)}
            className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold border ${
              selectedArm === k
                ? 'bg-[#1B3A8C] text-[#FAF8F3] border-[#1B3A8C] dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                : 'bg-white dark:bg-[#0B1F4D] text-[#0B1F4D] dark:text-[#E6E8EC] border-[#E6E8EC] dark:border-[#1E3A8A]'
            }`}
          >
            {k.toUpperCase()}
          </button>
        ))}
      </div>

      <div className="p-4 rounded-xl bg-[#FAF8F3] dark:bg-[#07122C] border border-[#E6E8EC] dark:border-[#1E3A8A] space-y-2">
        <div className="text-sm font-bold text-[#1B3A8C] dark:text-[#C9A24B]">{arms[selectedArm].title}</div>
        <p className="text-xs text-[#0B1F4D] dark:text-[#FAF8F3] leading-relaxed">{arms[selectedArm].detail}</p>
        <div className="pt-2 border-t border-[#E6E8EC] dark:border-[#1E3A8A] text-[11px] text-[#0B1F4D]/80 dark:text-[#E6E8EC]/80">
          <strong>Key Oncogenes:</strong> Hras, Kras, Nras, cyclins, myc, erb-b, EGFR ·{' '}
          <strong>Key TSG Loci:</strong> 3p, 4q, 8p, 9p, 11q, 13q (Rb), 17p (p53).
        </div>
      </div>
    </div>
  );
};

export const Lec23SiteIncidence2D: React.FC = () => {
  const [zone, setZone] = useState<'oral-cavity' | 'oropharynx' | 'lip' | 'opmd'>('oral-cavity');

  const zones = {
    'oral-cavity': {
      heading: 'Oral Cavity Proper (Anterior Boundaries)',
      sites: 'Lips, labial & buccal mucosa, anterior 2/3 tongue, retromolar pad, floor of mouth, gingiva, hard palate.',
      pearl: 'Most common OSCC intraoral sites overall: lateral borders & base of tongue. High-risk clinical features: nonhomogeneous red/speckled, tongue/FOM, large size.',
    },
    oropharynx: {
      heading: 'Oropharynx (Posterior Waldeyer Zone)',
      sites: 'Palatine & lingual tonsils, posterior 1/3 base of tongue, soft palate, posterior pharyngeal wall.',
      pearl: 'HPV-16/18 drives ~75% of oropharyngeal cancers (vs ~26% of OSCC). Distinct from nasopharynx & larynx.',
    },
    lip: {
      heading: 'Lower Lip Vermilion Carcinoma',
      sites: 'Sun-exposed lower lip border.',
      pearl: 'Etiology: Chronic UV sunlight, fair skin, and pipe smoking. Recurrent HSV cold sores are NOT a risk factor.',
    },
    opmd: {
      heading: 'High-Risk OPMDs & Inherited Syndromes',
      sites: 'Erythroleukoplakia (> Lichen planus risk), Proliferative Verrucous Leukoplakia (PVL — aggressive).',
      pearl: 'Systemic risk multipliers: HSCT (20-fold ↑ OSCC risk), Fanconi anemia, Dyskeratosis congenita, Xeroderma pigmentosum, Cowden syndrome.',
    },
  };

  const c = zones[zone];

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {(Object.keys(zones) as Array<keyof typeof zones>).map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => setZone(k)}
            className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold border ${
              zone === k
                ? 'bg-[#1B3A8C] text-[#FAF8F3] border-[#1B3A8C] dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                : 'bg-white dark:bg-[#0B1F4D] text-[#0B1F4D] dark:text-[#E6E8EC] border-[#E6E8EC] dark:border-[#1E3A8A]'
            }`}
          >
            {zones[k].heading}
          </button>
        ))}
      </div>
      <div className="p-4 rounded-xl bg-[#FAF8F3] dark:bg-[#07122C] border border-[#E6E8EC] dark:border-[#1E3A8A] text-xs space-y-2 text-[#0B1F4D] dark:text-[#FAF8F3]">
        <p><strong>Anatomic Boundaries / Entities:</strong> {c.sites}</p>
        <p className="text-[#1B3A8C] dark:text-[#E6C97A]"><strong>Clinical Pearl:</strong> {c.pearl}</p>
      </div>
    </div>
  );
};

export const Lec23TnmCalculator2D: React.FC = () => {
  const [tStage, setTStage] = useState<'T1' | 'T2' | 'T3' | 'T4'>('T2');
  const [nStage, setNStage] = useState<'N0' | 'N1' | 'N2' | 'N3'>('N0');
  const [mStage, setMStage] = useState<'M0' | 'M1'>('M0');

  let overallStage = 'Stage I';
  if (mStage === 'M1' || tStage === 'T4' || nStage === 'N2' || nStage === 'N3') {
    overallStage = 'Stage IV';
  } else if (tStage === 'T3' || nStage === 'N1') {
    overallStage = 'Stage III';
  } else if (tStage === 'T2') {
    overallStage = 'Stage II';
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
        <div className="p-3 rounded-xl bg-[#FAF8F3] dark:bg-[#07122C] border border-[#E6E8EC] dark:border-[#1E3A8A]">
          <div className="font-bold text-[#1B3A8C] dark:text-[#C9A24B] mb-2">Primary Tumor (T)</div>
          <div className="grid grid-cols-2 gap-1.5">
            {(['T1', 'T2', 'T3', 'T4'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTStage(t)}
                className={`min-h-[36px] rounded-md font-mono-tabular font-bold border ${
                  tStage === t ? 'bg-[#1B3A8C] text-white border-[#1B3A8C] dark:bg-[#C9A24B] dark:text-[#0B1F4D]' : 'bg-white dark:bg-[#0B1F4D] text-[#0B1F4D] dark:text-[#E6E8EC] border-[#E6E8EC] dark:border-[#1E3A8A]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div className="p-3 rounded-xl bg-[#FAF8F3] dark:bg-[#07122C] border border-[#E6E8EC] dark:border-[#1E3A8A]">
          <div className="font-bold text-[#1B3A8C] dark:text-[#C9A24B] mb-2">Regional Lymph Nodes (N)</div>
          <div className="grid grid-cols-2 gap-1.5">
            {(['N0', 'N1', 'N2', 'N3'] as const).map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setNStage(n)}
                className={`min-h-[36px] rounded-md font-mono-tabular font-bold border ${
                  nStage === n ? 'bg-[#1B3A8C] text-white border-[#1B3A8C] dark:bg-[#C9A24B] dark:text-[#0B1F4D]' : 'bg-white dark:bg-[#0B1F4D] text-[#0B1F4D] dark:text-[#E6E8EC] border-[#E6E8EC] dark:border-[#1E3A8A]'
                }`}
              >
                {n}
              </button>
            ))}
          </div>
        </div>

        <div className="p-3 rounded-xl bg-[#FAF8F3] dark:bg-[#07122C] border border-[#E6E8EC] dark:border-[#1E3A8A]">
          <div className="font-bold text-[#1B3A8C] dark:text-[#C9A24B] mb-2">Distant Metastasis (M)</div>
          <div className="grid grid-cols-2 gap-1.5">
            {(['M0', 'M1'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMStage(m)}
                className={`min-h-[36px] rounded-md font-mono-tabular font-bold border ${
                  mStage === m ? 'bg-[#1B3A8C] text-white border-[#1B3A8C] dark:bg-[#C9A24B] dark:text-[#0B1F4D]' : 'bg-white dark:bg-[#0B1F4D] text-[#0B1F4D] dark:text-[#E6E8EC] border-[#E6E8EC] dark:border-[#1E3A8A]'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-[#0B1F4D] text-[#FAF8F3] border border-[#C9A24B]">
        <div className="font-mono-tabular text-sm font-bold">
          {tStage} {nStage} {mStage} → <span className="text-[#C9A24B]">{overallStage}</span>
        </div>
        <div className="text-xs text-[#E6E8EC]">
          Clinical Rule: Examine cervical nodes BEFORE biopsy to prevent reactive node overstaging.
        </div>
      </div>
    </div>
  );
};
