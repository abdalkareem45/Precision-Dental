import React, { useState } from 'react';
import { SandboxFrame } from '../../../components/shared/SandboxFrame';
import { INTRACANAL_MEDICAMENTS } from '../data/lecture12Data';

type SystemicCase = 'routine' | 'mvp' | 'flareup' | 'allergy-swelling';

const SYSTEMIC_SCENARIOS: Record<
  SystemicCase,
  { label: string; condition: string; management: string }
> = {
  routine: {
    label: 'Healthy Patient · Localized',
    condition: 'Transient bacteremia (alpha-hemolytic streptococci) cleared within ~10 minutes by normal host defenses.',
    management: 'No systemic antibiotics needed. Unnecessary antibiotics increase resistant bacterial species.',
  },
  mvp: {
    label: 'Rheumatic Fever / Murmur / MVP',
    condition: 'Bacteremia in patients with rheumatic fever history, cardiac murmur, or mitral valve prolapse risks Infective Endocarditis.',
    management: 'Follow cardiac endocarditis prophylaxis / medical consultation before endodontic procedures.',
  },
  flareup: {
    label: 'Access / Extrusion Flare-up (Cellulitis)',
    condition: 'Acute alveolar & loose connective tissue infection triggered by O2 change during access or apical debris/obturation extrusion.',
    management: 'Establish drainage first. If infection spreads to alveolar bone with swelling NOT relieved by drainage, prescribe Penicillin (1st line) or Amoxicillin+Clavulanate / Metronidazole in serious cases.',
  },
  'allergy-swelling': {
    label: 'Bone Spread + Penicillin Allergy',
    condition: 'Spreading infection with facial swelling unresponsive to drainage in a penicillin-allergic patient.',
    management: 'Erythromycin is used in cases of penicillin allergy (per Lecture 12 guideline).',
  },
};

export const MedicamentsAntibiotics2DSandbox: React.FC = () => {
  const [selectedMedId, setSelectedMedId] = useState('caoh2');
  const [sysCase, setSysCase] = useState<SystemicCase>('flareup');

  const med = INTRACANAL_MEDICAMENTS.find((m) => m.id === selectedMedId) ?? INTRACANAL_MEDICAMENTS[4];
  const sys = SYSTEMIC_SCENARIOS[sysCase];

  return (
    <SandboxFrame
      indexLabel="Sandbox 12.3"
      title="Intracanal Medicaments & Systemic Antibiotic Stewardship Lab"
      subtitle="Compare intracanal dressing duration and toxicity, then test systemic spread (bacteremia, septicemia, cellulitis flare-up) and antibiotic selection."
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Intracanal Medicaments */}
        <div className="lg:col-span-6 rounded-xl border border-[#E6E8EC] dark:border-[#162D66] bg-[#FAF8F3] dark:bg-[#08173A] p-4 space-y-4">
          <h4 className="text-sm font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
            5 Intracanal Medicaments
          </h4>
          <div className="flex flex-wrap gap-1.5">
            {INTRACANAL_MEDICAMENTS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedMedId(item.id)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  selectedMedId === item.id
                    ? 'bg-[#1B3A8C] text-[#FAF8F3] dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                    : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132963] dark:text-[#E6E8EC]'
                }`}
              >
                {item.name}
              </button>
            ))}
          </div>

          <div className="p-4 rounded-lg border border-[#D4D7DF] dark:border-[#1E3A7A] bg-white dark:bg-[#0B1F4D] space-y-2 text-xs">
            <div className="flex flex-wrap justify-between gap-2">
              <span className="font-bold text-sm text-[#0B1F4D] dark:text-[#FAF8F3]">{med.name}</span>
              <span className="font-mono-tabular font-semibold text-[#1B3A8C] dark:text-[#C9A24B]">
                {med.duration}
              </span>
            </div>
            <div className="text-[#475569] dark:text-[#CBD5E1]">
              <strong className="text-[#0B1F4D] dark:text-[#FAF8F3]">Biocompatibility:</strong> {med.toxicity}
            </div>
            <p className="text-[#475569] dark:text-[#CBD5E1] leading-relaxed">{med.mechanism}</p>
          </div>
        </div>

        {/* Right: Systemic Spread & Antibiotics */}
        <div className="lg:col-span-6 rounded-xl border border-[#E6E8EC] dark:border-[#162D66] bg-[#FAF8F3] dark:bg-[#08173A] p-4 space-y-4">
          <h4 className="text-sm font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
            Systemic Spread & Antibiotic Decision Lab
          </h4>
          <div className="flex flex-wrap gap-1.5">
            {(Object.keys(SYSTEMIC_SCENARIOS) as SystemicCase[]).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setSysCase(k)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  sysCase === k
                    ? 'bg-[#1B3A8C] text-[#FAF8F3] dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                    : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132963] dark:text-[#E6E8EC]'
                }`}
              >
                {SYSTEMIC_SCENARIOS[k].label}
              </button>
            ))}
          </div>

          <div className="p-4 rounded-lg border border-[#D4D7DF] dark:border-[#1E3A7A] bg-white dark:bg-[#0B1F4D] space-y-2 text-xs">
            <div>
              <strong className="text-[#0B1F4D] dark:text-[#FAF8F3]">Pathophysiology: </strong>
              <span className="text-[#475569] dark:text-[#CBD5E1]">{sys.condition}</span>
            </div>
            <div>
              <strong className="text-[#1B3A8C] dark:text-[#C9A24B]">Clinical Action: </strong>
              <span className="text-[#0B1F4D] dark:text-[#FAF8F3]">{sys.management}</span>
            </div>
            <div className="pt-2 border-t border-[#E6E8EC] dark:border-[#162D66] text-[11px] text-[#64748B] dark:text-[#94A3B8]">
              3 Reasons for Bacterial Culturing: (1) Determine bacteriologic status, (2) Assess debridement efficiency, (3) Isolate flora for antibiotic sensitivity in persistent infections.
            </div>
          </div>
        </div>
      </div>
    </SandboxFrame>
  );
};
