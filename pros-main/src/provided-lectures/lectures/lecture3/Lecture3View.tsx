import React from 'react';
import { ThemeMode } from '../../types/lecture';
import { SandboxCard } from '../../components/SandboxShell';
import { InteractiveQuizDeck } from '../../../components/InteractiveQuizDeck';
import { CLINICAL_CONCEPT_QUESTIONS } from '../../data/clinicalConceptQuestions';
import { KellySyndrome3D } from './KellySyndrome3D';
import { SingleDentureMaterials3D } from './SingleDentureMaterials3D';
import { OcclusalModification2D } from './OcclusalModification2D';
import { ToothMaterialMatrix2D } from './ToothMaterialMatrix2D';
import { ForceFrenalBiomechanics2D } from './ForceFrenalBiomechanics2D';
import { SingleDentureWorkflow2D } from './SingleDentureWorkflow2D';

interface Lecture3ViewProps {
  theme: ThemeMode;
}

export const Lecture3View: React.FC<Lecture3ViewProps> = ({ theme }) => {
  return (
    <div className="space-y-8">
      <details className="rounded-xl border border-[#D8DCE6] dark:border-[#1E356B] bg-white dark:bg-[#0B1F4D] p-5 sm:p-6">
        <summary className="cursor-pointer text-sm font-semibold text-[#FAF8F3]">Learning Objectives</summary>
        <div className="pt-4">
        <div className="text-xs font-semibold tracking-wide text-[#C9A24B]">5TH-YEAR CURRICULUM • PROSTHODONTICS • LECTURE 03</div>
        <h2 className="mt-1.5 text-xl sm:text-2xl font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
          Clinical objectives &amp; single-denture planning
        </h2>
        <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs text-[#4A5A78] dark:text-[#B8C4DC]">
          <div className="p-3 rounded-lg bg-[#FAF8F3] dark:bg-[#081533] border border-[#E6E8EC] dark:border-[#1A3063]">
            <strong className="block text-[#0B1F4D] dark:text-[#FAF8F3]">01. Occlusal Modification</strong>
            Apply Yurkstas, Swenson’s, and Bruce techniques prior to denture fabrication.
          </div>
          <div className="p-3 rounded-lg bg-[#FAF8F3] dark:bg-[#081533] border border-[#E6E8EC] dark:border-[#1A3063]">
            <strong className="block text-[#0B1F4D] dark:text-[#FAF8F3]">02. Kelly’s Syndrome</strong>
            Trace the 5 components, 6 associated changes &amp; vicious cycle pathogenesis.
          </div>
          <div className="p-3 rounded-lg bg-[#FAF8F3] dark:bg-[#081533] border border-[#E6E8EC] dark:border-[#1A3063]">
            <strong className="block text-[#0B1F4D] dark:text-[#FAF8F3]">03. Fracture &amp; Wear</strong>
            Select porcelain, acrylic, gold occlusal, or amalgam stops &amp; cast metal bases.
          </div>
          <div className="p-3 rounded-lg bg-[#FAF8F3] dark:bg-[#081533] border border-[#E6E8EC] dark:border-[#1A3063]">
            <strong className="block text-[#0B1F4D] dark:text-[#FAF8F3]">04. Mandibular Prognosis</strong>
            Recognize poor mandibular single denture prognosis &amp; 7 construction steps.
          </div>
        </div>
        </div>
      </details>

      <section aria-label="Clinical Anatomy & Prosthodontic Models" className="space-y-4">
      <h2 className="text-xl font-bold text-[#FAF8F3]">Clinical Anatomy &amp; Prosthodontic Models</h2>
      <SandboxCard
        kind="3D Sandbox"
        indexLabel="01"
        title="Kelly’s Combination Syndrome (1972) Pathogenesis Simulator"
        subtitle="Play or scrub Stages a–e to visualize anterior maxillary resorption, tuberosity downgrowth, occlusal plane tilt, and lower anterior extrusion."
      >
        <KellySyndrome3D theme={theme} />
      </SandboxCard>

      <SandboxCard
        kind="3D Sandbox"
        indexLabel="02"
        title="Denture Tooth Material, Cast Metal Base & Frenal Notch Lab"
        subtitle="Compare Porcelain, Acrylic, Gold Occlusal, and Amalgam Stops over simulated wear years alongside Cast Metal vs. Acrylic frenal notch stress."
      >
        <SingleDentureMaterials3D theme={theme} />
      </SandboxCard>
      </section>

      <section aria-label="Clinical Case & Diagnostic Labs" className="space-y-4">
      <h2 className="text-xl font-bold text-[#FAF8F3]">Clinical Case &amp; Diagnostic Labs</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <SandboxCard
        kind="2D Sandbox"
        indexLabel="01"
        title="Occlusal Modification Lab (Yurkstas, Swenson’s & Bruce)"
        subtitle="Switch between the 3 diagnostic templates to detect and adjust interfering natural cusps."
      >
        <OcclusalModification2D />
      </SandboxCard>

      <SandboxCard
        kind="2D Sandbox"
        indexLabel="02"
        title="Opposing Dentition Material & Occlusal Concept Matrix"
        subtitle="Match opposing dentition types to balanced vs. monoplane occlusion and evaluate mandibular single denture prognosis."
      >
        <ToothMaterialMatrix2D />
      </SandboxCard>

      <SandboxCard
        kind="2D Sandbox"
        indexLabel="03"
        title="Base Extension, Overbite & Labial Frenal Notch Biomechanics"
        subtitle="Explore how base area, vertical overlap, and frenal notch depth influence force distribution and midline fracture risk."
      >
        <ForceFrenalBiomechanics2D />
      </SandboxCard>

      <SandboxCard
        kind="2D Sandbox"
        indexLabel="04"
        title="7-Step Single Denture Construction Sequencer & Review"
        subtitle="Walk through the 7 clinical & laboratory construction steps and verify key complications."
      >
        <SingleDentureWorkflow2D />
      </SandboxCard>
      </div>
      </section>

      <InteractiveQuizDeck
        lectureTitle="Single Complete Denture & Kelly’s Syndrome"
        lectureNumber={3}
        questions={CLINICAL_CONCEPT_QUESTIONS[3]}
      />
    </div>
  );
};
