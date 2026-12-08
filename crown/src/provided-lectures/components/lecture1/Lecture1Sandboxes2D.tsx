import React, { useState } from 'react';
import { RotateCcw, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { SandboxShell } from '../SandboxShell';

/* ============================================================================
   2D SANDBOX 1.3: Prosthodontic Branches & Crown Coverage/Material Classifier
   ============================================================================ */
type BranchKey = 'fixed' | 'removable' | 'implant' | 'maxillofacial';

const BRANCHES: Record<
  BranchKey,
  { title: string; sub: string; desc: string; example: string }
> = {
  fixed: {
    title: '1. Fixed Prosthodontics (FPDs)',
    sub: 'Crown & Bridge Prosthodontics',
    desc: 'Restores damaged teeth with artificial crowns and replaces missing natural teeth with a prosthesis permanently cemented in place.',
    example: 'Extracoronal crowns, veneers, inlays, onlays, pinlages, fixed bridges',
  },
  removable: {
    title: '2. Removable Prosthodontics',
    sub: 'Complete Denture & RPDs',
    desc: 'Replaces missing teeth and supporting structures using prostheses that can be inserted and removed by the patient.',
    example: 'a) Complete Denture · b) Removable Partial Denture (RPD)',
  },
  implant: {
    title: '3. Implant Prosthodontics',
    sub: 'Osseointegrated Support',
    desc: 'Restores missing teeth using prostheses supported by osseointegrated implants placed in the jawbone.',
    example: 'Implant-supported crowns and fixed partial dentures',
  },
  maxillofacial: {
    title: '4. Maxillofacial Prosthodontics',
    sub: 'Jaw & Facial Reconstruction',
    desc: 'Rehabilitates patients with defects or disabilities of the jaws and surrounding oral/facial structures.',
    example: 'Obturators and maxillofacial prostheses',
  },
};

export const ProsthodonticClassification2D: React.FC = () => {
  const [branch, setBranch] = useState<BranchKey>('fixed');
  const [coverageMode, setCoverageMode] = useState<'complete' | 'partial' | 'post'>('complete');
  const [materialMode, setMaterialMode] = useState<'metal' | 'non-metal' | 'pfm'>('pfm');

  const activeBranch = BRANCHES[branch];

  return (
    <SandboxShell
      indexLabel="Lab 1.3"
      modeLabel="2D Interactive Sandbox"
      title="Prosthodontic Branches & Crown Classification Visualizer"
      subtitle="Explore the four branches of prosthodontics alongside interactive cross-sections of crown coverage areas and construction materials."
      footerNote="Source: Lecture 1, pp. 1–2 (Branches of Prosthodontics & Classifications of Crowns)."
      stage={
        <div className="space-y-4">
          {/* Interactive 4-Branch selector */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {(Object.keys(BRANCHES) as BranchKey[]).map((key) => {
              const b = BRANCHES[key];
              const active = key === branch;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setBranch(key)}
                  className={`min-h-[48px] px-3 py-2 rounded-lg border text-left transition-colors cursor-pointer ${
                    active
                      ? 'border-[#1B3A8C] bg-[#1B3A8C] text-white dark:border-[#C9A24B] dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                      : 'border-[#D9DDE4] dark:border-[#1E3361] bg-white dark:bg-[#0D1A38] text-[#0B1F4D] dark:text-[#E5EAF5] hover:border-[#1B3A8C]'
                  }`}
                >
                  <div className="text-xs font-bold leading-tight">{b.title}</div>
                  <div className="text-[11px] opacity-80 mt-0.5 truncate">{b.sub}</div>
                </button>
              );
            })}
          </div>

          {/* Interactive 2D Tooth Cross-Section SVG */}
          <div className="rounded-xl border border-[#DCE1EA] dark:border-[#1E3361] bg-white dark:bg-[#0B1630] p-4 flex flex-col sm:flex-row items-center gap-5">
            <svg
              viewBox="0 0 260 230"
              className="w-56 sm:w-64 shrink-0"
              role="img"
              aria-label={`2D cross-section of ${coverageMode} crown in ${materialMode} material`}
            >
              {/* Gingiva */}
              <path
                d="M25 145 Q75 130 130 135 Q185 130 235 145 L235 215 L25 215 Z"
                fill="#D9848F"
                opacity="0.32"
              />
              {/* Root */}
              <path
                d="M92 125 L102 205 Q130 215 158 205 L168 125 Z"
                fill="#DFC490"
                stroke="#A88A52"
                strokeWidth="2"
              />
              {/* Pulp / Canal */}
              <path
                d="M118 85 L125 192 L135 192 L142 85 Q130 72 118 85 Z"
                fill="#C93B4B"
                opacity="0.75"
              />
              {/* Prepared Dentin Core (hidden if complete replacement post crown) */}
              {coverageMode !== 'post' && (
                <path
                  d="M84 125 L92 58 Q130 48 168 58 L176 125 Z"
                  fill="#E6CFA1"
                  stroke="#B89B62"
                  strokeWidth="2"
                />
              )}
              {/* Post inside canal when post crown */}
              {coverageMode === 'post' && (
                <path
                  d="M123 68 L126 185 L134 185 L137 68 L152 68 L145 124 L115 124 L108 68 Z"
                  fill="#C9A24B"
                  stroke="#8C6B1F"
                  strokeWidth="2"
                />
              )}

              {/* Crown Outer Shell based on Coverage & Material */}
              {coverageMode === 'partial' ? (
                <>
                  {/* Intact Buccal Enamel Left */}
                  <path
                    d="M78 125 L82 48 Q105 38 118 44 L118 125 Z"
                    fill="#F4EFE3"
                    stroke="#C6BEAD"
                    strokeWidth="2"
                  />
                  {/* Partial 3/4 or 7/8 Metal Coverage Right + Occlusal */}
                  <path
                    d="M118 44 Q155 34 178 48 L184 125 L168 125 L162 58 L118 58 Z"
                    fill={materialMode === 'non-metal' ? '#FBF8F0' : '#C9A24B'}
                    stroke="#8C6B1F"
                    strokeWidth="2"
                  />
                </>
              ) : (
                <>
                  {/* PFM inner metal coping */}
                  {materialMode === 'pfm' && (
                    <path
                      d="M80 125 L88 52 Q130 42 172 52 L180 125 L170 125 L164 60 L96 60 L90 125 Z"
                      fill="#9CA6B8"
                      stroke="#606B82"
                      strokeWidth="1.5"
                    />
                  )}
                  <path
                    d="M74 125 L80 42 Q105 28 130 38 Q155 28 180 42 L186 125 L172 125 L167 52 Q130 42 93 52 L88 125 Z"
                    fill={
                      materialMode === 'metal'
                        ? '#C9A24B'
                        : materialMode === 'non-metal'
                        ? '#FAF8F3'
                        : '#F7F3EA'
                    }
                    stroke={materialMode === 'metal' ? '#8C6B1F' : '#1B3A8C'}
                    strokeWidth="2"
                  />
                </>
              )}

              <text x="130" y="22" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1B3A8C" className="dark:fill-[#E6C675]">
                {coverageMode === 'complete'
                  ? 'Complete Coverage'
                  : coverageMode === 'partial'
                  ? 'Partial (3/4 or 7/8) Coverage'
                  : 'Complete Replacement (Post Crown)'}
              </text>
            </svg>

            <div className="space-y-2 text-xs sm:text-sm text-[#0B1F4D] dark:text-[#E5EAF5]">
              <div className="font-bold text-[#1B3A8C] dark:text-[#E6C675]">
                {activeBranch.title}
              </div>
              <p className="leading-relaxed">{activeBranch.desc}</p>
              <div className="text-xs text-[#5A6782] dark:text-[#9CB0D9]">
                <span className="font-semibold">Examples: </span>
                {activeBranch.example}
              </div>
            </div>
          </div>
        </div>
      }
      controls={
        <div className="space-y-4">
          <div>
            <div className="text-xs font-semibold text-[#5A6782] dark:text-[#9CB0D9] mb-2">
              A) Coverage Area Classification
            </div>
            <div className="space-y-1.5">
              {[
                { id: 'complete' as const, label: '1. Complete Crown (Full coverage)' },
                { id: 'partial' as const, label: '2. Partial Crown (3/4 or 7/8 Crown)' },
                { id: 'post' as const, label: '3. Complete Replacement (Post Crown)' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setCoverageMode(opt.id)}
                  className={`w-full min-h-[40px] px-3 py-2 rounded-lg text-xs font-semibold text-left transition-colors cursor-pointer ${
                    coverageMode === opt.id
                      ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                      : 'bg-[#F4F5F8] text-[#0B1F4D] hover:bg-[#E6E8EC] dark:bg-[#132347] dark:text-[#DDE5F7]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="text-xs font-semibold text-[#5A6782] dark:text-[#9CB0D9] mb-2">
              B) Construction Material Classification
            </div>
            <div className="space-y-1.5">
              {[
                { id: 'metal' as const, label: '1. Metal (Gold alloy & alternatives)' },
                { id: 'non-metal' as const, label: '2. Non-Metal (Acrylic, Zirconium, Porcelain)' },
                { id: 'pfm' as const, label: '3. Combination (Metal + Ceramic / PFM)' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setMaterialMode(opt.id)}
                  className={`w-full min-h-[40px] px-3 py-2 rounded-lg text-xs font-semibold text-left transition-colors cursor-pointer ${
                    materialMode === opt.id
                      ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                      : 'bg-[#F4F5F8] text-[#0B1F4D] hover:bg-[#E6E8EC] dark:bg-[#132347] dark:text-[#DDE5F7]'
                  }`}
                >
                  {opt.label}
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
   2D SANDBOX 1.4: Sequelae of Unreplaced Single Tooth Loss
   ============================================================================ */
export const ToothLossSequelae2D: React.FC = () => {
  const [molarMissing, setMolarMissing] = useState(true);
  const [monthsElapsed, setMonthsElapsed] = useState(65); // 0 to 100 progression

  const factor = molarMissing ? monthsElapsed / 100 : 0;
  const superEruption = factor * 24;
  const distalTiltDeg = factor * 20;
  const mesialDrift = factor * 14;
  const boneLoss = factor * 18;

  return (
    <SandboxShell
      indexLabel="Lab 1.4"
      modeLabel="2D Interactive Sandbox"
      title="Force Equilibrium & Sequelae of Unreplaced Tooth Loss"
      subtitle="Remove the mandibular first molar and advance the timeline to observe super-eruption, tilting/drifting, loss of proximal contact, and periodontal breakdown."
      footerNote="Source: Lecture 1, p. 5–6 (Why do a Fixed Partial Denture?)."
      stage={
        <div className="rounded-xl border border-[#DCE1EA] dark:border-[#1E3361] bg-white dark:bg-[#0B1630] p-4">
          <svg
            viewBox="0 0 540 280"
            className="w-full h-auto"
            role="img"
            aria-label="2D sagittal dental arch demonstrating super-eruption and tilting after tooth loss"
          >
            {/* Upper Alveolar Bone & Gingiva */}
            <rect x="20" y="15" width="500" height="58" rx="8" fill="#E8D2D5" opacity="0.55" />
            {/* Lower Alveolar Bone & Gingiva */}
            <path
              d={`M20 205 L195 205 Q270 ${205 + boneLoss} 345 205 L520 205 L520 265 L20 265 Z`}
              fill="#E8D2D5"
              opacity="0.55"
            />

            {/* Upper Teeth: Premolar 1, Premolar 2, Opposing Molar (Super-erupts), Molar 2 */}
            <g transform="translate(80, 62)">
              <rect x="0" y="0" width="56" height="62" rx="14" fill="#FAF8F3" stroke="#1B3A8C" strokeWidth="2" />
              <text x="28" y="36" textAnchor="middle" fontSize="11" fontWeight="600" fill="#0B1F4D">Max 4</text>
            </g>
            <g transform="translate(142, 62)">
              <rect x="0" y="0" width="56" height="62" rx="14" fill="#FAF8F3" stroke="#1B3A8C" strokeWidth="2" />
              <text x="28" y="36" textAnchor="middle" fontSize="11" fontWeight="600" fill="#0B1F4D">Max 5</text>
            </g>
            {/* Opposing Upper 1st Molar (Super-erupts downward) */}
            <g transform={`translate(208, ${62 + superEruption})`}>
              <rect
                x="0"
                y="-26"
                width="102"
                height="28"
                rx="6"
                fill="#DFC490"
                opacity={factor > 0.15 ? 0.9 : 0}
              />
              <rect
                x="0"
                y="0"
                width="102"
                height="68"
                rx="16"
                fill="#FAF8F3"
                stroke={factor > 0.3 ? '#D9383A' : '#1B3A8C'}
                strokeWidth="2.4"
              />
              <text x="51" y="38" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0B1F4D">
                Opposing 6
              </text>
              {factor > 0.2 && (
                <path
                  d="M51 -8 L51 12 M44 5 L51 12 L58 5"
                  stroke="#D9383A"
                  strokeWidth="2.5"
                  fill="none"
                />
              )}
            </g>
            <g transform="translate(320, 62)">
              <rect x="0" y="0" width="96" height="66" rx="16" fill="#FAF8F3" stroke="#1B3A8C" strokeWidth="2" />
              <text x="48" y="38" textAnchor="middle" fontSize="11" fontWeight="600" fill="#0B1F4D">Max 7</text>
            </g>

            {/* Lower Teeth: Premolar 1, Premolar 2 (drifts distally), Missing/Present Lower 6, Lower 7 (tilts mesially) */}
            <g transform="translate(80, 142)">
              <rect x="0" y="0" width="56" height="66" rx="14" fill="#FAF8F3" stroke="#1B3A8C" strokeWidth="2" />
              <text x="28" y="38" textAnchor="middle" fontSize="11" fontWeight="600" fill="#0B1F4D">Mand 4</text>
            </g>
            {/* Mand 5 drifts & opens proximal contact */}
            <g transform={`translate(${142 + mesialDrift}, 142) rotate(${factor * 6}, 28, 60)`}>
              <rect x="0" y="0" width="56" height="66" rx="14" fill="#FAF8F3" stroke="#1B3A8C" strokeWidth="2" />
              <text x="28" y="38" textAnchor="middle" fontSize="11" fontWeight="600" fill="#0B1F4D">Mand 5</text>
            </g>

            {/* Mand 6 — either present OR extracted */}
            {!molarMissing ? (
              <g transform="translate(208, 138)">
                <rect x="0" y="0" width="102" height="70" rx="16" fill="#C9A24B" fillOpacity="0.22" stroke="#C9A24B" strokeWidth="2.5" />
                <text x="51" y="39" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0B1F4D">
                  Mand 6 (Intact / FPD)
                </text>
              </g>
            ) : (
              <g>
                <text x="259" y="182" textAnchor="middle" fontSize="11" fontWeight="600" fill="#9A3412">
                  Edentulous Space
                </text>
                {factor > 0.2 && (
                  <text x="142" y="175" textAnchor="middle" fontSize="10" fontWeight="700" fill="#D9383A">
                    Food Trap
                  </text>
                )}
              </g>
            )}

            {/* Mand 7 tilts mesially into space */}
            <g transform={`translate(${320 - mesialDrift * 0.6}, 138) rotate(${-distalTiltDeg}, 30, 68)`}>
              <rect
                x="0"
                y="0"
                width="98"
                height="70"
                rx="16"
                fill="#FAF8F3"
                stroke={factor > 0.3 ? '#D9383A' : '#1B3A8C'}
                strokeWidth="2.4"
              />
              <text x="49" y="39" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0B1F4D">
                Mand 7
              </text>
            </g>
          </svg>
        </div>
      }
      controls={
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setMolarMissing(true)}
              className={`flex-1 min-h-[42px] px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                molarMissing
                  ? 'bg-rose-700 text-white'
                  : 'bg-[#F4F5F8] text-[#0B1F4D] dark:bg-[#132347] dark:text-[#DDE5F7]'
              }`}
            >
              1. Extract Mandibular 6
            </button>
            <button
              type="button"
              onClick={() => setMolarMissing(false)}
              className={`flex-1 min-h-[42px] px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                !molarMissing
                  ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                  : 'bg-[#F4F5F8] text-[#0B1F4D] dark:bg-[#132347] dark:text-[#DDE5F7]'
              }`}
            >
              2. Replace with FPD
            </button>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-[#0B1F4D] dark:text-[#E9EDF5] mb-1">
              <label htmlFor="l1-sequelae-slider">Time Without Replacement</label>
              <span className="font-mono-tabular text-[#1B3A8C] dark:text-[#E6C675]">
                {molarMissing ? `${monthsElapsed}% progression` : 'Balanced (0%)'}
              </span>
            </div>
            <input
              id="l1-sequelae-slider"
              type="range"
              min={0}
              max={100}
              step={1}
              disabled={!molarMissing}
              value={monthsElapsed}
              onChange={(e) => setMonthsElapsed(parseInt(e.target.value, 10))}
              className="pd-slider"
            />
          </div>

          <ul className="space-y-1.5 text-xs text-[#0B1F4D] dark:text-[#E5EAF5]">
            <li className="flex items-start gap-2">
              {factor > 0.25 ? (
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              ) : (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              )}
              <span>
                <strong>Super-eruption:</strong> Opposing tooth extrudes → gingival recession, traumatic occlusion, bony support loss.
              </span>
            </li>
            <li className="flex items-start gap-2">
              {factor > 0.25 ? (
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              ) : (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              )}
              <span>
                <strong>Tilting &amp; Drifting:</strong> Mand 7 tilts mesially ({distalTiltDeg.toFixed(0)}°), opening proximal contacts.
              </span>
            </li>
            <li className="flex items-start gap-2">
              {factor > 0.25 ? (
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              ) : (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              )}
              <span>
                <strong>Loss of Proximal Contact &amp; Function:</strong> Food stagnation, pocketing, sub-gingival caries, diffuse atrophy &amp; unilateral mastication.
              </span>
            </li>
          </ul>
        </div>
      }
    />
  );
};

/* ============================================================================
   2D SANDBOX 1.5: Posterior Bite Collapse & Vertical Facial Height
   ============================================================================ */
export const PosteriorBiteCollapse2D: React.FC = () => {
  const [stage, setStage] = useState<0 | 1 | 2>(0);

  const stages = [
    {
      heightMm: 60,
      label: 'Stage 1: Balanced Harmony (60 mm)',
      anteriorFlareDeg: 0,
      posteriorPresent: true,
      note: 'Back teeth support facial height & chew food while front teeth cut food, protect back teeth in lateral movements, and provide your smile.',
    },
    {
      heightMm: 59,
      label: 'Stage 2: Recent Posterior Loss (59 mm)',
      anteriorFlareDeg: 5,
      posteriorPresent: false,
      note: 'Loss of back teeth places excessive pressure on front teeth, initiating tooth shifting and slight loss of lower third facial height.',
    },
    {
      heightMm: 57,
      label: 'Stage 3: Posterior Bite Collapse (57 mm)',
      anteriorFlareDeg: 14,
      posteriorPresent: false,
      note: 'Remaining teeth shift, anterior teeth splay forward under excessive load, TMJ dysfunction/spasm risk rises, and extended ortho + cast restorations may be required.',
    },
  ];

  const active = stages[stage];
  const jawDropPx = stage === 0 ? 0 : stage === 1 ? 6 : 16;

  return (
    <SandboxShell
      indexLabel="Lab 1.5"
      modeLabel="2D Interactive Sandbox"
      title="Posterior Bite Collapse & Facial Height Simulator"
      subtitle="Step through Figures 1–3 from Lecture 1 to visualize how losing posterior support lowers lower-third facial height (60 mm → 59 mm → 57 mm) and splays anterior teeth."
      footerNote="Source: Lecture 1, pp. 6–8 (Posterior Bite Collapse, General Effects & When No Prosthetic Treatment Is Indicated)."
      stage={
        <div className="rounded-xl border border-[#DCE1EA] dark:border-[#1E3361] bg-white dark:bg-[#0B1630] p-4">
          <svg
            viewBox="0 0 440 240"
            className="w-full h-auto"
            role="img"
            aria-label={`Facial height ${active.heightMm} mm during ${active.label}`}
          >
            {/* Maxilla */}
            <path d="M50 30 L300 30 L300 88 L50 88 Z" fill="#F0DFD8" opacity="0.6" />
            {/* Upper Posterior Teeth */}
            {[70, 120, 170].map((x) => (
              <rect
                key={x}
                x={x}
                y="78"
                width="42"
                height="34"
                rx="8"
                fill="#FAF8F3"
                stroke="#1B3A8C"
                strokeWidth="2"
              />
            ))}
            {/* Upper Anterior Incisor (flares forward as stage increases) */}
            <g transform={`translate(245, 78) rotate(${-active.anteriorFlareDeg}, 12, 0)`}>
              <rect x="0" y="0" width="24" height="40" rx="7" fill="#FAF8F3" stroke={stage === 2 ? '#D9383A' : '#1B3A8C'} strokeWidth="2.2" />
            </g>

            {/* Mandible (moves upward as vertical height collapses) */}
            <g transform={`translate(0, ${-jawDropPx})`}>
              <path d="M50 154 L300 154 L300 212 L50 212 Z" fill="#F0DFD8" opacity="0.6" />
              {active.posteriorPresent ? (
                [70, 120, 170].map((x) => (
                  <rect
                    key={x}
                    x={x}
                    y="122"
                    width="42"
                    height="36"
                    rx="8"
                    fill="#FAF8F3"
                    stroke="#1B3A8C"
                    strokeWidth="2"
                  />
                ))
              ) : (
                <text x="140" y="145" textAnchor="middle" fontSize="11" fontWeight="600" fill="#B91C1C">
                  Posterior Teeth Lost
                </text>
              )}
              <g transform={`translate(242, 122) rotate(${active.anteriorFlareDeg * 0.6}, 12, 36)`}>
                <rect x="0" y="0" width="22" height="36" rx="7" fill="#FAF8F3" stroke={stage === 2 ? '#D9383A' : '#1B3A8C'} strokeWidth="2.2" />
              </g>
            </g>

            {/* Facial Height Calliper Dimension */}
            <line x1="335" y1="38" x2="415" y2="38" stroke="#1B3A8C" strokeWidth="1.5" />
            <line x1="335" y1={202 - jawDropPx} x2="415" y2={202 - jawDropPx} stroke="#1B3A8C" strokeWidth="1.5" />
            <line x1="375" y1="38" x2="375" y2={202 - jawDropPx} stroke="#C9A24B" strokeWidth="2.5" />
            <text
              x="375"
              y="122"
              textAnchor="middle"
              fontSize="20"
              fontWeight="700"
              fill={stage === 2 ? '#D9383A' : '#1B3A8C'}
              className="font-mono-tabular"
            >
              {active.heightMm} mm
            </text>
            <text x="375" y="140" textAnchor="middle" fontSize="10" fontWeight="600" fill="#5A6782">
              Lower 1/3 Height
            </text>
          </svg>
        </div>
      }
      controls={
        <div className="space-y-4">
          <div className="space-y-1.5">
            {stages.map((st, idx) => (
              <button
                key={st.heightMm}
                type="button"
                onClick={() => setStage(idx as 0 | 1 | 2)}
                className={`w-full min-h-[42px] px-3 py-2 rounded-lg text-xs font-semibold text-left transition-colors cursor-pointer ${
                  stage === idx
                    ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                    : 'bg-[#F4F5F8] text-[#0B1F4D] hover:bg-[#E6E8EC] dark:bg-[#132347] dark:text-[#DDE5F7]'
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>

          <p className="text-xs sm:text-sm text-[#0B1F4D] dark:text-[#E5EAF5] leading-relaxed">
            {active.note}
          </p>

          <div className="p-3 rounded-lg bg-[#FAF8F3] dark:bg-[#08132B] border border-[#E6E8EC] dark:border-[#1E3361] text-xs space-y-1">
            <div className="font-bold text-[#1B3A8C] dark:text-[#E6C675]">
              When No Prosthetic Treatment May Be Decided:
            </div>
            <p className="text-[#4A556E] dark:text-[#B8C4DD]">
              1) Long-standing edentulous space with little/no drifting or elongation · 2) Lack of distal abutment · 3) Patient perceives no functional, occlusal, or aesthetic impairment.
            </p>
          </div>
        </div>
      }
    />
  );
};

/* ============================================================================
   2D SANDBOX 1.6: Bridge Unit Counter & Terminology Interactive Lab
   ============================================================================ */
type SlotState = 'abutment' | 'pontic' | 'natural';

export const BridgeUnitBuilder2D: React.FC = () => {
  // 5-tooth posterior segment: 0..4
  const [slots, setSlots] = useState<SlotState[]>([
    'abutment',
    'pontic',
    'abutment',
    'natural',
    'natural',
  ]);

  const toggleSlot = (idx: number) => {
    setSlots((prev) => {
      const next = [...prev];
      const order: SlotState[] = ['natural', 'abutment', 'pontic'];
      const currIdx = order.indexOf(next[idx]);
      next[idx] = order[(currIdx + 1) % order.length];
      return next;
    });
  };

  const abutmentCount = slots.filter((s) => s === 'abutment').length;
  const ponticCount = slots.filter((s) => s === 'pontic').length;
  const unitCount = abutmentCount + ponticCount;

  // Detect Pier abutment (abutment with pontics on both left and right sides)
  const pierIndices = slots
    .map((s, i) =>
      s === 'abutment' && slots[i - 1] === 'pontic' && slots[i + 1] === 'pontic' ? i : -1
    )
    .filter((i) => i !== -1);

  const loadPreset = (preset: '3-unit' | 'pier-5') => {
    if (preset === '3-unit') {
      setSlots(['natural', 'abutment', 'pontic', 'abutment', 'natural']);
    } else {
      setSlots(['abutment', 'pontic', 'abutment', 'pontic', 'abutment']);
    }
  };

  return (
    <SandboxShell
      indexLabel="Lab 1.6"
      modeLabel="2D Interactive Sandbox"
      title="Bridge Unit Counter & Pier Abutment Builder"
      subtitle="Tap any tooth position in the arch segment to cycle between Natural Tooth, Abutment (Retainer), and Missing Tooth (Pontic) and watch units and pier abutments update live."
      footerNote="Source: Lecture 1, pp. 3–4 (Unit, Abutment, Pontic, Span, Saddle, Pier)."
      stage={
        <div className="space-y-4">
          <div className="grid grid-cols-5 gap-2">
            {slots.map((state, idx) => {
              const isPier = pierIndices.includes(idx);
              const toothLabels = ['Premolar 1', 'Premolar 2', 'Molar 1', 'Molar 2', 'Molar 3'];
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => toggleSlot(idx)}
                  className={`min-h-[112px] p-2.5 rounded-xl border flex flex-col items-center justify-between text-center transition-colors cursor-pointer ${
                    state === 'abutment'
                      ? 'border-[#1B3A8C] bg-[#1B3A8C]/10 dark:border-[#C9A24B] dark:bg-[#C9A24B]/20'
                      : state === 'pontic'
                      ? 'border-[#C9A24B] bg-[#FAF8F3] dark:bg-[#132347] border-dashed'
                      : 'border-[#DCE1EA] bg-white dark:border-[#1E3361] dark:bg-[#0D1A38]'
                  }`}
                >
                  <span className="text-[11px] font-semibold text-[#5A6782] dark:text-[#9CB0D9]">
                    {toothLabels[idx]}
                  </span>
                  <div
                    className={`w-10 h-11 rounded-lg border-2 flex items-center justify-center text-xs font-bold ${
                      state === 'abutment'
                        ? 'bg-[#1B3A8C] border-[#C9A24B] text-white'
                        : state === 'pontic'
                        ? 'bg-[#C9A24B] border-[#8C6B1F] text-[#0B1F4D]'
                        : 'bg-[#F4F5F8] border-[#CBD2DF] text-[#4A556E] dark:bg-[#182B56] dark:border-[#2C4682] dark:text-[#D5DFF5]'
                    }`}
                  >
                    {state === 'abutment' ? (isPier ? 'PIER' : 'ABT') : state === 'pontic' ? 'PONT' : 'NAT'}
                  </div>
                  <span className="text-[11px] font-bold text-[#0B1F4D] dark:text-[#F5F3EE] capitalize">
                    {isPier ? 'Pier Abutment' : state}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="p-3 rounded-lg bg-white dark:bg-[#0D1A38] border border-[#E6E8EC] dark:border-[#1E3361]">
              <div className="text-[11px] text-[#5A6782] dark:text-[#9CB0D9]">Retainers</div>
              <div className="text-xl font-bold font-mono-tabular text-[#1B3A8C] dark:text-[#E6C675]">
                {abutmentCount}
              </div>
            </div>
            <div className="p-3 rounded-lg bg-white dark:bg-[#0D1A38] border border-[#E6E8EC] dark:border-[#1E3361]">
              <div className="text-[11px] text-[#5A6782] dark:text-[#9CB0D9]">Pontics</div>
              <div className="text-xl font-bold font-mono-tabular text-[#1B3A8C] dark:text-[#E6C675]">
                {ponticCount}
              </div>
            </div>
            <div className="p-3 rounded-lg bg-white dark:bg-[#0D1A38] border border-[#E6E8EC] dark:border-[#1E3361]">
              <div className="text-[11px] text-[#5A6782] dark:text-[#9CB0D9]">Total Bridge Units</div>
              <div className="text-xl font-bold font-mono-tabular text-[#1B3A8C] dark:text-[#E6C675]">
                {unitCount > 0 ? `${unitCount}-Unit` : '0-Unit'}
              </div>
            </div>
          </div>
        </div>
      }
      controls={
        <div className="space-y-4">
          <div className="space-y-2">
            <div className="text-xs font-semibold text-[#5A6782] dark:text-[#9CB0D9]">
              Quick Presets
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => loadPreset('3-unit')}
                className="min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#F4F5F8] hover:bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132347] dark:text-[#DDE5F7] cursor-pointer"
              >
                3-Unit Premolar Bridge
              </button>
              <button
                type="button"
                onClick={() => loadPreset('pier-5')}
                className="min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#F4F5F8] hover:bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132347] dark:text-[#DDE5F7] cursor-pointer"
              >
                5-Unit Pier Bridge
              </button>
              <button
                type="button"
                onClick={() => loadPreset('3-unit')}
                aria-label="Reset unit builder"
                className="min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold border border-[#D0D6E0] dark:border-[#274073] text-[#0B1F4D] dark:text-[#E9EDF5] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Reset
              </button>
            </div>
          </div>

          <div className="p-3.5 rounded-lg bg-[#FAF8F3] dark:bg-[#08132B] border border-[#E6E8EC] dark:border-[#1E3361] space-y-1.5 text-xs sm:text-sm text-[#0B1F4D] dark:text-[#E5EAF5]">
            <p>
              <strong>Unit Formula:</strong> Retainers ({abutmentCount}) + Pontics ({ponticCount}) ={' '}
              <span className="font-mono-tabular font-bold">{unitCount} Units</span>.
            </p>
            <p>
              {pierIndices.length > 0
                ? `Pier Abutment detected at slot ${pierIndices.map((i) => i + 1).join(', ')} — standing between two abutments and supporting two pontics.`
                : 'A bridge replacing 1 missing tooth using 2 adjacent abutments is a 3-Unit Bridge.'}
            </p>
          </div>
        </div>
      }
    />
  );
};
