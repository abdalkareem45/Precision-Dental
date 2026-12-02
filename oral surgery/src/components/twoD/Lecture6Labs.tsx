import React, { useState } from 'react';
import { ScanLine, ShieldAlert, Scissors, Droplets } from 'lucide-react';

// 6.1: Campbell-Trapnell 5 Lines & Water's / Lateral Radiology Interpreter
export const CampbellTrapnellLab: React.FC = () => {
  const [activeLine, setActiveLine] = useState<1 | 2 | 3 | 4 | 5>(2);

  const lines: Record<1 | 2 | 3 | 4 | 5, { name: string; trace: string; significance: string }> = {
    1: {
      name: 'Line 1 · Superior Orbital Margin & Zygomaticofrontal Suture',
      trace: 'Across frontozygomatic sutures, superior orbital rims, and glabella/frontal sinus.',
      significance: 'Step or separation at FZ suture flags Le Fort III or high Zygomatic Complex fracture.',
    },
    2: {
      name: 'Line 2 · Inferior Orbital Rim & Zygomatic Arch ("Elephant Trunk")',
      trace: 'From zygomatic arch across body of zygoma, inferior orbital rim, and nasal bridge.',
      significance: 'Classic McGrigor / Campbell-Trapnell line: trace the "elephant trunk" (arch) for V-type arch fracture & rim step.',
    },
    3: {
      name: 'Line 3 · Maxillary Sinus Roof, Lateral Wall & Coronoid',
      trace: 'Along orbital floor/antral roof, lateral maxillary antrum, and coronoid process.',
      significance: 'Look for clouding of sinus (hemosinus), "hanging drop" sign of orbital blow-out, or buttress disruption.',
    },
    4: {
      name: 'Line 4 · Occlusal Plane & Dental Arch',
      trace: 'Along maxillary occlusal surfaces and alveolar crest.',
      significance: 'Detects midline palatal split, dentoalveolar segment shift, or premature molar contact.',
    },
    5: {
      name: 'Line 5 · Inferior Border of Mandible (Curvilinear Comparison)',
      trace: 'Along mandibular angle, body, and symphysis.',
      significance: 'Rules out concomitant panfacial mandibular fracture.',
    },
  };

  return (
    <div className="rounded-xl border border-[#D5D9E2] dark:border-[#1E356B] bg-white dark:bg-[#0D1B3E] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E6E8EC] dark:border-[#1E356B]">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-[#1B3A8C] dark:text-[#C9A24B]">
            2D Lab 6.1 · Water’s View (10° & 30° Occipitomental) Systematic Read
          </div>
          <h4 className="text-base font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
            Campbell–Trapnell 5 Lines & Hanging-Drop Radiology Interpreter
          </h4>
        </div>
        <ScanLine className="w-4 h-4 text-[#C9A24B]" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mt-4 items-center">
        <div className="lg:col-span-6">
          <svg viewBox="0 0 300 220" className="w-full rounded-lg bg-[#07112b] border border-[#1B3A8C]">
            {/* Skull silhouette */}
            <ellipse cx="150" cy="110" rx="95" ry="96" fill="none" stroke="#334155" strokeWidth="2" />
            <circle cx="105" cy="78" r="22" fill="none" stroke="#64748B" strokeWidth="1.5" />
            <circle cx="195" cy="78" r="22" fill="none" stroke="#64748B" strokeWidth="1.5" />

            {/* 5 Lines */}
            <path d="M72,56 Q150,48 228,56" fill="none" stroke={activeLine === 1 ? '#C9A24B' : '#475569'} strokeWidth={activeLine === 1 ? 3.5 : 1.5} onClick={() => setActiveLine(1)} className="cursor-pointer" />
            <path d="M50,104 Q76,94 105,100 Q150,92 195,100 Q224,94 250,104" fill="none" stroke={activeLine === 2 ? '#C9A24B' : '#475569'} strokeWidth={activeLine === 2 ? 3.5 : 1.5} onClick={() => setActiveLine(2)} className="cursor-pointer" />
            <path d="M78,125 Q150,115 222,125" fill="none" stroke={activeLine === 3 ? '#38BDF8' : '#475569'} strokeWidth={activeLine === 3 ? 3.5 : 1.5} onClick={() => setActiveLine(3)} className="cursor-pointer" />
            <path d="M98,154 Q150,162 202,154" fill="none" stroke={activeLine === 4 ? '#C9A24B' : '#475569'} strokeWidth={activeLine === 4 ? 3.5 : 1.5} onClick={() => setActiveLine(4)} className="cursor-pointer" />
            <path d="M84,185 Q150,204 216,185" fill="none" stroke={activeLine === 5 ? '#C9A24B' : '#475569'} strokeWidth={activeLine === 5 ? 3.5 : 1.5} onClick={() => setActiveLine(5)} className="cursor-pointer" />

            {/* Hanging drop sign in right sinus on Line 3 */}
            {activeLine === 3 && (
              <ellipse cx="195" cy="108" rx="9" ry="7" fill="#38BDF8" opacity="0.85" />
            )}
          </svg>
        </div>

        <div className="lg:col-span-6 space-y-3 text-xs">
          <div className="flex flex-wrap gap-1.5">
            {([1, 2, 3, 4, 5] as const).map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setActiveLine(n)}
                className={`px-3 py-1.5 rounded-lg font-semibold border transition-colors ${
                  activeLine === n
                    ? 'bg-[#1B3A8C] text-white border-[#1B3A8C] dark:border-[#C9A24B]'
                    : 'bg-[#FAF8F3] dark:bg-[#122350] text-[#0B1F4D] dark:text-[#E6E8EC] border-[#D5D9E2] dark:border-[#1E356B]'
                }`}
              >
                Line {n}
              </button>
            ))}
          </div>
          <div className="rounded-xl bg-[#FAF8F3] dark:bg-[#122350] border border-[#E6E8EC] dark:border-[#1E356B] p-4 space-y-2">
            <div className="font-bold text-sm text-[#0B1F4D] dark:text-[#FAF8F3]">{lines[activeLine].name}</div>
            <p className="text-[#334155] dark:text-[#CBD5E1]"><strong className="text-[#0B1F4D] dark:text-[#FAF8F3]">Anatomical Trace:</strong> {lines[activeLine].trace}</p>
            <p className="text-[#0B1F4D] dark:text-[#E6E8EC]"><strong>Trauma Finding:</strong> {lines[activeLine].significance}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

// 6.2: CSF Rhinorrhea Diagnostic Lab & Retrobulbar Hemorrhage Emergency Protocol
export const CsfAndRetrobulbarLab: React.FC = () => {
  const [tab, setTab] = useState<'csf' | 'rbh'>('rbh');

  return (
    <div className="rounded-xl border border-[#D5D9E2] dark:border-[#1E356B] bg-white dark:bg-[#0D1B3E] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E6E8EC] dark:border-[#1E356B]">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-[#1B3A8C] dark:text-[#C9A24B]">
            2D Lab 6.2 · Sight & Meningeal Critical Protocols
          </div>
          <h4 className="text-base font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
            CSF Rhinorrhea Diagnostics & Retrobulbar Hemorrhage Emergency
          </h4>
        </div>
        <ShieldAlert className="w-4 h-4 text-red-600 dark:text-red-400" />
      </div>

      <div className="flex flex-wrap gap-2 mt-4">
        <button
          type="button"
          onClick={() => setTab('rbh')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
            tab === 'rbh'
              ? 'bg-red-700 text-white border-red-700 dark:border-red-400'
              : 'bg-[#FAF8F3] dark:bg-[#122350] text-[#0B1F4D] dark:text-[#E6E8EC] border-[#D5D9E2] dark:border-[#1E356B]'
          }`}
        >
          Retrobulbar Hemorrhage Protocol
        </button>
        <button
          type="button"
          onClick={() => setTab('csf')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
            tab === 'csf'
              ? 'bg-[#0B1F4D] dark:bg-[#1B3A8C] text-[#FAF8F3] border-[#C9A24B]'
              : 'bg-[#FAF8F3] dark:bg-[#122350] text-[#0B1F4D] dark:text-[#E6E8EC] border-[#D5D9E2] dark:border-[#1E356B]'
          }`}
        >
          CSF Rhinorrhea Verification
        </button>
      </div>

      {tab === 'rbh' ? (
        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="rounded-lg bg-red-50 dark:bg-red-950/50 border border-red-300 dark:border-red-600/60 p-4 text-red-950 dark:text-red-100 space-y-1.5">
            <div className="font-bold text-sm">Clinical Recognition (Minutes Matter)</div>
            <ul className="list-disc pl-4 space-y-1">
              <li>Intense orbital pain following facial/zygomatic trauma or reduction</li>
              <li>Tense proptosis & hard stony globe</li>
              <li>Falling visual acuity + dilated fixed pupil / loss of direct light reflex</li>
            </ul>
          </div>
          <div className="rounded-lg bg-[#0B1F4D] text-[#FAF8F3] p-4 space-y-1.5 border border-transparent dark:border-[#1E356B]">
            <div className="font-bold text-sm text-[#C9A24B]">Immediate Decompression & Medical Order</div>
            <ul className="list-disc pl-4 space-y-1 text-[#E6E8EC]">
              <li><strong>Surgical:</strong> Immediately reopen surgical incision or perform <strong>lateral canthotomy & inferior cantholysis</strong></li>
              <li><strong>Osmotic:</strong> 20% Mannitol (1 g/kg IV)</li>
              <li><strong>Diuretic:</strong> Acetazolamide 500 mg</li>
              <li><strong>Steroid:</strong> Dexamethasone 3–4 mg/kg IV</li>
            </ul>
          </div>
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="rounded-lg bg-[#FAF8F3] dark:bg-[#122350] border border-[#E6E8EC] dark:border-[#1E356B] p-4 space-y-1.5 text-[#0B1F4D] dark:text-[#E6E8EC]">
            <div className="font-bold text-[#1B3A8C] dark:text-[#C9A24B]">Bedside Signs (Cribriform Plate Tear)</div>
            <ul className="list-disc pl-4 space-y-1">
              <li><strong>Tramline pattern:</strong> Clear fluid streak on blood-stained cheek</li>
              <li><strong>Halo / Ring sign:</strong> Double-ring spread on pillowcase/gauze</li>
              <li><strong>Salty metallic taste</strong> in posterior pharynx</li>
            </ul>
          </div>
          <div className="rounded-lg bg-[#0B1F4D] text-[#FAF8F3] p-4 space-y-1.5 border border-transparent dark:border-[#1E356B]">
            <div className="font-bold text-[#C9A24B]">Gold-Standard Biochemical Assay</div>
            <p className="text-[#E6E8EC]">
              <strong>Beta-2 Transferrin Assay:</strong> Specific to CSF (brain-specific transferrin). Glucose and total protein tests are unreliable due to blood/tear contamination. Avoid nasal packing!
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

// 6.3: Facial Surgical Approaches & Cosmetic Scar Explorer
export const FacialApproachesLab: React.FC = () => {
  const [approach, setApproach] = useState<'transconj' | 'subciliary' | 'infraorbital' | 'coronal' | 'keen'>('transconj');

  const items = {
    transconj: {
      title: 'Transconjunctival + Lateral Canthotomy',
      exposure: 'Orbital floor, inferior orbital rim & lateral orbital wall',
      pros: 'No visible external cutaneous scar; very low ectropion risk.',
      cons: 'Limited lateral access unless paired with lateral canthotomy; entropion risk.',
    },
    subciliary: {
      title: 'Subciliary (2 mm Below Lash Margin)',
      exposure: 'Wide infraorbital rim & orbital floor exposure',
      pros: 'Camouflaged beneath lower eyelashes.',
      cons: 'Higher risk of lower eyelid ectropion / scleral show.',
    },
    infraorbital: {
      title: 'Infraorbital Skin Crease Incision',
      exposure: 'Direct vertical access to infraorbital rim & floor',
      pros: 'Fastest direct access with minimal ectropion risk.',
      cons: 'More noticeable cutaneous scar on thin lower-lid crease.',
    },
    coronal: {
      title: 'Bitemporal / Hemicoronal Scalp Flap',
      exposure: 'Frontal sinus, NOE complex, FZ suture & full zygomatic arch',
      pros: 'Hidden entirely behind hairline; ideal for panfacial/NOE comminution.',
      cons: 'Must stay deep to temporoparietal fascia to protect frontal branch of CN VII.',
    },
    keen: {
      title: 'Keen Maxillary Buccal Sulcus Approach',
      exposure: 'Zygomaticomaxillary buttress, piriform rim & Le Fort I osteotomy',
      pros: 'Zero cutaneous scar; direct intraoral plating & Keen arch elevation.',
      cons: 'Protect infraorbital nerve exiting infraorbital foramen above.',
    },
  };

  return (
    <div className="rounded-xl border border-[#D5D9E2] dark:border-[#1E356B] bg-white dark:bg-[#0D1B3E] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E6E8EC] dark:border-[#1E356B]">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-[#1B3A8C] dark:text-[#C9A24B]">
            2D Lab 6.3 · ORIF Surgical Exposure Selection
          </div>
          <h4 className="text-base font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
            Facial Surgical Approaches & Cosmetic Scar Explorer
          </h4>
        </div>
        <Scissors className="w-4 h-4 text-[#C9A24B]" />
      </div>

      <div className="flex flex-wrap gap-1.5 mt-4">
        {(Object.keys(items) as (keyof typeof items)[]).map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => setApproach(k)}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
              approach === k
                ? 'bg-[#1B3A8C] text-white border-[#1B3A8C] dark:border-[#C9A24B]'
                : 'bg-[#FAF8F3] dark:bg-[#122350] text-[#0B1F4D] dark:text-[#E6E8EC] border-[#D5D9E2] dark:border-[#1E356B]'
            }`}
          >
            {items[k].title.split('(')[0].split('+')[0].trim()}
          </button>
        ))}
      </div>

      <div className="mt-4 rounded-xl bg-[#FAF8F3] dark:bg-[#122350] border border-[#E6E8EC] dark:border-[#1E356B] p-4 text-xs text-[#0B1F4D] dark:text-[#E6E8EC] space-y-1.5">
        <div className="font-bold text-sm text-[#1B3A8C] dark:text-[#C9A24B]">{items[approach].title}</div>
        <p><strong className="text-[#0B1F4D] dark:text-[#FAF8F3]">Anatomical Exposure:</strong> {items[approach].exposure}</p>
        <p className="text-emerald-800 dark:text-emerald-300"><strong>Advantage:</strong> {items[approach].pros}</p>
        <p className="text-amber-800 dark:text-amber-300"><strong>Surgical Trade-off:</strong> {items[approach].cons}</p>
      </div>
    </div>
  );
};

// 6.4: Nasal Fracture Planes (1–3), Kiesselbach’s Plexus & Septal Hematoma Lab
export const NasalSeptalLab: React.FC = () => {
  const [plane, setPlane] = useState<1 | 2 | 3>(2);

  const planes = {
    1: {
      title: 'Plane 1 — Anterior Nasal Tip & Cartilage (Chevallet Septal Fx)',
      desc: 'Involved only anterior nasal bones & cartilaginous septum; nasal pyramid stays intact.',
    },
    2: {
      title: 'Plane 2 — Nasal Pyramid + Frontal Process of Maxilla (Jarjaway Septal Fx)',
      desc: 'Involved nasal bones, frontal process of maxilla & vomer/septum; deviates pyramid laterally.',
    },
    3: {
      title: 'Plane 3 — Naso-Orbito-Ethmoidal (NOE) Complex',
      desc: 'Extends posteriorly into ethmoids, orbital medial wall & lacrimal bone -> telecanthus (>35 mm) & CSF risk.',
    },
  };

  return (
    <div className="rounded-xl border border-[#D5D9E2] dark:border-[#1E356B] bg-white dark:bg-[#0D1B3E] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E6E8EC] dark:border-[#1E356B]">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-[#1B3A8C] dark:text-[#C9A24B]">
            2D Lab 6.4 · Nasal Fractures & Epistaxis Source
          </div>
          <h4 className="text-base font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
            Nasal Planes (1–3), Kiesselbach’s Plexus & Septal Hematoma Lab
          </h4>
        </div>
        <Droplets className="w-4 h-4 text-[#C9A24B]" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 mt-4 text-xs">
        <div className="md:col-span-6 space-y-2">
          <div className="flex gap-1.5">
            {([1, 2, 3] as const).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPlane(p)}
                className={`px-3 py-1.5 rounded-lg font-semibold border transition-colors ${
                  plane === p
                    ? 'bg-[#0B1F4D] dark:bg-[#1B3A8C] text-[#FAF8F3] border-[#C9A24B]'
                    : 'bg-[#FAF8F3] dark:bg-[#122350] text-[#0B1F4D] dark:text-[#E6E8EC] border-[#D5D9E2] dark:border-[#1E356B]'
                }`}
              >
                Plane {p}
              </button>
            ))}
          </div>
          <div className="rounded-lg bg-[#FAF8F3] dark:bg-[#122350] border border-[#E6E8EC] dark:border-[#1E356B] p-3 text-[#0B1F4D] dark:text-[#E6E8EC]">
            <div className="font-bold text-[#1B3A8C] dark:text-[#C9A24B] mb-1">{planes[plane].title}</div>
            <p>{planes[plane].desc}</p>
            <p className="mt-2 text-[#475569] dark:text-[#CBD5E1]">
              <strong className="text-[#0B1F4D] dark:text-[#FAF8F3]">Reduction Instrumentation:</strong> Walsham’s forceps (nasal bones) + Asche’s septum forceps (septum), stabilized with BIPP pack & Plaster of Paris (POP) splint 10–14 days.
            </p>
          </div>
        </div>

        <div className="md:col-span-6 rounded-lg bg-[#0B1F4D] text-[#FAF8F3] p-4 space-y-2 border border-transparent dark:border-[#1E356B]">
          <div className="font-bold text-[#C9A24B]">Kiesselbach’s / Little’s Area & Septal Hematoma</div>
          <p className="text-[#E6E8EC]">
            <strong>Little’s Area Anastomosis (4 Vessels):</strong> Anterior ethmoidal, Sphenopalatine, Greater palatine, and Superior labial arteries.
          </p>
          <p className="text-amber-200 font-medium">
            <strong>URGENT Septal Hematoma Rule:</strong> Boggy cherry-red nasal septal swelling MUST receive urgent incision &amp; drainage within <strong>24–72 hours</strong> to prevent avascular cartilage necrosis → saddle-nose deformity.
          </p>
        </div>
      </div>
    </div>
  );
};
