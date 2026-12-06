import { useState } from 'react';
import { SandboxFrame, SegmentedBar } from './components/SandboxPrimitives';

interface Props {
  onInteract: (sandboxId: string) => void;
}

export function Lec04Sandboxes({ onInteract }: Props) {
  const [proptosis, setProptosis] = useState<'normal' | 'graves' | 'tumor' | 'enophthalmos'>('graves');
  const [scleraHue, setScleraHue] = useState<'white' | 'yellow' | 'blue'>('blue');
  const [pattern, setPattern] = useState<'annular' | 'agminate' | 'arciform' | 'discoid'>('annular');
  const [glandTest, setGlandTest] = useState<'serous' | 'sialadenitis' | 'sialolithiasis' | 'cn7'>('sialolithiasis');

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      {/* 1. Naffziger Exophthalmos & Sclera Inspector */}
      <SandboxFrame
        indexLabel="1 of 4"
        title="Naffziger Superciliary Sightline & Ocular-Systemic Inspector"
        objectiveHint="Look down over the superciliary ridges from behind the seated patient to evaluate globe protrusion"
        onReset={() => {
          setProptosis('graves');
          setScleraHue('blue');
        }}
      >
        <SegmentedBar
          options={[
            { id: 'normal', label: 'Normal Globe' },
            { id: 'graves', label: 'Bilateral (Graves)' },
            { id: 'tumor', label: 'Unilateral (Tumor)' },
            { id: 'enophthalmos', label: 'Enophthalmos' },
          ]}
          value={proptosis}
          onChange={(id) => {
            setProptosis(id as typeof proptosis);
            onInteract('lec4-2d-1');
          }}
        />

        {/* Top-Down Naffziger View SVG */}
        <svg viewBox="0 0 320 96" className="w-full h-24 rounded-xl bg-[#FAF8F3] dark:bg-[#13254D] border border-[#E6E8EC] dark:border-[#243B6B]" aria-label="Naffziger top-down superciliary ridge view">
          <path d="M55 58 Q160 36 265 58" fill="none" stroke="#C9A24B" strokeWidth="3" strokeDasharray="4 3" />
          <text x="115" y="18" fontSize="9" fontWeight="700" fill="#1B3A8C">Superciliary Ridge Sightline (Top-Down)</text>
          {/* Left Eye */}
          <circle
            cx="112"
            cy={proptosis === 'graves' || proptosis === 'tumor' ? 36 : proptosis === 'enophthalmos' ? 66 : 54}
            r="15"
            fill={scleraHue === 'yellow' ? '#FDE047' : scleraHue === 'blue' ? '#93C5FD' : '#FFFFFF'}
            stroke="#0B1F4D"
            strokeWidth="2"
          />
          <circle
            cx="112"
            cy={proptosis === 'graves' || proptosis === 'tumor' ? 30 : proptosis === 'enophthalmos' ? 60 : 48}
            r="5"
            fill="#1B3A8C"
          />
          {/* Right Eye */}
          <circle
            cx="208"
            cy={proptosis === 'graves' ? 36 : proptosis === 'enophthalmos' ? 66 : 54}
            r="15"
            fill={scleraHue === 'yellow' ? '#FDE047' : scleraHue === 'blue' ? '#93C5FD' : '#FFFFFF'}
            stroke="#0B1F4D"
            strokeWidth="2"
          />
          <circle
            cx="208"
            cy={proptosis === 'graves' ? 30 : proptosis === 'enophthalmos' ? 60 : 48}
            r="5"
            fill="#1B3A8C"
          />
        </svg>

        <SegmentedBar
          options={[
            { id: 'white', label: 'White Sclera' },
            { id: 'yellow', label: 'Yellow (Jaundice)' },
            { id: 'blue', label: 'Blue (Osteogenesis Imp.)' },
          ]}
          value={scleraHue}
          onChange={(id) => {
            setScleraHue(id as typeof scleraHue);
            onInteract('lec4-2d-1');
          }}
        />
      </SandboxFrame>

      {/* 2. Lesion Configuration Board */}
      <SandboxFrame
        indexLabel="2 of 4"
        title="Dermatologic Configuration & Pattern Board"
        objectiveHint="Inspect spatial arrangements: Annular, Agminate, Arciform, and Discoid/Nummular"
        onReset={() => setPattern('annular')}
      >
        <SegmentedBar
          options={[
            { id: 'annular', label: 'Annular / Circinate' },
            { id: 'agminate', label: 'Agminate' },
            { id: 'arciform', label: 'Arciform' },
            { id: 'discoid', label: 'Discoid / Nummular' },
          ]}
          value={pattern}
          onChange={(id) => {
            setPattern(id as typeof pattern);
            onInteract('lec4-2d-2');
          }}
        />
        <div className="flex items-center gap-4 rounded-xl bg-[#FAF8F3] dark:bg-[#13254D] p-3.5 border border-[#E6E8EC] dark:border-[#243B6B]">
          <svg viewBox="0 0 80 80" className="w-16 h-16 shrink-0" aria-hidden="true">
            {pattern === 'annular' && <circle cx="40" cy="40" r="24" fill="none" stroke="#B82030" strokeWidth="7" />}
            {pattern === 'agminate' && (
              <g fill="#B82030">
                <circle cx="30" cy="30" r="7" />
                <circle cx="48" cy="28" r="7" />
                <circle cx="38" cy="44" r="7" />
                <circle cx="52" cy="48" r="7" />
              </g>
            )}
            {pattern === 'arciform' && <path d="M16 54 Q40 14 64 54" fill="none" stroke="#B82030" strokeWidth="7" strokeLinecap="round" />}
            {pattern === 'discoid' && <circle cx="40" cy="40" r="24" fill="#B82030" />}
          </svg>
          <div className="text-xs text-[#0B1F4D] dark:text-[#FAF8F3]">
            {pattern === 'annular' && 'Ring-shaped clearing center (e.g., erythema migrans, tinea, or annular lichen planus).'}
            {pattern === 'agminate' && 'Clustered/grouped lesions (classic for herpes simplex/zoster crops).'}
            {pattern === 'arciform' && 'Curved incomplete arc configuration.'}
            {pattern === 'discoid' && 'Coin-shaped well-demarcated solid circular plaques (discoid eczema / DLE).'}
          </div>
        </div>
      </SandboxFrame>

      {/* 3. Bimanual Salivary Gland & Duct Simulator */}
      <SandboxFrame
        indexLabel="3 of 4"
        title="Bimanual Salivary Gland & Duct Milking Simulator"
        objectiveHint="Test Stensen & Wharton duct expression across normal, sialadenitis, stone obstruction & CN VII malignancy risk"
        onReset={() => setGlandTest('sialolithiasis')}
      >
        <SegmentedBar
          options={[
            { id: 'serous', label: 'Normal Serous' },
            { id: 'sialadenitis', label: 'Purulent Sialadenitis' },
            { id: 'sialolithiasis', label: 'Sialolithiasis (Stone)' },
            { id: 'cn7', label: 'Parotid + CN VII Palsy' },
          ]}
          value={glandTest}
          onChange={(id) => {
            setGlandTest(id as typeof glandTest);
            onInteract('lec4-2d-3');
          }}
        />
        <div className="rounded-xl bg-[#FAF8F3] dark:bg-[#13254D] p-3.5 border border-[#E6E8EC] dark:border-[#243B6B] text-xs text-[#0B1F4D] dark:text-[#FAF8F3]">
          {glandTest === 'serous' && 'Milking tail-to-anterior gland yields clear, watery saliva from Stensen’s & Wharton’s papillae.'}
          {glandTest === 'sialadenitis' && 'Gland inflammation expresses cloudy/purulent discharge; tender swollen gland.'}
          {glandTest === 'sialolithiasis' && 'Calcified salivary duct stone (most common in submandibular Wharton’s duct) blocks flow & causes mealtime pain/swelling.'}
          {glandTest === 'cn7' && 'Facial nerve weakness alongside a firm parotid mass strongly indicates parotid malignancy until proven otherwise.'}
        </div>
      </SandboxFrame>

      {/* 4. Thyroid & Ocular-Oral Syndrome Matrix */}
      <SandboxFrame
        indexLabel="4 of 4"
        title="Thyroid Palpation & Ocular–Oral Syndrome Matrix"
        objectiveHint="Review key eye-oral syndrome bridges and thyroid consistency cues"
        onReset={() => onInteract('lec4-2d-4')}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
          {[
            { name: 'Sjögren Syndrome', desc: 'Dry eyes (keratoconjunctivitis sicca) + severe xerostomia + parotid enlargement.' },
            { name: 'Behçet Disease', desc: 'Uveitis/hypopyon + recurrent oral aphthae + genital ulcers.' },
            { name: 'Stevens–Johnson / MMP', desc: 'Conjunctival scarring/symblepharon + oral bullae & erosions.' },
            { name: 'Retinoblastoma & DM/HTN', desc: 'White pupillary reflex in child (retinoblastoma); diabetic/HTN fundus retinopathy.' },
          ].map((item) => (
            <button
              key={item.name}
              type="button"
              onClick={() => onInteract('lec4-2d-4')}
              className="text-left rounded-xl bg-[#FAF8F3] dark:bg-[#13254D] p-3 border border-[#E6E8EC] dark:border-[#243B6B] hover:border-[#1B3A8C] dark:hover:border-[#C9A24B] cursor-pointer"
            >
              <div className="font-bold text-[#1B3A8C] dark:text-[#C9A24B]">{item.name}</div>
              <p className="mt-1 text-[#0B1F4D]/80 dark:text-[#E6E8EC]/80">{item.desc}</p>
            </button>
          ))}
        </div>
      </SandboxFrame>
    </div>
  );
}
