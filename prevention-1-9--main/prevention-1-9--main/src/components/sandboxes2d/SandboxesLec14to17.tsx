import React, { useState } from 'react';
import { Sandbox2DSpec } from '../../types/lecture';
import { MetricTile, Sandbox2DCard, SegmentedChoice, SliderControl } from './Sandbox2DPrimitives';

interface Props {
  spec: Sandbox2DSpec;
  index: number;
}

/* ============================================================================
 * LECTURE 14: DISABLED & MEDICALLY COMPROMISED CHILD
 * ============================================================================ */

const STEPS_14 = [
  '1. Complete medical & medication history review',
  '2. Physician consultation & antibiotic prophylaxis check',
  '3. Baseline vital signs & seizure/bleeding readiness',
  '4. Obtain informed consent (parent/guardian or competent patient)',
  '5. Assess communication & sensory barriers before seating',
  '6. Tell-Show-Do desensitization & short morning visits',
  '7. Ergonomic positioning & bite-block/mouth-prop support',
  '8. Protective stabilization ONLY when medically necessary & documented',
  '9. Preventive scaling, topical fluoride, sealants, or SDF/ART',
  '10. Post-op log: behavior, stabilization duration, and caregiver hygiene plan',
];

const TenSteps14Widget: React.FC<Props> = ({ spec, index }) => {
  const [step, setStep] = useState(0);
  return (
    <Sandbox2DCard
      spec={spec}
      index={index}
      badgeText={`Step ${step + 1}/10`}
      onReset={() => setStep(0)}
    >
      <SliderControl
        id={`ten-steps-${index}`}
        label="Clinical Sequence Step"
        value={step + 1}
        min={1}
        max={10}
        step={1}
        unit="/ 10"
        onChange={(v) => setStep(v - 1)}
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
        {STEPS_14.map((s, i) => (
          <button
            key={s}
            type="button"
            onClick={() => setStep(i)}
            className={`min-h-[38px] rounded-lg border px-2.5 py-1.5 text-left text-[11px] font-semibold transition-colors ${
              i === step
                ? 'bg-[#1B3A8C] text-[#FAF8F3] border-[#1B3A8C] dark:bg-[#DDB75C] dark:text-[#07132E] dark:border-[#DDB75C]'
                : i < step
                ? 'bg-emerald-50 text-emerald-900 border-emerald-300/60 dark:bg-emerald-950/35 dark:text-emerald-200 dark:border-emerald-500/30'
                : 'bg-[#FAF8F3] text-[#0B1F4D]/80 border-[#0B1F4D]/12 dark:bg-[#07132E] dark:text-[#FAF8F3]/80 dark:border-white/12'
            }`}
          >
            {s}
          </button>
        ))}
      </div>
      <MetricTile label="Active Protocol Requirement" value={STEPS_14[step]} tone="good" />
    </Sandbox2DCard>
  );
};

const ADAPT_14: Record<string, { brush: string; rule: string }> = {
  cp: {
    brush: 'Enlarged custom handle / Collis curve or electric brush; soft sponge handle.',
    rule: 'Head/neck stabilization + avoid sudden loud noises triggering extensor spasms.',
  },
  visual: {
    brush: 'Red dental floss against white teeth/towel for low-vision contrast.',
    rule: 'Describe every instrument aloud before touch; avoid bright lamp directly in eyes.',
  },
  hearing: {
    brush: 'Visual demonstration + clipboard / sign interpreter.',
    rule: 'Remove face mask when speaking clearly (lip-reading) before putting mask back on.',
  },
  cva: {
    brush: 'Adaptive one-handed handle + caregiver brushing support.',
    rule: 'Do NOT hand a frail/spastic patient a glass mirror (breakage risk); prevent aspiration.',
  },
  bedridden: {
    brush: 'Gauze/swab wiping or suction toothbrush with minimal water.',
    rule: 'Side-lying lateral head posture so saliva & CHX spray do not pool in pharynx.',
  },
};

const Adaptations14Widget: React.FC<Props> = ({ spec, index }) => {
  const [need, setNeed] = useState('cp');
  const d = ADAPT_14[need];
  return (
    <Sandbox2DCard
      spec={spec}
      index={index}
      badgeText="Special Care Match"
      onReset={() => setNeed('cp')}
    >
      <SegmentedChoice
        ariaLabel="Impairment category"
        value={need}
        onChange={setNeed}
        options={[
          { id: 'cp', label: 'Cerebral Palsy' },
          { id: 'visual', label: 'Visual Impairment' },
          { id: 'hearing', label: 'Hearing Loss' },
          { id: 'cva', label: 'CVA / Paralysis' },
          { id: 'bedridden', label: 'Bedridden' },
        ]}
      />
      <MetricTile label="Oral Hygiene Aid Adaptation" value={d.brush} tone="good" />
      <MetricTile label="Chairside & Safety Rule" value={d.rule} tone="warn" />
    </Sandbox2DCard>
  );
};

const Regimen14Widget: React.FC<Props> = ({ spec, index }) => {
  const [swallowSafe, setSwallowSafe] = useState(false);
  const [dentureWorn, setDentureWorn] = useState(true);
  const [sweetMeds, setSweetMeds] = useState(true);

  return (
    <Sandbox2DCard
      spec={spec}
      index={index}
      badgeText="Caregiver Plan"
      onReset={() => {
        setSwallowSafe(false);
        setDentureWorn(true);
        setSweetMeds(true);
      }}
    >
      <div className="space-y-2">
        {[
          { label: 'Patient can spit reliably without gagging on foam', val: swallowSafe, set: setSwallowSafe },
          { label: 'Sugar-sweetened liquid medications prescribed', val: sweetMeds, set: setSweetMeds },
          { label: 'Removable denture / prosthesis worn', val: dentureWorn, set: setDentureWorn },
        ].map((item) => (
          <label
            key={item.label}
            className="flex min-h-[42px] cursor-pointer items-center gap-2.5 rounded-xl border border-[#0B1F4D]/12 dark:border-white/12 bg-[#FAF8F3] dark:bg-[#07132E] px-3 py-2 text-xs font-semibold"
          >
            <input
              type="checkbox"
              checked={item.val}
              onChange={(e) => item.set(e.target.checked)}
              className="h-4 w-4 accent-[#1B3A8C]"
            />
            <span>{item.label}</span>
          </label>
        ))}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <MetricTile
          label="Chemical Regimen"
          value={
            swallowSafe
              ? 'Standard fluoride toothpaste + 0.05% NaF rinse.'
              : 'Brush dipped in 0.2% NaF solution or 0.06% CHX spray (no foamy paste).'
          }
          tone="good"
        />
        <MetricTile
          label="Medication & Denture Rule"
          value={`${sweetMeds ? 'Rinse/wipe teeth right after liquid meds. ' : ''}${
            dentureWorn ? 'Remove denture 6–8 hrs/night & brush over water basin.' : ''
          }` || 'Routine recall & diet check.'}
          tone="warn"
        />
      </div>
    </Sandbox2DCard>
  );
};

const Institutional14Widget: React.FC<Props> = ({ spec, index }) => {
  const [trainingFreq, setTrainingFreq] = useState(2);
  const fRatio = Math.min(82, 12 + trainingFreq * 11);
  const untreatedD = Math.max(10, 74 - trainingFreq * 10);

  return (
    <Sandbox2DCard
      spec={spec}
      index={index}
      badgeText="DMF Index Gap"
      onReset={() => setTrainingFreq(2)}
    >
      <SliderControl
        id={`staff-training-${index}`}
        label="In-Service Nurse-Aide Oral Care Workshops / Year"
        value={trainingFreq}
        min={0}
        max={6}
        step={1}
        unit="sessions/yr"
        onChange={setTrainingFreq}
      />
      <div className="grid grid-cols-2 gap-2.5">
        <MetricTile
          label="Untreated Decay (D) & Missing (M)"
          value={`${untreatedD}% unmet need`}
          tone={untreatedD > 45 ? 'danger' : 'warn'}
        />
        <MetricTile
          label="Restored / Filled (F) Care Access"
          value={`${fRatio}% coverage`}
          tone={fRatio >= 55 ? 'good' : 'warn'}
        />
      </div>
      <p className="text-xs text-[#0B1F4D]/75 dark:text-[#FAF8F3]/75">
        Institutionalized patients show high D & M and very low F components; high nurse-aide turnover requires continuous dentist-led training.
      </p>
    </Sandbox2DCard>
  );
};

/* ============================================================================
 * LECTURE 15: CHEMICAL PLAQUE CONTROL & DENTIFRICES
 * ============================================================================ */

const Chx15Widget: React.FC<Props> = ({ spec, index }) => {
  const [conc, setConc] = useState<'0.2' | '0.12'>('0.2');
  const [pasteFirst, setPasteFirst] = useState(true);
  const [waitMin, setWaitMin] = useState(30);

  const dose = conc === '0.2' ? '10 mL (20 mg CHX)' : '15 mL (18 mg CHX)';
  const slsConflict = pasteFirst && waitMin < 30;

  return (
    <Sandbox2DCard
      spec={spec}
      index={index}
      badgeText={slsConflict ? 'SLS Inactivation!' : '8–12 hr Substantivity'}
      onReset={() => {
        setConc('0.2');
        setPasteFirst(true);
        setWaitMin(30);
      }}
    >
      <SegmentedChoice
        ariaLabel="Chlorhexidine concentration"
        value={conc}
        onChange={(v) => setConc(v as '0.2' | '0.12')}
        options={[
          { id: '0.2', label: '0.2% CHX (10 mL)' },
          { id: '0.12', label: '0.12% CHX (15 mL)' },
        ]}
      />
      <SliderControl
        id={`chx-wait-${index}`}
        label="Wait Time Between SLS Toothpaste & CHX Rinse"
        value={waitMin}
        min={0}
        max={60}
        step={5}
        unit="min"
        onChange={setWaitMin}
      />
      <label className="flex min-h-[40px] cursor-pointer items-center gap-2 rounded-xl border border-[#0B1F4D]/12 dark:border-white/12 bg-[#FAF8F3] dark:bg-[#07132E] px-3 py-2 text-xs font-semibold">
        <input
          type="checkbox"
          checked={pasteFirst}
          onChange={(e) => setPasteFirst(e.target.checked)}
          className="h-4 w-4 accent-[#1B3A8C]"
        />
        <span>Patient uses anionic SLS dentifrice before rinsing</span>
      </label>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <MetricTile label="Delivered Dose (2×/day)" value={`${dose} · Blocks GTF & PEP-PTS`} tone="good" />
        <MetricTile
          label="Formulation Compatibility"
          value={
            slsConflict
              ? 'Anionic SLS/Ca²⁺ neutralizes cationic CHX! Wait ≥30 min or rinse water.'
              : 'Optimal cationic binding to salivary glycoproteins (8–12 hr release).'
          }
          tone={slsConflict ? 'danger' : 'good'}
        />
      </div>
    </Sandbox2DCard>
  );
};

const AGENTS_15: Record<string, { moa: string; note: string }> = {
  chx: {
    moa: 'Bisbiguanide cation ruptures bacterial cell wall + blocks GTF & PEP-PTS.',
    note: 'Gold standard 8–12 hr substantivity; causes brown metal-sulfide stain & taste change.',
  },
  triclosan: {
    moa: 'Broad-spectrum bisphenol targeting lipid synthesis; boosted by Gantrez copolymer.',
    note: 'Effective against Gram+ & Gram- without CHX staining.',
  },
  eo: {
    moa: 'Thymol, menthol, eucalyptol, methyl salicylate disrupt cell walls & enzymes.',
    note: 'Low substantivity; burning sensation/alcohol carrier caution.',
  },
  zn: {
    moa: 'Zinc/copper salts inhibit glycolysis and reduce volatile sulfur compounds.',
    note: 'Anticalculus + halitosis control adjunct.',
  },
};

const Agents15Widget: React.FC<Props> = ({ spec, index }) => {
  const [agent, setAgent] = useState('chx');
  return (
    <Sandbox2DCard
      spec={spec}
      index={index}
      badgeText="Mode of Action"
      onReset={() => setAgent('chx')}
    >
      <SegmentedChoice
        ariaLabel="Chemical plaque agent"
        value={agent}
        onChange={setAgent}
        options={[
          { id: 'chx', label: 'Chlorhexidine' },
          { id: 'triclosan', label: 'Triclosan' },
          { id: 'eo', label: 'Essential Oils' },
          { id: 'zn', label: 'Zn / Cu Salts' },
        ]}
      />
      <MetricTile label="Primary Mechanism" value={AGENTS_15[agent].moa} />
      <MetricTile label="Clinical Trade-Off" value={AGENTS_15[agent].note} tone="warn" />
    </Sandbox2DCard>
  );
};

const Dentifrice15Widget: React.FC<Props> = ({ spec, index }) => {
  const [abrasive, setAbrasive] = useState<'caco3' | 'silica'>('silica');
  const [therapeutic, setTherapeutic] = useState<'fluoride' | 'pyro' | 'cpp'>('fluoride');

  const fInactivated = abrasive === 'caco3' && therapeutic === 'fluoride';

  return (
    <Sandbox2DCard
      spec={spec}
      index={index}
      badgeText={fInactivated ? 'Bioavailability Trap' : 'Compatible Mix'}
      onReset={() => {
        setAbrasive('silica');
        setTherapeutic('fluoride');
      }}
    >
      <div className="space-y-2.5">
        <div>
          <div className="mb-1 text-xs font-semibold">Abrasive Base (20–40%)</div>
          <SegmentedChoice
            ariaLabel="Abrasive system"
            value={abrasive}
            onChange={(v) => setAbrasive(v as 'caco3' | 'silica')}
            options={[
              { id: 'silica', label: 'Hydrated Silica' },
              { id: 'caco3', label: 'Calcium Carbonate (CaCO₃)' },
            ]}
          />
        </div>
        <div>
          <div className="mb-1 text-xs font-semibold">Therapeutic Active</div>
          <SegmentedChoice
            ariaLabel="Therapeutic active"
            value={therapeutic}
            onChange={(v) => setTherapeutic(v as 'fluoride' | 'pyro' | 'cpp')}
            options={[
              { id: 'fluoride', label: 'NaF / SnF₂' },
              { id: 'pyro', label: 'Pyrophosphate' },
              { id: 'cpp', label: 'CPP-ACP' },
            ]}
          />
        </div>
      </div>
      <MetricTile
        label="Formulation Result (+ >40% Humectants & 1–2% SLS)"
        value={
          fInactivated
            ? 'Incompatible: Ca²⁺ precipitates free F⁻ into insoluble CaF₂, dropping soluble fluoride toward ~7 ppm!'
            : therapeutic === 'pyro'
            ? 'Inhibits calcium-phosphate crystal growth to reduce supragingival calculus.'
            : therapeutic === 'cpp'
            ? 'Stabilizes amorphous calcium phosphate clusters on pellicle & plaque.'
            : 'Inert silica preserves active ionic fluoride bioavailability.'
        }
        tone={fInactivated ? 'danger' : 'good'}
      />
    </Sandbox2DCard>
  );
};

const Abrasion15Widget: React.FC<Props> = ({ spec, index }) => {
  const [force, setForce] = useState(2);
  const [preRinse, setPreRinse] = useState(true);
  const cejNotchRisk = force >= 3 ? 'High (Cementum is 20× softer than enamel!)' : force === 2 ? 'Moderate' : 'Minimal';

  return (
    <Sandbox2DCard
      spec={spec}
      index={index}
      badgeText="20× Enamel:Cementum"
      onReset={() => {
        setForce(2);
        setPreRinse(true);
      }}
    >
      <SliderControl
        id={`abrasion-force-${index}`}
        label="Horizontal Scrub Force + Abrasive Load"
        value={force}
        min={1}
        max={5}
        step={1}
        unit="N"
        onChange={setForce}
      />
      <label className="flex min-h-[42px] cursor-pointer items-center gap-2 rounded-xl border border-[#0B1F4D]/12 dark:border-white/12 bg-[#FAF8F3] dark:bg-[#07132E] px-3 py-2 text-xs font-semibold">
        <input
          type="checkbox"
          checked={preRinse}
          onChange={(e) => setPreRinse(e.target.checked)}
          className="h-4 w-4 accent-[#1B3A8C]"
        />
        <span>30-second Pre-Procedural Antiseptic Rinse before Ultrasonic Scaling</span>
      </label>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <MetricTile
          label="Cervical V-Notch Risk"
          value={cejNotchRisk}
          tone={force >= 3 ? 'danger' : force === 2 ? 'warn' : 'good'}
        />
        <MetricTile
          label="Ultrasonic Aerosol Bacterial Load"
          value={preRinse ? 'Markedly Reduced (>90% fewer viable aerosols)' : 'Unchecked Bacterial Aerosol Plume'}
          tone={preRinse ? 'good' : 'danger'}
        />
      </div>
    </Sandbox2DCard>
  );
};

/* ============================================================================
 * LECTURE 16: ORAL HYGIENE MEASURES (MECHANICAL PLAQUE CONTROL)
 * ============================================================================ */

const BrushSpecs16Widget: React.FC<Props> = ({ spec, index }) => {
  const [material, setMaterial] = useState<'nylon' | 'hog'>('nylon');
  const [diameter, setDiameter] = useState(0.18);
  const [months, setMonths] = useState(2);

  const softSafe = material === 'nylon' && diameter <= 0.23;
  const replaceDue = months >= 3;

  return (
    <Sandbox2DCard
      spec={spec}
      index={index}
      badgeText={softSafe ? 'End-Rounded Nylon' : 'Trauma / Fray Risk'}
      onReset={() => {
        setMaterial('nylon');
        setDiameter(0.18);
        setMonths(2);
      }}
    >
      <SegmentedChoice
        ariaLabel="Bristle filament type"
        value={material}
        onChange={(v) => setMaterial(v as 'nylon' | 'hog')}
        options={[
          { id: 'nylon', label: 'Synthetic Nylon (Recommended)' },
          { id: 'hog', label: 'Natural Hog Hair' },
        ]}
      />
      <SliderControl
        id={`bristle-dia-${index}`}
        label="Filament Diameter (Soft ≤ 0.23 mm)"
        value={diameter}
        min={0.15}
        max={0.35}
        step={0.01}
        unit="mm"
        onChange={setDiameter}
      />
      <SliderControl
        id={`brush-age-${index}`}
        label="Months in Use (Handle · Shank · Head · Tufts)"
        value={months}
        min={1}
        max={6}
        step={1}
        unit="mo"
        onChange={setMonths}
      />
      <MetricTile
        label="ADA / Lecture Spec Audit"
        value={
          material === 'hog'
            ? 'Avoid: hollow hog hair splits, retains bacteria, and abrades gingiva.'
            : `${softSafe ? 'Compliant soft rounded nylon.' : 'Too stiff (>0.23 mm) — gingival trauma risk.'} ${
                replaceDue ? 'Replace brush now (≥3 months / splayed tufts)!' : 'Tufts within 3-month life.'
              }`
        }
        tone={!softSafe || replaceDue ? 'warn' : 'good'}
      />
    </Sandbox2DCard>
  );
};

const METHODS_16: Record<string, { angle: string; motion: string; target: string }> = {
  bass: {
    angle: '45° apically into gingival sulcus',
    motion: 'Short vibratory back-and-forth (~20 strokes) without displacing tips',
    target: 'Periodontal patients & sulcular plaque control (Modified adds occlusal sweep).',
  },
  stillman: {
    angle: '45° on gingiva & cervical tooth (tips partly on gingiva)',
    motion: 'Vibratory pressure (Modified rolls occlusally)',
    target: 'Gingival stimulation & progressive recession without sulcular penetration.',
  },
  charters: {
    angle: '45° pointing coronally (toward biting surface)',
    motion: 'Rotary/vibratory motion pressing sides against interproximal areas',
    target: 'Fixed orthodontic brackets, bridges, open embrasures, post-perio surgery.',
  },
  fones: {
    angle: '90° perpendicular to facial surfaces',
    motion: 'Large sweeping circles across closed jaws',
    target: 'Young children & patients needing simple motor technique.',
  },
};

const Methods16Widget: React.FC<Props> = ({ spec, index }) => {
  const [m, setM] = useState('bass');
  const d = METHODS_16[m];
  return (
    <Sandbox2DCard
      spec={spec}
      index={index}
      badgeText="8 Methods Matrix"
      onReset={() => setM('bass')}
    >
      <SegmentedChoice
        ariaLabel="Toothbrushing technique"
        value={m}
        onChange={setM}
        options={[
          { id: 'bass', label: 'Bass / Mod Bass' },
          { id: 'stillman', label: 'Stillman' },
          { id: 'charters', label: 'Charters' },
          { id: 'fones', label: 'Fones (Circular)' },
        ]}
      />
      <div className="space-y-2">
        <MetricTile label="Bristle Angulation" value={d.angle} />
        <MetricTile label="Stroke Action" value={d.motion} />
        <MetricTile label="Clinical Indication" value={d.target} tone="good" />
      </div>
    </Sandbox2DCard>
  );
};

const Powered16Widget: React.FC<Props> = ({ spec, index }) => {
  const [tech, setTech] = useState<'osc' | 'sonic' | 'ultra' | 'ionic'>('osc');
  const data: Record<string, { rate: string; mech: string }> = {
    osc: {
      rate: '3,800–7,600 strokes/min',
      mech: 'Rotating-oscillating head mechanically removes plaque; ideal for low dexterity/arthritis.',
    },
    sonic: {
      rate: '200–400 Hz (~30,000–40,000 strokes/min)',
      mech: 'High-speed bristle vibration creates dynamic fluid streaming beyond bristle tips.',
    },
    ultra: {
      rate: '1.6 MHz ultrasonic wave',
      mech: 'Acoustic pressure disrupts bacterial cell walls & fimbriae subgingivally.',
    },
    ionic: {
      rate: 'Polarity Charge Shift',
      mech: 'Temporarily reverses tooth surface polarity to break electrostatic plaque attachment.',
    },
  };

  return (
    <Sandbox2DCard
      spec={spec}
      index={index}
      badgeText={data[tech].rate}
      onReset={() => setTech('osc')}
    >
      <SegmentedChoice
        ariaLabel="Powered toothbrush mechanism"
        value={tech}
        onChange={(v) => setTech(v as typeof tech)}
        options={[
          { id: 'osc', label: 'Oscillating' },
          { id: 'sonic', label: 'Sonic' },
          { id: 'ultra', label: 'Ultrasonic' },
          { id: 'ionic', label: 'Ionic' },
        ]}
      />
      <MetricTile label="Operating Frequency / Speed" value={data[tech].rate} tone="good" />
      <MetricTile label="Biofilm Disruption Physics" value={data[tech].mech} />
    </Sandbox2DCard>
  );
};

const Interdental16Widget: React.FC<Props> = ({ spec, index }) => {
  const [embrasure, setEmbrasure] = useState<'type1' | 'type2' | 'type3' | 'ortho'>('type1');
  const rec: Record<string, { tool: string; rationale: string }> = {
    type1: {
      tool: 'Dental Floss (Waxed / Unwaxed / Tape) — Spool or Loop method',
      rationale: 'Papilla completely fills tight contact; C-shape floss hugs mesial & distal surfaces.',
    },
    type2: {
      tool: 'Interdental Brush / Wooden Triangular Tip (base toward gingiva)',
      rationale: 'Moderate papillary recession fits small tapered interdental brushes safely.',
    },
    type3: {
      tool: 'Larger Interdental / Single-Tuft Unit Brush + Oral Irrigator',
      rationale: 'Wide open embrasures & root concavities/furcations need bristle reach beyond floss.',
    },
    ortho: {
      tool: 'Superfloss / Floss Threader + Oral Irrigator + Tongue Scraper',
      rationale: 'Clears beneath archwires/pontics and flushes loose debris safely.',
    },
  };

  return (
    <Sandbox2DCard
      spec={spec}
      index={index}
      badgeText="Embrasure Match"
      onReset={() => setEmbrasure('type1')}
    >
      <SegmentedChoice
        ariaLabel="Interdental space type"
        value={embrasure}
        onChange={(v) => setEmbrasure(v as typeof embrasure)}
        options={[
          { id: 'type1', label: 'Type I (Tight Papilla)' },
          { id: 'type2', label: 'Type II (Moderate Space)' },
          { id: 'type3', label: 'Type III (Wide / Furcation)' },
          { id: 'ortho', label: 'Ortho / Bridge' },
        ]}
      />
      <MetricTile label="Recommended Interdental Aid" value={rec[embrasure].tool} tone="good" />
      <MetricTile label="Clinical Rationale" value={rec[embrasure].rationale} />
    </Sandbox2DCard>
  );
};

/* ============================================================================
 * LECTURE 17: ORAL IMMUNE SYSTEM
 * ============================================================================ */

const INNATE_17: Record<string, { origin: string; action: string; adhesion: string }> = {
  lz: { origin: 'Saliva, GCF, PMNs', action: 'Cleaves β-1,4 glycosidic bonds of Gram+ peptidoglycan walls.', adhesion: 'Bacteriolytic + agglutination' },
  lf: { origin: 'Serous acini & neutrophils', action: 'Chelates free Fe³⁺ (bacteriostatic); apo-lactoferrin is directly bactericidal.', adhesion: 'Starves iron-dependent bacteria' },
  lpo: { origin: 'Parotid & submandibular acini', action: 'Catalyzes H₂O₂ + SCN⁻ → OSCN⁻ (hypothiocyanite) blocking glycolysis.', adhesion: 'Protects host cells from H₂O₂' },
  mucins: { origin: 'Submandibular/sublingual/minor glands', action: 'MG1 & MG2 bind oral bacteria for swallowing clearance.', adhesion: 'Inhibits tooth adherence via clearance' },
  statherin: { origin: 'Parotid & submandibular glands', action: 'Inhibits spontaneous Ca-PO₄ precipitation in saliva.', adhesion: 'Can mediate selective A. viscosus binding' },
  histatins: { origin: 'Parotid & submandibular secretions', action: 'Potent antifungal action against Candida albicans.', adhesion: 'Membrane disruption' },
};

const Innate17Widget: React.FC<Props> = ({ spec, index }) => {
  const [prot, setProt] = useState('lz');
  const d = INNATE_17[prot];
  return (
    <Sandbox2DCard
      spec={spec}
      index={index}
      badgeText="Non-Specific Host Defense"
      onReset={() => setProt('lz')}
    >
      <SegmentedChoice
        ariaLabel="Salivary innate factor"
        value={prot}
        onChange={setProt}
        options={[
          { id: 'lz', label: 'Lysozyme' },
          { id: 'lf', label: 'Lactoferrin' },
          { id: 'lpo', label: 'Peroxidase' },
          { id: 'mucins', label: 'Mucins' },
          { id: 'statherin', label: 'Statherin' },
          { id: 'histatins', label: 'Histatins' },
        ]}
      />
      <div className="space-y-2">
        <MetricTile label="Glandular Origin" value={d.origin} />
        <MetricTile label="Antimicrobial Mechanism" value={d.action} tone="good" />
        <MetricTile label="Biofilm / Ecological Effect" value={d.adhesion} />
      </div>
    </Sandbox2DCard>
  );
};

const Peroxidase17Widget: React.FC<Props> = ({ spec, index }) => {
  const [h2o2, setH2o2] = useState(60);
  const [scn, setScn] = useState(70);
  const oscn = Math.min(h2o2, scn);
  const excessH2O2 = Math.max(0, h2o2 - scn);

  return (
    <Sandbox2DCard
      spec={spec}
      index={index}
      badgeText={`OSCN⁻ Output: ${oscn}%`}
      onReset={() => {
        setH2o2(60);
        setScn(70);
      }}
    >
      <SliderControl
        id={`h2o2-${index}`}
        label="Bacterial & Leukocyte H₂O₂ Level"
        value={h2o2}
        min={10}
        max={100}
        step={5}
        unit="%"
        onChange={setH2o2}
      />
      <SliderControl
        id={`scn-${index}`}
        label="Salivary Thiocyanate (SCN⁻) Availability"
        value={scn}
        min={10}
        max={100}
        step={5}
        unit="%"
        onChange={setScn}
      />
      <div className="grid grid-cols-2 gap-2.5">
        <MetricTile
          label="Hypothiocyanite (OSCN⁻)"
          value={`${oscn}% Glycolytic Blockade`}
          tone={oscn >= 50 ? 'good' : 'warn'}
        />
        <MetricTile
          label="Unneutralized H₂O₂ Cytotoxicity"
          value={excessH2O2 > 15 ? `Elevated (${excessH2O2}%)` : 'Safely Scavenged'}
          tone={excessH2O2 > 15 ? 'danger' : 'good'}
        />
      </div>
      <p className="font-mono-tabular text-[11px] text-[#0B1F4D]/75 dark:text-[#FAF8F3]/75">
        Reaction: H₂O₂ + SCN⁻ —(Salivary Peroxidase)→ OSCN⁻ + H₂O (inhibits bacterial glucose metabolism).
      </p>
    </Sandbox2DCard>
  );
};

const IgaIgg17Widget: React.FC<Props> = ({ spec, index }) => {
  const [ab, setAb] = useState<'siga' | 'igg'>('siga');
  return (
    <Sandbox2DCard
      spec={spec}
      index={index}
      badgeText={ab === 'siga' ? 'Dimeric + J + SC' : 'Monomeric Serum/GCF'}
      onReset={() => setAb('siga')}
    >
      <SegmentedChoice
        ariaLabel="Immunoglobulin class"
        value={ab}
        onChange={(v) => setAb(v as 'siga' | 'igg')}
        options={[
          { id: 'siga', label: 'Secretory IgA (S-IgA)' },
          { id: 'igg', label: 'Serum / GCF IgG' },
        ]}
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <MetricTile
          label="Structure & Origin"
          value={
            ab === 'siga'
              ? 'Dimer linked by J-chain + Secretory Component (from gland epithelial transcytosis).'
              : 'Monomer entering via Gingival Crevicular Fluid (GCF) around cervical enamel.'
          }
        />
        <MetricTile
          label="Defense Mechanism"
          value={
            ab === 'siga'
              ? 'Anti-inflammatory agglutination & blocks bacterial adhesins/GTF without complement.'
              : 'Activates complement & opsonizes bacteria for PMN phagocytosis in sulcus.'
          }
          tone="good"
        />
      </div>
    </Sandbox2DCard>
  );
};

const Vaccine17Widget: React.FC<Props> = ({ spec, index }) => {
  const [route, setRoute] = useState<'parenteral' | 'mucosal' | 'passive'>('mucosal');
  const details: Record<string, { target: string; advantage: string; caveat: string }> = {
    parenteral: {
      target: 'Serum IgG diffusing through GCF at gingival margin',
      advantage: 'High systemic IgG titers against S. mutans antigens (Ag I/II, GTF).',
      caveat: 'Limited protection on smooth occlusal sites far from GCF; systemic injection risks.',
    },
    mucosal: {
      target: 'Common Mucosal Immune System (GALT/NALT) → Salivary S-IgA',
      advantage: 'Baths all tooth surfaces in S-IgA blocking S. mutans sucrose adherence.',
      caveat: 'Requires safe adjuvant & durable memory response.',
    },
    passive: {
      target: 'Pre-formed Monoclonal / Egg-yolk / Plant Antibodies applied topically',
      advantage: 'Zero active immunization risk; blocks recolonization after CHX.',
      caveat: 'Temporary effect requiring repeated topical applications.',
    },
  };

  return (
    <Sandbox2DCard
      spec={spec}
      index={index}
      badgeText="S. mutans Targets: Ag I/II · GTF · GBP"
      onReset={() => setRoute('mucosal')}
    >
      <SegmentedChoice
        ariaLabel="Caries immunization route"
        value={route}
        onChange={(v) => setRoute(v as typeof route)}
        options={[
          { id: 'mucosal', label: 'Mucosal S-IgA' },
          { id: 'parenteral', label: 'Parenteral IgG' },
          { id: 'passive', label: 'Passive Topical Ab' },
        ]}
      />
      <MetricTile label="Primary Antibody Pathway" value={details[route].target} />
      <MetricTile label="Strength" value={details[route].advantage} tone="good" />
      <MetricTile label="Challenge / Limitation" value={details[route].caveat} tone="warn" />
    </Sandbox2DCard>
  );
};

export const SandboxesLec14to17: React.FC<Props> = ({ spec, index }) => {
  switch (spec.widgetKey) {
    case '14-ten-steps':
      return <TenSteps14Widget spec={spec} index={index} />;
    case '14-adaptations':
      return <Adaptations14Widget spec={spec} index={index} />;
    case '14-regimen':
      return <Regimen14Widget spec={spec} index={index} />;
    case '14-institutional':
      return <Institutional14Widget spec={spec} index={index} />;
    case '15-chx':
      return <Chx15Widget spec={spec} index={index} />;
    case '15-agents':
      return <Agents15Widget spec={spec} index={index} />;
    case '15-dentifrice':
      return <Dentifrice15Widget spec={spec} index={index} />;
    case '15-abrasion':
      return <Abrasion15Widget spec={spec} index={index} />;
    case '16-brush-specs':
      return <BrushSpecs16Widget spec={spec} index={index} />;
    case '16-methods':
      return <Methods16Widget spec={spec} index={index} />;
    case '16-powered':
      return <Powered16Widget spec={spec} index={index} />;
    case '16-interdental':
      return <Interdental16Widget spec={spec} index={index} />;
    case '17-innate':
      return <Innate17Widget spec={spec} index={index} />;
    case '17-peroxidase':
      return <Peroxidase17Widget spec={spec} index={index} />;
    case '17-iga-igg':
      return <IgaIgg17Widget spec={spec} index={index} />;
    case '17-vaccine':
      return <Vaccine17Widget spec={spec} index={index} />;
    default:
      return null;
  }
};
