import { useState } from 'react';
import { SandboxFrame, SegmentedBar } from './components/SandboxPrimitives';

interface Props {
  onInteract: (sandboxId: string) => void;
}

export function Lec03Sandboxes({ onInteract }: Props) {
  const [sourceSite, setSourceSite] = useState<'tip-tongue' | 'oral-mucosa' | 'eyelids' | 'scalp' | 'abdomen'>('tip-tongue');
  const [consistency, setConsistency] = useState<'soft' | 'rubbery' | 'hard' | 'fluctuant'>('rubbery');
  const [drugWeeks, setDrugWeeks] = useState(3);
  const [neckMass, setNeckMass] = useState<'thyroglossal' | 'dermoid' | 'hygroma' | 'carotid'>('thyroglossal');

  const drainageMap = {
    'tip-tongue': { node: 'Submental Nodes', detail: 'Drains lower lip, floor of mouth, tip of tongue, and anterior mandibular teeth.' },
    'oral-mucosa': { node: 'Submandibular Nodes', detail: 'Drains tongue body, oral mucosa, submandibular gland, and medial conjunctiva.' },
    eyelids: { node: 'Preauricular Nodes', detail: 'Drains eyelids, conjunctiva, pinna, external auditory canal (SCC, BCC, chancre, HZV, cat-scratch).' },
    scalp: { node: 'Postauricular / Occipital / Post. Cervical', detail: 'Posterior cervical nodes (behind SCM, front of trapezius) carry higher malignancy/TB/EBV concern.' },
    abdomen: { node: 'Left Supraclavicular (Virchow Node)', detail: 'Drains thoracic duct (chest & abdomen); ~90% malignancy risk in adults >40 yrs.' },
  }[sourceSite];

  const consistencyMap = {
    soft: 'Soft & <1 cm (distal pinky phalanx): Physiologic/insignificant; freely mobile and non-tender.',
    rubbery: 'Rubbery & discrete/bilateral: Classic palpation texture for Hodgkin / Non-Hodgkin lymphoma.',
    hard: 'Firm/Stony Hard, Matted & Fixed: Strongly suspicious for metastatic carcinoma or chronic granulomatous disease (TB).',
    fluctuant: 'Tender, Warm & Fluctuant: Acute bacterial suppuration with central liquefactive necrosis (abscess).',
  }[consistency];

  const neckMassMap = {
    thyroglossal: { title: 'Thyroglossal Duct Cyst', rule: 'Midline neck mass that elevates when the patient swallows OR protrudes the tongue.' },
    dermoid: { title: 'Dermoid / Epidermoid Cyst', rule: 'Midline painless doughy mass above/below mylohyoid; does NOT move with tongue protrusion.' },
    hygroma: { title: 'Cystic Hygroma (Lymphangioma)', rule: 'Soft, compressible lateral/supraclavicular pediatric mass that transilluminates brightly.' },
    carotid: { title: 'Carotid Bulb / Vascular Malformation', rule: 'Pulsatile lateral neck landmark at anterior SCM border — confirm pulse before mistaking for node.' },
  }[neckMass];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      {/* 1. Source-to-Node Drainage Tracer */}
      <SandboxFrame
        indexLabel="1 of 4"
        title="Anatomical Source-to-Node Drainage Tracer"
        objectiveHint="Click a primary oral/head/systemic region to map its sentinel cervical lymph node chain"
        onReset={() => setSourceSite('tip-tongue')}
      >
        <SegmentedBar
          options={[
            { id: 'tip-tongue', label: 'Tip of Tongue / Lip' },
            { id: 'oral-mucosa', label: 'Oral Mucosa' },
            { id: 'eyelids', label: 'Eyelids / Ear' },
            { id: 'scalp', label: 'Scalp / Posterior' },
            { id: 'abdomen', label: 'Thorax / Abdomen' },
          ]}
          value={sourceSite}
          onChange={(id) => {
            setSourceSite(id as typeof sourceSite);
            onInteract('lec3-2d-1');
          }}
        />
        <div className="rounded-xl bg-[#FAF8F3] dark:bg-[#13254D] p-3.5 border border-[#E6E8EC] dark:border-[#243B6B]">
          <div className="text-[11px] font-bold uppercase text-[#C9A24B]">Draining Sentinel Station</div>
          <div className="text-sm font-bold text-[#1B3A8C] dark:text-[#FAF8F3] mt-0.5">{drainageMap.node}</div>
          <p className="text-xs text-[#0B1F4D]/80 dark:text-[#E6E8EC]/80 mt-1">{drainageMap.detail}</p>
        </div>
      </SandboxFrame>

      {/* 2. Consistency & Mobility Differential */}
      <SandboxFrame
        indexLabel="2 of 4"
        title="Bilateral Palpation & Consistency Differential"
        objectiveHint="Select palpation finding to distinguish normal, reactive, lymphoma, and malignant nodes"
        onReset={() => setConsistency('rubbery')}
      >
        <SegmentedBar
          options={[
            { id: 'soft', label: 'Soft (<1 cm)' },
            { id: 'fluctuant', label: 'Fluctuant (Tender)' },
            { id: 'rubbery', label: 'Rubbery' },
            { id: 'hard', label: 'Hard & Fixed' },
          ]}
          value={consistency}
          onChange={(id) => {
            setConsistency(id as typeof consistency);
            onInteract('lec3-2d-2');
          }}
        />
        <div className="rounded-xl bg-[#FAF8F3] dark:bg-[#13254D] p-3.5 border border-[#E6E8EC] dark:border-[#243B6B] text-xs text-[#0B1F4D] dark:text-[#FAF8F3]">
          <p>{consistencyMap}</p>
          <p className="mt-2 pt-2 border-t border-[#E6E8EC] dark:border-[#243B6B] text-[#1B3A8C] dark:text-[#C9A24B] font-semibold">
            Rule: Generalized lymphadenopathy requires enlargement of ≥2 noncontiguous lymph node groups.
          </p>
        </div>
      </SandboxFrame>

      {/* 3. Generalized Lymphadenopathy & Phenytoin Timeline */}
      <SandboxFrame
        indexLabel="3 of 4"
        title="Generalized Lymphadenopathy & Drug Reaction Timeline"
        objectiveHint="Slide weeks after phenytoin initiation and review systemic viral, bacterial, storage, and leukemia causes"
        onReset={() => setDrugWeeks(3)}
      >
        <label className="flex flex-col gap-1">
          <div className="flex justify-between text-xs font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">
            <span>Time Since Phenytoin Start (Drug Hypersensitivity)</span>
            <span className="font-mono-num text-[#1B3A8C] dark:text-[#C9A24B]">Week {drugWeeks}</span>
          </div>
          <input
            type="range"
            min={1}
            max={12}
            value={drugWeeks}
            onChange={(e) => {
              setDrugWeeks(Number(e.target.value));
              onInteract('lec3-2d-3');
            }}
            className="w-full accent-[#1B3A8C] dark:accent-[#C9A24B] cursor-pointer"
          />
        </label>
        <div className="rounded-xl bg-[#FAF8F3] dark:bg-[#13254D] p-3 border border-[#E6E8EC] dark:border-[#243B6B] text-xs space-y-1.5 text-[#0B1F4D] dark:text-[#FAF8F3]">
          <div className="font-bold text-[#1B3A8C] dark:text-[#C9A24B]">
            {drugWeeks <= 3
              ? 'Weeks 2–3 Peak: Phenytoin hypersensitivity triad (fever + rash + lymphadenopathy + eosinophilia/LFT rise).'
              : 'Weeks 4–12: Nodes regress over 2–3 months after stopping phenytoin (also screen allopurinol & isoniazid).'}
          </div>
          <p className="opacity-80">
            Systemic Causes: Viral (EBV, CMV, HHV-6, HIV) · Bacterial (TB, syphilis, cat-scratch) · Leukemia (ALL 2/3, AML 1/3) · Storage (Gaucher glucosylceramide, Niemann-Pick sphingomyelin) · Kawasaki (≥5d fever).
          </p>
        </div>
      </SandboxFrame>

      {/* 4. Midline & Lateral Neck Mass Diagnostic Tree */}
      <SandboxFrame
        indexLabel="4 of 4"
        title="Non-Nodal Midline & Lateral Neck Mass Differentiator"
        objectiveHint="Compare neck masses by midline/lateral axis and tongue-protrusion/swallowing response"
        onReset={() => setNeckMass('thyroglossal')}
      >
        <SegmentedBar
          options={[
            { id: 'thyroglossal', label: 'Thyroglossal Cyst' },
            { id: 'dermoid', label: 'Dermoid Cyst' },
            { id: 'hygroma', label: 'Cystic Hygroma' },
            { id: 'carotid', label: 'Carotid Bulb' },
          ]}
          value={neckMass}
          onChange={(id) => {
            setNeckMass(id as typeof neckMass);
            onInteract('lec3-2d-4');
          }}
        />
        <div className="rounded-xl bg-[#FAF8F3] dark:bg-[#13254D] p-3.5 border border-[#E6E8EC] dark:border-[#243B6B] text-xs">
          <div className="font-bold text-[#1B3A8C] dark:text-[#C9A24B]">{neckMassMap.title}</div>
          <p className="mt-1 text-[#0B1F4D] dark:text-[#FAF8F3]">{neckMassMap.rule}</p>
        </div>
      </SandboxFrame>
    </div>
  );
}
