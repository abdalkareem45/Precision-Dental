import React from 'react';
import { ThemeMode } from '../../types/lecture';
import { SandboxCard } from '../../components/SandboxShell';
import { InteractiveQuizDeck } from '../../../components/InteractiveQuizDeck';
import { CLINICAL_CONCEPT_QUESTIONS } from '../../data/clinicalConceptQuestions';
import { ResorptionVectors3D } from './ResorptionVectors3D';
import { CrossArchInterchange3D } from './CrossArchInterchange3D';
import { ClassIIAnterior2D } from './ClassIIAnterior2D';
import { ClassIIIAnterior2D } from './ClassIIIAnterior2D';
import { FmaNeutralZone2D } from './FmaNeutralZone2D';
import { JawRelationsQuiz2D } from './JawRelationsQuiz2D';

interface Lecture2ViewProps {
  theme: ThemeMode;
}

export const Lecture2View: React.FC<Lecture2ViewProps> = ({ theme }) => {
  return (
    <div className="space-y-8">
      <details className="rounded-xl border border-[#D8DCE6] dark:border-[#1E356B] bg-white dark:bg-[#0B1F4D] p-5 sm:p-6">
        <summary className="cursor-pointer text-sm font-semibold text-[#FAF8F3]">Learning Objectives</summary>
        <div className="pt-4">
        <div className="text-xs font-semibold tracking-wide text-[#C9A24B]">5TH-YEAR CURRICULUM • PROSTHODONTICS • LECTURE 02</div>
        <h2 className="mt-1.5 text-xl sm:text-2xl font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
          Clinical objectives &amp; jaw-relation assessment
        </h2>
        <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs text-[#4A5A78] dark:text-[#B8C4DC]">
          <div className="p-3 rounded-lg bg-[#FAF8F3] dark:bg-[#081533] border border-[#E6E8EC] dark:border-[#1A3063]">
            <strong className="block text-[#0B1F4D] dark:text-[#FAF8F3]">01. Resorption Vectors</strong>
            Maxillary centripetal vs. mandibular centrifugal pathways &amp; 80° interalveolar crest line.
          </div>
          <div className="p-3 rounded-lg bg-[#FAF8F3] dark:bg-[#081533] border border-[#E6E8EC] dark:border-[#1A3063]">
            <strong className="block text-[#0B1F4D] dark:text-[#FAF8F3]">02. Skeletal vs. Dental</strong>
            Balance final occlusion, FMA range (25°–30°), and circumoral neutral zone forces.
          </div>
          <div className="p-3 rounded-lg bg-[#FAF8F3] dark:bg-[#081533] border border-[#E6E8EC] dark:border-[#1A3063]">
            <strong className="block text-[#0B1F4D] dark:text-[#FAF8F3]">03. Class II Setups</strong>
            Manage maxillary protrusion &amp; wider upper arch without destabilizing the lower denture.
          </div>
          <div className="p-3 rounded-lg bg-[#FAF8F3] dark:bg-[#081533] border border-[#E6E8EC] dark:border-[#1A3063]">
            <strong className="block text-[#0B1F4D] dark:text-[#FAF8F3]">04. Class III &amp; Interchange</strong>
            Apply edge-to-edge, reverse overlap, nonanatomical teeth &amp; cross-arch interchange.
          </div>
        </div>
        </div>
      </details>

      <section aria-label="Clinical Anatomy & Prosthodontic Models" className="space-y-4">
      <h2 className="text-xl font-bold text-[#FAF8F3]">Clinical Anatomy &amp; Prosthodontic Models</h2>
      <SandboxCard
        kind="3D Sandbox"
        indexLabel="01"
        title="Centripetal vs. Centrifugal Resorption & 80° Interalveolar Crest Line"
        subtitle="Scrub post-extraction resorption to observe opposing jaw arch discrepancies, neutral zone corridor, and skeletal Class I–III offsets."
      >
        <ResorptionVectors3D theme={theme} />
      </SandboxCard>

      <SandboxCard
        kind="3D Sandbox"
        indexLabel="02"
        title="Posterior Cross-Arch Interchange & Buccolingual Setup Lab"
        subtitle="Compare Class II buccal/palatal acrylic build-ups, Class III nonanatomical setups, and full cross-arch tooth interchange (1st PM omitted)."
      >
        <CrossArchInterchange3D theme={theme} />
      </SandboxCard>
      </section>

      <section aria-label="Clinical Case & Diagnostic Labs" className="space-y-4">
      <h2 className="text-xl font-bold text-[#FAF8F3]">Clinical Case &amp; Diagnostic Labs</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <SandboxCard
        kind="2D Sandbox"
        indexLabel="01"
        title="Class II Maxillary Protrusion Anterior Workbench"
        subtitle="Test the 5 approved Class II anterior strategies and verify why palatal/labial tipping is contraindicated."
      >
        <ClassIIAnterior2D />
      </SandboxCard>

      <SandboxCard
        kind="2D Sandbox"
        indexLabel="02"
        title="Class III Mandibular Protrusion & Canine-Key Simulator"
        subtitle="Transition between edge-to-edge and reverse overlap while preserving distal-lower-canine to upper-canine-tip alignment."
      >
        <ClassIIIAnterior2D />
      </SandboxCard>

      <SandboxCard
        kind="2D Sandbox"
        indexLabel="03"
        title="FMA Angle Protractor, Prevalence & Neutral Zone Equilibrium"
        subtitle="Inspect normal FMA range (25°–30°), skeletal distribution, and tongue vs. cheek/lip equilibrium forces."
      >
        <FmaNeutralZone2D />
      </SandboxCard>

      <SandboxCard
        kind="2D Sandbox"
        indexLabel="04"
        title="Abnormal Jaw Relations Clinical Decision Quiz"
        subtitle="Test clinical arrangement rules for Class II and Class III complete denture setups."
      >
        <JawRelationsQuiz2D />
      </SandboxCard>
      </div>
      </section>

      <InteractiveQuizDeck
        lectureTitle="Ridge Relationships & Abnormal Jaw Relations"
        lectureNumber={2}
        questions={CLINICAL_CONCEPT_QUESTIONS[2]}
      />
    </div>
  );
};
