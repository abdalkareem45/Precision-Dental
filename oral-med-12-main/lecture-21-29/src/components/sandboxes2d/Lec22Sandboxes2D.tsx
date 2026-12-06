import React, { useState } from 'react';

export const Lec22ScreeningComparator2D: React.FC = () => {
  const [aid, setAid] = useState<'biopsy' | 'tb' | 'velscope' | 'vizilite' | 'oralcdx'>('velscope');

  const specs = {
    biopsy: {
      name: 'Tissue Biopsy (Gold Standard)',
      role: 'Definitive Histopathologic Diagnosis',
      mech: 'Full architectural & cytologic evaluation of basement membrane and dysplasia.',
      caution: 'All optical/dye/brush tests are strictly ADJUNCTIVE — biopsy remains mandatory.',
      wavelength: 'Histologic Section (H&E)',
    },
    tb: {
      name: 'Toluidine Blue (Vital Dye)',
      role: 'FDA-cleared Marking & Biopsy-Site Aid',
      mech: 'Metachromatic dye binds increased DNA & correlates with Loss of Heterozygosity (LOH).',
      caution: 'Inflammation/ulcers cause false-positives → re-evaluate after 14 days to reduce false-positives.',
      wavelength: 'Metachromatic Nucleic Acid Binding',
    },
    velscope: {
      name: 'VELscope® (Autofluorescence)',
      role: 'Resection Margin & High-Risk Screening Aid',
      mech: 'Blue excitation light makes normal tissue fluoresce apple-green; dysplastic epithelium + stromal collagen loss = dark LOF.',
      caution: 'Benign inflammation/vascularity also absorbs light and mimics loss of fluorescence.',
      wavelength: 'Blue Excitation + Optical Filter',
    },
    vizilite: {
      name: 'ViziLite® (Chemiluminescence)',
      role: 'Mucosal Visualization Adjunct',
      mech: 'Acetic acid dehydration + blue-white chemiluminescent light makes abnormal hyperkeratinized tissue reflect brighter.',
      caution: 'Does not replace clinical exam or biopsy.',
      wavelength: 'Chemiluminescent Blue-White Spectrum',
    },
    oralcdx: {
      name: 'OralCDx® Transepithelial Brush',
      role: 'Computer-Assisted Cytology Triage',
      mech: 'Full-thickness brush samples superficial, intermediate & basal layers for abnormal morphology/keratinization.',
      caution: 'Atypical/positive results still require scalpel tissue biopsy.',
      wavelength: 'Transepithelial Mechanical Harvest',
    },
  };

  const c = specs[aid];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {(Object.keys(specs) as Array<keyof typeof specs>).map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => setAid(k)}
            className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
              aid === k
                ? 'bg-[#1B3A8C] text-[#FAF8F3] border-[#1B3A8C] dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                : 'bg-white dark:bg-[#0B1F4D] text-[#0B1F4D] dark:text-[#E6E8EC] border-[#E6E8EC] dark:border-[#1E3A8A]'
            }`}
          >
            {specs[k].name}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
        <div className="md:col-span-5 bg-[#FAF8F3] dark:bg-[#07122C] rounded-xl border border-[#E6E8EC] dark:border-[#1E3A8A] p-4">
          <svg viewBox="0 0 280 150" className="w-full h-auto" role="img" aria-label="Diagnostic modality optical/cellular response">
            <rect x="10" y="70" width="260" height="65" rx="8" fill="#E5989B" />
            <rect
              x="95"
              y="62"
              width="90"
              height="26"
              rx="6"
              fill={
                aid === 'velscope'
                  ? '#111827'
                  : aid === 'tb'
                  ? '#1E3A8A'
                  : aid === 'vizilite'
                  ? '#F8FAFC'
                  : '#991B1B'
              }
            />
            {aid === 'velscope' && (
              <>
                <rect x="10" y="62" width="85" height="26" fill="#22C55E" opacity="0.65" />
                <rect x="185" y="62" width="85" height="26" fill="#22C55E" opacity="0.65" />
              </>
            )}
            <text x="140" y="32" textAnchor="middle" fill="#C9A24B" fontSize="11" fontWeight="700">
              {c.wavelength}
            </text>
            <text x="140" y="114" textAnchor="middle" fill="#FAF8F3" fontSize="10" fontWeight="700">
              {aid === 'velscope'
                ? 'Normal: Apple-Green · Dysplasia: Dark LOF'
                : aid === 'tb'
                ? 'Retains Royal Blue Dye (High DNA / LOH)'
                : aid === 'vizilite'
                ? 'Acetowhite Brighter Reflection'
                : 'Tissue Architecture & Margin Assessment'}
            </text>
          </svg>
        </div>
        <div className="md:col-span-7 space-y-2 text-xs">
          <div className="p-3 rounded-lg bg-white dark:bg-[#0B1F4D] border border-[#E6E8EC] dark:border-[#1E3A8A]">
            <strong className="text-[#1B3A8C] dark:text-[#C9A24B]">Clinical Role:</strong>{' '}
            <span className="text-[#0B1F4D] dark:text-[#FAF8F3]">{c.role}</span>
          </div>
          <div className="p-3 rounded-lg bg-white dark:bg-[#0B1F4D] border border-[#E6E8EC] dark:border-[#1E3A8A]">
            <strong className="text-[#1B3A8C] dark:text-[#C9A24B]">Mechanism:</strong>{' '}
            <span className="text-[#0B1F4D] dark:text-[#FAF8F3]">{c.mech}</span>
          </div>
          <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-300/60 dark:border-amber-700/50 text-[#0B1F4D] dark:text-[#FAF8F3]">
            <strong>Key Limitation:</strong> {c.caution}
          </div>
        </div>
      </div>
    </div>
  );
};

export const Lec22ClinicalTriage2D: React.FC = () => {
  const [scenario, setScenario] = useState<'ulcer' | 'node' | 'thrombocytopenia'>('ulcer');
  const [daysElapsed, setDaysElapsed] = useState(14);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setScenario('ulcer')}
          className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold border ${
            scenario === 'ulcer'
              ? 'bg-[#1B3A8C] text-[#FAF8F3] border-[#1B3A8C] dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
              : 'bg-white dark:bg-[#0B1F4D] text-[#0B1F4D] dark:text-[#E6E8EC] border-[#E6E8EC] dark:border-[#1E3A8A]'
          }`}
        >
          Persistent Oral Ulcer / Patch
        </button>
        <button
          type="button"
          onClick={() => setScenario('node')}
          className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold border ${
            scenario === 'node'
              ? 'bg-[#1B3A8C] text-[#FAF8F3] border-[#1B3A8C] dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
              : 'bg-white dark:bg-[#0B1F4D] text-[#0B1F4D] dark:text-[#E6E8EC] border-[#E6E8EC] dark:border-[#1E3A8A]'
          }`}
        >
          Enlarged Cervical Lymph Node
        </button>
        <button
          type="button"
          onClick={() => setScenario('thrombocytopenia')}
          className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold border ${
            scenario === 'thrombocytopenia'
              ? 'bg-[#1B3A8C] text-[#FAF8F3] border-[#1B3A8C] dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
              : 'bg-white dark:bg-[#0B1F4D] text-[#0B1F4D] dark:text-[#E6E8EC] border-[#E6E8EC] dark:border-[#1E3A8A]'
          }`}
        >
          Thrombocytopenia / Deep Submucosal Mass
        </button>
      </div>

      {scenario === 'ulcer' && (
        <div className="p-4 rounded-xl bg-[#FAF8F3] dark:bg-[#07122C] border border-[#E6E8EC] dark:border-[#1E3A8A] space-y-3">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="text-[#0B1F4D] dark:text-[#FAF8F3]">Follow-up Window After Eliminating Trauma:</span>
            <span className="font-mono-tabular text-[#1B3A8C] dark:text-[#C9A24B]">{daysElapsed} Days</span>
          </div>
          <input
            type="range"
            min={3}
            max={21}
            value={daysElapsed}
            onChange={(e) => setDaysElapsed(Number(e.target.value))}
            className="w-full accent-[#1B3A8C] dark:accent-[#C9A24B]"
            aria-label="Follow up days elapsed"
          />
          <div className="p-3 rounded-lg bg-white dark:bg-[#0B1F4D] border border-[#E6E8EC] dark:border-[#1E3A8A] text-xs text-[#0B1F4D] dark:text-[#FAF8F3]">
            {daysElapsed < 14
              ? 'Toluidine Blue applied during acute inflammation (<14 days) yields high false-positive staining. Remove irritant & schedule 14-day return.'
              : 'At ≥14 days without healing: high suspicion for dysplasia/OSCC. Use Toluidine Blue to guide biopsy site (ulcer periphery/non-necrotic margin) and perform definitive tissue biopsy.'}
          </div>
        </div>
      )}

      {scenario === 'node' && (
        <div className="p-4 rounded-xl bg-[#FAF8F3] dark:bg-[#07122C] border border-[#E6E8EC] dark:border-[#1E3A8A] text-xs space-y-2 text-[#0B1F4D] dark:text-[#FAF8F3]">
          <p className="font-bold text-[#1B3A8C] dark:text-[#C9A24B]">Recommended Acquisition: FNA or Core Needle Biopsy (CNB) + Ultrasound</p>
          <p>Enlarged cervical lymph nodes should be evaluated with Ultrasound-guided Fine Needle Aspiration (FNA) or Core Needle Biopsy.</p>
          <p className="text-red-700 dark:text-red-400 font-semibold">
            CRITICAL RULE: Open surgical biopsy of an enlarged cervical lymph node is NOT recommended (risks tumor seeding and alters neck dissection planes).
          </p>
        </div>
      )}

      {scenario === 'thrombocytopenia' && (
        <div className="p-4 rounded-xl bg-[#FAF8F3] dark:bg-[#07122C] border border-[#E6E8EC] dark:border-[#1E3A8A] text-xs space-y-2 text-[#0B1F4D] dark:text-[#FAF8F3]">
          <p className="font-bold text-[#1B3A8C] dark:text-[#C9A24B]">Minimally Invasive Tissue Sampling Indications</p>
          <p>FNA / Core Needle Biopsy is favored for salivary gland masses, deep tongue/palate lesions, lymph nodes, and patients with thrombocytopenia to minimize hemorrhage.</p>
        </div>
      )}
    </div>
  );
};

export const Lec22RadiationSimulator2D: React.FC = () => {
  const [hyperfractionated, setHyperfractionated] = useState(false);
  const [fractions, setFractions] = useState(30);

  const acuteMucositis = hyperfractionated ? Math.min(95, 45 + fractions) : Math.min(72, 20 + fractions);
  const tumorControl = hyperfractionated ? Math.min(94, 40 + fractions * 1.6) : Math.min(82, 30 + fractions * 1.4);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
        <div className="p-4 rounded-xl bg-[#FAF8F3] dark:bg-[#07122C] border border-[#E6E8EC] dark:border-[#1E3A8A] space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#1B3A8C] dark:text-[#C9A24B]">Fractionation Schedule</span>
            <button
              type="button"
              onClick={() => setHyperfractionated((v) => !v)}
              className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-semibold border ${
                hyperfractionated
                  ? 'bg-[#C9A24B] text-[#0B1F4D] border-[#C9A24B]'
                  : 'bg-[#1B3A8C] text-[#FAF8F3] border-[#1B3A8C]'
              }`}
            >
              {hyperfractionated ? 'Hyperfractionation (2× / day)' : 'Conventional (1× / day)'}
            </button>
          </div>
          <label className="block text-xs font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">
            Treatment Days / Cycles: <span className="font-mono-tabular text-[#1B3A8C] dark:text-[#C9A24B]">{fractions}</span>
            <input
              type="range"
              min={10}
              max={35}
              value={fractions}
              onChange={(e) => setFractions(Number(e.target.value))}
              className="w-full mt-1.5 accent-[#1B3A8C] dark:accent-[#C9A24B]"
            />
          </label>
          <p className="text-[11px] text-[#0B1F4D]/80 dark:text-[#E6E8EC]/80">
            Radiation destroys dividing tumor cells via <strong>direct DNA damage</strong> and <strong>water radiolysis</strong> (free radicals). TDF and NSD guide dose tolerance.
          </p>
        </div>

        <div className="p-4 rounded-xl bg-[#FAF8F3] dark:bg-[#07122C] border border-[#E6E8EC] dark:border-[#1E3A8A] space-y-3">
          <div>
            <div className="flex justify-between text-xs font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">
              <span>Illustrative Tumor Cell Kill Index</span>
              <span className="font-mono-tabular">{Math.round(tumorControl)}%</span>
            </div>
            <div className="h-2.5 rounded-full bg-[#E6E8EC] dark:bg-[#10265E] mt-1 overflow-hidden">
              <div className="h-full bg-[#1B3A8C] dark:bg-[#C9A24B]" style={{ width: `${tumorControl}%` }} />
            </div>
          </div>
          <div>
            <div className="flex justify-between text-xs font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">
              <span>Acute Oral Mucositis Severity</span>
              <span className="font-mono-tabular">{Math.round(acuteMucositis)}%</span>
            </div>
            <div className="h-2.5 rounded-full bg-[#E6E8EC] dark:bg-[#10265E] mt-1 overflow-hidden">
              <div className="h-full bg-amber-600" style={{ width: `${acuteMucositis}%` }} />
            </div>
          </div>
          <p className="text-[11px] text-[#0B1F4D]/75 dark:text-[#E6E8EC]/75">
            {hyperfractionated
              ? 'Hyperfractionation (twice daily) increases acute mucositis/erythema while aiming to spare late-responding tissues.'
              : 'Standard daily fractionation allows normal mucosal stem-cell repair between exposures.'}
          </p>
        </div>
      </div>
    </div>
  );
};

export const Lec22HpvImmuno2D: React.FC = () => {
  const [tab, setTab] = useState<'hpv' | 'immuno' | 'vaccine'>('hpv');

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setTab('hpv')}
          className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold border ${
            tab === 'hpv'
              ? 'bg-[#1B3A8C] text-[#FAF8F3] border-[#1B3A8C] dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
              : 'bg-white dark:bg-[#0B1F4D] text-[#0B1F4D] dark:text-[#E6E8EC] border-[#E6E8EC] dark:border-[#1E3A8A]'
          }`}
        >
          HPV+ vs HPV- Molecular Profile
        </button>
        <button
          type="button"
          onClick={() => setTab('immuno')}
          className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold border ${
            tab === 'immuno'
              ? 'bg-[#1B3A8C] text-[#FAF8F3] border-[#1B3A8C] dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
              : 'bg-white dark:bg-[#0B1F4D] text-[#0B1F4D] dark:text-[#E6E8EC] border-[#E6E8EC] dark:border-[#1E3A8A]'
          }`}
        >
          Chemotherapy &amp; Keytruda Immunotherapy
        </button>
        <button
          type="button"
          onClick={() => setTab('vaccine')}
          className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold border ${
            tab === 'vaccine'
              ? 'bg-[#1B3A8C] text-[#FAF8F3] border-[#1B3A8C] dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
              : 'bg-white dark:bg-[#0B1F4D] text-[#0B1F4D] dark:text-[#E6E8EC] border-[#E6E8EC] dark:border-[#1E3A8A]'
          }`}
        >
          HPV Vaccine Prevention Window
        </button>
      </div>

      {tab === 'hpv' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="p-4 rounded-xl bg-[#FAF8F3] dark:bg-[#07122C] border border-[#E6E8EC] dark:border-[#1E3A8A]">
            <div className="font-bold text-[#1B3A8C] dark:text-[#C9A24B]">HPV-16 Positive Oropharyngeal</div>
            <p className="mt-1.5 text-[#0B1F4D] dark:text-[#FAF8F3]">
              Viral oncoproteins <strong>E6 &amp; E7</strong> functionally inactivate TP53 &amp; RB1. Carries a <strong>significantly better prognosis</strong> than HPV-negative HNSCC.
            </p>
          </div>
          <div className="p-4 rounded-xl bg-[#FAF8F3] dark:bg-[#07122C] border border-[#E6E8EC] dark:border-[#1E3A8A]">
            <div className="font-bold text-[#1B3A8C] dark:text-[#C9A24B]">HPV-Negative (Tobacco / Alcohol)</div>
            <p className="mt-1.5 text-[#0B1F4D] dark:text-[#FAF8F3]">
              Driven by somatic <strong>TP53 mutations &amp; EGFR overexpression</strong>; poorer treatment response and higher field cancerization recurrence.
            </p>
          </div>
        </div>
      )}

      {tab === 'immuno' && (
        <div className="p-4 rounded-xl bg-[#FAF8F3] dark:bg-[#07122C] border border-[#E6E8EC] dark:border-[#1E3A8A] text-xs space-y-2 text-[#0B1F4D] dark:text-[#FAF8F3]">
          <p><strong>Systemic Agents:</strong> Cisplatin/Carboplatin, Taxol (paclitaxel), and 5-FU (hydroxyurea rarely). Used as induction, concurrent chemoradiotherapy (CCRT), or adjuvant therapy.</p>
          <p><strong>First-Line Recurrent / Metastatic HNSCC:</strong> <strong>Keytruda (pembrolizumab)</strong> + 5-FU + platinum chemotherapy restores T-cell antitumor response.</p>
          <p><strong>Gene Therapy Research:</strong> Adenoviral vectors delivering wild-type <strong>p53</strong>.</p>
        </div>
      )}

      {tab === 'vaccine' && (
        <div className="p-4 rounded-xl bg-[#FAF8F3] dark:bg-[#07122C] border border-[#E6E8EC] dark:border-[#1E3A8A] text-xs space-y-2 text-[#0B1F4D] dark:text-[#FAF8F3]">
          <div className="flex flex-wrap gap-4 font-mono-tabular font-bold text-sm text-[#1B3A8C] dark:text-[#C9A24B]">
            <span>Ages 9 – 45 Years (Boys &amp; Girls)</span>
            <span>~90% Cancer Prevention</span>
          </div>
          <p>Covers high-risk oncogenic HPV strains (19 strains cited in lecture notes) to prevent HPV-driven oropharyngeal and mucosal malignancies.</p>
        </div>
      )}
    </div>
  );
};
