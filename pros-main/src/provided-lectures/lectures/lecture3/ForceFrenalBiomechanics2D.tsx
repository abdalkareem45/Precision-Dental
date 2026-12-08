import React, { useState } from 'react';

export const ForceFrenalBiomechanics2D: React.FC = () => {
  const [baseExtensionPct, setBaseExtensionPct] = useState<number>(85);
  const [overbiteMm, setOverbiteMm] = useState<number>(1.5);
  const [notchDepthMm, setNotchDepthMm] = useState<number>(2);

  // Educational relative stress index (not a clinical measurement)
  const stressPerUnitArea = Math.round((100 / Math.max(baseExtensionPct, 35)) * 100);
  const horizontalForcePct = Math.round(overbiteMm * 14);
  const fractureIndex = Math.round(notchDepthMm * 15 + (100 - baseExtensionPct) * 0.4);

  return (
    <div className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-6 space-y-4">
        <div className="rounded-xl border border-[#D8DCE6] dark:border-[#1E356B] bg-[#FAF8F3] dark:bg-[#081533] p-4">
          <svg
            viewBox="0 0 420 200"
            className="w-full h-auto"
            role="img"
            aria-label="Single denture biomechanics: base extension, overbite horizontal vector, and labial frenal notch depth"
          >
            {/* Denture Base Width controlled by Base Extension */}
            <rect
              x={210 - baseExtensionPct * 1.4}
              y="40"
              width={baseExtensionPct * 2.8}
              height="30"
              rx="6"
              fill="#E5989B"
              stroke="#B91C1C"
              strokeWidth="1.5"
            />
            <text x="210" y="59" textAnchor="middle" fill="#0B1F4D" fontSize="11" fontWeight="700">
              Denture Base Extension ({baseExtensionPct}%)
            </text>

            {/* Frenal notch depth at midline */}
            <polygon
              points={`202,40 218,40 210,${42 + notchDepthMm * 4.2}`}
              fill="#FAF8F3"
              stroke="#DC2626"
              strokeWidth="1.5"
            />
            <text x="210" y="28" textAnchor="middle" className="fill-[#DC2626] dark:fill-rose-400" fontSize="10" fontWeight="600">
              Labial Frenal Notch: {notchDepthMm} mm
            </text>

            {/* Incisal Overbite Vector */}
            <rect x="180" y="96" width="24" height="36" rx="3" fill="#FAF8F3" stroke="#C9A24B" strokeWidth="2" />
            <rect
              x="170"
              y={128 - overbiteMm * 4}
              width="22"
              height="36"
              rx="3"
              fill="#FAF8F3"
              stroke="#1B3A8C"
              strokeWidth="2"
            />
            <line
              x1="205"
              y1="115"
              x2={205 + horizontalForcePct * 1.2}
              y2="115"
              className="stroke-[#DC2626] dark:stroke-rose-400"
              strokeWidth="3"
            />
            <text x="260" y="135" className="fill-[#DC2626] dark:fill-rose-400" fontSize="10" fontWeight="600">
              Horizontal Force Index: {horizontalForcePct}%
            </text>
          </svg>
        </div>

        <p className="text-[11px] text-[#4A5A78] dark:text-[#B8C5E0]">
          Illustrative educational model only: demonstrates qualitative relationships described in Lecture 3 (base extension reduces force per unit area; minimal overbite &amp; avoiding deep labial notches prevent dislodgement and midline fracture).
        </p>
      </div>

      <div className="lg:col-span-6 space-y-4">
        <div className="space-y-1">
          <div className="flex justify-between text-xs font-semibold">
            <label htmlFor="base-ext-slider">1. Functional Base Extension</label>
            <span className="font-mono-num text-[#1B3A8C] dark:text-[#E2BE68]">
              {baseExtensionPct}% (Rel. Stress: {stressPerUnitArea})
            </span>
          </div>
          <input
            id="base-ext-slider"
            type="range"
            min={40}
            max={100}
            value={baseExtensionPct}
            onChange={(e) => setBaseExtensionPct(Number(e.target.value))}
            className="pd-slider w-full"
          />
        </div>

        <div className="space-y-1">
          <div className="flex justify-between text-xs font-semibold">
            <label htmlFor="overbite-slider">2. Anterior Vertical Overlap (Overbite)</label>
            <span className="font-mono-num text-[#1B3A8C] dark:text-[#E2BE68]">
              {overbiteMm.toFixed(1)} mm (Horiz. Vector: {horizontalForcePct}%)
            </span>
          </div>
          <input
            id="overbite-slider"
            type="range"
            min={0}
            max={5}
            step={0.5}
            value={overbiteMm}
            onChange={(e) => setOverbiteMm(Number(e.target.value))}
            className="pd-slider w-full"
          />
        </div>

        <div className="space-y-1">
          <div className="flex justify-between text-xs font-semibold">
            <label htmlFor="notch-slider">3. Labial Frenal Notch Depth</label>
            <span className="font-mono-num text-[#1B3A8C] dark:text-[#E2BE68]">
              {notchDepthMm} mm (Fracture Index: {fractureIndex})
            </span>
          </div>
          <input
            id="notch-slider"
            type="range"
            min={1}
            max={6}
            step={0.5}
            value={notchDepthMm}
            onChange={(e) => setNotchDepthMm(Number(e.target.value))}
            className="pd-slider w-full"
          />
        </div>

        <div className="rounded-lg border border-[#D8DCE6] dark:border-[#1E356B] bg-[#FAF8F3] dark:bg-[#081533] p-3.5 text-xs space-y-1">
          <div className="font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
            Preservation Precautions Summary
          </div>
          <p className="text-[#4A5A78] dark:text-[#B8C5E0]">
            • Maximize base extension within functional anatomical limits to keep force per unit area minimal.
          </p>
          <p className="text-[#4A5A78] dark:text-[#B8C5E0]">
            • Maintain minimal vertical overlap (overbite) and avoid broad inclined planes.
          </p>
          <p className="text-[#4A5A78] dark:text-[#B8C5E0]">
            • Maintain adequate denture base thickness, never deepen the labial notch, and use a cast metal base when fracture potential is high.
          </p>
        </div>
      </div>
    </div>
  );
};
