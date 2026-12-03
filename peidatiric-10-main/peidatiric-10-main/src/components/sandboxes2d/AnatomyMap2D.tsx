import React, { useEffect, useState } from 'react';
import { RotateCcw, Crosshair } from 'lucide-react';
import type { Sandbox2DAnatomyMap } from '../../types/lecture';

interface AnatomyMap2DProps {
  config: Sandbox2DAnatomyMap;
}

export const AnatomyMap2D: React.FC<AnatomyMap2DProps> = ({ config }) => {
  const [activeStateId, setActiveStateId] = useState<string>(config.states[0]?.id ?? '');
  const [sliderVal, setSliderVal] = useState<number>(config.sliderDefault);
  const [selectedHotspotId, setSelectedHotspotId] = useState<string>(
    config.hotspots[0]?.id ?? '',
  );

  useEffect(() => {
    setActiveStateId(config.states[0]?.id ?? '');
    setSliderVal(config.sliderDefault);
    setSelectedHotspotId(config.hotspots[0]?.id ?? '');
  }, [config]);

  const activeState = config.states.find((s) => s.id === activeStateId) ?? config.states[0];
  const selectedHotspot =
    config.hotspots.find((h) => h.id === selectedHotspotId) ?? config.hotspots[0];

  const handleReset = () => {
    setActiveStateId(config.states[0]?.id ?? '');
    setSliderVal(config.sliderDefault);
    setSelectedHotspotId(config.hotspots[0]?.id ?? '');
  };

  const ratio =
    (sliderVal - config.sliderMin) / Math.max(1, config.sliderMax - config.sliderMin);

  const renderDiagramSvg = () => {
    switch (config.diagramKind) {
      case 'fascial-abscess': {
        const isLudwig = activeState?.id === 'ludwig';
        const isChronic = activeState?.id === 'chronic';
        return (
          <g>
            {/* Mandibular Bone Cross Section */}
            <path
              d="M15 20 H85 V72 C85 84 15 84 15 72 Z"
              className="fill-[#EDE5D0] stroke-[#1B3A8C] dark:fill-[#162C5E] dark:stroke-[#C9A24B]"
              strokeWidth="1.2"
            />
            {/* Tooth Cross section */}
            <path
              d="M42 10 C42 6 58 6 58 10 L57 38 L53 60 L49 42 L45 60 L43 38 Z"
              className="fill-[#FAF8F3] stroke-[#0B1F4D] dark:fill-[#D9E2F3] dark:stroke-[#C9A24B]"
              strokeWidth="1.2"
            />
            {/* Abscess Sac */}
            <circle
              cx="50"
              cy="64"
              r={5 + ratio * (isLudwig ? 11 : 6)}
              fill={isLudwig ? '#DC2626' : isChronic ? '#D97706' : '#EA580C'}
              fillOpacity={0.78}
              stroke="#7F1D1D"
              strokeWidth="1"
            />
            {/* Chronic Fistula */}
            {isChronic && (
              <path
                d="M52 63 Q64 56 76 48"
                fill="none"
                stroke="#F59E0B"
                strokeWidth="2.4"
                strokeDasharray="2 1"
              />
            )}
            {/* Ludwig's Angina 3-Space Spread */}
            {isLudwig && (
              <g>
                <ellipse cx="50" cy="79" rx={18 + ratio * 15} ry="7" fill="#B91C1C" fillOpacity="0.6" />
                <path
                  d={`M34 ${76 - ratio * 10} Q50 ${66 - ratio * 16} 66 ${76 - ratio * 10}`}
                  fill="#F43F5E"
                  fillOpacity="0.55"
                />
                <text x="50" y="92" textAnchor="middle" className="fill-[#B91C1C] text-[4.5px] font-bold dark:fill-[#FCA5A5]">
                  Submandibular · Sublingual · Submental Elevation
                </text>
              </g>
            )}
          </g>
        );
      }

      case 'tooth-defect-layers': {
        const isDI = activeState?.id === 'di';
        const isAI = activeState?.id === 'ai';
        const enamelThickness = isAI ? Math.max(1.5, 6 - ratio * 4.2) : 5.5;
        return (
          <g>
            {/* Outer Enamel */}
            <path
              d="M28 24 C28 10 72 10 72 24 L68 58 L32 58 Z"
              fill={isDI ? '#8EA3B8' : isAI ? '#E9C46A' : '#FAF8F3'}
              stroke="#1B3A8C"
              strokeWidth={enamelThickness * 0.45}
            />
            {/* Dentin Core */}
            <path
              d="M34 26 C34 17 66 17 66 26 L62 60 L57 84 L51 64 L45 84 L38 60 Z"
              fill={isDI ? '#9C6644' : '#EAD29B'}
              stroke="#C9A24B"
              strokeWidth="1"
            />
            {/* Pulp Chamber (obliterates in DI with age/slider) */}
            <path
              d={`M${46 + (isDI ? ratio * 3 : 0)} 36 C46 30 54 30 ${54 - (isDI ? ratio * 3 : 0)} 36 L52 68 L48 68 Z`}
              fill="#D64550"
              fillOpacity={isDI ? Math.max(0.15, 1 - ratio * 0.85) : 0.9}
            />
            {/* Enamel Attrition / Fracture plane */}
            <line
              x1="28"
              y1={18 + ratio * 16}
              x2="72"
              y2={18 + ratio * 16}
              stroke="#DC2626"
              strokeWidth="1"
              strokeDasharray="2 2"
            />
            <text x="50" y="92" textAnchor="middle" className="fill-[#0B1F4D] text-[4.5px] font-bold dark:fill-[#FAF8F3]">
              {isDI
                ? `DI: Opalescent Dentin & Pulp Obliteration (${Math.round(ratio * 100)}%)`
                : isAI
                  ? `AI: Normal Pulp · Enamel Hypoplasia/Calcification Defect`
                  : `Dentin Dysplasia: Root / Coronal Involvement`}
            </text>
          </g>
        );
      }

      case 'airway-comparison': {
        const isPediatric = activeState?.id !== 'adult';
        const cricoidWidth = isPediatric ? 14 - ratio * 5 : 22;
        return (
          <g>
            {/* Sagittal Pharynx-Trachea Tube */}
            <path
              d={`M${50 - 16} 14 L${50 - cricoidWidth * 0.5} 58 L${50 - (isPediatric ? 13 : 22) * 0.5} 86 M${50 + 16} 14 L${50 + cricoidWidth * 0.5} 58 L${50 + (isPediatric ? 13 : 22) * 0.5} 86`}
              fill="none"
              stroke="#1B3A8C"
              strokeWidth="2.5"
            />
            {/* Large Tongue / Epiglottis */}
            <ellipse
              cx="38"
              cy="28"
              rx={isPediatric ? 14 : 9}
              ry={isPediatric ? 9 : 6}
              fill="#E47A8B"
              fillOpacity="0.85"
            />
            {/* Tonsillar Mass */}
            <circle cx="62" cy="30" r={3 + ratio * (isPediatric ? 6.5 : 3)} fill="#BE185D" fillOpacity="0.7" />
            {/* Narrowest Cricoid Ring Highlight */}
            <rect
              x={50 - cricoidWidth * 0.55}
              y="55"
              width={cricoidWidth * 1.1}
              height="6"
              rx="2"
              fill="#C9A24B"
            />
            <text x="50" y="94" textAnchor="middle" className="fill-[#0B1F4D] text-[4.5px] font-bold dark:fill-[#FAF8F3]">
              {isPediatric
                ? 'Pediatric: Funnel Shape · Narrowest at Subglottic Cricoid · Rapid Desaturation'
                : 'Adult: Cylindrical Shape · Narrowest at Vocal Cords · Higher O2 Reserve'}
            </text>
          </g>
        );
      }

      case 'n2o-machine-flow': {
        const n2oPct = sliderVal;
        const o2Pct = 100 - n2oPct;
        const unsafe = n2oPct > 50;
        return (
          <g>
            {/* O2 Tank + Flowmeter */}
            <rect x="14" y="20" width="14" height="50" rx="4" fill="#15803D" />
            <text x="21" y="45" textAnchor="middle" className="fill-white text-[5px] font-bold">
              O₂ {o2Pct}%
            </text>
            {/* N2O Tank + Flowmeter */}
            <rect x="34" y="20" width="14" height="50" rx="4" fill="#1D4ED8" />
            <text x="41" y="45" textAnchor="middle" className="fill-white text-[5px] font-bold">
              N₂O {n2oPct}%
            </text>
            {/* Mixing Manifold & Bag */}
            <path d="M21 20 V12 H66 V32" fill="none" stroke="#C9A24B" strokeWidth="2" />
            <path d="M41 20 V12" fill="none" stroke="#C9A24B" strokeWidth="2" />
            <ellipse
              cx="66"
              cy="48"
              rx={8 + ratio * 7}
              ry={12 + ratio * 8}
              fill={unsafe ? '#DC2626' : '#334155'}
              stroke="#C9A24B"
              strokeWidth="1.5"
            />
            {/* Nasal Hood */}
            <path d="M74 28 L88 38 L82 52 Z" fill="#0EA5E9" fillOpacity="0.85" />
            <text x="50" y="92" textAnchor="middle" className={`text-[4.5px] font-bold ${unsafe ? 'fill-[#DC2626]' : 'fill-[#0B1F4D] dark:fill-[#FAF8F3]'}`}>
              {unsafe
                ? 'WARNING: >50% N2O Contraindicated in Dental Sedation (>60% Hallucinations)'
                : `Continuous Flow Analgesia · Ideal Excursion 1/4–1/2 Reservoir Bag`}
            </text>
          </g>
        );
      }

      case 'optical-wavelength-penetration': {
        const wl = sliderVal;
        const beamColor = wl <= 420 ? '#8B5CF6' : wl <= 680 ? '#EF4444' : '#06B6D4';
        return (
          <g>
            {/* Enamel & Dentin Block */}
            <rect x="18" y="40" width="64" height="16" rx="2" className="fill-[#FAF8F3] stroke-[#1B3A8C] dark:fill-[#E6E8EC]" />
            <rect x="18" y="56" width="64" height="24" rx="2" fill="#EAD29B" stroke="#C9A24B" />
            {/* Carious Porphyrin / Demineralization Pocket */}
            <path d="M42 40 Q50 64 58 40 Z" fill="#7C2D12" fillOpacity="0.85" />
            {/* Optical Probe & Beam */}
            <rect x="45" y="10" width="10" height="16" rx="2" fill="#1B3A8C" />
            <polygon points="46,26 54,26 60,55 40,55" fill={beamColor} fillOpacity="0.45" />
            <text x="50" y="92" textAnchor="middle" className="fill-[#0B1F4D] text-[4.5px] font-bold dark:fill-[#FAF8F3]">
              Probe Signal Wavelength / Mode: {wl} nm · Enamel & Subsurface Response
            </text>
          </g>
        );
      }

      default: {
        // Unified Clean Clinical Anatomical Cross-Section SVG responsive to state + slider
        return (
          <g>
            {/* Soft Tissue / Gingiva / Arch Frame */}
            <rect
              x="12"
              y="52"
              width="76"
              height="26"
              rx="6"
              fill="#E8919E"
              fillOpacity="0.82"
              stroke="#1B3A8C"
              strokeWidth="1"
            />
            {/* Trabecular Bone */}
            <rect
              x="16"
              y={58 + ratio * 10}
              width="68"
              height="18"
              rx="3"
              className="fill-[#E5DCC5] dark:fill-[#273E73]"
            />
            {/* Three Pediatric Teeth in Arch */}
            {[28, 50, 72].map((cx, i) => (
              <g key={cx}>
                <rect
                  x={cx - 7}
                  y={22 + (i === 1 ? ratio * 5 : 0)}
                  width="14"
                  height="32"
                  rx="4"
                  className="fill-[#FAF8F3] stroke-[#1B3A8C] dark:fill-[#E6E8EC]"
                  strokeWidth="1.2"
                />
                <circle
                  cx={cx}
                  cy="38"
                  r={2.5 + ratio * 2}
                  fill="#C9A24B"
                  fillOpacity="0.7"
                />
              </g>
            ))}
            <text x="50" y="92" textAnchor="middle" className="fill-[#0B1F4D] text-[4.5px] font-bold dark:fill-[#FAF8F3]">
              {activeState?.metricLabel}: {activeState?.metricValue} · Modulator {sliderVal} {config.sliderUnit}
            </text>
          </g>
        );
      }
    }
  };

  return (
    <div className="rounded-xl border border-[#1B3A8C]/15 bg-white shadow-sm dark:border-[#C9A24B]/25 dark:bg-[#0B1F4D]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6E8EC] px-4 py-3 dark:border-[#1B3A8C]/40">
        <div>
          <span className="text-[11px] font-bold tracking-widest text-[#1B3A8C] uppercase dark:text-[#D8B45A]">
            2D Interactive Clinical Diagram
          </span>
          <h4 className="text-sm font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
            {config.title}
          </h4>
          <p className="text-xs text-[#0B1F4D]/70 dark:text-[#E6E8EC]/70">
            {config.subtitle}
          </p>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1 rounded-lg border border-[#1B3A8C]/20 px-2.5 py-1 text-xs font-semibold text-[#1B3A8C] hover:border-[#C9A24B] dark:border-[#C9A24B]/30 dark:text-[#FAF8F3]"
        >
          <RotateCcw className="h-3 w-3" />
          Reset
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 p-4 lg:grid-cols-12">
        {/* Interactive SVG Canvas */}
        <div className="lg:col-span-7">
          <div className="relative overflow-hidden rounded-lg border border-[#E6E8EC] bg-[#FAF8F3] p-2 dark:border-[#1B3A8C]/40 dark:bg-[#07122B]">
            <svg
              viewBox="0 0 100 100"
              className="h-64 w-full select-none"
              role="img"
              aria-label={config.title}
            >
              {renderDiagramSvg()}
              {/* Interactive Hotspot Pins */}
              {config.hotspots.map((hs, idx) => {
                const isSelected = hs.id === selectedHotspotId;
                const isHighlighted = activeState?.highlightIds.includes(hs.id);
                return (
                  <g
                    key={hs.id}
                    className="cursor-pointer"
                    onClick={() => setSelectedHotspotId(hs.id)}
                  >
                    <circle
                      cx={hs.x}
                      cy={hs.y}
                      r={isSelected ? 4.4 : 3.4}
                      fill={isSelected ? '#C9A24B' : isHighlighted ? '#1B3A8C' : '#475569'}
                      stroke="#FAF8F3"
                      strokeWidth="0.9"
                    />
                    <text
                      x={hs.x}
                      y={hs.y + 1.4}
                      textAnchor="middle"
                      className="fill-white text-[3.3px] font-bold pointer-events-none"
                    >
                      {idx + 1}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Slider underneath SVG */}
          <div className="mt-3 rounded-lg bg-[#FAF8F3] px-3 py-2.5 dark:bg-[#07122B]">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor={`2d-slider-${config.id}`} className="font-bold">
                {config.sliderLabel}
              </label>
              <span className="font-mono-num font-semibold text-[#1B3A8C] dark:text-[#D8B45A]">
                {sliderVal} {config.sliderUnit}
              </span>
            </div>
            <input
              id={`2d-slider-${config.id}`}
              type="range"
              min={config.sliderMin}
              max={config.sliderMax}
              step={config.sliderStep}
              value={sliderVal}
              onChange={(e) => setSliderVal(Number(e.target.value))}
              className="pd-slider mt-1.5 w-full"
            />
          </div>
        </div>

        {/* Interactive State Selector & Hotspot Detail Card */}
        <div className="flex flex-col justify-between gap-3 lg:col-span-5">
          <div>
            <span className="block text-[11px] font-bold tracking-wider text-[#1B3A8C] uppercase dark:text-[#D8B45A]">
              Condition / Mechanism Preset
            </span>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {config.states.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setActiveStateId(st.id)}
                  className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                    st.id === activeStateId
                      ? 'border-[#C9A24B] bg-[#1B3A8C] text-white'
                      : 'border-[#E6E8EC] bg-[#FAF8F3] text-[#0B1F4D] hover:border-[#1B3A8C]/40 dark:border-[#1B3A8C]/40 dark:bg-[#07122B] dark:text-[#E6E8EC]'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>
            {activeState && (
              <p className="mt-2 text-xs leading-relaxed text-[#0B1F4D]/80 dark:text-[#E6E8EC]/80">
                {activeState.description}
              </p>
            )}
          </div>

          {/* Hotspot Buttons + Active Hotspot Inspector */}
          <div className="rounded-lg border border-[#C9A24B]/35 bg-[#FAF8F3] p-3 dark:bg-[#07122B]">
            <div className="flex flex-wrap gap-1">
              {config.hotspots.map((hs, idx) => (
                <button
                  key={hs.id}
                  type="button"
                  onClick={() => setSelectedHotspotId(hs.id)}
                  className={`inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-semibold transition ${
                    hs.id === selectedHotspotId
                      ? 'bg-[#C9A24B] text-[#0B1F4D]'
                      : 'bg-white text-[#1B3A8C] hover:bg-[#1B3A8C]/10 dark:bg-[#0B1F4D] dark:text-[#E6E8EC]'
                  }`}
                >
                  <Crosshair className="h-3 w-3" />
                  {idx + 1}. {hs.label}
                </button>
              ))}
            </div>
            {selectedHotspot && (
              <div className="mt-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#1B3A8C] dark:text-[#D8B45A]">
                    {selectedHotspot.label}
                  </span>
                  <span className="font-mono-num text-[11px] font-semibold text-[#C9A24B]">
                    {selectedHotspot.badge}
                  </span>
                </div>
                <p className="mt-1 leading-relaxed text-[#0B1F4D]/85 dark:text-[#E6E8EC]/85">
                  {selectedHotspot.detail}
                </p>
                <p className="mt-1.5 text-[11px] font-medium text-[#1B3A8C] dark:text-[#D8B45A]">
                  Clinical Pearl: {selectedHotspot.clinicalTip}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
