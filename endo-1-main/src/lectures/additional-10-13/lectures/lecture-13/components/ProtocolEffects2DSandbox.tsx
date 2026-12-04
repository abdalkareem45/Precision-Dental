import React, { useState } from 'react';
import { SandboxFrame } from '../../../components/shared/SandboxFrame';

type TechniqueTab = 'walking' | 'thermocatalytic' | 'combination';

const TECHNIQUE_STEPS: Record<TechniqueTab, string[]> = {
  walking: [
    '1. Take a radiograph to verify good endodontic obturation.',
    '2. Isolate the tooth with a rubber dam.',
    '3. Prepare access opening & clean pulp chamber of any gutta-percha or filling material.',
    '4. Place a 2 mm glass ionomer cement (GIC) barrier on the coronal orifice to protect dentinal tubules.',
    '5. Place freshly mixed sodium perborate / water paste in the pulp chamber.',
    '6. Seal access with temporary filling; recall after 1–2 weeks and repeat as needed.',
    '7. After completion, close the access opening permanently with composite.',
  ],
  thermocatalytic: [
    '1. Isolate the tooth with a rubber dam.',
    '2. Place bleaching agent (H2O2 or sodium peroxide or both) inside the pulp chamber.',
    '3. Heat the agent using a heat source (hot stick or light source).',
    '4. Repeat cycles until satisfactory shade reduction is achieved.',
    '5. Wash pulp chamber with water and seal with cotton pellet and temporary material.',
    '6. Recall patient after 2–3 weeks to analyze bleaching results, then place permanent restoration.',
  ],
  combination: [
    'Option A: Intracoronal bleaching + In-office bleaching (H2O2 placed on facial surface with heat source).',
    'Option B: Intracoronal bleaching + Home bleaching using a night-guard template and peroxide gel.',
    'Indicated when discoloration has both internal (dentin) and external (enamel) components.',
  ],
};

export const ProtocolEffects2DSandbox: React.FC = () => {
  const [tech, setTech] = useState<TechniqueTab>('walking');
  const [weeksPostBleach, setWeeksPostBleach] = useState<number>(1);
  const [fluorideApplied, setFluorideApplied] = useState<boolean>(false);

  const orthoBondSafe = weeksPostBleach >= 2;
  const bondStrengthPct = orthoBondSafe ? 100 : weeksPostBleach === 0 ? 58 : 76;
  const enamelHardnessPct = fluorideApplied ? 98 : 82;

  return (
    <SandboxFrame
      indexLabel="Sandbox 13.3"
      title="Bleaching Techniques & Post-Bleaching Tissue Effects Simulator"
      subtitle="Compare Walking Bleach, Thermocatalytic, and Combination protocols alongside post-bleaching orthodontic bonding delay (2–3 weeks) and fluoride remineralization."
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-6 rounded-xl border border-[#E6E8EC] dark:border-[#162D66] bg-[#FAF8F3] dark:bg-[#08173A] p-4 space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'walking' as TechniqueTab, label: 'Walking Bleach' },
              { id: 'thermocatalytic' as TechniqueTab, label: 'Thermocatalytic' },
              { id: 'combination' as TechniqueTab, label: 'Combination' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTech(t.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  tech === t.id
                    ? 'bg-[#1B3A8C] text-[#FAF8F3] dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                    : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132963] dark:text-[#E6E8EC]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <ol className="space-y-2 text-xs text-[#0B1F4D] dark:text-[#FAF8F3]">
            {TECHNIQUE_STEPS[tech].map((step) => (
              <li
                key={step}
                className="p-2.5 rounded-lg border border-[#D4D7DF] dark:border-[#1E3A7A] bg-white dark:bg-[#0B1F4D] leading-snug"
              >
                {step}
              </li>
            ))}
          </ol>
        </div>

        {/* Right: 5 Biological & Material Effects Simulator */}
        <div className="lg:col-span-6 space-y-4">
          <div className="rounded-xl border border-[#E6E8EC] dark:border-[#162D66] bg-[#FAF8F3] dark:bg-[#08173A] p-4 space-y-3 text-xs">
            <h4 className="text-sm font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
              Post-Bleaching Adhesive & Enamel Recovery Controls
            </h4>

            <label className="block font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">
              <div className="flex justify-between mb-1">
                <span>Time Since Bleaching Before Orthodontic Bracket Bonding</span>
                <span className="font-mono-tabular text-[#1B3A8C] dark:text-[#C9A24B]">
                  {weeksPostBleach} {weeksPostBleach === 1 ? 'week' : 'weeks'}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={4}
                step={1}
                value={weeksPostBleach}
                onChange={(e) => setWeeksPostBleach(Number(e.target.value))}
                className="w-full accent-[#1B3A8C] dark:accent-[#C9A24B] cursor-pointer"
              />
            </label>

            <div className="p-3 rounded-lg border border-[#D4D7DF] dark:border-[#1E3A7A] bg-white dark:bg-[#0B1F4D]">
              <div className="flex justify-between font-bold mb-1">
                <span className="text-[#0B1F4D] dark:text-[#FAF8F3]">Composite Bond Strength</span>
                <span className={`font-mono-tabular ${orthoBondSafe ? 'text-emerald-600' : 'text-rose-600'}`}>
                  {bondStrengthPct}% · {orthoBondSafe ? 'Safe to Bond (≥2–3 wks)' : 'Impaired by Oxygen'}
                </span>
              </div>
              <p className="text-[#475569] dark:text-[#CBD5E1]">
                Oxygen released from peroxide compounds interferes with composite resin bonding; wait 2 to 3 weeks before bracket placement.
              </p>
            </div>

            <div className="flex items-center justify-between gap-3 pt-1">
              <button
                type="button"
                onClick={() => setFluorideApplied((v) => !v)}
                aria-pressed={fluorideApplied}
                className={`px-3 py-2 rounded-lg font-semibold border min-h-[36px] cursor-pointer ${
                  fluorideApplied
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200'
                    : 'border-[#D4D7DF] dark:border-[#1E3A7A] text-[#0B1F4D] dark:text-[#FAF8F3]'
                }`}
              >
                {fluorideApplied ? 'Post-Bleach Fluoride: APPLIED' : 'Apply Fluoride Remineralization'}
              </button>
              <span className="font-mono-tabular font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
                Enamel Hardness: {enamelHardnessPct}%
              </span>
            </div>
          </div>

          <div className="rounded-xl border border-[#E6E8EC] dark:border-[#162D66] bg-[#FAF8F3] dark:bg-[#08173A] p-4 space-y-1.5 text-xs">
            <div className="font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
              5 Documented Effects of Bleaching Agents
            </div>
            <ul className="space-y-1 text-[#475569] dark:text-[#CBD5E1]">
              <li>1. <strong>Tooth sensitivity:</strong> Mostly with in-office H2O2 + heat penetrating enamel/dentin/restoration junctions.</li>
              <li>2. <strong>Enamel hardness:</strong> Decreases transiently; fluoride restores remineralization.</li>
              <li>3. <strong>Pulp:</strong> Causes transient reduction in pulpal blood flow.</li>
              <li>4. <strong>Cervical resorption:</strong> External cervical resorption when using H2O2 &gt;30%.</li>
              <li>5. <strong>Composite fillings:</strong> Surface roughening, decreased tensile strength, increased microleakage.</li>
            </ul>
          </div>
        </div>
      </div>
    </SandboxFrame>
  );
};
