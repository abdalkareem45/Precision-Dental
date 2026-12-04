import React, { useState } from 'react';
import { SandboxFrame } from '../../../components/shared/SandboxFrame';

type PostModulusOption = 'fiber' | 'titanium' | 'steel' | 'zirconia';

const MODULUS_DATA: Record<
  PostModulusOption,
  { label: string; gpa: number; apexStressRatio: number; note: string }
> = {
  fiber: {
    label: 'Glass / Quartz Fiber',
    gpa: 24,
    apexStressRatio: 0.34,
    note: 'Stiffness similar to dentin (~15–20 GPa); dissipates stress along coronal & root dentin.',
  },
  titanium: {
    label: 'Titanium Post',
    gpa: 110,
    apexStressRatio: 0.68,
    note: 'Higher modulus than dentin; shifts stress concentration toward the post apex.',
  },
  steel: {
    label: 'Stainless Steel',
    gpa: 200,
    apexStressRatio: 0.88,
    note: 'Rigid metallic rod; high apical stress concentration increases catastrophic root fracture risk.',
  },
  zirconia: {
    label: 'Zirconia Post',
    gpa: 210,
    apexStressRatio: 0.92,
    note: 'Very stiff ceramic; concentrates stress apically and is difficult to retrieve if retreatment is needed.',
  },
};

export const FerruleFatigue2DSandbox: React.FC = () => {
  const [postType, setPostType] = useState<PostModulusOption>('fiber');
  const [ferruleMm, setFerruleMm] = useState<number>(2.5);
  const [loadCyclesK, setLoadCyclesK] = useState<number>(250);

  const info = MODULUS_DATA[postType];
  // Educational stress index (0-100 scale illustrating lecture biomechanics)
  const ferruleReductionFactor = Math.max(0.45, 1.15 - ferruleMm * 0.22);
  const cycleFactor = 0.65 + (loadCyclesK / 500) * 0.35;
  const apicalStressPct = Math.min(98, Math.round(info.apexStressRatio * ferruleReductionFactor * cycleFactor * 100));
  const cervicalLeverageRisk = Math.min(96, Math.round((1 - Math.min(ferruleMm, 3.5) / 4.2) * cycleFactor * 95));

  return (
    <SandboxFrame
      indexLabel="Sandbox 10.3"
      title="Ferrule Effect & Cyclic Fatigue Stress Simulator"
      subtitle="Explore how modulus mismatch (rigid vs resilient posts) and ferrule axial wall height govern microcrack propagation under cyclic mastication."
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {(Object.keys(MODULUS_DATA) as PostModulusOption[]).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setPostType(k)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  postType === k
                    ? 'bg-[#1B3A8C] text-[#FAF8F3] dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                    : 'bg-[#E6E8EC] text-[#0B1F4D] hover:bg-[#D4D7DF] dark:bg-[#132963] dark:text-[#E6E8EC]'
                }`}
              >
                {MODULUS_DATA[k].label}
              </button>
            ))}
          </div>

          <label className="block text-xs font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">
            <div className="flex justify-between mb-1">
              <span>Ferrule Wall Height (Requirement: 2–3 mm)</span>
              <span className="font-mono-tabular text-[#1B3A8C] dark:text-[#C9A24B]">{ferruleMm.toFixed(1)} mm</span>
            </div>
            <input
              type="range"
              min={0}
              max={3.5}
              step={0.5}
              value={ferruleMm}
              onChange={(e) => setFerruleMm(Number(e.target.value))}
              className="w-full accent-[#1B3A8C] dark:accent-[#C9A24B] cursor-pointer"
            />
          </label>

          <label className="block text-xs font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">
            <div className="flex justify-between mb-1">
              <span>Cyclic Masticatory Loading</span>
              <span className="font-mono-tabular text-[#1B3A8C] dark:text-[#C9A24B]">{loadCyclesK}k cycles</span>
            </div>
            <input
              type="range"
              min={50}
              max={500}
              step={50}
              value={loadCyclesK}
              onChange={(e) => setLoadCyclesK(Number(e.target.value))}
              className="w-full accent-[#1B3A8C] dark:accent-[#C9A24B] cursor-pointer"
            />
          </label>

          <div className="rounded-xl border border-[#E6E8EC] dark:border-[#162D66] bg-[#FAF8F3] dark:bg-[#08173A] p-4 space-y-2 text-xs">
            <div className="font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
              Post Stiffness: <span className="font-mono-tabular text-[#1B3A8C] dark:text-[#C9A24B]">~{info.gpa} GPa</span> (Dentin ~15–18 GPa)
            </div>
            <p className="text-[#475569] dark:text-[#CBD5E1] leading-relaxed">{info.note}</p>
            <p className="text-[11px] text-[#64748B] dark:text-[#94A3B8]">
              Illustrative educational model based on Lecture 10 biomechanical principles; not a finite-element clinical predictor.
            </p>
          </div>
        </div>

        {/* SVG Stress Curve + Crack Propagation Diagram */}
        <div className="lg:col-span-7 rounded-xl border border-[#E6E8EC] dark:border-[#162D66] bg-[#FAF8F3] dark:bg-[#08173A] p-4 space-y-4">
          <svg
            viewBox="0 0 500 210"
            className="w-full h-auto rounded-lg bg-white dark:bg-[#06112A] border border-[#D4D7DF] dark:border-[#1E3A7A]"
            role="img"
            aria-label="Stress distribution profile along root dentin"
          >
            {/* Axes */}
            <line x1="55" y1="20" x2="55" y2="175" stroke="#64748B" strokeWidth="1.5" />
            <line x1="55" y1="175" x2="470" y2="175" stroke="#64748B" strokeWidth="1.5" />
            <text x="14" y="45" className="fill-[#475569] dark:fill-[#CBD5E1]" fontSize="10" fontWeight="600">High</text>
            <text x="14" y="100" className="fill-[#475569] dark:fill-[#CBD5E1]" fontSize="10" fontWeight="600">Stress</text>
            <text x="14" y="170" className="fill-[#475569] dark:fill-[#CBD5E1]" fontSize="10" fontWeight="600">Low</text>

            <text x="85" y="195" className="fill-[#475569] dark:fill-[#CBD5E1]" fontSize="10" fontWeight="600">Coronal Ferrule</text>
            <text x="235" y="195" className="fill-[#475569] dark:fill-[#CBD5E1]" fontSize="10" fontWeight="600">Mid-Root</text>
            <text x="385" y="195" className="fill-[#475569] dark:fill-[#CBD5E1]" fontSize="10" fontWeight="600">Post Apex</text>

            {/* Curve Path: Coronal -> Mid -> Apex */}
            {(() => {
              const yCoronal = 165 - cervicalLeverageRisk * 1.25;
              const yMid = 148 - (postType === 'fiber' ? 28 : 16);
              const yApex = 165 - apicalStressPct * 1.3;
              const strokeColor = apicalStressPct > 65 ? '#DC2626' : '#1B3A8C';
              return (
                <>
                  <path
                    d={`M 90 ${yCoronal} C 165 ${yCoronal}, 200 ${yMid}, 260 ${yMid} C 325 ${yMid}, 365 ${yApex}, 420 ${yApex}`}
                    fill="none"
                    stroke={strokeColor}
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                  <circle cx="90" cy={yCoronal} r="6" fill="#C9A24B" />
                  <circle cx="260" cy={yMid} r="5" fill="#3B67D6" />
                  <circle cx="420" cy={yApex} r="7" fill={apicalStressPct > 65 ? '#DC2626' : '#10B981'} />
                  <text x="372" y={Math.max(22, yApex - 12)} fill={apicalStressPct > 65 ? '#DC2626' : '#10B981'} fontSize="11" fontWeight="700">
                    Apex {apicalStressPct}%
                  </text>
                  <text x="65" y={Math.max(22, yCoronal - 12)} fill="#C9A24B" fontSize="11" fontWeight="700">
                    Margin {cervicalLeverageRisk}%
                  </text>
                </>
              );
            })()}
          </svg>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-lg border border-[#E6E8EC] dark:border-[#162D66] bg-white dark:bg-[#0B1F4D]">
              <div className="text-[#475569] dark:text-[#CBD5E1]">Apical Stress Concentration</div>
              <div className="text-lg font-bold font-mono-tabular text-[#0B1F4D] dark:text-[#FAF8F3]">
                {apicalStressPct}% · {apicalStressPct > 65 ? 'High Root Fracture Risk' : 'Dissipated'}
              </div>
            </div>
            <div className="p-3 rounded-lg border border-[#E6E8EC] dark:border-[#162D66] bg-white dark:bg-[#0B1F4D]">
              <div className="text-[#475569] dark:text-[#CBD5E1]">Cervical Margin Leverage</div>
              <div className="text-lg font-bold font-mono-tabular text-[#0B1F4D] dark:text-[#FAF8F3]">
                {cervicalLeverageRisk}% · {ferruleMm >= 2.0 ? 'Ferrule Protected' : 'Needs 2–3 mm Ferrule'}
              </div>
            </div>
          </div>
        </div>
      </div>
    </SandboxFrame>
  );
};
