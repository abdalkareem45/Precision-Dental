import React, { useState } from 'react';
import { CheckCircle2, AlertTriangle, Activity, ShieldAlert, Zap } from 'lucide-react';

// 1.1: 11-Point Pain History & Organic vs. Psychogenic Triage Workbench
export const PainHistoryTriageLab: React.FC = () => {
  const [selectedCase, setSelectedCase] = useState<'tn' | 'mpds' | 'pulpitis' | 'burns'>('tn');
  const [checkedPts, setCheckedPts] = useState<string[]>([
    'character',
    'duration',
    'triggers',
    'sleep',
  ]);

  const historyItems = [
    { id: 'site', label: '1. Site & Radiation' },
    { id: 'onset', label: '2. Onset & Periodicity' },
    { id: 'character', label: '3. Character & Quality' },
    { id: 'severity', label: '4. Intensity (VAS / VRS)' },
    { id: 'duration', label: '5. Duration of Episodes' },
    { id: 'triggers', label: '6. Trigger / Relieving Factors' },
    { id: 'sleep', label: '7. Nocturnal Sleep Pattern' },
    { id: 'associated', label: '8. Associated Signs (Swelling/Autonomic)' },
    { id: 'dental', label: '9. Prior Dental Procedures' },
    { id: 'medical', label: '10. Systemic / Med History' },
    { id: 'psych', label: '11. Psychosocial / Stress Context' },
  ];

  const cases = {
    tn: {
      name: 'Case A: 62F Electric Shock Lip Pain',
      pattern: 'Unilateral sharp lancinating paroxysms (seconds), tactile lip trigger, refractory period, never wakes from sleep early on.',
      verdict: 'Organic Neuropathic (Primary Trigeminal Neuralgia)',
      sleepImpact: 'Does NOT wake patient from sleep typically',
      vasScore: 9.5,
      action: 'Avoid extraction despite LA block arrest! Start Carbamazepine (Tegretol 100–400 mg q6h).',
    },
    mpds: {
      name: 'Case B: 28F Bilateral Cheek Ache + Bruxism',
      pattern: 'Dull aching bilateral masticatory pain worse on waking, clenching habits, tender masseter/temporalis.',
      verdict: 'Psychogenic / Functional (MPDS — Facial Arthromyalgia)',
      sleepImpact: 'Nocturnal bruxism provokes morning stiffness',
      vasScore: 5.5,
      action: 'Reassurance, occlusal bite-guard, Nortriptyline 10 mg or Motival as clinically indicated.',
    },
    pulpitis: {
      name: 'Case C: 34M Throbbing Molar Pain Waking at Night',
      pattern: 'Spontaneous throbbing radiating to ear, lingers after thermal cold/hot, wakes patient from deep sleep.',
      verdict: 'Organic Somatic (Irreversible Pulpitis)',
      sleepImpact: 'Wakes patient from sleep (strong organic indicator)',
      vasScore: 8.0,
      action: 'Localize offending carious/restored tooth via vitality & periapical radiograph -> Endodontic therapy.',
    },
    burns: {
      name: 'Case D: 58F Constant Tongue Burning for 14 Months',
      pattern: 'Chronic >6 mo symmetrical burning tongue unaffected by eating/sleeping, normal mucosa on exam.',
      verdict: 'Psychogenic / Idiopathic (Burning Mouth Syndrome)',
      sleepImpact: 'Never wakes patient from sleep',
      vasScore: 6.0,
      action: 'Screen CBC, ferritin, B12, folate, Candida, diabetes; ~50% improve over 2 years with reassurance.',
    },
  };

  const active = cases[selectedCase];
  const togglePt = (id: string) =>
    setCheckedPts((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  return (
    <div className="rounded-xl border border-[#D5D9E2] dark:border-[#1E356B] bg-white dark:bg-[#0D1B3E] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E6E8EC] dark:border-[#1E356B]">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-[#1B3A8C] dark:text-[#C9A24B]">
            2D Lab 1.1 · Systematic Diagnostic Intake
          </div>
          <h4 className="text-base font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
            11-Point Pain History & Organic vs. Psychogenic Triage
          </h4>
        </div>
        <div className="font-mono-tabular text-xs font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">
          History Coverage: {checkedPts.length}/11 Points
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mt-4">
        <div className="lg:col-span-5 space-y-3">
          <div className="text-xs font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">Select Clinical Presentation</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-1.5">
            {(Object.keys(cases) as (keyof typeof cases)[]).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setSelectedCase(k)}
                className={`text-left px-3 py-2 rounded-lg text-xs font-medium transition-colors border ${
                  selectedCase === k
                    ? 'bg-[#0B1F4D] dark:bg-[#1B3A8C] text-[#FAF8F3] border-[#C9A24B]'
                    : 'bg-[#FAF8F3] dark:bg-[#122350] text-[#0B1F4D] dark:text-[#E6E8EC] border-[#D5D9E2] dark:border-[#1E356B] hover:bg-[#E6E8EC] dark:hover:bg-[#19306A]'
                }`}
              >
                {cases[k].name}
              </button>
            ))}
          </div>

          <div className="pt-2">
            <div className="text-xs font-semibold text-[#0B1F4D] dark:text-[#FAF8F3] mb-1.5">
              11-Point Checklist (Click to Verify)
            </div>
            <div className="flex flex-wrap gap-1.5">
              {historyItems.map((item) => {
                const done = checkedPts.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => togglePt(item.id)}
                    className={`px-2 py-1 rounded text-[11px] font-medium border transition-colors ${
                      done
                        ? 'bg-[#1B3A8C] text-white border-[#1B3A8C] dark:border-[#C9A24B]'
                        : 'bg-[#FAF8F3] dark:bg-[#122350] text-[#334155] dark:text-[#CBD5E1] border-[#D5D9E2] dark:border-[#1E356B]'
                    }`}
                  >
                    {done ? '✓ ' : ''}
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 rounded-xl bg-[#FAF8F3] dark:bg-[#122350] border border-[#E6E8EC] dark:border-[#1E356B] p-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#1B3A8C] dark:text-[#C9A24B] uppercase tracking-wide">
                VAS Intensity Gauge
              </span>
              <span className="font-mono-tabular text-sm font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
                {active.vasScore.toFixed(1)} / 10.0
              </span>
            </div>
            <div className="w-full h-3 rounded-full bg-[#E6E8EC] dark:bg-[#0B1633] overflow-hidden">
              <div
                className="h-full transition-all duration-300"
                style={{
                  width: `${active.vasScore * 10}%`,
                  background:
                    active.vasScore > 7.5
                      ? '#b91c1c'
                      : active.vasScore > 5
                      ? '#C9A24B'
                      : '#1B3A8C',
                }}
              />
            </div>

            <div className="pt-2 space-y-2 text-xs text-[#0B1F4D] dark:text-[#E6E8EC]">
              <div>
                <span className="font-semibold">Symptom Profile: </span>
                {active.pattern}
              </div>
              <div>
                <span className="font-semibold">Sleep Clue: </span>
                {active.sleepImpact}
              </div>
              <div className="p-3 rounded-lg bg-white dark:bg-[#0D1B3E] border border-[#D5D9E2] dark:border-[#1E356B]">
                <div className="flex items-center gap-1.5 font-bold text-[#1B3A8C] dark:text-[#C9A24B]">
                  <CheckCircle2 className="w-4 h-4 text-[#C9A24B]" />
                  <span>Diagnostic Classification: {active.verdict}</span>
                </div>
                <p className="mt-1 text-[#334155] dark:text-[#CBD5E1] leading-relaxed">{active.action}</p>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-2 border-t border-[#E6E8EC] dark:border-[#1E356B] text-[11px] text-[#475569] dark:text-[#94A3B8]">
            Chronicity benchmark from lecture: pain persisting ≥ 4–6 months shifts toward chronic pain classification.
          </div>
        </div>
      </div>
    </div>
  );
};

// 1.2: Sensory Stimulus-Response & Pain Glossary Simulator
export const SensoryGlossaryLab: React.FC = () => {
  const [stimulusForce, setStimulusForce] = useState(25); // 0..100 (0-40 non-noxious, 41-100 noxious)
  const [nerveState, setNerveState] = useState<
    'normal' | 'allodynia' | 'hyperalgesia' | 'hypoesthesia' | 'paresthesia'
  >('allodynia');

  const isNonNoxious = stimulusForce <= 40;
  let perceivedPain = 0;
  let definition = '';

  if (nerveState === 'normal') {
    perceivedPain = isNonNoxious ? 0 : Math.round(((stimulusForce - 40) / 60) * 85);
    definition = 'Normal physiologic nociception: light touch causes 0 pain; sharp stimulus scales proportionally.';
  } else if (nerveState === 'allodynia') {
    perceivedPain = stimulusForce > 5 ? Math.min(98, 45 + Math.round(stimulusForce * 0.5)) : 0;
    definition = 'Allodynia: Pain provoked by a non-noxious stimulus (e.g., light brushing or breeze) that normally never causes pain.';
  } else if (nerveState === 'hyperalgesia') {
    perceivedPain = isNonNoxious ? 5 : Math.min(100, Math.round(((stimulusForce - 40) / 60) * 60 + 55));
    definition = 'Hyperalgesia: Exaggerated, disproportionate pain response to an already noxious stimulus.';
  } else if (nerveState === 'hypoesthesia') {
    perceivedPain = Math.max(0, Math.round((stimulusForce - 65) * 0.6));
    definition = 'Hypoesthesia / Hypoalgesia: Diminished sensitivity to stimulation (common in secondary compressive lesions or IAN injury).';
  } else {
    perceivedPain = 18;
    definition = 'Paresthesia / Dysesthesia: Abnormal tingling/pins-and-needles sensation (spontaneous or evoked); dysesthesia denotes an unpleasant abnormal sensation.';
  }

  return (
    <div className="rounded-xl border border-[#D5D9E2] dark:border-[#1E356B] bg-white dark:bg-[#0D1B3E] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E6E8EC] dark:border-[#1E356B]">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-[#1B3A8C] dark:text-[#C9A24B]">
            2D Lab 1.2 · Neurosensory Curve Interactive
          </div>
          <h4 className="text-base font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
            Sensory Stimulus–Response & Pain Glossary Simulator
          </h4>
        </div>
        <span className="font-mono-tabular text-xs font-semibold text-[#1B3A8C] dark:text-[#C9A24B]">
          Stimulus: {stimulusForce} mN ({isNonNoxious ? 'Non-Noxious' : 'Noxious'})
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mt-4 items-center">
        <div className="lg:col-span-6">
          <svg viewBox="0 0 360 210" className="w-full rounded-lg bg-[#0B1F4D] border border-[#1B3A8C]">
            {/* Grid & Noxious Threshold Zone */}
            <rect x="42" y="20" width="120" height="150" fill="#132963" opacity="0.55" />
            <rect x="162" y="20" width="175" height="150" fill="#1B3A8C" opacity="0.35" />
            <line x1="162" y1="20" x2="162" y2="170" stroke="#C9A24B" strokeDasharray="4 3" strokeWidth="1.5" />
            <text x="62" y="34" fill="#93C5FD" fontSize="9" fontWeight="600">NON-NOXIOUS</text>
            <text x="200" y="34" fill="#FDE68A" fontSize="9" fontWeight="600">NOXIOUS RANGE</text>

            {/* Axes */}
            <line x1="42" y1="170" x2="338" y2="170" stroke="#E6E8EC" strokeWidth="1.5" />
            <line x1="42" y1="20" x2="42" y2="170" stroke="#E6E8EC" strokeWidth="1.5" />
            <text x="150" y="192" fill="#E6E8EC" fontSize="10">Stimulus Intensity (mN)</text>
            <text x="12" y="110" fill="#E6E8EC" fontSize="10" transform="rotate(-90 12 110)">Perceived Pain</text>

            {/* Reference Normal Curve */}
            <polyline
              points="42,170 162,170 337,42"
              fill="none"
              stroke="#64748B"
              strokeWidth="1.8"
              strokeDasharray="3 3"
            />
            {/* Active Curve */}
            {nerveState === 'allodynia' && (
              <polyline points="42,170 57,102 162,72 337,25" fill="none" stroke="#C9A24B" strokeWidth="2.8" />
            )}
            {nerveState === 'hyperalgesia' && (
              <polyline points="42,170 162,162 220,70 337,22" fill="none" stroke="#EF4444" strokeWidth="2.8" />
            )}
            {nerveState === 'hypoesthesia' && (
              <polyline points="42,170 230,170 337,138" fill="none" stroke="#38BDF8" strokeWidth="2.8" />
            )}
            {nerveState === 'paresthesia' && (
              <polyline points="42,143 162,143 337,135" fill="none" stroke="#A78BFA" strokeWidth="2.8" />
            )}
            {nerveState === 'normal' && (
              <polyline points="42,170 162,170 337,42" fill="none" stroke="#34D399" strokeWidth="2.8" />
            )}

            {/* Current Probe Marker */}
            <circle
              cx={42 + (stimulusForce / 100) * 295}
              cy={170 - (perceivedPain / 100) * 145}
              r="6"
              fill="#FAF8F3"
              stroke="#C9A24B"
              strokeWidth="2.5"
            />
          </svg>
        </div>

        <div className="lg:col-span-6 space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ['normal', 'Normal'],
                ['allodynia', 'Allodynia'],
                ['hyperalgesia', 'Hyperalgesia'],
                ['hypoesthesia', 'Hypoesthesia'],
                ['paresthesia', 'Paresthesia / Dysesthesia'],
              ] as [typeof nerveState, string][]
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setNerveState(k)}
                className={`px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
                  nerveState === k
                    ? 'bg-[#1B3A8C] text-white'
                    : 'bg-[#FAF8F3] dark:bg-[#122350] text-[#0B1F4D] dark:text-[#E6E8EC] border border-[#D5D9E2] dark:border-[#1E356B] hover:bg-[#E6E8EC] dark:hover:bg-[#19306A]'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>

          <label className="block">
            <div className="flex justify-between text-xs font-medium text-[#0B1F4D] dark:text-[#FAF8F3] mb-1">
              <span>Apply Mechanical Stimulus (Brush to Pinprick)</span>
              <span className="font-mono-tabular font-bold">{stimulusForce} mN</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={stimulusForce}
              onChange={(e) => setStimulusForce(Number(e.target.value))}
              className="pd-slider w-full"
            />
          </label>

          <div className="rounded-lg bg-[#FAF8F3] dark:bg-[#122350] border border-[#E6E8EC] dark:border-[#1E356B] p-3 text-xs space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">Patient Pain Output:</span>
              <span className="font-mono-tabular font-bold text-[#1B3A8C] dark:text-[#C9A24B]">{perceivedPain} / 100 VAS</span>
            </div>
            <p className="text-[#334155] dark:text-[#CBD5E1] leading-relaxed">{definition}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

// 1.3: Vascular & Chronic Headache Differential Matrix
export const VascularHeadacheMatrixLab: React.FC = () => {
  const [selected, setSelected] = useState<'gca' | 'cluster' | 'migraine' | 'tension'>('gca');

  const matrix = {
    gca: {
      title: 'Giant Cell (Temporal) Arteritis',
      ageSex: '> 50 years (70% throbbing temporal headache)',
      duration: 'Persistent / chewing-provoked (Jaw Claudication)',
      autonomic: 'Scalp tenderness, nodular/pulseless temporal artery, amaurosis fugax',
      diagTest: 'Elevated ESR & CRP + Temporal artery biopsy',
      rx: 'URGENT High-Dose Corticosteroids — prevents irreversible blindness via ophthalmic artery occlusion.',
      urgent: true,
    },
    cluster: {
      title: 'Cluster Headache (Migrainous Neuralgia)',
      ageSex: 'Young-to-middle-aged men predominantly',
      duration: '15–180 minutes, nocturnal orbital boring/stabbing attacks',
      autonomic: 'Ipsilateral lacrimation, rhinorrhea, conjunctival injection, ptosis',
      diagTest: 'Clinical cluster periodicity + rule out secondary pathology',
      rx: 'Acute: High-flow 100% Oxygen (7–10 L/min) or sumatriptan; prophylaxis per specialist.',
      urgent: false,
    },
    migraine: {
      title: 'Migraine (Classic / Common)',
      ageSex: 'Female predominance; family history common',
      duration: '4–72 hours pulsatile hemicranial headache',
      autonomic: '~40% visual/sensory aura; ~80% nausea, vomiting & photophobia',
      diagTest: 'Clinical criteria excluding structural intracranial lesions',
      rx: 'Ergotamine tartrate 2 mg sublingual or 0.5 mg inhaler at aura onset; triptans/NSAIDs.',
      urgent: false,
    },
    tension: {
      title: 'Tension-Type Headache',
      ageSex: 'Broad adult range; chronic form > 15 days/month',
      duration: 'Hours to days bilateral steady "hatband" constriction',
      autonomic: 'No nausea/vomiting, no proportional worsening with exertion, pericranial tenderness',
      diagTest: 'Exclude TMJ MPDS, cervical pathology, and vascular causes',
      rx: 'Analgesics, stress management, trigger-point/muscle relaxation therapy.',
      urgent: false,
    },
  };

  const active = matrix[selected];

  return (
    <div className="rounded-xl border border-[#D5D9E2] dark:border-[#1E356B] bg-white dark:bg-[#0D1B3E] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E6E8EC] dark:border-[#1E356B]">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-[#1B3A8C] dark:text-[#C9A24B]">
            2D Lab 1.3 · Vascular Differential Comparator
          </div>
          <h4 className="text-base font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
            GCA, Migraine, Cluster & Tension Headache Matrix
          </h4>
        </div>
        {active.urgent && (
          <span className="inline-flex items-center gap-1 text-xs font-bold text-red-700 dark:text-red-400">
            <ShieldAlert className="w-4 h-4" /> Sight-Threatening Emergency
          </span>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-4">
        {(Object.keys(matrix) as (keyof typeof matrix)[]).map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => setSelected(k)}
            className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors border ${
              selected === k
                ? 'bg-[#0B1F4D] dark:bg-[#1B3A8C] text-[#FAF8F3] border-[#C9A24B]'
                : 'bg-[#FAF8F3] dark:bg-[#122350] text-[#0B1F4D] dark:text-[#E6E8EC] border-[#D5D9E2] dark:border-[#1E356B] hover:bg-[#E6E8EC] dark:hover:bg-[#19306A]'
            }`}
          >
            {matrix[k].title.split(' ')[0]} {matrix[k].title.split(' ')[1] ?? ''}
          </button>
        ))}
      </div>

      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
        <div className="rounded-lg bg-[#FAF8F3] dark:bg-[#122350] border border-[#E6E8EC] dark:border-[#1E356B] p-3">
          <div className="font-bold text-[#1B3A8C] dark:text-[#C9A24B] mb-1">Demographics & Timing</div>
          <p className="text-[#0B1F4D] dark:text-[#FAF8F3]">{active.ageSex}</p>
          <p className="text-[#334155] dark:text-[#CBD5E1] mt-1 font-mono-tabular">{active.duration}</p>
        </div>
        <div className="rounded-lg bg-[#FAF8F3] dark:bg-[#122350] border border-[#E6E8EC] dark:border-[#1E356B] p-3">
          <div className="font-bold text-[#1B3A8C] dark:text-[#C9A24B] mb-1">Autonomic & Associated Signs</div>
          <p className="text-[#0B1F4D] dark:text-[#FAF8F3]">{active.autonomic}</p>
        </div>
        <div className="rounded-lg bg-[#FAF8F3] dark:bg-[#122350] border border-[#E6E8EC] dark:border-[#1E356B] p-3">
          <div className="font-bold text-[#1B3A8C] dark:text-[#C9A24B] mb-1">Diagnostic Confirmation</div>
          <p className="text-[#0B1F4D] dark:text-[#FAF8F3]">{active.diagTest}</p>
        </div>
        <div className={`rounded-lg border p-3 ${active.urgent ? 'bg-red-50 dark:bg-red-950/45 border-red-300 dark:border-red-600/60' : 'bg-[#FAF8F3] dark:bg-[#122350] border-[#E6E8EC] dark:border-[#1E356B]'}`}>
          <div className={`font-bold mb-1 ${active.urgent ? 'text-red-800 dark:text-red-300' : 'text-[#1B3A8C] dark:text-[#C9A24B]'}`}>
            First-Line Clinical Management
          </div>
          <p className="text-[#0B1F4D] dark:text-[#FAF8F3]">{active.rx}</p>
        </div>
      </div>
    </div>
  );
};

// 1.4: Referred Pain & Secondary Neuralgia Localizer
export const ReferredPainLocalizerLab: React.FC = () => {
  const [source, setSource] = useState<'cardiac' | 'ocular' | 'ear' | 'eagles' | 'npc'>('cardiac');

  const origins = {
    cardiac: {
      name: 'Myocardial Ischemia / Angina',
      perceived: 'Left mandible / premolar-molar jaw & neck',
      clue: 'Exertion-provoked aching, normal teeth/OPG, relief with rest/nitrates.',
      workup: 'Immediate 12-lead ECG + medical cardiology referral.',
    },
    ocular: {
      name: 'Acute Angle-Closure Glaucoma',
      perceived: 'Supraorbital V1 + Maxillary cheek pain',
      clue: 'Blurred halos, stony hard globe, mid-dilated fixed pupil, nausea.',
      workup: 'Urgent ophthalmology IOP pressure check.',
    },
    ear: {
      name: 'Otitis Externa / Quinsy (Peritonsillar)',
      perceived: 'Posterior mandibular angle, preauricular TMJ & throat',
      clue: 'Pain on tragus pull or dysphagia; normal dental percussion.',
      workup: 'Otoscopy + oropharyngeal examination -> ENT referral.',
    },
    eagles: {
      name: 'Eagle’s Syndrome (Elongated Styloid Process)',
      perceived: 'Tonsillar fossa, pharynx & ear on swallowing/head turn',
      clue: 'Palpable styloid tip in tonsillar fossa reproducing pain.',
      workup: 'Panoramic OPG / CT showing calcified stylohyoid ligament.',
    },
    npc: {
      name: 'Nasopharyngeal Carcinoma (Secondary Neuralgia)',
      perceived: 'Deep V2/V3 numbness + pain + unilateral masseter wasting',
      clue: 'Trotter’s triad: V3 neuralgia, ipsilateral soft palate immobility, middle-ear deafness.',
      workup: 'Urgent nasoendoscopy + skull-base MRI.',
    },
  };

  const active = origins[source];

  return (
    <div className="rounded-xl border border-[#D5D9E2] dark:border-[#1E356B] bg-white dark:bg-[#0D1B3E] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E6E8EC] dark:border-[#1E356B]">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-[#1B3A8C] dark:text-[#C9A24B]">
            2D Lab 1.4 · Convergence-Projection & Secondary Causes
          </div>
          <h4 className="text-base font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
            Referred Pain & Secondary Neuralgia Anatomical Localizer
          </h4>
        </div>
        <Activity className="w-4 h-4 text-[#C9A24B]" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mt-4 items-center">
        <div className="lg:col-span-5 flex flex-col gap-1.5">
          {(Object.keys(origins) as (keyof typeof origins)[]).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setSource(k)}
              className={`text-left px-3 py-2 rounded-lg text-xs font-semibold transition-colors border ${
                source === k
                  ? 'bg-[#1B3A8C] text-white border-[#1B3A8C] dark:border-[#C9A24B]'
                  : 'bg-[#FAF8F3] dark:bg-[#122350] text-[#0B1F4D] dark:text-[#E6E8EC] border-[#D5D9E2] dark:border-[#1E356B] hover:bg-[#E6E8EC] dark:hover:bg-[#1A316B]'
              }`}
            >
              {origins[k].name}
            </button>
          ))}
        </div>

        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4 items-center rounded-xl bg-[#0B1F4D] p-4 text-[#FAF8F3]">
          <svg viewBox="0 0 200 200" className="w-full max-w-[180px] mx-auto">
            {/* Simplified Head/Neck Outline */}
            <path
              d="M65,30 C115,20 145,55 142,95 C140,122 126,142 102,150 L98,175 L58,175 L58,145 C48,132 45,95 48,62 Z"
              fill="#132963"
              stroke="#E6E8EC"
              strokeWidth="2"
            />
            {/* Convergence pathway */}
            <circle cx="98" cy="70" r="8" fill={source === 'ocular' ? '#EF4444' : '#334155'} />
            <circle cx="62" cy="95" r="8" fill={source === 'ear' || source === 'npc' ? '#EF4444' : '#334155'} />
            <circle cx="80" cy="122" r="8" fill={source === 'eagles' ? '#EF4444' : '#334155'} />
            <circle cx="96" cy="142" r="10" fill={source === 'cardiac' ? '#EF4444' : '#C9A24B'} />
            <line x1="96" y1="142" x2="72" y2="175" stroke="#C9A24B" strokeWidth="2.5" strokeDasharray="3 3" />
            <text x="108" y="73" fill="#FAF8F3" fontSize="9">Orbit</text>
            <text x="14" y="98" fill="#FAF8F3" fontSize="9">Ear/NP</text>
            <text x="92" y="125" fill="#FAF8F3" fontSize="9">Styloid</text>
            <text x="108" y="146" fill="#C9A24B" fontSize="9">Left Mandible</text>
          </svg>

          <div className="space-y-2 text-xs">
            <div className="font-bold text-[#C9A24B] flex items-center gap-1.5">
              <Zap className="w-4 h-4" />
              <span>Perceived Site: {active.perceived}</span>
            </div>
            <p className="text-[#E6E8EC] leading-relaxed">
              <strong className="text-white">Red-Flag Clue:</strong> {active.clue}
            </p>
            <div className="p-2.5 rounded bg-[#132963] border border-[#C9A24B]/40 text-[#FAF8F3]">
              <strong>Mandatory Workup:</strong> {active.workup}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
