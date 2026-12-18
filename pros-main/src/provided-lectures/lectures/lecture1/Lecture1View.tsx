import React from 'react';
import { ThemeMode } from '../../types/lecture';
import { SandboxCard } from '../../components/SandboxShell';
import { InteractiveQuizDeck } from '../../../components/InteractiveQuizDeck';
import { CLINICAL_CONCEPT_QUESTIONS } from '../../data/clinicalConceptQuestions';
import { MandibleResorption3D } from './MandibleResorption3D';
import { MaxillaMorphology3D } from './MaxillaMorphology3D';
import { PanoramicCaliper2D } from './PanoramicCaliper2D';
import { AcpWorksheet2D } from './AcpWorksheet2D';
import { AtwoodBoneLoss2D } from './AtwoodBoneLoss2D';
import { MaxillomandibularCases2D } from './MaxillomandibularCases2D';

interface Lecture1ViewProps {
  theme: ThemeMode;
}

export const Lecture1View: React.FC<Lecture1ViewProps> = ({ theme }) => {
  return (
    <div className="space-y-8">
      <details className="rounded-xl border border-[#D8DCE6] dark:border-[#1E356B] bg-white dark:bg-[#0B1F4D] p-5 sm:p-6">
        <summary className="cursor-pointer text-sm font-semibold text-[#FAF8F3]">Learning Objectives</summary>
        <div className="pt-4">
        <div className="text-xs font-semibold tracking-wide text-[#C9A24B]">5TH-YEAR CURRICULUM • PROSTHODONTICS • LECTURE 01</div>
        <h2 className="mt-1.5 text-xl sm:text-2xl font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
          Clinical objectives &amp; diagnostic criteria
        </h2>
        <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs text-[#4A5A78] dark:text-[#B8C4DC]">
          <div className="p-3 rounded-lg bg-[#FAF8F3] dark:bg-[#081533] border border-[#E6E8EC] dark:border-[#1A3063]">
            <strong className="block text-[#0B1F4D] dark:text-[#FAF8F3]">01. Mandibular Bone Height</strong>
            Quantify least vertical height (Types I–IV) on panoramic radiographs.
          </div>
          <div className="p-3 rounded-lg bg-[#FAF8F3] dark:bg-[#081533] border border-[#E6E8EC] dark:border-[#1A3063]">
            <strong className="block text-[#0B1F4D] dark:text-[#FAF8F3]">02. Maxillary Morphology</strong>
            Evaluate vestibules, tuberosities, hamular notch, tori & post-malar space (Types A–D).
          </div>
          <div className="p-3 rounded-lg bg-[#FAF8F3] dark:bg-[#081533] border border-[#E6E8EC] dark:border-[#1A3063]">
            <strong className="block text-[#0B1F4D] dark:text-[#FAF8F3]">03. Muscle Attachments</strong>
            Assess attached mucosa loss & mentalis/genioglossus impingement (Types A–E).
          </div>
          <div className="p-3 rounded-lg bg-[#FAF8F3] dark:bg-[#081533] border border-[#E6E8EC] dark:border-[#1A3063]">
            <strong className="block text-[#0B1F4D] dark:text-[#FAF8F3]">04. Integrated Staging</strong>
            Combine maxillomandibular relations & systemic/surgical modifiers into Class I–IV.
          </div>
        </div>
        </div>
      </details>

      <section aria-label="Clinical Anatomy & Prosthodontic Models" className="space-y-4">
      <h2 className="text-xl font-bold text-[#FAF8F3]">Clinical Anatomy &amp; Prosthodontic Models</h2>
      <SandboxCard
        kind="3D Sandbox"
        indexLabel="01"
        title="Mandibular Bone Height & Muscle Attachment Explorer"
        subtitle="Adjust mandibular residual bone height (6–26 mm), switch Muscle Attachment Types A–E, and test functional denture dislodgement."
      >
        <MandibleResorption3D theme={theme} />
      </SandboxCard>

      <SandboxCard
        kind="3D Sandbox"
        indexLabel="02"
        title="Maxillary Ridge Morphology, Tori & Post-Malar Space Simulator"
        subtitle="Inspect Maxillary Types A–D, palatal vault depth, tori interference, and mandibular coronoid encroachment into the post-malar space."
      >
        <MaxillaMorphology3D theme={theme} />
      </SandboxCard>
      </section>

      <section aria-label="Clinical Case & Diagnostic Labs" className="space-y-4">
      <h2 className="text-xl font-bold text-[#FAF8F3]">Clinical Case &amp; Diagnostic Labs</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <SandboxCard
        kind="2D Sandbox"
        indexLabel="01"
        title="Panoramic Radiograph Mandibular Caliper Lab"
        subtitle="Explore why measurement must be taken at the least vertical height of the mandible across panoramic magnification ranges."
      >
        <PanoramicCaliper2D />
      </SandboxCard>

      <SandboxCard
        kind="2D Sandbox"
        indexLabel="02"
        title="Interactive ACP Diagnostic Worksheet & Governing Rule Calculator"
        subtitle="Select patient findings across Table 1 criteria to verify how the most complex finding governs final ACP Class I–IV assignment."
      >
        <AcpWorksheet2D />
      </SandboxCard>

      <SandboxCard
        kind="2D Sandbox"
        indexLabel="03"
        title="Atwood (1971) Alveolar Bone Loss & 5 Clinical Consequences"
        subtitle="Scrub progressive resorption to observe simultaneous reductions in denture-bearing area, facial height, and muscle scaffolding."
      >
        <AtwoodBoneLoss2D />
      </SandboxCard>

      <SandboxCard
        kind="2D Sandbox"
        indexLabel="04"
        title="Maxillomandibular Relationship Explorer & Diagnostic Check"
        subtitle="Compare Class I, II, and III ridge alignments and verify diagnostic reasoning with clinical case questions."
      >
        <MaxillomandibularCases2D />
      </SandboxCard>
      </div>
      </section>

      <InteractiveQuizDeck
        lectureTitle="Classification of Completely Edentulous Patients"
        lectureNumber={1}
        questions={CLINICAL_CONCEPT_QUESTIONS[1]}
      />
    </div>
  );
};
