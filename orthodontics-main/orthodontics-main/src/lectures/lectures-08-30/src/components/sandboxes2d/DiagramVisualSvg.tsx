import React from 'react';
import { Diagram2DConfig } from '../../types/lecture';

interface DiagramVisualSvgProps {
  diagramType: Diagram2DConfig['diagramType'];
  visualPreset: string;
}

export const DiagramVisualSvg: React.FC<DiagramVisualSvgProps> = ({
  diagramType,
  visualPreset,
}) => {
  // Crisp clinical vector schematics per orthodontic domain
  switch (diagramType) {
    case 'edge-centroid': {
      const isGood = visualPreset === 'corrected';
      const upperAngle = isGood ? 22 : -8; // retroclined vs corrected 135°
      return (
        <svg viewBox="0 0 400 240" className="w-full h-full">
          <rect x="0" y="0" width="400" height="240" fill="none" />
          {/* Palatal bone outline */}
          <path
            d="M120 20 L215 20 L215 110 C215 125 190 130 165 115 L120 85 Z"
            className="fill-[#C9A24B]/15 stroke-[#C9A24B]"
            strokeWidth="1.5"
          />
          {/* Centroid vertical reference line */}
          <line
            x1="205"
            y1="30"
            x2="205"
            y2="215"
            stroke="#C9A24B"
            strokeWidth="1.5"
            strokeDasharray="4 4"
          />
          {/* Upper central incisor rotating around crown/root */}
          <g transform={`translate(205, 95) rotate(${upperAngle})`}>
            <path
              d="M-12 -65 L0 -75 L12 -65 L14 20 C16 42 8 60 -2 62 C-10 60 -16 38 -12 20 Z"
              className="fill-[#FAF8F3] stroke-[#1B3A8C] dark:fill-[#E6E8EC] dark:stroke-[#C9A24B]"
              strokeWidth="2"
            />
            {/* Root centroid dot */}
            <circle cx="0" cy="-28" r="5" fill="#C9A24B" />
          </g>
          {/* Lower incisor */}
          <g transform={`translate(${isGood ? 192 : 184}, 168) rotate(${isGood ? -18 : -5})`}>
            <path
              d="M-10 55 L0 65 L10 55 L11 -18 C12 -36 4 -48 -2 -48 C-8 -48 -12 -32 -10 -18 Z"
              className="fill-[#FAF8F3] stroke-[#1B3A8C] dark:fill-[#E6E8EC] dark:stroke-[#C9A24B]"
              strokeWidth="2"
            />
          </g>
          <text x="220" y="46" className="fill-[#1B3A8C] dark:fill-[#FAF8F3] text-[11px] font-bold">
            {isGood ? 'Inter-incisal ~135° (Stable)' : 'High Inter-incisal Angle (Relapse Risk)'}
          </text>
          <text x="220" y="64" className="fill-[#C9A24B] text-[10px] font-semibold">
            {isGood ? 'Edge 0–2mm Ant. to Centroid' : 'No Occlusal Stop · Deep Bite'}
          </text>
        </svg>
      );
    }

    case 'parallax-slob': {
      const isPalatal = visualPreset !== 'buccal';
      const shiftRight = visualPreset === 'tube-right' || visualPreset === 'buccal';
      const canineX = isPalatal ? (shiftRight ? 235 : 165) : shiftRight ? 165 : 235;
      return (
        <svg viewBox="0 0 400 240" className="w-full h-full">
          {/* Sensor Film */}
          <rect
            x="70"
            y="165"
            width="260"
            height="50"
            rx="6"
            className="fill-[#0B1F4D]/10 stroke-[#1B3A8C] dark:fill-[#102863] dark:stroke-[#C9A24B]"
            strokeWidth="1.5"
          />
          {/* X-ray Tube Cone */}
          <g transform={`translate(${shiftRight ? 245 : 155}, 34)`}>
            <polygon
              points="-24,-18 24,-18 14,18 -14,18"
              className="fill-[#1B3A8C] dark:fill-[#C9A24B]"
            />
            <line
              x1="0"
              y1="18"
              x2={shiftRight ? -45 : 45}
              y2="132"
              stroke="#C9A24B"
              strokeWidth="1.5"
              strokeDasharray="4 3"
            />
          </g>
          {/* Lateral Incisor Reference (Stationary in center) */}
          <rect
            x="192"
            y="95"
            width="16"
            height="48"
            rx="6"
            className="fill-[#FAF8F3] stroke-[#1B3A8C] dark:fill-[#E6E8EC]"
            strokeWidth="2"
          />
          {/* Impacted Canine */}
          <circle
            cx="200"
            cy={isPalatal ? 124 : 84}
            r="10"
            className="fill-[#C9A24B]"
          />
          {/* Projected on sensor */}
          <rect x="194" y="176" width="12" height="28" rx="3" className="fill-[#1B3A8C]/60" />
          <circle cx={canineX} cy="190" r="8" className="fill-[#C9A24B]" />
          <text x="85" y="185" className="fill-[#0B1F4D] dark:fill-[#FAF8F3] text-[10px] font-bold">
            FILM VIEW: {isPalatal ? 'Canine moves SAME way (Palatal)' : 'Canine moves OPPOSITE (Buccal)'}
          </text>
        </svg>
      );
    }

    case 'facial-thirds': {
      const isDeep = visualPreset === 'deep';
      const isOpen = visualPreset === 'open';
      const lowerH = isDeep ? 46 : isOpen ? 82 : 62;
      return (
        <svg viewBox="0 0 400 240" className="w-full h-full">
          {/* Facial Third Bands */}
          <rect x="75" y="25" width="250" height="62" className="fill-[#1B3A8C]/8 stroke-[#1B3A8C]/30" />
          <rect x="75" y="87" width="250" height="62" className="fill-[#C9A24B]/10 stroke-[#C9A24B]/40" />
          <rect x="75" y="149" width="250" height={lowerH} className="fill-[#1B3A8C]/15 stroke-[#1B3A8C]/50" />
          {/* Profile Silhouette */}
          <path
            d={`M185 28 C215 28 228 52 225 87 L242 122 L225 135 L230 155 L226 172 L232 ${149 + lowerH - 12} C225 ${149 + lowerH} 195 ${149 + lowerH} 175 ${149 + lowerH - 12}`}
            fill="none"
            className="stroke-[#0B1F4D] dark:stroke-[#FAF8F3]"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <text x="84" y="58" className="fill-[#0B1F4D] dark:fill-[#FAF8F3] text-[10px] font-semibold">
            Upper 1/3 (Trichion–Glabella)
          </text>
          <text x="84" y="120" className="fill-[#0B1F4D] dark:fill-[#FAF8F3] text-[10px] font-semibold">
            Middle 1/3 (Glabella–Subnasale)
          </text>
          <text x="84" y="176" className="fill-[#1B3A8C] dark:fill-[#D9B764] text-[10px] font-bold">
            Lower 1/3: {isDeep ? 'Reduced LAFH (Deep Bite)' : isOpen ? 'Increased ALFH (Open Bite)' : 'Balanced (1/3 Upper · 2/3 Lower Lip)'}
          </text>
        </svg>
      );
    }

    case 'cleft-classification': {
      const isBilateral = visualPreset === 'bilateral';
      const isIsolatedCP = visualPreset === 'cp-only';
      return (
        <svg viewBox="0 0 400 240" className="w-full h-full">
          {/* Palate Horse-Shoe */}
          <path
            d="M115 190 C105 95 140 38 200 38 C260 38 295 95 285 190 Z"
            className="fill-[#D47B86]/25 stroke-[#1B3A8C] dark:stroke-[#C9A24B]"
            strokeWidth="2"
          />
          {!isIsolatedCP && (
            <path
              d={
                isBilateral
                  ? 'M175 40 L185 95 L188 190 L212 190 L215 95 L225 40 L200 72 Z'
                  : 'M218 42 L202 100 L195 190 L215 190 L232 95 Z'
              }
              className="fill-[#0B1F4D]/75 dark:fill-[#071330]"
            />
          )}
          {isIsolatedCP && (
            <path
              d="M186 100 C192 85 208 85 214 100 L220 190 L180 190 Z"
              className="fill-[#0B1F4D]/75 dark:fill-[#071330]"
            />
          )}
          {/* Incisive Foramen Marker */}
          <circle cx="200" cy="88" r="5" fill="#C9A24B" />
          <text x="200" y="218" textAnchor="middle" className="fill-[#0B1F4D] dark:fill-[#FAF8F3] text-[11px] font-bold">
            {isBilateral
              ? 'Bilateral Complete CLP (Protruded Premaxilla)'
              : isIsolatedCP
                ? 'Isolated Secondary Palate Cleft (Post. to Incisive Foramen)'
                : 'Unilateral Complete CLP (Collapsed Lesser Segment)'}
          </text>
        </svg>
      );
    }

    case 'osteotomy-cuts': {
      const cutType = visualPreset; // 'lefort1' | 'bsso' | 'genioplasty'
      return (
        <svg viewBox="0 0 400 240" className="w-full h-full">
          {/* Simplified Lateral Jaw Outline */}
          <path
            d="M120 45 L255 45 L265 110 L175 110 L150 95 L120 95 Z"
            className="fill-[#FAF8F3] stroke-[#1B3A8C] dark:fill-[#102863] dark:stroke-[#E6E8EC]"
            strokeWidth="2"
          />
          <path
            d="M115 95 L155 95 L175 140 L275 140 L265 192 L140 192 L110 150 Z"
            className="fill-[#FAF8F3] stroke-[#1B3A8C] dark:fill-[#102863] dark:stroke-[#E6E8EC]"
            strokeWidth="2"
          />
          {/* Osteotomy Red/Gold Cut Lines */}
          {cutType === 'lefort1' && (
            <line x1="125" y1="78" x2="262" y2="82" stroke="#C9A24B" strokeWidth="3.5" strokeDasharray="6 3" />
          )}
          {cutType === 'bsso' && (
            <path d="M125 115 L158 145 L155 190" fill="none" stroke="#C9A24B" strokeWidth="3.5" strokeDasharray="6 3" />
          )}
          {cutType === 'genioplasty' && (
            <line x1="225" y1="165" x2="275" y2="178" stroke="#C9A24B" strokeWidth="3.5" strokeDasharray="6 3" />
          )}
          <text x="200" y="220" textAnchor="middle" className="fill-[#1B3A8C] dark:fill-[#C9A24B] text-[11px] font-bold">
            {cutType === 'lefort1'
              ? 'LeFort I Downfracture (Advancement / Impaction)'
              : cutType === 'bsso'
                ? 'BSSO Intraoral Split (Mandibular Advance / Setback)'
                : 'Sliding Genioplasty (3D Chin Positioning)'}
          </text>
        </svg>
      );
    }

    default: {
      // Rich Precision Dental interactive arch & biomechanical vector schematic
      const isWarn = visualPreset.includes('risk') || visualPreset.includes('collapse') || visualPreset.includes('severe');
      const isAlt = visualPreset.includes('alt') || visualPreset.includes('active');
      return (
        <svg viewBox="0 0 400 240" className="w-full h-full">
          {/* Elliptical Dental Arch / Cranial Grid */}
          <ellipse
            cx="200"
            cy="125"
            rx={isAlt ? 112 : 96}
            ry="76"
            className="fill-[#1B3A8C]/8 stroke-[#1B3A8C]/35 dark:fill-[#102863]/60 dark:stroke-[#C9A24B]/45"
            strokeWidth="2"
          />
          {/* 12 Schematic Tooth Nodes around the curve */}
          {Array.from({ length: 12 }).map((_, idx) => {
            const angle = ((idx - 5.5) / 5.5) * 1.25 - Math.PI / 2;
            const rx = isAlt ? 105 : 88;
            const ry = 68;
            const cx = 200 + Math.cos(angle) * rx;
            const cy = 128 + Math.sin(angle) * ry;
            const highlighted = isWarn && (idx === 4 || idx === 7);
            return (
              <g key={idx} transform={`translate(${cx}, ${cy})`}>
                <rect
                  x="-9"
                  y="-9"
                  width="18"
                  height="18"
                  rx="4"
                  className={
                    highlighted
                      ? 'fill-red-500/80 stroke-red-700'
                      : 'fill-[#FAF8F3] stroke-[#1B3A8C] dark:fill-[#E6E8EC] dark:stroke-[#C9A24B]'
                  }
                  strokeWidth="1.6"
                />
              </g>
            );
          })}
          {/* Biomechanical Force Vectors */}
          <path
            d="M145 128 L255 128"
            stroke="#C9A24B"
            strokeWidth="2"
            strokeDasharray="4 4"
          />
          <circle cx="200" cy="128" r="6" className="fill-[#C9A24B]" />
          <text x="200" y="222" textAnchor="middle" className="fill-[#0B1F4D] dark:fill-[#FAF8F3] text-[11px] font-bold">
            Interactive Clinical Schematic · Select Mode & Pins
          </text>
        </svg>
      );
    }
  }
};
