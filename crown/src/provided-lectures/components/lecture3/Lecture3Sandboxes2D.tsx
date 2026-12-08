import React, { useState } from 'react';
import { CheckCircle2, AlertTriangle, XCircle, RotateCcw } from 'lucide-react';
import { SandboxShell } from '../SandboxShell';
import {
  MANDIBULAR_JEPSEN_DATA,
  MAXILLARY_JEPSEN_DATA,
  type ToothSurfaceAreaSpec,
} from '../../data/lecture3Data';

/* ============================================================================
   2D SANDBOX 3.3: Ante's Law & Jepsen (1963) Periodontal Surface Area Calculator
   ============================================================================ */
type ToothRole = 'natural' | 'abutment' | 'pontic';

export const AntesLawCalculator2D: React.FC = () => {
  const [arch, setArch] = useState<'maxillary' | 'mandibular'>('mandibular');
  // Default classic example from PDF 3 p.8: Missing 1st molar (index 5) supported by 2nd premolar (4) & 2nd molar (6)
  const [roles, setRoles] = useState<Record<number, ToothRole>>({
    0: 'natural',
    1: 'natural',
    2: 'natural',
    3: 'natural',
    4: 'abutment',
    5: 'pontic',
    6: 'abutment',
  });

  const dataset: ToothSurfaceAreaSpec[] =
    arch === 'maxillary' ? MAXILLARY_JEPSEN_DATA : MANDIBULAR_JEPSEN_DATA;

  const cycleRole = (idx: number) => {
    setRoles((prev) => {
      const order: ToothRole[] = ['natural', 'abutment', 'pontic'];
      const cur = prev[idx] || 'natural';
      return { ...prev, [idx]: order[(order.indexOf(cur) + 1) % order.length] };
    });
  };

  const abutmentArea = dataset.reduce(
    (sum, t, idx) => sum + (roles[idx] === 'abutment' ? t.areaMm2 : 0),
    0
  );
  const ponticArea = dataset.reduce(
    (sum, t, idx) => sum + (roles[idx] === 'pontic' ? t.areaMm2 : 0),
    0
  );
  const ponticCount = Object.values(roles).filter((r) => r === 'pontic').length;
  const maxBar = Math.max(abutmentArea, ponticArea, 450);

  let verdictTitle = 'Select Abutments & Pontics';
  let verdictTone: 'good' | 'warn' | 'bad' = 'good';
  let verdictNote = 'Tap teeth in the arch to assign Abutments and Missing Pontics.';

  if (ponticCount > 0 && abutmentArea > 0) {
    if (ponticCount >= 3 || abutmentArea < ponticArea) {
      verdictTitle = 'Unacceptable / High Risk (Violates Ante’s Law)';
      verdictTone = 'bad';
      verdictNote =
        'Pontic root surface area exceeds abutment root surface area (or ≥ 3 posterior teeth missing). Consider adding a secondary abutment or alternative prosthesis.';
    } else if (ponticCount === 2 || abutmentArea - ponticArea < 60) {
      verdictTitle = 'Approaching Limit (Follows Ante’s Law)';
      verdictTone = 'warn';
      verdictNote =
        'Two missing teeth or near-equal pericemental area: FPD can probably replace missing teeth, but the biomechanical limit is being approached.';
    } else {
      verdictTitle = 'Ideal FPD Design (Abutments > Pontics)';
      verdictTone = 'good';
      verdictNote =
        'Pericemental area of abutment teeth clearly exceeds that of the missing teeth replaced by pontics.';
    }
  }

  const applyExample = (type: 'one-molar' | 'two-teeth' | 'three-teeth') => {
    if (type === 'one-molar') {
      setRoles({ 0: 'natural', 1: 'natural', 2: 'natural', 3: 'natural', 4: 'abutment', 5: 'pontic', 6: 'abutment' });
    } else if (type === 'two-teeth') {
      setRoles({ 0: 'natural', 1: 'natural', 2: 'natural', 3: 'abutment', 4: 'pontic', 5: 'pontic', 6: 'abutment' });
    } else {
      setRoles({ 0: 'natural', 1: 'natural', 2: 'abutment', 3: 'pontic', 4: 'pontic', 5: 'pontic', 6: 'abutment' });
    }
  };

  return (
    <SandboxShell
      indexLabel="Lab 3.3"
      modeLabel="2D Interactive Sandbox"
      title="Ante’s Law & Jepsen (1963) Periodontal Surface Area Lab"
      subtitle="Click any tooth in the maxillary or mandibular quadrant to cycle between Natural, Abutment, and Missing Pontic using Jepsen (1963) root surface area values (mm²)."
      footerNote="Source: Lecture 3, pp. 7–9 (Ante’s Law & Jepsen 1963 Root Surface Area Values). Educational model assuming healthy bone support."
      stage={
        <div className="space-y-4">
          {/* Interactive Quadrant Teeth */}
          <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
            {dataset.map((tooth, idx) => {
              const role = roles[idx] || 'natural';
              return (
                <button
                  key={tooth.id}
                  type="button"
                  onClick={() => cycleRole(idx)}
                  className={`min-h-[118px] p-1.5 sm:p-2 rounded-xl border flex flex-col items-center justify-between text-center transition-colors cursor-pointer ${
                    role === 'abutment'
                      ? 'border-[#1B3A8C] bg-[#1B3A8C]/10 dark:border-[#C9A24B] dark:bg-[#C9A24B]/20'
                      : role === 'pontic'
                      ? 'border-rose-500 bg-rose-50/70 dark:bg-rose-950/30 border-dashed'
                      : 'border-[#DCE1EA] bg-white dark:border-[#1E3361] dark:bg-[#0D1A38]'
                  }`}
                >
                  <span className="text-[10px] font-bold text-[#5A6782] dark:text-[#9CB0D9] truncate w-full">
                    {tooth.shortName} · #{tooth.rank}
                  </span>
                  <div
                    className={`w-full py-2 rounded-md text-[11px] font-bold font-mono-tabular ${
                      role === 'abutment'
                        ? 'bg-[#1B3A8C] text-white'
                        : role === 'pontic'
                        ? 'bg-rose-600 text-white'
                        : 'bg-[#F4F5F8] text-[#0B1F4D] dark:bg-[#172A54] dark:text-[#DDE5F7]'
                    }`}
                  >
                    {tooth.areaMm2}
                  </div>
                  <span className="text-[10px] font-semibold text-[#0B1F4D] dark:text-[#E5EAF5] capitalize">
                    {role}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Live Comparison Bars */}
          <div className="p-4 rounded-xl bg-white dark:bg-[#0B1630] border border-[#DCE1EA] dark:border-[#1E3361] space-y-3">
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-[#1B3A8C] dark:text-[#E6C675]">Total Abutment Root Area</span>
                <span className="font-mono-tabular text-[#0B1F4D] dark:text-[#F5F3EE]">
                  {abutmentArea} mm²
                </span>
              </div>
              <div className="h-3.5 rounded-full bg-[#E6E8EC] dark:bg-[#16274E] overflow-hidden">
                <div
                  className="h-full bg-[#1B3A8C] dark:bg-[#C9A24B] transition-all duration-200"
                  style={{ width: `${Math.min(100, (abutmentArea / maxBar) * 100)}%` }}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-rose-700 dark:text-rose-400">Replaced Pontic Root Area</span>
                <span className="font-mono-tabular text-[#0B1F4D] dark:text-[#F5F3EE]">
                  {ponticArea} mm²
                </span>
              </div>
              <div className="h-3.5 rounded-full bg-[#E6E8EC] dark:bg-[#16274E] overflow-hidden">
                <div
                  className="h-full bg-rose-600 transition-all duration-200"
                  style={{ width: `${Math.min(100, (ponticArea / maxBar) * 100)}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      }
      controls={
        <div className="space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setArch('maxillary')}
              className={`min-h-[40px] px-3 rounded-lg font-semibold cursor-pointer ${
                arch === 'maxillary'
                  ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                  : 'bg-[#F4F5F8] text-[#0B1F4D] dark:bg-[#132347] dark:text-[#DDE5F7]'
              }`}
            >
              Maxillary Arch
            </button>
            <button
              type="button"
              onClick={() => setArch('mandibular')}
              className={`min-h-[40px] px-3 rounded-lg font-semibold cursor-pointer ${
                arch === 'mandibular'
                  ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                  : 'bg-[#F4F5F8] text-[#0B1F4D] dark:bg-[#132347] dark:text-[#DDE5F7]'
              }`}
            >
              Mandibular Arch
            </button>
          </div>

          <div className="space-y-1.5">
            <div className="font-semibold text-[#5A6782] dark:text-[#9CB0D9]">Lecture 3 Examples</div>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => applyExample('one-molar')}
                className="min-h-[38px] px-2.5 rounded-lg font-semibold bg-[#F4F5F8] dark:bg-[#132347] text-[#0B1F4D] dark:text-[#DDE5F7] cursor-pointer"
              >
                Missing 6 (Ideal)
              </button>
              <button
                type="button"
                onClick={() => applyExample('two-teeth')}
                className="min-h-[38px] px-2.5 rounded-lg font-semibold bg-[#F4F5F8] dark:bg-[#132347] text-[#0B1F4D] dark:text-[#DDE5F7] cursor-pointer"
              >
                Missing 5 &amp; 6 (Limit)
              </button>
              <button
                type="button"
                onClick={() => applyExample('three-teeth')}
                className="min-h-[38px] px-2.5 rounded-lg font-semibold bg-[#F4F5F8] dark:bg-[#132347] text-[#0B1F4D] dark:text-[#DDE5F7] cursor-pointer"
              >
                Missing 4, 5 &amp; 6 (Risk)
              </button>
              <button
                type="button"
                onClick={() => applyExample('one-molar')}
                className="min-h-[38px] px-2.5 rounded-lg font-semibold border border-[#D0D6E0] dark:border-[#274073] text-[#0B1F4D] dark:text-[#DDE5F7] inline-flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Reset
              </button>
            </div>
          </div>

          <div className="p-3.5 rounded-lg bg-[#FAF8F3] dark:bg-[#08132B] border border-[#E6E8EC] dark:border-[#1E3361] space-y-1.5">
            <div
              className={`font-bold flex items-center gap-1.5 ${
                verdictTone === 'good'
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : verdictTone === 'warn'
                  ? 'text-amber-700 dark:text-amber-400'
                  : 'text-rose-700 dark:text-rose-400'
              }`}
            >
              {verdictTone === 'good' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : verdictTone === 'warn' ? (
                <AlertTriangle className="w-4 h-4 shrink-0" />
              ) : (
                <XCircle className="w-4 h-4 shrink-0" />
              )}
              <span>{verdictTitle}</span>
            </div>
            <p className="text-[#0B1F4D] dark:text-[#E5EAF5] leading-relaxed">{verdictNote}</p>
          </div>
        </div>
      }
    />
  );
};

/* ============================================================================
   2D SANDBOX 3.4: Crown Shape, Length, Caries & Pulpal Health Planner
   ============================================================================ */
export const ToothFactorsPlanner2D: React.FC = () => {
  const [shape, setShape] = useState<'normal' | 'peg' | 'bulbous' | 'tapered' | 'short'>('peg');
  const [pulpalState, setPulpalState] = useState<'vital' | 'pulp-capped' | 'rct-sealed' | 'severe-mutilation'>('vital');

  const shapeNotes: Record<typeof shape, string> = {
    normal: 'Sound normal crown anatomy permits an ideal retainer preparation.',
    peg: 'Peg / conical / tapered form interferes with preparation parallelism; requires full-coverage crown to improve retention & aesthetics.',
    bulbous: 'Bulbous crown contour interferes with parallelism; full-coverage restoration corrects axial contour.',
    tapered: 'Short, thin, conical or tapered teeth are poor indications for partial veneer crowns; use full-coverage retainers.',
    short: 'Short occlusocervical crown length compromises retention; consider full-coverage restorations & crown lengthening.',
  };

  const pulpNotes: Record<typeof pulpalState, { label: string; color: string; desc: string }> = {
    vital: {
      label: 'Vital Tooth (Preferred)',
      color: 'text-emerald-700 dark:text-emerald-400',
      desc: 'Whenever possible, abutments should be vital. Small caries away from margins is removed, lined for pulp protection, and restored before retainer design extends past it.',
    },
    'pulp-capped': {
      label: 'Pulp-Capped Tooth (Avoid)',
      color: 'text-rose-700 dark:text-rose-400',
      desc: 'Pulp-capped teeth should be avoided as abutments because they carry ongoing risk of requiring endodontic treatment (RCT).',
    },
    'rct-sealed': {
      label: 'Asymptomatic RCT + Good Seal',
      color: 'text-[#1B3A8C] dark:text-[#E6C675]',
      desc: 'Acceptable abutment if asymptomatic with radiographic evidence of good apical seal & complete canal obturation; use dowel/post & core for retention and strength.',
    },
    'severe-mutilation': {
      label: 'Severe Mutilation / Gross Fracture',
      color: 'text-rose-700 dark:text-rose-400',
      desc: 'If crown mutilation/fracture is severe and unrestorable even with dowel core or pin-retained modifications, extraction is indicated.',
    },
  };

  return (
    <SandboxShell
      indexLabel="Lab 3.4"
      modeLabel="2D Interactive Sandbox"
      title="Crown Form, Length & Caries/Pulpal Health Planner"
      subtitle="Select abutment crown morphology and pulpal/caries condition to view the corresponding Lecture 3 retainer and endodontic recommendations."
      footerNote="Source: Lecture 3, pp. 3–5 (Factors Related to Tooth — Shape, Crown Length, Size & Health)."
      stage={
        <div className="rounded-xl border border-[#DCE1EA] dark:border-[#1E3361] bg-white dark:bg-[#0B1630] p-4 flex flex-col sm:flex-row items-center gap-5">
          <svg
            viewBox="0 0 220 220"
            className="w-48 sm:w-56 shrink-0"
            role="img"
            aria-label={`Diagram of ${shape} crown with ${pulpalState} pulpal state`}
          >
            {/* Root */}
            <path d="M84 125 L94 205 L126 205 L136 125 Z" fill="#DFC490" stroke="#9D7826" strokeWidth="2" />
            {/* Crown Outline by shape */}
            {shape === 'peg' || shape === 'tapered' ? (
              <path d="M84 125 L98 42 Q110 34 122 42 L136 125 Z" fill="#FAF8F3" stroke="#1B3A8C" strokeWidth="2.5" />
            ) : shape === 'bulbous' ? (
              <path d="M84 125 Q58 80 86 45 Q110 35 134 45 Q162 80 136 125 Z" fill="#FAF8F3" stroke="#1B3A8C" strokeWidth="2.5" />
            ) : shape === 'short' ? (
              <path d="M76 125 L80 84 Q110 76 140 84 L144 125 Z" fill="#FAF8F3" stroke="#1B3A8C" strokeWidth="2.5" />
            ) : (
              <path d="M76 125 L80 46 Q110 38 140 46 L144 125 Z" fill="#FAF8F3" stroke="#1B3A8C" strokeWidth="2.5" />
            )}

            {/* Pulp / RCT / Mutilation */}
            {pulpalState === 'rct-sealed' ? (
              <path d="M106 72 L108 195 L112 195 L114 72 Z" fill="#C9A24B" />
            ) : pulpalState === 'pulp-capped' ? (
              <>
                <path d="M102 74 L106 192 L114 192 L118 74 Z" fill="#C93B4B" opacity="0.8" />
                <circle cx="110" cy="70" r="7" fill="#F59E0B" />
              </>
            ) : pulpalState === 'severe-mutilation' ? (
              <path d="M76 62 L105 92 L120 75 L144 52 L144 40 L76 40 Z" fill="#DC2626" opacity="0.55" />
            ) : (
              <path d="M103 74 L107 192 L113 192 L117 74 Z" fill="#C93B4B" opacity="0.7" />
            )}
          </svg>

          <div className="space-y-3 text-xs sm:text-sm">
            <div>
              <div className="font-bold text-[#1B3A8C] dark:text-[#E6C675]">
                Morphology &amp; Retention Assessment
              </div>
              <p className="mt-1 text-[#0B1F4D] dark:text-[#E5EAF5] leading-relaxed">
                {shapeNotes[shape]}
              </p>
            </div>
            <div>
              <div className={`font-bold ${pulpNotes[pulpalState].color}`}>
                {pulpNotes[pulpalState].label}
              </div>
              <p className="mt-1 text-[#0B1F4D] dark:text-[#E5EAF5] leading-relaxed">
                {pulpNotes[pulpalState].desc}
              </p>
            </div>
          </div>
        </div>
      }
      controls={
        <div className="space-y-4 text-xs">
          <div>
            <div className="font-semibold text-[#5A6782] dark:text-[#9CB0D9] mb-1.5">Crown Shape / Length</div>
            <div className="grid grid-cols-2 gap-1.5">
              {[
                { id: 'normal' as const, label: 'Normal Form' },
                { id: 'peg' as const, label: 'Peg Lateral' },
                { id: 'bulbous' as const, label: 'Bulbous' },
                { id: 'tapered' as const, label: 'Conical / Tapered' },
                { id: 'short' as const, label: 'Short Crown' },
              ].map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setShape(s.id)}
                  className={`min-h-[38px] px-2.5 rounded-lg font-semibold text-left cursor-pointer ${
                    shape === s.id
                      ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                      : 'bg-[#F4F5F8] text-[#0B1F4D] dark:bg-[#132347] dark:text-[#DDE5F7]'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="font-semibold text-[#5A6782] dark:text-[#9CB0D9] mb-1.5">Caries &amp; Pulpal Condition</div>
            <div className="space-y-1.5">
              {[
                { id: 'vital' as const, label: 'Vital Tooth (Sound / Minor Caries)' },
                { id: 'pulp-capped' as const, label: 'Pulp-Capped Tooth' },
                { id: 'rct-sealed' as const, label: 'Asymptomatic RCT (Good Seal)' },
                { id: 'severe-mutilation' as const, label: 'Severe Crown Mutilation' },
              ].map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPulpalState(p.id)}
                  className={`w-full min-h-[38px] px-2.5 rounded-lg font-semibold text-left cursor-pointer ${
                    pulpalState === p.id
                      ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                      : 'bg-[#F4F5F8] text-[#0B1F4D] dark:bg-[#132347] dark:text-[#DDE5F7]'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      }
    />
  );
};

/* ============================================================================
   2D SANDBOX 3.5: Evaluation Aids & Gingivo-Periodontal Screening Lab
   ============================================================================ */
export const EvaluationAidsLab2D: React.FC = () => {
  const [caseId, setCaseId] = useState<'healthy' | 'perio' | 'endo'>('healthy');

  const cases = {
    healthy: {
      title: 'Healthy Abutment Candidate',
      probe: '1–2 mm (No pockets)',
      gingiva: 'Firm, pink, adequate attached gingiva, zero inflammation',
      vitality: 'Positive normal thermal & electric response',
      radiograph: 'Healthy trabecular bone architecture, intact lamina dura, no bone loss',
      mobility: 'None (0 mobility)',
      verdict: 'Suitable Abutment',
      tone: 'good' as const,
    },
    perio: {
      title: 'Periodontally Compromised Tooth',
      probe: '≥ 6 mm periodontal pocket + bleeding',
      gingiva: 'Red, inflamed gingiva with plaque biofilm & calculus',
      vitality: 'Vital (secondary to bone loss)',
      radiograph: 'Severe vertical/horizontal alveolar bone loss & osseous defect',
      mobility: 'Grade II–III mobility (carries extra FPD load poorly)',
      verdict: 'Contraindicated if severe & uncorrectable',
      tone: 'bad' as const,
    },
    endo: {
      title: 'Endodontically Treated Abutment',
      probe: '2 mm (Healthy attachment)',
      gingiva: 'Healthy, inflammation-free supporting tissue',
      vitality: 'Non-vital (prior RCT)',
      radiograph: 'Good apical seal, complete obturation, normal bone architecture',
      mobility: 'None (0 mobility)',
      verdict: 'Viable with Post & Core for retention & strength',
      tone: 'warn' as const,
    },
  };

  const c = cases[caseId];

  return (
    <SandboxShell
      indexLabel="Lab 3.5"
      modeLabel="2D Interactive Sandbox"
      title="Diagnostic Evaluation Aids & Gingivo-Periodontal Screening"
      subtitle="Compare clinical examination, periodontal probing, vitality testing, diagnostic casts, and intraoral radiographs across three abutment candidate profiles."
      footerNote="Source: Lecture 3, pp. 2 & 7 (Evaluation Aids, Requirements & Gingivo-Periodontal Complex)."
      stage={
        <div className="rounded-xl border border-[#DCE1EA] dark:border-[#1E3361] bg-white dark:bg-[#0B1630] p-4 space-y-3">
          <div className="flex items-center justify-between border-b border-[#E6E8EC] dark:border-[#1B2E56] pb-2.5">
            <span className="text-sm font-bold text-[#0B1F4D] dark:text-[#F5F3EE]">{c.title}</span>
            <span
              className={`text-xs font-bold ${
                c.tone === 'good'
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : c.tone === 'bad'
                  ? 'text-rose-700 dark:text-rose-400'
                  : 'text-[#1B3A8C] dark:text-[#E6C675]'
              }`}
            >
              {c.verdict}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            <div className="p-3 rounded-lg bg-[#FAF8F3] dark:bg-[#0D1A38] border border-[#E6E8EC] dark:border-[#1E3361]">
              <div className="font-bold text-[#1B3A8C] dark:text-[#E6C675]">Periodontal Probe</div>
              <div className="mt-1 font-mono-tabular text-[#0B1F4D] dark:text-[#E5EAF5]">{c.probe}</div>
            </div>
            <div className="p-3 rounded-lg bg-[#FAF8F3] dark:bg-[#0D1A38] border border-[#E6E8EC] dark:border-[#1E3361]">
              <div className="font-bold text-[#1B3A8C] dark:text-[#E6C675]">Thermal / Electric Vitality</div>
              <div className="mt-1 text-[#0B1F4D] dark:text-[#E5EAF5]">{c.vitality}</div>
            </div>
            <div className="p-3 rounded-lg bg-[#FAF8F3] dark:bg-[#0D1A38] border border-[#E6E8EC] dark:border-[#1E3361]">
              <div className="font-bold text-[#1B3A8C] dark:text-[#E6C675]">Intraoral Radiograph</div>
              <div className="mt-1 text-[#0B1F4D] dark:text-[#E5EAF5]">{c.radiograph}</div>
            </div>
            <div className="p-3 rounded-lg bg-[#FAF8F3] dark:bg-[#0D1A38] border border-[#E6E8EC] dark:border-[#1E3361]">
              <div className="font-bold text-[#1B3A8C] dark:text-[#E6C675]">Gingiva &amp; Mobility</div>
              <div className="mt-1 text-[#0B1F4D] dark:text-[#E5EAF5]">
                {c.gingiva} · {c.mobility}
              </div>
            </div>
          </div>
        </div>
      }
      controls={
        <div className="space-y-3 text-xs">
          <div className="font-semibold text-[#5A6782] dark:text-[#9CB0D9]">Select Diagnostic Profile</div>
          <div className="space-y-1.5">
            {[
              { id: 'healthy' as const, label: 'Case A: Healthy Vital Abutment' },
              { id: 'perio' as const, label: 'Case B: Severe Periodontal Disease' },
              { id: 'endo' as const, label: 'Case C: Asymptomatic RCT Tooth' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setCaseId(item.id)}
                className={`w-full min-h-[42px] px-3 py-2 rounded-lg font-semibold text-left cursor-pointer ${
                  caseId === item.id
                    ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                    : 'bg-[#F4F5F8] text-[#0B1F4D] dark:bg-[#132347] dark:text-[#DDE5F7]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
          <p className="text-[#4A556E] dark:text-[#B8C4DD] leading-relaxed">
            Thorough investigation with clinical tools, vitality tests, radiographs, diagnostic casts, and periodontal probing prevents costly failure after cementation.
          </p>
        </div>
      }
    />
  );
};

/* ============================================================================
   2D SANDBOX 3.6: Axial Relationship (Rotation & Tilting) Impact Simulator
   ============================================================================ */
export const AxialRelationship2D: React.FC = () => {
  const [tiltDeg, setTiltDeg] = useState<number>(18);

  const absTilt = Math.abs(tiltDeg);
  const ponticSpaceDeltaMm = (tiltDeg / 30) * 2.4;

  return (
    <SandboxShell
      indexLabel="Lab 3.6"
      modeLabel="2D Interactive Sandbox"
      title="Axial Relationship: Rotation, Tilting & Malposition Impact"
      subtitle="Tilt or rotate the distal abutment tooth to see how malposition increases pulp-endangering reduction, alters pontic space, and creates torque on supporting bone."
      footerNote="Source: Lecture 3, p. 5 (Factors Related to Tooth — 4. Axial Relationship)."
      stage={
        <div className="rounded-xl border border-[#DCE1EA] dark:border-[#1E3361] bg-white dark:bg-[#0B1630] p-4">
          <svg
            viewBox="0 0 420 210"
            className="w-full h-auto"
            role="img"
            aria-label={`Distal abutment tilted ${tiltDeg} degrees`}
          >
            <rect x="20" y="140" width="380" height="55" rx="8" fill="#E3D8C4" opacity="0.6" />
            {/* Left Vertical Abutment */}
            <g transform="translate(80, 72)">
              <rect x="12" y="55" width="36" height="58" rx="6" fill="#DFC490" />
              <rect x="0" y="0" width="60" height="60" rx="12" fill="#FAF8F3" stroke="#1B3A8C" strokeWidth="2.2" />
              <line x1="30" y1="-22" x2="30" y2="70" stroke="#1B3A8C" strokeWidth="1.5" strokeDasharray="4 4" />
            </g>

            {/* Right Tilted Abutment */}
            <g transform={`translate(265, 72) rotate(${-tiltDeg}, 35, 65)`}>
              <rect x="14" y="55" width="42" height="58" rx="6" fill="#DFC490" />
              <rect
                x="0"
                y="0"
                width="70"
                height="62"
                rx="14"
                fill="#FAF8F3"
                stroke={absTilt > 12 ? '#DC2626' : '#1B3A8C'}
                strokeWidth="2.4"
              />
              {/* Pulp horn hazard */}
              <path d="M26 24 L35 55 L44 24 Q35 16 26 24 Z" fill="#C93B4B" opacity="0.7" />
              <line x1="35" y1="-22" x2="35" y2="75" stroke="#DC2626" strokeWidth="1.5" strokeDasharray="4 4" />
            </g>

            {/* Pontic Span Indicator */}
            <line x1="145" y1="100" x2={260 - ponticSpaceDeltaMm * 10} y2="100" stroke="#C9A24B" strokeWidth="3" />
            <text x="202" y="92" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1B3A8C">
              Pontic Space {(8.0 - ponticSpaceDeltaMm).toFixed(1)} mm
            </text>
          </svg>
        </div>
      }
      controls={
        <div className="space-y-4 text-xs">
          <div>
            <div className="flex items-center justify-between font-semibold text-[#0B1F4D] dark:text-[#E9EDF5] mb-1">
              <label htmlFor="l3-axial-tilt">Abutment Tilting / Rotation</label>
              <span className="font-mono-tabular text-[#1B3A8C] dark:text-[#E6C675]">
                {tiltDeg}°
              </span>
            </div>
            <input
              id="l3-axial-tilt"
              type="range"
              min={-28}
              max={28}
              step={1}
              value={tiltDeg}
              onChange={(e) => setTiltDeg(parseInt(e.target.value, 10))}
              className="pd-slider"
            />
          </div>

          <ul className="space-y-1.5 text-[#0B1F4D] dark:text-[#E5EAF5] list-disc pl-4">
            <li>
              <strong>Torque &amp; Exclusion:</strong> Severe rotation, tilting, or overlapping can damage supporting bone or loosen retainers, excluding the tooth.
            </li>
            <li>
              <strong>Pulp Danger:</strong> Aligning a tilted tooth via conventional reduction causes over-reduction on the mesial/tilted wall, endangering pulp health.
            </li>
            <li>
              <strong>Pontic Space Change:</strong> Rotation alters available span width ({ponticSpaceDeltaMm >= 0 ? 'narrowed' : 'widened'} by {Math.abs(ponticSpaceDeltaMm).toFixed(1)} mm).
            </li>
          </ul>
        </div>
      }
    />
  );
};
