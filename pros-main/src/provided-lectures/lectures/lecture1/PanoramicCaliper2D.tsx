import React, { useState } from 'react';

type MeasurementZone = 'least-vertical' | 'symphysis' | 'ramus-angle';

export const PanoramicCaliper2D: React.FC = () => {
  const [boneHeight, setBoneHeight] = useState<number>(17);
  const [zone, setZone] = useState<MeasurementZone>('least-vertical');
  const [magnificationPct, setMagnificationPct] = useState<number>(18);

  const acpType =
    boneHeight >= 21
      ? { type: 'Type I (Most Favorable)', cls: 'Class I', note: '21 mm or greater at least vertical height.' }
      : boneHeight >= 16
      ? { type: 'Type II', cls: 'Class II', note: '16 to 20 mm at least vertical height.' }
      : boneHeight >= 11
      ? { type: 'Type III', cls: 'Class III', note: '11 to 15 mm at least vertical height.' }
      : { type: 'Type IV', cls: 'Class IV', note: '10 mm or less at least vertical height.' };

  // Visual height in SVG units
  const ridgeTopY = 235 - (boneHeight - 6) * 2.4;
  const ridgeBottomY = 278;

  return (
    <div className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Interactive Panoramic Radiograph Stage */}
      <div className="lg:col-span-7 rounded-xl border border-[#D8DCE6] dark:border-[#1E356B] bg-[#060E24] p-4 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3 text-xs text-[#E6E8EC]">
          <span className="font-semibold">Simulated Edentulous Panoramic Radiograph</span>
          <span className="font-mono-num text-[#E2BE68]">
            Measured: {boneHeight} mm · {acpType.type}
          </span>
        </div>

        <svg
          viewBox="0 0 640 320"
          className="w-full h-auto rounded-lg bg-[#040918]"
          role="img"
          aria-label="Interactive panoramic radiograph showing mandibular least vertical bone height caliper"
        >
          {/* Faint radiographic grid */}
          <defs>
            <linearGradient id="boneRadiograph" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#9DB2D9" stopOpacity="0.48" />
              <stop offset="65%" stopColor="#CBD8EE" stopOpacity="0.72" />
              <stop offset="100%" stopColor="#E6EEF9" stopOpacity="0.88" />
            </linearGradient>
          </defs>

          {/* Maxillary sinus & palate silhouette */}
          <path
            d="M 110 92 Q 210 132 320 128 Q 430 132 530 92 Q 495 148 320 144 Q 145 148 110 92 Z"
            fill="#8DA2C8"
            fillOpacity="0.22"
            stroke="#8DA2C8"
            strokeOpacity="0.35"
            strokeWidth="1.5"
          />
          <text x="320" y="106" textAnchor="middle" fill="#9BB0D4" fontSize="11" opacity="0.8">
            Maxilla (Radiographic bone height unreliable — use morphology)
          </text>

          {/* Edentulous Mandible silhouette responding to least vertical height */}
          <path
            d={`M 75 72 L 118 76 L 138 195 Q 175 ${ridgeTopY} 245 ${ridgeTopY} Q 320 ${
              ridgeTopY - 10
            } 395 ${ridgeTopY} Q 465 ${ridgeTopY} 502 195 L 522 76 L 565 72 L 542 222 Q 520 278 440 282 Q 320 288 200 282 Q 120 278 98 222 Z`}
            fill="url(#boneRadiograph)"
            stroke="#DCE6F7"
            strokeWidth="1.5"
          />

          {/* Inferior alveolar canal / mental foramen hints */}
          <path
            d="M 128 210 Q 178 250 232 252"
            fill="none"
            stroke="#060E24"
            strokeWidth="3"
            strokeDasharray="4 4"
            opacity="0.55"
          />
          <path
            d="M 512 210 Q 462 250 408 252"
            fill="none"
            stroke="#060E24"
            strokeWidth="3"
            strokeDasharray="4 4"
            opacity="0.55"
          />

          {/* Active Caliper Overlay */}
          {zone === 'least-vertical' && (
            <g>
              <line x1="205" y1={ridgeTopY} x2="205" y2={ridgeBottomY} stroke="#E2BE68" strokeWidth="2.5" />
              <line x1="190" y1={ridgeTopY} x2="220" y2={ridgeTopY} stroke="#E2BE68" strokeWidth="2.5" />
              <line x1="190" y1={ridgeBottomY} x2="220" y2={ridgeBottomY} stroke="#E2BE68" strokeWidth="2.5" />
              <rect x="142" y={ridgeTopY - 26} width="126" height="20" rx="4" fill="#0B1F4D" stroke="#E2BE68" />
              <text x="205" y={ridgeTopY - 12} textAnchor="middle" fill="#FAF8F3" fontSize="11" fontWeight="600">
                Least Height: {boneHeight} mm
              </text>
            </g>
          )}

          {zone === 'symphysis' && (
            <g>
              <line x1="320" y1={ridgeTopY - 10} x2="320" y2="286" stroke="#60A5FA" strokeWidth="2.5" />
              <line x1="305" y1={ridgeTopY - 10} x2="335" y2={ridgeTopY - 10} stroke="#60A5FA" strokeWidth="2.5" />
              <line x1="305" y1="286" x2="335" y2="286" stroke="#60A5FA" strokeWidth="2.5" />
              <rect x="242" y={ridgeTopY - 36} width="156" height="20" rx="4" fill="#0B1F4D" stroke="#60A5FA" />
              <text x="320" y={ridgeTopY - 22} textAnchor="middle" fill="#FAF8F3" fontSize="11" fontWeight="600">
                Anterior (Often Overestimates)
              </text>
            </g>
          )}

          {zone === 'ramus-angle' && (
            <g>
              <line x1="510" y1="165" x2="510" y2="262" stroke="#F87171" strokeWidth="2.5" />
              <line x1="496" y1="165" x2="524" y2="165" stroke="#F87171" strokeWidth="2.5" />
              <line x1="496" y1="262" x2="524" y2="262" stroke="#F87171" strokeWidth="2.5" />
              <rect x="415" y="138" width="180" height="20" rx="4" fill="#0B1F4D" stroke="#F87171" />
              <text x="505" y="152" textAnchor="middle" fill="#FAF8F3" fontSize="11" fontWeight="600">
                Invalid Zone (Ramus/Angle)
              </text>
            </g>
          )}
        </svg>
      </div>

      {/* Right Control & Clinical Interpretation Deck */}
      <div className="lg:col-span-5 space-y-4">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-sm font-semibold">
            <label htmlFor="pano-height-slider">Mandibular Residual Bone Height</label>
            <span className="font-mono-num text-[#1B3A8C] dark:text-[#E2BE68]">
              {boneHeight} mm
            </span>
          </div>
          <input
            id="pano-height-slider"
            type="range"
            min={6}
            max={26}
            value={boneHeight}
            onChange={(e) => setBoneHeight(Number(e.target.value))}
            className="pd-slider w-full"
          />
          <p className="text-xs text-[#4A5A78] dark:text-[#B8C5E0]">
            Raw radiograph reading with {magnificationPct}% panoramic magnification:{' '}
            <span className="font-mono-num font-semibold">
              {(boneHeight * (1 + magnificationPct / 100)).toFixed(1)} mm
            </span>{' '}
            (corrected true height: <span className="font-mono-num font-semibold">{boneHeight} mm</span>).
          </p>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-semibold">
            <label htmlFor="pano-mag-slider">Panoramic Machine Magnification</label>
            <span className="font-mono-num text-[#1B3A8C] dark:text-[#E2BE68]">{magnificationPct}%</span>
          </div>
          <input
            id="pano-mag-slider"
            type="range"
            min={10}
            max={30}
            value={magnificationPct}
            onChange={(e) => setMagnificationPct(Number(e.target.value))}
            className="pd-slider w-full"
          />
        </div>

        <div className="space-y-2">
          <span className="block text-xs font-semibold">Caliper Placement Region</span>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {[
              { id: 'least-vertical' as const, label: 'Least Vertical Height' },
              { id: 'symphysis' as const, label: 'Anterior Symphysis' },
              { id: 'ramus-angle' as const, label: 'Posterior Ramus' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setZone(item.id)}
                className={`min-h-[40px] px-2.5 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                  zone === item.id
                    ? 'bg-[#1B3A8C] text-white border-[#1B3A8C] dark:bg-[#C9A24B] dark:text-[#0B1F4D] dark:border-[#C9A24B]'
                    : 'bg-[#FAF8F3] dark:bg-[#081533] border-[#D8DCE6] dark:border-[#243E7D]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-lg border border-[#D8DCE6] dark:border-[#1E356B] bg-[#FAF8F3] dark:bg-[#081533] p-4 space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#1B3A8C] dark:text-[#E2BE68]">
              {acpType.type}
            </span>
            <span className="text-xs font-mono-num font-bold">{acpType.cls}</span>
          </div>
          <p className="text-xs text-[#4A5A78] dark:text-[#B8C5E0] leading-relaxed">
            {acpType.note}
          </p>
          <p className="text-xs text-[#4A5A78] dark:text-[#B8C5E0] leading-relaxed">
            {zone === 'least-vertical'
              ? 'Correct protocol: measuring at the least vertical height minimizes variability across panoramic machines.'
              : 'Caution: measuring outside the least vertical height can under-classify mandibular bone debilitation.'}
          </p>
        </div>
      </div>
    </div>
  );
};
