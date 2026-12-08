import React, { useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';

interface CriterionOption {
  id: string;
  label: string;
  acpClass: 1 | 2 | 3 | 4;
}

interface CriterionGroup {
  id: string;
  category: string;
  options: CriterionOption[];
}

const WORKSHEET_GROUPS: CriterionGroup[] = [
  {
    id: 'bone',
    category: '1. Bone Height — Mandible',
    options: [
      { id: 'b1', label: '21 mm or greater', acpClass: 1 },
      { id: 'b2', label: '16 – 20 mm', acpClass: 2 },
      { id: 'b3', label: '11 – 15 mm', acpClass: 3 },
      { id: 'b4', label: '10 mm or less', acpClass: 4 },
    ],
  },
  {
    id: 'maxilla',
    category: '2. Residual Ridge Morphology — Maxilla',
    options: [
      { id: 'mA', label: 'Type A (resists vertical & horizontal, hamular notch, no tori)', acpClass: 1 },
      { id: 'mB', label: 'Type B (no posterior buccal vestibule, poor hamular notch)', acpClass: 2 },
      { id: 'mC', label: 'Type C (no anterior vestibule, mobile ant. ridge, coronoid space loss)', acpClass: 3 },
      { id: 'mD', label: 'Type D (no ant/post vestibule, interfering tori, redundant tissue)', acpClass: 4 },
    ],
  },
  {
    id: 'muscle',
    category: '3. Muscle Attachments — Mandible',
    options: [
      { id: 'muA', label: 'Type A (adequate attached mucosa all regions)', acpClass: 1 },
      { id: 'muB', label: 'Type B (no buccal attach 22–27, +mentalis near crest)', acpClass: 2 },
      { id: 'muC', label: 'Type C (no ant buccal & lingual 22–27, +genioglossus & mentalis)', acpClass: 3 },
      { id: 'muD', label: 'Type D (attached mucosa only in posterior lingual)', acpClass: 4 },
      { id: 'muE', label: 'Type E (no attached mucosa anywhere; cheek/lip moves tongue)', acpClass: 4 },
    ],
  },
  {
    id: 'relation',
    category: '4. Maxillomandibular Relationship',
    options: [
      { id: 'r1', label: 'Class I (normal articulation supported by residual ridge)', acpClass: 1 },
      { id: 'r2', label: 'Class II (excessive overlap outside normal ridge relation)', acpClass: 3 },
      { id: 'r3', label: 'Class III (crossbite outside normal ridge relation)', acpClass: 3 },
    ],
  },
  {
    id: 'surgery',
    category: '5. Preprosthetic Surgery & Interarch Space',
    options: [
      { id: 's0', label: 'None required / adequate interarch space (>20 mm)', acpClass: 1 },
      { id: 's3', label: 'Minor soft/hard tissue, simple implants, or 18–20 mm interarch space', acpClass: 3 },
      { id: 's4', label: 'Complex implants w/ bone graft, dentofacial/hard tissue augmentation, surgical space correction', acpClass: 4 },
    ],
  },
  {
    id: 'modifiers',
    category: '6. Tongue Anatomy & Clinical Modifiers',
    options: [
      { id: 'mod1', label: 'No systemic, psychosocial, or tongue modifiers', acpClass: 1 },
      { id: 'mod2', label: 'Minor modifiers / mild systemic oral manifestations', acpClass: 2 },
      { id: 'mod3', label: 'Moderate systemic (xerostomia), TMD, large tongue, hyperactive gag reflex', acpClass: 3 },
      { id: 'mod4', label: 'Severe systemic/oncology, paresthesia, maxillofacial defect, ataxia, refractory patient, hyperactive retracted tongue', acpClass: 4 },
    ],
  },
];

const CLASS_SUMMARY: Record<
  1 | 2 | 3 | 4,
  { roman: string; title: string; skill: string; labMod: string; referral: string }
> = {
  1: {
    roman: 'Class I',
    title: 'Ideal or Minimally Compromised',
    skill: 'Novice / Undergraduate dental student appropriate',
    labMod: 'Conventional complete denture clinical & lab procedures',
    referral: 'Routine prosthodontic management without specialist referral',
  },
  2: {
    roman: 'Class II',
    title: 'Moderately Compromised',
    skill: 'Experienced clinician or supervised undergraduate',
    labMod: 'Minor clinical/laboratory modifications & patient management',
    referral: 'Monitor mild systemic/psychosocial modifiers',
  },
  3: {
    roman: 'Class III',
    title: 'Substantially Compromised',
    skill: 'Advanced / Graduate or specialist prosthodontic skill',
    labMod: 'Substantial clinical/lab modification + preprosthetic surgery often required',
    referral: 'Specialist or interdisciplinary surgical-prosthodontic planning',
  },
  4: {
    roman: 'Class IV',
    title: 'Severely Compromised',
    skill: 'Expert / Prosthodontic specialist required',
    labMod: 'Specialized prosthodontic techniques when surgical revision is not feasible',
    referral: 'Expert referral & possible psychosocial / medical co-management',
  },
};

export const AcpWorksheet2D: React.FC = () => {
  const [selections, setSelections] = useState<Record<string, string>>({
    bone: 'b1',
    maxilla: 'mA',
    muscle: 'muA',
    relation: 'r1',
    surgery: 's0',
    modifiers: 'mod1',
  });

  const computed = useMemo(() => {
    let highest: 1 | 2 | 3 | 4 = 1;
    const drivers: string[] = [];

    for (const grp of WORKSHEET_GROUPS) {
      const selectedId = selections[grp.id];
      const opt = grp.options.find((o) => o.id === selectedId);
      if (opt && opt.acpClass > highest) {
        highest = opt.acpClass;
      }
    }

    for (const grp of WORKSHEET_GROUPS) {
      const selectedId = selections[grp.id];
      const opt = grp.options.find((o) => o.id === selectedId);
      if (opt && opt.acpClass === highest) {
        drivers.push(`${grp.category}: ${opt.label}`);
      }
    }

    return { highest, drivers, meta: CLASS_SUMMARY[highest] };
  }, [selections]);

  const handleReset = () => {
    setSelections({
      bone: 'b1',
      maxilla: 'mA',
      muscle: 'muA',
      relation: 'r1',
      surgery: 's0',
      modifiers: 'mod1',
    });
  };

  return (
    <div className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Interactive Table 1 Matrix */}
      <div className="lg:col-span-8 space-y-4">
        {WORKSHEET_GROUPS.map((grp) => (
          <div
            key={grp.id}
            className="rounded-lg border border-[#E6E8EC] dark:border-[#1E356B] bg-[#FAF8F3]/60 dark:bg-[#081533]/60 p-3.5"
          >
            <div className="text-xs font-bold text-[#0B1F4D] dark:text-[#FAF8F3] mb-2">
              {grp.category}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {grp.options.map((opt) => {
                const active = selections[grp.id] === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSelections((prev) => ({ ...prev, [grp.id]: opt.id }))}
                    className={`min-h-[42px] text-left px-3 py-2 rounded-md border text-xs transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                      active
                        ? 'bg-[#1B3A8C] text-white border-[#1B3A8C] dark:bg-[#C9A24B] dark:text-[#0B1F4D] dark:border-[#C9A24B]'
                        : 'bg-white dark:bg-[#0B1F4D] text-[#0B1F4D] dark:text-[#FAF8F3] border-[#D8DCE6] dark:border-[#243E7D] hover:border-[#1B3A8C]'
                    }`}
                  >
                    <span className="leading-snug">{opt.label}</span>
                    <span
                      className={`font-mono-num text-[11px] font-bold shrink-0 ${
                        active ? '' : 'text-[#1B3A8C] dark:text-[#E2BE68]'
                      }`}
                    >
                      C{opt.acpClass}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Live Governing Rule Evaluator */}
      <div className="lg:col-span-4 lg:sticky lg:top-20 rounded-xl border border-[#D8DCE6] dark:border-[#1E356B] bg-[#FAF8F3] dark:bg-[#081533] p-5 space-y-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-xs font-semibold text-[#1B3A8C] dark:text-[#E2BE68]">
              Final ACP Diagnostic Classification
            </p>
            <h4 className="mt-1 text-2xl font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
              {computed.meta.roman}
            </h4>
            <p className="text-sm font-semibold text-[#4A5A78] dark:text-[#B8C5E0]">
              {computed.meta.title}
            </p>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="min-h-[36px] px-2.5 py-1.5 text-xs font-semibold rounded-md border border-[#D8DCE6] dark:border-[#243E7D] inline-flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>

        <div className="text-xs space-y-2 border-t border-[#E6E8EC] dark:border-[#1E356B] pt-3">
          <div>
            <span className="font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">Skill Level: </span>
            <span className="text-[#4A5A78] dark:text-[#B8C5E0]">{computed.meta.skill}</span>
          </div>
          <div>
            <span className="font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">Clinical & Lab Modification: </span>
            <span className="text-[#4A5A78] dark:text-[#B8C5E0]">{computed.meta.labMod}</span>
          </div>
          <div>
            <span className="font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">Management & Referral: </span>
            <span className="text-[#4A5A78] dark:text-[#B8C5E0]">{computed.meta.referral}</span>
          </div>
        </div>

        <div className="border-t border-[#E6E8EC] dark:border-[#1E356B] pt-3 space-y-1.5">
          <p className="text-xs font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">
            Mixed-Criteria Rule (Governing Criterion)
          </p>
          <p className="text-[11px] text-[#4A5A78] dark:text-[#B8C5E0]">
            Any single criterion of a more complex class places the entire patient into that more complex class:
          </p>
          <ul className="space-y-1 text-[11px] text-[#1B3A8C] dark:text-[#E2BE68] font-medium">
            {computed.drivers.map((d) => (
              <li key={d}>• {d}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};
