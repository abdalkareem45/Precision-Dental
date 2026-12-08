import React, { useState } from 'react';

export const FmaNeutralZone2D: React.FC = () => {
  const [fmaDeg, setFmaDeg] = useState<number>(27);
  const [tongueForce, setTongueForce] = useState<number>(50);
  const [cheekLipForce, setCheekLipForce] = useState<number>(50);

  const fmaClassification =
    fmaDeg < 25
      ? {
          label: 'Low FMA (Skeletal)',
          dentition: 'Class II Div. 2 dentition tendency',
          note: 'Below normal FMA range (25°–30°).',
        }
      : fmaDeg <= 30
      ? {
          label: 'Normal FMA Range (25°–30°)',
          dentition: 'Balanced vertical facial pattern',
          note: 'Within normal Frankfort-Mandibular Plane Angle range (25°–30°).',
        }
      : {
          label: 'High FMA (Skeletal)',
          dentition: 'Class II Div. 1 dentition tendency',
          note: 'Steep mandibular plane; skeletal Class II patients show extensive range of mandibular motion.',
        };

  const netShift = (tongueForce - cheekLipForce) * 0.6;

  return (
    <div className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: FMA Protractor & Prevalence */}
      <div className="lg:col-span-6 space-y-4">
        <div className="rounded-xl border border-[#D8DCE6] dark:border-[#1E356B] bg-[#FAF8F3] dark:bg-[#081533] p-4 space-y-3">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span>Frankfort–Mandibular Plane Angle (FMA)</span>
            <span className="font-mono-num text-[#1B3A8C] dark:text-[#E2BE68]">{fmaDeg}°</span>
          </div>

          <svg viewBox="0 0 380 175" className="w-full h-auto" role="img" aria-label="FMA angle diagram">
            {/* Frankfort horizontal */}
            <line x1="40" y1="45" x2="340" y2="45" className="stroke-[#1B3A8C] dark:stroke-[#93C5FD]" strokeWidth="2.5" />
            <text x="200" y="36" textAnchor="middle" className="fill-[#1B3A8C] dark:fill-[#93C5FD]" fontSize="11" fontWeight="600">
              Frankfort Horizontal Plane
            </text>

            {/* Normal 25-30° shaded sector */}
            <path
              d="M 60 45 L 330 45 L 315 148 L 60 45 Z"
              fill="#C9A24B"
              fillOpacity="0.18"
            />

            {/* Dynamic Mandibular Plane line */}
            <line
              x1="60"
              y1="45"
              x2="330"
              y2={45 + Math.tan((fmaDeg * Math.PI) / 180) * 240}
              stroke="#C9A24B"
              strokeWidth="3"
            />
            <text x="150" y="158" className="fill-[#0B1F4D] dark:fill-[#FAF8F3]" fontSize="11" fontWeight="600">
              {fmaClassification.label} — {fmaClassification.dentition}
            </text>
          </svg>

          <input
            type="range"
            min={18}
            max={40}
            value={fmaDeg}
            onChange={(e) => setFmaDeg(Number(e.target.value))}
            aria-label="FMA Angle in degrees"
            className="pd-slider w-full"
          />
          <p className="text-xs text-[#4A5A78] dark:text-[#B8C5E0]">{fmaClassification.note}</p>
        </div>

        {/* Skeletal Ridge Prevalence */}
        <div className="rounded-xl border border-[#D8DCE6] dark:border-[#1E356B] bg-[#FAF8F3] dark:bg-[#081533] p-4 space-y-2">
          <p className="text-xs font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
            Skeletal Ridge Classification Prevalence (Lecture 2)
          </p>
          {[
            { label: 'Class I (aligned or ~2 mm anterior)', pct: 55.5, color: 'bg-[#1B3A8C]' },
            { label: 'Class III (mandible protruded)', pct: 34.5, color: 'bg-[#C9A24B]' },
            { label: 'Class II (mandible retruded > 2 mm)', pct: 10.0, color: 'bg-[#64748B]' },
          ].map((row) => (
            <div key={row.label} className="space-y-1">
              <div className="flex justify-between text-[11px] font-medium">
                <span>{row.label}</span>
                <span className="font-mono-num font-bold">{row.pct}%</span>
              </div>
              <div className="h-2 rounded-full bg-[#E6E8EC] dark:bg-[#1A3063] overflow-hidden">
                <div className={`h-full ${row.color}`} style={{ width: `${row.pct}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right: Skeletal vs Dental Classification & Neutral Zone */}
      <div className="lg:col-span-6 space-y-4">
        <div className="rounded-xl border border-[#D8DCE6] dark:border-[#1E356B] bg-[#FAF8F3] dark:bg-[#081533] p-4 space-y-3">
          <div className="text-xs font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
            Dental Classification &amp; Neutral Zone Force Equilibrium
          </div>
          <p className="text-xs text-[#4A5A78] dark:text-[#B8C5E0]">
            Skeletal relation governs final denture occlusion; previous tooth position (Dental Classification) governs esthetics, circumoral muscle forces, and the Neutral Zone.
          </p>

          <svg viewBox="0 0 380 140" className="w-full h-auto" role="img" aria-label="Neutral zone force balance">
            <rect x="20" y="38" width="90" height="64" rx="8" fill="#1B3A8C" fillOpacity="0.18" className="stroke-[#1B3A8C] dark:stroke-[#93C5FD]" />
            <text x="65" y="74" textAnchor="middle" className="fill-[#1B3A8C] dark:fill-[#93C5FD]" fontSize="11" fontWeight="700">
              Tongue ({tongueForce}%)
            </text>

            <rect x="270" y="38" width="90" height="64" rx="8" fill="#C9A24B" fillOpacity="0.22" stroke="#C9A24B" />
            <text x="315" y="74" textAnchor="middle" className="fill-[#0B1F4D] dark:fill-[#E2BE68]" fontSize="11" fontWeight="700">
              Cheek/Lip ({cheekLipForce}%)
            </text>

            {/* Denture Tooth in Neutral Zone */}
            <g transform={`translate(${netShift}, 0)`}>
              <rect x="172" y="32" width="36" height="76" rx="6" fill="#FAF8F3" stroke="#0B1F4D" strokeWidth="2.5" />
              <text x="190" y="74" textAnchor="middle" fill="#0B1F4D" fontSize="10" fontWeight="700">
                NZ
              </text>
            </g>
          </svg>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <label htmlFor="nz-tongue" className="block font-semibold mb-1">
                Outward Tongue Force
              </label>
              <input
                id="nz-tongue"
                type="range"
                min={20}
                max={90}
                value={tongueForce}
                onChange={(e) => setTongueForce(Number(e.target.value))}
                className="pd-slider w-full"
              />
            </div>
            <div>
              <label htmlFor="nz-cheek" className="block font-semibold mb-1">
                Inward Cheek/Lip Force
              </label>
              <input
                id="nz-cheek"
                type="range"
                min={20}
                max={90}
                value={cheekLipForce}
                onChange={(e) => setCheekLipForce(Number(e.target.value))}
                className="pd-slider w-full"
              />
            </div>
          </div>

          <p className="text-xs font-semibold text-[#1B3A8C] dark:text-[#E2BE68]">
            {Math.abs(tongueForce - cheekLipForce) <= 8
              ? 'Equilibrium Achieved: Denture teeth sit stably inside the Neutral Zone.'
              : tongueForce > cheekLipForce
              ? 'Unbalanced: Excess outward tongue force pushes denture teeth labially/buccally.'
              : 'Unbalanced: Excess inward circumoral force pushes denture teeth lingually.'}
          </p>
        </div>
      </div>
    </div>
  );
};
