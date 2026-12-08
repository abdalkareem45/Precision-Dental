import React, { useState } from 'react';
import { RotateCcw } from 'lucide-react';

type ModTech = 'yurkstas' | 'swenson' | 'bruce';

const TECH_DETAILS: Record<
  ModTech,
  { name: string; tool: string; mechanism: string; note: string }
> = {
  yurkstas: {
    name: '1. Yurkstas Technique',
    tool: 'Commercially available U-shaped metal occlusal template (slightly convex on lower surface)',
    mechanism: 'Seated over mandibular arch to detect minor deviations in the occlusal scheme.',
    note: 'Best for detecting minor occlusal plane deviations before denture setup.',
  },
  swenson: {
    name: '2. Swenson’s Technique',
    tool: 'Mounted upper & lower diagnostic casts on articulator + pencil marking',
    mechanism:
      'Construct upper denture; if lower natural teeth interfere, adjust them on the cast, mark with pencil, and use marked diagnostic cast as a guide to modify natural teeth.',
    note: 'Simple clinical-laboratory guide, though time consuming.',
  },
  bruce: {
    name: '3. Bruce Technique',
    tool: 'Clear acrylic resin template fabricated over modified stone cast + Pressure Indicating Paste (PIP)',
    mechanism:
      'Coat inner surface of clear template with PIP and place over patient’s natural teeth to transfer exact high-spot adjustments intraorally.',
    note: 'Provides precise visual transfer from modified diagnostic cast to patient teeth.',
  },
};

export const OcclusalModification2D: React.FC = () => {
  const [tech, setTech] = useState<ModTech>('yurkstas');
  const [molarExtrusion, setMolarExtrusion] = useState<number>(18);
  const [adjustedCusps, setAdjustedCusps] = useState<boolean>(false);

  const effectiveExtrusion = adjustedCusps ? 2 : molarExtrusion;

  return (
    <div className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 space-y-4">
        <div className="flex flex-wrap gap-2">
          {(['yurkstas', 'swenson', 'bruce'] as ModTech[]).map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => setTech(id)}
              className={`min-h-[40px] px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                tech === id
                  ? 'bg-[#1B3A8C] text-white border-[#1B3A8C] dark:bg-[#C9A24B] dark:text-[#0B1F4D] dark:border-[#C9A24B]'
                  : 'bg-[#FAF8F3] dark:bg-[#081533] border-[#D8DCE6] dark:border-[#243E7D]'
              }`}
            >
              {TECH_DETAILS[id].name}
            </button>
          ))}
        </div>

        <div className="rounded-xl border border-[#D8DCE6] dark:border-[#1E356B] bg-[#FAF8F3] dark:bg-[#081533] p-4">
          <svg
            viewBox="0 0 520 220"
            className="w-full h-auto"
            role="img"
            aria-label="Occlusal modification diagnostic template comparison"
          >
            {/* Mandibular Cast / Natural Dentition */}
            <path d="M 40 165 L 480 165 L 470 202 L 50 202 Z" fill="#D7C9AA" stroke="#9D8D6C" strokeWidth="1.5" />
            {[0, 1, 2, 3, 4, 5].map((idx) => {
              const x = 85 + idx * 64;
              const isHigh = idx === 4 || idx === 5;
              const topY = isHigh ? 124 - effectiveExtrusion : 124;
              return (
                <g key={idx}>
                  <path
                    d={`M ${x - 20} 165 L ${x - 16} ${topY} L ${x} ${topY - 7} L ${x + 16} ${topY} L ${
                      x + 20
                    } 165 Z`}
                    fill="#FAF8F3"
                    stroke="#0B1F4D"
                    strokeWidth="1.8"
                  />
                  {isHigh && effectiveExtrusion > 4 && (
                    <circle
                      cx={x}
                      cy={topY - 5}
                      r="6"
                      fill={tech === 'bruce' ? '#EC4899' : tech === 'swenson' ? '#1B3A8C' : '#DC2626'}
                    />
                  )}
                </g>
              );
            })}

            {/* Technique Template Overlay */}
            {tech === 'yurkstas' && (
              <path
                d="M 55 96 Q 260 120 465 96 L 465 106 Q 260 130 55 106 Z"
                fill="#94A3B8"
                stroke="#475569"
                strokeWidth="1.5"
              />
            )}
            {tech === 'swenson' && (
              <g>
                <rect x="55" y="74" width="410" height="30" rx="5" fill="#F3B6BE" fillOpacity="0.88" stroke="#B91C1C" />
                <text x="260" y="93" textAnchor="middle" fill="#0B1F4D" fontSize="11" fontWeight="600">
                  Trial Upper Denture Cast Interference Marked with Pencil
                </text>
              </g>
            )}
            {tech === 'bruce' && (
              <g>
                <path
                  d="M 58 106 L 462 106 L 462 135 L 58 135 Z"
                  fill="#60A5FA"
                  fillOpacity="0.22"
                  stroke="#1B3A8C"
                  strokeDasharray="5 3"
                />
                <text x="260" y="94" textAnchor="middle" className="fill-[#1B3A8C] dark:fill-[#93C5FD]" fontSize="11" fontWeight="600">
                  Clear Acrylic Template + PIP (Pink = Intraoral High Spot)
                </text>
              </g>
            )}
          </svg>
        </div>
      </div>

      <div className="lg:col-span-5 space-y-4">
        <div className="rounded-xl border border-[#D8DCE6] dark:border-[#1E356B] bg-[#FAF8F3] dark:bg-[#081533] p-4 space-y-2 text-xs">
          <h4 className="text-sm font-bold text-[#1B3A8C] dark:text-[#E2BE68]">
            {TECH_DETAILS[tech].name}
          </h4>
          <p>
            <strong>Apparatus:</strong> {TECH_DETAILS[tech].tool}
          </p>
          <p className="text-[#4A5A78] dark:text-[#B8C5E0]">
            <strong>Mechanism:</strong> {TECH_DETAILS[tech].mechanism}
          </p>
          <p className="text-[#4A5A78] dark:text-[#B8C5E0]">{TECH_DETAILS[tech].note}</p>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-semibold">
            <label htmlFor="extrusion-slider">Supraerupted Molar Interference</label>
            <span className="font-mono-num text-[#1B3A8C] dark:text-[#E2BE68]">
              {effectiveExtrusion} px
            </span>
          </div>
          <input
            id="extrusion-slider"
            type="range"
            min={0}
            max={26}
            value={molarExtrusion}
            onChange={(e) => {
              setAdjustedCusps(false);
              setMolarExtrusion(Number(e.target.value));
            }}
            className="pd-slider w-full"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setAdjustedCusps(true)}
            className="min-h-[40px] flex-1 px-3 py-2 text-xs font-semibold rounded-lg bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#0B1F4D] cursor-pointer"
          >
            Perform Enameloplasty / Occlusal Modification
          </button>
          <button
            type="button"
            onClick={() => {
              setAdjustedCusps(false);
              setMolarExtrusion(18);
            }}
            className="min-h-[40px] px-3 py-2 text-xs font-semibold rounded-lg border border-[#D8DCE6] dark:border-[#243E7D] inline-flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>
    </div>
  );
};
