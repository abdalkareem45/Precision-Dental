import { useState } from 'react';
import { SandboxFrame, SegmentedBar } from './components/SandboxPrimitives';

interface Props {
  onInteract: (sandboxId: string) => void;
}

export function Lec02Sandboxes({ onInteract }: Props) {
  // 1. Gait & Facial Asymmetry Triage
  const [examStep, setExamStep] = useState<'gait' | 'wheelchair' | 'scar'>('gait');
  // 2. 10 Skin Colors Decoder
  const [skinColor, setSkinColor] = useState('jaundice');
  const [blanchForce, setBlanchForce] = useState(0);
  // 3. HPA Axis Hypercortisolism Simulator
  const [hpaSource, setHpaSource] = useState<'exogenous' | 'pituitary' | 'adrenal' | 'ectopic'>('exogenous');
  // 4. Kwashiorkor vs Marasmus & Mole ABCDE
  const [malnutrition, setMalnutrition] = useState<'kwashiorkor' | 'marasmus'>('kwashiorkor');

  const skinEntities: Record<string, { label: string; swatch: string; clinical: string }> = {
    jaundice: { label: 'Jaundice (Yellow)', swatch: '#EBD267', clinical: 'Bilirubin buildup in skin & sclera; in infants press forehead/nose tip to blanch & reveal yellow hue; adults: hepatitis, gallstones, tumors.' },
    petechiae: { label: 'Petechiae / Ecchymosis', swatch: '#8B1E3F', clinical: 'Non-blanching bleeding disorders, thrombocytopenia, or anticoagulant therapy.' },
    vitiligo: { label: 'Vitiligo (Depigmented)', swatch: '#FAF8F3', clinical: 'Acquired patchy loss of functional melanocytes creating chalk-white borders.' },
    melasma: { label: 'Melasma / Chloasma', swatch: '#9E6D4E', clinical: 'Pregnancy mask / OCPs / estrogen or sun exposure in men & women across cheeks & forehead.' },
    anemia: { label: 'Anemia Pallor', swatch: '#E8CFC7', clinical: 'Pale mucocutaneous color requiring conjunctival/palmar crease & CBC assessment.' },
    uremia: { label: 'Uremic Frost / Renal', swatch: '#C7B8A1', clinical: 'Pale metallic urochrome retention and white crystalline urea frost on skin surface in renal failure.' },
    bluenevus: { label: 'Blue Nevus (>1 cm Cellular)', swatch: '#1B3A8C', clinical: 'Common (2–10 mm) vs Cellular (>1 cm) deep dermal melanocytic nevus mimicking nodular melanoma.' },
    clubbing: { label: 'Cyanosis & Finger Clubbing', swatch: '#6F7FA8', clinical: 'Cardiorespiratory disease check during general extra-oral greeting.' },
  };

  const hpaDetails = {
    exogenous: { acth: 'Suppressed ↓', cortisol: 'High (Exogenous)', note: 'Most common cause: chronic systemic corticosteroid medication.' },
    pituitary: { acth: 'High ↑↑', cortisol: 'High ↑↑', note: 'Cushing’s disease: pituitary adenoma secreting excess ACTH.' },
    adrenal: { acth: 'Suppressed ↓', cortisol: 'High ↑↑', note: 'Autonomous adrenal tumor producing cortisol directly.' },
    ectopic: { acth: 'Very High ↑↑↑', cortisol: 'High ↑↑', note: 'Ectopic ACTH from lung, pancreas, or thymus tumors.' },
  }[hpaSource];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      {/* 1. Gait & Facial Asymmetry Triage */}
      <SandboxFrame
        indexLabel="1 of 4"
        title="General Gait, Transfer & Facial Scar Charting"
        objectiveHint="Observe general extra-oral cues from clinic entry through frontal symmetry alignment"
        onReset={() => setExamStep('gait')}
      >
        <SegmentedBar
          options={[
            { id: 'gait', label: '1. Gait & Stroke Check' },
            { id: 'wheelchair', label: '2. Wheelchair & Hygiene' },
            { id: 'scar', label: '3. Frontal Scar Charting' },
          ]}
          value={examStep}
          onChange={(id) => {
            setExamStep(id as 'gait' | 'wheelchair' | 'scar');
            onInteract('lec2-2d-1');
          }}
        />
        <div className="rounded-xl bg-[#FAF8F3] dark:bg-[#13254D] p-3.5 border border-[#E6E8EC] dark:border-[#243B6B] space-y-2">
          {examStep === 'gait' && (
            <>
              <div className="text-xs font-bold text-[#1B3A8C] dark:text-[#C9A24B]">Observation on Clinic Entry</div>
              <p className="text-xs text-[#0B1F4D] dark:text-[#FAF8F3]">
                Observe gait for hemiplegia (CVA), Parkinsonian shuffling, or ataxia before seating; assess chair transfer assistance needs.
              </p>
            </>
          )}
          {examStep === 'wheelchair' && (
            <>
              <div className="text-xs font-bold text-[#1B3A8C] dark:text-[#C9A24B]">Functional & Oral Hygiene Impact</div>
              <p className="text-xs text-[#0B1F4D] dark:text-[#FAF8F3]">
                Limited manual dexterity (stroke, arthritis, wheelchair dependence) directly compromises toothbrushing and denture care.
              </p>
            </>
          )}
          {examStep === 'scar' && (
            <>
              <div className="text-xs font-bold text-[#1B3A8C] dark:text-[#C9A24B]">Frontal Symmetry Alignment</div>
              <p className="text-xs text-[#0B1F4D] dark:text-[#FAF8F3]">
                Stand directly in front of the patient. Chart exact dimensions and etiology (surgery, CVA palsy, neoplasm, or drainage fistula scar).
              </p>
            </>
          )}
        </div>
      </SandboxFrame>

      {/* 2. 10 Abnormal Skin Colors & Blanching Decoder */}
      <SandboxFrame
        indexLabel="2 of 4"
        title="Facial Skin Color & Blanch Pressure Decoder"
        objectiveHint="Select a dermatologic hue and press virtual blanch slider to test bilirubin vs vascular/pigment behavior"
        onReset={() => {
          setSkinColor('jaundice');
          setBlanchForce(0);
        }}
      >
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
          {Object.entries(skinEntities).map(([key, val]) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                setSkinColor(key);
                onInteract('lec2-2d-2');
              }}
              className={`min-h-[38px] px-2 py-1 rounded-lg border text-[11px] font-semibold flex items-center gap-1.5 cursor-pointer ${
                skinColor === key
                  ? 'border-[#1B3A8C] dark:border-[#C9A24B] bg-[#1B3A8C]/10 dark:bg-[#C9A24B]/15 text-[#0B1F4D] dark:text-[#FAF8F3]'
                  : 'border-[#E6E8EC] dark:border-[#243B6B] bg-[#FAF8F3] dark:bg-[#13254D] text-[#0B1F4D]/80 dark:text-[#E6E8EC]/80'
              }`}
            >
              <span className="w-3 h-3 rounded-sm border border-black/20 shrink-0" style={{ backgroundColor: val.swatch }} />
              <span className="truncate">{val.label.split(' ')[0]}</span>
            </button>
          ))}
        </div>

        <label className="flex flex-col gap-1">
          <div className="flex justify-between text-xs font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">
            <span>Fingertip Blanch Test Pressure</span>
            <span className="font-mono-num text-[#1B3A8C] dark:text-[#C9A24B]">{blanchForce}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={blanchForce}
            onChange={(e) => {
              setBlanchForce(Number(e.target.value));
              onInteract('lec2-2d-2');
            }}
            className="w-full accent-[#1B3A8C] dark:accent-[#C9A24B] cursor-pointer"
          />
        </label>

        <div className="rounded-xl bg-[#FAF8F3] dark:bg-[#13254D] p-3 border border-[#E6E8EC] dark:border-[#243B6B] flex items-center gap-3">
          <div
            className="w-12 h-12 rounded-xl border border-black/15 shrink-0 transition-all"
            style={{
              backgroundColor: skinEntities[skinColor].swatch,
              opacity: skinColor === 'petechiae' ? 1 : Math.max(0.55, 1 - (blanchForce / 100) * 0.35),
            }}
          />
          <div className="text-xs text-[#0B1F4D] dark:text-[#FAF8F3]">
            <div className="font-bold">{skinEntities[skinColor].label}</div>
            <p className="mt-0.5 text-[#0B1F4D]/80 dark:text-[#E6E8EC]/80">{skinEntities[skinColor].clinical}</p>
          </div>
        </div>
      </SandboxFrame>

      {/* 3. HPA Axis Hypercortisolism Simulator */}
      <SandboxFrame
        indexLabel="3 of 4"
        title="HPA Axis & Cushingoid Moon Facies Etiology"
        objectiveHint="Switch source of hypercortisolism to trace ACTH feedback and moon facies development"
        onReset={() => setHpaSource('exogenous')}
      >
        <SegmentedBar
          options={[
            { id: 'exogenous', label: 'Chronic Steroids' },
            { id: 'pituitary', label: 'Pituitary ACTH' },
            { id: 'adrenal', label: 'Adrenal Tumor' },
            { id: 'ectopic', label: 'Ectopic Tumor' },
          ]}
          value={hpaSource}
          onChange={(id) => {
            setHpaSource(id as 'exogenous' | 'pituitary' | 'adrenal' | 'ectopic');
            onInteract('lec2-2d-3');
          }}
        />
        <div className="grid grid-cols-2 gap-3 rounded-xl bg-[#FAF8F3] dark:bg-[#13254D] p-3 border border-[#E6E8EC] dark:border-[#243B6B]">
          <div>
            <div className="text-[10px] font-bold uppercase text-[#0B1F4D]/60 dark:text-[#E6E8EC]/60">Plasma ACTH</div>
            <div className="text-sm font-bold font-mono-num text-[#1B3A8C] dark:text-[#C9A24B] mt-0.5">{hpaDetails.acth}</div>
          </div>
          <div>
            <div className="text-[10px] font-bold uppercase text-[#0B1F4D]/60 dark:text-[#E6E8EC]/60">Systemic Cortisol</div>
            <div className="text-sm font-bold font-mono-num text-rose-700 dark:text-rose-400 mt-0.5">{hpaDetails.cortisol}</div>
          </div>
          <p className="col-span-2 text-xs text-[#0B1F4D] dark:text-[#FAF8F3] pt-1 border-t border-[#E6E8EC] dark:border-[#243B6B]">
            {hpaDetails.note} Fat redistribution creates Moon Facies (ears hidden from front).
          </p>
        </div>
      </SandboxFrame>

      {/* 4. Malnutrition & Mole Warning Checker */}
      <SandboxFrame
        indexLabel="4 of 4"
        title="Kwashiorkor vs Marasmus & Melanoma Warning Signs"
        objectiveHint="Compare protein-energy malnutrition facial phenotypes and extra-oral mole changes"
        onReset={() => setMalnutrition('kwashiorkor')}
      >
        <SegmentedBar
          options={[
            { id: 'kwashiorkor', label: 'Kwashiorkor (Edematous)' },
            { id: 'marasmus', label: 'Marasmus (Emaciated)' },
          ]}
          value={malnutrition}
          onChange={(id) => {
            setMalnutrition(id as 'kwashiorkor' | 'marasmus');
            onInteract('lec2-2d-4');
          }}
        />
        <div className="rounded-xl bg-[#FAF8F3] dark:bg-[#13254D] p-3.5 border border-[#E6E8EC] dark:border-[#243B6B] space-y-2 text-xs">
          {malnutrition === 'kwashiorkor' ? (
            <p className="text-[#0B1F4D] dark:text-[#FAF8F3]">
              <strong>Kwashiorkor:</strong> Severe protein deficiency with generalized edema, moon-like puffy face, scaly skin desquamation, and hair depigmentation.
            </p>
          ) : (
            <p className="text-[#0B1F4D] dark:text-[#FAF8F3]">
              <strong>Marasmus:</strong> Total caloric wasting with loss of subcutaneous fat, sunken cheeks/Hippocratic facial wasting, and prominent ribs/zygoma.
            </p>
          )}
          <div className="pt-2 border-t border-[#E6E8EC] dark:border-[#243B6B] text-[#1B3A8C] dark:text-[#C9A24B] font-semibold">
            Mole / Red Spot Alert: Screen extra-oral skin for rapid size/color/border changes, oozing, bleeding, or non-healing scaly patches (BCC/Melanoma).
          </div>
        </div>
      </SandboxFrame>
    </div>
  );
}
