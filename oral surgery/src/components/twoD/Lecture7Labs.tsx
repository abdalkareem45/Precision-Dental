import React, { useState } from 'react';
import { Syringe, ShieldAlert, Layers, Activity } from 'lucide-react';

// 7.1: Interactive Jaw & Soft Tissue Cyst Taxonomy Tree
export const CystTaxonomyLab: React.FC = () => {
  const [category, setCategory] = useState<'odontogenic' | 'non_odontogenic' | 'non_epithelial' | 'soft'>('odontogenic');

  const cats = {
    odontogenic: {
      title: 'Odontogenic Intraosseous Cysts',
      groups: [
        ['Developmental', 'Odontogenic Keratocyst (Primordial), Dentigerous (Follicular), Eruption cyst, Lateral periodontal, Gingival cyst (adult/infant Bohn & Epstein), Calcifying Odontogenic Cyst (Gorlin)'],
        ['Inflammatory', 'Radicular (Periapical — ~60% most common), Residual cyst (after extraction of causative tooth), Paradental cyst'],
      ],
    },
    non_odontogenic: {
      title: 'Non-Odontogenic Developmental Cysts',
      groups: [
        ['Fissural / Ductal', 'Nasopalatine duct (Incisive canal) cyst (>6 mm heart-shaped), Median palatal cyst, Nasolabial (Klestadt) soft-tissue cyst, Globulomaxillary (pear-shaped diverging canine/lateral)'],
      ],
    },
    non_epithelial: {
      title: 'Non-Epithelial Pseudocysts (No Lining)',
      groups: [
        ['Bone Cavities', 'Solitary (Traumatic) Bone Cyst (above IAC, scalloped roots), Aneurysmal Bone Cyst (soap-bubble, dark venous blood), Stafne’s Bone Cavity (below IAC, salivary depression)'],
      ],
    },
    soft: {
      title: 'Oral Soft Tissue Cysts',
      groups: [
        ['Salivary & Embryologic', 'Mucocele (extravasation vs retention), Ranula (superficial & plunging trans-mylohyoid), Dermoid & Epidermoid cysts (above vs below geniohyoid), Branchial & Thyroglossal'],
      ],
    },
  };

  return (
    <div className="rounded-xl border border-[#D5D9E2] dark:border-[#1E356B] bg-white dark:bg-[#0D1B3E] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E6E8EC] dark:border-[#1E356B]">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-[#1B3A8C] dark:text-[#C9A24B]">
            2D Lab 7.1 · Pathogenesis Classification Explorer
          </div>
          <h4 className="text-base font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
            Interactive Jaw & Soft Tissue Cyst Taxonomy Tree
          </h4>
        </div>
        <Layers className="w-4 h-4 text-[#C9A24B]" />
      </div>

      <div className="flex flex-wrap gap-1.5 mt-4">
        {(
          [
            ['odontogenic', 'Odontogenic'],
            ['non_odontogenic', 'Non-Odontogenic'],
            ['non_epithelial', 'Non-Epithelial Pseudocysts'],
            ['soft', 'Soft Tissue Cysts'],
          ] as [typeof category, string][]
        ).map(([k, lbl]) => (
          <button
            key={k}
            type="button"
            onClick={() => setCategory(k)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
              category === k
                ? 'bg-[#0B1F4D] dark:bg-[#1B3A8C] text-[#FAF8F3] border-[#C9A24B]'
                : 'bg-[#FAF8F3] dark:bg-[#122350] text-[#0B1F4D] dark:text-[#E6E8EC] border-[#D5D9E2] dark:border-[#1E356B]'
            }`}
          >
            {lbl}
          </button>
        ))}
      </div>

      <div className="mt-4 space-y-2.5 text-xs">
        <div className="font-bold text-sm text-[#1B3A8C] dark:text-[#C9A24B]">{cats[category].title}</div>
        {cats[category].groups.map(([sub, list]) => (
          <div key={sub} className="rounded-lg bg-[#FAF8F3] dark:bg-[#122350] border border-[#E6E8EC] dark:border-[#1E356B] p-3.5 text-[#0B1F4D] dark:text-[#FAF8F3]">
            <div className="font-bold text-[#0B1F4D] dark:text-[#FAF8F3] mb-1">{sub}</div>
            <p className="text-[#334155] dark:text-[#CBD5E1] leading-relaxed">{list}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

// 7.2: 18G Aspiration Needle, Tooth Vitality & Contrast Dye Diagnostic Workbench
export const AspirationWorkbenchLab: React.FC = () => {
  const [aspirate, setAspirate] = useState<'straw' | 'cheesy' | 'venous' | 'air' | 'pus'>('cheesy');

  const results = {
    straw: {
      title: 'Clear Straw / Yellow Fluid + Cholesterol Shimmer',
      color: '#FDE047',
      ruleOut: 'Radicular (non-vital tooth) vs. Dentigerous (impacted crown) vs. Nasopalatine (>6 mm vital centrals).',
      pearls: 'Cholesterol crystals gleam in fluid under light; protein < 4 g/dL in uncomplicated dentigerous/radicular cysts.',
    },
    cheesy: {
      title: 'Thick Creamy-White Cheesy Keratin Aspirate',
      color: '#FEF3C7',
      ruleOut: 'Odontogenic Keratocyst (OKC) or Orthokeratinized Odontogenic Cyst.',
      pearls: 'DO NOT marsupialize OKC! High recurrence (5–60%); apply enucleation + Carnoy’s/5-FU or Bramley resection.',
    },
    venous: {
      title: 'Dark Unclotted Venous Blood (Fills Syringe)',
      color: '#7F1D1D',
      ruleOut: 'Aneurysmal Bone Cyst (ABC) or Central Hemangioma / Vascular Malformation.',
      pearls: 'ALWAYS aspirate via wide-bore 18G needle before biopsy/incision to avoid catastrophic hemorrhage! Radiotherapy is CONTRAINDICATED in ABC (sarcoma risk).',
    },
    air: {
      title: 'Air / Empty Cavity / Few Drops Serous Blood',
      color: '#BAE6FD',
      ruleOut: 'Solitary (Traumatic) Bone Cyst (above IAC, vital teeth) vs. Maxillary Sinus vs. Stafne Cavity (below IAC).',
      pearls: 'Simple surgical curettage of solitary bone cyst walls induces bleeding & bone fill; Stafne requires NO surgery.',
    },
    pus: {
      title: 'Purulent / Cloudy Foul-Smelling Pus',
      color: '#D97706',
      ruleOut: 'Secondarily Infected Cyst or Periapical Abscess.',
      pearls: 'Manage acute infection/drainage prior to definitive enucleation when wall is friable.',
    },
  };

  return (
    <div className="rounded-xl border border-[#D5D9E2] dark:border-[#1E356B] bg-white dark:bg-[#0D1B3E] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E6E8EC] dark:border-[#1E356B]">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-[#1B3A8C] dark:text-[#C9A24B]">
            2D Lab 7.2 · Pre-Incision Chairside Safety Test
          </div>
          <h4 className="text-base font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
            18G Wide-Bore Needle Aspiration & Tooth Vitality Workbench
          </h4>
        </div>
        <Syringe className="w-4 h-4 text-[#C9A24B]" />
      </div>

      <div className="flex flex-wrap gap-1.5 mt-4">
        {(Object.keys(results) as (keyof typeof results)[]).map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => setAspirate(k)}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
              aspirate === k
                ? 'bg-[#1B3A8C] text-white border-[#1B3A8C] dark:border-[#C9A24B]'
                : 'bg-[#FAF8F3] dark:bg-[#122350] text-[#0B1F4D] dark:text-[#E6E8EC] border-[#D5D9E2] dark:border-[#1E356B]'
            }`}
          >
            {k === 'straw' ? 'Straw + Cholesterol' : k === 'cheesy' ? 'Cheesy Keratin' : k === 'venous' ? 'Dark Venous Blood' : k === 'air' ? 'Air / Empty' : 'Purulent Pus'}
          </button>
        ))}
      </div>

      <div className="mt-4 grid grid-cols-1 md:grid-cols-12 gap-4 items-center rounded-xl bg-[#0B1F4D] text-[#FAF8F3] p-4 text-xs border border-transparent dark:border-[#1E356B]">
        <div className="md:col-span-3 flex flex-col items-center">
          <div className="w-12 h-24 rounded-md border-2 border-[#C9A24B] bg-[#132963] overflow-hidden flex flex-col justify-end p-1">
            <div
              className="w-full h-14 rounded-sm transition-colors"
              style={{ backgroundColor: results[aspirate].color }}
            />
          </div>
          <span className="font-mono-tabular text-[10px] text-[#C9A24B] mt-1">18G Barrel</span>
        </div>
        <div className="md:col-span-9 space-y-1.5">
          <div className="font-bold text-sm text-[#C9A24B]">{results[aspirate].title}</div>
          <p><strong>Likely Differential:</strong> {results[aspirate].ruleOut}</p>
          <p className="text-[#E6E8EC]"><strong>Clinical Directive:</strong> {results[aspirate].pearls}</p>
        </div>
      </div>
    </div>
  );
};

// 7.3: Odontogenic Keratocyst Recurrence & Bramley Surgical Matrix
export const OkcBramleyMatrixLab: React.FC = () => {
  const [tier, setTier] = useState<1 | 2 | 3 | 4>(2);

  const tiers = {
    1: {
      title: 'Bramley Tier 1 — Small Unilocular Cyst in Accessible Site',
      rx: 'Careful intact Enucleation (avoid tearing fragile lining) + curettage/Carnoy’s.',
      why: 'Accessible borders permit full removal with low residual satellite cyst risk.',
    },
    2: {
      title: 'Bramley Tier 2 — Unilocular Cyst with Cortical Perforation or Scalloping',
      rx: 'Enucleation + Peripheral Ostectomy (bur) + Chemical Fixation (Carnoy’s solution or 5-FU) + excision of overlying adherent mucosa.',
      why: 'Satellite daughter cysts invade perforated periosteum/mucosa; Carnoy’s (60% ethanol, 30% chloroform, 10% glacial acetic acid + 1g FeCl3) devitalizes remnants.',
    },
    3: {
      title: 'Bramley Tier 3 — Large Multilocular OKC with Intact Inferior Border',
      rx: 'Marginal (Rim) Resection preserving lower mandibular continuity +/- iliac bone graft.',
      why: 'Multilocular crevices cannot be reliably cleared by simple enucleation alone.',
    },
    4: {
      title: 'Bramley Tier 4 — Massive Perforating / Recurrent Ramus Lesion',
      rx: 'Segmental Resection + Titanium Reconstruction Plate + Delayed Vascularized/Iliac Bone Graft.',
      why: 'Addresses aggressive 5–60% recurrence & Gorlin-Goltz nevoid basal cell carcinoma syndrome vigilance.',
    },
  };

  return (
    <div className="rounded-xl border border-[#D5D9E2] dark:border-[#1E356B] bg-white dark:bg-[#0D1B3E] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E6E8EC] dark:border-[#1E356B]">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-[#1B3A8C] dark:text-[#C9A24B]">
            2D Lab 7.3 · OKC Recurrence Control (5–60% Rate)
          </div>
          <h4 className="text-base font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
            Odontogenic Keratocyst & Bramley 4-Tier Surgical Matrix
          </h4>
        </div>
        <ShieldAlert className="w-4 h-4 text-[#C9A24B]" />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-4">
        {([1, 2, 3, 4] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTier(t)}
            className={`px-3 py-2 rounded-lg text-xs font-semibold border transition-colors ${
              tier === t
                ? 'bg-[#0B1F4D] dark:bg-[#1B3A8C] text-[#FAF8F3] border-[#C9A24B]'
                : 'bg-[#FAF8F3] dark:bg-[#122350] text-[#0B1F4D] dark:text-[#E6E8EC] border-[#D5D9E2] dark:border-[#1E356B]'
            }`}
          >
            Bramley Tier {t}
          </button>
        ))}
      </div>

      <div className="mt-4 rounded-xl bg-[#FAF8F3] dark:bg-[#122350] border border-[#E6E8EC] dark:border-[#1E356B] p-4 text-xs text-[#0B1F4D] dark:text-[#E6E8EC] space-y-2">
        <div className="font-bold text-sm text-[#1B3A8C] dark:text-[#C9A24B]">{tiers[tier].title}</div>
        <p><strong className="text-[#0B1F4D] dark:text-[#FAF8F3]">Recommended Protocol:</strong> {tiers[tier].rx}</p>
        <p className="text-[#334155] dark:text-[#CBD5E1]"><strong className="text-[#0B1F4D] dark:text-[#FAF8F3]">Pathologic Rationale:</strong> {tiers[tier].why}</p>
        <p className="text-[11px] text-[#475569] dark:text-[#94A3B8] pt-1 border-t border-[#D5D9E2] dark:border-[#1E356B]">
          Syndrome Screen: Multiple OKCs + palmar pits + basal cell carcinomas + calcified falx cerebri = <strong className="text-[#0B1F4D] dark:text-[#FAF8F3]">Gorlin–Goltz Syndrome</strong>. For large enucleated defects (&gt;4–5 cm), place vacuum drain 48–72 hours.
        </p>
      </div>
    </div>
  );
};

// 7.4: Soft Tissue Cysts (Plunging Ranula, Dermoid, Mucocele, Nasolabial) Anatomy Lab
export const SoftTissueCystAnatomyLab: React.FC = () => {
  const [entity, setEntity] = useState<'ranula' | 'dermoid_sup' | 'dermoid_inf' | 'mucocele' | 'nasolabial'>('ranula');

  const data = {
    ranula: {
      title: 'Superficial & Plunging Ranula (Sublingual Gland)',
      plane: 'Floor of mouth -> plunges posteriorly/through mylohyoid muscle into submandibular neck',
      look: 'Bluish translucent dome lifting tongue; cervical swelling in plunging form.',
      tx: 'Intraoral surgical EXCISION OF SUBLINGUAL SALIVARY GLAND (marsupialization alone frequently recurs).',
    },
    dermoid_sup: {
      title: 'Dermoid Cyst — Above Geniohyoid Muscle',
      plane: 'Sublingual floor of mouth midline (contains skin appendages: hair, sebaceous glands)',
      look: 'Slow painless doughy midline swelling elevating the tongue toward palate.',
      tx: 'Intraoral midline surgical enucleation.',
    },
    dermoid_inf: {
      title: 'Dermoid / Epidermoid Cyst — Below Geniohyoid Muscle',
      plane: 'Submental compartment inferior to geniohyoid/mylohyoid sling',
      look: 'Painless submental midline swelling producing a "double-chin" appearance.',
      tx: 'Extraoral submental horizontal excision (epidermoid lacks dermal appendages).',
    },
    mucocele: {
      title: 'Mucocele (Extravasation 80–90% vs. Retention)',
      plane: 'Lower labial mucosa (trauma/biting minor salivary ducts)',
      look: 'Fluctuant bluish translucent vesicle waxing and waning.',
      tx: 'Excise cyst together with the underlying damaged minor salivary gland lobules to prevent recurrence.',
    },
    nasolabial: {
      title: 'Nasolabial (Klestadt) Soft-Tissue Cyst',
      plane: 'Entirely extraosseous over anterior maxilla beneath nasal ala',
      look: 'Obliterates nasolabial fold & elevates upper lip/nostril floor; saucerizes underlying bone only.',
      tx: 'Intraoral sublabial excision via labial vestibular incision.',
    },
  };

  return (
    <div className="rounded-xl border border-[#D5D9E2] dark:border-[#1E356B] bg-white dark:bg-[#0D1B3E] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E6E8EC] dark:border-[#1E356B]">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-[#1B3A8C] dark:text-[#C9A24B]">
            2D Lab 7.4 · Floor-of-Mouth & Perioral Compartments
          </div>
          <h4 className="text-base font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
            Soft Tissue Cysts (Ranula, Dermoid, Mucocele, Nasolabial) Anatomy Lab
          </h4>
        </div>
        <Activity className="w-4 h-4 text-[#C9A24B]" />
      </div>

      <div className="flex flex-wrap gap-1.5 mt-4">
        {(Object.keys(data) as (keyof typeof data)[]).map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => setEntity(k)}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
              entity === k
                ? 'bg-[#0B1F4D] dark:bg-[#1B3A8C] text-[#FAF8F3] border-[#C9A24B]'
                : 'bg-[#FAF8F3] dark:bg-[#122350] text-[#0B1F4D] dark:text-[#E6E8EC] border-[#D5D9E2] dark:border-[#1E356B]'
            }`}
          >
            {data[k].title.split('(')[0].trim()}
          </button>
        ))}
      </div>

      <div className="mt-4 rounded-xl bg-[#FAF8F3] dark:bg-[#122350] border border-[#E6E8EC] dark:border-[#1E356B] p-4 text-xs text-[#0B1F4D] dark:text-[#E6E8EC] space-y-1.5">
        <div className="font-bold text-sm text-[#1B3A8C] dark:text-[#C9A24B]">{data[entity].title}</div>
        <p><strong className="text-[#0B1F4D] dark:text-[#FAF8F3]">Anatomical Plane:</strong> {data[entity].plane}</p>
        <p><strong className="text-[#0B1F4D] dark:text-[#FAF8F3]">Clinical Presentation:</strong> {data[entity].look}</p>
        <p className="text-[#1B3A8C] dark:text-[#93C5FD] font-semibold"><strong>Definitive Surgery:</strong> {data[entity].tx}</p>
      </div>
    </div>
  );
};
