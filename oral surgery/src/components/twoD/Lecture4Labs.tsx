import React, { useState } from 'react';
import { ScanLine, AlertTriangle, CheckCircle2, Clock } from 'lucide-react';

// 4.1: Mandibular Classification & Pathognomonic Signs Matrix
export const MandibularClassificationLab: React.FC = () => {
  const [fracType, setFracType] = useState<
    'simple' | 'compound' | 'comminuted' | 'greenstick' | 'pathologic' | 'complicated'
  >('compound');

  const details = {
    simple: {
      title: 'Simple (Closed) Fracture',
      desc: 'Linear bone break with intact skin and oral mucosa (e.g., closed subcondylar or ramus fracture).',
      sign: 'Localized tenderness, step or malocclusion without oral mucosal tear.',
    },
    compound: {
      title: 'Compound (Open) Fracture',
      desc: 'Communicates with external environment via oral mucosa, periodontal ligament space, or skin.',
      sign: 'Tooth-bearing mandibular fractures are nearly ALWAYS compound via PDL! Sublingual hematoma (Coleman’s sign) is pathognomonic of body/symphyseal disruption.',
    },
    comminuted: {
      title: 'Comminuted Fracture',
      desc: 'High-energy impact shatters bone into multiple small fragments (RTA / gunshot).',
      sign: 'Requires load-bearing rigid reconstruction plate or external fixation rather than simple lag screws.',
    },
    greenstick: {
      title: 'Greenstick (Incomplete) Fracture',
      desc: 'Occurs in children due to resilient elastic bone: one cortex fractures while the opposite bends.',
      sign: 'Minimal displacement; heals rapidly (~1 wk stable, ~3 wks united).',
    },
    pathologic: {
      title: 'Pathologic Fracture',
      desc: 'Spontaneous or minimal-trauma fracture through bone weakened by osteomyelitis, cyst, tumor, or severe atrophy (<5–8 mm).',
      sign: 'Look for underlying radiolucency or systemic pathology before rigid plating.',
    },
    complicated: {
      title: 'Complicated (Complex) Fracture',
      desc: 'Involves direct injury to adjacent neurovascular or anatomical structures (IAN canal, facial artery, ear canal).',
      sign: 'Lower lip numbness (V3 mental paresthesia), profuse hemorrhage, or bleeding from anterior EAM wall (condylar trauma vs. petrous CSF otorrhea).',
    },
  };

  return (
    <div className="rounded-xl border border-[#D5D9E2] dark:border-[#1E356B] bg-white dark:bg-[#0D1B3E] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E6E8EC] dark:border-[#1E356B]">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-[#1B3A8C] dark:text-[#C9A24B]">
            2D Lab 4.1 · Mandibular Classification & Clinical Red Flags
          </div>
          <h4 className="text-base font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
            Mandibular Classification & Pathognomonic Signs Matrix
          </h4>
        </div>
        <span className="font-mono-tabular text-xs font-semibold text-[#1B3A8C] dark:text-[#C9A24B]">
          2nd Most Common Facial Fracture
        </span>
      </div>

      <div className="flex flex-wrap gap-1.5 mt-4">
        {(Object.keys(details) as (keyof typeof details)[]).map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => setFracType(k)}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
              fracType === k
                ? 'bg-[#0B1F4D] dark:bg-[#1B3A8C] text-[#FAF8F3] border-[#C9A24B]'
                : 'bg-[#FAF8F3] dark:bg-[#122350] text-[#0B1F4D] dark:text-[#E6E8EC] border-[#D5D9E2] dark:border-[#1E356B]'
            }`}
          >
            {details[k].title.split(' ')[0]}
          </button>
        ))}
      </div>

      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
        <div className="rounded-lg bg-[#FAF8F3] dark:bg-[#122350] border border-[#E6E8EC] dark:border-[#1E356B] p-3.5">
          <div className="font-bold text-[#1B3A8C] dark:text-[#C9A24B] mb-1">{details[fracType].title}</div>
          <p className="text-[#0B1F4D] dark:text-[#E6E8EC] leading-relaxed">{details[fracType].desc}</p>
        </div>
        <div className="rounded-lg bg-[#0B1F4D] text-[#FAF8F3] p-3.5">
          <div className="font-bold text-[#C9A24B] mb-1">Pathognomonic & Clinical Signs</div>
          <p className="text-[#E6E8EC] leading-relaxed">{details[fracType].sign}</p>
        </div>
      </div>
    </div>
  );
};

// 4.2: Trauma Radiology Projection Lab (OPG, PA, 30° Townes, Reverse Townes)
export const MandibleRadiologyLab: React.FC = () => {
  const [view, setView] = useState<'opg' | 'pa' | 'townes' | 'occlusal'>('opg');

  const views = {
    opg: {
      title: 'Orthopantomogram (OPG / Panoramic)',
      angle: 'Rotational full-arch view',
      bestFor: 'First-line screen for body, angle, ramus, coronoid, condyle & teeth in fracture line.',
      limitation: 'Does NOT show mediolateral displacement (must pair at 90° with PA mandible). Symphysis obscured by cervical spine shadow.',
    },
    pa: {
      title: 'PA (Posteroanterior) Mandible',
      angle: '90° perpendicular to OPG',
      bestFor: 'Visualizes mediolateral displacement of body, angle, and ramus fractures.',
      limitation: 'Condylar heads partially superimposed by mastoid/skull base.',
    },
    townes: {
      title: '30° Townes / Reverse Townes View',
      angle: '30° cranio-caudal angulation',
      bestFor: 'Gold-standard plain radiograph for mediolateral condylar neck & subcondylar displacement.',
      limitation: 'Requires careful alignment; CT axial/coronal preferred if available.',
    },
    occlusal: {
      title: 'Lower Standard Occlusal View',
      angle: '90° inferior-superior to mandibular plane',
      bestFor: 'Clears the anterior symphysis/parasymphysis free from vertebral spine superimposition & detects lingual/buccal cortex splay.',
      limitation: 'Restricted to anterior mandible only.',
    },
  };

  return (
    <div className="rounded-xl border border-[#D5D9E2] dark:border-[#1E356B] bg-white dark:bg-[#0D1B3E] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E6E8EC] dark:border-[#1E356B]">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-[#1B3A8C] dark:text-[#C9A24B]">
            2D Lab 4.2 · Two Right-Angle Views Principle
          </div>
          <h4 className="text-base font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
            Trauma Radiology Projection Lab (OPG, PA, 30° Townes & Occlusal)
          </h4>
        </div>
        <ScanLine className="w-4 h-4 text-[#C9A24B]" />
      </div>

      <div className="flex flex-wrap gap-1.5 mt-4">
        {(Object.keys(views) as (keyof typeof views)[]).map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => setView(k)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
              view === k
                ? 'bg-[#1B3A8C] text-white border-[#1B3A8C] dark:border-[#C9A24B]'
                : 'bg-[#FAF8F3] dark:bg-[#122350] text-[#0B1F4D] dark:text-[#E6E8EC] border-[#D5D9E2] dark:border-[#1E356B]'
            }`}
          >
            {views[k].title.split('(')[0].trim()}
          </button>
        ))}
      </div>

      <div className="mt-4 grid grid-cols-1 md:grid-cols-12 gap-4 items-center rounded-xl bg-[#0B1F4D] p-4 text-[#FAF8F3]">
        <div className="md:col-span-5">
          <svg viewBox="0 0 220 140" className="w-full rounded bg-[#07112b] border border-[#1B3A8C]">
            {view === 'opg' && (
              <path d="M25,40 Q110,120 195,40" fill="none" stroke="#93C5FD" strokeWidth="14" opacity="0.6" />
            )}
            {view === 'pa' && (
              <path d="M55,35 L55,95 Q110,125 165,95 L165,35" fill="none" stroke="#93C5FD" strokeWidth="12" opacity="0.7" />
            )}
            {view === 'townes' && (
              <g stroke="#C9A24B" strokeWidth="2.5" fill="none">
                <circle cx="58" cy="55" r="14" />
                <circle cx="162" cy="55" r="14" />
                <line x1="162" y1="55" x2="146" y2="95" stroke="#EF4444" strokeWidth="3" />
              </g>
            )}
            {view === 'occlusal' && (
              <path d="M55,110 Q110,20 165,110" fill="none" stroke="#93C5FD" strokeWidth="14" opacity="0.7" />
            )}
            <text x="12" y="20" fill="#C9A24B" fontSize="9" fontWeight="700">{views[view].angle}</text>
          </svg>
        </div>
        <div className="md:col-span-7 text-xs space-y-2">
          <div className="font-bold text-sm text-[#C9A24B]">{views[view].title}</div>
          <p className="text-[#FAF8F3]"><strong>Best Used For:</strong> {views[view].bestFor}</p>
          <p className="text-[#E6E8EC]"><strong>Blind Spot / Pitfall:</strong> {views[view].limitation}</p>
        </div>
      </div>
    </div>
  );
};

// 4.3: Teeth in the Fracture Line Decision Engine (7 Absolute vs. 3 Relative)
export const TeethInFractureLab: React.FC = () => {
  const [selectedIds, setSelectedIds] = useState<string[]>(['crown_frac']);

  const criteria: { id: string; label: string; type: 'absolute' | 'relative' }[] = [
    { id: 'long_frac', label: 'Longitudinal root fracture', type: 'absolute' },
    { id: 'gross_mob', label: 'Gross tooth mobility / dislocation from socket', type: 'absolute' },
    { id: 'periapical', label: 'Periapical pathology or advanced periodontitis', type: 'absolute' },
    { id: 'prevents_red', label: 'Tooth physically prevents reduction of bone fragments', type: 'absolute' },
    { id: 'necrotic', label: 'Infected fracture site or non-vital necrotic pulp', type: 'absolute' },
    { id: 'partially_imp', label: 'Partially erupted tooth with pericoronitis', type: 'absolute' },
    { id: 'non_restorable', label: 'Severely carious / non-restorable crown', type: 'absolute' },
    { id: 'crown_frac', label: 'Minor crown fracture without pulp exposure (Relative)', type: 'relative' },
    { id: 'delayed_pres', label: 'Delayed presentation (>48–72h) without acute abscess (Relative)', type: 'relative' },
    { id: 'stabilizer', label: 'Posterior molar needed to prevent upward proximal shift (Relative)', type: 'relative' },
  ];

  const hasAbsolute = criteria.some((c) => selectedIds.includes(c.id) && c.type === 'absolute');
  const hasRelative = criteria.some((c) => selectedIds.includes(c.id) && c.type === 'relative');

  const toggle = (id: string) =>
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  return (
    <div className="rounded-xl border border-[#D5D9E2] dark:border-[#1E356B] bg-white dark:bg-[#0D1B3E] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E6E8EC] dark:border-[#1E356B]">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-[#1B3A8C] dark:text-[#C9A24B]">
            2D Lab 4.3 · Extraction vs. Retention Criteria
          </div>
          <h4 className="text-base font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
            Teeth in the Fracture Line Decision Engine (7 Absolute vs. 3 Relative)
          </h4>
        </div>
        <span className="font-mono-tabular text-xs font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
          Mandatory 1-Year Vitality Follow-Up
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 mt-4">
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs">
          {criteria.map((c) => {
            const checked = selectedIds.includes(c.id);
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => toggle(c.id)}
                className={`text-left px-2.5 py-2 rounded-lg border transition-colors ${
                  checked
                    ? c.type === 'absolute'
                      ? 'bg-red-50 dark:bg-red-950/50 border-red-400 dark:border-red-500 text-red-900 dark:text-red-100 font-semibold'
                      : 'bg-amber-50 dark:bg-amber-950/50 border-amber-400 dark:border-amber-500 text-amber-900 dark:text-amber-100 font-semibold'
                    : 'bg-[#FAF8F3] dark:bg-[#122350] border-[#D5D9E2] dark:border-[#1E356B] text-[#0B1F4D] dark:text-[#E6E8EC]'
                }`}
              >
                {checked ? '☑ ' : '☐ '}
                {c.label}
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-5 rounded-xl bg-[#FAF8F3] dark:bg-[#122350] border border-[#E6E8EC] dark:border-[#1E356B] p-4 flex flex-col justify-between text-xs">
          <div>
            <div className="flex items-center gap-2 font-bold text-sm text-[#0B1F4D] dark:text-[#FAF8F3]">
              {hasAbsolute ? (
                <>
                  <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400" />
                  <span className="text-red-700 dark:text-red-300">EXTRACT Tooth in Fracture Line</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                  <span className="text-emerald-800 dark:text-emerald-300">
                    {hasRelative ? 'RETAIN Temporarily / Selective RCT' : 'RETAIN & Monitor 1 Year'}
                  </span>
                </>
              )}
            </div>
            <p className="mt-2 text-[#334155] dark:text-[#CBD5E1] leading-relaxed">
              {hasAbsolute
                ? 'One or more Absolute Extraction indications present. Retaining this tooth risks non-union, infection, or malocclusion.'
                : hasRelative
                ? 'Relative indication only: tooth may be temporarily kept as an occlusal stop to stabilize the proximal fragment during reduction/IMF, then re-evaluated.'
                : 'No contraindications selected: intact retained teeth in the fracture line help stabilize occlusion and require clinical/radiographic vitality checks for at least 1 year.'}
            </p>
          </div>
          <div className="mt-3 pt-2 border-t border-[#D5D9E2] dark:border-[#1E356B] text-[11px] text-[#475569] dark:text-[#94A3B8]">
            Even retained asymptomatic teeth in a fracture line may lose neurovascular supply and need delayed root canal therapy.
          </div>
        </div>
      </div>
    </div>
  );
};

// 4.4: Immobilization Period Calculator & Union Complications Comparator
export const ImmobilizationCalculatorLab: React.FC = () => {
  const [age40Plus, setAge40Plus] = useState(false);
  const [toothInLine, setToothInLine] = useState(true);
  const [smoker, setSmoker] = useState(false);
  const [comminutedMobile, setComminutedMobile] = useState(false);
  const [malnutritionAlcohol, setMalnutritionAlcohol] = useState(false);
  const [isPediatric, setIsPediatric] = useState(false);

  const modifiers = [age40Plus, toothInLine, smoker, comminutedMobile, malnutritionAlcohol].filter(
    Boolean
  ).length;
  const minWeeks = isPediatric ? 1 : 3 + modifiers * 1;
  const maxWeeks = isPediatric ? 3 : 3 + modifiers * 2;

  return (
    <div className="rounded-xl border border-[#D5D9E2] dark:border-[#1E356B] bg-white dark:bg-[#0D1B3E] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E6E8EC] dark:border-[#1E356B]">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-[#1B3A8C] dark:text-[#C9A24B]">
            2D Lab 4.4 · Closed IMF Duration & Healing Modifiers
          </div>
          <h4 className="text-base font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
            Immobilization Period Calculator & Union Complications Comparator
          </h4>
        </div>
        <Clock className="w-4 h-4 text-[#C9A24B]" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 mt-4 items-center">
        <div className="md:col-span-7 space-y-2 text-xs">
          <label className="flex items-center gap-2 font-semibold text-[#1B3A8C] dark:text-[#C9A24B] cursor-pointer">
            <input
              type="checkbox"
              checked={isPediatric}
              onChange={(e) => setIsPediatric(e.target.checked)}
              className="accent-[#1B3A8C] dark:accent-[#C9A24B]"
            />
            <span>Pediatric Patient (Resilient bone: 1 wk stable / 3 wks united)</span>
          </label>
          {!isPediatric && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1">
              {[
                ['Tooth in fracture line (+1–2 wks)', toothInLine, setToothInLine],
                ['Patient age ≥ 40 years (+1–2 wks)', age40Plus, setAge40Plus],
                ['Smoker (+1–2 wks)', smoker, setSmoker],
                ['Grossly mobile / comminuted (+1–2 wks)', comminutedMobile, setComminutedMobile],
                ['Alcoholic / Malnutrition (+1–2 wks)', malnutritionAlcohol, setMalnutritionAlcohol],
              ].map(([lbl, state, setter]) => (
                <label
                  key={lbl as string}
                  className="flex items-center gap-2 px-2.5 py-1.5 rounded bg-[#FAF8F3] dark:bg-[#122350] border border-[#D5D9E2] dark:border-[#1E356B] text-[#0B1F4D] dark:text-[#E6E8EC] cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={state as boolean}
                    onChange={(e) => (setter as React.Dispatch<React.SetStateAction<boolean>>)(e.target.checked)}
                    className="accent-[#1B3A8C] dark:accent-[#C9A24B]"
                  />
                  <span>{lbl as string}</span>
                </label>
              ))}
            </div>
          )}
        </div>

        <div className="md:col-span-5 rounded-xl bg-[#0B1F4D] text-[#FAF8F3] p-4 space-y-2 text-xs">
          <div className="text-[#C9A24B] font-semibold uppercase tracking-wide text-[11px]">
            Estimated IMF / Union Window
          </div>
          <div className="font-mono-tabular text-2xl font-bold">
            {minWeeks === maxWeeks ? `${minWeeks} Weeks` : `${minWeeks}–${maxWeeks} Weeks`}
          </div>
          <p className="text-[#E6E8EC] leading-relaxed">
            {isPediatric
              ? 'Children heal rapidly; avoid prolonged IMF and use lower-border wires/resorbable plates if ORIF is needed.'
              : 'Healthy young adult baseline = 3 weeks; add 1–2 weeks per healing-impairing factor. Condylar fractures: max 10–21 days IMF to prevent TMJ ankylosis.'}
          </p>
        </div>
      </div>
    </div>
  );
};
