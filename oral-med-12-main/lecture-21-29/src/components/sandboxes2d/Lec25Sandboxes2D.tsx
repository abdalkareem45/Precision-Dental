import React, { useState } from 'react';

export const Lec25VascularClassifier2D: React.FC = () => {
  const [type, setType] = useState<'hemangioma' | 'malformation-high' | 'malformation-low' | 'lymphatic'>('hemangioma');

  const map = {
    hemangioma: {
      title: 'Infantile Hemangioma (True Neoplasm)',
      onset: 'Appears weeks after birth (NOT fully present at birth)',
      course: 'Rapid endothelial proliferation → ~50% undergo spontaneous involution',
      flow: 'Endothelial cellular hyperplasia',
      tx: 'Observe / propranolol or steroids if airway/ulcer; avoid unnecessary early surgery',
    },
    'malformation-high': {
      title: 'High-Flow Vascular Malformation (Arterial / AV)',
      onset: 'Present at birth; grows proportionally with child',
      course: 'NEVER involutes; can expand rapidly with trauma/puberty',
      flow: 'Firm, warm, pulsatile mass with bruit/thrill',
      tx: 'Pre-op selective embolization + surgical resection (high hemorrhage risk!)',
    },
    'malformation-low': {
      title: 'Low-Flow Malformation (Capillary / Venous)',
      onset: 'Present at birth; proportional somatic growth',
      course: 'NEVER involutes spontaneously',
      flow: 'Soft, compressible, non-pulsatile; blanches cleanly on diascopy',
      tx: 'Sclerotherapy, laser, or cautious excision',
    },
    lymphatic: {
      title: 'Lymphatic Malformation (Lymphangioma)',
      onset: '80–90% appear within first 2 years of life',
      course: 'Posterior triangle of neck (cystic hygroma) or tongue (racemose/pebbly vesicles)',
      flow: 'Clear/straw lymph fluid; flares during URIs',
      tx: 'Sclerotherapy (OK-432 / picibanil, bleomycin, doxycycline)',
    },
  };

  const c = map[type];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {(Object.keys(map) as Array<keyof typeof map>).map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => setType(k)}
            className={`min-h-[40px] px-2.5 py-1.5 rounded-lg text-xs font-semibold border ${
              type === k
                ? 'bg-[#1B3A8C] text-[#FAF8F3] border-[#1B3A8C] dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                : 'bg-white dark:bg-[#0B1F4D] text-[#0B1F4D] dark:text-[#E6E8EC] border-[#E6E8EC] dark:border-[#1E3A8A]'
            }`}
          >
            {map[k].title.split(' (')[0]}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
        <div className="md:col-span-5 bg-[#FAF8F3] dark:bg-[#07122C] rounded-xl border border-[#E6E8EC] dark:border-[#1E3A8A] p-3">
          <svg viewBox="0 0 260 150" className="w-full h-auto" role="img" aria-label="Growth vs involution curve">
            <line x1="25" y1="125" x2="245" y2="125" stroke="#94A3B8" strokeWidth="1.5" />
            <line x1="25" y1="20" x2="25" y2="125" stroke="#94A3B8" strokeWidth="1.5" />
            <path
              d={
                type === 'hemangioma'
                  ? 'M 25 120 Q 85 20, 140 60 T 235 112'
                  : 'M 25 95 Q 130 70, 235 32'
              }
              fill="none"
              stroke="#C9A24B"
              strokeWidth="3.5"
            />
            <text x="135" y="142" textAnchor="middle" fill="#64748B" fontSize="10">
              Age (Birth → Childhood → Adulthood)
            </text>
            <text x="135" y="18" textAnchor="middle" fill="#1B3A8C" fontSize="10" fontWeight="700">
              {type === 'hemangioma' ? 'Proliferation → 50% Involution' : 'Proportional Lifelong Persistence'}
            </text>
          </svg>
        </div>
        <div className="md:col-span-7 space-y-2 text-xs text-[#0B1F4D] dark:text-[#FAF8F3]">
          <div className="p-2.5 rounded-lg bg-white dark:bg-[#0B1F4D] border border-[#E6E8EC] dark:border-[#1E3A8A]">
            <strong>Onset &amp; Natural Course:</strong> {c.onset} · {c.course}
          </div>
          <div className="p-2.5 rounded-lg bg-white dark:bg-[#0B1F4D] border border-[#E6E8EC] dark:border-[#1E3A8A]">
            <strong>Physical Exam:</strong> {c.flow}
          </div>
          <div className="p-2.5 rounded-lg bg-white dark:bg-[#0B1F4D] border border-[#E6E8EC] dark:border-[#1E3A8A]">
            <strong>Management:</strong> {c.tx}
          </div>
        </div>
      </div>
    </div>
  );
};

export const Lec25Syndromes2D: React.FC = () => {
  const [syn, setSyn] = useState<'sturge' | 'klippel' | 'hht' | 'maffucci' | 'vhl'>('sturge');

  const syndromes = {
    sturge: {
      name: 'Sturge-Weber Syndrome',
      features: 'Unilateral trigeminal facial port-wine stain + leptomeningeal angiomas (seizures) + glaucoma + ipsilateral gingival hemangioma.',
    },
    klippel: {
      name: 'Klippel-Trénaunay Syndrome',
      features: 'Naevus flammeus (capillary malformation) + jawbone/soft-tissue hypertrophy causing facial asymmetry & anterior open bite.',
    },
    hht: {
      name: 'Osler-Weber-Rendu (HHT)',
      features: 'Autosomal dominant mucocutaneous telangiectasias (lips, tongue, nasal septum) causing recurrent epistaxis & GI bleeding.',
    },
    maffucci: {
      name: 'Maffucci Syndrome',
      features: 'Multiple enchondromas (skeletal deformity) + soft-tissue hemangiomas/spindle-cell vascular lesions.',
    },
    vhl: {
      name: 'von Hippel-Lindau (VHL) & Bannayan-Zonana',
      features: 'VHL: VHL tumor suppressor gene → retinal/CNS hemangioblastomas. Bannayan-Zonana: AD macrocephaly + lipomas + hemangiomas (Blue Rubber Bleb = GI + skin venous blebs).',
    },
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {(Object.keys(syndromes) as Array<keyof typeof syndromes>).map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => setSyn(k)}
            className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold border ${
              syn === k
                ? 'bg-[#1B3A8C] text-[#FAF8F3] border-[#1B3A8C] dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                : 'bg-white dark:bg-[#0B1F4D] text-[#0B1F4D] dark:text-[#E6E8EC] border-[#E6E8EC] dark:border-[#1E3A8A]'
            }`}
          >
            {syndromes[k].name}
          </button>
        ))}
      </div>
      <div className="p-4 rounded-xl bg-[#FAF8F3] dark:bg-[#07122C] border border-[#E6E8EC] dark:border-[#1E3A8A] text-xs text-[#0B1F4D] dark:text-[#FAF8F3]">
        <div className="text-sm font-bold text-[#1B3A8C] dark:text-[#C9A24B] mb-1">{syndromes[syn].name}</div>
        <p className="leading-relaxed">{syndromes[syn].features}</p>
      </div>
    </div>
  );
};

export const Lec25Men2bNeuro2D: React.FC = () => {
  const [tumor, setTumor] = useState<'men2b' | 'mnti' | 'traumatic' | 'nf'>('men2b');

  const items = {
    men2b: {
      title: 'MEN 2B Syndrome (Urgent Thyroid Alert)',
      genetics: 'RET Proto-oncogene (Met918Thr)',
      oral: 'Multiple oral mucosal neuromas (tongue, lips, buccal mucosa) + marfanoid habitus + thick bumpy lips.',
      action: 'Associated with aggressive Medullary Thyroid Carcinoma + Pheochromocytoma → Prophylactic total thyroidectomy BEFORE age 1 year!',
    },
    mnti: {
      title: 'Melanotic Neuroectodermal Tumor of Infancy (MNTI)',
      genetics: 'Neural Crest origin · Infants <1 year',
      oral: 'Rapidly growing, locally bone-destroying blue-black anterior maxillary mass.',
      action: 'Diagnosed with ↑ urinary Vanillylmandelic Acid (VMA) levels.',
    },
    traumatic: {
      title: 'Traumatic vs Palisaded Encapsulated Neuroma',
      genetics: 'Reactive axon sprouting vs benign neural sheath',
      oral: 'Traumatic: mental foramen, tongue, lower lip post-injection/surgery (painful). Palisaded: hard palate (nuclear palisading).',
      action: 'Conservative surgical excision.',
    },
    nf: {
      title: 'Neurofibroma & Schwannoma',
      genetics: 'NF-1 link (Plexiform neurofibroma pathognomonic)',
      oral: 'Numerous or plexiform oral neurofibromas signal NF-1 and carry risk of malignant transformation (MPNST).',
      action: 'Screen for Café au Lait spots, Crowe sign & Lisch nodules.',
    },
  };

  const c = items[tumor];

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {(Object.keys(items) as Array<keyof typeof items>).map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => setTumor(k)}
            className={`min-h-[40px] px-2.5 py-1.5 rounded-lg text-xs font-semibold border ${
              tumor === k
                ? 'bg-[#1B3A8C] text-[#FAF8F3] border-[#1B3A8C] dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                : 'bg-white dark:bg-[#0B1F4D] text-[#0B1F4D] dark:text-[#E6E8EC] border-[#E6E8EC] dark:border-[#1E3A8A]'
            }`}
          >
            {k.toUpperCase()}
          </button>
        ))}
      </div>
      <div className="p-4 rounded-xl bg-[#FAF8F3] dark:bg-[#07122C] border border-[#E6E8EC] dark:border-[#1E3A8A] text-xs space-y-2 text-[#0B1F4D] dark:text-[#FAF8F3]">
        <div className="text-sm font-bold text-[#1B3A8C] dark:text-[#C9A24B]">{c.title}</div>
        <p><strong>Molecular / Origin:</strong> {c.genetics}</p>
        <p><strong>Oral Presentation:</strong> {c.oral}</p>
        <p className={tumor === 'men2b' ? 'font-bold text-red-700 dark:text-red-400' : ''}>
          <strong>Critical Clinical Action:</strong> {c.action}
        </p>
      </div>
    </div>
  );
};

export const Lec25HpvKaLab2D: React.FC = () => {
  const [selected, setSelected] = useState<'papilloma' | 'verruca' | 'ka' | 'gct'>('ka');

  const map = {
    papilloma: 'Squamous Papilloma & Condyloma Acuminatum (HPV 6 & 11): <1 cm papillary/pedunculated palate lesion. Use smoke evacuator/masking to avoid viral aerosol transmission during excision.',
    verruca: 'Verruca Vulgaris (HPV 2 & 57): Common cutaneous wart autoinoculated to lip vermilion or anterior oral mucosa.',
    ka: 'Keratoacanthoma: Dome-shaped nodule on upper lip/sun-exposed skin with central keratin plug & keratin pearls. Closely mimics SCC/BCC histologically; heals/exfoliates spontaneously yet conservatively excised.',
    gct: 'Granular Cell Tumor vs Congenital Epulis: GCT favors adult female dorsal tongue and induces Pseudoepitheliomatous Hyperplasia (PEH) mimicking SCC. Congenital Epulis occurs on newborn female anterior maxilla (S-100 negative).',
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => setSelected('ka')} className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold border ${selected === 'ka' ? 'bg-[#1B3A8C] text-white border-[#1B3A8C] dark:bg-[#C9A24B] dark:text-[#0B1F4D]' : 'bg-white dark:bg-[#0B1F4D] text-[#0B1F4D] dark:text-[#E6E8EC] border-[#E6E8EC] dark:border-[#1E3A8A]'}`}>Keratoacanthoma (SCC Mimic)</button>
        <button type="button" onClick={() => setSelected('papilloma')} className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold border ${selected === 'papilloma' ? 'bg-[#1B3A8C] text-white border-[#1B3A8C] dark:bg-[#C9A24B] dark:text-[#0B1F4D]' : 'bg-white dark:bg-[#0B1F4D] text-[#0B1F4D] dark:text-[#E6E8EC] border-[#E6E8EC] dark:border-[#1E3A8A]'}`}>Papilloma / Condyloma (HPV 6,11)</button>
        <button type="button" onClick={() => setSelected('verruca')} className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold border ${selected === 'verruca' ? 'bg-[#1B3A8C] text-white border-[#1B3A8C] dark:bg-[#C9A24B] dark:text-[#0B1F4D]' : 'bg-white dark:bg-[#0B1F4D] text-[#0B1F4D] dark:text-[#E6E8EC] border-[#E6E8EC] dark:border-[#1E3A8A]'}`}>Verruca Vulgaris (HPV 2,57)</button>
        <button type="button" onClick={() => setSelected('gct')} className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold border ${selected === 'gct' ? 'bg-[#1B3A8C] text-white border-[#1B3A8C] dark:bg-[#C9A24B] dark:text-[#0B1F4D]' : 'bg-white dark:bg-[#0B1F4D] text-[#0B1F4D] dark:text-[#E6E8EC] border-[#E6E8EC] dark:border-[#1E3A8A]'}`}>Granular Cell Tumor / PEH</button>
      </div>
      <div className="p-4 rounded-xl bg-[#FAF8F3] dark:bg-[#07122C] border border-[#E6E8EC] dark:border-[#1E3A8A] text-xs text-[#0B1F4D] dark:text-[#FAF8F3] leading-relaxed">
        {map[selected]}
      </div>
    </div>
  );
};
