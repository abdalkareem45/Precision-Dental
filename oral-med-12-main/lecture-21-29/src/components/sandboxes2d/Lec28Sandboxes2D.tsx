import React, { useState } from 'react';

const SEVERITY_FLAGS = [
  'High-titer RF',
  'Anti-CCP positive',
  'Radiographic erosions',
  'High active joint count',
  'Rheumatoid nodules',
  'Extra-articular features',
  'HLA-DRB1 shared epitope',
  'HAQ score > 1.4',
];

export const Lec28RaFlowchart2D: React.FC = () => {
  const [swelling12w, setSwelling12w] = useState(true);
  const [synovitis3Plus, setSynovitis3Plus] = useState(true);
  const [serologyPos, setSerologyPos] = useState(true);
  const [selectedFlags, setSelectedFlags] = useState<number[]>([0, 1, 2]);

  const toggleFlag = (i: number) => {
    setSelectedFlags((prev) => (prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i]));
  };

  const aggressive = swelling12w && synovitis3Plus && (selectedFlags.length >= 2 || serologyPos);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => setSwelling12w((v) => !v)} className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold border ${swelling12w ? 'bg-[#1B3A8C] text-white border-[#1B3A8C] dark:bg-[#C9A24B] dark:text-[#0B1F4D]' : 'bg-white dark:bg-[#0B1F4D] text-[#0B1F4D] dark:text-[#E6E8EC] border-[#E6E8EC] dark:border-[#1E3A8A]'}`}>
          1. Joint Swelling &gt;12 wks: {swelling12w ? 'Yes' : 'No'}
        </button>
        <button type="button" onClick={() => setSynovitis3Plus((v) => !v)} className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold border ${synovitis3Plus ? 'bg-[#1B3A8C] text-white border-[#1B3A8C] dark:bg-[#C9A24B] dark:text-[#0B1F4D]' : 'bg-white dark:bg-[#0B1F4D] text-[#0B1F4D] dark:text-[#E6E8EC] border-[#E6E8EC] dark:border-[#1E3A8A]'}`}>
          2. Synovitis ≥3 Joints: {synovitis3Plus ? 'Yes' : 'No'}
        </button>
        <button type="button" onClick={() => setSerologyPos((v) => !v)} className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold border ${serologyPos ? 'bg-[#1B3A8C] text-white border-[#1B3A8C] dark:bg-[#C9A24B] dark:text-[#0B1F4D]' : 'bg-white dark:bg-[#0B1F4D] text-[#0B1F4D] dark:text-[#E6E8EC] border-[#E6E8EC] dark:border-[#1E3A8A]'}`}>
          3. RF / Anti-CCP (~80%): {serologyPos ? 'Positive' : 'Negative'}
        </button>
      </div>

      <div className="p-4 rounded-xl bg-[#FAF8F3] dark:bg-[#07122C] border border-[#E6E8EC] dark:border-[#1E3A8A] space-y-3 text-xs">
        <div className="font-bold text-[#1B3A8C] dark:text-[#C9A24B]">4. Poor Prognostic / Severity Flags</div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {SEVERITY_FLAGS.map((f, i) => (
            <label key={f} className="flex items-center gap-1.5 p-2 rounded bg-white dark:bg-[#0B1F4D] border border-[#E6E8EC] dark:border-[#1E3A8A] cursor-pointer text-[#0B1F4D] dark:text-[#FAF8F3]">
              <input type="checkbox" checked={selectedFlags.includes(i)} onChange={() => toggleFlag(i)} className="accent-[#1B3A8C] dark:accent-[#C9A24B]" />
              <span>{f}</span>
            </label>
          ))}
        </div>
        <div className="p-3 rounded-lg bg-[#0B1F4D] text-[#FAF8F3] flex flex-wrap items-center justify-between gap-2">
          <span className="font-bold text-[#C9A24B]">
            Trajectory: {!swelling12w || !synovitis3Plus ? 'Monitor / Re-evaluate Early Polyarthritis' : aggressive ? 'Aggressive Erosive RA Risk' : 'Slowly Progressive Course'}
          </span>
          <span>First-line DMARD: Methotrexate (Anti-TNF etanercept/infliximab carries serious infection risk).</span>
        </div>
      </div>
    </div>
  );
};

export const Lec28RaVsOa2D: React.FC = () => {
  const [focus, setFocus] = useState<'joints' | 'labs' | 'tx'>('joints');

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <button type="button" onClick={() => setFocus('joints')} className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold border ${focus === 'joints' ? 'bg-[#1B3A8C] text-white border-[#1B3A8C] dark:bg-[#C9A24B] dark:text-[#0B1F4D]' : 'bg-white dark:bg-[#0B1F4D] text-[#0B1F4D] dark:text-[#E6E8EC] border-[#E6E8EC] dark:border-[#1E3A8A]'}`}>Joint Distribution</button>
        <button type="button" onClick={() => setFocus('labs')} className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold border ${focus === 'labs' ? 'bg-[#1B3A8C] text-white border-[#1B3A8C] dark:bg-[#C9A24B] dark:text-[#0B1F4D]' : 'bg-white dark:bg-[#0B1F4D] text-[#0B1F4D] dark:text-[#E6E8EC] border-[#E6E8EC] dark:border-[#1E3A8A]'}`}>Serology &amp; Systemic</button>
        <button type="button" onClick={() => setFocus('tx')} className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold border ${focus === 'tx' ? 'bg-[#1B3A8C] text-white border-[#1B3A8C] dark:bg-[#C9A24B] dark:text-[#0B1F4D]' : 'bg-white dark:bg-[#0B1F4D] text-[#0B1F4D] dark:text-[#E6E8EC] border-[#E6E8EC] dark:border-[#1E3A8A]'}`}>Pharmacotherapy</button>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
        <div className="p-4 rounded-xl bg-[#FAF8F3] dark:bg-[#07122C] border border-[#E6E8EC] dark:border-[#1E3A8A] text-[#0B1F4D] dark:text-[#FAF8F3]">
          <div className="font-bold text-sm text-[#1B3A8C] dark:text-[#C9A24B] mb-1">Rheumatoid Arthritis (RA)</div>
          {focus === 'joints' && <p>Symmetrical autoimmune synovitis of MCP &amp; PIP joints (<strong>Bouchard&apos;s nodes</strong>), spares DIP; TMJ involved in 40–80%.</p>}
          {focus === 'labs' && <p><strong>RF (80%)</strong>, <strong>Anti-CCP (80%)</strong>, ↑ ESR, normochromic normocytic anemia, prolonged morning stiffness.</p>}
          {focus === 'tx' && <p><strong>Methotrexate</strong> initial DMARD; biologics (etanercept, infliximab) carry serious opportunistic infection risk.</p>}
        </div>
        <div className="p-4 rounded-xl bg-[#FAF8F3] dark:bg-[#07122C] border border-[#E6E8EC] dark:border-[#1E3A8A] text-[#0B1F4D] dark:text-[#FAF8F3]">
          <div className="font-bold text-sm text-[#1B3A8C] dark:text-[#C9A24B] mb-1">Osteoarthritis (OA)</div>
          {focus === 'joints' && <p>Asymmetrical mechanical wear-and-tear favoring DIP joints (<strong>Heberden&apos;s nodes</strong>), knees, hips &amp; spine.</p>}
          {focus === 'labs' && <p>Negative RF &amp; Anti-CCP; normal ESR; brief stiffness &lt;30 min after rest.</p>}
          {focus === 'tx' && <p>Physical unloading, analgesics/NSAIDs, intra-articular injections, prosthetic joint replacement when severe.</p>}
        </div>
      </div>
    </div>
  );
};

export const Lec28TmjEvolution2D: React.FC = () => {
  const [stage, setStage] = useState<'acute' | 'chronic' | 'tx'>('acute');

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => setStage('acute')} className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold border ${stage === 'acute' ? 'bg-[#1B3A8C] text-white border-[#1B3A8C] dark:bg-[#C9A24B] dark:text-[#0B1F4D]' : 'bg-white dark:bg-[#0B1F4D] text-[#0B1F4D] dark:text-[#E6E8EC] border-[#E6E8EC] dark:border-[#1E3A8A]'}`}>Acute Synovitis Phase</button>
        <button type="button" onClick={() => setStage('chronic')} className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold border ${stage === 'chronic' ? 'bg-[#1B3A8C] text-white border-[#1B3A8C] dark:bg-[#C9A24B] dark:text-[#0B1F4D]' : 'bg-white dark:bg-[#0B1F4D] text-[#0B1F4D] dark:text-[#E6E8EC] border-[#E6E8EC] dark:border-[#1E3A8A]'}`}>Chronic Destructive Phase</button>
        <button type="button" onClick={() => setStage('tx')} className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold border ${stage === 'tx' ? 'bg-[#1B3A8C] text-white border-[#1B3A8C] dark:bg-[#C9A24B] dark:text-[#0B1F4D]' : 'bg-white dark:bg-[#0B1F4D] text-[#0B1F4D] dark:text-[#E6E8EC] border-[#E6E8EC] dark:border-[#1E3A8A]'}`}>TMJ Management Ladder</button>
      </div>
      <div className="p-4 rounded-xl bg-[#FAF8F3] dark:bg-[#07122C] border border-[#E6E8EC] dark:border-[#1E3A8A] text-xs text-[#0B1F4D] dark:text-[#FAF8F3] leading-relaxed">
        {stage === 'acute' && 'Acute RA TMJ: Synovial effusion WIDENS the radiographic joint space initially. Presents with bilateral preauricular tenderness, limitation & morning stiffness.'}
        {stage === 'chronic' && 'Chronic RA TMJ: Joint space NARROWS, condylar head shows flattening & irregular erosions, ramus appears osteoporotic, with mandibular deviation or ankylosis.'}
        {stage === 'tx' && 'Management: NSAIDs, flat-plane occlusal stabilization appliance, cautious occlusal adjustment, intra-articular corticosteroids or PRP, and prosthetic TMJ reconstruction for ankylosis.'}
      </div>
    </div>
  );
};

const SJOGREN_STEPS = [
  'Sugar-free chewing gum / sialogogues',
  'Pilocarpine 5 mg systemic cholinergic agonist',
  'Daily topical fluorides for caries prevention',
  '0.2% Chlorhexidine mouthwash',
  'Nystatin or Amphotericin B for oral candidiasis',
  'Ophthalmology tear-replacement referral',
  'Longitudinal parotid & cervical node lymphoma check',
];

export const Lec28SjogrenCare2D: React.FC = () => {
  const [done, setDone] = useState<number[]>([0, 1, 2]);

  return (
    <div className="p-4 rounded-xl bg-[#FAF8F3] dark:bg-[#07122C] border border-[#E6E8EC] dark:border-[#1E3A8A] space-y-3 text-xs">
      <div className="flex items-center justify-between">
        <span className="font-bold text-[#1B3A8C] dark:text-[#C9A24B]">Sjögren&apos;s Multidisciplinary Care Builder</span>
        <span className="font-mono-tabular font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">{done.length} / {SJOGREN_STEPS.length} Active</span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {SJOGREN_STEPS.map((s, i) => (
          <label key={s} className="flex items-center gap-2 p-2 rounded-lg bg-white dark:bg-[#0B1F4D] border border-[#E6E8EC] dark:border-[#1E3A8A] cursor-pointer text-[#0B1F4D] dark:text-[#FAF8F3]">
            <input
              type="checkbox"
              checked={done.includes(i)}
              onChange={() => setDone((p) => (p.includes(i) ? p.filter((x) => x !== i) : [...p, i]))}
              className="accent-[#1B3A8C] dark:accent-[#C9A24B]"
            />
            <span>{s}</span>
          </label>
        ))}
      </div>
    </div>
  );
};
