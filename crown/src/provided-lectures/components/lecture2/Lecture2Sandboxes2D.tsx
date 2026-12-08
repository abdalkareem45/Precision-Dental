import React, { useState } from 'react';
import { CheckCircle2, AlertTriangle, XCircle } from 'lucide-react';
import { SandboxShell } from '../SandboxShell';

/* ============================================================================
   2D SANDBOX 2.3: Occlusal Force Transmission & FPD vs RPD Comparison
   ============================================================================ */
export const ForceTransmissionFpdVsRpd2D: React.FC = () => {
  const [mode, setMode] = useState<'fpd' | 'rpd'>('fpd');

  return (
    <SandboxShell
      indexLabel="Lab 2.3"
      modeLabel="2D Interactive Sandbox"
      title="Occlusal Force Transmission: FPD vs. RPD"
      subtitle="Compare how a fixed bridge transmits chewing forces naturally through the periodontium into alveolar bone, whereas an RPD loads the muco-periosteum and underlying bone."
      footerNote="Source: Lecture 2, pp. 1–4 (General & Local Indications and Advantages over RPDs)."
      stage={
        <div className="rounded-xl border border-[#DCE1EA] dark:border-[#1E3361] bg-white dark:bg-[#0B1630] p-4">
          <svg
            viewBox="0 0 460 240"
            className="w-full h-auto"
            role="img"
            aria-label={
              mode === 'fpd'
                ? 'FPD transmitting occlusal force through PDL to alveolar bone'
                : 'RPD transmitting occlusal force through acrylic flange onto muco-periosteum'
            }
          >
            {/* Alveolar Bone */}
            <path d="M30 135 L430 135 L430 225 L30 225 Z" fill="#E3D8C4" opacity="0.65" />
            {/* Muco-periosteum */}
            <path d="M30 122 L430 122 L430 140 L30 140 Z" fill="#D9848F" opacity="0.7" />

            {/* Two abutment teeth */}
            {[95, 335].map((x) => (
              <g key={x} transform={`translate(${x}, 55)`}>
                <path d="M12 68 L22 155 L42 155 L52 68 Z" fill="#DFC490" stroke="#9D7826" strokeWidth="2" />
                <rect x="0" y="0" width="64" height="70" rx="14" fill="#FAF8F3" stroke="#1B3A8C" strokeWidth="2.2" />
              </g>
            ))}

            {mode === 'fpd' ? (
              <g>
                {/* FPD Pontic & Rigid Connectors */}
                <rect x="155" y="76" width="32" height="16" fill="#C9A24B" />
                <rect x="303" y="76" width="32" height="16" fill="#C9A24B" />
                <rect x="184" y="60" width="122" height="56" rx="16" fill="#FBF8F0" stroke="#1B3A8C" strokeWidth="2.5" />
                <text x="245" y="92" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0B1F4D">
                  FPD Pontic (Point Contact)
                </text>

                {/* Force vectors routed into abutment PDL & alveolar bone */}
                <path d="M245 25 L245 52" stroke="#1B3A8C" strokeWidth="3" />
                <path d="M238 45 L245 54 L252 45" stroke="#1B3A8C" strokeWidth="2.5" fill="none" />
                <path d="M210 85 L127 85 L127 198" stroke="#059669" strokeWidth="2.8" strokeDasharray="5 3" fill="none" />
                <path d="M280 85 L367 85 L367 198" stroke="#059669" strokeWidth="2.8" strokeDasharray="5 3" fill="none" />
                <text x="245" y="212" textAnchor="middle" fontSize="11" fontWeight="700" fill="#065F46">
                  Natural Force Path: Periodontium → Alveolar Bone
                </text>
              </g>
            ) : (
              <g>
                {/* Bulky Acrylic RPD saddle + clasps */}
                <path d="M158 100 L332 100 L332 126 L158 126 Z" fill="#D97B8A" stroke="#9F1239" strokeWidth="2" />
                <rect x="184" y="58" width="122" height="50" rx="14" fill="#FAF8F3" stroke="#9F1239" strokeWidth="2" />
                <text x="245" y="88" textAnchor="middle" fontSize="11" fontWeight="700" fill="#881337">
                  Bulky RPD Acrylic Base
                </text>
                {/* Clasp arms pushing laterally */}
                <path d="M160 88 L125 88" stroke="#64748B" strokeWidth="4" />
                <path d="M330 88 L365 88" stroke="#64748B" strokeWidth="4" />
                {/* Direct pressure arrows on muco-periosteum */}
                {[205, 245, 285].map((ax) => (
                  <g key={ax}>
                    <line x1={ax} y1="108" x2={ax} y2="155" stroke="#DC2626" strokeWidth="2.6" />
                    <path d={`M${ax - 5} 148 L${ax} 157 L${ax + 5} 148`} stroke="#DC2626" strokeWidth="2" fill="none" />
                  </g>
                ))}
                <text x="245" y="212" textAnchor="middle" fontSize="11" fontWeight="700" fill="#991B1B">
                  Unnatural Load: Muco-periosteum → Underlying Bone
                </text>
              </g>
            )}
          </svg>
        </div>
      }
      controls={
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setMode('fpd')}
              className={`min-h-[42px] px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                mode === 'fpd'
                  ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                  : 'bg-[#F4F5F8] text-[#0B1F4D] dark:bg-[#132347] dark:text-[#DDE5F7]'
              }`}
            >
              Fixed Bridge (FPD)
            </button>
            <button
              type="button"
              onClick={() => setMode('rpd')}
              className={`min-h-[42px] px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                mode === 'rpd'
                  ? 'bg-rose-700 text-white'
                  : 'bg-[#F4F5F8] text-[#0B1F4D] dark:bg-[#132347] dark:text-[#DDE5F7]'
              }`}
            >
              Removable (RPD)
            </button>
          </div>

          {mode === 'fpd' ? (
            <ul className="space-y-1.5 text-xs text-[#0B1F4D] dark:text-[#E5EAF5] list-disc pl-4">
              <li>Covers less tissue (no acrylic base, flanges, or clasps) — more comfortable.</li>
              <li>Provides splinting action &amp; even occlusal force distribution.</li>
              <li>Safe in epileptic, handicapped &amp; Parkinson’s patients (no inhalation risk).</li>
              <li>Easier brushing/flossing at point contact; no speech difficulty.</li>
            </ul>
          ) : (
            <ul className="space-y-1.5 text-xs text-[#0B1F4D] dark:text-[#E5EAF5] list-disc pl-4">
              <li>Bulky acrylic base &amp; clasps can cause speech difficulty &amp; tissue irritation.</li>
              <li>Clasps may push teeth and increase mobility; must be removed to clean.</li>
              <li>Potential fracture/inhalation hazard during epileptic seizures.</li>
              <li>Limited by mandibular tori, large tongue, or muscular disorders.</li>
            </ul>
          )}
        </div>
      }
    />
  );
};

/* ============================================================================
   2D SANDBOX 2.4: General & Local Indications / Contraindications Triage
   ============================================================================ */
export const FpdIndicationsTriage2D: React.FC = () => {
  const [ageGroup, setAgeGroup] = useState<'under18' | 'adult' | 'elderlyAttrition'>('adult');
  const [hygiene, setHygiene] = useState<'good' | 'poor'>('good');
  const [occupation, setOccupation] = useState<'standard' | 'boxerPipe'>('standard');
  const [distalAbutment, setDistalAbutment] = useState<boolean>(true);
  const [spanLength, setSpanLength] = useState<'short' | 'long'>('short');
  const [visibleBoneLoss, setVisibleBoneLoss] = useState<boolean>(false);

  const blockers: string[] = [];
  const cautions: string[] = [];

  if (ageGroup === 'under18') {
    blockers.push('Age < 18 yrs: Large pulp size & incomplete eruption — delay conventional FPD.');
  }
  if (ageGroup === 'elderlyAttrition') {
    cautions.push('Elderly with attrition / low PDL resilience: increased occluding surface load.');
  }
  if (hygiene === 'poor') {
    blockers.push('Poor oral hygiene: Contraindicated unless patient is positively motivated before treatment.');
  }
  if (occupation === 'boxerPipe') {
    cautions.push('High-impact occupation (boxer, hockey player, pipe smoker): High risk of fracture.');
  }
  if (!distalAbutment) {
    blockers.push('Absence of distal abutment: Local contraindication for conventional two-ended FPD.');
  }
  if (spanLength === 'long') {
    cautions.push('Long span: Contraindication for simple/fixed-mobile; evaluate rigid fixed-fixed or Andrew’s / RPD.');
  }
  if (visibleBoneLoss) {
    cautions.push('Considerable bone loss in visible zone: Consider Andrew’s bridge or removable flange for vertical aesthetics.');
  }

  const verdict =
    blockers.length > 0
      ? 'Contraindicated / Defer'
      : cautions.length > 0
      ? 'Proceed with Modified Plan'
      : 'Favorable for FPD';

  return (
    <SandboxShell
      indexLabel="Lab 2.4"
      modeLabel="2D Interactive Sandbox"
      title="FPD Clinical Indications & Contraindications Triage"
      subtitle="Adjust patient general factors and local arch conditions to evaluate FPD suitability based directly on Lecture 2 clinical criteria."
      footerNote="Source: Lecture 2, pp. 1–3 (General & Local Indications and Contraindications)."
      stage={
        <div className="space-y-4">
          <div className="rounded-xl border border-[#DCE1EA] dark:border-[#1E3361] bg-white dark:bg-[#0B1630] p-4 space-y-3">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E6E8EC] dark:border-[#1B2E56]">
              <span className="text-xs font-semibold text-[#5A6782] dark:text-[#9CB0D9]">
                Screening Assessment
              </span>
              <span
                className={`inline-flex items-center gap-1.5 text-sm font-bold ${
                  blockers.length > 0
                    ? 'text-rose-700 dark:text-rose-400'
                    : cautions.length > 0
                    ? 'text-amber-700 dark:text-amber-400'
                    : 'text-emerald-700 dark:text-emerald-400'
                }`}
              >
                {blockers.length > 0 ? (
                  <XCircle className="w-4 h-4" />
                ) : cautions.length > 0 ? (
                  <AlertTriangle className="w-4 h-4" />
                ) : (
                  <CheckCircle2 className="w-4 h-4" />
                )}
                {verdict}
              </span>
            </div>

            {blockers.length === 0 && cautions.length === 0 ? (
              <p className="text-xs sm:text-sm text-[#0B1F4D] dark:text-[#E5EAF5] leading-relaxed">
                Patient and local factors align with FPD indications: healthy adult dentition, positive hygiene, distal abutment present, and favorable span length.
              </p>
            ) : (
              <ul className="space-y-2 text-xs sm:text-sm">
                {blockers.map((b) => (
                  <li key={b} className="flex items-start gap-2 text-rose-800 dark:text-rose-300">
                    <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{b}</span>
                  </li>
                ))}
                {cautions.map((c) => (
                  <li key={c} className="flex items-start gap-2 text-amber-800 dark:text-amber-300">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="p-3.5 rounded-lg bg-white dark:bg-[#0D1A38] border border-[#E6E8EC] dark:border-[#1E3361] text-xs text-[#4A556E] dark:text-[#B8C4DD]">
            <strong>FPD Disadvantages to Weigh:</strong> May induce tooth &amp; pulp damage during reduction, potential secondary caries, periodontal issues if poorly contoured, and higher cost than RPD.
          </div>
        </div>
      }
      controls={
        <div className="space-y-3 text-xs">
          <div>
            <div className="font-semibold text-[#5A6782] dark:text-[#9CB0D9] mb-1">Age &amp; Dentition</div>
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { id: 'under18' as const, label: '< 18 yrs' },
                { id: 'adult' as const, label: 'Adult (>18)' },
                { id: 'elderlyAttrition' as const, label: 'Elderly Attrition' },
              ].map((o) => (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => setAgeGroup(o.id)}
                  className={`min-h-[38px] px-2 rounded-lg font-semibold cursor-pointer ${
                    ageGroup === o.id
                      ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                      : 'bg-[#F4F5F8] text-[#0B1F4D] dark:bg-[#132347] dark:text-[#DDE5F7]'
                  }`}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setHygiene(hygiene === 'good' ? 'poor' : 'good')}
              className={`min-h-[40px] px-2.5 rounded-lg font-semibold cursor-pointer ${
                hygiene === 'poor'
                  ? 'bg-rose-700 text-white'
                  : 'bg-[#F4F5F8] text-[#0B1F4D] dark:bg-[#132347] dark:text-[#DDE5F7]'
              }`}
            >
              Hygiene: {hygiene === 'good' ? 'Motivated' : 'Poor'}
            </button>
            <button
              type="button"
              onClick={() => setOccupation(occupation === 'standard' ? 'boxerPipe' : 'standard')}
              className={`min-h-[40px] px-2.5 rounded-lg font-semibold cursor-pointer ${
                occupation === 'boxerPipe'
                  ? 'bg-amber-600 text-white'
                  : 'bg-[#F4F5F8] text-[#0B1F4D] dark:bg-[#132347] dark:text-[#DDE5F7]'
              }`}
            >
              {occupation === 'standard' ? 'Standard Risk' : 'Boxer / Pipe Smoker'}
            </button>
          </div>

          <div className="grid grid-cols-3 gap-1.5">
            <button
              type="button"
              onClick={() => setDistalAbutment(!distalAbutment)}
              className={`min-h-[40px] px-2 rounded-lg font-semibold cursor-pointer ${
                !distalAbutment
                  ? 'bg-rose-700 text-white'
                  : 'bg-[#F4F5F8] text-[#0B1F4D] dark:bg-[#132347] dark:text-[#DDE5F7]'
              }`}
            >
              Distal: {distalAbutment ? 'Yes' : 'Absent'}
            </button>
            <button
              type="button"
              onClick={() => setSpanLength(spanLength === 'short' ? 'long' : 'short')}
              className={`min-h-[40px] px-2 rounded-lg font-semibold cursor-pointer ${
                spanLength === 'long'
                  ? 'bg-amber-600 text-white'
                  : 'bg-[#F4F5F8] text-[#0B1F4D] dark:bg-[#132347] dark:text-[#DDE5F7]'
              }`}
            >
              Span: {spanLength === 'short' ? 'Short' : 'Long'}
            </button>
            <button
              type="button"
              onClick={() => setVisibleBoneLoss(!visibleBoneLoss)}
              className={`min-h-[40px] px-2 rounded-lg font-semibold cursor-pointer ${
                visibleBoneLoss
                  ? 'bg-amber-600 text-white'
                  : 'bg-[#F4F5F8] text-[#0B1F4D] dark:bg-[#132347] dark:text-[#DDE5F7]'
              }`}
            >
              Bone Loss: {visibleBoneLoss ? 'Severe' : 'Low'}
            </button>
          </div>
        </div>
      }
    />
  );
};

/* ============================================================================
   2D SANDBOX 2.5: Spring Cantilever & Palatal Vault Biomechanics
   ============================================================================ */
export const SpringCantilever2D: React.FC = () => {
  const [arch, setArch] = useState<'maxillary' | 'mandibular'>('maxillary');
  const [palateShape, setPalateShape] = useState<'u-shape' | 'v-shape'>('u-shape');
  const [diastemaCase, setDiastemaCase] = useState<boolean>(true);

  const isContraindicated = arch === 'mandibular' || palateShape === 'v-shape';

  return (
    <SandboxShell
      indexLabel="Lab 2.5"
      modeLabel="2D Interactive Sandbox"
      title="Spring Cantilever & Palatal Vault Mechanics"
      subtitle="Test maxillary U-shaped vs. V-shaped palates and mandibular arch anatomy to see why spring cantilevers are tooth-retained and tissue-borne—and where they are contraindicated."
      footerNote="Source: Lecture 2, pp. 9–10 (Spring Cantilever Indications & Contraindications)."
      stage={
        <div className="rounded-xl border border-[#DCE1EA] dark:border-[#1E3361] bg-white dark:bg-[#0B1630] p-4">
          <svg
            viewBox="0 0 420 230"
            className="w-full h-auto"
            role="img"
            aria-label={`Spring cantilever assessment on ${arch} arch`}
          >
            {/* Palate / Floor of Mouth contour */}
            <path
              d="M70 190 Q70 30 210 30 Q350 30 350 190"
              fill={arch === 'maxillary' ? '#F3D4D8' : '#E8C5CA'}
              stroke="#B46874"
              strokeWidth="2.5"
            />
            {arch === 'maxillary' && (
              <path
                d={
                  palateShape === 'u-shape'
                    ? 'M125 180 Q210 140 295 180'
                    : 'M125 185 L210 118 L295 185'
                }
                fill="none"
                stroke="#9F1239"
                strokeWidth="2"
                strokeDasharray="4 4"
              />
            )}

            {/* Arch Teeth Dots */}
            {[
              [105, 165, '6'],
              [112, 130, '5'],
              [124, 98, '4'],
              [142, 70, '3'],
              [166, 52, '2'],
              [254, 52, '2'],
              [278, 70, '3'],
              [296, 98, '4'],
              [308, 130, '5'],
              [315, 165, '6'],
            ].map(([cx, cy, label], i) => (
              <g key={i}>
                <circle
                  cx={Number(cx)}
                  cy={Number(cy)}
                  r="13"
                  fill={label === '4' && Number(cx) > 200 ? '#C9A24B' : '#FAF8F3'}
                  stroke="#1B3A8C"
                  strokeWidth="2"
                />
                <text x={Number(cx)} y={Number(cy) + 4} textAnchor="middle" fontSize="10" fontWeight="700" fill="#0B1F4D">
                  {label}
                </text>
              </g>
            ))}

            {/* Pontic at Upper Central Incisor (with optional diastema spacing) */}
            <circle
              cx={diastemaCase ? 205 : 210}
              cy="44"
              r="14"
              fill="#FBF8F0"
              stroke="#C9A24B"
              strokeWidth="3"
            />
            <text x={diastemaCase ? 205 : 210} y="48" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0B1F4D">
              1
            </text>

            {/* Long flexible palatal bar from pontic to upper 4/5 */}
            <path
              d={`M${diastemaCase ? 205 : 210} 58 Q210 120 296 98`}
              fill="none"
              stroke={isContraindicated ? '#DC2626' : '#C9A24B'}
              strokeWidth="6"
              strokeLinecap="round"
            />

            <text
              x="210"
              y="214"
              textAnchor="middle"
              fontSize="11.5"
              fontWeight="700"
              fill={isContraindicated ? '#B91C1C' : '#065F46'}
            >
              {arch === 'mandibular'
                ? 'Contraindicated: Lower arch sub-mucosal instability & plaque/calculus'
                : palateShape === 'v-shape'
                ? 'Contraindicated: V-shaped palate causes poor bar adaptation'
                : 'Indicated: Spring bar & palatal mucosa absorb occlusal forces'}
            </text>
          </svg>
        </div>
      }
      controls={
        <div className="space-y-4 text-xs">
          <div>
            <div className="font-semibold text-[#5A6782] dark:text-[#9CB0D9] mb-1.5">Arch Selection</div>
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
                    ? 'bg-rose-700 text-white'
                    : 'bg-[#F4F5F8] text-[#0B1F4D] dark:bg-[#132347] dark:text-[#DDE5F7]'
                }`}
              >
                Mandibular Arch
              </button>
            </div>
          </div>

          {arch === 'maxillary' && (
            <div>
              <div className="font-semibold text-[#5A6782] dark:text-[#9CB0D9] mb-1.5">Palate Shape</div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setPalateShape('u-shape')}
                  className={`min-h-[40px] px-3 rounded-lg font-semibold cursor-pointer ${
                    palateShape === 'u-shape'
                      ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                      : 'bg-[#F4F5F8] text-[#0B1F4D] dark:bg-[#132347] dark:text-[#DDE5F7]'
                  }`}
                >
                  U-Shape Palate
                </button>
                <button
                  type="button"
                  onClick={() => setPalateShape('v-shape')}
                  className={`min-h-[40px] px-3 rounded-lg font-semibold cursor-pointer ${
                    palateShape === 'v-shape'
                      ? 'bg-rose-700 text-white'
                      : 'bg-[#F4F5F8] text-[#0B1F4D] dark:bg-[#132347] dark:text-[#DDE5F7]'
                  }`}
                >
                  V-Shape Palate
                </button>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => setDiastemaCase(!diastemaCase)}
            className="w-full min-h-[40px] px-3 rounded-lg font-semibold bg-[#FAF8F3] dark:bg-[#132347] border border-[#DCE1EA] dark:border-[#243B6E] text-[#0B1F4D] dark:text-[#E5EAF5] cursor-pointer"
          >
            {diastemaCase ? 'Scenario: Midline Diastema / Spacing' : 'Scenario: Sound Adjacent Incisors'}
          </button>
        </div>
      }
    />
  );
};

/* ============================================================================
   2D SANDBOX 2.6: Fixed-Fixed Occlusal Coverage Failure & Tilted Abutment
   ============================================================================ */
export const OcclusalCoverageFailure2D: React.FC = () => {
  const [fullCoverage, setFullCoverage] = useState<boolean>(false);
  const [applyForce, setApplyForce] = useState<boolean>(true);

  const depressed = !fullCoverage && applyForce;

  return (
    <SandboxShell
      indexLabel="Lab 2.6"
      modeLabel="2D Interactive Sandbox"
      title="Fixed-Fixed Bridge: Why Full Occlusal Coverage Is Mandatory"
      subtitle="Reproduce Lecture 2’s biomechanical failure diagram: leaving part of an abutment’s occlusal table uncovered lets occlusal load depress the tooth downward and fracture the cement lute."
      footerNote="Source: Lecture 2, p. 7 (Fixed-Fixed Bridge Occlusal Coverage Rule)."
      stage={
        <div className="rounded-xl border border-[#DCE1EA] dark:border-[#1E3361] bg-white dark:bg-[#0B1630] p-4">
          <svg
            viewBox="0 0 420 220"
            className="w-full h-auto"
            role="img"
            aria-label={depressed ? 'Cement lute failure and tooth depression' : 'Stable full occlusal coverage'}
          >
            {/* Socket / Bone */}
            <rect x="40" y="130" width="340" height="75" rx="8" fill="#E3D8C4" opacity="0.6" />

            {/* Left Abutment (Fixed) */}
            <path d="M90 120 L102 188 L128 188 L140 120 Z" fill="#DFC490" stroke="#9D7826" strokeWidth="2" />
            <rect x="75" y="68" width="80" height="56" rx="12" fill="#FAF8F3" stroke="#1B3A8C" strokeWidth="2" />

            {/* Right Abutment (Depresses if uncovered & loaded!) */}
            <g transform={`translate(0, ${depressed ? 12 : 0})`}>
              <path d="M270 120 L282 188 L308 188 L320 120 Z" fill="#DFC490" stroke="#9D7826" strokeWidth="2" />
              <rect x="255" y="68" width="80" height="56" rx="12" fill="#FAF8F3" stroke="#1B3A8C" strokeWidth="2" />
              {!fullCoverage && (
                <rect x="305" y="65" width="30" height="14" rx="4" fill="#FDE68A" stroke="#D97706" strokeWidth="1.5" />
              )}
            </g>

            {/* Rigid Bridge Span */}
            <rect x="73" y="64" width="84" height="18" rx="6" fill="#C9A24B" />
            <rect x="155" y="64" width="102" height="44" rx="12" fill="#FBF8F0" stroke="#1B3A8C" strokeWidth="2.2" />
            <rect
              x="253"
              y="64"
              width={fullCoverage ? 84 : 52}
              height="18"
              rx="6"
              fill="#C9A24B"
            />

            {/* Cement Lute Failure gap indicator */}
            {depressed && (
              <text x="295" y="54" textAnchor="middle" fontSize="11" fontWeight="700" fill="#DC2626">
                Cement Lute Fails!
              </text>
            )}

            {/* Occlusal Force Arrow */}
            {applyForce && (
              <g>
                <line
                  x1={fullCoverage ? 295 : 320}
                  y1="18"
                  x2={fullCoverage ? 295 : 320}
                  y2="58"
                  stroke={depressed ? '#DC2626' : '#059669'}
                  strokeWidth="3"
                />
                <path
                  d={`M${(fullCoverage ? 295 : 320) - 6} 48 L${fullCoverage ? 295 : 320} 60 L${(fullCoverage ? 295 : 320) + 6} 48`}
                  stroke={depressed ? '#DC2626' : '#059669'}
                  strokeWidth="2.5"
                  fill="none"
                />
              </g>
            )}
          </svg>
        </div>
      }
      controls={
        <div className="space-y-3 text-xs">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setFullCoverage(false)}
              className={`min-h-[42px] px-3 rounded-lg font-semibold cursor-pointer ${
                !fullCoverage
                  ? 'bg-rose-700 text-white'
                  : 'bg-[#F4F5F8] text-[#0B1F4D] dark:bg-[#132347] dark:text-[#DDE5F7]'
              }`}
            >
              Uncovered Occlusal Area
            </button>
            <button
              type="button"
              onClick={() => setFullCoverage(true)}
              className={`min-h-[42px] px-3 rounded-lg font-semibold cursor-pointer ${
                fullCoverage
                  ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                  : 'bg-[#F4F5F8] text-[#0B1F4D] dark:bg-[#132347] dark:text-[#DDE5F7]'
              }`}
            >
              Full Occlusal Coverage
            </button>
          </div>

          <button
            type="button"
            onClick={() => setApplyForce(!applyForce)}
            className="w-full min-h-[42px] px-3 rounded-lg font-semibold bg-[#FAF8F3] dark:bg-[#132347] border border-[#DCE1EA] dark:border-[#243B6E] text-[#0B1F4D] dark:text-[#E5EAF5] cursor-pointer"
          >
            {applyForce ? 'Occlusal Load: Applied' : 'Occlusal Load: Off'}
          </button>

          <p className="text-xs sm:text-sm text-[#0B1F4D] dark:text-[#E5EAF5] leading-relaxed">
            {depressed
              ? 'Because part of the occlusal surface is uncovered, chewing forces depress the tooth downward inside its socket away from the rigid retainer, breaking the cement lute and connector.'
              : 'Full occlusal coverage locks the tooth to the rigid fixed-fixed retainer so occlusal loads are resisted evenly without differential tooth depression.'}
          </p>
        </div>
      }
    />
  );
};
