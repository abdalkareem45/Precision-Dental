import { useState } from 'react';
import { SandboxFrame, SegmentedBar } from './components/SandboxPrimitives';

interface Props {
  onInteract: (sandboxId: string) => void;
}

export function Lec08Sandboxes({ onInteract }: Props) {
  const [causeIdentified, setCauseIdentified] = useState<'yes' | 'no'>('yes');
  const [responseAfter2Wks, setResponseAfter2Wks] = useState<'resolved' | 'persistent'>('persistent');
  const [opmdPick, setOpmdPick] = useState<'erythroplakia' | 'leukoplakia' | 'pvl' | 'osmf' | 'olp' | 'wsn'>('erythroplakia');
  const [olpStep, setOlpStep] = useState<'1st' | 'alt' | '2nd' | '3rd'>('1st');
  const [diffPick, setDiffPick] = useState<'olp' | 'lupus' | 'mmp' | 'leukoedema'>('lupus');

  const opmdStats = {
    erythroplakia: { prev: '0.02–0.1%', rate: '91% invasive CA/CIS at biopsy', note: 'Fiery red velvety plaque; highest malignant potential; reverse chutta smoking risk.' },
    leukoplakia: { prev: '1.5–2.6%', rate: '~20% over 30 years (>200 mm² worse)', note: 'Diagnosis of exclusion; non-homogeneous/speckled carries markedly higher dysplasia than homogeneous.' },
    pvl: { prev: 'Rare elderly women', rate: 'Relentless progression → Verrucous CA / SCC', note: 'Proliferative Verrucous Leukoplakia favors lower gingiva, spreads & recurs despite excision.' },
    osmf: { prev: 'Betel/Areca regions', rate: '~0.7–1.3%/yr (~8% over 10 yrs)', note: 'Arecoline upregulates Type I collagen & downregulates collagenase → marble mucosa & trismus.' },
    olp: { prev: '0.5–2.2% (mean age 53)', rate: '0.03–1.3% malignant transformation', note: 'Chronic CD8+ mucocutaneous inflammation; monitor erosive/ulcerative variants long-term.' },
    wsn: { prev: '<1 in 200,000', rate: '0% (Benign)', note: 'White Sponge Nevus: autosomal dominant Keratin 4 & Keratin 13 mutation; corrugated spongy plaques.' },
  }[opmdPick];

  const olpTx = {
    '1st': '1st-Line Topical Corticosteroids: Clobetasol 0.05%, Betamethasone, Dexamethasone mouthwash, or Triamcinolone + prophylactic antifungal (prevent candidiasis).',
    alt: 'Alternative Topical Calcineurin Inhibitors: Tacrolimus 0.1%, Pimecrolimus, or Cyclosporine rinse for steroid-refractory localized lesions.',
    '2nd': '2nd-Line Systemic / Intralesional: Oral Prednisolone 0.5–1 mg/kg short taper or intralesional triamcinolone injections.',
    '3rd': '3rd-Line Systemic Immunosuppressants: Mycophenolate mofetil (MMF), Azathioprine, or Cyclosporine (plus screen HCV & thyroid; check OLDE drugs/OLCR amalgam).',
  }[olpStep];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      {/* 1. PMD 2-4 Week Cause-Elimination & Biopsy Flowchart */}
      <SandboxFrame
        indexLabel="1 of 4"
        title="PMD 2–4 Week Cause-Elimination & Biopsy Flowchart"
        objectiveHint="Step through the clinical decision pathway for suspicious white or red lesions"
        onReset={() => {
          setCauseIdentified('yes');
          setResponseAfter2Wks('persistent');
        }}
      >
        <div className="space-y-2.5 text-xs">
          <div className="font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">Step 1: Obvious local mechanical/tobacco cause present?</div>
          <SegmentedBar
            options={[
              { id: 'yes', label: 'Yes (Remove Cause & Wait 2–4 Wks)' },
              { id: 'no', label: 'No Obvious Cause' },
            ]}
            value={causeIdentified}
            onChange={(id) => {
              setCauseIdentified(id as 'yes' | 'no');
              onInteract('lec8-2d-1');
            }}
          />

          {causeIdentified === 'yes' && (
            <>
              <div className="font-semibold text-[#0B1F4D] dark:text-[#FAF8F3] pt-1">Step 2: Response at 2–4 week reassessment?</div>
              <SegmentedBar
                options={[
                  { id: 'resolved', label: 'Good Response / Healing' },
                  { id: 'persistent', label: 'No / Incomplete Response' },
                ]}
                value={responseAfter2Wks}
                onChange={(id) => {
                  setResponseAfter2Wks(id as 'resolved' | 'persistent');
                  onInteract('lec8-2d-1');
                }}
              />
            </>
          )}

          <div className="rounded-xl bg-[#FAF8F3] dark:bg-[#13254D] p-3.5 border border-[#E6E8EC] dark:border-[#243B6B]">
            <div className={`font-bold ${causeIdentified === 'no' || responseAfter2Wks === 'persistent' ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-700 dark:text-emerald-400'}`}>
              {causeIdentified === 'no'
                ? 'ACTION: Immediate Incisional Biopsy + Histopathology (do not delay red/non-homogeneous lesions).'
                : responseAfter2Wks === 'persistent'
                  ? 'ACTION: Mandatory Biopsy at 2–4 Weeks + 3-mo / 6-mo / 5-yr surveillance if dysplasia.'
                  : 'ACTION: Confirms frictional/reactive keratosis; reinforce tobacco/trauma cessation & routine follow-up.'}
            </div>
          </div>
        </div>
      </SandboxFrame>

      {/* 2. Malignant Transformation Risk Meter */}
      <SandboxFrame
        indexLabel="2 of 4"
        title="OPMD Prevalence & Malignant Transformation Meter"
        objectiveHint="Compare Erythroplakia, Leukoplakia (>200 mm²), PVL, OSMF, OLP, and White Sponge Nevus"
        onReset={() => setOpmdPick('erythroplakia')}
      >
        <SegmentedBar
          options={[
            { id: 'erythroplakia', label: 'Erythroplakia' },
            { id: 'leukoplakia', label: 'Leukoplakia' },
            { id: 'pvl', label: 'PVL' },
            { id: 'osmf', label: 'OSMF' },
            { id: 'olp', label: 'OLP' },
            { id: 'wsn', label: 'White Sponge Nevus' },
          ]}
          value={opmdPick}
          onChange={(id) => {
            setOpmdPick(id as typeof opmdPick);
            onInteract('lec8-2d-2');
          }}
        />
        <div className="rounded-xl bg-[#FAF8F3] dark:bg-[#13254D] p-3.5 border border-[#E6E8EC] dark:border-[#243B6B] text-xs space-y-1.5">
          <div className="flex justify-between font-mono-num">
            <span className="text-[#0B1F4D]/70 dark:text-[#E6E8EC]/70">Prevalence: <strong>{opmdStats.prev}</strong></span>
            <span className="font-bold text-[#1B3A8C] dark:text-[#C9A24B]">{opmdStats.rate}</span>
          </div>
          <p className="text-[#0B1F4D] dark:text-[#FAF8F3]">{opmdStats.note}</p>
        </div>
      </SandboxFrame>

      {/* 3. OLP Stepwise Management Algorithm */}
      <SandboxFrame
        indexLabel="3 of 4"
        title="OLP Stepwise Treatment Algorithm (Fig 4-43)"
        objectiveHint="Step through 1st-line topical steroids, calcineurin alternatives, systemic steroids, and 3rd-line immunosuppressants"
        onReset={() => setOlpStep('1st')}
      >
        <SegmentedBar
          options={[
            { id: '1st', label: '1st Line (Topical)' },
            { id: 'alt', label: 'Alt (Calcineurin)' },
            { id: '2nd', label: '2nd Line (Prednisolone)' },
            { id: '3rd', label: '3rd Line (MMF / AZA)' },
          ]}
          value={olpStep}
          onChange={(id) => {
            setOlpStep(id as typeof olpStep);
            onInteract('lec8-2d-3');
          }}
        />
        <div className="rounded-xl bg-[#FAF8F3] dark:bg-[#13254D] p-3.5 border border-[#E6E8EC] dark:border-[#243B6B] text-xs text-[#0B1F4D] dark:text-[#FAF8F3] space-y-1.5">
          <p>{olpTx}</p>
          <p className="text-[11px] text-[#1B3A8C] dark:text-[#C9A24B] font-semibold">
            Extra-Oral Check: 15% cutaneous flexor wrists/ankles (Koebner phenomenon) · 20–25% women Vulvovaginal-Gingival syndrome · OLDE drug withdrawal vs OLCR amalgam replacement.
          </p>
        </div>
      </SandboxFrame>

      {/* 4. OLP vs DLE/SLE vs MMP vs Leukoedema Diagnostic Lab */}
      <SandboxFrame
        indexLabel="4 of 4"
        title="OLP vs Lupus (SLE/DLE) vs MMP vs Leukoedema Lab"
        objectiveHint="Compare DIF patterns, ACR lupus markers, and bedside stretch differentiation"
        onReset={() => setDiffPick('lupus')}
      >
        <SegmentedBar
          options={[
            { id: 'lupus', label: 'SLE / DLE' },
            { id: 'olp', label: 'OLP' },
            { id: 'mmp', label: 'MMP (Pemphigoid)' },
            { id: 'leukoedema', label: 'Leukoedema' },
          ]}
          value={diffPick}
          onChange={(id) => {
            setDiffPick(id as typeof diffPick);
            onInteract('lec8-2d-4');
          }}
        />
        <div className="rounded-xl bg-[#FAF8F3] dark:bg-[#13254D] p-3.5 border border-[#E6E8EC] dark:border-[#243B6B] text-xs text-[#0B1F4D] dark:text-[#FAF8F3]">
          {diffPick === 'lupus' && 'Lupus Erythematosus (80% women ages 20–40; >80 drugs incl. hydralazine/procainamide/isoniazid): Asymmetric radiating white striae around central palatal/buccal erythema; ACR ≥4 criteria; anti-dsDNA/anti-Smith; Lupus Band Test IgM/IgG/IgA/C3; slower steroid response than OLP.'}
          {diffPick === 'olp' && 'OLP: Bilateral symmetric Wickham striae; DIF shows shaggy fibrinogen band at basement membrane zone + colloid bodies (IgM).'}
          {diffPick === 'mmp' && 'Mucous Membrane Pemphigoid: Desquamative gingivitis with positive Nikolsky sign; DIF shows smooth linear IgG/C3 along BMZ.'}
          {diffPick === 'leukoedema' && 'Leukoedema (50% Caucasians): Milky-white opalescence that DISAPPEARS on gentle cheek stretching — zero malignant risk.'}
        </div>
      </SandboxFrame>
    </div>
  );
}
