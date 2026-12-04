import React, { useState } from 'react';
import { SandboxFrame } from '../../../components/shared/SandboxFrame';

type BleachAgentId = 'h2o2' | 'perborate' | 'carbamide';

interface AgentData {
  id: BleachAgentId;
  name: string;
  alias: string;
  concentration: string;
  breakdown: string;
  safetyNote: string;
  activeH2O2Pct: number;
}

const AGENTS: Record<BleachAgentId, AgentData> = {
  h2o2: {
    id: 'h2o2',
    name: 'Hydrogen Peroxide',
    alias: 'Superoxol',
    concentration: '30%–35%',
    breakdown: 'Direct conversion to unstable free radicals that oxidize/reduce organic chromophores.',
    safetyNote: 'Strong bleaching action, but caustic—burns tissue on contact; >30% increases external cervical resorption risk.',
    activeH2O2Pct: 32.5,
  },
  perborate: {
    id: 'perborate',
    name: 'Sodium Perborate',
    alias: 'Intracoronal Powder + Water',
    concentration: 'Dry powder + H2O',
    breakdown: 'Dry is stable; in presence of water decomposes into sodium metaborate + hydrogen peroxide + oxygen.',
    safetyNote: 'Safe and easily controlled, making it the agent of choice for intracoronal walking bleaching.',
    activeH2O2Pct: 8,
  },
  carbamide: {
    id: 'carbamide',
    name: 'Carbamide Peroxide',
    alias: 'Urea Hydrogen Peroxide',
    concentration: '3%–45% (mostly 10%)',
    breakdown: '10% carbamide peroxide breaks down into ~3.5% hydrogen peroxide plus urea, ammonia, and carbon dioxide.',
    safetyNote: 'Commonly used in night-guard home bleaching templates.',
    activeH2O2Pct: 3.5,
  },
};

export const BleachingRedox2DSandbox: React.FC = () => {
  const [agentId, setAgentId] = useState<BleachAgentId>('perborate');
  const [reactionStep, setReactionStep] = useState<number>(60);

  const agent = AGENTS[agentId];
  const oxidizedPct = reactionStep;

  return (
    <SandboxFrame
      indexLabel="Sandbox 13.1"
      title="Bleaching Materials & Redox Chromophore Breakdown Lab"
      subtitle="Compare Hydrogen Peroxide (30–35%), Sodium Perborate, and Carbamide Peroxide (10% -> 3.5% H2O2) oxidizing organic stain molecules while leaving inorganic hydroxyapatite untouched."
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-7 space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {(Object.keys(AGENTS) as BleachAgentId[]).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setAgentId(k)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  agentId === k
                    ? 'bg-[#1B3A8C] text-[#FAF8F3] dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                    : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132963] dark:text-[#E6E8EC]'
                }`}
              >
                {AGENTS[k].name} ({AGENTS[k].concentration})
              </button>
            ))}
          </div>

          <div className="rounded-xl bg-[#06112A] border border-[#1E3A7A] p-4">
            <svg
              viewBox="0 0 520 205"
              className="w-full h-auto"
              role="img"
              aria-label="Redox reaction breaking organic chromophore chains while inorganic crystals stay unchanged"
            >
              {/* Inorganic Hydroxyapatite Block (Unreactive) */}
              <rect x="20" y="20" width="215" height="165" rx="8" fill="#11285C" stroke="#3B67D6" />
              <text x="34" y="44" fill="#FAF8F3" fontSize="11" fontWeight="700">
                Inorganic Matrix (Hydroxyapatite)
              </text>
              {[0, 1, 2].map((r) =>
                [0, 1, 2, 3].map((c) => (
                  <polygon
                    key={`${r}-${c}`}
                    points={`${55 + c * 42},${74 + r * 36} ${68 + c * 42},${64 + r * 36} ${81 + c * 42},${74 + r * 36} ${68 + c * 42},${84 + r * 36}`}
                    fill="#93C5FD"
                    opacity="0.85"
                  />
                ))
              )}
              <text x="34" y="172" fill="#93C5FD" fontSize="10" fontWeight="600">
                Does NOT react with bleaching agents
              </text>

              {/* Organic Chromophores -> Oxidized to CO2 */}
              <rect x="255" y="20" width="245" height="165" rx="8" fill="#0B1F4D" stroke="#C9A24B" />
              <text x="270" y="44" fill="#C9A24B" fontSize="11" fontWeight="700">
                Organic Hard-Tissue Chromophores
              </text>

              {/* Progressive Chromophore Cleavage across 0..100% */}
              {(() => {
                const t = oxidizedPct / 100;
                const intactOpacity = Math.max(0.1, 1 - t * 1.15);
                const visibleCo2Count = Math.round(t * 4);
                return (
                  <>
                    <g opacity={intactOpacity}>
                      <path
                        d="M 285 102 L 315 84 L 345 102 L 375 84 L 405 102 L 435 84 L 465 102"
                        fill="none"
                        stroke="#A16207"
                        strokeWidth="6"
                        strokeLinecap="round"
                        strokeDasharray={t > 0.2 ? '12 8' : 'none'}
                      />
                      <circle cx="315" cy="84" r="10" fill="#78350F" />
                      <circle cx="375" cy="84" r="10" fill="#78350F" />
                      <circle cx="435" cy="84" r="10" fill="#78350F" />
                    </g>
                    {[295, 345, 395, 445].slice(0, visibleCo2Count).map((cx, i) => (
                      <g key={cx}>
                        <circle cx={cx} cy={92 + (i % 2) * 16} r="9" fill="#38BDF8" opacity="0.9" />
                        <text x={cx - 10} y={122 + (i % 2) * 16} fill="#E0F2FE" fontSize="9" fontWeight="700">
                          CO₂
                        </text>
                      </g>
                    ))}
                    <text x="275" y="150" fill={t >= 0.5 ? '#A7F3D0' : '#FDE68A'} fontSize="10" fontWeight="600">
                      {t === 0
                        ? 'Conjugated organic chromophores intact'
                        : t < 0.5
                        ? 'Free radicals cleaving chromophore bonds…'
                        : 'Free radicals oxidized stain → lighter shade'}
                    </text>
                  </>
                );
              })()}

              <text x="270" y="172" fill="#FAF8F3" fontSize="10" fontWeight="600">
                Redox Cleavage Progress: {oxidizedPct}%
              </text>
            </svg>
          </div>

          <label className="block text-xs font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">
            <div className="flex justify-between mb-1">
              <span>Redox Oxidation Reaction Progression</span>
              <span className="font-mono-tabular text-[#1B3A8C] dark:text-[#C9A24B]">{oxidizedPct}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={10}
              value={reactionStep}
              onChange={(e) => setReactionStep(Number(e.target.value))}
              className="w-full accent-[#1B3A8C] dark:accent-[#C9A24B] cursor-pointer"
            />
          </label>
        </div>

        <div className="lg:col-span-5 rounded-xl border border-[#E6E8EC] dark:border-[#162D66] bg-[#FAF8F3] dark:bg-[#08173A] p-4 space-y-3 text-xs">
          <div className="flex justify-between items-center">
            <span className="text-sm font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
              {agent.name}
            </span>
            <span className="font-mono-tabular font-semibold text-[#1B3A8C] dark:text-[#C9A24B]">
              {agent.alias}
            </span>
          </div>
          <div className="p-3 rounded-lg bg-white dark:bg-[#0B1F4D] border border-[#D4D7DF] dark:border-[#1E3A7A]">
            <div className="text-[#475569] dark:text-[#CBD5E1]">Equivalent Active H2O2 Strength</div>
            <div className="text-lg font-bold font-mono-tabular text-[#0B1F4D] dark:text-[#FAF8F3]">
              ~{agent.activeH2O2Pct}% H₂O₂
            </div>
          </div>
          <div>
            <strong className="text-[#0B1F4D] dark:text-[#FAF8F3] block mb-0.5">Chemical Breakdown</strong>
            <p className="text-[#475569] dark:text-[#CBD5E1] leading-relaxed">{agent.breakdown}</p>
          </div>
          <div>
            <strong className="text-[#0B1F4D] dark:text-[#FAF8F3] block mb-0.5">Clinical Safety Profile</strong>
            <p className="text-[#475569] dark:text-[#CBD5E1] leading-relaxed">{agent.safetyNote}</p>
          </div>
        </div>
      </div>
    </SandboxFrame>
  );
};
