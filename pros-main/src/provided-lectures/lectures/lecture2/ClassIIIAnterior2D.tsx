import React, { useState } from 'react';

type ClassIIIMod = 'edge-to-edge' | 'reverse-overlap' | 'larger-lower-mold' | 'upper-overlap' | 'lower-spacing' | 'extra-incisor';

const MODS: { id: ClassIIIMod; label: string; note: string; status: string }[] = [
  {
    id: 'edge-to-edge',
    label: 'Edge-to-Edge Incisal Setup',
    status: 'Recommended for edge-to-edge ridges',
    note: 'Upper and lower incisors & cuspids meet edge-to-edge near their respective labial cortical plates. Never force normal horizontal overlap.',
  },
  {
    id: 'reverse-overlap',
    label: 'Reverse (Negative) Horizontal Overlap',
    status: 'Recommended for marked prognathism',
    note: 'Lower anterior teeth are positioned labial to upper anterior teeth proportional to the mandibular protrusion.',
  },
  {
    id: 'larger-lower-mold',
    label: '3(a) Larger Lower-Tooth Mold',
    status: 'Simplest method for wider lower arch',
    note: 'Select a slightly larger lower anterior tooth mold than normally paired with the upper teeth to compensate for greater lower arch width.',
  },
  {
    id: 'upper-overlap',
    label: '3(b) Slight Upper Anterior Overlapping',
    status: 'Acceptable if esthetics allow',
    note: 'Overlapping upper anterior teeth narrows the upper arch space relative to the lower arch.',
  },
  {
    id: 'lower-spacing',
    label: '3(c) Small Spaces Between Lower Anteriors',
    status: 'Preferred over extra incisor',
    note: 'Aligns distal surface of lower canine with the tip of the upper canine; esthetically superior to adding an extra lower incisor.',
  },
  {
    id: 'extra-incisor',
    label: 'Extra Lower Incisor (5th Incisor)',
    status: 'Hardly Acceptable',
    note: 'Makes the denture appear to have too many teeth; leaving small lower anterior spaces is esthetically preferable.',
  },
];

export const ClassIIIAnterior2D: React.FC = () => {
  const [protrusionMm, setProtrusionMm] = useState<number>(3);
  const [mod, setMod] = useState<ClassIIIMod>('reverse-overlap');

  const active = MODS.find((m) => m.id === mod) ?? MODS[0];
  const lowerAdvancePx = protrusionMm * 5.2;

  return (
    <div className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-6 space-y-4">
        <div className="rounded-xl border border-[#D8DCE6] dark:border-[#1E356B] bg-[#FAF8F3] dark:bg-[#081533] p-4">
          <div className="flex items-center justify-between text-xs font-semibold mb-2">
            <span>Class III Anterior Prognathism &amp; Canine Key</span>
            <span className="font-mono-num text-[#1B3A8C] dark:text-[#E2BE68]">
              {protrusionMm === 0 ? 'Edge-to-Edge (0 mm)' : `Reverse Overlap: -${protrusionMm} mm`}
            </span>
          </div>

          <svg
            viewBox="0 0 420 210"
            className="w-full h-auto"
            role="img"
            aria-label="Class III mandibular protrusion anterior incisal and canine relationship diagram"
          >
            {/* Upper Ridge & Incisor */}
            <path d="M 95 34 L 222 34 Q 242 62 218 82 L 95 82 Z" fill="#E6DEC8" stroke="#9D8D6C" strokeWidth="1.5" />
            <path d="M 210 80 L 232 80 L 234 114 L 210 114 Z" fill="#FAF8F3" stroke="#C9A24B" strokeWidth="2.2" />

            {/* Lower Ridge & Incisor advancing forward */}
            <g transform={`translate(${lowerAdvancePx}, 0)`}>
              <path d="M 95 140 L 225 140 Q 246 164 222 184 L 95 184 Z" fill="#D7C9AA" stroke="#9D8D6C" strokeWidth="1.5" />
              <path d="M 214 106 L 236 106 L 234 140 L 212 140 Z" fill="#FAF8F3" stroke="#1B3A8C" strokeWidth="2.2" />
            </g>

            {/* Canine key callout */}
            <rect x="20" y="16" width="175" height="26" rx="5" fill="#1B3A8C" />
            <text x="108" y="33" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="600">
              Distal of Lower C = Upper C Tip
            </text>
          </svg>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-semibold">
            <label htmlFor="lec2-c3-slider">Mandibular Anterior Protrusion</label>
            <span className="font-mono-num text-[#1B3A8C] dark:text-[#E2BE68]">
              {protrusionMm} mm
            </span>
          </div>
          <input
            id="lec2-c3-slider"
            type="range"
            min={0}
            max={7}
            value={protrusionMm}
            onChange={(e) => {
              const val = Number(e.target.value);
              setProtrusionMm(val);
              if (val === 0) setMod('edge-to-edge');
              else if (mod === 'edge-to-edge') setMod('reverse-overlap');
            }}
            className="pd-slider w-full"
          />
        </div>
      </div>

      <div className="lg:col-span-6 space-y-2.5">
        <p className="text-xs font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
          Class III Anterior Arrangement Options
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {MODS.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setMod(m.id)}
              className={`min-h-[42px] text-left px-3 py-2 rounded-lg border text-xs transition-colors cursor-pointer ${
                mod === m.id
                  ? m.id === 'extra-incisor'
                    ? 'bg-amber-700 text-white border-amber-700'
                    : 'bg-[#1B3A8C] text-white border-[#1B3A8C] dark:bg-[#C9A24B] dark:text-[#0B1F4D] dark:border-[#C9A24B]'
                  : 'bg-[#FAF8F3] dark:bg-[#081533] border-[#D8DCE6] dark:border-[#243E7D]'
              }`}
            >
              <div className="font-semibold">{m.label}</div>
              <div className="text-[10px] opacity-80">{m.status}</div>
            </button>
          ))}
        </div>

        <div className="rounded-lg border border-[#D8DCE6] dark:border-[#1E356B] bg-[#FAF8F3] dark:bg-[#081533] p-3.5 text-xs">
          <div className="font-bold text-[#1B3A8C] dark:text-[#E2BE68]">{active.status}</div>
          <p className="mt-1 text-[#4A5A78] dark:text-[#B8C5E0] leading-relaxed">{active.note}</p>
        </div>
      </div>
    </div>
  );
};
