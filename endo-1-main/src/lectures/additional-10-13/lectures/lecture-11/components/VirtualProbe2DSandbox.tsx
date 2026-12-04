import React, { useState } from 'react';
import { SandboxFrame } from '../../../components/shared/SandboxFrame';

type ProbeCaseId = 'primary-endo' | 'primary-perio' | 'vertical-fracture' | 'combined';

interface ProbeCase {
  id: ProbeCaseId;
  label: string;
  pulpTest: string;
  probeSites: { mesial: number; midBuccal: number; distal: number; furcation: number };
  gpTraceTarget: string;
  clinicalFinding: string;
}

const PROBE_CASES: Record<ProbeCaseId, ProbeCase> = {
  'primary-endo': {
    id: 'primary-endo',
    label: 'Primary Endo (Narrow Tract)',
    pulpTest: 'Nonvital (Negative response)',
    probeSites: { mesial: 2, midBuccal: 11, distal: 2, furcation: 9 },
    gpTraceTarget: 'Traces along narrow PDL sinus tract directly to the tooth apex.',
    clinicalFinding:
      'Normal 2 mm probing around most of the tooth, with a single narrow drop (9–11 mm) tracing to the apex/furcation. Heals with RCT alone.',
  },
  'primary-perio': {
    id: 'primary-perio',
    label: 'Primary Perio (Broad Pocket)',
    pulpTest: 'Vital (Positive response)',
    probeSites: { mesial: 7, midBuccal: 6, distal: 8, furcation: 6 },
    gpTraceTarget: 'Broad-based pocket with plaque & calculus; does NOT point to apical foramen.',
    clinicalFinding:
      'Generalized broad-based pocketing wider coronally, plaque/calculus deposits, and vital pulp. Requires periodontal therapy only.',
  },
  'vertical-fracture': {
    id: 'vertical-fracture',
    label: 'Vertical Root Fracture',
    pulpTest: 'Nonvital / Previously treated',
    probeSites: { mesial: 2, midBuccal: 10, distal: 2, furcation: 3 },
    gpTraceTarget: 'Deep narrow isolated pocket strictly along the vertical fracture line.',
    clinicalFinding:
      'Bone loss along the fracture line affecting pulp and periodontium. Poor prognosis—treatment is extraction of the tooth.',
  },
  combined: {
    id: 'combined',
    label: 'True Combined Defect',
    pulpTest: 'Nonvital / Failing RCT',
    probeSites: { mesial: 8, midBuccal: 10, distal: 7, furcation: 8 },
    gpTraceTarget: 'Deep broad pocket coalesces with periapical radiolucency.',
    clinicalFinding:
      'Independent pulpal and periodontal lesions have coalesced. Requires both RCT and periodontal therapy; prognosis depends on periodontal bone loss.',
  },
};

type SiteKey = 'mesial' | 'midBuccal' | 'distal' | 'furcation';

export const VirtualProbe2DSandbox: React.FC = () => {
  const [caseId, setCaseId] = useState<ProbeCaseId>('primary-endo');
  const [activeSite, setActiveSite] = useState<SiteKey>('midBuccal');
  const [instrument, setInstrument] = useState<'probe' | 'gp'>('probe');
  const [vitalityTested, setVitalityTested] = useState<boolean>(true);

  const data = PROBE_CASES[caseId];
  const depthMm = data.probeSites[activeSite];

  const sitePositions: Record<SiteKey, { x: number; label: string }> = {
    mesial: { x: 102, label: 'Mesial' },
    midBuccal: { x: 145, label: 'Mid-Root / Sinus' },
    furcation: { x: 195, label: 'Furcation' },
    distal: { x: 255, label: 'Distal' },
  };

  const probeX = sitePositions[activeSite].x;
  const probeBottomY = 74 + depthMm * 13.5;

  return (
    <SandboxFrame
      indexLabel="Sandbox 11.1"
      title="Virtual Periodontal Probe & Gutta-Percha Tracing Lab"
      subtitle="Move the periodontal probe or gutta-percha cone across 4 tooth sites and run pulp vitality testing to separate narrow endodontic tracts from broad periodontal pockets."
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-6 rounded-xl border border-[#E6E8EC] dark:border-[#162D66] bg-[#FAF8F3] dark:bg-[#08173A] p-4">
          <div className="flex flex-wrap gap-1.5 mb-3">
            {(Object.keys(PROBE_CASES) as ProbeCaseId[]).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setCaseId(k)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  caseId === k
                    ? 'bg-[#1B3A8C] text-[#FAF8F3] dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                    : 'bg-[#E6E8EC] text-[#0B1F4D] hover:bg-[#D4D7DF] dark:bg-[#132963] dark:text-[#E6E8EC]'
                }`}
              >
                {PROBE_CASES[k].label}
              </button>
            ))}
          </div>

          <svg
            viewBox="0 0 360 270"
            className="w-full h-auto rounded-lg bg-[#06112A] border border-[#1E3A7A]"
            role="img"
            aria-label="Periodontal probe and gutta-percha tracing diagram"
          >
            {/* Bone level */}
            <rect
              x="24"
              y={caseId === 'primary-perio' || caseId === 'combined' ? 140 : 108}
              width="312"
              height="145"
              rx="6"
              fill="#11285C"
            />
            <text x="32" y="255" fill="#94A3B8" fontSize="10" fontWeight="600">
              Alveolar Bone Crest
            </text>

            {/* Gingiva Margin */}
            <path d="M 24 85 Q 180 74 336 85 L 336 112 L 24 112 Z" fill="#C96474" fillOpacity="0.6" />

            {/* Molar silhouette */}
            <path
              d="M 110 42 Q 180 28 250 42 L 245 92 L 235 225 Q 222 238 210 222 L 195 135 L 165 135 L 150 222 Q 138 238 125 225 L 115 92 Z"
              fill="#EFE6D0"
              stroke="#C9A24B"
              strokeWidth="2"
            />

            {/* Apical Radiolucency for endo/combined */}
            {(caseId === 'primary-endo' || caseId === 'combined') && (
              <circle cx="138" cy="228" r="26" fill="#EF4444" fillOpacity="0.45" />
            )}

            {/* Vertical fracture line */}
            {caseId === 'vertical-fracture' && (
              <path d="M 145 95 L 142 150 L 146 218" stroke="#EF4444" strokeWidth="2.5" strokeDasharray="4 2" />
            )}

            {/* Active Probe or Gutta-Percha Cone */}
            {instrument === 'probe' ? (
              <g>
                <line
                  x1={probeX}
                  y1={Math.max(10, probeBottomY - 175)}
                  x2={probeX}
                  y2={probeBottomY}
                  stroke="#E6E8EC"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
                {[0, 3, 6, 9, 12].map((mm) => {
                  const tickY = probeBottomY - mm * 13.5;
                  if (tickY < 14) return null;
                  return (
                    <line
                      key={mm}
                      x1={probeX - 3}
                      y1={tickY}
                      x2={probeX + 3}
                      y2={tickY}
                      stroke="#0B1F4D"
                      strokeWidth="2"
                    />
                  );
                })}
              </g>
            ) : (
              <path
                d={`M ${probeX} 35 Q ${probeX - 4} ${probeBottomY * 0.65}, ${
                  caseId === 'primary-endo' && activeSite === 'midBuccal' ? 138 : probeX
                } ${probeBottomY}`}
                fill="none"
                stroke="#FB7185"
                strokeWidth="4.5"
                strokeLinecap="round"
              />
            )}

            <rect x="235" y="14" width="110" height="28" rx="6" fill="#0B1F4D" stroke="#C9A24B" />
            <text x="247" y="32" fill="#FAF8F3" fontSize="12" fontWeight="700">
              Depth: {depthMm} mm
            </text>
          </svg>
        </div>

        {/* Interactive Site & Instrument Controls */}
        <div className="lg:col-span-6 space-y-4">
          <div className="space-y-2">
            <div className="text-xs font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
              1. Select Probing Site
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(Object.keys(sitePositions) as SiteKey[]).map((site) => (
                <button
                  key={site}
                  type="button"
                  onClick={() => setActiveSite(site)}
                  className={`px-3 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                    activeSite === site
                      ? 'border-[#1B3A8C] bg-[#1B3A8C] text-[#FAF8F3] dark:border-[#C9A24B] dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                      : 'border-[#D4D7DF] dark:border-[#1E3A7A] bg-[#FAF8F3] dark:bg-[#08173A] text-[#0B1F4D] dark:text-[#FAF8F3]'
                  }`}
                >
                  <div>{sitePositions[site].label}</div>
                  <div className="font-mono-tabular text-[11px] opacity-85">
                    {data.probeSites[site]} mm
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setInstrument('probe')}
              className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                instrument === 'probe'
                  ? 'bg-[#1B3A8C] text-[#FAF8F3] dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                  : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132963] dark:text-[#E6E8EC]'
              }`}
            >
              Use Periodontal Probe
            </button>
            <button
              type="button"
              onClick={() => setInstrument('gp')}
              className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                instrument === 'gp'
                  ? 'bg-[#1B3A8C] text-[#FAF8F3] dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                  : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132963] dark:text-[#E6E8EC]'
              }`}
            >
              Trace with Gutta-Percha Cone
            </button>
            <button
              type="button"
              onClick={() => setVitalityTested((v) => !v)}
              aria-pressed={vitalityTested}
              className={`px-3 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                vitalityTested
                  ? 'border-[#1B3A8C] bg-[#1B3A8C]/10 text-[#1B3A8C] dark:border-[#C9A24B] dark:bg-[#C9A24B]/15 dark:text-[#C9A24B]'
                  : 'border-[#D4D7DF] dark:border-[#1E3A7A] text-[#0B1F4D] dark:text-[#FAF8F3]'
              }`}
            >
              {vitalityTested ? 'Pulp Vitality: Tested' : 'Run Pulp Vitality Test'}
            </button>
          </div>

          <div className="rounded-xl border border-[#E6E8EC] dark:border-[#162D66] bg-[#FAF8F3] dark:bg-[#08173A] p-4 space-y-2 text-xs">
            {vitalityTested && (
              <div className="font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
                Pulp Vitality Test: <span className="text-[#1B3A8C] dark:text-[#C9A24B]">{data.pulpTest}</span>
              </div>
            )}
            <div>
              <span className="font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">Tracing Behavior: </span>
              <span className="text-[#475569] dark:text-[#CBD5E1]">{data.gpTraceTarget}</span>
            </div>
            <p className="text-[#475569] dark:text-[#CBD5E1] leading-relaxed">{data.clinicalFinding}</p>
          </div>
        </div>
      </div>
    </SandboxFrame>
  );
};
