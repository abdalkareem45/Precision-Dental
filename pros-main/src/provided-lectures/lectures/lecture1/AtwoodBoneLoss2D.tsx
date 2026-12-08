import React, { useState } from 'react';

export const AtwoodBoneLoss2D: React.FC = () => {
  const [resorptionPct, setResorptionPct] = useState<number>(25);

  const stage =
    resorptionPct < 25
      ? { name: 'Early Edentulous (Well-Rounded Ridge)', heightEst: '22–25 mm' }
      : resorptionPct < 55
      ? { name: 'Progressive Resorption (Narrow / Knife-Edge)', heightEst: '14–19 mm' }
      : resorptionPct < 80
      ? { name: 'Advanced Resorption (Low Flattened Ridge)', heightEst: '10–13 mm' }
      : { name: 'Severe Atrophy (Depressed Basal Bone)', heightEst: '≤ 9 mm' };

  const bearingAreaPct = Math.round(100 - resorptionPct * 0.62);
  const facialHeightDropMm = (resorptionPct * 0.14).toFixed(1);
  const ridgeDropPx = resorptionPct * 0.72;
  const lipInwardPx = resorptionPct * 0.24;

  const consequences = [
    {
      title: '1. Denture-Bearing Area',
      metric: `${bearingAreaPct}% remaining`,
      desc: 'Decreasing bone volume shrinks the mucosal support surface available to distribute occlusal loads.',
    },
    {
      title: '2. Tissues Remaining for Reconstruction',
      metric: resorptionPct > 60 ? 'Severely diminished' : 'Moderate to adequate',
      desc: 'Less basal and alveolar tissue remains to anchor conventional or implant-retained prostheses.',
    },
    {
      title: '3. Facial Muscle Support / Attachment',
      metric: resorptionPct > 50 ? 'Crestal encroachment' : 'Sub-crestal attachment',
      desc: 'Mentalis, buccinator, and orbicularis oris lose osseous scaffolding and approach the ridge crest.',
    },
    {
      title: '4. Total Facial Height',
      metric: `−${facialHeightDropMm} mm vertical loss`,
      desc: 'Vertical bone loss collapses lower facial height if not restored in the prosthesis.',
    },
    {
      title: '5. Ridge Morphology',
      metric: stage.name.split('(')[1]?.replace(')', '') ?? 'Changing',
      desc: 'Alveolar crest transitions from broad/rounded to narrow/flat or depressed.',
    },
  ];

  return (
    <div className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-6 space-y-4">
        <div className="rounded-xl border border-[#D8DCE6] dark:border-[#1E356B] bg-[#FAF8F3] dark:bg-[#081533] p-4">
          <div className="flex items-center justify-between text-xs font-semibold mb-2">
            <span>Sagittal Bone & Facial Support Profile</span>
            <span className="font-mono-num text-[#1B3A8C] dark:text-[#E2BE68]">
              {stage.heightEst}
            </span>
          </div>

          <svg
            viewBox="0 0 420 260"
            className="w-full h-auto"
            role="img"
            aria-label="Sagittal cross-section illustrating Atwood alveolar bone resorption and facial muscle support loss"
          >
            {/* Reference baseline dashed line (original facial height) */}
            <line x1="40" y1="48" x2="380" y2="48" stroke="#94A3B8" strokeDasharray="4 4" strokeWidth="1.2" />
            <text x="48" y="42" fill="#64748B" fontSize="10">
              Original Alveolar Crest Level
            </text>

            {/* Facial soft tissue / lower lip profile (collapses inward & upward as bone resorbs) */}
            <path
              d={`M ${260 - lipInwardPx} 38 Q ${295 - lipInwardPx * 1.1} 105 ${
                275 - lipInwardPx * 0.7
              } 165 Q ${282 - lipInwardPx * 0.4} 212 248 238 L 40 238 L 40 205 L 155 190 Z`}
              fill="#E5989B"
              fillOpacity="0.32"
              stroke="#C96472"
              strokeWidth="2"
            />

            {/* Basal mandibular bone (constant lower border) */}
            <path
              d="M 110 185 L 220 185 Q 245 205 225 225 L 110 225 Z"
              fill="#E6DEC8"
              stroke="#9D8D6C"
              strokeWidth="1.5"
            />

            {/* Resorbing alveolar bone */}
            <path
              d={`M 132 185 L 132 ${76 + ridgeDropPx} Q 165 ${58 + ridgeDropPx} 195 ${
                76 + ridgeDropPx
              } L 208 185 Z`}
              fill="#F3ECD8"
              stroke="#C9A24B"
              strokeWidth="2"
            />

            {/* Mentalis muscle attachment rising toward crest */}
            <path
              d={`M 212 ${178 - ridgeDropPx * 0.35} Q 245 ${168 - ridgeDropPx * 0.35} 264 155`}
              fill="none"
              className="stroke-[#B91C1C] dark:stroke-rose-400"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <text x="270" y="158" className="fill-[#B91C1C] dark:fill-rose-400" fontSize="10" fontWeight="600">
              Muscle Attachment
            </text>

            {/* Dimension arrow for vertical height loss */}
            <line
              x1="92"
              y1="58"
              x2="92"
              y2={68 + ridgeDropPx}
              className="stroke-[#1B3A8C] dark:stroke-[#E2BE68]"
              strokeWidth="2"
            />
            <text x="98" y={64 + ridgeDropPx * 0.5} className="fill-[#1B3A8C] dark:fill-[#E2BE68]" fontSize="10" fontWeight="600">
              -{facialHeightDropMm} mm
            </text>
          </svg>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-semibold">
            <label htmlFor="atwood-slider">Chronic Bone Resorption Progression (Atwood, 1971)</label>
            <span className="font-mono-num text-[#1B3A8C] dark:text-[#E2BE68]">
              {resorptionPct}%
            </span>
          </div>
          <input
            id="atwood-slider"
            type="range"
            min={0}
            max={100}
            value={resorptionPct}
            onChange={(e) => setResorptionPct(Number(e.target.value))}
            className="pd-slider w-full"
          />
          <p className="text-xs text-[#4A5A78] dark:text-[#B8C5E0]">
            Atwood (1971): &ldquo;Chronic progressive, irreversible and disabling process probably of multifactorial origin.&rdquo;
          </p>
        </div>
      </div>

      {/* 5 Clinical Consequences Live Cards */}
      <div className="lg:col-span-6 space-y-2.5">
        <p className="text-xs font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
          Five Structures & Functions Affected by Continued Bone Volume Decrease
        </p>
        {consequences.map((c) => (
          <div
            key={c.title}
            className="rounded-lg border border-[#E6E8EC] dark:border-[#1E356B] bg-[#FAF8F3]/70 dark:bg-[#081533]/70 px-3.5 py-2.5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">{c.title}</span>
              <span className="text-[11px] font-mono-num font-semibold text-[#1B3A8C] dark:text-[#E2BE68]">
                {c.metric}
              </span>
            </div>
            <p className="mt-0.5 text-[11px] text-[#4A5A78] dark:text-[#B8C5E0] leading-snug">
              {c.desc}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};
