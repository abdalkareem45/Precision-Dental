import { useState } from 'react';
import { SandboxFrame, SegmentedBar } from './components/SandboxPrimitives';

interface Props {
  onInteract: (sandboxId: string) => void;
}

export function Lec10Sandboxes({ onInteract }: Props) {
  const [coxsackie, setCoxsackie] = useState<'hfm' | 'herpangina' | 'lnp'>('hfm');
  const [triggerClass, setTriggerClass] = useState<'hsv' | 'drugs-adult' | 'drugs-child' | 'contact'>('drugs-adult');
  const [cmvDay, setCmvDay] = useState(75);
  const [pcsStep, setPcsStep] = useState<'biopsy' | 'patch' | 'manage'>('biopsy');

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      {/* 1. Coxsackievirus Triad Differentiator */}
      <SandboxFrame
        indexLabel="1 of 4"
        title="Coxsackievirus Triad Differentiator (HFM, Herpangina, LNP)"
        objectiveHint="Compare intraoral site distribution, ulceration vs non-ulcerating lymphoid nodules, and CVA6 nail shedding"
        onReset={() => setCoxsackie('hfm')}
      >
        <SegmentedBar
          options={[
            { id: 'hfm', label: 'Hand-Foot-Mouth' },
            { id: 'herpangina', label: 'Herpangina' },
            { id: 'lnp', label: 'Lymphonodular (CVA-10)' },
          ]}
          value={coxsackie}
          onChange={(id) => {
            setCoxsackie(id as typeof coxsackie);
            onInteract('lec10-2d-1');
          }}
        />
        <div className="rounded-xl bg-[#FAF8F3] dark:bg-[#13254D] p-3.5 border border-[#E6E8EC] dark:border-[#243B6B] text-xs text-[#0B1F4D] dark:text-[#FAF8F3] space-y-1">
          {coxsackie === 'hfm' && (
            <>
              <div className="font-bold text-[#1B3A8C] dark:text-[#C9A24B]">Hand–Foot–Mouth Disease (Fecal-Oral, &lt;10 yrs summer epidemics)</div>
              <p>Oral ulcers on tongue/palate/buccal mucosa + maculopapular/vesicular rash on palms, soles & buttocks. Atypical CVA6 can cause delayed onychomadesis (nail shedding). Supportive care only.</p>
            </>
          )}
          {coxsackie === 'herpangina' && (
            <>
              <div className="font-bold text-[#1B3A8C] dark:text-[#C9A24B]">Herpangina (CVA 1–10, 16, 22)</div>
              <p>Strictly posterior distribution: 2–4 mm ulcers on soft palate, tonsillar pillars, and oropharynx resolving in 5–10 days (spares anterior gingiva/lips unlike HSV).</p>
            </>
          )}
          {coxsackie === 'lnp' && (
            <>
              <div className="font-bold text-[#1B3A8C] dark:text-[#C9A24B]">Acute Lymphonodular Pharyngitis (CVA-10)</div>
              <p>Yellow-white diffuse oropharyngeal lymphoid nodules that do NOT vesiculate or ulcerate; self-limiting supportive management.</p>
            </>
          )}
        </div>
      </SandboxFrame>

      {/* 2. Hypersensitivity Trigger Screener */}
      <SandboxFrame
        indexLabel="2 of 4"
        title="EM vs SJS/TEN vs PCS Trigger & Drug Screener"
        objectiveHint="Contrast HSV-driven Erythema Multiforme vs medication-driven SJS/TEN vs contactant Plasma Cell Stomatitis"
        onReset={() => setTriggerClass('drugs-adult')}
      >
        <SegmentedBar
          options={[
            { id: 'hsv', label: 'EM Triggers (HSV 65–70%)' },
            { id: 'drugs-adult', label: 'Adult SJS/TEN Drugs' },
            { id: 'drugs-child', label: 'Pediatric SJS/TEN' },
            { id: 'contact', label: 'PCS Contactants' },
          ]}
          value={triggerClass}
          onChange={(id) => {
            setTriggerClass(id as typeof triggerClass);
            onInteract('lec10-2d-2');
          }}
        />
        <div className="rounded-xl bg-[#FAF8F3] dark:bg-[#13254D] p-3.5 border border-[#E6E8EC] dark:border-[#243B6B] text-xs text-[#0B1F4D] dark:text-[#FAF8F3]">
          {triggerClass === 'hsv' && 'Recurrent EM: 65–70% triggered 1–3 weeks after HSV reactivation (CD34+ Langerhans precursors carry HSV DNA to epithelium). Continuous prophylaxis: Acyclovir 400 mg BID or Valacyclovir 500 mg BID (non-HSV: azathioprine).'}
          {triggerClass === 'drugs-adult' && 'Adult SJS/TEN Triggers: Allopurinol, oxicam NSAIDs, nevirapine, sulfonamides, anticonvulsants + HLA pharmacogenetic susceptibility; requires immediate drug cessation + ICU burn care / IVIG / cyclosporine.'}
          {triggerClass === 'drugs-child' && 'Pediatric SJS/TEN Triggers: Sulfonamides, penicillins, anticonvulsants, NSAIDs, and Mycoplasma pneumoniae infection.'}
          {triggerClass === 'contact' && 'Plasma Cell Stomatitis Contactants: Flavoring agents in chewing gum, cinnamon/mint toothpaste, candy, and khat; causes bright red edematous cobblestone gingiva.'}
        </div>
      </SandboxFrame>

      {/* 3. CMV Opportunistic & Transplant Timeline */}
      <SandboxFrame
        indexLabel="3 of 4"
        title="CMV HSCT 120-Day & Oral Co-Infection Explorer"
        objectiveHint="Slide post-HSCT days to inspect endothelial latency, pneumonia risk, and ganciclovir vs valganciclovir"
        onReset={() => setCmvDay(75)}
      >
        <label className="flex flex-col gap-1">
          <div className="flex justify-between text-xs font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">
            <span>Days Post-Hematopoietic Stem Cell Transplant (HSCT)</span>
            <span className="font-mono-num text-[#1B3A8C] dark:text-[#C9A24B]">Day {cmvDay}</span>
          </div>
          <input
            type="range"
            min={10}
            max={180}
            step={5}
            value={cmvDay}
            onChange={(e) => {
              setCmvDay(Number(e.target.value));
              onInteract('lec10-2d-3');
            }}
            className="w-full accent-[#1B3A8C] dark:accent-[#C9A24B] cursor-pointer"
          />
        </label>
        <div className="rounded-xl bg-[#FAF8F3] dark:bg-[#13254D] p-3.5 border border-[#E6E8EC] dark:border-[#243B6B] text-xs text-[#0B1F4D] dark:text-[#FAF8F3] space-y-1">
          <div className="font-bold text-[#1B3A8C] dark:text-[#C9A24B]">
            {cmvDay <= 120
              ? 'CRITICAL WINDOW (First 120 Days): CMV is the leading infectious cause of pneumonia post-HSCT; endothelial vasculopathy & thrombosis drive deep oral ischemia.'
              : 'Late Opportunistic Phase: Monitor single large painful chronic oral ulcer (1/3 co-infected with HSV or VZV) and mandibular osteomyelitis.'}
          </div>
          <p className="opacity-85">
            Treatment: IV Ganciclovir 5 mg/kg BID or oral Valganciclovir 900 mg BID (10× oral bioavailability; monitor marrow suppression).
          </p>
        </div>
      </SandboxFrame>

      {/* 4. Plasma Cell Stomatitis Histopath & Management Lab */}
      <SandboxFrame
        indexLabel="4 of 4"
        title="Plasma Cell Stomatitis (PCS) Diagnostic Decision Lab"
        objectiveHint="Verify why biopsy + immunoperoxidase precedes patch testing and antigen removal"
        onReset={() => setPcsStep('biopsy')}
      >
        <SegmentedBar
          options={[
            { id: 'biopsy', label: '1. Biopsy + Immunoperoxidase' },
            { id: 'patch', label: '2. Patch Testing' },
            { id: 'manage', label: '3. Removal & Steroids' },
          ]}
          value={pcsStep}
          onChange={(id) => {
            setPcsStep(id as typeof pcsStep);
            onInteract('lec10-2d-4');
          }}
        />
        <div className="rounded-xl bg-[#FAF8F3] dark:bg-[#13254D] p-3.5 border border-[#E6E8EC] dark:border-[#243B6B] text-xs text-[#0B1F4D] dark:text-[#FAF8F3]">
          {pcsStep === 'biopsy' && 'Biopsy shows dense sheets of plasma cells in lamina propria; immunoperoxidase staining confirms a benign POLYCLONAL population and rules out monoclonal plasmacytoma / myeloma.'}
          {pcsStep === 'patch' && 'Once neoplasia is ruled out, allergy patch testing helps pinpoint specific mint/cinnamon/gum contactants across the 6 clinical PCS forms.'}
          {pcsStep === 'manage' && 'Eliminate offending contactant + topical/intralesional/systemic steroids (and monitor airway/orificial involvement; gingivectomy if persistent refractory hyperplasia).'}
        </div>
      </SandboxFrame>
    </div>
  );
}
