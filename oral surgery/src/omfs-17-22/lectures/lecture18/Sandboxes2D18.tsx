import React, { useState } from 'react';
import { Sandbox2DCard } from '../../components/SandboxShells';

/**
 * 2D Sandbox 18.1: Mandibular Range of Motion & Gentle Pressure Differentiation Test
 */
export const Sandbox2D18RomEvaluator: React.FC = () => {
  const [profile, setProfile] = useState<'normal' | 'mpd' | 'addwor' | 'intracapsular' | 'extracapsular'>('mpd');
  const [gentlePressure, setGentlePressure] = useState(false);

  const specs = {
    normal: {
      name: 'Normal Adult Mandible',
      baseVert: 45,
      pressureVert: 45,
      lateralMm: 10,
      protrusiveMm: 10,
      deviation: 'Straight & Symmetric',
      painTiming: 'No pain',
      summary: 'Normal vertical opening (~45 mm interincisally) and 10 mm protrusive/lateral excursions.',
    },
    mpd: {
      name: 'Myofascial Pain & Dysfunction (MPD)',
      baseVert: 24,
      pressureVert: 42,
      lateralMm: 9,
      protrusiveMm: 8,
      deviation: 'Diffuse muscular guarding',
      painTiming: 'Worse in morning (nocturnal bruxism) or stress; diffuse preauricular dull ache',
      summary: 'Gentle digital pressure achieves near-normal opening (~42 mm) — confirming muscular restriction rather than intracapsular block.',
    },
    addwor: {
      name: 'ADD without Reduction (Wilkes III)',
      baseVert: 26,
      pressureVert: 28,
      lateralMm: 4,
      protrusiveMm: 5,
      deviation: 'Deviates toward affected side',
      painTiming: 'Sharp/shooting joint pain; no click',
      summary: 'Mechanical disk block/adherence prevents translation even with gentle digital pressure; contralateral lateral excursion reduced.',
    },
    intracapsular: {
      name: 'Intracapsular Ankylosis',
      baseVert: 8,
      pressureVert: 9,
      lateralMm: 1,
      protrusiveMm: 1,
      deviation: 'Severe deviation to affected side',
      painTiming: 'Often painless chronic immobility',
      summary: 'Fibrous or bony fusion of condyle-disk-fossa complex; bony fusion yields less mobility than fibrous.',
    },
    extracapsular: {
      name: 'Extracapsular Ankylosis (Coronoid Hyperplasia)',
      baseVert: 21,
      pressureVert: 22,
      lateralMm: 7,
      protrusiveMm: 6,
      deviation: 'Deviates to affected side',
      painTiming: 'Mechanical impingement at zygomatic arch',
      summary: 'Complete restriction is rare; preserved limited lateral and protrusive movements distinguish it from intracapsular ankylosis.',
    },
  }[profile];

  const activeVert = gentlePressure ? specs.pressureVert : specs.baseVert;
  const dxShift = profile === 'addwor' || profile === 'intracapsular' || profile === 'extracapsular' ? 22 : 0;

  return (
    <Sandbox2DCard
      indexLabel="Sandbox 18.1"
      title="Mandibular Range-of-Motion & Gentle Digital Pressure Differential Lab"
      subtitle="Apply the gentle digital pressure test across TMD diagnoses to separate muscular guarding (MPD) from intracapsular and extracapsular mechanical blocks."
    >
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-lg border border-[#E6E8EC] bg-[#FAF8F3] p-4 dark:border-[#1E356D] dark:bg-[#081638] lg:col-span-6">
          <svg viewBox="0 0 360 220" className="w-full" role="img" aria-label="Frontal mandibular opening path diagram">
            {/* Upper dental arch */}
            <path d="M 105 55 Q 180 35 255 55 L 245 78 Q 180 65 115 78 Z" fill="#FAF8F3" stroke="#1B3A8C" strokeWidth="2" />
            {/* Midline reference */}
            <line x1="180" y1="25" x2="180" y2="205" stroke="#C9A24B" strokeDasharray="4 4" strokeWidth="1.2" />

            {/* Lower dental arch dynamically shifted by opening + deviation */}
            <g transform={`translate(${dxShift * (activeVert / 45)}, ${activeVert * 1.95})`}>
              <path d="M 115 86 Q 180 96 245 86 L 238 110 Q 180 120 122 110 Z" fill="#E6E8EC" stroke="#0B1F4D" strokeWidth="2" />
              <line x1="180" y1="86" x2="180" y2="115" stroke="#DC2626" strokeWidth="2" />
            </g>

            {/* Interincisal caliper */}
            <line x1="88" y1="78" x2="88" y2={86 + activeVert * 1.95} stroke="#1B3A8C" strokeWidth="2" />
            <text x="80" y={84 + activeVert * 0.95} textAnchor="end" className="fill-[#1B3A8C] dark:fill-[#C9A24B] font-mono-tabular text-xs font-bold">
              {activeVert} mm
            </text>
            <text x="180" y="20" textAnchor="middle" className="fill-[#475569] dark:fill-[#CBD5E1] text-[10px]">
              Midline Reference · Normal Adult Opening = 45 mm
            </text>
          </svg>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setGentlePressure((v) => !v)}
              className={`min-h-[40px] rounded-lg border px-4 py-2 text-xs font-semibold transition-colors ${
                gentlePressure
                  ? 'border-[#C9A24B] bg-[#C9A24B] text-[#0B1F4D]'
                  : 'border-[#1B3A8C] bg-[#1B3A8C] text-white'
              }`}
            >
              {gentlePressure ? 'Gentle Digital Pressure: Applied' : 'Apply Gentle Digital Pressure'}
            </button>
            <span className="font-mono-tabular text-xs font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">
              Lateral: {specs.lateralMm} mm · Protrusive: {specs.protrusiveMm} mm
            </span>
          </div>
        </div>

        <div className="space-y-3 lg:col-span-6">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ['normal', 'Normal'],
                ['mpd', 'Myofascial Pain'],
                ['addwor', 'Closed Lock'],
                ['intracapsular', 'Intracapsular Ankylosis'],
                ['extracapsular', 'Extracapsular Ankylosis'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setProfile(id)}
                className={`min-h-[38px] rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                  profile === id
                    ? 'border-[#C9A24B] bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                    : 'border-[#E6E8EC] bg-[#FAF8F3] text-[#0B1F4D] dark:border-[#1E356D] dark:bg-[#081638] dark:text-[#FAF8F3]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="rounded-lg border border-[#E6E8EC] bg-[#FAF8F3] p-4 text-xs space-y-2 dark:border-[#1E356D] dark:bg-[#081638]">
            <div className="font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">{specs.name}</div>
            <p className="text-[#334155] dark:text-[#CBD5E1]">{specs.summary}</p>
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#E6E8EC] dark:border-[#1E356D]">
              <div>
                <span className="font-semibold text-[#1B3A8C] dark:text-[#C9A24B]">Opening Path: </span>
                <span className="text-[#334155] dark:text-[#CBD5E1]">{specs.deviation}</span>
              </div>
              <div>
                <span className="font-semibold text-[#1B3A8C] dark:text-[#C9A24B]">Pain Clue: </span>
                <span className="text-[#334155] dark:text-[#CBD5E1]">{specs.painTiming}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Sandbox2DCard>
  );
};

/**
 * 2D Sandbox 18.2: DJD Three-Mechanism Injury Triad & Pseudodisk Adaptation
 */
export const Sandbox2D18DjdTriad: React.FC = () => {
  const [mechanism, setMechanism] = useState<'mechanical' | 'hypoxia' | 'neurogenic' | 'ra' | 'pseudodisk'>('hypoxia');
  const [clenchLoad, setClenchLoad] = useState(75);

  const info = {
    mechanical: {
      title: '1. Direct Mechanical Trauma',
      desc: 'Macrotrauma or excessive loading microtrauma causes molecular disruption, generating free radicals and oxidative stress that reduce local cell reparative capacity.',
    },
    hypoxia: {
      title: '2. Hypoxia-Reperfusion Injury',
      desc: 'Clenching/bruxing raises intracapsular hydrostatic pressure above capillary perfusion pressure (hypoxia). Upon release, reperfusion generates free radicals that react with hemoglobin to amplify joint damage.',
    },
    neurogenic: {
      title: '3. Neurogenic Inflammation',
      desc: 'Stretching/compression of nerve-rich retrodiscal tissue releases proinflammatory neuropeptides and cytokines (prostaglandins, leukotrienes, matrix-degrading enzymes).',
    },
    ra: {
      title: 'Systemic Rheumatoid Arthritis (Bilateral)',
      desc: 'Inflammatory synovial pannus erodes anterior & posterior condyles ("small pointed condyle in large fossa"), causing bilateral loss of ramus height and anterior open-bite.',
    },
    pseudodisk: {
      title: 'Pseudodisk Adaptation (Closed Lock Recovery)',
      desc: 'Posterior attachment tissue undergoes fibrous adaptation, serving as functional interpositioning tissue between condyle and fossa to restore opening without surgery.',
    },
  }[mechanism];

  return (
    <Sandbox2DCard
      indexLabel="Sandbox 18.2"
      title="TMJ Degenerative Injury Mechanisms & Pseudodisk Adaptation"
      subtitle="Explore the three mechanisms of DJD (mechanical trauma, hypoxia-reperfusion, neurogenic inflammation), RA bilateral pannus, and natural pseudodisk healing."
    >
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-lg border border-[#E6E8EC] bg-[#FAF8F3] p-4 dark:border-[#1E356D] dark:bg-[#081638] lg:col-span-6">
          <svg viewBox="0 0 400 185" className="w-full" role="img" aria-label="TMJ hydrostatic perfusion vs injury triad diagram">
            {/* Capsule pressure bar vs capillary perfusion */}
            <rect x="24" y="22" width="352" height="62" rx="8" fill="#FFFFFF" stroke="#E6E8EC" />
            <text x="36" y="41" className="fill-[#0B1F4D] text-[11px] font-bold">
              Intracapsular Hydrostatic Pressure vs Perfusion Threshold
            </text>
            <rect x="36" y="52" width="320" height="14" rx="7" fill="#E6E8EC" />
            <rect
              x="36"
              y="52"
              width={Math.round((clenchLoad / 100) * 320)}
              height="14"
              rx="7"
              fill={clenchLoad > 55 ? '#DC2626' : '#1B3A8C'}
            />
            <line x1={36 + 0.55 * 320} y1="47" x2={36 + 0.55 * 320} y2="71" stroke="#C9A24B" strokeWidth="2.5" />
            <text x={36 + 0.55 * 320} y="80" textAnchor="middle" className="fill-[#9A7627] text-[9px] font-semibold">
              Capillary Perfusion Limit
            </text>

            {/* Triad Nodes */}
            <g transform="translate(24, 98)">
              <rect x="0" y="0" width="110" height="68" rx="8" fill={mechanism === 'mechanical' ? '#1B3A8C' : '#FFFFFF'} stroke="#C9A24B" />
              <text x="55" y="28" textAnchor="middle" className={`text-[10px] font-bold ${mechanism === 'mechanical' ? 'fill-white' : 'fill-[#0B1F4D]'}`}>
                Mechanical
              </text>
              <text x="55" y="44" textAnchor="middle" className={`text-[9px] ${mechanism === 'mechanical' ? 'fill-[#E6E8EC]' : 'fill-[#475569]'}`}>
                Microtrauma + ROS
              </text>

              <rect x="121" y="0" width="110" height="68" rx="8" fill={mechanism === 'hypoxia' ? '#1B3A8C' : '#FFFFFF'} stroke="#C9A24B" />
              <text x="176" y="28" textAnchor="middle" className={`text-[10px] font-bold ${mechanism === 'hypoxia' ? 'fill-white' : 'fill-[#0B1F4D]'}`}>
                Hypoxia-Reperf.
              </text>
              <text x="176" y="44" textAnchor="middle" className={`text-[9px] ${mechanism === 'hypoxia' ? 'fill-[#E6E8EC]' : 'fill-[#475569]'}`}>
                {clenchLoad > 55 ? 'HYPOXIA ACTIVE' : 'Perfused'}
              </text>

              <rect x="242" y="0" width="110" height="68" rx="8" fill={mechanism === 'neurogenic' ? '#1B3A8C' : '#FFFFFF'} stroke="#C9A24B" />
              <text x="297" y="28" textAnchor="middle" className={`text-[10px] font-bold ${mechanism === 'neurogenic' ? 'fill-white' : 'fill-[#0B1F4D]'}`}>
                Neurogenic
              </text>
              <text x="297" y="44" textAnchor="middle" className={`text-[9px] ${mechanism === 'neurogenic' ? 'fill-[#E6E8EC]' : 'fill-[#475569]'}`}>
                PGs / LTs / MMPs
              </text>
            </g>
          </svg>

          <label className="mt-2 flex flex-col gap-1 text-xs font-medium text-[#0B1F4D] dark:text-[#FAF8F3]">
            <div className="flex justify-between">
              <span>Clenching / Bruxing Hydrostatic Load</span>
              <span className="font-mono-tabular text-[#1B3A8C] dark:text-[#C9A24B]">
                {clenchLoad}% {clenchLoad > 55 ? '(Exceeds Perfusion → Hypoxia)' : '(Normal Perfusion)'}
              </span>
            </div>
            <input
              type="range"
              min={10}
              max={100}
              value={clenchLoad}
              onChange={(e) => setClenchLoad(Number(e.target.value))}
              className="pd-slider w-full"
            />
          </label>
        </div>

        <div className="space-y-3 lg:col-span-6">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ['mechanical', 'Mechanical'],
                ['hypoxia', 'Hypoxia-Reperfusion'],
                ['neurogenic', 'Neurogenic'],
                ['ra', 'Rheumatoid Arthritis'],
                ['pseudodisk', 'Pseudodisk Healing'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setMechanism(id)}
                className={`min-h-[38px] rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                  mechanism === id
                    ? 'border-[#C9A24B] bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                    : 'border-[#E6E8EC] bg-[#FAF8F3] text-[#0B1F4D] dark:border-[#1E356D] dark:bg-[#081638] dark:text-[#FAF8F3]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="rounded-lg border border-[#E6E8EC] bg-[#FAF8F3] p-4 text-xs dark:border-[#1E356D] dark:bg-[#081638]">
            <div className="font-bold text-[#1B3A8C] dark:text-[#C9A24B]">{info.title}</div>
            <p className="mt-1.5 leading-relaxed text-[#334155] dark:text-[#CBD5E1]">{info.desc}</p>
            <p className="mt-2 text-[11px] text-[#64748B] dark:text-[#94A3B8]">
              Note: 10–20% of TMD patients show psychiatric comorbidity (anxiety/depression), warranting holistic assessment.
            </p>
          </div>
        </div>
      </div>
    </Sandbox2DCard>
  );
};

/**
 * 2D Sandbox 18.3: Noninvasive Splints, Pharmacotherapy & Stepwise Ladder
 */
export const Sandbox2D18TherapyPlanner: React.FC = () => {
  const [splint, setSplint] = useState<'stabilization' | 'repositioning' | 'soft'>('stabilization');
  const [drug, setDrug] = useState<'nsaids' | 'narcotics' | 'relaxants' | 'tca' | 'botox'>('nsaids');

  const splintInfo = {
    stabilization: { name: 'Stabilization Splint', desc: 'Hard acrylic with full coverage of maxillary/mandibular dentition in centric occlusion; unloads condyle & disk.' },
    repositioning: { name: 'Repositioning Splint', desc: 'Hard acrylic with inclines guiding mandible into a more anterior position.' },
    soft: { name: 'Soft Splint', desc: 'Pliable, inexpensive material; functions similarly to disengage condylar head from fossa & disk.' },
  }[splint];

  const drugInfo = {
    nsaids: { name: 'NSAIDs (Ibuprofen, Naproxen)', rule: 'Time-regulated schedule (NOT pain-dependent) for minimum 7–14 days before tapering; non-addictive.' },
    narcotics: { name: 'Narcotic Analgesics (e.g. Acetaminophen + Hydrocodone/Oxycodone)', rule: 'Restricted to short-term severe acute/post-op pain ONLY (max 10 days–2 weeks) due to sedation & addiction risk.' },
    relaxants: { name: 'Muscle Relaxants (Diazepam, Cyclobenzaprine)', rule: 'Controls dystonia/hyperactivity; lowest effective dose for short periods (10 days–2 weeks).' },
    tca: { name: 'Low-Dose Tricyclic Antidepressants (Amitriptyline)', rule: '10–25 mg at bedtime; inhibits serotonin/norepinephrine reuptake, improves sleep, reduces nocturnal bruxism.' },
    botox: { name: 'Botulinum Toxin (Botox)', rule: 'Inhibits ACh release at neuromuscular junction in very low local doses; temporary effect (several months), repeat as needed.' },
  }[drug];

  return (
    <Sandbox2DCard
      indexLabel="Sandbox 18.3"
      title="Reversible Splint Mechanics & Pharmacotherapy Regimen Planner"
      subtitle="Compare occlusal splint designs and evidence-based dosing schedules for nonsurgical TMD care before considering invasive escalation."
    >
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-lg border border-[#E6E8EC] bg-[#FAF8F3] p-4 dark:border-[#1E356D] dark:bg-[#081638]">
          <div className="text-xs font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">Occlusal Splint Designs</div>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {(['stabilization', 'repositioning', 'soft'] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSplint(s)}
                className={`min-h-[36px] rounded-md border px-3 py-1 text-xs font-semibold capitalize ${
                  splint === s
                    ? 'border-[#C9A24B] bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                    : 'border-[#E6E8EC] bg-white text-[#0B1F4D] dark:border-[#1E356D] dark:bg-[#0B1F4D] dark:text-[#FAF8F3]'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
          <div className="mt-3 rounded-md border border-[#E6E8EC] bg-white p-3.5 text-xs dark:border-[#1E356D] dark:bg-[#0B1F4D]">
            <div className="font-bold text-[#1B3A8C] dark:text-[#C9A24B]">{splintInfo.name}</div>
            <p className="mt-1 text-[#334155] dark:text-[#CBD5E1]">{splintInfo.desc}</p>
          </div>
          <div className="mt-3 text-[11px] text-[#475569] dark:text-[#CBD5E1]">
            <strong>Adjunctive Physical Therapy:</strong> Exercise therapy (ROM stretching), dry/moist heat or cold in 20-min intervals, and weekly acupuncture (6 wks).
          </div>
        </div>

        <div className="rounded-lg border border-[#E6E8EC] bg-[#FAF8F3] p-4 dark:border-[#1E356D] dark:bg-[#081638]">
          <div className="text-xs font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">Pharmacotherapy Dosing & Safety Rules</div>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {(
              [
                ['nsaids', 'NSAIDs'],
                ['narcotics', 'Narcotics'],
                ['relaxants', 'Muscle Relaxants'],
                ['tca', 'Amitriptyline'],
                ['botox', 'Botox'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setDrug(id)}
                className={`min-h-[36px] rounded-md border px-2.5 py-1 text-xs font-semibold ${
                  drug === id
                    ? 'border-[#C9A24B] bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                    : 'border-[#E6E8EC] bg-white text-[#0B1F4D] dark:border-[#1E356D] dark:bg-[#0B1F4D] dark:text-[#FAF8F3]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="mt-3 rounded-md border border-[#E6E8EC] bg-white p-3.5 text-xs dark:border-[#1E356D] dark:bg-[#0B1F4D]">
            <div className="font-bold text-[#1B3A8C] dark:text-[#C9A24B]">{drugInfo.name}</div>
            <p className="mt-1 text-[#334155] dark:text-[#CBD5E1]">{drugInfo.rule}</p>
          </div>
        </div>
      </div>
    </Sandbox2DCard>
  );
};
