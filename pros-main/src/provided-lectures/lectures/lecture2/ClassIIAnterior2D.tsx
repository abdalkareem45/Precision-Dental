import React, { useState } from 'react';

type ClassIIStrategy =
  | 'narrow-lower'
  | 'lower-crowding'
  | 'upper-spacing'
  | 'grind-canine'
  | 'drop-premolar'
  | 'forbidden-tip';

const STRATEGIES: {
  id: ClassIIStrategy;
  label: string;
  indication: string;
  outcome: string;
  isForbidden?: boolean;
}[] = [
  {
    id: 'narrow-lower',
    label: '1. Narrower Lower Anterior Mold',
    indication: 'Protrusion not too extreme',
    outcome: 'Simplest approach: narrower mesiodistal lower anterior teeth help restore normal canine relationship.',
  },
  {
    id: 'lower-crowding',
    label: '2. Slight Lower Anterior Crowding',
    indication: 'Esthetics permit',
    outcome: 'Mild overlapping of lower anterior teeth shortens arch width and achieves canine alignment.',
  },
  {
    id: 'upper-spacing',
    label: '3. Slight Upper Anterior Spacing',
    indication: 'Esthetically limited cases',
    outcome: 'Small spaces between upper anterior teeth advance upper canines distally to attain normal canine relation.',
  },
  {
    id: 'grind-canine',
    label: '4. Grind Distal of Lower Canine',
    indication: 'Discrepancy not too great',
    outcome: 'Selective grinding of the distal surface of the lower canine restores proper canine relationship.',
  },
  {
    id: 'drop-premolar',
    label: '5. Eliminate Lower 1st Premolars',
    indication: 'Excessive discrepancy',
    outcome: 'Leave lower anterior teeth on ridge as they are and eliminate the lower first premolars from the dental arch.',
  },
  {
    id: 'forbidden-tip',
    label: 'Contraindicated: Tip Upper Palatally / Lower Labially',
    indication: 'Avoid in all Class II setups',
    outcome: 'NEVER move upper anteriors palatally or lower anteriors labially just to reduce horizontal overlap—destroys lip support & denture stability.',
    isForbidden: true,
  },
];

export const ClassIIAnterior2D: React.FC = () => {
  const [overjetMm, setOverjetMm] = useState<number>(6);
  const [strategy, setStrategy] = useState<ClassIIStrategy>('narrow-lower');

  const active = STRATEGIES.find((s) => s.id === strategy) ?? STRATEGIES[0];
  const upperOffset = strategy === 'forbidden-tip' ? -14 : 0;
  const lowerOffset = strategy === 'forbidden-tip' ? 22 : -overjetMm * 3.8;

  return (
    <div className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-6 space-y-4">
        <div className="rounded-xl border border-[#D8DCE6] dark:border-[#1E356B] bg-[#FAF8F3] dark:bg-[#081533] p-4">
          <div className="flex items-center justify-between text-xs font-semibold mb-2">
            <span>Class II Anterior Overjet &amp; Canine Relation View</span>
            <span className="font-mono-num text-[#1B3A8C] dark:text-[#E2BE68]">
              Overjet: {overjetMm} mm
            </span>
          </div>

          <svg
            viewBox="0 0 420 210"
            className="w-full h-auto"
            role="img"
            aria-label="Class II maxillary protrusion anterior setup diagram"
          >
            {/* Upper Ridge & Anterior Tooth */}
            <path d="M 100 32 L 260 32 Q 282 62 256 80 L 100 80 Z" fill="#E6DEC8" stroke="#9D8D6C" strokeWidth="1.5" />
            <g transform={`translate(${upperOffset}, 0)`}>
              <path d="M 248 78 L 270 78 L 278 118 L 250 118 Z" fill="#FAF8F3" stroke="#C9A24B" strokeWidth="2.2" />
              <text x="262" y="132" textAnchor="middle" fill="#C9A24B" fontSize="10" fontWeight="700">
                Upper
              </text>
            </g>

            {/* Lower Ridge & Anterior Tooth */}
            <g transform={`translate(${-overjetMm * 3.8}, 0)`}>
              <path d="M 100 140 L 252 140 Q 270 164 248 184 L 100 184 Z" fill="#D7C9AA" stroke="#9D8D6C" strokeWidth="1.5" />
              <path
                d={`M ${238 + (strategy === 'forbidden-tip' ? 22 : 0)} 104 L ${
                  258 + (strategy === 'forbidden-tip' ? 22 : 0)
                } 104 L 252 140 L 232 140 Z`}
                fill={strategy === 'forbidden-tip' ? '#FECACA' : '#FAF8F3'}
                stroke={strategy === 'forbidden-tip' ? '#DC2626' : '#1B3A8C'}
                strokeWidth="2.2"
              />
            </g>

            {/* Premolar elimination indicator */}
            {strategy === 'drop-premolar' && (
              <g>
                <rect x="135" y="108" width="90" height="22" rx="4" fill="#1B3A8C" />
                <text x="180" y="123" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="600">
                  Lower 1st PM Omitted
                </text>
              </g>
            )}

            {/* Overjet measurement bracket */}
            <line x1={252 + lowerOffset} y1="95" x2={274 + upperOffset} y2="95" stroke="#1B3A8C" strokeWidth="2" />
          </svg>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-semibold">
            <label htmlFor="lec2-overjet-slider">Maxillary Protrusion Discrepancy</label>
            <span className="font-mono-num text-[#1B3A8C] dark:text-[#E2BE68]">
              +{overjetMm} mm
            </span>
          </div>
          <input
            id="lec2-overjet-slider"
            type="range"
            min={2}
            max={11}
            value={overjetMm}
            onChange={(e) => setOverjetMm(Number(e.target.value))}
            className="pd-slider w-full"
          />
        </div>
      </div>

      <div className="lg:col-span-6 space-y-2.5">
        <p className="text-xs font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
          Select Clinical Management Strategy
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {STRATEGIES.map((s) => {
            const selected = s.id === strategy;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setStrategy(s.id)}
                className={`min-h-[44px] text-left px-3 py-2 rounded-lg border text-xs transition-colors cursor-pointer ${
                  selected
                    ? s.isForbidden
                      ? 'bg-rose-700 text-white border-rose-700'
                      : 'bg-[#1B3A8C] text-white border-[#1B3A8C] dark:bg-[#C9A24B] dark:text-[#0B1F4D] dark:border-[#C9A24B]'
                    : 'bg-[#FAF8F3] dark:bg-[#081533] border-[#D8DCE6] dark:border-[#243E7D]'
                }`}
              >
                <div className="font-semibold">{s.label}</div>
                <div className="text-[10px] opacity-80">{s.indication}</div>
              </button>
            );
          })}
        </div>

        <div
          className={`rounded-lg border p-3.5 text-xs ${
            active.isForbidden
              ? 'border-rose-300 bg-rose-50 text-rose-950 dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-100'
              : 'border-[#D8DCE6] bg-[#FAF8F3] text-[#0B1F4D] dark:border-[#1E356B] dark:bg-[#081533] dark:text-[#FAF8F3]'
          }`}
        >
          <p className="font-bold">{active.label}</p>
          <p className="mt-1 leading-relaxed">{active.outcome}</p>
        </div>
      </div>
    </div>
  );
};
