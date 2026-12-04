import React, { useState } from 'react';
import { SandboxFrame } from '../../../components/shared/SandboxFrame';

type DecayRoute = 'triplet' | 'fluorescence';

export const PadMechanism2DSandbox: React.FC = () => {
  const [hasLight, setHasLight] = useState(true);
  const [hasPs, setHasPs] = useState(true);
  const [hasOxygen, setHasOxygen] = useState(true);
  const [pathway, setPathway] = useState<DecayRoute>('triplet');

  const excitedActive = hasLight && hasPs;
  const photodynamicActive = excitedActive && hasOxygen && pathway === 'triplet';

  return (
    <SandboxFrame
      indexLabel="Sandbox 12.2"
      title="Photoactivated Disinfection (PAD) Jablonski Mechanism Simulator"
      subtitle="Toggle the 3 essential PAD components (Light, Photosensitizer, Oxygen) to trace Type I (ROS) and Type II (¹O2 Singlet Oxygen) microbial destruction."
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Jablonski Energy Diagram */}
        <div className="lg:col-span-7 rounded-xl bg-[#06112A] border border-[#1E3A7A] p-4">
          <svg
            viewBox="0 0 540 265"
            className="w-full h-auto"
            role="img"
            aria-label="Photoactivated Disinfection Jablonski Energy Level Diagram"
          >
            {/* Energy levels */}
            <line x1="40" y1="225" x2="250" y2="225" stroke="#E6E8EC" strokeWidth="4" />
            <text x="50" y="244" fill="#FAF8F3" fontSize="11" fontWeight="700">
              PS Ground Singlet State
            </text>

            <line x1="80" y1="55" x2="245" y2="55" stroke={excitedActive ? '#C9A24B' : '#475569'} strokeWidth="4" />
            <text x="90" y="42" fill={excitedActive ? '#C9A24B' : '#94A3B8'} fontSize="11" fontWeight="700">
              PS Excited Singlet State
            </text>

            <line x1="255" y1="95" x2="395" y2="95" stroke={photodynamicActive ? '#38BDF8' : '#475569'} strokeWidth="4" />
            <text x="268" y="82" fill={photodynamicActive ? '#38BDF8' : '#94A3B8'} fontSize="11" fontWeight="700">
              PS Triplet State
            </text>

            {/* Light Excitation Arrow */}
            <path
              d="M 85 215 L 118 65"
              stroke={excitedActive ? '#EF4444' : '#475569'}
              strokeWidth="3.5"
              strokeDasharray={excitedActive ? 'none' : '5 5'}
            />
            <text x="36" y="140" fill={excitedActive ? '#FCA5A5' : '#64748B'} fontSize="11" fontWeight="700">
              Specific Wavelength Light
            </text>

            {/* Fluorescence decay */}
            <line
              x1="168"
              y1="62"
              x2="168"
              y2="215"
              stroke={excitedActive && pathway === 'fluorescence' ? '#F59E0B' : '#475569'}
              strokeWidth="2.5"
              strokeDasharray="4 4"
            />
            <text x="174" y="145" fill="#CBD5E1" fontSize="10">Fluorescence</text>

            {/* Intersystem crossing to Triplet */}
            <path
              d="M 225 58 L 240 76 L 252 72 L 266 92"
              fill="none"
              stroke={excitedActive && pathway === 'triplet' ? '#C9A24B' : '#475569'}
              strokeWidth="2.5"
            />
            <text x="215" y="48" fill="#CBD5E1" fontSize="10">Relaxation</text>

            {/* Type 2: Singlet Oxygen */}
            <path
              d="M 340 88 Q 375 45 425 45"
              fill="none"
              stroke={photodynamicActive ? '#38BDF8' : '#475569'}
              strokeWidth="3"
            />
            <rect x="425" y="25" width="96" height="40" rx="8" fill={photodynamicActive ? '#0284C7' : '#1E293B'} />
            <text x="438" y="43" fill="#FAF8F3" fontSize="11" fontWeight="700">Type 2: ¹O₂</text>
            <text x="438" y="57" fill="#E0F2FE" fontSize="9">Singlet Oxygen</text>

            {/* Type 1: ROS */}
            <path
              d="M 355 104 Q 385 150 425 158"
              fill="none"
              stroke={photodynamicActive ? '#10B981' : '#475569'}
              strokeWidth="3"
            />
            <rect x="425" y="138" width="96" height="50" rx="8" fill={photodynamicActive ? '#059669' : '#1E293B'} />
            <text x="436" y="156" fill="#FAF8F3" fontSize="11" fontWeight="700">Type 1: ROS</text>
            <text x="436" y="172" fill="#D1FAE5" fontSize="9">O₂⁻ · H₂O₂ · •OH</text>

            {/* Status Banner */}
            <rect x="255" y="210" width="266" height="36" rx="6" fill="#0B1F4D" stroke="#C9A24B" />
            <text x="388" y="232" textAnchor="middle" fill="#FAF8F3" fontSize="10" fontWeight="700">
              {photodynamicActive
                ? 'Active Photodamage → Bacterial Cell Death'
                : !hasLight
                ? 'Missing Light → PS stays in Ground State'
                : !hasPs
                ? 'Missing Photosensitizer (PS)'
                : !hasOxygen
                ? 'Missing O2 → No Singlet Oxygen / ROS'
                : 'Fluorescence Decay (No Triplet O₂)'}
            </text>
          </svg>
        </div>

        {/* Component Controls */}
        <div className="lg:col-span-5 space-y-4">
          <div className="space-y-2">
            <div className="text-xs font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
              3 Required PAD Components
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-2">
              <button
                type="button"
                onClick={() => setHasLight((v) => !v)}
                className={`px-3.5 py-2.5 rounded-lg text-xs font-semibold border text-left transition-colors cursor-pointer ${
                  hasLight
                    ? 'border-[#1B3A8C] bg-[#1B3A8C] text-[#FAF8F3] dark:border-[#C9A24B] dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                    : 'border-[#D4D7DF] dark:border-[#1E3A7A] text-[#0B1F4D] dark:text-[#FAF8F3]'
                }`}
              >
                1. Light (Specific Wavelength): {hasLight ? 'ON' : 'OFF'}
              </button>
              <button
                type="button"
                onClick={() => setHasPs((v) => !v)}
                className={`px-3.5 py-2.5 rounded-lg text-xs font-semibold border text-left transition-colors cursor-pointer ${
                  hasPs
                    ? 'border-[#1B3A8C] bg-[#1B3A8C] text-[#FAF8F3] dark:border-[#C9A24B] dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                    : 'border-[#D4D7DF] dark:border-[#1E3A7A] text-[#0B1F4D] dark:text-[#FAF8F3]'
                }`}
              >
                2. Photosensitizer (PS): {hasPs ? 'Administered' : 'Absent'}
              </button>
              <button
                type="button"
                onClick={() => setHasOxygen((v) => !v)}
                className={`px-3.5 py-2.5 rounded-lg text-xs font-semibold border text-left transition-colors cursor-pointer ${
                  hasOxygen
                    ? 'border-[#1B3A8C] bg-[#1B3A8C] text-[#FAF8F3] dark:border-[#C9A24B] dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                    : 'border-[#D4D7DF] dark:border-[#1E3A7A] text-[#0B1F4D] dark:text-[#FAF8F3]'
                }`}
              >
                3. Endogenous Oxygen (O2): {hasOxygen ? 'Present' : 'Depleted'}
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
              Excited Singlet Transition Mode
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setPathway('triplet')}
                className={`flex-1 px-3 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                  pathway === 'triplet'
                    ? 'bg-[#1B3A8C] text-[#FAF8F3] dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                    : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132963] dark:text-[#E6E8EC]'
                }`}
              >
                Triplet State (Bactericidal)
              </button>
              <button
                type="button"
                onClick={() => setPathway('fluorescence')}
                className={`flex-1 px-3 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                  pathway === 'fluorescence'
                    ? 'bg-[#1B3A8C] text-[#FAF8F3] dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                    : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132963] dark:text-[#E6E8EC]'
                }`}
              >
                Fluorescence Decay
              </button>
            </div>
          </div>
        </div>
      </div>
    </SandboxFrame>
  );
};
