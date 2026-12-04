import React, { useState } from 'react';
import { SandboxFrame } from '../../../components/shared/SandboxFrame';

export const PalatogingivalGroove2DSandbox: React.FC = () => {
  const [grooveExtensionPct, setGrooveExtensionPct] = useState<number>(45);
  const [plaqueBreach, setPlaqueBreach] = useState<boolean>(true);

  const reachesApex = grooveExtensionPct >= 90;
  const crossesEpithelialAttachment = grooveExtensionPct >= 30 && plaqueBreach;

  const grooveEndY = 72 + (grooveExtensionPct / 100) * 168;

  return (
    <SandboxFrame
      indexLabel="Sandbox 11.3"
      title="Palatogingival Groove Developmental Anomaly Explorer"
      subtitle="Explore how palatogingival grooves on maxillary lateral incisors (1.9%–8.5% incidence; 0.5% reaching the apex) bridge plaque from the cingulum to the pulp."
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-5 flex justify-center bg-[#06112A] rounded-xl p-4 border border-[#1E3A7A]">
          <svg
            viewBox="0 0 280 265"
            className="w-full max-w-[260px] h-auto"
            role="img"
            aria-label="Maxillary lateral incisor palatal aspect showing palatogingival groove"
          >
            {/* Gingival sulcus line */}
            <path d="M 35 112 Q 140 96 245 112 L 245 248 L 35 248 Z" fill="#11285C" />
            <path d="M 35 108 Q 140 92 245 108" fill="none" stroke="#D97583" strokeWidth="5" />
            <text x="42" y="102" fill="#FDA4AF" fontSize="10" fontWeight="600">Epithelial Attachment</text>

            {/* Maxillary Lateral Incisor Palatal Silhouette */}
            <path
              d="M 102 36 Q 140 28 178 36 L 172 108 L 154 240 Q 140 248 126 240 L 108 108 Z"
              fill="#EFE6D0"
              stroke="#C9A24B"
              strokeWidth="2"
            />
            {/* Central Fossa & Cingulum */}
            <ellipse cx="140" cy="64" rx="22" ry="16" fill="#DFD1B0" />
            <path d="M 116 86 Q 140 100 164 86" fill="none" stroke="#B79E68" strokeWidth="2.5" />
            <text x="184" y="64" fill="#FAF8F3" fontSize="10">Central Fossa</text>
            <text x="184" y="88" fill="#FAF8F3" fontSize="10">Cingulum</text>

            {/* Palatogingival Groove Line */}
            <path
              d={`M 140 68 Q 134 95, 138 ${grooveEndY}`}
              fill="none"
              stroke={crossesEpithelialAttachment ? '#EF4444' : '#1B3A8C'}
              strokeWidth="4"
              strokeLinecap="round"
            />

            {/* Apical endo lesion if groove reaches apex */}
            {reachesApex && plaqueBreach && (
              <circle cx="140" cy="242" r="18" fill="#EF4444" fillOpacity="0.55" />
            )}
          </svg>
        </div>

        <div className="lg:col-span-7 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="p-3.5 rounded-lg border border-[#E6E8EC] dark:border-[#162D66] bg-[#FAF8F3] dark:bg-[#08173A]">
              <div className="text-[#475569] dark:text-[#CBD5E1]">General Incidence (Maxillary Incisors)</div>
              <div className="text-lg font-bold font-mono-tabular text-[#0B1F4D] dark:text-[#FAF8F3]">
                1.9% – 8.5% <span className="text-xs font-normal">(Lateral &gt; Central)</span>
              </div>
            </div>
            <div className="p-3.5 rounded-lg border border-[#E6E8EC] dark:border-[#162D66] bg-[#FAF8F3] dark:bg-[#08173A]">
              <div className="text-[#475569] dark:text-[#CBD5E1]">Extension to Root Apex</div>
              <div className="text-lg font-bold font-mono-tabular text-[#0B1F4D] dark:text-[#FAF8F3]">
                0.5% <span className="text-xs font-normal">(Endo-Perio Pathosis)</span>
              </div>
            </div>
          </div>

          <label className="block text-xs font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">
            <div className="flex justify-between mb-1">
              <span>Apical Groove Extension</span>
              <span className="font-mono-tabular text-[#1B3A8C] dark:text-[#C9A24B]">
                {reachesApex ? 'Extends to Root Apex' : grooveExtensionPct >= 30 ? 'Crosses Attachment' : 'Coronal Only'}
              </span>
            </div>
            <input
              type="range"
              min={15}
              max={100}
              step={5}
              value={grooveExtensionPct}
              onChange={(e) => setGrooveExtensionPct(Number(e.target.value))}
              className="w-full accent-[#1B3A8C] dark:accent-[#C9A24B] cursor-pointer"
            />
          </label>

          <button
            type="button"
            onClick={() => setPlaqueBreach((v) => !v)}
            aria-pressed={plaqueBreach}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors min-h-[36px] cursor-pointer ${
              plaqueBreach
                ? 'border-rose-500 bg-rose-50 text-rose-900 dark:bg-rose-950/40 dark:text-rose-100'
                : 'border-[#D4D7DF] dark:border-[#1E3A7A] text-[#0B1F4D] dark:text-[#FAF8F3]'
            }`}
          >
            {plaqueBreach ? 'Plaque Invaded Epithelial Attachment: YES' : 'Epithelial Attachment Intact (Asymptomatic)'}
          </button>

          <div className="rounded-xl border border-[#E6E8EC] dark:border-[#162D66] bg-[#FAF8F3] dark:bg-[#08173A] p-4 text-xs space-y-1.5">
            <div className="font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">Clinical Progression & Management</div>
            <p className="text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
              {!plaqueBreach
                ? 'Clinically asymptomatic as long as the epithelial attachment remains intact.'
                : reachesApex
                ? 'Groove extends to the apex with rapid periodontal breakdown and secondary pulpal infection. Requires surgical correction of the groove, periodontal therapy, AND endodontic treatment.'
                : 'Once plaque invades the epithelial attachment and reaches the groove, periodontal infection extends rapidly along the groove. Treatment: surgical correction of the groove + periodontal therapy (plus RCT if pulp becomes affected).'}
            </p>
          </div>
        </div>
      </div>
    </SandboxFrame>
  );
};
