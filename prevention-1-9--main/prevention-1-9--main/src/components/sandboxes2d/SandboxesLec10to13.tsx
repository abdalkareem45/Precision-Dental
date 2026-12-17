import React, { useState } from 'react';
import { Check, ArrowRight } from 'lucide-react';
import { Sandbox2DSpec } from '../../types/lecture';
import { MetricTile, Sandbox2DCard, SegmentedChoice, SliderControl } from './Sandbox2DPrimitives';

interface Props {
  spec: Sandbox2DSpec;
  index: number;
}

/* ============================================================================
 * LECTURE 10: HEALTH EDUCATION & MOTIVATION
 * ============================================================================ */

const PRINCIPLES_10 = [
  { id: 'interest', name: 'Interest', detail: 'Relate topic to felt needs of the listener.' },
  { id: 'participation', name: 'Participation', detail: 'Active group discussion & workshops create ownership.' },
  { id: 'comprehension', name: 'Comprehension', detail: 'Match literacy level; avoid unfamiliar medical jargon.' },
  { id: 'known', name: 'Known → Unknown', detail: 'Start from what people already know before new science.' },
  { id: 'reinforce', name: 'Reinforcement', detail: 'Repeat in booster sessions so recall does not fade.' },
  { id: 'doing', name: 'Learning by Doing', detail: '"If I hear I forget; if I see I remember; if I do I know."' },
  { id: 'motivation', name: 'Motivation', detail: 'Primary (inborn) vs Secondary (praise/reward).' },
  { id: 'human', name: 'Human Relations', detail: 'Warm rapport & trust with educator.' },
  { id: 'soil', name: 'Soil, Seed & Sower', detail: 'Community beliefs + true facts + attractive media.' },
  { id: 'leaders', name: 'Social Leaders', detail: 'Engage community influencers to sustain norms.' },
];

const Principles10Widget: React.FC<Props> = ({ spec, index }) => {
  const [selected, setSelected] = useState<string[]>([
    'interest',
    'comprehension',
    'doing',
    'reinforce',
  ]);
  const [activeId, setActiveId] = useState<string>('doing');

  const toggle = (id: string) => {
    setActiveId(id);
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const retention = Math.min(100, Math.round(15 + selected.length * 8.5));
  const activeItem = PRINCIPLES_10.find((p) => p.id === activeId) ?? PRINCIPLES_10[0];

  return (
    <Sandbox2DCard
      spec={spec}
      index={index}
      badgeText={`${selected.length}/10 Active`}
      onReset={() => {
        setSelected(['interest', 'comprehension', 'doing', 'reinforce']);
        setActiveId('doing');
      }}
    >
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
        {PRINCIPLES_10.map((p, i) => {
          const on = selected.includes(p.id);
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => toggle(p.id)}
              aria-pressed={on}
              className={`min-h-[44px] rounded-xl px-2 py-2 text-left text-xs transition-colors border ${
                on
                  ? 'bg-[#1B3A8C] text-[#FAF8F3] border-[#1B3A8C] dark:bg-[#DDB75C] dark:text-[#07132E] dark:border-[#DDB75C]'
                  : 'bg-[#FAF8F3] text-[#0B1F4D]/80 border-[#0B1F4D]/15 dark:bg-[#07132E] dark:text-[#FAF8F3]/80 dark:border-white/15'
              }`}
            >
              <div className="font-mono-tabular text-[10px] opacity-75">0{i + 1}</div>
              <div className="font-semibold leading-tight mt-0.5">{p.name}</div>
            </button>
          );
        })}
      </div>

      <div className="rounded-xl border border-[#0B1F4D]/12 dark:border-white/12 bg-[#FAF8F3] dark:bg-[#07132E] p-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold text-[#1B3A8C] dark:text-[#DDB75C]">
            {activeItem.name}
          </span>
          <span className="font-mono-tabular text-xs font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
            Retention Index: {retention}%
          </span>
        </div>
        <p className="mt-1 text-xs text-[#0B1F4D]/80 dark:text-[#FAF8F3]/80">{activeItem.detail}</p>
        <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-[#E6E8EC] dark:bg-[#12234E]">
          <div
            className="h-full rounded-full bg-[#1B3A8C] dark:bg-[#DDB75C] transition-all duration-300"
            style={{ width: `${retention}%` }}
          />
        </div>
      </div>
    </Sandbox2DCard>
  );
};

const CommFlowWidget: React.FC<Props> = ({ spec, index }) => {
  const [audience, setAudience] = useState('school');
  const [channel, setChannel] = useState('demo');
  const [clarity, setClarity] = useState(80);

  const audienceLabel: Record<string, string> = {
    school: 'School Children',
    workers: 'Factory Workers',
    mothers: 'Expectant Mothers',
  };
  const channelBonus: Record<string, number> = {
    lecture: -10,
    poster: 5,
    demo: 20,
  };
  const reachScore = Math.max(10, Math.min(100, clarity + (channelBonus[channel] ?? 0)));

  return (
    <Sandbox2DCard
      spec={spec}
      index={index}
      badgeText="4 Elements"
      onReset={() => {
        setAudience('school');
        setChannel('demo');
        setClarity(80);
      }}
    >
      <div className="space-y-3">
        <div>
          <div className="mb-1.5 text-xs font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">
            Target Audience
          </div>
          <SegmentedChoice
            ariaLabel="Target audience"
            value={audience}
            onChange={setAudience}
            options={[
              { id: 'school', label: 'School Children' },
              { id: 'workers', label: 'Workers' },
              { id: 'mothers', label: 'Expectant Mothers' },
            ]}
          />
        </div>
        <div>
          <div className="mb-1.5 text-xs font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">
            Transmitting Channel (Sower)
          </div>
          <SegmentedChoice
            ariaLabel="Channel"
            value={channel}
            onChange={setChannel}
            options={[
              { id: 'lecture', label: 'Plain Lecture' },
              { id: 'poster', label: 'Visual Poster' },
              { id: 'demo', label: 'Hands-On Workshop' },
            ]}
          />
        </div>
        <SliderControl
          id={`clarity-${index}`}
          label="Communicator Simplicity (No Jargon)"
          value={clarity}
          min={20}
          max={100}
          step={5}
          unit="%"
          onChange={setClarity}
        />
      </div>

      <svg viewBox="0 0 640 110" className="w-full h-auto" role="img" aria-label="4-element communication diagram">
        {[
          { x: 10, title: '1. Communicator', sub: `Clarity ${clarity}%` },
          { x: 170, title: '2. Message', sub: clarity >= 65 ? 'Simple Facts' : 'Heavy Jargon' },
          { x: 330, title: '3. Channel', sub: channel === 'demo' ? 'Workshop' : channel === 'poster' ? 'Visual Aid' : 'Audio Only' },
          { x: 490, title: '4. Audience', sub: audienceLabel[audience] },
        ].map((node, idx) => (
          <g key={node.title}>
            <rect
              x={node.x}
              y={18}
              width={140}
              height={72}
              rx={12}
              className="fill-[#FAF8F3] dark:fill-[#07132E] stroke-[#1B3A8C] dark:stroke-[#DDB75C]"
              strokeWidth={1.8}
            />
            <text
              x={node.x + 70}
              y={46}
              textAnchor="middle"
              className="fill-[#0B1F4D] dark:fill-[#FAF8F3] text-[11px] font-bold"
            >
              {node.title}
            </text>
            <text
              x={node.x + 70}
              y={68}
              textAnchor="middle"
              className="fill-[#1B3A8C] dark:fill-[#DDB75C] text-[10px] font-semibold"
            >
              {node.sub}
            </text>
            {idx < 3 && (
              <line
                x1={node.x + 140}
                y1={54}
                x2={node.x + 160}
                y2={54}
                className="stroke-[#C9A24B]"
                strokeWidth={2.5}
              />
            )}
          </g>
        ))}
      </svg>

      <div className="grid grid-cols-2 gap-2.5">
        <MetricTile
          label="Communication Uptake"
          value={`${reachScore}%`}
          tone={reachScore >= 75 ? 'good' : reachScore >= 50 ? 'warn' : 'danger'}
        />
        <MetricTile
          label="Primary Barrier"
          value={clarity < 60 ? 'Technical Jargon' : channel === 'lecture' ? 'Passive Delivery' : 'Aligned'}
          tone={clarity < 60 ? 'danger' : 'good'}
        />
      </div>
    </Sandbox2DCard>
  );
};

const PLANNING_STEPS = [
  '1. Collection of information on problems & needs',
  '2. Identification of the problem',
  '3. Deciding on priorities',
  '4. Setting goals & measurable objectives',
  '5. Assessment of resources',
  '6. Consideration of possible solutions',
  '7. Preparation of plan of action & evaluation',
];

const Planning10Widget: React.FC<Props> = ({ spec, index }) => {
  const [stepIdx, setStepIdx] = useState(0);

  return (
    <Sandbox2DCard
      spec={spec}
      index={index}
      badgeText={`Step ${stepIdx + 1}/7`}
      onReset={() => setStepIdx(0)}
    >
      <div className="space-y-1.5">
        {PLANNING_STEPS.map((label, i) => {
          const active = i === stepIdx;
          const done = i < stepIdx;
          return (
            <button
              key={label}
              type="button"
              onClick={() => setStepIdx(i)}
              aria-pressed={active}
              className={`flex w-full min-h-[40px] items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-xs font-semibold transition-colors ${
                active
                  ? 'bg-[#1B3A8C] text-[#FAF8F3] border-[#1B3A8C] dark:bg-[#DDB75C] dark:text-[#07132E] dark:border-[#DDB75C]'
                  : done
                  ? 'bg-emerald-50 text-emerald-900 border-emerald-300/60 dark:bg-emerald-950/35 dark:text-emerald-200 dark:border-emerald-500/30'
                  : 'bg-[#FAF8F3] text-[#0B1F4D]/80 border-[#0B1F4D]/12 dark:bg-[#07132E] dark:text-[#FAF8F3]/80 dark:border-white/12'
              }`}
            >
              <span>{label}</span>
              {done ? <Check className="h-4 w-4 shrink-0" /> : active ? <ArrowRight className="h-4 w-4 shrink-0" /> : null}
            </button>
          );
        })}
      </div>
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setStepIdx((s) => Math.max(0, s - 1))}
          disabled={stepIdx === 0}
          className="min-h-[42px] rounded-xl border border-[#0B1F4D]/15 dark:border-white/15 px-4 text-xs font-semibold disabled:opacity-40"
        >
          Previous Step
        </button>
        <button
          type="button"
          onClick={() => setStepIdx((s) => Math.min(PLANNING_STEPS.length - 1, s + 1))}
          disabled={stepIdx === PLANNING_STEPS.length - 1}
          className="min-h-[42px] rounded-xl bg-[#1B3A8C] dark:bg-[#DDB75C] text-[#FAF8F3] dark:text-[#07132E] px-4 text-xs font-semibold disabled:opacity-40"
        >
          Advance Cycle
        </button>
      </div>
    </Sandbox2DCard>
  );
};

const BEHAVIOR_STAGES = [
  { id: 1, name: 'Unawareness', note: 'No knowledge of preventive measure or risk.' },
  { id: 2, name: 'Awareness', note: 'Receives accurate facts, but remains personally uninvolved.' },
  { id: 3, name: 'Self-Interest', note: 'Recognizes relevance to own health, family, or comfort.' },
  { id: 4, name: 'Attitude', note: 'Develops favorable feeling toward the dental habit.' },
  { id: 5, name: 'Belief', note: 'Convinced that the preventive behavior truly works.' },
  { id: 6, name: 'Commitment', note: 'Decides explicitly to adopt the habit despite barriers.' },
  { id: 7, name: 'Action', note: 'Sustained permanent oral health behavior.' },
];

const Behavior10Widget: React.FC<Props> = ({ spec, index }) => {
  const [stage, setStage] = useState(4);
  const [hasCommitment, setHasCommitment] = useState(true);
  const effectiveStage = !hasCommitment && stage > 5 ? 5 : stage;
  const current = BEHAVIOR_STAGES[effectiveStage - 1];

  return (
    <Sandbox2DCard
      spec={spec}
      index={index}
      badgeText={`Stage ${effectiveStage}/7`}
      onReset={() => {
        setStage(4);
        setHasCommitment(true);
      }}
    >
      <SliderControl
        id={`behavior-stage-${index}`}
        label="Target Behavior Progression"
        value={stage}
        min={1}
        max={7}
        step={1}
        unit="/ 7"
        onChange={setStage}
      />

      <label className="flex min-h-[42px] cursor-pointer items-center gap-2.5 rounded-xl border border-[#0B1F4D]/12 dark:border-white/12 bg-[#FAF8F3] dark:bg-[#07132E] px-3 py-2 text-xs font-semibold">
        <input
          type="checkbox"
          checked={hasCommitment}
          onChange={(e) => setHasCommitment(e.target.checked)}
          className="h-4 w-4 accent-[#1B3A8C]"
        />
        <span>Patient Forms Explicit Commitment Gate (Required for Stage 6 → 7)</span>
      </label>

      <div className="grid grid-cols-7 gap-1">
        {BEHAVIOR_STAGES.map((st) => {
          const reached = st.id <= effectiveStage;
          const stalled = !hasCommitment && st.id >= 6 && stage >= 6;
          return (
            <div
              key={st.id}
              className={`rounded-lg p-1.5 text-center border text-[10px] font-semibold ${
                stalled
                  ? 'bg-rose-50 border-rose-300 text-rose-800 dark:bg-rose-950/40 dark:border-rose-500/40 dark:text-rose-200'
                  : reached
                  ? 'bg-[#1B3A8C] border-[#1B3A8C] text-[#FAF8F3] dark:bg-[#DDB75C] dark:border-[#DDB75C] dark:text-[#07132E]'
                  : 'bg-[#FAF8F3] border-[#0B1F4D]/12 text-[#0B1F4D]/60 dark:bg-[#07132E] dark:border-white/12 dark:text-[#FAF8F3]/60'
              }`}
            >
              <div className="font-mono-tabular">{st.id}</div>
              <div className="truncate mt-0.5">{st.name}</div>
            </div>
          );
        })}
      </div>

      <MetricTile
        label={
          !hasCommitment && stage > 5
            ? 'Stalled at Belief (Stage 5)'
            : `Stage ${current.id}: ${current.name}`
        }
        value={
          !hasCommitment && stage > 5
            ? 'Belief without Commitment does not yield permanent Action.'
            : current.note
        }
        tone={!hasCommitment && stage > 5 ? 'danger' : effectiveStage === 7 ? 'good' : 'neutral'}
      />
    </Sandbox2DCard>
  );
};

/* ============================================================================
 * LECTURE 11: HIGH-RISK GROUPS FOR DENTAL CARIES
 * ============================================================================ */

const RISK_ITEMS_11: { id: string; text: string; kind: 'factor' | 'indicator' }[] = [
  { id: 'r1', text: 'Frank cavitations or dentin radiolucency', kind: 'indicator' },
  { id: 'r2', text: 'Medium/high MS & Lactobacilli counts', kind: 'factor' },
  { id: 'r3', text: 'Restorations placed in the last 3 years', kind: 'indicator' },
  { id: 'r4', text: 'Frequent (>3×/day) between-meal snacking', kind: 'factor' },
  { id: 'r5', text: 'Visual white spots on smooth surfaces', kind: 'indicator' },
  { id: 'r6', text: 'Fixed orthodontic brackets or RPD appliances', kind: 'factor' },
];

const RiskIndicator11Widget: React.FC<Props> = ({ spec, index }) => {
  const [guesses, setGuesses] = useState<Record<string, 'factor' | 'indicator'>>({});
  const checkedCount = Object.keys(guesses).length;
  const correctCount = RISK_ITEMS_11.filter((item) => guesses[item.id] === item.kind).length;

  return (
    <Sandbox2DCard
      spec={spec}
      index={index}
      badgeText={`${correctCount}/${RISK_ITEMS_11.length} Sorted`}
      onReset={() => setGuesses({})}
    >
      <div className="space-y-2">
        {RISK_ITEMS_11.map((item) => {
          const picked = guesses[item.id];
          const isCorrect = picked === item.kind;
          return (
            <div
              key={item.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border border-[#0B1F4D]/12 dark:border-white/12 bg-[#FAF8F3] dark:bg-[#07132E] px-3 py-2"
            >
              <span className="text-xs font-medium text-[#0B1F4D] dark:text-[#FAF8F3]">
                {item.text}
              </span>
              <div className="flex items-center gap-1.5 shrink-0">
                {(['factor', 'indicator'] as const).map((choice) => (
                  <button
                    key={choice}
                    type="button"
                    onClick={() => setGuesses((g) => ({ ...g, [item.id]: choice }))}
                    aria-pressed={picked === choice}
                    className={`min-h-[34px] rounded-lg px-2.5 text-[11px] font-semibold border transition-colors ${
                      picked === choice
                        ? isCorrect
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-rose-600 text-white border-rose-600'
                        : 'bg-white dark:bg-[#0D1E47] text-[#0B1F4D] dark:text-[#FAF8F3] border-[#0B1F4D]/15 dark:border-white/15'
                    }`}
                  >
                    {choice === 'factor' ? 'Risk Factor' : 'Disease Indicator'}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
      <MetricTile
        label="Clinical Principle"
        value={
          checkedCount === 0
            ? 'Sort each finding: causal chain vs historical/clinical marker.'
            : `${correctCount}/${RISK_ITEMS_11.length} accurate — Indicators tell past/current caries; Risk Factors drive future lesions.`
        }
        tone={correctCount === RISK_ITEMS_11.length ? 'good' : 'neutral'}
      />
    </Sandbox2DCard>
  );
};

const CraMatrix11Widget: React.FC<Props> = ({ spec, index }) => {
  const [group, setGroup] = useState<'child' | 'adult'>('child');
  const [newLesions, setNewLesions] = useState(1);
  const [lowSaliva, setLowSaliva] = useState(false);
  const [freqSugar, setFreqSugar] = useState(false);
  const [deepFissures, setDeepFissures] = useState(false);

  const extraCount = [lowSaliva, freqSugar, deepFissures].filter(Boolean).length;
  let risk: 'Low' | 'Moderate' | 'High' = 'Low';
  if (group === 'child') {
    if (newLesions >= 2 || extraCount >= 2) risk = 'High';
    else if (newLesions === 1 || extraCount === 1) risk = 'Moderate';
  } else {
    if (newLesions >= 3 || extraCount >= 2) risk = 'High';
    else if (newLesions >= 1 || extraCount === 1) risk = 'Moderate';
  }

  return (
    <Sandbox2DCard
      spec={spec}
      index={index}
      badgeText={`${risk} Risk`}
      onReset={() => {
        setGroup('child');
        setNewLesions(1);
        setLowSaliva(false);
        setFreqSugar(false);
        setDeepFissures(false);
      }}
    >
      <SegmentedChoice
        ariaLabel="Patient age group"
        value={group}
        onChange={(v) => setGroup(v as 'child' | 'adult')}
        options={[
          { id: 'child', label: 'Child CRA (Past 1 Year)' },
          { id: 'adult', label: 'Adult CRA (Past 3 Years)' },
        ]}
      />
      <SliderControl
        id={`cra-lesions-${index}`}
        label={group === 'child' ? 'New / Incipient Lesions (Past 1 yr)' : 'New / Incipient Lesions (Past 3 yrs)'}
        value={newLesions}
        min={0}
        max={4}
        step={1}
        unit="lesions"
        onChange={setNewLesions}
      />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        {[
          { label: 'Decreased Salivary Flow', state: lowSaliva, set: setLowSaliva },
          { label: 'Frequent Sugar Exposure', state: freqSugar, set: setFreqSugar },
          { label: 'Deep Pits & Fissures', state: deepFissures, set: setDeepFissures },
        ].map((item) => (
          <label
            key={item.label}
            className="flex min-h-[42px] cursor-pointer items-center gap-2 rounded-xl border border-[#0B1F4D]/12 dark:border-white/12 bg-[#FAF8F3] dark:bg-[#07132E] px-2.5 py-2 text-xs font-medium"
          >
            <input
              type="checkbox"
              checked={item.state}
              onChange={(e) => item.set(e.target.checked)}
              className="h-4 w-4 accent-[#1B3A8C]"
            />
            <span>{item.label}</span>
          </label>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-2.5">
        <MetricTile
          label="Assigned CRA Category"
          value={`${risk} Caries Risk`}
          tone={risk === 'Low' ? 'good' : risk === 'Moderate' ? 'warn' : 'danger'}
        />
        <MetricTile
          label="Recall & Ortho Guidance"
          value={
            risk === 'Low'
              ? 'Safe for longer recall intervals'
              : risk === 'Moderate'
              ? 'Modify risk factors + seal fissures'
              : 'Intensive prevention; delay fixed ortho'
          }
          tone={risk === 'High' ? 'danger' : 'neutral'}
        />
      </div>
    </Sandbox2DCard>
  );
};

const EccMap11Widget: React.FC<Props> = ({ spec, index }) => {
  const [ageMonths, setAgeMonths] = useState(20);
  const [motherHighMS, setMotherHighMS] = useState(true);

  const upperVulnerability = Math.min(100, Math.round((ageMonths - 6) * 4 + (motherHighMS ? 22 : 0)));
  const lowerProtection = 88;

  return (
    <Sandbox2DCard
      spec={spec}
      index={index}
      badgeText={`${ageMonths} Months`}
      onReset={() => {
        setAgeMonths(20);
        setMotherHighMS(true);
      }}
    >
      <SliderControl
        id={`ecc-age-${index}`}
        label="Child Age (ECC Window: 12–30 Months)"
        value={ageMonths}
        min={10}
        max={34}
        step={2}
        unit="mo"
        onChange={setAgeMonths}
      />
      <label className="flex min-h-[42px] cursor-pointer items-center gap-2 rounded-xl border border-[#0B1F4D]/12 dark:border-white/12 bg-[#FAF8F3] dark:bg-[#07132E] px-3 py-2 text-xs font-semibold">
        <input
          type="checkbox"
          checked={motherHighMS}
          onChange={(e) => setMotherHighMS(e.target.checked)}
          className="h-4 w-4 accent-[#1B3A8C]"
        />
        <span>Matrilineal Mutans Streptococci Transmission (Mother/Siblings Active Caries)</span>
      </label>

      <div className="grid grid-cols-2 gap-2.5">
        <div className="rounded-xl border border-rose-300/60 dark:border-rose-500/30 bg-rose-50 dark:bg-rose-950/35 p-3">
          <div className="text-[11px] font-bold uppercase text-rose-900 dark:text-rose-200">
            Maxillary Primary Incisors & 1st Molars
          </div>
          <div className="mt-1 font-mono-tabular text-lg font-bold text-rose-800 dark:text-rose-100">
            {upperVulnerability}% Exposure Risk
          </div>
          <p className="mt-1 text-[11px] text-rose-900/80 dark:text-rose-200/80">
            Longest eruption exposure + pooled cariogenic liquid contact.
          </p>
        </div>
        <div className="rounded-xl border border-emerald-300/60 dark:border-emerald-500/30 bg-emerald-50 dark:bg-emerald-950/35 p-3">
          <div className="text-[11px] font-bold uppercase text-emerald-900 dark:text-emerald-200">
            Mandibular Primary Incisors
          </div>
          <div className="mt-1 font-mono-tabular text-lg font-bold text-emerald-800 dark:text-emerald-100">
            {lowerProtection}% Shielded
          </div>
          <p className="mt-1 text-[11px] text-emerald-900/80 dark:text-emerald-200/80">
            Protected by tongue coverage and submandibular + sublingual saliva flow.
          </p>
        </div>
      </div>
    </Sandbox2DCard>
  );
};

const PROTECTIVE_9 = [
  'Fluoridated community water',
  'Fluoride toothpaste ≥2× daily',
  '0.05% NaF mouthrinse daily',
  'Fluoride varnish (last 6 months)',
  'Office topical fluoride (last 6 mo)',
  'CHX 1 week/month (last 6 months)',
  'Xylitol gum/lozenges 4× daily',
  'Calcium & phosphate paste',
  'Adequate salivary flow rate',
];

const Protective11Widget: React.FC<Props> = ({ spec, index }) => {
  const [riskLoad, setRiskLoad] = useState(6);
  const [chosen, setChosen] = useState<string[]>([
    'Fluoride toothpaste ≥2× daily',
    'Fluoride varnish (last 6 months)',
    'Adequate salivary flow rate',
  ]);

  const toggle = (item: string) => {
    setChosen((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item],
    );
  };
  const balanced = chosen.length >= riskLoad;

  return (
    <Sandbox2DCard
      spec={spec}
      index={index}
      badgeText={balanced ? 'Balanced' : 'Needs More Defense'}
      onReset={() => {
        setRiskLoad(6);
        setChosen([
          'Fluoride toothpaste ≥2× daily',
          'Fluoride varnish (last 6 months)',
          'Adequate salivary flow rate',
        ]);
      }}
    >
      <SliderControl
        id={`risk-load-${index}`}
        label="Patient Risk Factor Severity (e.g., Fixed Ortho + Frequent Snacks)"
        value={riskLoad}
        min={2}
        max={9}
        step={1}
        unit="units"
        onChange={setRiskLoad}
      />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
        {PROTECTIVE_9.map((item) => {
          const on = chosen.includes(item);
          return (
            <button
              key={item}
              type="button"
              onClick={() => toggle(item)}
              aria-pressed={on}
              className={`min-h-[40px] rounded-xl border px-2.5 py-1.5 text-left text-[11px] font-semibold transition-colors ${
                on
                  ? 'bg-[#1B3A8C] text-[#FAF8F3] border-[#1B3A8C] dark:bg-[#DDB75C] dark:text-[#07132E] dark:border-[#DDB75C]'
                  : 'bg-[#FAF8F3] text-[#0B1F4D]/80 border-[#0B1F4D]/12 dark:bg-[#07132E] dark:text-[#FAF8F3]/80 dark:border-white/12'
              }`}
            >
              {item}
            </button>
          );
        })}
      </div>
      <MetricTile
        label="Caries Balance Equation"
        value={
          balanced
            ? `In Balance (${chosen.length} protective vs ${riskLoad} risk severity)`
            : `Tipped Toward Demineralization (Add ${riskLoad - chosen.length} more protective factors)`
        }
        tone={balanced ? 'good' : 'warn'}
      />
    </Sandbox2DCard>
  );
};

/* ============================================================================
 * LECTURE 12: PREVENTIVE MEASURES FOR ELDERLY POPULATION
 * ============================================================================ */

const AgeTissues12Widget: React.FC<Props> = ({ spec, index }) => {
  const [age, setAge] = useState(72);
  const progress = Math.round(((age - 25) / 65) * 100);
  const cohort =
    age < 65 ? 'Young / Middle Adult' : age < 75 ? 'Young-Old (65–74)' : age < 85 ? 'Old-Old (75–84)' : 'Oldest-Old (≥85)';

  return (
    <Sandbox2DCard
      spec={spec}
      index={index}
      badgeText={`${age} yrs · ${cohort}`}
      onReset={() => setAge(72)}
    >
      <SliderControl
        id={`elderly-age-${index}`}
        label="Chronological Age"
        value={age}
        min={25}
        max={90}
        step={1}
        unit="yrs"
        onChange={setAge}
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
        <MetricTile
          label="Enamel"
          value={progress > 40 ? `More brittle, darker, ${progress}% more F⁻/N⁻ superficial uptake` : 'Translucent, minimal attrition'}
        />
        <MetricTile
          label="Dentin & Pulp"
          value={progress > 40 ? `Secondary/reparative dentin ↓ pulp chamber; calcification ↑` : 'Wide pulp chamber, high vascularity'}
        />
        <MetricTile
          label="Cementum"
          value={progress > 40 ? `Width tripled (apical growth) + gingival recession exposure` : 'Thin cervical cementum covered by gingiva'}
        />
        <MetricTile
          label="Oral Mucosa & Alveolar Bone"
          value={progress > 40 ? `Thinning mucosa, ↓ elastic fibers, ridge resorption` : 'Thick keratinized ridges & elastic submucosa'}
        />
      </div>
    </Sandbox2DCard>
  );
};

const RootCaries12Widget: React.FC<Props> = ({ spec, index }) => {
  const [depth, setDepth] = useState<'shallow' | 'deep'>('shallow');
  const [isolation, setIsolation] = useState<'good' | 'compromised'>('good');

  const plan =
    depth === 'shallow'
      ? 'Smooth root surface, optimize plaque control, and apply topical fluoride varnish/gel to arrest & remineralize.'
      : isolation === 'good'
      ? 'Excavate soft caries and restore with Composite resin (or Amalgam where esthetics allow).'
      : 'Use Glass Ionomer Cement (auto-cured or dual-cured) — releases fluoride and tolerates difficult moisture control.';

  return (
    <Sandbox2DCard
      spec={spec}
      index={index}
      badgeText={depth === 'shallow' ? 'Non-Restorative' : 'Restorative'}
      onReset={() => {
        setDepth('shallow');
        setIsolation('good');
      }}
    >
      <SegmentedChoice
        ariaLabel="Root caries lesion depth"
        value={depth}
        onChange={(v) => setDepth(v as 'shallow' | 'deep')}
        options={[
          { id: 'shallow', label: 'Shallow Incipient Root Lesion' },
          { id: 'deep', label: 'Deep Cavitated Root Lesion' },
        ]}
      />
      {depth === 'deep' && (
        <SegmentedChoice
          ariaLabel="Moisture control"
          value={isolation}
          onChange={(v) => setIsolation(v as 'good' | 'compromised')}
          options={[
            { id: 'good', label: 'Good Moisture Control' },
            { id: 'compromised', label: 'Subgingival / Poor Isolation' },
          ]}
        />
      )}
      <MetricTile label="Recommended Geriatric Protocol" value={plan} tone="good" />
    </Sandbox2DCard>
  );
};

const SYSTEMIC_12: Record<string, { oral: string; adapt: string }> = {
  diabetes: {
    oral: 'Periodontal breakdown, xerostomia, fungal infections, delayed healing.',
    adapt: 'Morning appointments after breakfast/insulin; strict plaque & mucosal check.',
  },
  dementia: {
    oral: 'Neglected hygiene, poor denture tolerance, agitation during care.',
    adapt: 'Involve caregiver, keep instructions one step at a time, consistent routine.',
  },
  arthritis: {
    oral: 'Inability to grip narrow toothbrush handles or floss.',
    adapt: 'Enlarged foam/tennis-ball handle grip, powered toothbrush, floss holder.',
  },
  osteoporosis: {
    oral: 'Accelerated alveolar bone resorption and loose dentures.',
    adapt: 'Soft liners, regular occlusal checks, atraumatic extractions.',
  },
};

const Systemic12Widget: React.FC<Props> = ({ spec, index }) => {
  const [cond, setCond] = useState('diabetes');
  const info = SYSTEMIC_12[cond];

  return (
    <Sandbox2DCard
      spec={spec}
      index={index}
      badgeText="Geriatric Comorbidities"
      onReset={() => setCond('diabetes')}
    >
      <SegmentedChoice
        ariaLabel="Systemic condition"
        value={cond}
        onChange={setCond}
        options={[
          { id: 'diabetes', label: 'Diabetes' },
          { id: 'dementia', label: 'Dementia' },
          { id: 'arthritis', label: 'Arthritis' },
          { id: 'osteoporosis', label: 'Osteoporosis' },
        ]}
      />
      <div className="space-y-2">
        <MetricTile label="Oral Impact" value={info.oral} tone="warn" />
        <MetricTile label="Preventive Adaptation" value={info.adapt} tone="good" />
      </div>
    </Sandbox2DCard>
  );
};

const AdlCancer12Widget: React.FC<Props> = ({ spec, index }) => {
  const [adlLost, setAdlLost] = useState(0);
  const [ulcerWeeks, setUlcerWeeks] = useState(1);

  return (
    <Sandbox2DCard
      spec={spec}
      index={index}
      badgeText={ulcerWeeks >= 2 ? 'Urgent Biopsy Referral' : 'Routine 6-Mo Screen'}
      onReset={() => {
        setAdlLost(0);
        setUlcerWeeks(1);
      }}
    >
      <SliderControl
        id={`adl-lost-${index}`}
        label="Impaired Basic ADLs (Bathing, Dressing, Feeding, Mobility)"
        value={adlLost}
        min={0}
        max={4}
        step={1}
        unit="ADLs"
        onChange={setAdlLost}
      />
      <SliderControl
        id={`ulcer-wks-${index}`}
        label="Persistent Oral Ulcer / White-Red Patch Duration"
        value={ulcerWeeks}
        min={0}
        max={6}
        step={1}
        unit="weeks"
        onChange={setUlcerWeeks}
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <MetricTile
          label="Care Setting Need"
          value={adlLost >= 2 ? 'Caregiver / Homebound / Nursing Adaptations' : 'Independent Clinic Care'}
          tone={adlLost >= 2 ? 'warn' : 'good'}
        />
        <MetricTile
          label="Oral Cancer Rule (>2 Weeks)"
          value={
            ulcerWeeks >= 2
              ? 'Warning: Lesion >2 wks requires biopsy / specialist evaluation!'
              : 'Monitor; re-evaluate strictly at 2 weeks.'
          }
          tone={ulcerWeeks >= 2 ? 'danger' : 'good'}
        />
      </div>
    </Sandbox2DCard>
  );
};

/* ============================================================================
 * LECTURE 13: USES OF LASER IN DENTISTRY
 * ============================================================================ */

const LASERS_13 = [
  { id: 'argon', name: 'Argon', nm: '488 / 514 nm', target: 'Pigment & Hemoglobin', use: 'Composite curing, soft tissue, caries resistance.' },
  { id: 'diode', name: 'Diode', nm: '800–980 nm', target: 'Melanin & Hemoglobin', use: 'Gingival soft tissue, periodontal pocket disinfection.' },
  { id: 'ndyag', name: 'Nd:YAG', nm: '1,064 nm', target: 'Dark pigment (+ dye)', use: 'Soft tissue coagulation; caries prevention with photosensitizer.' },
  { id: 'eryag', name: 'Er:YAG', nm: '2,940 nm', target: 'Water & Hydroxyapatite', use: 'Enamel/dentin caries removal (NOT amalgam/metal crowns).' },
  { id: 'co2', name: 'CO₂', nm: '10,600 nm', target: 'Water & Mineral Carbonate', use: 'Soft tissue surgery + enamel carbonate loss (acid resistance).' },
  { id: 'uspl', name: 'USPL (Femto)', nm: '< 1 ps pulse', target: 'Non-thermal plasma', use: 'Selective ablation without thermal cracking/charring.' },
];

const Wavelengths13Widget: React.FC<Props> = ({ spec, index }) => {
  const [laserId, setLaserId] = useState('eryag');
  const active = LASERS_13.find((l) => l.id === laserId) ?? LASERS_13[0];

  return (
    <Sandbox2DCard
      spec={spec}
      index={index}
      badgeText={active.nm}
      onReset={() => setLaserId('eryag')}
    >
      <SegmentedChoice
        ariaLabel="Dental laser type"
        value={laserId}
        onChange={setLaserId}
        options={LASERS_13.map((l) => ({ id: l.id, label: l.name }))}
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <MetricTile label="Primary Chromophore / Target" value={active.target} />
        <MetricTile label="Clinical Application & Limit" value={active.use} tone="good" />
      </div>
    </Sandbox2DCard>
  );
};

const Optics13Widget: React.FC<Props> = ({ spec, index }) => {
  const [angle, setAngle] = useState(30);
  const [phenomenon, setPhenomenon] = useState<'reflection' | 'refraction' | 'absorption' | 'scattering'>('absorption');

  const notes: Record<string, string> = {
    reflection: 'Beam bounces off shiny enamel/metal surfaces — major eye hazard if safety goggles absent.',
    refraction: 'Ray bends across air-to-enamel refractive index boundary (n₁ ≠ n₂).',
    absorption: 'Photons transfer energy directly to target chromophore (water, HA, hemoglobin).',
    scattering: 'Photons deflect inside tissue, spreading heat and reducing precise depth control.',
  };

  const rad = (angle * Math.PI) / 180;
  const xIn = 160 - Math.sin(rad) * 85;
  const yIn = 110 - Math.cos(rad) * 85;
  const xRefl = 160 + Math.sin(rad) * 85;
  const xRefr = 160 + Math.sin(rad * 0.62) * 80;

  return (
    <Sandbox2DCard
      spec={spec}
      index={index}
      badgeText={phenomenon.toUpperCase()}
      onReset={() => {
        setAngle(30);
        setPhenomenon('absorption');
      }}
    >
      <SegmentedChoice
        ariaLabel="Optical tissue interaction"
        value={phenomenon}
        onChange={(v) => setPhenomenon(v as typeof phenomenon)}
        options={[
          { id: 'reflection', label: 'Reflection' },
          { id: 'refraction', label: 'Refraction' },
          { id: 'absorption', label: 'Absorption' },
          { id: 'scattering', label: 'Scattering' },
        ]}
      />
      <SliderControl
        id={`laser-angle-${index}`}
        label="Beam Incidence Angle"
        value={angle}
        min={10}
        max={65}
        step={5}
        unit="deg"
        onChange={setAngle}
      />
      <svg viewBox="0 0 320 190" className="w-full h-40 rounded-xl border border-[#0B1F4D]/12 dark:border-white/12 bg-[#FAF8F3] dark:bg-[#07132E]" role="img" aria-label="Photon tissue interaction ray diagram">
        <rect x="0" y="110" width="320" height="80" className="fill-[#E6E8EC] dark:fill-[#12234E]" />
        <line x1="160" y1="15" x2="160" y2="175" className="stroke-[#0B1F4D]/25 dark:stroke-white/25" strokeDasharray="4 4" />
        <line x1={xIn} y1={yIn} x2="160" y2="110" stroke="#1B3A8C" strokeWidth="3.5" />
        {phenomenon === 'reflection' && (
          <line x1="160" y1="110" x2={xRefl} y2={yIn} stroke="#E11D48" strokeWidth="3" />
        )}
        {phenomenon === 'refraction' && (
          <line x1="160" y1="110" x2={xRefr} y2="182" stroke="#C9A24B" strokeWidth="3" />
        )}
        {phenomenon === 'absorption' && (
          <circle cx="160" cy="116" r="14" fill="#C9A24B" fillOpacity="0.65" />
        )}
        {phenomenon === 'scattering' && (
          <g stroke="#2563EB" strokeWidth="2">
            <line x1="160" y1="110" x2="132" y2="150" />
            <line x1="160" y1="110" x2="164" y2="164" />
            <line x1="160" y1="110" x2="195" y2="148" />
          </g>
        )}
      </svg>
      <MetricTile label="Tissue Physics Note" value={notes[phenomenon]} />
    </Sandbox2DCard>
  );
};

const CariesHypotheses13Widget: React.FC<Props> = ({ spec, index }) => {
  const [selected, setSelected] = useState<'co2' | 'argon' | 'ndyag' | 'eryag'>('co2');
  const map: Record<string, { mech: string; caveat: string }> = {
    co2: {
      mech: 'Thermal loss of carbonate from hydroxyapatite lowers enamel solubility in acid.',
      caveat: 'Requires controlled energy to prevent subsurface pulpal heating.',
    },
    argon: {
      mech: 'Alters enamel prism surface permeability and works synergistically with fluoride.',
      caveat: 'Surface micro-spaces trap Ca²⁺, PO₄³⁻, and F⁻ ions.',
    },
    ndyag: {
      mech: 'Requires dark photosensitizer (e.g., India ink) on enamel to absorb 1,064 nm beam.',
      caveat: 'Without dye, beam passes through sound enamel toward pulp.',
    },
    eryag: {
      mech: 'Absorbed strongly by water and OH⁻ in hydroxyapatite for precise micro-ablation.',
      caveat: 'Cannot remove amalgam, gold, or cast metallic restorations.',
    },
  };

  return (
    <Sandbox2DCard
      spec={spec}
      index={index}
      badgeText="Caries Resistance"
      onReset={() => setSelected('co2')}
    >
      <SegmentedChoice
        ariaLabel="Laser caries hypothesis"
        value={selected}
        onChange={(v) => setSelected(v as typeof selected)}
        options={[
          { id: 'co2', label: 'CO₂ Carbonate Loss' },
          { id: 'argon', label: 'Argon + F⁻' },
          { id: 'ndyag', label: 'Nd:YAG + Dye' },
          { id: 'eryag', label: 'Er:YAG Water' },
        ]}
      />
      <MetricTile label="Preventive Mechanism" value={map[selected].mech} tone="good" />
      <MetricTile label="Clinical Limitation" value={map[selected].caveat} tone="warn" />
    </Sandbox2DCard>
  );
};

const Lso13Widget: React.FC<Props> = ({ spec, index }) => {
  const [goggles, setGoggles] = useState(true);
  const [mask, setMask] = useState(true);
  const [metalTarget, setMetalTarget] = useState(false);
  const safe = goggles && mask && !metalTarget;

  return (
    <Sandbox2DCard
      spec={spec}
      index={index}
      badgeText={safe ? 'LSO Cleared' : 'Safety Hold'}
      onReset={() => {
        setGoggles(true);
        setMask(true);
        setMetalTarget(false);
      }}
    >
      <div className="space-y-2">
        {[
          { label: 'Wavelength-Specific Protective Eyewear (Patient + Team)', val: goggles, set: setGoggles },
          { label: 'High-Filtration Plume Mask & Suction', val: mask, set: setMask },
          { label: 'Metallic Crown / Amalgam in Laser Path (Contraindicated!)', val: metalTarget, set: setMetalTarget },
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
      <MetricTile
        label="Laser Safety Officer (LSO) Check"
        value={
          metalTarget
            ? 'STOP: Er:YAG / surgical lasers cannot ablate amalgam/metal and cause dangerous reflection.'
            : !goggles || !mask
            ? 'STOP: Ocular protection and plume filtration are mandatory before firing.'
            : 'Safety checks met: verify warning signs, fiber calibration, and lowest effective power.'
        }
        tone={safe ? 'good' : 'danger'}
      />
    </Sandbox2DCard>
  );
};

export const SandboxesLec10to13: React.FC<Props> = ({ spec, index }) => {
  switch (spec.widgetKey) {
    case '10-principles':
      return <Principles10Widget spec={spec} index={index} />;
    case '10-comm-flow':
      return <CommFlowWidget spec={spec} index={index} />;
    case '10-planning':
      return <Planning10Widget spec={spec} index={index} />;
    case '10-behavior':
      return <Behavior10Widget spec={spec} index={index} />;
    case '11-risk-indicator':
      return <RiskIndicator11Widget spec={spec} index={index} />;
    case '11-cra-matrix':
      return <CraMatrix11Widget spec={spec} index={index} />;
    case '11-ecc-map':
      return <EccMap11Widget spec={spec} index={index} />;
    case '11-protective':
      return <Protective11Widget spec={spec} index={index} />;
    case '12-age-tissues':
      return <AgeTissues12Widget spec={spec} index={index} />;
    case '12-root-caries':
      return <RootCaries12Widget spec={spec} index={index} />;
    case '12-systemic':
      return <Systemic12Widget spec={spec} index={index} />;
    case '12-adl-cancer':
      return <AdlCancer12Widget spec={spec} index={index} />;
    case '13-wavelengths':
      return <Wavelengths13Widget spec={spec} index={index} />;
    case '13-optics':
      return <Optics13Widget spec={spec} index={index} />;
    case '13-caries-hypotheses':
      return <CariesHypotheses13Widget spec={spec} index={index} />;
    case '13-lso':
      return <Lso13Widget spec={spec} index={index} />;
    default:
      return null;
  }
};
