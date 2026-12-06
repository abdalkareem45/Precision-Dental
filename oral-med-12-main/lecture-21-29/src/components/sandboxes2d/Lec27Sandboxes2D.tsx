import React, { useState } from 'react';

const ARA_CRITERIA = [
  'Malar butterfly rash (spares nasolabial folds)',
  'Discoid rash (erythematous raised scarring patches)',
  'Photosensitivity',
  'Oral or nasopharyngeal ulcers (often painless)',
  'Nonerosive arthritis (≥2 peripheral joints)',
  'Serositis (pleuritis or pericarditis)',
  'Renal disorder (proteinuria or casts)',
  'Neurologic disorder (seizures or psychosis)',
  'Hematologic disorder (hemolytic anemia/leukopenia/thrombocytopenia)',
  'Immunologic disorder (anti-dsDNA 95%, anti-Sm, antiphospholipid)',
  'Antinuclear antibody (ANA) positive',
];

export const Lec27SleChecklist2D: React.FC = () => {
  const [checked, setChecked] = useState<number[]>([0, 3, 9, 10]);
  const [anc, setAnc] = useState(1400);
  const [platelets, setPlatelets] = useState(85000);
  const [inr, setInr] = useState(2.6);
  const [predDays, setPredDays] = useState(7);

  const toggleCriterion = (idx: number) => {
    setChecked((prev) => (prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]));
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-6 p-4 rounded-xl bg-[#FAF8F3] dark:bg-[#07122C] border border-[#E6E8EC] dark:border-[#1E3A8A] space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#1B3A8C] dark:text-[#C9A24B]">11 ARA SLE Criteria</span>
            <span className={`font-mono-tabular text-xs font-bold ${checked.length >= 4 ? 'text-[#1B3A8C] dark:text-[#C9A24B]' : 'text-[#0B1F4D]/70 dark:text-[#E6E8EC]/70'}`}>
              {checked.length} / 11 Selected {checked.length >= 4 ? '(SLE Threshold Met ≥4)' : '(Need ≥4)'}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-[210px] overflow-y-auto pr-1">
            {ARA_CRITERIA.map((label, idx) => (
              <label key={label} className="flex items-start gap-2 text-[11px] p-1.5 rounded bg-white dark:bg-[#0B1F4D] border border-[#E6E8EC] dark:border-[#1E3A8A] cursor-pointer text-[#0B1F4D] dark:text-[#FAF8F3]">
                <input
                  type="checkbox"
                  checked={checked.includes(idx)}
                  onChange={() => toggleCriterion(idx)}
                  className="mt-0.5 accent-[#1B3A8C] dark:accent-[#C9A24B]"
                />
                <span>{label}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6 p-4 rounded-xl bg-[#FAF8F3] dark:bg-[#07122C] border border-[#E6E8EC] dark:border-[#1E3A8A] space-y-3 text-xs">
          <div className="font-bold text-[#1B3A8C] dark:text-[#C9A24B]">Pre-Op Dental Surgical Safety Simulator</div>
          <label className="block">
            <div className="flex justify-between font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">
              <span>Absolute Neutrophil Count (ANC)</span>
              <span className="font-mono-tabular">{anc}/mm³ {anc < 1000 ? '— DELAY ELECTIVE SURGERY' : '— Safe'}</span>
            </div>
            <input type="range" min={400} max={2500} step={100} value={anc} onChange={(e) => setAnc(Number(e.target.value))} className="w-full accent-[#1B3A8C] dark:accent-[#C9A24B]" />
          </label>
          <label className="block">
            <div className="flex justify-between font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">
              <span>Platelet Count</span>
              <span className="font-mono-tabular">{platelets.toLocaleString()}/mm³ {platelets < 50000 ? '— TRANSFUSION NEEDED' : '— Adequate'}</span>
            </div>
            <input type="range" min={20000} max={150000} step={5000} value={platelets} onChange={(e) => setPlatelets(Number(e.target.value))} className="w-full accent-[#1B3A8C] dark:accent-[#C9A24B]" />
          </label>
          <label className="block">
            <div className="flex justify-between font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">
              <span>Warfarin INR</span>
              <span className="font-mono-tabular">{inr.toFixed(1)} {inr >= 2 && inr <= 3.5 ? '— Safe Without Stopping' : '— Consult Physician'}</span>
            </div>
            <input type="range" min={1.0} max={4.5} step={0.1} value={inr} onChange={(e) => setInr(Number(e.target.value))} className="w-full accent-[#1B3A8C] dark:accent-[#C9A24B]" />
          </label>
          <label className="block">
            <div className="flex justify-between font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">
              <span>Prednisone ≥20 mg/day Duration</span>
              <span className="font-mono-tabular">{predDays} days {predDays > 5 ? '— HPA Suppression Risk' : '— Low Risk'}</span>
            </div>
            <input type="range" min={0} max={14} step={1} value={predDays} onChange={(e) => setPredDays(Number(e.target.value))} className="w-full accent-[#1B3A8C] dark:accent-[#C9A24B]" />
          </label>
        </div>
      </div>
    </div>
  );
};

export const Lec27LupusSubtypes2D: React.FC = () => {
  const [form, setForm] = useState<'acute' | 'subacute' | 'discoid' | 'drug'>('acute');

  const forms = {
    acute: 'Acute Cutaneous SLE (30–50%): Classic malar "butterfly" erythema across nasal bridge & cheeks that SPARES the nasolabial folds. Labs: ↓ C3 & C4, ↑ ESR, ANA+, anti-dsDNA (95%).',
    subacute: 'Subacute Cutaneous LE (10–15%): Annular or psoriasiform non-scarring plaques on sun-exposed skin; strongly associated with anti-Ro (SS-A).',
    discoid: 'Chronic Discoid LE (15–20%): Scarring erythematous face/scalp plaques + oral central erythematous atrophy with peripheral brush-border radiating white striae.',
    drug: 'Drug-Induced Lupus (>80 drugs): Classic triggers include hydralazine, isoniazid & procainamide. Typically resolves upon drug withdrawal.',
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {(Object.keys(forms) as Array<keyof typeof forms>).map((k) => (
          <button key={k} type="button" onClick={() => setForm(k)} className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold border ${form === k ? 'bg-[#1B3A8C] text-white border-[#1B3A8C] dark:bg-[#C9A24B] dark:text-[#0B1F4D]' : 'bg-white dark:bg-[#0B1F4D] text-[#0B1F4D] dark:text-[#E6E8EC] border-[#E6E8EC] dark:border-[#1E3A8A]'}`}>
            {k === 'acute' ? 'Acute Butterfly' : k === 'subacute' ? 'Subacute' : k === 'discoid' ? 'Chronic Discoid' : 'Drug-Induced (>80)'}
          </button>
        ))}
      </div>
      <div className="p-4 rounded-xl bg-[#FAF8F3] dark:bg-[#07122C] border border-[#E6E8EC] dark:border-[#1E3A8A] text-xs text-[#0B1F4D] dark:text-[#FAF8F3] leading-relaxed">
        {forms[form]}
      </div>
    </div>
  );
};

export const Lec27SclerodermaCrest2D: React.FC = () => {
  const [letter, setLetter] = useState<'C' | 'R' | 'E' | 'S' | 'T'>('C');

  const crest = {
    C: 'Calcinosis: Subcutaneous & mucosal dystrophic calcium deposits (readily visible on oral radiographs).',
    R: 'Raynaud Phenomenon: Vasospastic triphasic color changes in digits triggered by cold/stress.',
    E: 'Esophageal Dysmotility: Lower esophageal smooth muscle fibrosis leading to dysphagia and reflux.',
    S: 'Sclerodactyly: Tight, waxy skin thickening tapering the fingers with flexion contractures.',
    T: 'Telangiectasia: Mat-like dilated superficial capillaries on face, lips & oral mucosa.',
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        {(['C', 'R', 'E', 'S', 'T'] as const).map((l) => (
          <button key={l} type="button" onClick={() => setLetter(l)} className={`w-11 h-11 rounded-lg font-bold text-sm border ${letter === l ? 'bg-[#1B3A8C] text-white border-[#1B3A8C] dark:bg-[#C9A24B] dark:text-[#0B1F4D]' : 'bg-white dark:bg-[#0B1F4D] text-[#0B1F4D] dark:text-[#E6E8EC] border-[#E6E8EC] dark:border-[#1E3A8A]'}`}>
            {l}
          </button>
        ))}
        <span className="text-xs font-semibold text-[#0B1F4D]/80 dark:text-[#E6E8EC]/80 ml-1">
          Limited SSc: ACA (90%) · Diffuse SSc: Anti-Scl-70 / RNA Pol I, III
        </span>
      </div>
      <div className="p-4 rounded-xl bg-[#FAF8F3] dark:bg-[#07122C] border border-[#E6E8EC] dark:border-[#1E3A8A] text-xs text-[#0B1F4D] dark:text-[#FAF8F3] space-y-1.5">
        <p className="font-semibold">{crest[letter]}</p>
        <p className="text-[#0B1F4D]/75 dark:text-[#E6E8EC]/75">
          <strong>Oral Hallmarks:</strong> TGF-β1 collagen overproduction → microstomia, mask-like face, uniform PDL widening (10–37% posterior), mandibular angle/condyle resorption, secondary Sjögren&apos;s (21–44%).
        </p>
      </div>
    </div>
  );
};

export const Lec27SjogrenAddison2D: React.FC = () => {
  const [flowRate, setFlowRate] = useState(0.3);
  const [crisisMode, setCrisisMode] = useState(false);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="p-4 rounded-xl bg-[#FAF8F3] dark:bg-[#07122C] border border-[#E6E8EC] dark:border-[#1E3A8A] space-y-2.5 text-xs">
        <div className="flex justify-between font-bold">
          <span className="text-[#1B3A8C] dark:text-[#C9A24B]">Sjögren&apos;s Salivary Flow Meter</span>
          <span className="font-mono-tabular text-[#0B1F4D] dark:text-[#FAF8F3]">{flowRate.toFixed(1)} mL/min</span>
        </div>
        <input type="range" min={0.1} max={2.0} step={0.1} value={flowRate} onChange={(e) => setFlowRate(Number(e.target.value))} className="w-full accent-[#1B3A8C] dark:accent-[#C9A24B]" />
        <p className="text-[#0B1F4D] dark:text-[#FAF8F3]">
          {flowRate < 0.5
            ? 'ABNORMAL (<0.5 mL/min vs normal 1–2 mL/min): Characteristic hyposalivation. Verify SS-A (Ro)/SS-B (La), Schirmer 5-min test, labial biopsy, snowstorm sialography & monitor for lymphoma!'
            : 'Within or near normal baseline salivary flow (1–2 mL/min).'}
        </p>
      </div>

      <div className="p-4 rounded-xl bg-[#FAF8F3] dark:bg-[#07122C] border border-[#E6E8EC] dark:border-[#1E3A8A] space-y-2.5 text-xs">
        <div className="flex items-center justify-between gap-2">
          <span className="font-bold text-[#1B3A8C] dark:text-[#C9A24B]">Addisonian Crisis Emergency Drill</span>
          <button type="button" onClick={() => setCrisisMode((v) => !v)} className={`px-2.5 py-1 rounded font-semibold border ${crisisMode ? 'bg-red-700 text-white border-red-700' : 'bg-[#1B3A8C] text-white border-[#1B3A8C]'}`}>
            {crisisMode ? 'Acute Crisis Active' : 'Simulate Crisis'}
          </button>
        </div>
        <p className="text-[#0B1F4D] dark:text-[#FAF8F3]">
          {crisisMode
            ? 'SIGNS: Hypotension, shock, vomiting, hypoglycemia, hyponatremia, hyperkalemia. EMERGENCY ACTION: Immediate IV hydrocortisone + IV fluid replacement!'
            : 'Chronic autoimmune adrenalitis causes chocolate buccal/gingival melanosis; surgical stress without adequate steroid reserve can precipitate acute Addisonian crisis.'}
        </p>
      </div>
    </div>
  );
};
