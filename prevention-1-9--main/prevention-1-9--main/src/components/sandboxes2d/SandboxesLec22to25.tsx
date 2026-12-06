import React, { useState } from 'react';
import { Sandbox2DSpec } from '../../types/lecture';
import { MetricTile, Sandbox2DCard, SegmentedChoice, SliderControl } from './Sandbox2DPrimitives';

interface Props {
  spec: Sandbox2DSpec;
  index: number;
}

/* ============================================================================
 * LECTURE 22: DIAGNOSIS OF DENTAL CARIES
 * ============================================================================ */

const ICEBERG_LEVELS = [
  { id: 1, name: 'D4: Pulpal Involvement', note: 'Obvious gross cavitation into pulp; highest specificity, lowest early prevention.' },
  { id: 2, name: 'D3: Clinically Cavitation into Dentin', note: 'Traditional restorative threshold; misses large burden of enamel lesions.' },
  { id: 3, name: 'D2: Enamel Cavitation', note: 'Surface breakdown in enamel only; requires micro-restorative or arrest care.' },
  { id: 4, name: 'D1: Clinically Intact White Spot', note: 'Subsurface porosity visible only after clean & 5-sec air drying — reversible!' },
  { id: 5, name: 'Subclinical (Microscopic / Optical)', note: 'Detectable by QLF/EIS/ECM before white-spot visibility; watch specificity trade-off.' },
];

const Iceberg22Widget: React.FC<Props> = ({ spec, index }) => {
  const [cutoff, setCutoff] = useState(4);
  const current = ICEBERG_LEVELS[cutoff - 1];
  const sens = Math.min(96, 38 + cutoff * 12);
  const specPct = Math.max(58, 99 - cutoff * 7);

  return (
    <Sandbox2DCard
      spec={spec}
      index={index}
      badgeText={current.name.split(':')[0]}
      onReset={() => setCutoff(4)}
    >
      <SliderControl
        id={`iceberg-cutoff-${index}`}
        label="Diagnostic Threshold Level (Surface D4 → Submerged D1/Subclinical)"
        value={cutoff}
        min={1}
        max={5}
        step={1}
        unit="/ 5"
        onChange={setCutoff}
      />
      <div className="space-y-1">
        {ICEBERG_LEVELS.map((lv) => {
          const detected = lv.id <= cutoff;
          return (
            <div
              key={lv.id}
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                detected
                  ? 'bg-[#1B3A8C] text-[#FAF8F3] border-[#1B3A8C] dark:bg-[#DDB75C] dark:text-[#07132E] dark:border-[#DDB75C]'
                  : 'bg-[#FAF8F3] text-[#0B1F4D]/60 border-[#0B1F4D]/12 dark:bg-[#07132E] dark:text-[#FAF8F3]/60 dark:border-white/12'
              }`}
            >
              {lv.name} {detected ? '— Detected Above Cutoff' : '— Submerged / Missed'}
            </div>
          );
        })}
      </div>
      <div className="grid grid-cols-2 gap-2.5">
        <MetricTile label="Sensitivity (True Positives)" value={`~${sens}%`} tone="good" />
        <MetricTile label="Specificity (False-Positive Guard)" value={`~${specPct}%`} tone={specPct < 70 ? 'warn' : 'good'} />
      </div>
    </Sandbox2DCard>
  );
};

const VisualXray22Widget: React.FC<Props> = ({ spec, index }) => {
  const [probe, setProbe] = useState<'blunt' | 'sharp'>('blunt');
  const [drySec, setDrySec] = useState(5);
  const [recall, setRecall] = useState<'high' | 'low'>('high');

  return (
    <Sandbox2DCard
      spec={spec}
      index={index}
      badgeText={probe === 'sharp' ? 'Iatrogenic Cavitation Risk' : 'Intact Enamel Safe'}
      onReset={() => {
        setProbe('blunt');
        setDrySec(5);
        setRecall('high');
      }}
    >
      <SegmentedChoice
        ariaLabel="Tactile explorer type"
        value={probe}
        onChange={(v) => setProbe(v as 'blunt' | 'sharp')}
        options={[
          { id: 'blunt', label: 'Ball-Ended WHO Probe (Gentle)' },
          { id: 'sharp', label: 'Sharp Explorer Force' },
        ]}
      />
      <SliderControl
        id={`air-dry-${index}`}
        label="Compressed Air Drying Time (Replaces Water n=1.33 with Air n=1.0)"
        value={drySec}
        min={0}
        max={10}
        step={1}
        unit="s"
        onChange={setDrySec}
      />
      <SegmentedChoice
        ariaLabel="Bite-wing recall interval"
        value={recall}
        onChange={(v) => setRecall(v as 'high' | 'low')}
        options={[
          { id: 'high', label: 'High Caries Risk Recall' },
          { id: 'low', label: 'Low Caries Risk Recall' },
        ]}
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <MetricTile
          label="Tactile & Visual Exam"
          value={
            probe === 'sharp'
              ? 'DANGER: Sharp probing fractures the intact surface zone over a white spot, turning it irreversible!'
              : drySec >= 5
              ? 'Clean + 5s dry reveals D1 white-spot porosity safely using gentle ball-ended probe.'
              : 'Wet plaque/saliva masks incipient white spots — dry ≥5 seconds!'
          }
          tone={probe === 'sharp' ? 'danger' : drySec >= 5 ? 'good' : 'warn'}
        />
        <MetricTile
          label="Bite-Wing Radiograph Interval"
          value={
            recall === 'high'
              ? 'Every 6 months (cone parallel to contact; separates with floss/orthodontic separator if equivocal).'
              : 'Every 12–24 months (avoids unnecessary radiation; remember radiographs underestimate lesion depth).'
          }
        />
      </div>
    </Sandbox2DCard>
  );
};

const EcmEis22Widget: React.FC<Props> = ({ spec, index }) => {
  const [porosity, setPorosity] = useState(45);
  const [hydration, setHydration] = useState(70);

  const conductance = Math.round((porosity * hydration) / 100);
  const resistanceKOhm = Math.max(12, Math.round(1100 / Math.max(8, conductance)));

  return (
    <Sandbox2DCard
      spec={spec}
      index={index}
      badgeText={`ECM 23 Hz · ${resistanceKOhm} kΩ`}
      onReset={() => {
        setPorosity(45);
        setHydration(70);
      }}
    >
      <SliderControl
        id={`ecm-porosity-${index}`}
        label="Enamel Demineralization Porosity"
        value={porosity}
        min={5}
        max={95}
        step={5}
        unit="%"
        onChange={setPorosity}
      />
      <SliderControl
        id={`ecm-hydration-${index}`}
        label="Fluid Content in Pores (Saliva / Electrolyte)"
        value={hydration}
        min={10}
        max={100}
        step={5}
        unit="%"
        onChange={setHydration}
      />
      <div className="grid grid-cols-2 gap-2.5">
        <MetricTile
          label="ECM Bulk Resistance (23 Hz)"
          value={`${resistanceKOhm} kΩ`}
          tone={resistanceKOhm < 120 ? 'danger' : resistanceKOhm < 300 ? 'warn' : 'good'}
        />
        <MetricTile
          label="EIS Multi-Frequency Sweep"
          value={`Separates pore fluid path from enamel thickness & temperature drift`}
          tone="good"
        />
      </div>
    </Sandbox2DCard>
  );
};

const OPTICAL_TOOLS_22: Record<string, { physics: string; metric: string; limit: string }> = {
  foti: {
    physics: 'High-intensity white light transillumination; carious enamel scatters light and appears as dark shadow.',
    metric: 'FOTI / DIFOTI (adds digital camera imaging)',
    limit: 'Operator-dependent for occlusal dentin depth; non-ionizing for pregnant patients.',
  },
  qlf: {
    physics: '488 nm blue-green argon/LED excites dentin yellow-green autofluorescence; lesions scatter & look dark.',
    metric: 'Measures ΔF (% fluorescence loss) & lesion area',
    limit: 'Sensitive to stain, plaque, and hydration; excels at longitudinal white-spot tracking.',
  },
  dd: {
    physics: '655 nm red laser excites bacterial porphyrins inside caries to emit near-infrared fluorescence.',
    metric: '0–99 digital readout (higher reading = deeper porphyrin/caries signal)',
    limit: 'False positives from calculus, plaque, stain, or composite margins — tooth must be clean & dry.',
  },
  ptr: {
    physics: 'Photothermal Radiometry (PTR-LUM) + Ultrasound surface waves probe subsurface density & depth.',
    metric: 'Depth-resolved thermal + acoustic coupling profile',
    limit: 'Ultrasound requires aqueous/gel coupling agent for wave transmission.',
  },
};

const OpticalTools22Widget: React.FC<Props> = ({ spec, index }) => {
  const [tool, setTool] = useState('qlf');
  const d = OPTICAL_TOOLS_22[tool];

  return (
    <Sandbox2DCard
      spec={spec}
      index={index}
      badgeText="RI: Enamel 1.62 · Water 1.33 · Air 1.0"
      onReset={() => setTool('qlf')}
    >
      <SegmentedChoice
        ariaLabel="Optical or acoustic caries detector"
        value={tool}
        onChange={setTool}
        options={[
          { id: 'foti', label: 'FOTI / DIFOTI' },
          { id: 'qlf', label: 'QLF (488 nm)' },
          { id: 'dd', label: 'DIAGNOdent (655 nm)' },
          { id: 'ptr', label: 'PTR / Ultrasound' },
        ]}
      />
      <MetricTile label="Physical Principle" value={d.physics} />
      <MetricTile label="Diagnostic Readout" value={d.metric} tone="good" />
      <MetricTile label="Clinical Confounder / Limitation" value={d.limit} tone="warn" />
    </Sandbox2DCard>
  );
};

/* ============================================================================
 * LECTURE 23: DENTAL CARIES DEVELOPMENT
 * ============================================================================ */

const Keyes23Widget: React.FC<Props> = ({ spec, index }) => {
  const [host, setHost] = useState(true);
  const [plaque, setPlaque] = useState(true);
  const [substrate, setSubstrate] = useState(true);
  const [time, setTime] = useState(true);

  const allFour = host && plaque && substrate && time;

  return (
    <Sandbox2DCard
      spec={spec}
      index={index}
      badgeText={allFour ? 'Caries Active Intersection' : 'Chain Broken (Prevented)'}
      onReset={() => {
        setHost(true);
        setPlaque(true);
        setSubstrate(true);
        setTime(true);
      }}
    >
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {[
          { label: 'Host / Tooth + Saliva', on: host, set: setHost },
          { label: 'Microflora (Plaque)', on: plaque, set: setPlaque },
          { label: 'Substrate (Sucrose)', on: substrate, set: setSubstrate },
          { label: 'Time (Frequency)', on: time, set: setTime },
        ].map((c) => (
          <button
            key={c.label}
            type="button"
            onClick={() => c.set(!c.on)}
            aria-pressed={c.on}
            className={`min-h-[44px] rounded-xl border px-2.5 py-2 text-xs font-semibold transition-colors ${
              c.on
                ? 'bg-[#1B3A8C] text-[#FAF8F3] border-[#1B3A8C] dark:bg-[#DDB75C] dark:text-[#07132E] dark:border-[#DDB75C]'
                : 'bg-[#FAF8F3] text-[#0B1F4D]/60 border-[#0B1F4D]/15 line-through dark:bg-[#07132E] dark:text-[#FAF8F3]/50 dark:border-white/15'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      <svg viewBox="0 0 320 155" className="w-full h-36 rounded-xl border border-[#0B1F4D]/12 dark:border-white/12 bg-[#FAF8F3] dark:bg-[#07132E]" role="img" aria-label="Keyes 4-factor Venn diagram">
        <circle cx="130" cy="60" r="46" fill="#1B3A8C" fillOpacity={host ? 0.28 : 0.05} stroke="#1B3A8C" strokeWidth={host ? 2 : 1} />
        <circle cx="190" cy="60" r="46" fill="#C9A24B" fillOpacity={plaque ? 0.32 : 0.05} stroke="#C9A24B" strokeWidth={plaque ? 2 : 1} />
        <circle cx="130" cy="96" r="46" fill="#0EA5E9" fillOpacity={substrate ? 0.25 : 0.05} stroke="#0EA5E9" strokeWidth={substrate ? 2 : 1} />
        <circle cx="190" cy="96" r="46" fill="#10B981" fillOpacity={time ? 0.25 : 0.05} stroke="#10B981" strokeWidth={time ? 2 : 1} />
        <text x="160" y="81" textAnchor="middle" className="fill-[#0B1F4D] dark:fill-[#FAF8F3] text-[10px] font-bold">
          {allFour ? 'CARIES' : 'NO CARIES'}
        </text>
      </svg>

      <MetricTile
        label="Biological & Outer Determinant Ring"
        value={
          allFour
            ? 'All 4 primary circles intersect — outer determinants (SES, income, knowledge, behavior) modulate risk.'
            : 'Removing ANY single primary factor breaks the causal intersection and halts cavitation.'
        }
        tone={allFour ? 'danger' : 'good'}
      />
    </Sandbox2DCard>
  );
};

const Sieve23Widget: React.FC<Props> = ({ spec, index }) => {
  const [ph, setPh] = useState(5.2);
  const [fluoridePresent, setFluoridePresent] = useState(true);

  const criticalPh = fluoridePresent ? 4.5 : 5.5;
  const dissolving = ph < criticalPh;

  return (
    <Sandbox2DCard
      spec={spec}
      index={index}
      badgeText={`pH ${ph.toFixed(1)} vs Crit ${criticalPh}`}
      onReset={() => {
        setPh(5.2);
        setFluoridePresent(true);
      }}
    >
      <SliderControl
        id={`sieve-ph-${index}`}
        label="Plaque Fluid pH Around Enamel Prisms (96% Mineral Enamel / 70% Dentin)"
        value={ph}
        min={4.0}
        max={7.2}
        step={0.1}
        unit="pH"
        onChange={setPh}
      />
      <label className="flex min-h-[42px] cursor-pointer items-center gap-2 rounded-xl border border-[#0B1F4D]/12 dark:border-white/12 bg-[#FAF8F3] dark:bg-[#07132E] px-3 py-2 text-xs font-semibold">
        <input
          type="checkbox"
          checked={fluoridePresent}
          onChange={(e) => setFluoridePresent(e.target.checked)}
          className="h-4 w-4 accent-[#1B3A8C]"
        />
        <span>Fluorapatite Conversion Ca₁₀(PO₄)₆F₂ (Lowers Critical pH from 5.5 → 4.5)</span>
      </label>
      <MetricTile
        label="Crystal Equilibrium (Sieve Effect)"
        value={
          dissolving
            ? 'Undersaturated: H⁺ diffuses through enamel interprismatic sieve, dissolving Ca²⁺ & PO₄³⁻ subsurface!'
            : 'Supersaturated / Remineralizing: Ca²⁺ & PO₄³⁻ diffuse back into enamel pores with F⁻.'
        }
        tone={dissolving ? 'danger' : 'good'}
      />
    </Sandbox2DCard>
  );
};

const Susceptibility23Widget: React.FC<Props> = ({ spec, index }) => {
  const [surface, setSurface] = useState<'occ' | 'buc' | 'mes' | 'dis' | 'ling'>('occ');
  const rank: Record<string, string> = {
    occ: 'Rank #1 Highest Susceptibility — Deep coalescent pits & fissures + erupting molars below occlusal plane.',
    buc: 'Rank #2 — Buccal pits (lower molars) & cervical biofilm retention areas.',
    mes: 'Rank #3 — Mesial approximal contact below contact point.',
    dis: 'Rank #4 — Distal approximal contact (harder brush access posteriorly).',
    ling: 'Rank #5 Lowest — Lingual mandibular surfaces washed continually by submandibular/sublingual saliva.',
  };

  return (
    <Sandbox2DCard
      spec={spec}
      index={index}
      badgeText="Arch: Mandibular 1st Molar #1"
      onReset={() => setSurface('occ')}
    >
      <SegmentedChoice
        ariaLabel="Tooth surface susceptibility"
        value={surface}
        onChange={(v) => setSurface(v as typeof surface)}
        options={[
          { id: 'occ', label: '1. Occlusal' },
          { id: 'buc', label: '2. Buccal' },
          { id: 'mes', label: '3. Mesial' },
          { id: 'dis', label: '4. Distal' },
          { id: 'ling', label: '5. Lingual' },
        ]}
      />
      <MetricTile label="Surface Rank & Anatomical Protection" value={rank[surface]} tone={surface === 'ling' ? 'good' : 'warn'} />
    </Sandbox2DCard>
  );
};

const TERMINOLOGY_23: Record<string, string> = {
  primary: 'Primary Caries: Initial lesion on previously intact, unrestored tooth surface.',
  secondary: 'Secondary (Recurrent) Caries: Lesion developing at the margin of an existing restoration.',
  arrested: 'Arrested Caries: Hard, dark/brown-black, shiny surface where demineralization stopped.',
  rampant: 'Rampant Caries: Sudden, widespread, rapidly burrowing caries affecting normally immune lower incisors too.',
  activeRoot: 'Active Root Lesion: Yellow/light-brown, leathery-to-soft dentin/cementum covered by plaque.',
  inactiveRoot: 'Inactive / Arrested Root Lesion: Dark brown-black, smooth, hard/shiny root surface free of heavy plaque.',
};

const Terminology23Widget: React.FC<Props> = ({ spec, index }) => {
  const [term, setTerm] = useState('arrested');
  return (
    <Sandbox2DCard
      spec={spec}
      index={index}
      badgeText="Clinical Classification"
      onReset={() => setTerm('arrested')}
    >
      <SegmentedChoice
        ariaLabel="Caries clinical terminology"
        value={term}
        onChange={setTerm}
        options={[
          { id: 'primary', label: 'Primary' },
          { id: 'secondary', label: 'Secondary' },
          { id: 'arrested', label: 'Arrested' },
          { id: 'rampant', label: 'Rampant' },
          { id: 'activeRoot', label: 'Active Root' },
          { id: 'inactiveRoot', label: 'Inactive Root' },
        ]}
      />
      <MetricTile
        label="Diagnostic Features"
        value={TERMINOLOGY_23[term]}
        tone={term === 'arrested' || term === 'inactiveRoot' ? 'good' : 'warn'}
      />
    </Sandbox2DCard>
  );
};

/* ============================================================================
 * LECTURE 24: FLUORIDE TOXICITY
 * ============================================================================ */

const Thresholds24Widget: React.FC<Props> = ({ spec, index }) => {
  const [weightKg, setWeightKg] = useState(18);
  const [ingestedMg, setIngestedMg] = useState(70);

  const doseMgPerKg = ingestedMg / weightKg;
  const ptdMg = weightKg * 5;
  const isChildUnder6 = weightKg <= 22;

  let protocol = 'Observe (< 5 mg/kg): Administer oral milk/calcium/antacid to bind fluoride & observe.';
  let tone: 'good' | 'warn' | 'danger' = 'good';
  if (doseMgPerKg >= 32 || (isChildUnder6 && ingestedMg >= 500)) {
    protocol = 'EMERGENCY CLD RANGE (≥32–64 mg/kg or ~500 mg in young child): Immediate hospital ER + IV calcium/cardiac monitoring!';
    tone = 'danger';
  } else if (doseMgPerKg >= 5) {
    protocol = 'PTD EXCEEDED (≥5 mg/kg): Induce vomiting/gastric lavage if alert, give oral Ca²⁺/milk, and seek urgent hospital admission!';
    tone = 'danger';
  } else if (doseMgPerKg >= 3) {
    protocol = 'Approaching PTD: Give oral milk/calcium and verify exact ingested fluoride mg.';
    tone = 'warn';
  }

  return (
    <Sandbox2DCard
      spec={spec}
      index={index}
      badgeText={`${doseMgPerKg.toFixed(1)} mg/kg`}
      onReset={() => {
        setWeightKg(18);
        setIngestedMg(70);
      }}
    >
      <SliderControl
        id={`ftox-wt-${index}`}
        label="Patient Body Weight (Educational Scale)"
        value={weightKg}
        min={10}
        max={80}
        step={1}
        unit="kg"
        onChange={setWeightKg}
      />
      <SliderControl
        id={`ftox-mg-${index}`}
        label="Estimated Elemental Fluoride Ingested"
        value={ingestedMg}
        min={10}
        max={600}
        step={10}
        unit="mg F⁻"
        onChange={setIngestedMg}
      />
      <div className="grid grid-cols-2 gap-2.5">
        <MetricTile label="PTD (5 mg/kg Reference)" value={`${ptdMg} mg F⁻`} />
        <MetricTile label="Adult CLD · <6 yr Lethal" value="5–10 g (32–64 mg/kg) · 500 mg" tone="warn" />
      </div>
      <MetricTile label="Source-Based Threshold Action" value={protocol} tone={tone} />
      <p className="text-[11px] text-[#0B1F4D]/70 dark:text-[#FAF8F3]/70">
        Educational visualization of lecture toxicology thresholds only. Real poisoning requires immediate poison control / emergency medical care.
      </p>
    </Sandbox2DCard>
  );
};

const SYMPTOMS_24 = [
  '1. Hypersalivation & Metallic Taste',
  '2. Nausea & Epigastric Pain (HF forms in stomach acid)',
  '3. Vomiting & Diarrhea',
  '4. Hypocalcemia → Paresthesia & Carpopedal Spasm / Muscle Cramps',
  '5. Hypomagnesemia & Hyperkalemia',
  '6. Weak Pulse & Hypotension',
  '7. Cardiac Arrhythmia & Respiratory Depression',
  '8. Convulsions → Coma / Death',
];

const Symptoms24Widget: React.FC<Props> = ({ spec, index }) => {
  const [stage, setStage] = useState(3);
  const [salt, setSalt] = useState<'naf' | 'snf2'>('naf');

  return (
    <Sandbox2DCard
      spec={spec}
      index={index}
      badgeText={`Stage ${stage}/8`}
      onReset={() => {
        setStage(3);
        setSalt('naf');
      }}
    >
      <SegmentedChoice
        ariaLabel="Fluoride compound solubility"
        value={salt}
        onChange={(v) => setSalt(v as 'naf' | 'snf2')}
        options={[
          { id: 'naf', label: 'NaF (Rapid Absorption)' },
          { id: 'snf2', label: 'SnF₂ / CaF₂ (Lower Solubility)' },
        ]}
      />
      <SliderControl
        id={`tox-stage-${index}`}
        label="Acute Toxicity Clinical Progression"
        value={stage}
        min={1}
        max={8}
        step={1}
        unit="/ 8"
        onChange={setStage}
      />
      <MetricTile
        label={SYMPTOMS_24[stage - 1]}
        value={
          salt === 'naf'
            ? 'Highly soluble NaF absorbs rapidly in acidic stomach (HF gas damages mucosa; chelates serum Ca²⁺).'
            : 'Less soluble compounds slow systemic absorption slightly, but still require strict dose calculation.'
        }
        tone={stage >= 4 ? 'danger' : 'warn'}
      />
    </Sandbox2DCard>
  );
};

const Fluorosis24Widget: React.FC<Props> = ({ spec, index }) => {
  const [windowAge, setWindowAge] = useState<'0-1' | '0-2' | '2-5' | '5+'>('0-2');
  const map: Record<string, { teeth: string; severity: string }> = {
    '0-1': {
      teeth: 'Primary incisors & 1st molars mineralizing; permanent central incisors just initiating.',
      severity: 'Primary dentition rarely shows severe fluorosis (placental barrier + shorter maturation).',
    },
    '0-2': {
      teeth: 'Maxillary permanent central incisors & 1st permanent molars in critical secretory/maturation window.',
      severity: 'High aesthetic risk for chalky white lines or pitted brown staining on anterior permanent teeth.',
    },
    '2-5': {
      teeth: 'Premolars and 2nd permanent molars mineralizing.',
      severity: 'Anterior incisal crowns already largely mineralized; posterior teeth remain vulnerable.',
    },
    '5+': {
      teeth: '3rd molars only (anterior aesthetics safe from systemic ingestion).',
      severity: 'Excess fluoride after age 5–6 will NOT cause fluorosis on erupted incisors.',
    },
  };

  return (
    <Sandbox2DCard
      spec={spec}
      index={index}
      badgeText={`Window: Age ${windowAge} yrs`}
      onReset={() => setWindowAge('0-2')}
    >
      <SegmentedChoice
        ariaLabel="Chronic fluoride ingestion age window"
        value={windowAge}
        onChange={(v) => setWindowAge(v as typeof windowAge)}
        options={[
          { id: '0-1', label: '0–1 yr' },
          { id: '0-2', label: '0–2 yrs (Critical Anterior)' },
          { id: '2-5', label: '2–5 yrs (Premolars)' },
          { id: '5+', label: '5+ yrs (3rd Molars)' },
        ]}
      />
      <MetricTile label="Affected Developing Dentition" value={map[windowAge].teeth} tone="warn" />
      <MetricTile label="Clinical Fluorosis Pattern" value={map[windowAge].severity} />
    </Sandbox2DCard>
  );
};

const SAFETY_7 = [
  'Store fluoride tablets, rinses, and pastes locked out of children’s reach',
  'Use only a pea-sized (or smear <3 yr) amount of fluoridated toothpaste',
  'Supervise brushing and teach spitting — no swallowing paste',
  'Verify local drinking water ppm before prescribing fluoride supplements',
  'Avoid systemic fluoride supplements in renal insufficiency patients',
  'Never leave trays/bottles unattended chairside',
  'Keep calcium/milk antidote protocol visible in pediatric clinic',
];

const Safety24Widget: React.FC<Props> = ({ spec, index }) => {
  const [checked, setChecked] = useState<string[]>([SAFETY_7[0], SAFETY_7[1], SAFETY_7[2]]);
  const toggle = (item: string) =>
    setChecked((p) => (p.includes(item) ? p.filter((x) => x !== item) : [...p, item]));

  return (
    <Sandbox2DCard
      spec={spec}
      index={index}
      badgeText={`${checked.length}/7 Verified`}
      onReset={() => setChecked([SAFETY_7[0], SAFETY_7[1], SAFETY_7[2]])}
    >
      <div className="space-y-1.5">
        {SAFETY_7.map((item) => {
          const on = checked.includes(item);
          return (
            <label
              key={item}
              className="flex min-h-[38px] cursor-pointer items-center gap-2.5 rounded-xl border border-[#0B1F4D]/12 dark:border-white/12 bg-[#FAF8F3] dark:bg-[#07132E] px-3 py-1.5 text-xs font-medium"
            >
              <input
                type="checkbox"
                checked={on}
                onChange={() => toggle(item)}
                className="h-4 w-4 accent-[#1B3A8C]"
              />
              <span>{item}</span>
            </label>
          );
        })}
      </div>
      <MetricTile
        label="Skeletal Fluorosis & Home Guard"
        value={
          checked.length === 7
            ? 'All 7 safety controls active (long-term excess >8–10 ppm water risks osteosclerosis & joint stiffness).'
            : `Complete remaining ${7 - checked.length} home/renal precautions.`
        }
        tone={checked.length === 7 ? 'good' : 'warn'}
      />
    </Sandbox2DCard>
  );
};

/* ============================================================================
 * LECTURE 25: PROFESSIONALLY APPLIED FLUORIDES
 * ============================================================================ */

const BENCHMARKS_25: Record<string, { ppm: string; ph: string; prep: string; risk: string }> = {
  naf: {
    ppm: '9,000 ppm F⁻ (~20–30% caries reduction · Knutson 1, 3, 7, 10–13 yr)',
    ph: 'Neutral pH ~7.0',
    prep: '20 g NaF in 1 L distilled water (or 0.2 g / 10 mL) stored in plastic',
    risk: 'Non-staining, pleasant taste, safe for composite & porcelain restorations.',
  },
  snf2: {
    ppm: '19,500 ppm F⁻ (~32% caries reduction · Muhler annual/biannual)',
    ph: 'Acidic pH 2.4–2.8',
    prep: '0.8 g SnF₂ powder dissolved fresh in 10 mL distilled water (unstable; hydrolyzes!)',
    risk: 'Causes brown tin-sulfide pigmentation on demineralized lesions, metallic taste, gingival blanching.',
  },
  apf: {
    ppm: '12,300 ppm F⁻ (~28–30% caries reduction · Brudevold)',
    ph: 'Acidic pH 3.0–3.5 (with 0.1 M phosphoric acid)',
    prep: '20 g NaF + 1 L 0.1 M H₃PO₄ + HF to pH 3.0 (thixotropic gel/foam)',
    risk: 'Must store in plastic; etches glass, porcelain veneers, and glass-filled composites!',
  },
  varnish: {
    ppm: '22,600 ppm F⁻ (5% NaF · Duraphat colophony resin · 30–40% reduction)',
    ph: 'Neutral resin carrier',
    prep: 'Ready-to-use resin suspension brushed directly onto dry/semi-dry teeth',
    risk: 'Minimal ingestion (ideal <6 yrs); avoid in ulcerative gingivitis/stomatitis or colophony allergy.',
  },
};

const Benchmarks25Widget: React.FC<Props> = ({ spec, index }) => {
  const [agent, setAgent] = useState('apf');
  const d = BENCHMARKS_25[agent];
  return (
    <Sandbox2DCard
      spec={spec}
      index={index}
      badgeText={d.ph}
      onReset={() => setAgent('apf')}
    >
      <SegmentedChoice
        ariaLabel="Topical fluoride agent"
        value={agent}
        onChange={setAgent}
        options={[
          { id: 'naf', label: '2% NaF' },
          { id: 'snf2', label: '8% SnF₂' },
          { id: 'apf', label: '1.23% APF' },
          { id: 'varnish', label: '2.26% Varnish' },
        ]}
      />
      <MetricTile label="Concentration & Efficacy" value={d.ppm} tone="good" />
      <MetricTile label="Chairside Preparation" value={d.prep} />
      <MetricTile label="Clinical Caveat" value={d.risk} tone="warn" />
    </Sandbox2DCard>
  );
};

const Chemistry25Widget: React.FC<Props> = ({ spec, index }) => {
  const [bottle, setBottle] = useState<'plastic' | 'glass'>('plastic');
  const [porcelain, setPorcelain] = useState(true);
  const [agent, setAgent] = useState<'apf' | 'naf'>('apf');

  const glassEtch = agent === 'apf' && bottle === 'glass';
  const restEtch = agent === 'apf' && porcelain;

  return (
    <Sandbox2DCard
      spec={spec}
      index={index}
      badgeText={glassEtch || restEtch ? 'SiF₂ Etching Hazard!' : 'Chemically Safe'}
      onReset={() => {
        setBottle('plastic');
        setPorcelain(true);
        setAgent('apf');
      }}
    >
      <SegmentedChoice
        ariaLabel="Fluoride chemistry selection"
        value={agent}
        onChange={(v) => setAgent(v as 'apf' | 'naf')}
        options={[
          { id: 'apf', label: '1.23% APF (pH 3.0)' },
          { id: 'naf', label: '2% Neutral NaF (pH 7.0)' },
        ]}
      />
      <SegmentedChoice
        ariaLabel="Storage container"
        value={bottle}
        onChange={(v) => setBottle(v as 'plastic' | 'glass')}
        options={[
          { id: 'plastic', label: 'Polyethylene Plastic Bottle' },
          { id: 'glass', label: 'Glass Bottle' },
        ]}
      />
      <label className="flex min-h-[40px] cursor-pointer items-center gap-2 rounded-xl border border-[#0B1F4D]/12 dark:border-white/12 bg-[#FAF8F3] dark:bg-[#07132E] px-3 py-2 text-xs font-semibold">
        <input
          type="checkbox"
          checked={porcelain}
          onChange={(e) => setPorcelain(e.target.checked)}
          className="h-4 w-4 accent-[#1B3A8C]"
        />
        <span>Patient has Porcelain Veneers / Glass-Filled Composite Restorations</span>
      </label>
      <MetricTile
        label="Enamel & Silica Reaction Outcome"
        value={
          glassEtch
            ? 'APF reacts with glass SiO₂ → SiF₂ etching & loss of fluoride potency!'
            : restEtch
            ? 'APF etches glazed porcelain & composite fillers — switch to 2% Neutral NaF!'
            : agent === 'apf'
            ? 'Forms DCPD intermediate → slowly converts to Fluorapatite without choking off pores.'
            : 'Forms dense CaF₂ surface layer ("choking-off" limits deeper penetration unless dissolved slowly).'
        }
        tone={glassEtch || restEtch ? 'danger' : 'good'}
      />
    </Sandbox2DCard>
  );
};

const Workflow25Widget: React.FC<Props> = ({ spec, index }) => {
  const [mode, setMode] = useState<'tray' | 'varnish'>('tray');
  const [trayFillPct, setTrayFillPct] = useState(35);
  const overfilled = mode === 'tray' && trayFillPct > 40;

  return (
    <Sandbox2DCard
      spec={spec}
      index={index}
      badgeText={mode === 'tray' ? '4-Min Upright Tray' : 'Lower Arch First'}
      onReset={() => {
        setMode('tray');
        setTrayFillPct(35);
      }}
    >
      <SegmentedChoice
        ariaLabel="Application modality"
        value={mode}
        onChange={(v) => setMode(v as 'tray' | 'varnish')}
        options={[
          { id: 'tray', label: 'APF Gel / Foam Tray' },
          { id: 'varnish', label: '5% NaF Varnish' },
        ]}
      />
      {mode === 'tray' && (
        <SliderControl
          id={`tray-fill-${index}`}
          label="Gel Fill Inside Tray (Max Safe Limit: 40%)"
          value={trayFillPct}
          min={15}
          max={80}
          step={5}
          unit="%"
          onChange={setTrayFillPct}
        />
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <MetricTile
          label="Chairside Execution"
          value={
            mode === 'tray'
              ? overfilled
                ? 'OVERFILLED (>40%): Excess gel leaks out and risks accidental swallowing!'
                : 'Seat upright, high-volume suction, 4 minutes contact, spit thoroughly.'
              : 'Apply to LOWER arch first (controls saliva pooling), then upper arch; sets on contact with saliva.'
          }
          tone={overfilled ? 'danger' : 'good'}
        />
        <MetricTile
          label="Post-Op Eating & Brushing Rule"
          value={
            mode === 'tray'
              ? 'No eating, drinking, or rinsing for 30 minutes post-treatment.'
              : 'Soft diet & avoid brushing/flossing for 4–6 hours (overnight ideal).'
          }
        />
      </div>
    </Sandbox2DCard>
  );
};

const SdfDevices25Widget: React.FC<Props> = ({ spec, index }) => {
  const [topic, setTopic] = useState<'sdf' | 'slow' | 'restorative'>('sdf');
  const data: Record<string, { comp: string; use: string }> = {
    sdf: {
      comp: '38% SDF = 25% Silver (antimicrobial) + 5% Fluoride (remin) + 8% Ammonia (stabilizer) + 62% Water.',
      use: 'Arrests cavitated lesions in young/elderly/special-care patients; stains arrested carious dentin black!',
    },
    slow: {
      comp: 'Copolymer membrane beads, Fluoride glass beads, and Hydrogel dome devices.',
      use: 'Bonded on buccal surface of upper 1st molar to sustain elevated intraoral F⁻ for months.',
    },
    restorative: {
      comp: 'Fluoroaluminosilicate Glass (FAG), GIC, Compomers, SnF₂/YbF₃ composites.',
      use: 'Rechargeable fluoride reservoir reducing secondary caries along restoration margins.',
    },
  };

  return (
    <Sandbox2DCard
      spec={spec}
      index={index}
      badgeText="Advanced Delivery"
      onReset={() => setTopic('sdf')}
    >
      <SegmentedChoice
        ariaLabel="Advanced fluoride delivery system"
        value={topic}
        onChange={(v) => setTopic(v as typeof topic)}
        options={[
          { id: 'sdf', label: '38% SDF' },
          { id: 'slow', label: 'Slow-Release Devices' },
          { id: 'restorative', label: 'F⁻ Restoratives' },
        ]}
      />
      <MetricTile label="Composition & Chemistry" value={data[topic].comp} tone="good" />
      <MetricTile label="Clinical Application & Note" value={data[topic].use} />
    </Sandbox2DCard>
  );
};

export const SandboxesLec22to25: React.FC<Props> = ({ spec, index }) => {
  switch (spec.widgetKey) {
    case '22-iceberg':
      return <Iceberg22Widget spec={spec} index={index} />;
    case '22-visual-xray':
      return <VisualXray22Widget spec={spec} index={index} />;
    case '22-ecm-eis':
      return <EcmEis22Widget spec={spec} index={index} />;
    case '22-optical-tools':
      return <OpticalTools22Widget spec={spec} index={index} />;
    case '23-keyes':
      return <Keyes23Widget spec={spec} index={index} />;
    case '23-sieve':
      return <Sieve23Widget spec={spec} index={index} />;
    case '23-susceptibility':
      return <Susceptibility23Widget spec={spec} index={index} />;
    case '23-terminology':
      return <Terminology23Widget spec={spec} index={index} />;
    case '24-thresholds':
      return <Thresholds24Widget spec={spec} index={index} />;
    case '24-symptoms':
      return <Symptoms24Widget spec={spec} index={index} />;
    case '24-fluorosis':
      return <Fluorosis24Widget spec={spec} index={index} />;
    case '24-safety':
      return <Safety24Widget spec={spec} index={index} />;
    case '25-benchmarks':
      return <Benchmarks25Widget spec={spec} index={index} />;
    case '25-chemistry':
      return <Chemistry25Widget spec={spec} index={index} />;
    case '25-workflow':
      return <Workflow25Widget spec={spec} index={index} />;
    case '25-sdf-devices':
      return <SdfDevices25Widget spec={spec} index={index} />;
    default:
      return null;
  }
};
