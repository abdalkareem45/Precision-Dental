import React, { useState } from 'react';

export const Lec29IbdComparator2D: React.FC = () => {
  const [aspect, setAspect] = useState<'pathology' | 'oral' | 'tx'>('pathology');

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <button type="button" onClick={() => setAspect('pathology')} className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold border ${aspect === 'pathology' ? 'bg-[#1B3A8C] text-white border-[#1B3A8C] dark:bg-[#C9A24B] dark:text-[#0B1F4D]' : 'bg-white dark:bg-[#0B1F4D] text-[#0B1F4D] dark:text-[#E6E8EC] border-[#E6E8EC] dark:border-[#1E3A8A]'}`}>GI Pathology &amp; Extent</button>
        <button type="button" onClick={() => setAspect('oral')} className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold border ${aspect === 'oral' ? 'bg-[#1B3A8C] text-white border-[#1B3A8C] dark:bg-[#C9A24B] dark:text-[#0B1F4D]' : 'bg-white dark:bg-[#0B1F4D] text-[#0B1F4D] dark:text-[#E6E8EC] border-[#E6E8EC] dark:border-[#1E3A8A]'}`}>Oral Manifestations</button>
        <button type="button" onClick={() => setAspect('tx')} className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold border ${aspect === 'tx' ? 'bg-[#1B3A8C] text-white border-[#1B3A8C] dark:bg-[#C9A24B] dark:text-[#0B1F4D]' : 'bg-white dark:bg-[#0B1F4D] text-[#0B1F4D] dark:text-[#E6E8EC] border-[#E6E8EC] dark:border-[#1E3A8A]'}`}>Medical &amp; Surgical Tx</button>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
        <div className="p-4 rounded-xl bg-[#FAF8F3] dark:bg-[#07122C] border border-[#E6E8EC] dark:border-[#1E3A8A] text-[#0B1F4D] dark:text-[#FAF8F3]">
          <div className="font-bold text-sm text-[#1B3A8C] dark:text-[#C9A24B] mb-1">Ulcerative Colitis (UC)</div>
          {aspect === 'pathology' && <p>Involves <strong>mucosa &amp; submucosa only</strong>; continuous spread from rectum upward; bloody diarrhea (5–8/24h), iron-deficiency anemia, toxic megacolon/colon cancer risk.</p>}
          {aspect === 'oral' && <p><strong>Pyostomatitis vegetans</strong> (snail-track pustules), <strong>pyoderma gangrenosum</strong> &amp; aphthous ulcers (can precede bowel symptoms by ≥1 year).</p>}
          {aspect === 'tx' && <p>Sulfasalazine → Prednisone 40–60 mg (maint 10–20 mg) → Azathioprine / cyclosporine → Proctocolectomy in 15–20% (curative).</p>}
        </div>
        <div className="p-4 rounded-xl bg-[#FAF8F3] dark:bg-[#07122C] border border-[#E6E8EC] dark:border-[#1E3A8A] text-[#0B1F4D] dark:text-[#FAF8F3]">
          <div className="font-bold text-sm text-[#1B3A8C] dark:text-[#C9A24B] mb-1">Crohn&apos;s Disease</div>
          {aspect === 'pathology' && <p><strong>Transmural (all layers)</strong>, mouth-to-anus skip lesions, <strong>cobblestone mucosa</strong>, fistulas, non-caseating <strong>granulomas (50%)</strong>, 21× familial risk.</p>}
          {aspect === 'oral' && <p>6–20% prevalence: recurrent aphthous ulcers, lip/face swelling, cobblestone buccal mucosa, indurated polypoid vestibular tags, deep linear ulcers, candidiasis, lichenoid drug reactions.</p>}
          {aspect === 'tx' && <p>Medical control + nutritional repletion (Ca, Fe, Folate, B12). Surgery reserved for strictures/abscess/fistula (non-curative due to skip recurrence).</p>}
        </div>
      </div>
    </div>
  );
};

const CROHN_LABS = [
  'CBC (WBC > 15,000/cm³ = abscess/perforation alert)',
  'Hematocrit (Hct)',
  'Hemoglobin (Hb — iron/folate/B12 anemia)',
  'Platelet Count',
  'PT/INR & PTT (Vitamin K / LFT coagulopathy)',
  'Liver Function Tests (LFT)',
  'Blood Glucose (steroid hyperglycemia screen)',
];

export const Lec29CrohnLabs2D: React.FC = () => {
  const [checked, setChecked] = useState<number[]>([0, 1, 2, 3, 4, 5, 6]);
  const [segment, setSegment] = useState<'duodenum' | 'ileum'>('duodenum');

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
      <div className="p-4 rounded-xl bg-[#FAF8F3] dark:bg-[#07122C] border border-[#E6E8EC] dark:border-[#1E3A8A] space-y-2.5">
        <div className="font-bold text-[#1B3A8C] dark:text-[#C9A24B]">GI Segment Malabsorption Selector</div>
        <div className="flex gap-2">
          <button type="button" onClick={() => setSegment('duodenum')} className={`px-3 py-1.5 rounded-lg font-semibold border ${segment === 'duodenum' ? 'bg-[#1B3A8C] text-white border-[#1B3A8C]' : 'bg-white dark:bg-[#0B1F4D] text-[#0B1F4D] dark:text-[#FAF8F3] border-[#E6E8EC] dark:border-[#1E3A8A]'}`}>Duodenum</button>
          <button type="button" onClick={() => setSegment('ileum')} className={`px-3 py-1.5 rounded-lg font-semibold border ${segment === 'ileum' ? 'bg-[#1B3A8C] text-white border-[#1B3A8C]' : 'bg-white dark:bg-[#0B1F4D] text-[#0B1F4D] dark:text-[#FAF8F3] border-[#E6E8EC] dark:border-[#1E3A8A]'}`}>Terminal Ileum</button>
        </div>
        <p className="text-[#0B1F4D] dark:text-[#FAF8F3] leading-relaxed">
          {segment === 'duodenum'
            ? 'Duodenal Crohn disease impairs absorption of Calcium, Iron, and Folate → microcytic/megaloblastic anemia and osteopenia.'
            : 'Terminal Ileum disease (most common GI site) impairs Bile Salt & Vitamin B12 absorption → B12 deficiency glossitis & steatorrhea.'}
        </p>
      </div>

      <div className="p-4 rounded-xl bg-[#FAF8F3] dark:bg-[#07122C] border border-[#E6E8EC] dark:border-[#1E3A8A] space-y-2">
        <div className="flex justify-between font-bold">
          <span className="text-[#1B3A8C] dark:text-[#C9A24B]">7-Lab Pre-Op Dental Checklist</span>
          <span className="font-mono-tabular text-[#0B1F4D] dark:text-[#FAF8F3]">{checked.length} / 7</span>
        </div>
        <div className="space-y-1 max-h-[155px] overflow-y-auto pr-1">
          {CROHN_LABS.map((lab, i) => (
            <label key={lab} className="flex items-center gap-2 p-1.5 rounded bg-white dark:bg-[#0B1F4D] border border-[#E6E8EC] dark:border-[#1E3A8A] cursor-pointer text-[#0B1F4D] dark:text-[#FAF8F3]">
              <input
                type="checkbox"
                checked={checked.includes(i)}
                onChange={() => setChecked((p) => (p.includes(i) ? p.filter((x) => x !== i) : [...p, i]))}
                className="accent-[#1B3A8C] dark:accent-[#C9A24B]"
              />
              <span>{lab}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );
};

export const Lec29MsTrigeminal2D: React.FC = () => {
  const [msType, setMsType] = useState<'ms-tn' | 'classic-tn'>('ms-tn');

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <button type="button" onClick={() => setMsType('ms-tn')} className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold border ${msType === 'ms-tn' ? 'bg-[#1B3A8C] text-white border-[#1B3A8C] dark:bg-[#C9A24B] dark:text-[#0B1F4D]' : 'bg-white dark:bg-[#0B1F4D] text-[#0B1F4D] dark:text-[#E6E8EC] border-[#E6E8EC] dark:border-[#1E3A8A]'}`}>MS-Associated Trigeminal Neuralgia</button>
        <button type="button" onClick={() => setMsType('classic-tn')} className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold border ${msType === 'classic-tn' ? 'bg-[#1B3A8C] text-white border-[#1B3A8C] dark:bg-[#C9A24B] dark:text-[#0B1F4D]' : 'bg-white dark:bg-[#0B1F4D] text-[#0B1F4D] dark:text-[#E6E8EC] border-[#E6E8EC] dark:border-[#1E3A8A]'}`}>Classic Idiopathic TN</button>
      </div>
      <div className="p-4 rounded-xl bg-[#FAF8F3] dark:bg-[#07122C] border border-[#E6E8EC] dark:border-[#1E3A8A] text-xs text-[#0B1F4D] dark:text-[#FAF8F3] space-y-1.5">
        {msType === 'ms-tn' ? (
          <>
            <p><strong>Multiple Sclerosis (CNS Myelin Attack):</strong> 2–3% of TN patients have MS; ~<strong>30% have persistent bilateral facial pain lacking trigger zones</strong> that spreads beyond trigeminal dermatomes.</p>
            <p><strong>Oral &amp; Neuro Signs:</strong> Staccato speech, lip paresthesia/hypersensitivity (<strong>lateral jump sign</strong>), MRI white-matter demyelination &amp; ↑ CSF IgG. Tx: <strong>Carbamazepine</strong>, corticosteroids, or neurosurgery.</p>
          </>
        ) : (
          <p>Classic idiopathic trigeminal neuralgia typically produces unilateral lancinating electric-shock pain strictly along V2/V3 with identifiable intraoral/facial trigger zones and normal sensory exam between attacks.</p>
        )}
      </div>
    </div>
  );
};

export const Lec29GbsTriage2D: React.FC = () => {
  const [week, setWeek] = useState(2);
  const [usePrednisone, setUsePrednisone] = useState(false);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-4 rounded-xl bg-[#FAF8F3] dark:bg-[#07122C] border border-[#E6E8EC] dark:border-[#1E3A8A] space-y-3 text-xs">
          <div className="flex justify-between font-bold">
            <span className="text-[#1B3A8C] dark:text-[#C9A24B]">Ascending Paralysis Course (Post-Infection)</span>
            <span className="font-mono-tabular text-[#0B1F4D] dark:text-[#FAF8F3]">Week {week}</span>
          </div>
          <input type="range" min={1} max={4} step={1} value={week} onChange={(e) => setWeek(Number(e.target.value))} className="w-full accent-[#1B3A8C] dark:accent-[#C9A24B]" />
          <p className="text-[#0B1F4D] dark:text-[#FAF8F3]">
            {week === 1
              ? 'Week 1 (1–4 wks post Campylobacter/CMV/EBV/Mycoplasma/immunization): Symmetrical paresthesia & weakness starting in TOES upward.'
              : week === 2
              ? 'Week 2: Ascending leg → trunk weakness; bilateral CN VII facial weakness, diplopia, dysarthria.'
              : 'Weeks 3–4 (Peak Danger): Diaphragm/bulbar risk → EMERGENCY SIGNS: difficulty swallowing, drooling, breathing difficulty, fainting → Mechanical Ventilation!'}
          </p>
        </div>

        <div className="p-4 rounded-xl bg-[#FAF8F3] dark:bg-[#07122C] border border-[#E6E8EC] dark:border-[#1E3A8A] space-y-2.5 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="font-bold text-[#1B3A8C] dark:text-[#C9A24B]">Therapeutic Trap Check</span>
            <button type="button" onClick={() => setUsePrednisone((v) => !v)} className={`px-2.5 py-1 rounded font-semibold border ${usePrednisone ? 'bg-red-700 text-white border-red-700' : 'bg-[#1B3A8C] text-white border-[#1B3A8C]'}`}>
              {usePrednisone ? 'Prednisone Selected (Contraindicated!)' : 'Plasmapheresis Selected'}
            </button>
          </div>
          <p className="text-[#0B1F4D] dark:text-[#FAF8F3] leading-relaxed">
            {usePrednisone
              ? 'CLINICAL TRAP: Oral/systemic Prednisone is INEFFECTIVE in Guillain-Barré Syndrome and actually PROLONGS recovery time!'
              : 'CORRECT MANAGEMENT: Early Plasmapheresis (plasma exchange) in severe/progressive cases plus airway/ICU monitoring.'}
          </p>
        </div>
      </div>
    </div>
  );
};
