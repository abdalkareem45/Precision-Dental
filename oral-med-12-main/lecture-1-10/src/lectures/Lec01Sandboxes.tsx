import { useState } from 'react';
import { SandboxFrame, SegmentedBar } from './components/SandboxPrimitives';

interface Props {
  onInteract: (sandboxId: string) => void;
}

export function Lec01Sandboxes({ onInteract }: Props) {
  // 2D Sandbox 1: Consultation Question Classifier & Dialogue Branching
  const [questionType, setQuestionType] = useState<'open' | 'options' | 'leading'>('open');
  // 2D Sandbox 2: HPC 8-Dimension Wheel
  const [hpcIdx, setHpcIdx] = useState(0);
  const [severity, setSeverity] = useState(6);
  // 2D Sandbox 3: 3-Generation Mendelian Pedigree Simulator
  const [inheritanceMode, setInheritanceMode] = useState<'AD' | 'AR'>('AD');
  const [carrierToggle, setCarrierToggle] = useState(true);
  // 2D Sandbox 4: Immunosuppressant & Social Marker Matrix
  const [selectedDrug, setSelectedDrug] = useState('cyclosporine');

  const questionData = {
    open: {
      prompt: '"Tell me in your own words what brought you in today and how your mouth feels."',
      patientReply: '"I get burning red patches on both cheeks when I eat spicy food, and sometimes my gums bleed when brushing."',
      verdict: 'Gold Standard · Unbiased clinical narrative without clinician suggestion.',
      tone: 'text-emerald-700 dark:text-emerald-400',
    },
    options: {
      prompt: '"Does the discomfort feel sharp, burning, dull, or throbbing—or something else?"',
      patientReply: '"Mostly burning rather than throbbing, especially along the inner cheek."',
      verdict: 'Useful Follow-Up · Narrows character neutrally without using medical jargon.',
      tone: 'text-[#1B3A8C] dark:text-[#C9A24B]',
    },
    leading: {
      prompt: '"Is it like an electrical stimulation when you touch a trigger area on your cheek?"',
      patientReply: '"Um... maybe? Yes, sometimes it feels electric I suppose."',
      verdict: 'Avoid Leading Jargon · Clinician suggestion risks misdiagnosing mucosal disease as trigeminal neuralgia.',
      tone: 'text-rose-700 dark:text-rose-400',
    },
  }[questionType];

  const hpcDims = [
    { key: 'Site', detail: 'Exact intraoral/extraoral anatomic location (e.g., posterior buccal mucosa vs lip).' },
    { key: 'Onset', detail: 'Sudden vs gradual onset; first episode or recurrent pattern.' },
    { key: 'Character', detail: 'Burning, throbbing, lancinating, dull ache, or painless swelling.' },
    { key: 'Radiation', detail: 'Does pain spread to ear, temple, neck, or cross the midline?' },
    { key: 'Associations', detail: 'Fever, dysphagia, skin rash, dry eyes, or weight change.' },
    { key: 'Time Course', detail: 'Duration (hours/days vs months), diurnal variation, frequency.' },
    { key: 'Exacerbating', detail: 'Triggers: spicy/acidic foods, light touch, stress, UV, chewing.' },
    { key: 'Severity', detail: `Quantified on 1–10 pain scale (Current patient rating: ${severity}/10).` },
  ];

  const drugs: Record<string, { name: string; mechanism: string; oralNote: string }> = {
    cyclosporine: {
      name: 'Cyclosporine',
      mechanism: 'Calcineurin inhibitor suppressing T-cell IL-2 transcription',
      oralNote: 'Classic oral side effect: gingival overgrowth (hyperplasia), hypertension, nephrotoxicity.',
    },
    steroids: {
      name: 'Corticosteroids (Prednisolone / Topical)',
      mechanism: 'Broad anti-inflammatory & immune suppression',
      oralNote: 'Watch for oral candidiasis, adrenal suppression, Moon facies, delayed wound healing.',
    },
    colchicine: {
      name: 'Colchicine',
      mechanism: 'Inhibits microtubule polymerization & neutrophil migration',
      oralNote: 'Used in Behçet’s disease / recurrent aphthae; monitor GI distress & marrow suppression.',
    },
    azathioprine: {
      name: 'Azathioprine (Imuran)',
      mechanism: 'Purine analog inhibiting DNA synthesis in proliferating lymphocytes',
      oralNote: 'Steroid-sparing agent for pemphigus/OLP; monitor CBC, LFTs, infection/malignancy risk.',
    },
    dapsone: {
      name: 'Dapsone',
      mechanism: 'Sulfone inhibiting neutrophil myeloperoxidase & folate pathway',
      oralNote: 'Used in mucous membrane pemphigoid; screen G6PD deficiency to avoid hemolysis.',
    },
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      {/* 1. Consultation Question Classifier */}
      <SandboxFrame
        indexLabel="1 of 4"
        title="Consultation Question Classifier & Dialogue"
        objectiveHint="Test how Open, Option-Guided, and Leading questions alter patient history accuracy"
        onReset={() => setQuestionType('open')}
      >
        <SegmentedBar
          options={[
            { id: 'open', label: 'Open (Gold Std)' },
            { id: 'options', label: 'Neutral Options' },
            { id: 'leading', label: 'Leading (Avoid)' },
          ]}
          value={questionType}
          onChange={(id) => {
            setQuestionType(id as 'open' | 'options' | 'leading');
            onInteract('lec1-2d-1');
          }}
        />
        <div className="rounded-xl bg-[#FAF8F3] dark:bg-[#13254D] p-3.5 border border-[#E6E8EC] dark:border-[#243B6B] space-y-2.5">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#1B3A8C] dark:text-[#C9A24B]">Clinician Prompt</div>
            <p className="text-xs font-semibold text-[#0B1F4D] dark:text-[#FAF8F3] mt-0.5">{questionData.prompt}</p>
          </div>
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#0B1F4D]/60 dark:text-[#E6E8EC]/60">Patient Response</div>
            <p className="text-xs italic text-[#0B1F4D]/85 dark:text-[#E6E8EC]/85 mt-0.5">{questionData.patientReply}</p>
          </div>
          <div className={`text-xs font-bold pt-1 border-t border-[#E6E8EC] dark:border-[#243B6B] ${questionData.tone}`}>
            {questionData.verdict}
          </div>
        </div>
      </SandboxFrame>

      {/* 2. HPC 8-Dimension Wheel */}
      <SandboxFrame
        indexLabel="2 of 4"
        title="HPC 8-Dimension Wheel & Pain Severity Scale"
        objectiveHint="Click any radial dimension around History of Presenting Complaint and adjust 1–10 pain intensity"
        onReset={() => {
          setHpcIdx(0);
          setSeverity(6);
        }}
      >
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
          {hpcDims.map((d, i) => (
            <button
              key={d.key}
              type="button"
              onClick={() => {
                setHpcIdx(i);
                onInteract('lec1-2d-2');
              }}
              className={`min-h-[36px] px-2 py-1.5 rounded-lg text-xs font-semibold cursor-pointer border transition-colors ${
                hpcIdx === i
                  ? 'bg-[#1B3A8C] text-white border-[#1B3A8C] dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                  : 'bg-[#FAF8F3] dark:bg-[#13254D] text-[#0B1F4D] dark:text-[#E6E8EC] border-[#E6E8EC] dark:border-[#243B6B]'
              }`}
            >
              {d.key}
            </button>
          ))}
        </div>

        <label className="flex flex-col gap-1">
          <div className="flex justify-between text-xs font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">
            <span>Severity Scale (1–10)</span>
            <span className="font-mono-num text-[#1B3A8C] dark:text-[#C9A24B]">{severity} / 10</span>
          </div>
          <input
            type="range"
            min={1}
            max={10}
            value={severity}
            onChange={(e) => {
              setSeverity(Number(e.target.value));
              onInteract('lec1-2d-2');
            }}
            className="w-full accent-[#1B3A8C] dark:accent-[#C9A24B] cursor-pointer"
          />
        </label>

        <div className="rounded-xl bg-[#FAF8F3] dark:bg-[#13254D] p-3 border border-[#E6E8EC] dark:border-[#243B6B]">
          <div className="text-xs font-bold text-[#1B3A8C] dark:text-[#C9A24B]">{hpcDims[hpcIdx].key}</div>
          <p className="text-xs text-[#0B1F4D] dark:text-[#FAF8F3] mt-1">{hpcDims[hpcIdx].detail}</p>
        </div>
      </SandboxFrame>

      {/* 3. 3-Generation Mendelian Pedigree Simulator */}
      <SandboxFrame
        indexLabel="3 of 4"
        title="3-Generation Family Pedigree Simulator"
        objectiveHint="Compare Autosomal Dominant (50% transmission, Marfan/NF1/Huntington) vs Autosomal Recessive (Sickle Cell/α-Thalassemia)"
        onReset={() => {
          setInheritanceMode('AD');
          setCarrierToggle(true);
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <SegmentedBar
            options={[
              { id: 'AD', label: 'Autosomal Dominant (50%)' },
              { id: 'AR', label: 'Autosomal Recessive (25%)' },
            ]}
            value={inheritanceMode}
            onChange={(id) => {
              setInheritanceMode(id as 'AD' | 'AR');
              onInteract('lec1-2d-3');
            }}
          />
          <button
            type="button"
            onClick={() => {
              setCarrierToggle((v) => !v);
              onInteract('lec1-2d-3');
            }}
            className="min-h-[34px] px-2.5 rounded-lg border border-[#E6E8EC] dark:border-[#243B6B] text-xs font-semibold text-[#0B1F4D] dark:text-[#FAF8F3] cursor-pointer"
          >
            {carrierToggle ? 'Both Parents Carrier/Affected' : 'One Parent Affected/Carrier'}
          </button>
        </div>

        {/* SVG 3-Generation Pedigree Chart */}
        <svg viewBox="0 0 360 140" className="w-full h-36 rounded-xl bg-[#FAF8F3] dark:bg-[#13254D] border border-[#E6E8EC] dark:border-[#243B6B]" aria-label="3-generation genetic pedigree diagram">
          {/* Gen I */}
          <rect x="70" y="14" width="22" height="22" fill={inheritanceMode === 'AD' ? '#1B3A8C' : '#E6E8EC'} stroke="#0B1F4D" strokeWidth="2" />
          <circle cx="145" cy="25" r="11" fill="#FAF8F3" stroke="#0B1F4D" strokeWidth="2" />
          <line x1="92" y1="25" x2="134" y2="25" stroke="#C9A24B" strokeWidth="2" />
          <line x1="113" y1="25" x2="113" y2="54" stroke="#C9A24B" strokeWidth="2" />
          <text x="15" y="29" fontSize="10" fontWeight="700" fill="#C9A24B">GEN I</text>

          {/* Gen II Parents */}
          <rect x="102" y="54" width="22" height="22" fill={inheritanceMode === 'AD' ? '#1B3A8C' : '#C9A24B'} stroke="#0B1F4D" strokeWidth="2" />
          <circle cx="215" cy="65" r="11" fill={carrierToggle ? (inheritanceMode === 'AR' ? '#C9A24B' : '#1B3A8C') : '#FAF8F3'} stroke="#0B1F4D" strokeWidth="2" />
          <line x1="124" y1="65" x2="204" y2="65" stroke="#C9A24B" strokeWidth="2" />
          <line x1="164" y1="65" x2="164" y2="95" stroke="#C9A24B" strokeWidth="2" />
          <line x1="90" y1="95" x2="240" y2="95" stroke="#C9A24B" strokeWidth="2" />
          <text x="15" y="69" fontSize="10" fontWeight="700" fill="#C9A24B">GEN II</text>

          {/* Gen III Offspring (4 siblings) */}
          {[90, 140, 190, 240].map((xPos, idx) => {
            const affected =
              inheritanceMode === 'AD'
                ? carrierToggle
                  ? idx < 3
                  : idx < 2
                : carrierToggle && idx === 0;
            const carrier = inheritanceMode === 'AR' && ((carrierToggle && (idx === 1 || idx === 2)) || (!carrierToggle && idx < 2));
            return (
              <g key={xPos}>
                <line x1={xPos} y1="95" x2={xPos} y2="106" stroke="#C9A24B" strokeWidth="2" />
                {idx % 2 === 0 ? (
                  <rect x={xPos - 10} y="106" width="20" height="20" fill={affected ? '#1B3A8C' : carrier ? '#C9A24B' : '#FAF8F3'} stroke="#0B1F4D" strokeWidth="2" />
                ) : (
                  <circle cx={xPos} cy="116" r="10" fill={affected ? '#1B3A8C' : carrier ? '#C9A24B' : '#FAF8F3'} stroke="#0B1F4D" strokeWidth="2" />
                )}
              </g>
            );
          })}
          <text x="15" y="120" fontSize="10" fontWeight="700" fill="#C9A24B">GEN III</text>
          <text x="268" y="30" fontSize="9" fill="#64748B">Blue = Affected</text>
          <text x="268" y="44" fontSize="9" fill="#C9A24B">Gold = Carrier</text>
        </svg>

        <p className="text-xs text-[#0B1F4D]/80 dark:text-[#E6E8EC]/80">
          {inheritanceMode === 'AD'
            ? 'Autosomal Dominant (Marfan syndrome, NF1, Huntington, Myotonic dystrophy, HCM): Every generation affected; 50% transmission per heterozygous parent.'
            : 'Autosomal Recessive (Sickle cell anemia, α-Thalassemia): Parents typically asymptomatic carriers; 25% affected offspring when both carry variant.'}
        </p>
      </SandboxFrame>

      {/* 4. Immunosuppressants & Social History Matrix */}
      <SandboxFrame
        indexLabel="4 of 4"
        title="Oral Immunosuppressants & Social History Markers"
        objectiveHint="Select an oral medicine immunosuppressant to inspect mechanism and oral adverse effects"
        onReset={() => setSelectedDrug('cyclosporine')}
      >
        <SegmentedBar
          options={[
            { id: 'cyclosporine', label: 'Cyclosporine' },
            { id: 'steroids', label: 'Steroids' },
            { id: 'colchicine', label: 'Colchicine' },
            { id: 'azathioprine', label: 'Azathioprine' },
            { id: 'dapsone', label: 'Dapsone' },
          ]}
          value={selectedDrug}
          onChange={(id) => {
            setSelectedDrug(id);
            onInteract('lec1-2d-4');
          }}
        />
        <div className="rounded-xl bg-[#FAF8F3] dark:bg-[#13254D] p-3.5 border border-[#E6E8EC] dark:border-[#243B6B] space-y-1.5">
          <div className="text-xs font-bold text-[#1B3A8C] dark:text-[#C9A24B]">{drugs[selectedDrug].name}</div>
          <div className="text-xs text-[#0B1F4D]/75 dark:text-[#E6E8EC]/75">{drugs[selectedDrug].mechanism}</div>
          <div className="text-xs font-semibold text-[#0B1F4D] dark:text-[#FAF8F3] pt-1">{drugs[selectedDrug].oralNote}</div>
        </div>
        <div className="text-[11px] text-[#0B1F4D]/70 dark:text-[#E6E8EC]/70">
          Social History Cue: Smoking drives leukoplakia & nicotinic stomatitis; chronic alcohol raises MCV (even with normal B12/folate) and LFTs.
        </div>
      </SandboxFrame>
    </div>
  );
}
