import React, { useState } from 'react';

type ClinicalScenario =
  | 'upper-nonattrited'
  | 'upper-attrited'
  | 'upper-gold-crown'
  | 'upper-porcelain-rpd'
  | 'upper-acrylic-rpd'
  | 'lower-single-denture';

const SCENARIOS: Record<
  ClinicalScenario,
  {
    label: string;
    recommendedTeeth: string;
    occlusalConcept: string;
    prognosis: string;
    clinicalPlan: string;
  }
> = {
  'upper-nonattrited': {
    label: 'Maxillary Complete vs. Non-Attrited Natural Mandibular',
    recommendedTeeth: 'Anatomic acrylic teeth (or acrylic w/ gold/amalgam occlusal stops)',
    occlusalConcept: 'Balanced occlusion',
    prognosis: 'Favorable with proper occlusal modification & base extension',
    clinicalPlan: 'Opposing natural teeth are not attrited → anatomic teeth & balanced occlusion preferred.',
  },
  'upper-attrited': {
    label: 'Maxillary Complete vs. Attrited Natural Mandibular',
    recommendedTeeth: 'Cuspless (nonanatomical) acrylic teeth',
    occlusalConcept: 'Monoplane occlusion',
    prognosis: 'Favorable when opposing flat wear facets are respected',
    clinicalPlan: 'If mandibular natural teeth are attrited → cuspless teeth and monoplane occlusion are preferred.',
  },
  'upper-gold-crown': {
    label: 'Maxillary Complete vs. Natural Teeth w/ Gold/Metal Crowns',
    recommendedTeeth: 'Acrylic resin denture teeth',
    occlusalConcept: 'Balanced or monoplane depending on cusp anatomy',
    prognosis: 'Favorable — acrylic protects opposing gold/metal crowns from abrasion',
    clinicalPlan: 'When opposing natural teeth have gold or metal crowns, acrylic teeth are preferred.',
  },
  'upper-porcelain-rpd': {
    label: 'Maxillary Complete vs. Mandibular RPD (Porcelain Teeth)',
    recommendedTeeth: 'Porcelain teeth on upper complete denture',
    occlusalConcept: 'Balanced occlusion',
    prognosis: 'Watch for Kelly’s Combination Syndrome if distal extension RPD',
    clinicalPlan: 'If opposing mandibular partial denture has porcelain teeth, porcelain teeth are preferred.',
  },
  'upper-acrylic-rpd': {
    label: 'Maxillary Complete vs. Mandibular RPD (Acrylic Teeth)',
    recommendedTeeth: 'Acrylic teeth on upper complete denture',
    occlusalConcept: 'Balanced or monoplane occlusion',
    prognosis: 'Requires regular recall to monitor Kelly’s Combination Syndrome',
    clinicalPlan: 'Acrylic teeth are preferred when opposing normal natural teeth or an RPD with artificial acrylic teeth.',
  },
  'lower-single-denture': {
    label: 'Mandibular Single Complete vs. Maxillary Natural Teeth',
    recommendedTeeth: 'Acrylic teeth + Alternative: Dental implants or resilient denture liner',
    occlusalConcept: 'Free articulation, minimal overbite, avoid broad inclined planes',
    prognosis: 'Very Poor Prognosis (less favorable than maxillary single denture)',
    clinicalPlan:
      'Due to smaller mandibular denture-bearing area, limited firmly attached mucosa, and excessive resorption per unit area, consider dental implants or resilient denture liner.',
  },
};

export const ToothMaterialMatrix2D: React.FC = () => {
  const [scenario, setScenario] = useState<ClinicalScenario>('upper-nonattrited');
  const active = SCENARIOS[scenario];

  return (
    <div className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-6 space-y-2">
        <p className="text-xs font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
          Select Clinical Opposing Arch Combination
        </p>
        <div className="space-y-1.5">
          {(Object.keys(SCENARIOS) as ClinicalScenario[]).map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => setScenario(id)}
              className={`w-full min-h-[42px] text-left px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                scenario === id
                  ? 'bg-[#1B3A8C] text-white border-[#1B3A8C] dark:bg-[#C9A24B] dark:text-[#0B1F4D] dark:border-[#C9A24B]'
                  : 'bg-[#FAF8F3] dark:bg-[#081533] border-[#D8DCE6] dark:border-[#243E7D]'
              }`}
            >
              {SCENARIOS[id].label}
            </button>
          ))}
        </div>
      </div>

      <div className="lg:col-span-6 rounded-xl border border-[#D8DCE6] dark:border-[#1E356B] bg-[#FAF8F3] dark:bg-[#081533] p-5 space-y-3">
        <div className="text-xs font-semibold text-[#1B3A8C] dark:text-[#E2BE68]">
          Prescribed Single Denture Protocol
        </div>
        <h4 className="text-base font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
          {active.label}
        </h4>

        <div className="space-y-2 text-xs border-t border-[#E6E8EC] dark:border-[#1E356B] pt-3">
          <div>
            <span className="font-bold">Recommended Artificial Teeth: </span>
            <span className="text-[#4A5A78] dark:text-[#B8C5E0]">{active.recommendedTeeth}</span>
          </div>
          <div>
            <span className="font-bold">Occlusal Concept: </span>
            <span className="text-[#4A5A78] dark:text-[#B8C5E0]">{active.occlusalConcept}</span>
          </div>
          <div>
            <span className="font-bold">Prognosis: </span>
            <span
              className={
                scenario === 'lower-single-denture'
                  ? 'font-bold text-rose-700 dark:text-rose-400'
                  : 'text-[#4A5A78] dark:text-[#B8C5E0]'
              }
            >
              {active.prognosis}
            </span>
          </div>
          <p className="pt-1 text-[#4A5A78] dark:text-[#B8C5E0] leading-relaxed">
            {active.clinicalPlan}
          </p>
        </div>
      </div>
    </div>
  );
};
