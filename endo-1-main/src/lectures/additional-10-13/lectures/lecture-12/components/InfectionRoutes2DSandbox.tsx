import React, { useState } from 'react';
import { SandboxFrame } from '../../../components/shared/SandboxFrame';
import { HOST_DEFENSE_FACTORS, ROUTES_OF_ENTRY } from '../data/lecture12Data';

type InfectionType = 'primary' | 'secondary' | 'persistent' | 'extraradicular';

const INFECTION_CLASS_INFO: Record<InfectionType, { label: string; desc: string }> = {
  primary: {
    label: 'Primary Intraradicular',
    desc: 'Microorganisms that initially invade and colonize necrotic pulp tissue ("virgin" infection).',
  },
  secondary: {
    label: 'Secondary Intraradicular',
    desc: 'Microorganisms not present in primary infection, introduced into the canal after professional intervention.',
  },
  persistent: {
    label: 'Persistent Intraradicular',
    desc: 'Members of primary or secondary infections that resisted intracanal antimicrobial procedures and endured nutrient deprivation.',
  },
  extraradicular: {
    label: 'Extraradicular Infection',
    desc: 'Microbial invasion of inflamed periradicular tissues as a sequel to intraradicular infection (dependent or independent).',
  },
};

export const InfectionRoutes2DSandbox: React.FC = () => {
  const [selectedRouteId, setSelectedRouteId] = useState<string>('caries');
  const [infectionClass, setInfectionClass] = useState<InfectionType>('primary');

  const activeRoute = ROUTES_OF_ENTRY.find((r) => r.id === selectedRouteId) ?? ROUTES_OF_ENTRY[0];

  return (
    <SandboxFrame
      indexLabel="Sandbox 12.1"
      title="Routes of Root Canal Infection, Host Defenses & Infection Classification"
      subtitle="Select any of the 6 entry pathways on the tooth diagram and compare the 6 host defense factors against intraradicular/extraradicular infection stages."
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Interactive SVG Route Map */}
        <div className="lg:col-span-6 space-y-4">
          <div className="rounded-xl bg-[#06112A] border border-[#1E3A7A] p-4">
            <svg
              viewBox="0 0 320 275"
              className="w-full max-w-[340px] mx-auto h-auto"
              role="img"
              aria-label="Six routes of bacterial entry into the dental pulp"
            >
              <defs>
                <marker
                  id="route-arrow"
                  viewBox="0 0 10 10"
                  refX="7"
                  refY="5"
                  markerWidth="5"
                  markerHeight="5"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="#EF4444" />
                </marker>
              </defs>

              {/* Adjacent tooth hint */}
              <path
                d="M 18 80 Q 45 70 72 80 L 66 225 Q 45 235 32 225 Z"
                fill="#1E3A7A"
                fillOpacity="0.4"
                stroke="#475569"
              />
              <circle cx="48" cy="224" r="14" fill="#EF4444" fillOpacity="0.45" />

              {/* Main tooth outline */}
              <path
                d="M 122 48 Q 165 34 208 48 L 200 112 L 184 226 Q 165 240 146 226 L 130 112 Z"
                fill="#EFE6D0"
                stroke="#C9A24B"
                strokeWidth="2"
              />
              {/* Pulp Space */}
              <path
                d="M 148 92 Q 165 82 182 92 L 172 220 L 158 220 Z"
                fill="#D97583"
                fillOpacity="0.72"
              />

              {/* Periodontal pocket line */}
              <path d="M 204 115 L 222 175 L 222 250" stroke="#F59E0B" strokeWidth="2.5" strokeDasharray="4 3" fill="none" />

              {/* Active route vector arrow */}
              <line
                x1={activeRoute.svgX}
                y1={activeRoute.svgY}
                x2={activeRoute.targetX}
                y2={activeRoute.targetY}
                stroke="#EF4444"
                strokeWidth="3.5"
                markerEnd="url(#route-arrow)"
              />
              <circle cx={activeRoute.targetX} cy={activeRoute.targetY} r="5.5" fill="#EF4444" />

              {/* Clickable & keyboard-operable numbered nodes */}
              {ROUTES_OF_ENTRY.map((r, i) => {
                const active = r.id === selectedRouteId;
                return (
                  <g
                    key={r.id}
                    role="button"
                    tabIndex={0}
                    aria-label={r.title}
                    aria-pressed={active}
                    onClick={() => setSelectedRouteId(r.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedRouteId(r.id);
                      }
                    }}
                    className="cursor-pointer focus:outline-none"
                  >
                    <circle
                      cx={r.svgX}
                      cy={r.svgY}
                      r={active ? 14 : 11}
                      fill={active ? '#C9A24B' : '#1B3A8C'}
                      stroke="#FAF8F3"
                      strokeWidth="2"
                    />
                    <text
                      x={r.svgX}
                      y={r.svgY + 4}
                      textAnchor="middle"
                      fill={active ? '#0B1F4D' : '#FAF8F3'}
                      fontSize="11"
                      fontWeight="700"
                    >
                      {i + 1}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {ROUTES_OF_ENTRY.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setSelectedRouteId(r.id)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  selectedRouteId === r.id
                    ? 'bg-[#1B3A8C] text-[#FAF8F3] dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                    : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132963] dark:text-[#E6E8EC]'
                }`}
              >
                {r.title}
              </button>
            ))}
          </div>

          <div className="rounded-lg border border-[#D4D7DF] dark:border-[#1E3A7A] bg-[#FAF8F3] dark:bg-[#08173A] p-3.5 text-xs">
            <div className="font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">{activeRoute.title}</div>
            <p className="text-[#475569] dark:text-[#CBD5E1] mt-1 leading-relaxed">
              {activeRoute.mechanism}
            </p>
          </div>
        </div>

        {/* Right: Host Resistance Factors + Intraradicular/Extraradicular Tabs */}
        <div className="lg:col-span-6 space-y-5">
          <div className="rounded-xl border border-[#E6E8EC] dark:border-[#162D66] bg-[#FAF8F3] dark:bg-[#08173A] p-4 space-y-3">
            <h4 className="text-sm font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
              Anatomical Infection Classification
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {(Object.keys(INFECTION_CLASS_INFO) as InfectionType[]).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setInfectionClass(k)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    infectionClass === k
                      ? 'bg-[#1B3A8C] text-[#FAF8F3] dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                      : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132963] dark:text-[#E6E8EC]'
                  }`}
                >
                  {INFECTION_CLASS_INFO[k].label}
                </button>
              ))}
            </div>
            <p className="text-xs text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
              {INFECTION_CLASS_INFO[infectionClass].desc}
            </p>
          </div>

          <div className="rounded-xl border border-[#E6E8EC] dark:border-[#162D66] bg-[#FAF8F3] dark:bg-[#08173A] p-4 space-y-2.5">
            <h4 className="text-sm font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
              6 Host Resistance Factors
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {HOST_DEFENSE_FACTORS.map((f) => (
                <div
                  key={f.id}
                  className="p-2.5 rounded-lg border border-[#D4D7DF] dark:border-[#1E3A7A] bg-white dark:bg-[#0B1F4D] text-xs"
                >
                  <div className="font-bold text-[#1B3A8C] dark:text-[#C9A24B]">{f.name}</div>
                  <div className="text-[#475569] dark:text-[#CBD5E1] mt-0.5 leading-snug">{f.role}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </SandboxFrame>
  );
};
