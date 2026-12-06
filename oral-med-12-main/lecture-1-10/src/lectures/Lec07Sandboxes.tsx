import { useState } from 'react';
import { SandboxFrame, SegmentedBar } from './components/SandboxPrimitives';

interface Props {
  onInteract: (sandboxId: string) => void;
}

export function Lec07Sandboxes({ onInteract }: Props) {
  const [cfu, setCfu] = useState(420);
  const [variant, setVariant] = useState<'pseudo' | 'erythem' | 'hyperplastic' | 'angular' | 'median'>('pseudo');
  const [drugPick, setDrugPick] = useState<'nystatin' | 'ampho' | 'fluconazole' | 'miconazole'>('nystatin');
  const [useChx, setUseChx] = useState(false);
  const [onWarfarin, setOnWarfarin] = useState(false);
  const [cd4Count, setCd4Count] = useState(140);

  const variantData = {
    pseudo: 'Pseudomembranous (Thrush): Scrapable creamy white curds (slough + hyphae + neutrophils) leaving erythematous bleeding base.',
    erythem: 'Erythematous (Acute/Chronic Atrophic): Diffuse red mucosal patches with indistinct borders (unlike sharp erythroplakia); antibiotics/steroids.',
    hyperplastic: 'Chronic Plaque / Candidal Leukoplakia: Non-scrapable firm white plaque; carries dysplasia & malignant transformation risk via fungal nitrosamine catalysis.',
    angular: 'Angular Cheilitis: C. albicans + Staphylococcus aureus co-infection at commissures (~30% of denture stomatitis, ↓vertical dimension, Fe/B12).',
    median: 'Median Rhomboid Glossitis: Central posterior dorsal diamond depapillation (>85% hyphae) ± palatal "kissing lesion"; zero malignant risk.',
  }[variant];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      {/* 1. Salivary CFU/mL Threshold Lab */}
      <SandboxFrame
        indexLabel="1 of 4"
        title="Salivary Candida CFU/mL & Culture/PAS Lab"
        objectiveHint="Slide salivary colony count across commensal carrier (≤500) vs active candidiasis thresholds"
        onReset={() => setCfu(420)}
      >
        <label className="flex flex-col gap-1">
          <div className="flex justify-between text-xs font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">
            <span>Salivary Yeast Density</span>
            <span className="font-mono-num text-[#1B3A8C] dark:text-[#C9A24B]">{cfu.toLocaleString()} CFU/mL</span>
          </div>
          <input
            type="range"
            min={50}
            max={12000}
            step={50}
            value={cfu}
            onChange={(e) => {
              setCfu(Number(e.target.value));
              onInteract('lec7-2d-1');
            }}
            className="w-full accent-[#1B3A8C] dark:accent-[#C9A24B] cursor-pointer"
          />
        </label>
        <div className="rounded-xl bg-[#FAF8F3] dark:bg-[#13254D] p-3.5 border border-[#E6E8EC] dark:border-[#243B6B] text-xs space-y-1.5">
          <div className={`font-bold ${cfu <= 500 ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'}`}>
            {cfu <= 500
              ? 'Healthy Commensal Carrier (≤500 CFU/mL — found in ~60% of healthy adults).'
              : cfu <= 1000
                ? 'Borderline / Emerging Overgrowth (>500–1,000 CFU/mL).'
                : 'Clinically Active Oral Candidiasis (>1,000 to >10,000 CFU/mL).'}
          </div>
          <p className="text-[#0B1F4D]/80 dark:text-[#E6E8EC]/80">
            Diagnostics: Sabouraud agar, Pagano-Levin agar (species color), smear/swab, and PAS stain on biopsy (especially hyperplastic candidal leukoplakia).
          </p>
        </div>
      </SandboxFrame>

      {/* 2. Clinical Variants & Immune Host Explorer */}
      <SandboxFrame
        indexLabel="2 of 4"
        title="Candidiasis Clinical Variants & Immune Defects"
        objectiveHint="Compare all 5 clinical forms plus IL-17 / Th17 defects in Chronic Mucocutaneous Candidiasis"
        onReset={() => setVariant('pseudo')}
      >
        <SegmentedBar
          options={[
            { id: 'pseudo', label: 'Pseudomembranous' },
            { id: 'erythem', label: 'Erythematous' },
            { id: 'hyperplastic', label: 'Candidal Leukoplakia' },
            { id: 'angular', label: 'Angular Cheilitis' },
            { id: 'median', label: 'Median Rhomboid' },
          ]}
          value={variant}
          onChange={(id) => {
            setVariant(id as typeof variant);
            onInteract('lec7-2d-2');
          }}
        />
        <div className="rounded-xl bg-[#FAF8F3] dark:bg-[#13254D] p-3.5 border border-[#E6E8EC] dark:border-[#243B6B] text-xs space-y-1.5 text-[#0B1F4D] dark:text-[#FAF8F3]">
          <p>{variantData}</p>
          <p className="text-[11px] text-[#1B3A8C] dark:text-[#C9A24B] font-semibold">
            Host Defects: IL-17/Th17 deficiency (CMC), MPO deficiency, SCID, thymoma, HIV (&gt;90% pre-HAART AIDS), xerostomia, broad-spectrum antibiotics.
          </p>
        </div>
      </SandboxFrame>

      {/* 3. Antifungal Interaction Guardrail Planner */}
      <SandboxFrame
        indexLabel="3 of 4"
        title="Antifungal Prescribing & Interaction Guardrails"
        objectiveHint="Select polyene/azole and toggle Chlorhexidine or Warfarin to catch critical clinical contraindications"
        onReset={() => {
          setDrugPick('nystatin');
          setUseChx(false);
          setOnWarfarin(false);
        }}
      >
        <SegmentedBar
          options={[
            { id: 'nystatin', label: 'Nystatin (Polyene)' },
            { id: 'ampho', label: 'Amphotericin B' },
            { id: 'fluconazole', label: 'Fluconazole (Azole)' },
            { id: 'miconazole', label: 'Miconazole Gel' },
          ]}
          value={drugPick}
          onChange={(id) => {
            setDrugPick(id as typeof drugPick);
            onInteract('lec7-2d-3');
          }}
        />
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setUseChx((v) => !v);
              onInteract('lec7-2d-3');
            }}
            className={`min-h-[34px] px-3 rounded-lg text-xs font-semibold border cursor-pointer ${
              useChx ? 'bg-[#1B3A8C] text-white border-[#1B3A8C]' : 'border-[#E6E8EC] dark:border-[#243B6B] text-[#0B1F4D] dark:text-[#E6E8EC]'
            }`}
          >
            {useChx ? '✓ Concurrent Chlorhexidine Rinse' : '+ Add Chlorhexidine Rinse'}
          </button>
          <button
            type="button"
            onClick={() => {
              setOnWarfarin((v) => !v);
              onInteract('lec7-2d-3');
            }}
            className={`min-h-[34px] px-3 rounded-lg text-xs font-semibold border cursor-pointer ${
              onWarfarin ? 'bg-[#1B3A8C] text-white border-[#1B3A8C]' : 'border-[#E6E8EC] dark:border-[#243B6B] text-[#0B1F4D] dark:text-[#E6E8EC]'
            }`}
          >
            {onWarfarin ? '✓ Patient Takes Warfarin' : '+ Patient on Warfarin'}
          </button>
        </div>

        <div className="rounded-xl bg-[#FAF8F3] dark:bg-[#13254D] p-3 border border-[#E6E8EC] dark:border-[#243B6B] text-xs space-y-1">
          {useChx && drugPick === 'nystatin' && (
            <div className="font-bold text-rose-600 dark:text-rose-400">
              INTERACTION ALERT: Chlorhexidine chemically binds & counteracts topical Nystatin (also stains dentures)! Separate regimens.
            </div>
          )}
          {onWarfarin && (drugPick === 'fluconazole' || drugPick === 'miconazole') && (
            <div className="font-bold text-rose-600 dark:text-rose-400">
              BLEEDING ALERT: Azoles (fluconazole / even topical miconazole oral gel) inhibit CYP metabolism and potentiate Warfarin!
            </div>
          )}
          <p className="text-[#0B1F4D] dark:text-[#FAF8F3]">
            Step 1 always: eliminate predisposing factors (stop smoking, soak dentures overnight, rinse post-steroid inhaler). Polyenes (nystatin/amphotericin B) are non-absorbed first-line choices; miconazole targets angular cheilitis (Candida + Staph).
          </p>
        </div>
      </SandboxFrame>

      {/* 4. Oral Hairy Leukoplakia vs True Leukoplakia */}
      <SandboxFrame
        indexLabel="4 of 4"
        title="Oral Hairy Leukoplakia (OHL) & CD4+ Relationship"
        objectiveHint="Adjust CD4+ T-cell count to observe EBV reactivation on lateral tongue vs dysplastic true leukoplakia"
        onReset={() => setCd4Count(140)}
      >
        <label className="flex flex-col gap-1">
          <div className="flex justify-between text-xs font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">
            <span>Host CD4+ T-Lymphocyte Count</span>
            <span className="font-mono-num text-[#1B3A8C] dark:text-[#C9A24B]">{cd4Count} cells/mm³</span>
          </div>
          <input
            type="range"
            min={20}
            max={700}
            step={20}
            value={cd4Count}
            onChange={(e) => {
              setCd4Count(Number(e.target.value));
              onInteract('lec7-2d-4');
            }}
            className="w-full accent-[#1B3A8C] dark:accent-[#C9A24B] cursor-pointer"
          />
        </label>
        <div className="rounded-xl bg-[#FAF8F3] dark:bg-[#13254D] p-3.5 border border-[#E6E8EC] dark:border-[#243B6B] text-xs text-[#0B1F4D] dark:text-[#FAF8F3] space-y-1">
          <div className="font-bold text-[#1B3A8C] dark:text-[#C9A24B]">
            {cd4Count < 200
              ? 'High OHL Probability (CD4 <200): Vertical white corrugations along lateral tongue borders (EBV replication; 2nd most common HIV oral lesion).'
              : 'Higher CD4+ Reserve: OHL typically regresses with effective antiretroviral therapy (ART) or oral antivirals.'}
          </div>
          <p className="opacity-80">Key Distinction: OHL is non-scrapable like true leukoplakia, but carries ZERO malignant potential.</p>
        </div>
      </SandboxFrame>
    </div>
  );
}
