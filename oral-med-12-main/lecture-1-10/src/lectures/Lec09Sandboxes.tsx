import { useState } from 'react';
import { SandboxFrame, SegmentedBar } from './components/SandboxPrimitives';

interface Props {
  onInteract: (sandboxId: string) => void;
}

export function Lec09Sandboxes({ onInteract }: Props) {
  const [clueDuration, setClueDuration] = useState<'acute' | 'chronic'>('acute');
  const [clueNumber, setClueNumber] = useState<'multiple' | 'single'>('multiple');
  const [hsvVariant, setHsvVariant] = useState<'primary' | 'rhl' | 'rih' | 'immunocomp'>('rih');
  const [vzvHours, setVzvHours] = useState(48);
  const [diagnosticTool, setDiagnosticTool] = useState<'pcr' | 'culture' | 'serology' | 'bells'>('pcr');

  const triageMatch =
    clueDuration === 'acute' && clueNumber === 'multiple'
      ? 'Acute Multiple Group: Primary HSV gingivostomatitis, Coxsackie (HFM/Herpangina), Herpes Zoster, Erythema Multiforme, Necrotizing Gingivitis.'
      : clueDuration === 'acute' && clueNumber === 'single'
        ? 'Single Acute Ulcer: Traumatic ulcer, early aphthous, or herpes simplex focal crop.'
        : clueDuration === 'chronic' && clueNumber === 'multiple'
          ? 'Chronic Multiple Group: Pemphigus vulgaris, Mucous Membrane Pemphigoid, Erosive Lichen Planus, Lupus.'
          : 'Single Chronic Ulcer (>2–3 wks): Rule out Squamous Cell Carcinoma (SCC), CMV ulcer, deep fungal (histoplasmosis), or chancre!';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      {/* 1. 4-Clue UV&B Triage Engine */}
      <SandboxFrame
        indexLabel="1 of 4"
        title="4-Clue UV&B Differential Triage Engine"
        objectiveHint="Combine Duration (Acute vs Chronic) and Number (Multiple vs Single) to narrow ulcerative/vesicular differentials"
        onReset={() => {
          setClueDuration('acute');
          setClueNumber('multiple');
        }}
      >
        <div className="space-y-2">
          <SegmentedBar
            options={[
              { id: 'acute', label: 'Acute (<2–3 wks)' },
              { id: 'chronic', label: 'Chronic (>2–3 wks)' },
            ]}
            value={clueDuration}
            onChange={(id) => {
              setClueDuration(id as 'acute' | 'chronic');
              onInteract('lec9-2d-1');
            }}
          />
          <SegmentedBar
            options={[
              { id: 'multiple', label: 'Multiple / Clustered' },
              { id: 'single', label: 'Single Solitary' },
            ]}
            value={clueNumber}
            onChange={(id) => {
              setClueNumber(id as 'multiple' | 'single');
              onInteract('lec9-2d-1');
            }}
          />
        </div>
        <div className="rounded-xl bg-[#FAF8F3] dark:bg-[#13254D] p-3.5 border border-[#E6E8EC] dark:border-[#243B6B] text-xs text-[#0B1F4D] dark:text-[#FAF8F3] space-y-1.5">
          <p className="font-semibold text-[#1B3A8C] dark:text-[#C9A24B]">{triageMatch}</p>
          <p className="text-[11px] opacity-75">
            Purpura scale: Petechiae &lt;0.3 cm · Purpura 0.4–0.9 cm · Ecchymosis &gt;1 cm (all non-blanching).
          </p>
        </div>
      </SandboxFrame>

      {/* 2. HSV Primary vs RHL vs RIH */}
      <SandboxFrame
        indexLabel="2 of 4"
        title="HSV-1 Clinical Forms & Mucosa Site Rules"
        objectiveHint="Contrast Primary Herpetic Gingivostomatitis, RHL, immunocompetent RIH, and immunocompromised HSV"
        onReset={() => setHsvVariant('rih')}
      >
        <SegmentedBar
          options={[
            { id: 'primary', label: 'Primary HSV' },
            { id: 'rhl', label: 'Recurrent Labialis' },
            { id: 'rih', label: 'Intraoral (RIH)' },
            { id: 'immunocomp', label: 'Immunocompromised' },
          ]}
          value={hsvVariant}
          onChange={(id) => {
            setHsvVariant(id as typeof hsvVariant);
            onInteract('lec9-2d-2');
          }}
        />
        <div className="rounded-xl bg-[#FAF8F3] dark:bg-[#13254D] p-3.5 border border-[#E6E8EC] dark:border-[#243B6B] text-xs text-[#0B1F4D] dark:text-[#FAF8F3]">
          {hsvVariant === 'primary' && 'Primary Gingivostomatitis: 1–3d prodrome (fever, malaise, cervical nodes), self-limiting 10–14d; 1–5 mm vesicles coalescing with scalloped borders on BOTH keratinized & non-keratinized mucosa. Children tx: Acyclovir 15 mg/kg 5x/d + hydration.'}
          {hsvVariant === 'rhl' && 'Recurrent Herpes Labialis (20–40% young adults): 50% prodrome; triggers UV, fever, trauma, menstruation; asymptomatic salivary shedding 8–10% post-dental. Tx: 5% acyclovir / 1% penciclovir / 10% docosanol or Valacyclovir 2g q12h ×1d.'}
          {hsvVariant === 'rih' && 'Immunocompetent RIH: Tightly clustered vesicles/ulcers restricted to KERATINIZED mucosa bound to bone (hard palate & attached gingiva) — differentiates from aphthous ulcers.'}
          {hsvVariant === 'immunocomp' && 'Immunocompromised (~70% HSCT reactivation): Large deep necrotic ulcers on ANY oral site ringed by 1–2 mm satellite vesicles; TK mutation resistance → Foscarnet or Cidofovir.'}
        </div>
      </SandboxFrame>

      {/* 3. VZV 72-Hour Window, Reye Guardrail & PHN */}
      <SandboxFrame
        indexLabel="3 of 4"
        title="VZV 72-Hour Antiviral Window, Reye Guardrail & Vaccines"
        objectiveHint="Slide hours since herpes zoster rash onset and review PHN / pediatric chickenpox contraindications"
        onReset={() => setVzvHours(48)}
      >
        <label className="flex flex-col gap-1">
          <div className="flex justify-between text-xs font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">
            <span>Hours Since Zoster Rash Onset</span>
            <span className={`font-mono-num ${vzvHours <= 72 ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}`}>
              {vzvHours} hrs
            </span>
          </div>
          <input
            type="range"
            min={6}
            max={120}
            step={6}
            value={vzvHours}
            onChange={(e) => {
              setVzvHours(Number(e.target.value));
              onInteract('lec9-2d-3');
            }}
            className="w-full accent-[#1B3A8C] dark:accent-[#C9A24B] cursor-pointer"
          />
        </label>
        <div className="rounded-xl bg-[#FAF8F3] dark:bg-[#13254D] p-3 border border-[#E6E8EC] dark:border-[#243B6B] text-xs space-y-1.5 text-[#0B1F4D] dark:text-[#FAF8F3]">
          <div className="font-bold text-[#1B3A8C] dark:text-[#C9A24B]">
            {vzvHours <= 72
              ? 'WITHIN 72h WINDOW: Start Valacyclovir 1000 mg TID or Famciclovir 500 mg TID ×7d (superior bioavailability over acyclovir).'
              : 'PAST 72h WINDOW: Antiviral still considered for immunocompromised/ophthalmic zoster; monitor for Postherpetic Neuralgia (pain ≥120d: 1st-line gabapentin, 5% lidocaine patch, capsaicin).'}
          </div>
          <p className="text-rose-700 dark:text-rose-400 font-semibold">
            Chickenpox Guardrail: NEVER give aspirin (Reye syndrome risk) — use ibuprofen. Vaccine: Shingrix (recombinant, safe in immunocompromised) &gt; Zostavax (live).
          </p>
        </div>
      </SandboxFrame>

      {/* 4. Virology Diagnostics & Bell's Palsy Etiology */}
      <SandboxFrame
        indexLabel="4 of 4"
        title="PCR vs Culture Diagnostics & Bell’s Palsy Breakdown"
        objectiveHint="Compare viral lab assays and herpesvirus associations in acute Bell’s palsy"
        onReset={() => setDiagnosticTool('pcr')}
      >
        <SegmentedBar
          options={[
            { id: 'pcr', label: 'PCR (Preferred)' },
            { id: 'culture', label: 'Viral Culture' },
            { id: 'serology', label: 'IgM / IgG Serology' },
            { id: 'bells', label: 'Bell’s Palsy Viruses' },
          ]}
          value={diagnosticTool}
          onChange={(id) => {
            setDiagnosticTool(id as typeof diagnosticTool);
            onInteract('lec9-2d-4');
          }}
        />
        <div className="rounded-xl bg-[#FAF8F3] dark:bg-[#13254D] p-3.5 border border-[#E6E8EC] dark:border-[#243B6B] text-xs text-[#0B1F4D] dark:text-[#FAF8F3]">
          {diagnosticTool === 'pcr' && 'PCR Assay: 3–4× more sensitive than viral culture; rapid, detects HSV-1/2 and VZV DNA cleanly without biopsy.'}
          {diagnosticTool === 'culture' && 'Viral Culture: Gold standard historically, but fragile transport requirements and lower sensitivity on crusted/late lesions.'}
          {diagnosticTool === 'serology' && 'Serology: Limited diagnostic value for acute recurrent oral HSV because IgG is already positive; requires 4-fold rise in convalescent titer.'}
          {diagnosticTool === 'bells' && 'Bell’s Palsy Viral Links (Lecture 9): HHV-6 ~60%, HSV ~13%, plus VZV; treat within ≤48 hours for optimal facial nerve recovery.'}
        </div>
      </SandboxFrame>
    </div>
  );
}
