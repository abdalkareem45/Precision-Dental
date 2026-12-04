import React, { useState } from 'react';
import { SandboxFrame } from '../../../components/shared/SandboxFrame';
import { IRRIGANT_SCENARIOS, type IrrigantScenarioId } from '../data/lecture10Data';

export const DentinHydration2DSandbox: React.FC = () => {
  const [selectedId, setSelectedId] = useState<IrrigantScenarioId>('nonvital');
  const scenario = IRRIGANT_SCENARIOS.find((s) => s.id === selectedId) ?? IRRIGANT_SCENARIOS[0];

  const isCollagenDamaged = selectedId === 'naocl';
  const isCalciumDepleted = selectedId === 'edta' || selectedId === 'caoh2';
  const isFreeWaterReduced = selectedId !== 'vital';

  return (
    <SandboxFrame
      indexLabel="Sandbox 10.1"
      title="Dentin Hydration & Endodontic Chemical Impact Lab"
      subtitle="Compare minor 9% free water loss from pulp nonvitality against chemical erosion and proteolysis from NaOCl, EDTA, and Ca(OH)2."
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Interactive SVG Dentin Matrix Micro-View */}
        <div className="lg:col-span-7 rounded-xl border border-[#E6E8EC] dark:border-[#162D66] bg-[#FAF8F3] dark:bg-[#08173A] p-4">
          <div className="flex flex-wrap gap-1.5 mb-4">
            {IRRIGANT_SCENARIOS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedId(item.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedId === item.id
                    ? 'bg-[#1B3A8C] text-[#FAF8F3] dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                    : 'bg-[#E6E8EC] text-[#0B1F4D] hover:bg-[#D4D7DF] dark:bg-[#132963] dark:text-[#E6E8EC]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <svg
            viewBox="0 0 520 240"
            className="w-full h-auto rounded-lg border border-[#D4D7DF] dark:border-[#1E3A7A] bg-white dark:bg-[#06112A]"
            role="img"
            aria-label={`Microscopic dentin schematic for ${scenario.label}`}
          >
            {/* Peritubular mineral matrix */}
            <rect
              x="12"
              y="14"
              width="496"
              height="212"
              rx="10"
              fill={isCalciumDepleted ? '#e7d7b8' : '#efe3c6'}
              stroke={isCalciumDepleted ? '#d97706' : '#c9a24b'}
              strokeWidth="2"
            />

            {/* Dentinal Tubules */}
            {[55, 125, 195].map((cy, idx) => (
              <g key={idx}>
                <rect
                  x="28"
                  y={cy - (isCalciumDepleted ? 19 : 13)}
                  width="464"
                  height={isCalciumDepleted ? 38 : 26}
                  rx="13"
                  fill="#0b1f4d"
                  fillOpacity={isCalciumDepleted ? 0.18 : 0.1}
                />
                {/* Free water droplets */}
                {!isFreeWaterReduced || idx === 1 ? (
                  <>
                    <circle cx="90" cy={cy} r="5" fill="#3b67d6" opacity={isFreeWaterReduced ? 0.45 : 0.9} />
                    <circle cx="230" cy={cy} r="5" fill="#3b67d6" opacity={isFreeWaterReduced ? 0.45 : 0.9} />
                    <circle cx="380" cy={cy} r="5" fill="#3b67d6" opacity={isFreeWaterReduced ? 0.45 : 0.9} />
                  </>
                ) : null}

                {/* Collagen peptide fibers */}
                <path
                  d={`M 45 ${cy + 24} Q 130 ${cy + 16}, 215 ${cy + 24} T 385 ${cy + 24} T 475 ${cy + 24}`}
                  fill="none"
                  stroke={isCollagenDamaged ? '#dc2626' : '#1b3a8c'}
                  strokeWidth="3"
                  strokeDasharray={isCollagenDamaged ? '10 10' : 'none'}
                />
              </g>
            ))}

            {/* Legend Annotations inside SVG */}
            <rect x="24" y="192" width="472" height="26" rx="6" fill="#0B1F4D" fillOpacity="0.88" />
            <text x="38" y="209" fill="#FAF8F3" fontSize="11" fontWeight="600">
              {isCollagenDamaged
                ? 'NaOCl Proteolysis: Dashed red lines = hydrolyzed collagen peptide chains'
                : isCalciumDepleted
                ? 'Chelator / Ca(OH)2: Widened tubules = Ca2+ depletion & surface softening'
                : isFreeWaterReduced
                ? 'Nonvital Dentin: −9% free water only; collagen cross-links & mineral intact'
                : 'Vital Dentin: Hydrated free water + intact collagen cross-links + calcium'}
            </text>
          </svg>
        </div>

        {/* Quantitative Gauges & Clinical Takeaways */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-xl border border-[#E6E8EC] dark:border-[#162D66] bg-[#FAF8F3] dark:bg-[#08173A] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#1B3A8C] dark:text-[#C9A24B]">
                Substrate Status
              </span>
              <span className="text-xs font-mono-tabular text-[#475569] dark:text-[#CBD5E1]">
                {scenario.moistureChange}
              </span>
            </div>
            <p className="text-sm font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
              {scenario.targetSubstrate}
            </p>
            <p className="text-sm text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
              {scenario.mechanism}
            </p>

            {/* Relative mechanical retention bars */}
            <div className="space-y-2.5 pt-2">
              {[
                { label: 'Dentin Elasticity', val: scenario.elasticityScore },
                { label: 'Flexural Strength', val: scenario.flexuralScore },
                { label: 'Surface Microhardness', val: scenario.microhardnessScore },
              ].map((m) => (
                <div key={m.label}>
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span className="text-[#0B1F4D] dark:text-[#FAF8F3]">{m.label}</span>
                    <span className="font-mono-tabular text-[#1B3A8C] dark:text-[#C9A24B]">{m.val}%</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-[#E6E8EC] dark:bg-[#132963] overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-200 ${
                        m.val >= 90
                          ? 'bg-emerald-600'
                          : m.val >= 72
                          ? 'bg-[#C9A24B]'
                          : 'bg-rose-600'
                      }`}
                      style={{ width: `${m.val}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-[#E6E8EC] dark:border-[#162D66] p-4 text-xs text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
            <span className="font-bold text-[#0B1F4D] dark:text-[#FAF8F3] block mb-1">
              Key Lecture Principle
            </span>
            {scenario.compressiveNote} Major biomechanical weakening after endodontics is driven by loss of coronal tooth structure—so preserve maximum dentin and protect posterior occlusal surfaces with an onlay when cusps are undermined.
          </div>
        </div>
      </div>
    </SandboxFrame>
  );
};
