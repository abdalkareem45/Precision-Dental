import React, { useState } from 'react';
import { Clock, AlertTriangle, CheckCircle2, Sparkles } from 'lucide-react';

// 5.1: Avulsion Extra-Alveolar Dry Time & Storage Media Viability Lab
export const AvulsionStorageLab: React.FC = () => {
  const [dryMinutes, setDryMinutes] = useState(20);
  const [medium, setMedium] = useState<'hbss' | 'milk' | 'saliva' | 'saline' | 'water' | 'dry'>('milk');

  const mediaInfo = {
    hbss: { label: 'Hank’s Balanced Salt Solution (HBSS)', survival: 95, note: 'Ideal isotonic culture medium preserving PDL fibroblast viability longest.' },
    milk: { label: 'Cold Milk (~3 hrs PDL viability)', survival: 85, note: 'Best widely available medium: physiologic osmolality & compatible pH.' },
    saline: { label: 'Normal Saline (0.9%)', survival: 68, note: 'Isotonic temporary rinse/transport when HBSS or milk unavailable.' },
    saliva: { label: 'Patient Buccal Vestibule Saliva', survival: 62, note: 'Acceptable brief transport; beware swallowing/aspiration in young children.' },
    water: { label: 'Tap Water (Worst Wet Medium)', survival: 22, note: 'HYPOTONIC -> rapid PDL cell lysis & osmotic swelling!' },
    dry: { label: 'Dry Tissue / Pocket', survival: 12, note: 'PDL desiccation causes ankylosis & rapid replacement resorption after >30–120 min.' },
  };

  const dryPenalty = Math.min(75, Math.round((dryMinutes / 120) * 75));
  const finalViability = Math.max(5, mediaInfo[medium].survival - dryPenalty);

  return (
    <div className="rounded-xl border border-[#D5D9E2] dark:border-[#1E356B] bg-white dark:bg-[#0D1B3E] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E6E8EC] dark:border-[#1E356B]">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-[#1B3A8C] dark:text-[#C9A24B]">
            2D Lab 5.1 · PDL Fibroblast Survival Simulator
          </div>
          <h4 className="text-base font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
            Avulsion Extra-Alveolar Dry Time & Storage Media Viability Lab
          </h4>
        </div>
        <Clock className="w-4 h-4 text-[#C9A24B]" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mt-4 items-center">
        <div className="lg:col-span-7 space-y-3 text-xs">
          <div className="flex flex-wrap gap-1.5">
            {(Object.keys(mediaInfo) as (keyof typeof mediaInfo)[]).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setMedium(k)}
                className={`px-2.5 py-1.5 rounded-lg font-semibold border transition-colors ${
                  medium === k
                    ? 'bg-[#0B1F4D] dark:bg-[#1B3A8C] text-[#FAF8F3] border-[#C9A24B]'
                    : 'bg-[#FAF8F3] dark:bg-[#122350] text-[#0B1F4D] dark:text-[#E6E8EC] border-[#D5D9E2] dark:border-[#1E356B]'
                }`}
              >
                {k.toUpperCase()}
              </button>
            ))}
          </div>

          <label className="block">
            <div className="flex justify-between font-semibold text-[#0B1F4D] dark:text-[#FAF8F3] mb-1">
              <span>Extra-Alveolar Dry Time Before Immersion</span>
              <span className="font-mono-tabular text-[#1B3A8C] dark:text-[#C9A24B]">{dryMinutes} min</span>
            </div>
            <input
              type="range"
              min={0}
              max={130}
              step={5}
              value={dryMinutes}
              onChange={(e) => setDryMinutes(Number(e.target.value))}
              className="pd-slider w-full"
            />
          </label>

          <p className="text-[#334155] dark:text-[#CBD5E1] leading-relaxed">
            <strong className="text-[#0B1F4D] dark:text-[#FAF8F3]">{mediaInfo[medium].label}:</strong> {mediaInfo[medium].note}
          </p>
        </div>

        <div className="lg:col-span-5 rounded-xl bg-[#FAF8F3] dark:bg-[#122350] border border-[#E6E8EC] dark:border-[#1E356B] p-4 space-y-2.5 text-xs">
          <div className="flex justify-between items-center">
            <span className="font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">Estimated PDL Cell Viability</span>
            <span className="font-mono-tabular text-base font-bold text-[#1B3A8C] dark:text-[#C9A24B]">{finalViability}%</span>
          </div>
          <div className="w-full h-3 rounded-full bg-[#E6E8EC] dark:bg-[#1E356B] overflow-hidden">
            <div
              className="h-full transition-all"
              style={{
                width: `${finalViability}%`,
                background: finalViability >= 65 ? '#15803d' : finalViability >= 35 ? '#C9A24B' : '#b91c1c',
              }}
            />
          </div>
          <div className="text-[#0B1F4D] dark:text-[#E6E8EC] leading-snug">
            {dryMinutes <= 30 && medium !== 'water' && medium !== 'dry'
              ? 'Ideal Window (<30 min): Replant gently handling crown only; semi-rigid splint 7–10 days.'
              : dryMinutes > 120 || medium === 'water' || medium === 'dry'
              ? 'High Risk (>2 hrs / Hypotonic Lysis): Expect replacement resorption (ankylosis) over time.'
              : 'Intermediate Window: Soak/cleanse gently in isotonic medium before replantation + RCT planning.'}
          </div>
        </div>
      </div>
    </div>
  );
};

// 5.2: Root Fracture Level & Primary vs. Permanent Treatment Flowchart
export const RootFractureFlowLab: React.FC = () => {
  const [dentition, setDentition] = useState<'permanent' | 'primary'>('permanent');
  const [level, setLevel] = useState<'coronal' | 'middle' | 'apical'>('middle');

  return (
    <div className="rounded-xl border border-[#D5D9E2] dark:border-[#1E356B] bg-white dark:bg-[#0D1B3E] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E6E8EC] dark:border-[#1E356B]">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-[#1B3A8C] dark:text-[#C9A24B]">
            2D Lab 5.2 · Horizontal Root Fracture Level Triage
          </div>
          <h4 className="text-base font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
            Root Fracture Level & Primary vs. Permanent Treatment Flowchart
          </h4>
        </div>
        <div className="flex gap-1.5">
          {(['permanent', 'primary'] as const).map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDentition(d)}
              className={`px-2.5 py-1 rounded text-xs font-semibold border transition-colors ${
                dentition === d
                  ? 'bg-[#1B3A8C] text-white border-[#1B3A8C] dark:border-[#C9A24B]'
                  : 'bg-[#FAF8F3] dark:bg-[#122350] text-[#0B1F4D] dark:text-[#E6E8EC] border-[#D5D9E2] dark:border-[#1E356B]'
              }`}
            >
              {d === 'permanent' ? 'Permanent Tooth' : 'Primary Tooth'}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 mt-4 items-center">
        <div className="md:col-span-5 flex flex-col gap-1.5 text-xs">
          {(
            [
              ['coronal', 'Coronal / Cervical Third'],
              ['middle', 'Middle Third Root Fracture'],
              ['apical', 'Apical Third Root Fracture'],
            ] as [typeof level, string][]
          ).map(([k, lbl]) => (
            <button
              key={k}
              type="button"
              onClick={() => setLevel(k)}
              className={`text-left px-3 py-2 rounded-lg font-semibold border transition-colors ${
                level === k
                  ? 'bg-[#0B1F4D] dark:bg-[#1B3A8C] text-[#FAF8F3] border-[#C9A24B]'
                  : 'bg-[#FAF8F3] dark:bg-[#122350] text-[#0B1F4D] dark:text-[#E6E8EC] border-[#D5D9E2] dark:border-[#1E356B]'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>

        <div className="md:col-span-7 rounded-xl bg-[#FAF8F3] dark:bg-[#122350] border border-[#E6E8EC] dark:border-[#1E356B] p-4 text-xs text-[#0B1F4D] dark:text-[#E6E8EC] space-y-2">
          <div className="font-bold text-sm text-[#1B3A8C] dark:text-[#C9A24B]">
            {dentition === 'primary' ? 'Primary Dentition Protocol' : 'Permanent Dentition Protocol'}
          </div>
          {dentition === 'primary' ? (
            <p className="leading-relaxed">
              Preserve tooth if coronal fragment is minimally mobile and NOT encroaching on permanent successor bud. If coronal segment is severely mobile or displaced, <strong>extract ONLY the coronal fragment</strong> and leave the apical fragment to resorb physiologically (avoid injuring permanent tooth germ!).
            </p>
          ) : level === 'coronal' ? (
            <p className="leading-relaxed">
              <strong>Poorest Prognosis:</strong> Communication with oral saliva/gingival sulcus risks bacterial contamination. Requires rigid extended splinting or orthodontic extrusion / decoronation if unrestorable.
            </p>
          ) : (
            <p className="leading-relaxed">
              <strong>Favorable Prognosis:</strong> Reposition coronal segment & stabilize (splint ~4 weeks). Pulp vitality often survives! Calcified dentin/cementoid callus bridge forms across fracture line in <strong>2–3 months</strong>. If necrosis occurs, treat coronal fragment ONLY (apical segment stays vital).
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

// 5.3: Post-Traumatic Discoloration (Yellow vs. Grey), Resorption & Ankylosis Lab
export const PostTraumaComplicationsLab: React.FC = () => {
  const [seq, setSeq] = useState<'yellow' | 'grey' | 'internal' | 'external' | 'ankylosis'>('yellow');

  const entries = {
    yellow: {
      title: 'Yellow Crown Discoloration (Pulp Canal Obliteration)',
      fill: '#FACC15',
      mech: 'Accelerated laying down of tertiary / reparative dentin obliterating the pulp chamber.',
      action: 'Usually vital and asymptomatic — monitor clinically/radiographically without unnecessary RCT unless apical pathology appears.',
    },
    grey: {
      title: 'Grey Crown Discoloration (Pulp Necrosis)',
      fill: '#64748B',
      mech: 'Breakdown hemoglobin & noxious by-products from necrotic pulp penetrate dentinal tubules.',
      action: 'Confirm non-vitality -> Root Canal Therapy + internal non-vital bleaching.',
    },
    internal: {
      title: 'Internal Inflammatory Resorption ("Pink Tooth")',
      fill: '#EC4899',
      mech: 'Clastic cells inside vital/inflamed pulp resorb dentin outward symmetrically.',
      action: 'Prompt RCT removes granulation tissue and arrests expansion before root perforation.',
    },
    external: {
      title: 'External Root Resorption',
      fill: '#EF4444',
      mech: 'Loss of protective precementum / necrotic PDL triggers osteoclasts on outer root wall (common in severe intrusion / delayed avulsion).',
      action: 'Endodontic Ca(OH)2 medication for inflammatory type; replacement resorption is progressive.',
    },
    ankylosis: {
      title: 'Ankylosis (Replacement Resorption)',
      fill: '#94A3B8',
      mech: 'Direct fusion of alveolar bone to cementum/dentin with obliteration of PDL.',
      action: 'Elicits sharp HARD METALLIC RING on percussion; causes infraocclusion in growing jaws.',
    },
  };

  return (
    <div className="rounded-xl border border-[#D5D9E2] dark:border-[#1E356B] bg-white dark:bg-[#0D1B3E] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E6E8EC] dark:border-[#1E356B]">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-[#1B3A8C] dark:text-[#C9A24B]">
            2D Lab 5.3 · Long-Term Sequelae Recognition
          </div>
          <h4 className="text-base font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
            Discoloration (Yellow vs. Grey), Resorption & Ankylosis Lab
          </h4>
        </div>
        <Sparkles className="w-4 h-4 text-[#C9A24B]" />
      </div>

      <div className="flex flex-wrap gap-1.5 mt-4">
        {(Object.keys(entries) as (keyof typeof entries)[]).map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => setSeq(k)}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
              seq === k
                ? 'bg-[#1B3A8C] text-white border-[#1B3A8C] dark:border-[#C9A24B]'
                : 'bg-[#FAF8F3] dark:bg-[#122350] text-[#0B1F4D] dark:text-[#E6E8EC] border-[#D5D9E2] dark:border-[#1E356B]'
            }`}
          >
            {entries[k].title.split('(')[0].trim()}
          </button>
        ))}
      </div>

      <div className="mt-4 grid grid-cols-1 md:grid-cols-12 gap-4 items-center rounded-xl bg-[#FAF8F3] dark:bg-[#122350] border border-[#E6E8EC] dark:border-[#1E356B] p-4">
        <div className="md:col-span-3 flex justify-center">
          <div className="w-20 h-24 rounded-t-2xl rounded-b-lg border-2 border-[#0B1F4D] dark:border-[#C9A24B] flex flex-col items-center justify-center shadow-inner" style={{ backgroundColor: entries[seq].fill }}>
            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-white/90 text-[#0B1F4D]">
              {seq.toUpperCase()}
            </span>
          </div>
        </div>
        <div className="md:col-span-9 text-xs text-[#0B1F4D] dark:text-[#E6E8EC] space-y-1.5">
          <div className="font-bold text-sm text-[#1B3A8C] dark:text-[#C9A24B]">{entries[seq].title}</div>
          <p><strong className="text-[#0B1F4D] dark:text-[#FAF8F3]">Pathophysiology:</strong> {entries[seq].mech}</p>
          <p><strong className="text-[#0B1F4D] dark:text-[#FAF8F3]">Clinical Decision:</strong> {entries[seq].action}</p>
        </div>
      </div>
    </div>
  );
};

// 5.4: Soft Tissue Abrasion Tattooing Prevention & Ecchymosis Color Timeline
export const SoftTissueAbrasionLab: React.FC = () => {
  const [day, setDay] = useState(3);

  const stage =
    day <= 1
      ? { color: '#7E22CE', label: 'Day 0–1 · Deep Red-Purple (Deoxyhemoglobin)' }
      : day <= 4
      ? { color: '#1D4ED8', label: 'Day 2–4 · Dark Blue (Hemosiderin Shift)' }
      : day <= 7
      ? { color: '#15803D', label: 'Day 5–7 · Green (Biliverdin Breakdown)' }
      : { color: '#CA8A04', label: 'Day 8–12 · Yellow-Brown (Bilirubin Clearance)' };

  return (
    <div className="rounded-xl border border-[#D5D9E2] dark:border-[#1E356B] bg-white dark:bg-[#0D1B3E] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E6E8EC] dark:border-[#1E356B]">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-[#1B3A8C] dark:text-[#C9A24B]">
            2D Lab 5.4 · Soft Tissue Healing & Foreign-Body Radiology
          </div>
          <h4 className="text-base font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
            Abrasion Tattooing Prevention & Ecchymosis Color Timeline
          </h4>
        </div>
        <span className="font-mono-tabular text-xs font-semibold text-[#1B3A8C] dark:text-[#C9A24B]">
          Lip Film = 1/3 Normal Exposure
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 mt-4 items-center text-xs">
        <div className="md:col-span-6 space-y-3">
          <label className="block">
            <div className="flex justify-between font-semibold text-[#0B1F4D] dark:text-[#FAF8F3] mb-1">
              <span>Contusion / Ecchymosis Healing Day</span>
              <span className="font-mono-tabular text-[#1B3A8C] dark:text-[#C9A24B]">Day {day}</span>
            </div>
            <input
              type="range"
              min={0}
              max={12}
              value={day}
              onChange={(e) => setDay(Number(e.target.value))}
              className="pd-slider w-full"
            />
          </label>
          <div className="flex items-center gap-3 rounded-lg bg-[#FAF8F3] dark:bg-[#122350] border border-[#E6E8EC] dark:border-[#1E356B] p-3">
            <span
              className="w-8 h-8 rounded-full shrink-0 border border-[#0B1F4D] dark:border-[#C9A24B]"
              style={{ backgroundColor: stage.color }}
            />
            <span className="font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">{stage.label}</span>
          </div>
        </div>

        <div className="md:col-span-6 rounded-xl bg-[#0B1F4D] text-[#FAF8F3] p-4 space-y-2 border border-transparent dark:border-[#1E356B]">
          <div className="font-bold text-[#C9A24B] flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" />
            <span>Abrasion & Lip Foreign-Body Safeguards</span>
          </div>
          <ul className="space-y-1 text-[#E6E8EC] list-disc pl-4">
            <li>Scrub grit/asphalt immediately with sterile surgical brush under LA to prevent permanent <strong>traumatic tattooing</strong>; leaves clean healing eschar.</li>
            <li>Missing tooth fragment + lip laceration? Place dental film inside labial vestibule at <strong>~1/3 normal exposure time</strong> to rule out embedded enamel.</li>
            <li>Remove facial skin sutures early at <strong>4–6 days</strong> + support with adhesive strips to minimize cross-hatching.</li>
          </ul>
        </div>
      </div>
    </div>
  );
};
