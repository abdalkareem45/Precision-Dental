import React, { useState } from 'react';
import { Sandbox2DSpec } from '../../types/lecture';
import { MetricTile, Sandbox2DCard, SegmentedChoice, SliderControl } from './Sandbox2DPrimitives';

interface Props {
  spec: Sandbox2DSpec;
  index: number;
}

/* ============================================================================
 * LECTURE 18: SALIVA & DENTAL CARIES
 * ============================================================================ */

const Glands18Widget: React.FC<Props> = ({ spec, index }) => {
  const [state, setState] = useState<'unstimulated' | 'stimulated'>('unstimulated');

  const bars =
    state === 'unstimulated'
      ? [
          { name: 'Submandibular', pct: 69 },
          { name: 'Parotid', pct: 20 },
          { name: 'Sublingual', pct: 7 },
          { name: 'Minor Glands', pct: 4 },
        ]
      : [
          { name: 'Parotid', pct: 50 },
          { name: 'Submandibular', pct: 35 },
          { name: 'Sublingual + Minor', pct: 15 },
        ];

  return (
    <Sandbox2DCard
      spec={spec}
      index={index}
      badgeText={state === 'unstimulated' ? 'Resting (0.3 mL/min)' : 'Stimulated (≥1.5 mL/min)'}
      onReset={() => setState('unstimulated')}
    >
      <SegmentedChoice
        ariaLabel="Salivary flow state"
        value={state}
        onChange={(v) => setState(v as 'unstimulated' | 'stimulated')}
        options={[
          { id: 'unstimulated', label: 'Unstimulated (Resting)' },
          { id: 'stimulated', label: 'Stimulated (Chewing/Acid)' },
        ]}
      />
      <div className="space-y-2">
        {bars.map((b) => (
          <div key={b.name} className="space-y-1">
            <div className="flex justify-between text-xs font-semibold">
              <span>{b.name}</span>
              <span className="font-mono-tabular">{b.pct}%</span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-[#E6E8EC] dark:bg-[#12234E] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#1B3A8C] dark:bg-[#DDB75C] transition-all duration-300"
                style={{ width: `${b.pct}%` }}
              />
            </div>
          </div>
        ))}
      </div>
      <MetricTile
        label="Electrolyte & pH Shift with Higher Flow Rate"
        value={
          state === 'stimulated'
            ? 'Increases: pH, Na⁺, Ca²⁺, Cl⁻, HCO₃⁻ · Decreases: K⁺, Mg²⁺, PO₄³⁻'
            : 'Lower HCO₃⁻ concentration; submandibular mucous-serous mix dominates.'
        }
        tone="good"
      />
    </Sandbox2DCard>
  );
};

const Clearance18Widget: React.FC<Props> = ({ spec, index }) => {
  const [flow, setFlow] = useState<'normal' | 'low'>('normal');
  const vel = flow === 'normal' ? '8 mm/min (floor of mouth) · 1 mm/min (facial)' : '< 0.5 mm/min stagnation';
  const palate = flow === 'normal' ? '10 µm thin film (hard palate)' : '< 5 µm dry mucosa';

  return (
    <Sandbox2DCard
      spec={spec}
      index={index}
      badgeText="0.8–1.2 mL over 200 cm²"
      onReset={() => setFlow('normal')}
    >
      <SegmentedChoice
        ariaLabel="Salivary clearance level"
        value={flow}
        onChange={(v) => setFlow(v as 'normal' | 'low')}
        options={[
          { id: 'normal', label: 'Normal Clearance' },
          { id: 'low', label: 'Xerostomic Stagnation' },
        ]}
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <MetricTile label="Film Velocity" value={vel} tone={flow === 'normal' ? 'good' : 'danger'} />
        <MetricTile label="Thickness Gradient" value={`${palate} vs 100 µm pool`} />
      </div>
      <MetricTile
        label="Anatomical Caries Pattern"
        value={
          flow === 'normal'
            ? 'Lingual mandibular surfaces clear sugars rapidly; upper labial surfaces clear slowest.'
            : 'Prolonged sugar clearance across all surfaces spikes cervical & incisal caries.'
        }
        tone={flow === 'normal' ? 'good' : 'warn'}
      />
    </Sandbox2DCard>
  );
};

const Hyposalivation18Widget: React.FC<Props> = ({ spec, index }) => {
  const [unstim, setUnstim] = useState(0.3);
  const [stim, setStim] = useState(1.5);
  const [posture, setPosture] = useState<'standing' | 'sitting' | 'lying' | 'sleep'>('sitting');

  const hypo = unstim <= 0.1 || stim <= 0.7;
  const postureEffect: Record<string, string> = {
    standing: 'Highest daytime flow rate (alert postural tone).',
    sitting: 'Standard baseline resting posture.',
    lying: 'Reduced resting output vs upright posture.',
    sleep: 'Flow drops nearly to 0 mL/min — bedtime sugar is severely cariogenic!',
  };

  return (
    <Sandbox2DCard
      spec={spec}
      index={index}
      badgeText={hypo ? 'Hyposalivation Threshold' : 'Normal Flow'}
      onReset={() => {
        setUnstim(0.3);
        setStim(1.5);
        setPosture('sitting');
      }}
    >
      <SliderControl
        id={`unstim-flow-${index}`}
        label="Unstimulated Flow (Normal ~0.3 · Cut-off ≤0.1)"
        value={unstim}
        min={0.05}
        max={0.6}
        step={0.05}
        unit="mL/min"
        onChange={setUnstim}
      />
      <SliderControl
        id={`stim-flow-${index}`}
        label="Stimulated Flow (Normal ~1.5 · Cut-off ≤0.5–0.7)"
        value={stim}
        min={0.2}
        max={2.5}
        step={0.1}
        unit="mL/min"
        onChange={setStim}
      />
      <SegmentedChoice
        ariaLabel="Body posture"
        value={posture}
        onChange={(v) => setPosture(v as typeof posture)}
        options={[
          { id: 'standing', label: 'Standing' },
          { id: 'sitting', label: 'Sitting' },
          { id: 'lying', label: 'Lying' },
          { id: 'sleep', label: 'Sleep (≈0)' },
        ]}
      />
      <MetricTile
        label={hypo ? 'Objective Hyposalivation Detected' : 'Flow Within Normal Reference Range'}
        value={postureEffect[posture]}
        tone={hypo || posture === 'sleep' ? 'danger' : 'good'}
      />
    </Sandbox2DCard>
  );
};

const StephanBuffer18Widget: React.FC<Props> = ({ spec, index }) => {
  const [bufferStrength, setBufferStrength] = useState(75);
  const [sugarLoad, setSugarLoad] = useState(50);

  const minPh = Math.max(4.1, Math.min(6.4, 5.85 - sugarLoad * 0.02 + bufferStrength * 0.009)).toFixed(2);
  const recoveryMin = Math.max(15, Math.round(55 - bufferStrength * 0.35 + sugarLoad * 0.2));
  const demin = Number(minPh) < 5.5;

  // Build SVG Stephan curve points
  const minNum = Number(minPh);
  const yBase = 28; // pH 7.0
  const phToY = (ph: number) => 130 - ((ph - 4.0) / 3.2) * 105;
  const critY = phToY(5.5);
  const troughY = phToY(minNum);
  const recX = Math.min(295, 95 + recoveryMin * 2.8);

  return (
    <Sandbox2DCard
      spec={spec}
      index={index}
      badgeText={`Min pH ${minPh}`}
      onReset={() => {
        setBufferStrength(75);
        setSugarLoad(50);
      }}
    >
      <SliderControl
        id={`buffer-str-${index}`}
        label="Salivary Bicarbonate (HCO₃⁻) Buffering Capacity"
        value={bufferStrength}
        min={10}
        max={100}
        step={5}
        unit="%"
        onChange={setBufferStrength}
      />
      <SliderControl
        id={`sugar-load-${index}`}
        label="Fermentable Carbohydrate Challenge"
        value={sugarLoad}
        min={10}
        max={100}
        step={5}
        unit="%"
        onChange={setSugarLoad}
      />
      <svg viewBox="0 0 320 145" className="w-full h-36 rounded-xl border border-[#0B1F4D]/12 dark:border-white/12 bg-[#FAF8F3] dark:bg-[#07132E]" role="img" aria-label="Stephan plaque pH curve">
        <line x1="25" y1={critY} x2="305" y2={critY} stroke="#E11D48" strokeDasharray="4 4" strokeWidth="1.5" />
        <text x="28" y={critY - 4} className="fill-rose-600 dark:fill-rose-400 text-[9px] font-bold">
          Critical pH ~5.5
        </text>
        <path
          d={`M 25 ${yBase} L 55 ${yBase} Q 75 ${troughY} 95 ${troughY} Q 150 ${troughY} ${recX} ${yBase} L 305 ${yBase}`}
          fill="none"
          stroke={demin ? '#E11D48' : '#1B3A8C'}
          strokeWidth="3"
        />
      </svg>
      <div className="grid grid-cols-2 gap-2.5">
        <MetricTile
          label="Lowest Plaque pH"
          value={`pH ${minPh} (${demin ? 'Below 5.5 Demin' : 'Safe > 5.5'})`}
          tone={demin ? 'danger' : 'good'}
        />
        <MetricTile label="Recovery Window" value={`~${recoveryMin} min`} />
      </div>
    </Sandbox2DCard>
  );
};

/* ============================================================================
 * LECTURE 19: DIETARY COUNSELING IN DENTAL PRACTICE
 * ============================================================================ */

const Bmi19Widget: React.FC<Props> = ({ spec, index }) => {
  const [weight, setWeight] = useState(28);
  const [heightCm, setHeightCm] = useState(130);
  const [percentile, setPercentile] = useState<'under' | 'healthy' | 'over' | 'obese'>('healthy');

  const hM = heightCm / 100;
  const bmi = (weight / (hM * hM)).toFixed(1);

  const bandLabels: Record<string, string> = {
    under: '< 5th Percentile → Underweight',
    healthy: '5th to < 85th Percentile → Healthy Weight',
    over: '85th to < 95th Percentile → Overweight',
    obese: '≥ 95th Percentile → Obese (high sugar/metabolic screening advised)',
  };

  return (
    <Sandbox2DCard
      spec={spec}
      index={index}
      badgeText={`BMI ${bmi} kg/m²`}
      onReset={() => {
        setWeight(28);
        setHeightCm(130);
        setPercentile('healthy');
      }}
    >
      <SliderControl
        id={`bmi-wt-${index}`}
        label="Weight"
        value={weight}
        min={12}
        max={95}
        step={1}
        unit="kg"
        onChange={setWeight}
      />
      <SliderControl
        id={`bmi-ht-${index}`}
        label="Height"
        value={heightCm}
        min={85}
        max={185}
        step={1}
        unit="cm"
        onChange={setHeightCm}
      />
      <SegmentedChoice
        ariaLabel="CDC BMI-for-Age Percentile Band"
        value={percentile}
        onChange={(v) => setPercentile(v as typeof percentile)}
        options={[
          { id: 'under', label: '<5th %ile' },
          { id: 'healthy', label: '5th–85th' },
          { id: 'over', label: '85th–95th' },
          { id: 'obese', label: '≥95th' },
        ]}
      />
      <div className="grid grid-cols-2 gap-2.5">
        <MetricTile label="BMI = weight(kg) / height(m)²" value={`${bmi} kg/m²`} tone="good" />
        <MetricTile
          label="Age/Gender Percentile Caveat"
          value={bandLabels[percentile]}
          tone={percentile === 'healthy' ? 'good' : 'warn'}
        />
      </div>
    </Sandbox2DCard>
  );
};

const Assessment19Widget: React.FC<Props> = ({ spec, index }) => {
  const [method, setMethod] = useState<'24h' | 'diary' | 'ffq' | 'semi'>('diary');
  const info: Record<string, { pros: string; cons: string }> = {
    '24h': {
      pros: 'Quick chairside interview of everything eaten in past 24 hours.',
      cons: 'Single day may be atypical; relies on memory.',
    },
    diary: {
      pros: '3–7 day prospective log captures weekend sugar & between-meal timing.',
      cons: 'Requires high patient literacy/motivation; patient may alter habits while recording.',
    },
    ffq: {
      pros: 'Checklist of food intake frequency over weeks/months.',
      cons: 'Lacks exact portion sizes unless quantitative.',
    },
    semi: {
      pros: 'Adds standardized serving portions to estimate nutrient/RDA adequacy.',
      cons: 'Longer questionnaire; recall bias over months.',
    },
  };

  return (
    <Sandbox2DCard
      spec={spec}
      index={index}
      badgeText="Dietary Tools + 5 Food Groups"
      onReset={() => setMethod('diary')}
    >
      <SegmentedChoice
        ariaLabel="Dietary assessment method"
        value={method}
        onChange={(v) => setMethod(v as typeof method)}
        options={[
          { id: '24h', label: '24-hr Recall' },
          { id: 'diary', label: 'Food Diary (3–7d)' },
          { id: 'ffq', label: 'FFQ' },
          { id: 'semi', label: 'Semi-Q FFQ' },
        ]}
      />
      <MetricTile label="Clinical Advantage" value={info[method].pros} tone="good" />
      <MetricTile label="Limitation & RDA Note" value={info[method].cons} tone="warn" />
    </Sandbox2DCard>
  );
};

const Consistency19Widget: React.FC<Props> = ({ spec, index }) => {
  const [form, setForm] = useState<'sticky' | 'liquid' | 'slow' | 'cheese'>('sticky');
  const map: Record<string, { clearance: string; threat: string; tone: 'danger' | 'warn' | 'good' }> = {
    sticky: {
      clearance: 'Retained on pits/fissures & interproximally >30–40 min',
      threat: 'Highest cariogenic risk — especially between meals or at bedtime.',
      tone: 'danger',
    },
    liquid: {
      clearance: 'Clears mouth rapidly, unless sipped slowly over hours',
      threat: 'Moderate-to-high if sipped continuously (soft drinks / sports drinks).',
      tone: 'warn',
    },
    slow: {
      clearance: 'Hard candies / mints bathed in saliva 10–20 min per piece',
      threat: 'Severe sustained acid curve mimicking continuous sucrose drip.',
      tone: 'danger',
    },
    cheese: {
      clearance: 'Stimulates alkaline salivary flow + releases Ca²⁺ / PO₄³⁻ / casein',
      threat: 'Protective finish after meals or cariogenic foods.',
      tone: 'good',
    },
  };

  return (
    <Sandbox2DCard
      spec={spec}
      index={index}
      badgeText="Physical Form"
      onReset={() => setForm('sticky')}
    >
      <SegmentedChoice
        ariaLabel="Sugar food physical form"
        value={form}
        onChange={(v) => setForm(v as typeof form)}
        options={[
          { id: 'sticky', label: 'Solid / Sticky Pastry' },
          { id: 'liquid', label: 'Liquid Sugared Drink' },
          { id: 'slow', label: 'Slowly Dissolved Candy' },
          { id: 'cheese', label: 'Cheese / Sugar-Free Gum' },
        ]}
      />
      <MetricTile label="Oral Clearance Profile" value={map[form].clearance} />
      <MetricTile label="Cariogenic Threat Assessment" value={map[form].threat} tone={map[form].tone} />
    </Sandbox2DCard>
  );
};

const Counseling19Widget: React.FC<Props> = ({ spec, index }) => {
  const [style, setStyle] = useState<'directive' | 'non-directive'>('non-directive');
  const [motivator, setMotivator] = useState('self');
  const motivatorText: Record<string, string> = {
    self: 'Self-Preservation: Avoiding toothache, extractions, and premature aging.',
    recognition: 'Recognition: Bright smile, fresh breath, and social confidence.',
    religion: 'Religious / Moral Duty: Stewardship and cleanliness of the body.',
    money: 'Economic Motivation: Saving high restorative/prosthetic treatment costs.',
  };

  return (
    <Sandbox2DCard
      spec={spec}
      index={index}
      badgeText="Small-Step Change"
      onReset={() => {
        setStyle('non-directive');
        setMotivator('self');
      }}
    >
      <SegmentedChoice
        ariaLabel="Counseling style"
        value={style}
        onChange={(v) => setStyle(v as 'directive' | 'non-directive')}
        options={[
          { id: 'non-directive', label: 'Non-Directive (Collaborative)' },
          { id: 'directive', label: 'Directive (Prescriptive)' },
        ]}
      />
      <SegmentedChoice
        ariaLabel="Primary motivator"
        value={motivator}
        onChange={setMotivator}
        options={[
          { id: 'self', label: 'Self-Preservation' },
          { id: 'recognition', label: 'Recognition' },
          { id: 'religion', label: 'Religion' },
          { id: 'money', label: 'Money / Cost' },
        ]}
      />
      <MetricTile
        label={style === 'non-directive' ? 'Active Patient Ownership' : 'Clinician-Led Directive'}
        value={`${
          style === 'non-directive'
            ? 'Helps patient choose realistic small dietary swaps respecting food neophobia.'
            : 'Clear prescriptive rules, but lower long-term compliance if imposed.'
        } ${motivatorText[motivator]}`}
        tone={style === 'non-directive' ? 'good' : 'warn'}
      />
    </Sandbox2DCard>
  );
};

/* ============================================================================
 * LECTURE 20: CARIOGENIC POTENTIAL OF BACTERIA
 * ============================================================================ */

const EpsIps20Widget: React.FC<Props> = ({ spec, index }) => {
  const [sucrose, setSucrose] = useState<'feast' | 'famine'>('feast');
  return (
    <Sandbox2DCard
      spec={spec}
      index={index}
      badgeText={sucrose === 'feast' ? 'Excess Sucrose → EPS + IPS' : 'Famine → IPS Breakdown'}
      onReset={() => setSucrose('feast')}
    >
      <SegmentedChoice
        ariaLabel="Substrate state"
        value={sucrose}
        onChange={(v) => setSucrose(v as 'feast' | 'famine')}
        options={[
          { id: 'feast', label: 'Sucrose Pulse (Feast)' },
          { id: 'famine', label: 'Between Meals (Famine)' },
        ]}
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <MetricTile
          label="Extracellular Polysaccharides (EPS)"
          value={
            sucrose === 'feast'
              ? 'GTF/FTF synthesize insoluble mutan/glucans & fructans for sticky biofilm adhesion.'
              : 'Fructans serve as extracellular reserve; insoluble glucans preserve matrix scaffold.'
          }
          tone="warn"
        />
        <MetricTile
          label="Intracellular Polysaccharides (IPS)"
          value={
            sucrose === 'feast'
              ? 'Excess carbohydrate stored inside bacterial cytoplasm; PEP-PTS regulates uptake.'
              : 'Bacteria metabolize stored IPS into lactic acid even without dietary sugar!'
          }
          tone="danger"
        />
      </div>
    </Sandbox2DCard>
  );
};

const GENERA_20: Record<string, { gram: string; ph: string; niche: string }> = {
  ms: {
    gram: 'Gram+ facultative cocci (S. mutans / S. sobrinus)',
    ph: 'Acidogenic & aciduric down to pH ~4.2–4.5',
    niche: 'Enamel lesion initiation (smooth & pit/fissure)',
  },
  lb: {
    gram: 'Gram+ rod (Lactobacillus spp.)',
    ph: 'Highly aciduric (thrives at pH < 4.5); weak adherence',
    niche: 'Progression of deep dentin caries & retentive niches',
  },
  actino: {
    gram: 'Gram+ filamentous rod (Actinomyces naeslundii / viscosus)',
    ph: 'Moderate acid; binds cementum via fimbriae',
    niche: 'Root surface caries & early plaque foundation',
  },
  veill: {
    gram: 'Gram- anaerobic coccus (Veillonella spp.)',
    ph: 'Consumes lactic acid → weaker propionic/acetic acids',
    niche: 'Ecological buffer moderating plaque acidity',
  },
};

const Genera20Widget: React.FC<Props> = ({ spec, index }) => {
  const [genus, setGenus] = useState('ms');
  const g = GENERA_20[genus];
  return (
    <Sandbox2DCard
      spec={spec}
      index={index}
      badgeText="Cariogenic Profiling"
      onReset={() => setGenus('ms')}
    >
      <SegmentedChoice
        ariaLabel="Bacterial genus"
        value={genus}
        onChange={setGenus}
        options={[
          { id: 'ms', label: 'Mutans Strep' },
          { id: 'lb', label: 'Lactobacilli' },
          { id: 'actino', label: 'Actinomyces' },
          { id: 'veill', label: 'Veillonella' },
        ]}
      />
      <MetricTile label="Morphology & Gram Stain" value={g.gram} />
      <MetricTile label="Acidogenicity / pH Tolerance" value={g.ph} tone={genus === 'veill' ? 'good' : 'warn'} />
      <MetricTile label="Primary Caries Niche" value={g.niche} />
    </Sandbox2DCard>
  );
};

const Hypotheses20Widget: React.FC<Props> = ({ spec, index }) => {
  const [hyp, setHyp] = useState<'specific' | 'nonspecific' | 'ecological'>('ecological');
  const [alkali, setAlkali] = useState(true);

  const info: Record<string, string> = {
    specific: 'Specific Plaque Hypothesis: only specific pathogens (S. mutans, Lactobacilli) cause caries.',
    nonspecific: 'Non-Specific Hypothesis: total quantity of plaque acid determines disease regardless of species.',
    ecological: 'Ecological Plaque Hypothesis: environmental drop in pH shifts commensal balance toward aciduric pathogens.',
  };

  return (
    <Sandbox2DCard
      spec={spec}
      index={index}
      badgeText="Microbial Paradox"
      onReset={() => {
        setHyp('ecological');
        setAlkali(true);
      }}
    >
      <SegmentedChoice
        ariaLabel="Plaque hypothesis"
        value={hyp}
        onChange={(v) => setHyp(v as typeof hyp)}
        options={[
          { id: 'specific', label: 'Specific' },
          { id: 'nonspecific', label: 'Non-Specific' },
          { id: 'ecological', label: 'Ecological' },
        ]}
      />
      <label className="flex min-h-[42px] cursor-pointer items-center gap-2 rounded-xl border border-[#0B1F4D]/12 dark:border-white/12 bg-[#FAF8F3] dark:bg-[#07132E] px-3 py-2 text-xs font-semibold">
        <input
          type="checkbox"
          checked={alkali}
          onChange={(e) => setAlkali(e.target.checked)}
          className="h-4 w-4 accent-[#1B3A8C]"
        />
        <span>Active Veillonella lactate consumption + Urea/Arginine alkali production</span>
      </label>
      <MetricTile label="Hypothesis Definition" value={info[hyp]} />
      <MetricTile
        label="High-MS Sound Enamel Paradox"
        value={
          alkali
            ? 'Explained: Even with high S. mutans counts, alkali generation & lactate clearance keep enamel sound!'
            : 'Without neutralizing commensals/alkali, aciduric shift drives cavitation.'
        }
        tone={alkali ? 'good' : 'danger'}
      />
    </Sandbox2DCard>
  );
};

const PILLARS_20 = [
  'Antimicrobials (targeted CHX)',
  'Mechanical plaque disruption',
  'Xylitol / non-fermentable sweeteners',
  'Probiotics & microbial replacement',
  'Salivary defense & fluoride synergy',
];

const Control20Widget: React.FC<Props> = ({ spec, index }) => {
  const [active, setActive] = useState<string[]>([PILLARS_20[1], PILLARS_20[2], PILLARS_20[4]]);
  const toggle = (p: string) =>
    setActive((prev) => (prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p]));

  return (
    <Sandbox2DCard
      spec={spec}
      index={index}
      badgeText={`${active.length}/5 Pillars`}
      onReset={() => setActive([PILLARS_20[1], PILLARS_20[2], PILLARS_20[4]])}
    >
      <div className="space-y-1.5">
        {PILLARS_20.map((p) => {
          const on = active.includes(p);
          return (
            <button
              key={p}
              type="button"
              onClick={() => toggle(p)}
              aria-pressed={on}
              className={`w-full min-h-[38px] rounded-xl border px-3 py-1.5 text-left text-xs font-semibold transition-colors ${
                on
                  ? 'bg-[#1B3A8C] text-[#FAF8F3] border-[#1B3A8C] dark:bg-[#DDB75C] dark:text-[#07132E] dark:border-[#DDB75C]'
                  : 'bg-[#FAF8F3] text-[#0B1F4D]/80 border-[#0B1F4D]/12 dark:bg-[#07132E] dark:text-[#FAF8F3]/80 dark:border-white/12'
              }`}
            >
              {p}
            </button>
          );
        })}
      </div>
      <MetricTile
        label="Ecological Balance Status"
        value={
          active.length >= 3
            ? 'Homeostasis favored without wiping out protective resident oral flora.'
            : 'Add complementary pillars to prevent aciduric rebound.'
        }
        tone={active.length >= 3 ? 'good' : 'warn'}
      />
    </Sandbox2DCard>
  );
};

/* ============================================================================
 * LECTURE 21: MICROBIOLOGY OF CARIES & BIOFILM ECOLOGY
 * ============================================================================ */

const TIMELINE_21 = [
  { stage: 'Newborn (Hours)', flora: 'Initially sterile at birth; rapid colonization by maternal/caregiver S. salivarius on mucosa/tongue.' },
  { stage: 'Pre-Dentate (Months)', flora: 'Only mucosal & tongue dorsum surfaces exist; obligate enamel colonizers absent.' },
  { stage: 'Window of Infectivity (~19–31 mo)', flora: 'Erupting primary teeth introduce hard non-shedding surfaces for S. mutans & S. sanguis.' },
  { stage: 'Permanent Dentition / Climax', flora: 'Complex climax community with gingival crevice anaerobes & stable microbial homeostasis.' },
  { stage: 'Aging / Dentures / Hyposalivation', flora: 'Shift toward yeasts (Candida), staphylococci, and lactobacilli under appliances.' },
];

const Acquisition21Widget: React.FC<Props> = ({ spec, index }) => {
  const [idx, setIdx] = useState(2);
  const t = TIMELINE_21[idx];
  return (
    <Sandbox2DCard
      spec={spec}
      index={index}
      badgeText={`Phase ${idx + 1}/5`}
      onReset={() => setIdx(2)}
    >
      <SliderControl
        id={`acq-stage-${index}`}
        label="Lifespan Oral Colonization Timeline"
        value={idx + 1}
        min={1}
        max={5}
        step={1}
        unit="/ 5"
        onChange={(v) => setIdx(v - 1)}
      />
      <MetricTile label={t.stage} value={t.flora} tone="good" />
    </Sandbox2DCard>
  );
};

const BIOFILM_STAGES_21 = [
  { t: '0–2 Hours (Acquired Pellicle)', desc: 'Salivary glycoproteins adsorb to enamel; no bacteria attached yet.' },
  { t: 'Hours 2–8 (Reversible Conditioning)', desc: 'Long-range van der Waals attraction vs electrostatic repulsion.' },
  { t: 'Hours 8–24 (Irreversible Adhesin Lock)', desc: 'Pioneer streptococci (S. sanguis, S. oralis) lock via stereochemical adhesins.' },
  { t: 'Days 2–7 (Coaggregation & Matrix)', desc: 'Fusobacterium bridges early colonizers with secondary species; EPS matrix thickens.' },
  { t: '> 9 Days (Mature Climax Biofilm)', desc: 'Oxygen depleted internally; Gram- anaerobes & spirochetes flourish.' },
];

const BiofilmStages21Widget: React.FC<Props> = ({ spec, index }) => {
  const [step, setStep] = useState(2);
  const s = BIOFILM_STAGES_21[step];
  return (
    <Sandbox2DCard
      spec={spec}
      index={index}
      badgeText={s.t.split('(')[0].trim()}
      onReset={() => setStep(2)}
    >
      <SliderControl
        id={`biofilm-stage-${index}`}
        label="Biofilm Maturation Stage"
        value={step + 1}
        min={1}
        max={5}
        step={1}
        unit="/ 5"
        onChange={(v) => setStep(v - 1)}
      />
      <MetricTile label={s.t} value={s.desc} tone="good" />
    </Sandbox2DCard>
  );
};

const NICHES_21: Record<string, string> = {
  smooth: 'Smooth enamel: thin plaque; S. mutans & S. mitis require extracellular glucan adhesion.',
  fissure: 'Occlusal fissures: deep mechanical impaction; S. mutans, S. sanguis, Lactobacilli.',
  approximal: 'Approximal below contact: sheltered, low oxygen; Actinomyces, Veillonella, MS.',
  cervical: 'Gingival sulcus & exposed root: GCF-nourished anaerobes + Actinomyces root invasion.',
  tongue: 'Tongue papilla crypts: reservoir seeding saliva with streptococci, Veillonella, & anaerobes.',
};

const Niches21Widget: React.FC<Props> = ({ spec, index }) => {
  const [niche, setNiche] = useState('fissure');
  return (
    <Sandbox2DCard
      spec={spec}
      index={index}
      badgeText="5 Oral Niches"
      onReset={() => setNiche('fissure')}
    >
      <SegmentedChoice
        ariaLabel="Oral ecological niche"
        value={niche}
        onChange={setNiche}
        options={[
          { id: 'smooth', label: 'Smooth' },
          { id: 'fissure', label: 'Fissure' },
          { id: 'approximal', label: 'Approximal' },
          { id: 'cervical', label: 'Cervical' },
          { id: 'tongue', label: 'Tongue Crypts' },
        ]}
      />
      <MetricTile label="Dominant Flora & Environmental Constraint" value={NICHES_21[niche]} tone="good" />
    </Sandbox2DCard>
  );
};

const Calculus21Widget: React.FC<Props> = ({ spec, index }) => {
  const [type, setType] = useState<'supra' | 'sub'>('supra');
  return (
    <Sandbox2DCard
      spec={spec}
      index={index}
      badgeText={type === 'supra' ? 'Saliva Mineral Source' : 'Serum / GCF Mineral Source'}
      onReset={() => setType('supra')}
    >
      <SegmentedChoice
        ariaLabel="Calculus location"
        value={type}
        onChange={(v) => setType(v as 'supra' | 'sub')}
        options={[
          { id: 'supra', label: 'Supragingival Calculus' },
          { id: 'sub', label: 'Subgingival Calculus' },
        ]}
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <MetricTile
          label="Mineral Source & Site"
          value={
            type === 'supra'
              ? 'Calcium/phosphate from SALIVA; opposite Stensen (maxillary 1st molar) & Wharton (lower incisors) ducts.'
              : 'Minerals from SERUM / Gingival Crevicular Fluid; dark brown-black subgingival deposits.'
          }
        />
        <MetricTile
          label="Initiation & Diffusion"
          value="Alkaline plaque pH + bacterial phospholipids nucleate brushite/octacalcium/hydroxyapatite crystals."
          tone="good"
        />
      </div>
    </Sandbox2DCard>
  );
};

export const SandboxesLec18to21: React.FC<Props> = ({ spec, index }) => {
  switch (spec.widgetKey) {
    case '18-glands':
      return <Glands18Widget spec={spec} index={index} />;
    case '18-clearance':
      return <Clearance18Widget spec={spec} index={index} />;
    case '18-hyposalivation':
      return <Hyposalivation18Widget spec={spec} index={index} />;
    case '18-stephan-buffer':
      return <StephanBuffer18Widget spec={spec} index={index} />;
    case '19-bmi':
      return <Bmi19Widget spec={spec} index={index} />;
    case '19-assessment':
      return <Assessment19Widget spec={spec} index={index} />;
    case '19-consistency':
      return <Consistency19Widget spec={spec} index={index} />;
    case '19-counseling':
      return <Counseling19Widget spec={spec} index={index} />;
    case '20-eps-ips':
      return <EpsIps20Widget spec={spec} index={index} />;
    case '20-genera':
      return <Genera20Widget spec={spec} index={index} />;
    case '20-hypotheses':
      return <Hypotheses20Widget spec={spec} index={index} />;
    case '20-control':
      return <Control20Widget spec={spec} index={index} />;
    case '21-acquisition':
      return <Acquisition21Widget spec={spec} index={index} />;
    case '21-biofilm-stages':
      return <BiofilmStages21Widget spec={spec} index={index} />;
    case '21-niches':
      return <Niches21Widget spec={spec} index={index} />;
    case '21-calculus':
      return <Calculus21Widget spec={spec} index={index} />;
    default:
      return null;
  }
};
