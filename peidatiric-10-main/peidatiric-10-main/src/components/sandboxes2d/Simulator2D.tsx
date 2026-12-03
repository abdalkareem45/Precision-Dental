import React, { useEffect, useState } from 'react';
import { RotateCcw, AlertCircle, Activity } from 'lucide-react';
import type { Sandbox2DSimulator } from '../../types/lecture';

interface Simulator2DProps {
  config: Sandbox2DSimulator;
}

export const Simulator2D: React.FC<Simulator2DProps> = ({ config }) => {
  const [paramA, setParamA] = useState<number>(20);
  const [paramB, setParamB] = useState<number>(36);
  const [selectedChoice, setSelectedChoice] = useState<string>('opt1');

  useEffect(() => {
    switch (config.simulatorKind) {
      case 'sedation-dose-reference':
        setParamA(20); // kg
        setSelectedChoice('hydroxyzine');
        break;
      case 'npo-route-kinetics':
        setParamA(36); // age months
        setSelectedChoice('oral');
        break;
      case 'water-fluoride-calculator':
        setParamA(0.4); // ppm
        setParamB(48); // age months
        break;
      case 'bitewing-cej-pigo-ruler':
        setParamA(2.4); // mm CEJ
        setParamB(40); // % crown PIGO
        break;
      case 'papillon-lefevre-timeline':
        setParamA(24); // months
        break;
      case 'age-behavior-timeline':
        setParamA(4); // age years
        break;
      case 'home-restraint-timer':
        setParamA(25); // seconds
        setParamB(4); // age years
        break;
      case 'plaque-hsv-timeline':
        setParamA(4.5); // plaque hours
        setParamB(7); // HSV days
        break;
      case 'diagnostic-cutoff-meter':
        setParamA(50); // KHN or signal
        setSelectedChoice('smartprep');
        break;
      case 'niti-flex-oraverse-timer':
        setParamA(35); // canal curvature deg
        setParamB(25); // weight kg
        break;
      case 'bulkfill-sdf-tact-meter':
        setParamA(4); // mm increment
        setParamB(8); // TACT radiographs
        break;
      default:
        setParamA(3);
        setParamB(50);
        setSelectedChoice('opt1');
    }
  }, [config]);

  const handleReset = () => {
    if (config.simulatorKind === 'sedation-dose-reference') {
      setParamA(20);
      setSelectedChoice('hydroxyzine');
    } else if (config.simulatorKind === 'npo-route-kinetics') {
      setParamA(36);
      setSelectedChoice('oral');
    } else if (config.simulatorKind === 'water-fluoride-calculator') {
      setParamA(0.4);
      setParamB(48);
    } else if (config.simulatorKind === 'bitewing-cej-pigo-ruler') {
      setParamA(2.4);
      setParamB(40);
    } else if (config.simulatorKind === 'papillon-lefevre-timeline') {
      setParamA(24);
    } else if (config.simulatorKind === 'age-behavior-timeline') {
      setParamA(4);
    } else if (config.simulatorKind === 'home-restraint-timer') {
      setParamA(25);
      setParamB(4);
    } else if (config.simulatorKind === 'plaque-hsv-timeline') {
      setParamA(4.5);
      setParamB(7);
    } else if (config.simulatorKind === 'diagnostic-cutoff-meter') {
      setParamA(50);
      setSelectedChoice('smartprep');
    } else if (config.simulatorKind === 'niti-flex-oraverse-timer') {
      setParamA(35);
      setParamB(25);
    } else if (config.simulatorKind === 'bulkfill-sdf-tact-meter') {
      setParamA(4);
      setParamB(8);
    } else {
      setParamA(3);
      setParamB(50);
    }
  };

  const renderSimulatorBody = () => {
    switch (config.simulatorKind) {
      case 'sedation-dose-reference': {
        const wt = Math.min(45, Math.max(8, paramA));
        const agents: Record<
          string,
          {
            name: string;
            minMgKg: number;
            maxMgKg: number;
            ceilingMg: number | null;
            note: string;
          }
        > = {
          hydroxyzine: {
            name: 'Hydroxyzine (Atarax / Vistaril) Oral/IM',
            minMgKg: 0.5,
            maxMgKg: 1.0,
            ceilingMg: null,
            note: 'Onset 15–30 min, peak 2 hr, t½ 3 hr. Never inject SC or IV (tissue necrosis & hemolysis).',
          },
          midazolamOral: {
            name: 'Midazolam Oral (0.03–0.75 mg/kg)',
            minMgKg: 0.03,
            maxMgKg: 0.75,
            ceilingMg: null,
            note: 'Emergency kit MUST stock Flumazenil reversal agent. Watch respiratory depression if combined with narcotics.',
          },
          midazolamIvIm: {
            name: 'Midazolam IV / IM (0.05–0.1 mg/kg)',
            minMgKg: 0.05,
            maxMgKg: 0.1,
            ceilingMg: null,
            note: 'IV onset 3–5 min, recovery 2–6 hr; t½ 1–4 hr. Keep airway rescue ready.',
          },
          chloral: {
            name: 'Chloral Hydrate (25–50 mg/kg, Max 1 g)',
            minMgKg: 25,
            maxMgKg: 50,
            ceilingMg: 1000,
            note: 'CAUTION: Not recommended broadly; Max 1,000 mg (1 g) total. Cardiac arrhythmia risk; no longer US commercial.',
          },
          meperidine: {
            name: 'Meperidine / Demerol (1.0–2.2 mg/kg, Max 100 mg)',
            minMgKg: 1.0,
            maxMgKg: 2.2,
            ceilingMg: 100,
            note: 'Max 100 mg alone OR 50 mg with CNS depressants. Contraindicated in hepatic, renal, or seizure disorders (normeperidine!).',
          },
        };
        const ag = agents[selectedChoice] ?? agents.hydroxyzine;
        const rawLow = wt * ag.minMgKg;
        const rawHigh = wt * ag.maxMgKg;
        const capLow = ag.ceilingMg ? Math.min(rawLow, ag.ceilingMg) : rawLow;
        const capHigh = ag.ceilingMg ? Math.min(rawHigh, ag.ceilingMg) : rawHigh;
        const capped = ag.ceilingMg !== null && rawHigh > ag.ceilingMg;

        return (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-1.5">
              {Object.entries(agents).map(([id, obj]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setSelectedChoice(id)}
                  className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
                    selectedChoice === id
                      ? 'border-[#C9A24B] bg-[#1B3A8C] text-white'
                      : 'border-[#E6E8EC] bg-[#FAF8F3] text-[#0B1F4D] dark:border-[#1B3A8C]/40 dark:bg-[#07122B] dark:text-[#E6E8EC]'
                  }`}
                >
                  {obj.name.split('(')[0].trim()}
                </button>
              ))}
            </div>

            <div>
              <div className="flex justify-between text-xs font-bold">
                <label htmlFor={`sim-wt-${config.id}`}>Child Weight (8–45 kg)</label>
                <span className="font-mono-num text-[#1B3A8C] dark:text-[#D8B45A]">
                  {wt} kg
                </span>
              </div>
              <input
                id={`sim-wt-${config.id}`}
                type="range"
                min={8}
                max={45}
                step={1}
                value={wt}
                onChange={(e) => setParamA(Number(e.target.value))}
                className="pd-slider mt-1.5 w-full"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-lg bg-[#FAF8F3] p-3 dark:bg-[#07122B]">
                <span className="text-[11px] font-bold text-[#1B3A8C] uppercase dark:text-[#D8B45A]">
                  PDF Weight Range
                </span>
                <p className="font-mono-num mt-1 text-base font-extrabold">
                  {capLow.toFixed(1)} – {capHigh.toFixed(1)} mg
                </p>
              </div>
              <div className="rounded-lg bg-[#FAF8F3] p-3 dark:bg-[#07122B]">
                <span className="text-[11px] font-bold text-[#1B3A8C] uppercase dark:text-[#D8B45A]">
                  Unit Rule
                </span>
                <p className="font-mono-num mt-1 text-sm font-bold">
                  {ag.minMgKg}–{ag.maxMgKg} mg/kg
                </p>
              </div>
              <div className="rounded-lg bg-[#FAF8F3] p-3 dark:bg-[#07122B]">
                <span className="text-[11px] font-bold text-[#1B3A8C] uppercase dark:text-[#D8B45A]">
                  Ceiling Status
                </span>
                <p
                  className={`font-mono-num mt-1 text-sm font-bold ${
                    capped ? 'text-amber-600 dark:text-amber-400' : 'text-emerald-700 dark:text-emerald-400'
                  }`}
                >
                  {ag.ceilingMg
                    ? capped
                      ? `CAPPED AT ${ag.ceilingMg} mg`
                      : `Max ${ag.ceilingMg} mg`
                    : 'Monitor Patient Response'}
                </p>
              </div>
            </div>
            <p className="text-xs text-[#0B1F4D]/80 dark:text-[#E6E8EC]/80">
              {ag.note}
            </p>
          </div>
        );
      }

      case 'npo-route-kinetics': {
        const ageMo = paramA;
        const milkFasting = ageMo < 36 ? '6 hours' : '6–8 hours';
        const routes: Record<
          string,
          { label: string; onset: string; peak: string; titration: string; recovery: string; pctBar: number }
        > = {
          oral: {
            label: 'Oral (Enteral)',
            onset: '30 min',
            peak: '60 min',
            titration: 'Not possible',
            recovery: 'Incomplete after 2–3 hrs (Escort required)',
            pctBar: 25,
          },
          im: {
            label: 'Intramuscular (IM)',
            onset: '5–10 min',
            peak: '30 min',
            titration: 'Not possible',
            recovery: 'Not complete (Escort required)',
            pctBar: 55,
          },
          inhalation: {
            label: 'Inhalation (N2O)',
            onset: '2–3 min',
            peak: '3–5 min',
            titration: 'Titration possible',
            recovery: 'Almost always complete (May discharge alone)',
            pctBar: 85,
          },
          iv: {
            label: 'Intravenous (IV)',
            onset: '20–40 sec',
            peak: '1–10 min',
            titration: 'Titration possible',
            recovery: 'Not complete (Escort required)',
            pctBar: 98,
          },
        };
        const r = routes[selectedChoice] ?? routes.oral;
        return (
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs font-bold">
                <label htmlFor={`sim-npo-${config.id}`}>Child Age for NPO Guidelines (6–144 months)</label>
                <span className="font-mono-num text-[#1B3A8C] dark:text-[#D8B45A]">
                  {ageMo} months ({(ageMo / 12).toFixed(1)} yrs)
                </span>
              </div>
              <input
                id={`sim-npo-${config.id}`}
                type="range"
                min={6}
                max={144}
                step={2}
                value={ageMo}
                onChange={(e) => setParamA(Number(e.target.value))}
                className="pd-slider mt-1.5 w-full"
              />
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <div className="rounded-lg bg-[#FAF8F3] p-3 text-xs dark:bg-[#07122B]">
                <span className="font-bold text-[#1B3A8C] dark:text-[#D8B45A]">
                  Milk / Solid Foods NPO Minimum
                </span>
                <p className="font-mono-num mt-1 text-base font-extrabold">{milkFasting}</p>
              </div>
              <div className="rounded-lg bg-[#FAF8F3] p-3 text-xs dark:bg-[#07122B]">
                <span className="font-bold text-[#1B3A8C] dark:text-[#D8B45A]">
                  Clear Liquids Up To
                </span>
                <p className="font-mono-num mt-1 text-base font-extrabold">3 hours pre-op</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {Object.entries(routes).map(([k, v]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setSelectedChoice(k)}
                  className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
                    selectedChoice === k
                      ? 'border-[#C9A24B] bg-[#1B3A8C] text-white'
                      : 'border-[#E6E8EC] bg-[#FAF8F3] text-[#0B1F4D] dark:border-[#1B3A8C]/40 dark:bg-[#07122B] dark:text-[#E6E8EC]'
                  }`}
                >
                  {v.label}
                </button>
              ))}
            </div>

            <div className="rounded-lg bg-[#FAF8F3] p-3 text-xs dark:bg-[#07122B]">
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                <div>
                  <span className="text-[10.5px] opacity-70">Onset</span>
                  <p className="font-mono-num font-bold">{r.onset}</p>
                </div>
                <div>
                  <span className="text-[10.5px] opacity-70">Peak Effect</span>
                  <p className="font-mono-num font-bold">{r.peak}</p>
                </div>
                <div>
                  <span className="text-[10.5px] opacity-70">Titration</span>
                  <p className="font-bold">{r.titration}</p>
                </div>
                <div>
                  <span className="text-[10.5px] opacity-70">Discharge Escort</span>
                  <p className="font-bold">{r.recovery}</p>
                </div>
              </div>
              <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-[#E6E8EC] dark:bg-[#1B3A8C]/40">
                <div
                  className="h-full rounded-full bg-[#C9A24B] transition-all"
                  style={{ width: `${r.pctBar}%` }}
                />
              </div>
            </div>
          </div>
        );
      }

      case 'water-fluoride-calculator': {
        const ppm = Number(paramA.toFixed(2));
        const ageM = paramB;
        const optimal = ppm >= 0.7 && ppm <= 1.0;
        const low = ppm < 0.7;
        const statusMsg = optimal
          ? 'Optimal Water Fluoride (0.7–1.0 ppm): NO systemic supplementation normally required.'
          : low
            ? 'Sub-optimal (<0.7 ppm): Document total fluoride intake & consider systemic drops/tablets/rinses per age.'
            : 'Above Optimal (>1.0 ppm): Do NOT add systemic supplements; assess dental fluorosis risk.';
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <div className="flex justify-between text-xs font-bold">
                  <label htmlFor={`sim-ppm-${config.id}`}>Drinking Water Fluoride</label>
                  <span className="font-mono-num text-[#1B3A8C] dark:text-[#D8B45A]">
                    {ppm} ppm
                  </span>
                </div>
                <input
                  id={`sim-ppm-${config.id}`}
                  type="range"
                  min={0}
                  max={1.5}
                  step={0.05}
                  value={ppm}
                  onChange={(e) => setParamA(Number(e.target.value))}
                  className="pd-slider mt-1.5 w-full"
                />
              </div>
              <div>
                <div className="flex justify-between text-xs font-bold">
                  <label htmlFor={`sim-agef-${config.id}`}>Child Age (Feeding Milestone)</label>
                  <span className="font-mono-num text-[#1B3A8C] dark:text-[#D8B45A]">
                    {ageM} months
                  </span>
                </div>
                <input
                  id={`sim-agef-${config.id}`}
                  type="range"
                  min={4}
                  max={96}
                  step={2}
                  value={ageM}
                  onChange={(e) => setParamB(Number(e.target.value))}
                  className="pd-slider mt-1.5 w-full"
                />
              </div>
            </div>

            <div className="rounded-lg bg-[#FAF8F3] p-3 text-xs dark:bg-[#07122B]">
              <p className="font-bold text-[#1B3A8C] dark:text-[#D8B45A]">{statusMsg}</p>
              <ul className="mt-2 space-y-1 text-[#0B1F4D]/80 dark:text-[#E6E8EC]/80">
                <li>• Topical Protocol (All SHCN children): 5% neutral NaF varnish + ADA fluoridated dentifrice.</li>
                <li>• High Decay / Poor Hygiene: 0.05% NaF daily rinse or nightly 0.4% SnF₂ / 1.1% NaF brush-on gel.</li>
                <li>
                  • Bottle Check ({ageM} mo):{' '}
                  {ageM >= 12
                    ? 'Discontinue nursing bottle by 12 months & avoid at-will breastfeeding after eruption.'
                    : 'Plan bottle weaning by 12 months.'}
                </li>
              </ul>
            </div>
          </div>
        );
      }

      case 'bitewing-cej-pigo-ruler': {
        const cejMm = Number(paramA.toFixed(1));
        const pigoPct = paramB;
        const boneClass =
          cejMm < 2.0
            ? 'Normal (<2 mm CEJ-to-Crest)'
            : cejMm <= 3.0
              ? 'Questionable Alveolar Bone Loss (2–3 mm)'
              : 'Definite Periodontal Bone Loss (>3 mm)';
        const pigoGrade =
          pigoPct < 33
            ? 'Mild (<1/3 crown coverage)'
            : pigoPct <= 66
              ? 'Moderate (~1/3–2/3 crown coverage)'
              : 'Severe (>2/3 crown — Surgical Gingivectomy/Flap + Meticulous Plaque Control)';
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-lg bg-[#FAF8F3] p-3 dark:bg-[#07122B]">
                <div className="flex justify-between text-xs font-bold">
                  <label htmlFor={`sim-cej-${config.id}`}>Bitewing CEJ-to-Bone</label>
                  <span className="font-mono-num text-[#1B3A8C] dark:text-[#D8B45A]">
                    {cejMm} mm
                  </span>
                </div>
                <input
                  id={`sim-cej-${config.id}`}
                  type="range"
                  min={0.5}
                  max={6.0}
                  step={0.1}
                  value={cejMm}
                  onChange={(e) => setParamA(Number(e.target.value))}
                  className="pd-slider mt-1.5 w-full"
                />
                <p className="mt-2 text-xs font-bold">{boneClass}</p>
              </div>

              <div className="rounded-lg bg-[#FAF8F3] p-3 dark:bg-[#07122B]">
                <div className="flex justify-between text-xs font-bold">
                  <label htmlFor={`sim-pigo-${config.id}`}>PIGO Crown Coverage</label>
                  <span className="font-mono-num text-[#1B3A8C] dark:text-[#D8B45A]">
                    {pigoPct}%
                  </span>
                </div>
                <input
                  id={`sim-pigo-${config.id}`}
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={pigoPct}
                  onChange={(e) => setParamB(Number(e.target.value))}
                  className="pd-slider mt-1.5 w-full"
                />
                <p className="mt-2 text-xs font-bold">{pigoGrade}</p>
              </div>
            </div>
            <p className="text-xs text-[#0B1F4D]/80 dark:text-[#E6E8EC]/80">
              PIGO begins 2–3 weeks after phenytoin initiation and peaks at 18–24 months; cyclosporine, CCBs, and valproic acid can also trigger gingival overgrowth.
            </p>
          </div>
        );
      }

      case 'papillon-lefevre-timeline': {
        const mo = paramA;
        const stage =
          mo < 18
            ? '8 Months: Palmar-Plantar Hyperkeratosis Begins (Red/scaly soles & palms)'
            : mo < 28
              ? '2 Years: Markedly Inflamed, Painful Edematous Gingiva Around Primary Teeth'
              : mo < 34
                ? '2.5 Years: Severe Bone Resorption & Pocket Formation (Primary Dentition)'
                : mo < 39
                  ? '3 Years: Complete Premature Extraction/Loss of All Primary Teeth'
                  : '3+ Months Post-Extraction: Complete Dentures Placed + Tetracycline Protects Erupting Permanent Teeth';
        return (
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs font-bold">
                <label htmlFor={`sim-pl-${config.id}`}>Child Age in Papillon-Lefèvre Syndrome</label>
                <span className="font-mono-num text-[#1B3A8C] dark:text-[#D8B45A]">
                  {mo} months
                </span>
              </div>
              <input
                id={`sim-pl-${config.id}`}
                type="range"
                min={8}
                max={48}
                step={2}
                value={mo}
                onChange={(e) => setParamA(Number(e.target.value))}
                className="pd-slider mt-1.5 w-full"
              />
            </div>
            <div className="rounded-lg bg-[#FAF8F3] p-3 text-xs dark:bg-[#07122B]">
              <p className="font-bold text-[#1B3A8C] dark:text-[#D8B45A]">{stage}</p>
              <p className="mt-1.5 text-[#0B1F4D]/80 dark:text-[#E6E8EC]/80">
                Autosomal recessive disorder. Note: For Adolescent LAP (Permanent 1st Molars & Incisors), bone loss advances 3–4× faster and responds to debridement + 14-day doxycycline hyclate 1 g/day (with physician consult).
              </p>
            </div>
          </div>
        );
      }

      case 'age-behavior-timeline': {
        const age = Math.min(7, Math.max(1, Math.round(paramA)));
        const ageMap: Record<number, { title: string; behavior: string }> = {
          1: { title: 'Age <2: Pre-cooperative', behavior: 'Lack of comprehension & communication ability; cannot reason yet.' },
          2: { title: 'Age 2: "Terrible Twos"', behavior: 'Transitional; easily frustrated; best managed with parent security & distraction.' },
          3: { title: 'Age 3: Transitional Communication', behavior: 'Enjoys verbal play and still relies closely on parent security in operatory.' },
          4: { title: 'Age 4: Responsive Listener', behavior: 'Generally listens, follows directions, and responds strongly to praise.' },
          5: { title: 'Age 5: Emotionally Prepared', behavior: 'Usually prepared for new dental experiences with Tell-Show-Do.' },
          6: { title: 'Age 6: Peak Tensional Manifestation', behavior: 'Higher somatic tension (fists, restless legs) at school-entry transition.' },
          7: { title: 'Age 7+: Cooperative / Tense-Cooperative', behavior: 'Capable of rational cooperation even if anxious ("white knuckles").' },
        };
        const info = ageMap[age] ?? ageMap[4];
        return (
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs font-bold">
                <label htmlFor={`sim-ageb-${config.id}`}>Child Developmental Age</label>
                <span className="font-mono-num text-[#1B3A8C] dark:text-[#D8B45A]">
                  {age === 7 ? '7+ years' : `${age} year${age > 1 ? 's' : ''}`}
                </span>
              </div>
              <input
                id={`sim-ageb-${config.id}`}
                type="range"
                min={1}
                max={7}
                step={1}
                value={age}
                onChange={(e) => setParamA(Number(e.target.value))}
                className="pd-slider mt-1.5 w-full"
              />
            </div>
            <div className="rounded-lg bg-[#FAF8F3] p-3 text-xs dark:bg-[#07122B]">
              <p className="font-bold text-[#1B3A8C] dark:text-[#D8B45A]">{info.title}</p>
              <p className="mt-1 text-[#0B1F4D]/85 dark:text-[#E6E8EC]/85">{info.behavior}</p>
            </div>
          </div>
        );
      }

      case 'home-restraint-timer': {
        const sec = paramA;
        const ageY = paramB;
        const validAge = ageY >= 3 && ageY <= 6;
        const validDuration = sec >= 20 && sec <= 30;
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <div className="flex justify-between text-xs font-bold">
                  <label htmlFor={`sim-sec-${config.id}`}>HOME Hold Window</label>
                  <span className="font-mono-num text-[#1B3A8C] dark:text-[#D8B45A]">
                    {sec} sec
                  </span>
                </div>
                <input
                  id={`sim-sec-${config.id}`}
                  type="range"
                  min={5}
                  max={60}
                  step={5}
                  value={sec}
                  onChange={(e) => setParamA(Number(e.target.value))}
                  className="pd-slider mt-1.5 w-full"
                />
              </div>
              <div>
                <div className="flex justify-between text-xs font-bold">
                  <label htmlFor={`sim-hage-${config.id}`}>Child Age (3–6 yrs Target)</label>
                  <span className="font-mono-num text-[#1B3A8C] dark:text-[#D8B45A]">
                    {ageY} yrs
                  </span>
                </div>
                <input
                  id={`sim-hage-${config.id}`}
                  type="range"
                  min={2}
                  max={10}
                  step={1}
                  value={ageY}
                  onChange={(e) => setParamB(Number(e.target.value))}
                  className="pd-slider mt-1.5 w-full"
                />
              </div>
            </div>
            <div className="rounded-lg bg-[#FAF8F3] p-3 text-xs dark:bg-[#07122B]">
              <p className="font-bold">
                Protocol Check:{' '}
                <span className={validAge && validDuration ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'}>
                  {validAge && validDuration
                    ? 'Within Strict 20–30 sec / Age 3–6 Indication Window (Never Cover Nose/Airway + Written Consent Required)'
                    : !validAge
                      ? 'Contraindicated Age (Only 3–6 yrs with comprehension who refuses)'
                      : sec > 30
                        ? 'Exceeds 20–30 sec Limit — Terminate Immediately!'
                        : 'Minimum 20–30 sec quiet-listening cue required'}
                </span>
              </p>
            </div>
          </div>
        );
      }

      case 'plaque-hsv-timeline': {
        const hrs = paramA;
        const days = paramB;
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-lg bg-[#FAF8F3] p-3 dark:bg-[#07122B]">
                <div className="flex justify-between text-xs font-bold">
                  <label htmlFor={`sim-plq-${config.id}`}>Hours Since Brushing</label>
                  <span className="font-mono-num text-[#1B3A8C] dark:text-[#D8B45A]">
                    {hrs} hrs
                  </span>
                </div>
                <input
                  id={`sim-plq-${config.id}`}
                  type="range"
                  min={0.5}
                  max={12}
                  step={0.5}
                  value={hrs}
                  onChange={(e) => setParamA(Number(e.target.value))}
                  className="pd-slider mt-1.5 w-full"
                />
                <p className="mt-2 text-xs font-semibold">
                  {hrs < 2
                    ? 'Initial pellicle & pioneering streptococci (<2 hrs)'
                    : hrs < 5
                      ? 'Rapid bacterial multiplication (<5 hrs)'
                      : 'Established microcolonies (≥5 hrs)'}
                </p>
              </div>

              <div className="rounded-lg bg-[#FAF8F3] p-3 dark:bg-[#07122B]">
                <div className="flex justify-between text-xs font-bold">
                  <label htmlFor={`sim-hsv-${config.id}`}>HSV-1 Gingivostomatitis Day</label>
                  <span className="font-mono-num text-[#1B3A8C] dark:text-[#D8B45A]">
                    Day {days}
                  </span>
                </div>
                <input
                  id={`sim-hsv-${config.id}`}
                  type="range"
                  min={1}
                  max={16}
                  step={1}
                  value={days}
                  onChange={(e) => setParamB(Number(e.target.value))}
                  className="pd-slider mt-1.5 w-full"
                />
                <p className="mt-2 text-xs font-semibold">
                  {days <= 3
                    ? 'Acute Prodrome & Vesicle Eruption (Antiviral Acyclovir most helpful early)'
                    : days <= 10
                      ? '1–3 mm Gray-Membrane Ulcers + Supportive Dyclone 0.5% & Hydration'
                      : days <= 14
                        ? 'Spontaneous Resolution Window (10–14 days typical course)'
                        : 'Resolved; latent virus persists in trigeminal ganglion'}
                </p>
              </div>
            </div>
          </div>
        );
      }

      case 'diagnostic-cutoff-meter': {
        const val = paramA;
        const tools: Record<string, { label: string; detail: string }> = {
          smartprep: {
            label: 'SmartPrep Polymer Bur (KHN 50)',
            detail:
              val < 40
                ? `Dentin Hardness ${val} KHN (Carious Soft Dentin): Polymer blades cut cleanly without pain.`
                : val < 60
                  ? `Transition Zone ${val} KHN (~Polymer Bur Threshold 50 KHN): Minimal selective removal.`
                  : `Healthy Dentin ${val} KHN (>50 KHN): Polymer blades self-blunt immediately, sparing healthy dentin!`,
          },
          vistaproof: {
            label: 'VistaProof 405nm Fluorescence',
            detail:
              val > 40
                ? 'Strong red bacterial porphyrin emission under 405nm LED light indicates active caries infiltration.'
                : 'Green enamel fluorescence under 405nm light indicates sound mineral structure.',
          },
          midwest: {
            label: 'Midwest Caries ID (635–880nm LED)',
            detail:
              val > 40
                ? 'Red LED + Audible Signal: Altered optical translucency from demineralized enamel/dentin.'
                : 'Green LED: Sound occlusal/approximal tooth structure.',
          },
        };
        const t = tools[selectedChoice] ?? tools.smartprep;
        return (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-1.5">
              {Object.entries(tools).map(([k, v]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setSelectedChoice(k)}
                  className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
                    selectedChoice === k
                      ? 'border-[#C9A24B] bg-[#1B3A8C] text-white'
                      : 'border-[#E6E8EC] bg-[#FAF8F3] text-[#0B1F4D] dark:border-[#1B3A8C]/40 dark:bg-[#07122B] dark:text-[#E6E8EC]'
                  }`}
                >
                  {v.label}
                </button>
              ))}
            </div>
            <div>
              <div className="flex justify-between text-xs font-bold">
                <label htmlFor={`sim-khn-${config.id}`}>
                  Substrate Hardness (KHN) / Lesion Index
                </label>
                <span className="font-mono-num text-[#1B3A8C] dark:text-[#D8B45A]">
                  {val} KHN / %
                </span>
              </div>
              <input
                id={`sim-khn-${config.id}`}
                type="range"
                min={10}
                max={95}
                step={5}
                value={val}
                onChange={(e) => setParamA(Number(e.target.value))}
                className="pd-slider mt-1.5 w-full"
              />
            </div>
            <div className="rounded-lg bg-[#FAF8F3] p-3 text-xs font-semibold dark:bg-[#07122B]">
              {t.detail}
            </div>
          </div>
        );
      }

      case 'niti-flex-oraverse-timer': {
        const curveDeg = paramA;
        const wtKg = paramB;
        const oraOk = wtKg >= 15;
        const nasalLaOk = wtKg > 40;
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-lg bg-[#FAF8F3] p-3 dark:bg-[#07122B]">
                <div className="flex justify-between text-xs font-bold">
                  <label htmlFor={`sim-curv-${config.id}`}>Primary Canal Curvature</label>
                  <span className="font-mono-num text-[#1B3A8C] dark:text-[#D8B45A]">
                    {curveDeg}°
                  </span>
                </div>
                <input
                  id={`sim-curv-${config.id}`}
                  type="range"
                  min={5}
                  max={60}
                  step={5}
                  value={curveDeg}
                  onChange={(e) => setParamA(Number(e.target.value))}
                  className="pd-slider mt-1.5 w-full"
                />
                <p className="mt-2 text-xs">
                  {curveDeg >= 25
                    ? 'High Curvature: NiTi superelastic or reciprocating single-file strongly preferred over rigid Stainless Steel to prevent zipping/transportation.'
                    : 'Mild Curvature: Preserve canal centering with flexible NiTi glide path.'}
                </p>
              </div>
              <div className="rounded-lg bg-[#FAF8F3] p-3 dark:bg-[#07122B]">
                <div className="flex justify-between text-xs font-bold">
                  <label htmlFor={`sim-wtla-${config.id}`}>Patient Weight (Modern LA & Reversal)</label>
                  <span className="font-mono-num text-[#1B3A8C] dark:text-[#D8B45A]">
                    {wtKg} kg
                  </span>
                </div>
                <input
                  id={`sim-wtla-${config.id}`}
                  type="range"
                  min={10}
                  max={60}
                  step={1}
                  value={wtKg}
                  onChange={(e) => setParamB(Number(e.target.value))}
                  className="pd-slider mt-1.5 w-full"
                />
                <p className="mt-2 text-xs">
                  • OraVerse Reversal (≥6 yrs / ≥15 kg):{' '}
                  <strong>{oraOk ? 'Weight Threshold Met' : 'Below 15 kg Cutoff'}</strong>
                  <br />• Intranasal LA Spray (&gt;40 kg):{' '}
                  <strong>{nasalLaOk ? 'Eligible (>40 kg)' : 'Contraindicated ≤40 kg'}</strong>
                </p>
              </div>
            </div>
          </div>
        );
      }

      case 'bulkfill-sdf-tact-meter': {
        const incMm = paramA;
        const slices = paramB;
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-lg bg-[#FAF8F3] p-3 dark:bg-[#07122B]">
                <div className="flex justify-between text-xs font-bold">
                  <label htmlFor={`sim-inc-${config.id}`}>Composite Increment Thickness</label>
                  <span className="font-mono-num text-[#1B3A8C] dark:text-[#D8B45A]">
                    {incMm} mm
                  </span>
                </div>
                <input
                  id={`sim-inc-${config.id}`}
                  type="range"
                  min={1}
                  max={6}
                  step={0.5}
                  value={incMm}
                  onChange={(e) => setParamA(Number(e.target.value))}
                  className="pd-slider mt-1.5 w-full"
                />
                <p className="mt-2 text-xs font-semibold">
                  {incMm <= 2
                    ? 'Conventional Incremental Layer (≤2 mm)'
                    : incMm <= 5
                      ? 'Bulk-Fill Range (4–5 mm single increment saves pediatric chair time)'
                      : 'Exceeds 5 mm curing depth limit — split into multiple increments!'}
                </p>
              </div>

              <div className="rounded-lg bg-[#FAF8F3] p-3 dark:bg-[#07122B]">
                <div className="flex justify-between text-xs font-bold">
                  <label htmlFor={`sim-tact-${config.id}`}>TACT Source Projections</label>
                  <span className="font-mono-num text-[#1B3A8C] dark:text-[#D8B45A]">
                    {slices} slices
                  </span>
                </div>
                <input
                  id={`sim-tact-${config.id}`}
                  type="range"
                  min={2}
                  max={12}
                  step={1}
                  value={slices}
                  onChange={(e) => setParamB(Number(e.target.value))}
                  className="pd-slider mt-1.5 w-full"
                />
                <p className="mt-2 text-xs font-semibold">
                  Tuned Aperture Computed Tomography (TACT) reconstructs 3D slices typically from ~8 low-dose baseline radiographs; Nanodentistry operates at 1–100 nm scale.
                </p>
              </div>
            </div>
          </div>
        );
      }

      default: {
        // Covers exfoliation-fluorosis-meter, agenesis-discoloration-spectrum, shcn-caries-seizure-risk
        const level = paramB;
        return (
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs font-bold">
                <label htmlFor={`sim-gen-${config.id}`}>Clinical Severity / Exposure Parameter</label>
                <span className="font-mono-num text-[#1B3A8C] dark:text-[#D8B45A]">
                  {level}%
                </span>
              </div>
              <input
                id={`sim-gen-${config.id}`}
                type="range"
                min={0}
                max={100}
                step={5}
                value={level}
                onChange={(e) => setParamB(Number(e.target.value))}
                className="pd-slider mt-1.5 w-full"
              />
            </div>
            <div className="rounded-lg bg-[#FAF8F3] p-3 text-xs leading-relaxed dark:bg-[#07122B]">
              <p className="font-bold text-[#1B3A8C] dark:text-[#D8B45A]">
                {config.simulatorKind === 'exfoliation-fluorosis-meter'
                  ? level < 35
                    ? 'Mild Fluorosis (Fine White Flecks) → Enamel Microabrasion (Prema / Opalustre HCl + SiC)'
                    : level < 70
                      ? 'Moderate Hypoplasia / Turner Tooth → Composite or Glass Ionomer Restoration'
                      : 'Severe Hypoplasia / Premature Exfoliation Workup → Full-Coverage SSC + Systemic ALP/Vitamin B6 Workup'
                  : config.simulatorKind === 'agenesis-discoloration-spectrum'
                    ? level < 35
                      ? 'Hypodontia (<6 Missing Permanent Teeth excl. 3rd molars) — Check Conical/Taurodont Associations'
                      : level < 70
                        ? 'Oligodontia (>6 Missing Permanent Teeth) — Screen for Ectodermal Dysplasia (Sweat Glands / Heat Intolerance)'
                        : 'Anodontia / Severe Discoloration — Pediatric Partial Dentures Until Implant Age'
                    : level < 40
                      ? 'SHCN Baseline Acclimation: Short Morning Visits + Caregiver Education + Prevention'
                      : level < 75
                        ? 'Moderate Risk (ASD Food Pouching / 40% Down CHD): Frequent 2–4 Mo Recalls + Medical Consult'
                        : 'High Complexity (Severe CP / 30% Epilepsy / Resistive): Wheelchair Ergonomics, Bite Blocks, or GA Consideration'}
              </p>
            </div>
          </div>
        );
      }
    }
  };

  return (
    <div className="rounded-xl border border-[#1B3A8C]/15 bg-white shadow-sm dark:border-[#C9A24B]/25 dark:bg-[#0B1F4D]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6E8EC] px-4 py-3 dark:border-[#1B3A8C]/40">
        <div>
          <span className="text-[11px] font-bold tracking-widest text-[#1B3A8C] uppercase dark:text-[#D8B45A]">
            2D Clinical Parameter & Timeline Simulator
          </span>
          <h4 className="text-sm font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
            {config.title}
          </h4>
          <p className="text-xs text-[#0B1F4D]/70 dark:text-[#E6E8EC]/70">
            {config.subtitle}
          </p>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1 rounded-lg border border-[#1B3A8C]/20 px-2.5 py-1 text-xs font-semibold text-[#1B3A8C] hover:border-[#C9A24B] dark:border-[#C9A24B]/30 dark:text-[#FAF8F3]"
        >
          <RotateCcw className="h-3 w-3" />
          Reset
        </button>
      </div>

      <div className="p-4">
        <div className="mb-3 flex items-center gap-1.5 text-[11px] font-semibold text-[#C9A24B]">
          <Activity className="h-3.5 w-3.5" />
          <span>Interactive Lecture Parameter Lab</span>
        </div>
        {renderSimulatorBody()}
        <div className="mt-3 flex items-start gap-1.5 rounded-lg border border-amber-500/25 bg-amber-50/70 px-3 py-2 text-[11px] text-amber-950 dark:bg-amber-950/30 dark:text-amber-200">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>{config.safetyNote}</span>
        </div>
      </div>
    </div>
  );
};
