import React, { useState } from 'react';
import { Sandbox2DCard } from '../../components/SandboxShells';

/**
 * 2D Sandbox 20.1: Sialolithiasis Duct Hydrodynamics & Management Selector
 */
export const Sandbox2D20Sialolithiasis: React.FC = () => {
  const [stonePos, setStonePos] = useState<'peripheral' | 'mid_duct' | 'intraglandular'>('mid_duct');
  const [stoneSizeMm, setStoneSizeMm] = useState(8);
  const [mealStimulated, setMealStimulated] = useState(true);

  const pressureRatio = mealStimulated ? Math.min(100, Math.round((stoneSizeMm / 20) * 85 + 15)) : 12;

  const recommendedTx =
    stonePos === 'peripheral' && stoneSizeMm <= 5
      ? 'Manipulation ("Milking the gland") near the ductal opening, or fine soft plastic catheter intubation + suction if non-impacted.'
      : stonePos === 'intraglandular' || stoneSizeMm >= 14
      ? 'Intraglandular / multiple stones or large hilar stones: Surgical gland removal (or hilar stone recovery via preauricular approach if parotid).'
      : 'Larger ductal sialolith: Surgical removal or Piezoelectric shockwave lithotripsy to fragment calculus + sialogogues to flush fragments.';

  return (
    <Sandbox2DCard
      indexLabel="Sandbox 20.1"
      title="Sialolithiasis Ductal Obstruction & Mealtime Pressure Simulator"
      subtitle="Place a salivary calculus (growth rate ~1 mm/year, up to 2 cm+) and trigger psychic/mealtime salivation to inspect pressure spikes and treatment selection."
    >
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-lg border border-[#E6E8EC] bg-[#FAF8F3] p-4 dark:border-[#1E356D] dark:bg-[#081638] lg:col-span-6">
          <svg viewBox="0 0 400 175" className="w-full" role="img" aria-label="Wharton duct sialolith obstruction diagram">
            {/* Gland acini */}
            <circle cx="65" cy="95" r={38 + (mealStimulated ? 8 : 0)} fill="#E6B85C" stroke="#9A7627" strokeWidth="2" />
            <text x="65" y="99" textAnchor="middle" className="fill-[#0B1F4D] text-[10px] font-bold">
              Gland
            </text>

            {/* Duct Lumen */}
            <path d="M 102 95 L 355 95" stroke="#0284C7" strokeWidth="18" strokeLinecap="round" opacity="0.25" />
            <path d="M 102 95 L 355 95" stroke="#0284C7" strokeWidth="2" />

            {/* Backing pressure highlight */}
            {mealStimulated && (
              <rect
                x="102"
                y="87"
                width={stonePos === 'intraglandular' ? 28 : stonePos === 'mid_duct' ? 120 : 210}
                height="16"
                fill="#DC2626"
                opacity={pressureRatio / 140}
              />
            )}

            {/* Sialolith */}
            {(() => {
              const cx = stonePos === 'intraglandular' ? 92 : stonePos === 'mid_duct' ? 225 : 322;
              const r = 6 + stoneSizeMm * 0.55;
              return <circle cx={cx} cy="95" r={r} fill="#FEF3C7" stroke="#9A7627" strokeWidth="2" />;
            })()}

            <text x="355" y="75" textAnchor="end" className="fill-[#475569] dark:fill-[#CBD5E1] text-[10px]">
              Oral Papilla
            </text>
            <text x="200" y="155" textAnchor="middle" className="fill-[#0B1F4D] dark:fill-[#FAF8F3] font-mono-tabular text-xs font-bold">
              Intraductal Pressure: {pressureRatio}% · Estimated Formation Time: ~{stoneSizeMm} yrs
            </text>
          </svg>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setMealStimulated((v) => !v)}
              className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-semibold ${
                mealStimulated ? 'bg-[#DC2626] text-white' : 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
              }`}
            >
              {mealStimulated ? 'Mealtime Salivation: Active (Painful Swelling)' : 'Resting Baseline Flow'}
            </button>
            <span className="text-[11px] text-[#475569] dark:text-[#CBD5E1]">90% occur in Submandibular</span>
          </div>
        </div>

        <div className="space-y-3 lg:col-span-6">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ['peripheral', 'Peripheral (Near Papilla)'],
                ['mid_duct', 'Mid-Duct (Wharton Bend)'],
                ['intraglandular', 'Intraglandular / Hilum'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setStonePos(id)}
                className={`min-h-[38px] rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                  stonePos === id
                    ? 'border-[#C9A24B] bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                    : 'border-[#E6E8EC] bg-[#FAF8F3] text-[#0B1F4D] dark:border-[#1E356D] dark:bg-[#081638] dark:text-[#FAF8F3]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <label className="flex flex-col gap-1 text-xs font-medium text-[#0B1F4D] dark:text-[#FAF8F3]">
            <div className="flex justify-between">
              <span>Calculus Diameter (1–20 mm; ~1 mm/yr growth)</span>
              <span className="font-mono-tabular font-semibold">{stoneSizeMm} mm</span>
            </div>
            <input type="range" min={2} max={20} value={stoneSizeMm} onChange={(e) => setStoneSizeMm(Number(e.target.value))} className="pd-slider" />
          </label>

          <div className="rounded-lg border border-[#E6E8EC] bg-[#FAF8F3] p-3.5 text-xs dark:border-[#1E356D] dark:bg-[#081638]">
            <div className="font-bold text-[#1B3A8C] dark:text-[#C9A24B]">Recommended Removal Strategy</div>
            <p className="mt-1 text-[#334155] dark:text-[#CBD5E1]">{recommendedTx}</p>
            <p className="mt-2 text-[11px] text-[#64748B] dark:text-[#94A3B8]">
              Imaging: Occlusal, AP, lateral oblique radiographs + Sialography (contraindicated if acute suppuration is present!).
            </p>
          </div>
        </div>
      </div>
    </Sandbox2DCard>
  );
};

/**
 * 2D Sandbox 20.2: Inflammatory vs Autoimmune vs Salivary Tumors Differential Board
 */
export const Sandbox2D20TumorsAndSialadenitis: React.FC = () => {
  const [entity, setEntity] = useState<'mumps' | 'acute_bact' | 'sjogren' | 'pleomorphic' | 'warthin' | 'mucoepidermoid' | 'acc'>('sjogren');

  const specs = {
    mumps: {
      cat: 'Viral Sialadenitis (Paramyxovirus)',
      profile: 'Incubation 2–3 wks; bilateral firm parotid swelling (simultaneous or 24–48 h apart) elevating earlobe; trismus, ear pain.',
      keySign: 'Self-limiting (~1 week); droplet spread; symptomatic antipyretics.',
    },
    acute_bact: {
      cat: 'Acute Bacterial Sialadenitis (Staph. aureus)',
      profile: 'Unilateral tense painful angle-of-jaw swelling in debilitated/dehydrated patients or on anticholinergics/diuretics.',
      keySign: 'Purulent discharge expressed from Stenson papilla; leukocytosis. Do NOT perform sialography during suppuration!',
    },
    sjogren: {
      cat: 'Autoimmune · Sjögren Syndrome (10:1 F:M, >40 yrs)',
      profile: 'Primary (dry eyes + xerostomia) or Secondary (+ rheumatoid arthritis / SLE). Elevated salivary IgA, K, Na.',
      keySign: 'Sialogram shows cavitary defects: "Branchless fruit-laden tree" or "cherry blossom" appearance.',
    },
    pleomorphic: {
      cat: 'Benign Mixed Tumor (>50% all salivary, 90% benign)',
      profile: '4th–6th decade, female > male; parotid > palate > lip > submandibular. Painless, firm, movable, non-ulcerating.',
      keySign: 'Excise with margins preserving facial nerve; NEVER spill tumor cells (highly implantable); radioresistant.',
    },
    warthin: {
      cat: 'Benign Parotid Tumor (5th Decade Males)',
      profile: 'Strongly linked to smoking; parotid angle/ramus mass; may be bilateral sequentially.',
      keySign: 'Sialogram shows non-filling space-occupying mass; treated by surgical excision.',
    },
    mucoepidermoid: {
      cat: 'Most Common Malignant Tumor (Also Children)',
      profile: 'Graded Low / Intermediate / High; equal sex distribution; high-grade causes pain, ulceration, facial palsy, lung/bone/brain metastases.',
      keySign: 'Intraoral lesions undergo cystic degeneration mimicking a mucocele — biopsy mandatory; radical excision.',
    },
    acc: {
      cat: 'Adenoid Cystic Carcinoma ("Cylindroma")',
      profile: 'Slow growing swelling that can mimic benign lesion clinically/histologically.',
      keySign: 'Marked local destructiveness & perineural invasion; radioresistant — radical surgical excision.',
    },
  }[entity];

  return (
    <Sandbox2DCard
      indexLabel="Sandbox 20.2"
      title="Salivary Gland Pathology & Sialography Pattern Explorer"
      subtitle="Compare viral/bacterial sialadenitis, Sjögren syndrome ('cherry blossom' sialogram), and benign vs malignant salivary tumors."
    >
      <div className="mb-4 flex flex-wrap gap-1.5">
        {(
          [
            ['mumps', 'Mumps'],
            ['acute_bact', 'Acute Bacterial'],
            ['sjogren', "Sjögren Syndrome"],
            ['pleomorphic', 'Pleomorphic Adenoma'],
            ['warthin', "Warthin Tumor"],
            ['mucoepidermoid', 'Mucoepidermoid Ca'],
            ['acc', 'Adenoid Cystic Ca'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setEntity(id)}
            className={`min-h-[36px] rounded-lg border px-2.5 py-1 text-xs font-semibold ${
              entity === id
                ? 'border-[#C9A24B] bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                : 'border-[#E6E8EC] bg-[#FAF8F3] text-[#0B1F4D] dark:border-[#1E356D] dark:bg-[#081638] dark:text-[#FAF8F3]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-lg border border-[#E6E8EC] bg-[#FAF8F3] p-4 dark:border-[#1E356D] dark:bg-[#081638] lg:col-span-5">
          <svg viewBox="0 0 300 175" className="w-full" role="img" aria-label="Sialogram arborization visual">
            <rect x="10" y="10" width="280" height="155" rx="8" fill="#0B1F4D" />
            {/* Main duct tree */}
            <path d="M 35 90 L 140 90 L 210 55 M 140 90 L 220 92 M 140 90 L 210 128" stroke="#93C5FD" strokeWidth="3.5" fill="none" strokeLinecap="round" />
            {entity === 'sjogren' && (
              <>
                <circle cx="215" cy="52" r="9" fill="#E0F2FE" />
                <circle cx="235" cy="70" r="8" fill="#E0F2FE" />
                <circle cx="225" cy="94" r="10" fill="#E0F2FE" />
                <circle cx="215" cy="130" r="9" fill="#E0F2FE" />
                <circle cx="188" cy="116" r="7" fill="#E0F2FE" />
              </>
            )}
            {(entity === 'pleomorphic' || entity === 'warthin' || entity === 'mucoepidermoid' || entity === 'acc') && (
              <>
                <circle cx="205" cy="92" r="28" fill="#C9A24B" opacity="0.35" stroke="#C9A24B" strokeDasharray="4 3" />
                <text x="205" y="96" textAnchor="middle" className="fill-[#FAF8F3] text-[9px] font-bold">
                  Non-filling Mass
                </text>
              </>
            )}
            {entity === 'acute_bact' && (
              <text x="150" y="145" textAnchor="middle" className="fill-rose-300 text-[10px] font-bold">
                Sialography CONTRAINDICATED in Suppuration
              </text>
            )}
            {entity === 'sjogren' && (
              <text x="150" y="152" textAnchor="middle" className="fill-[#C9A24B] text-[10px] font-semibold">
                "Branchless fruit-laden tree" / "Cherry blossom"
              </text>
            )}
          </svg>
        </div>

        <div className="space-y-2.5 rounded-lg border border-[#E6E8EC] bg-[#FAF8F3] p-4 text-xs dark:border-[#1E356D] dark:bg-[#081638] lg:col-span-7">
          <div className="font-bold text-[#1B3A8C] dark:text-[#C9A24B]">{specs.cat}</div>
          <p className="leading-relaxed text-[#334155] dark:text-[#CBD5E1]">{specs.profile}</p>
          <div className="rounded-md border border-[#E6E8EC] bg-white p-3 dark:border-[#1E356D] dark:bg-[#0B1F4D]">
            <span className="font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">Key Clinical / Surgical Rule: </span>
            <span className="text-[#334155] dark:text-[#CBD5E1]">{specs.keySign}</span>
          </div>
          <p className="text-[11px] text-[#64748B] dark:text-[#94A3B8]">
            Also note Necrotizing Sialometaplasia: ischemic minor-gland inflammation with squamous metaplasia mimicking malignancy clinically & histologically.
          </p>
        </div>
      </div>
    </Sandbox2DCard>
  );
};

/**
 * 2D Sandbox 20.3: Frey's Syndrome Autonomic Miswiring & Surgical Complications
 */
export const Sandbox2D20FreyAndComplications: React.FC = () => {
  const [eatingStimulus, setEatingStimulus] = useState(true);
  const [compTab, setCompTab] = useState<'frey' | 'facial_palsy' | 'fistula' | 'xerostomia'>('frey');

  const compText = {
    frey: 'Frey Syndrome (Gustatory Sweating): Auriculotemporal postganglionic parasympathetic fibers (from otic ganglion) mistakenly unite with superior cervical sympathetic fibers supplying facial sweat glands → sweating & flushing on eating.',
    facial_palsy: 'Transient Facial Nerve Weakness (1–3 h post-op): Most often marginal mandibular branch (lip depressor) or zygomatic branch (orbicularis oculi → corneal protection needed). Full recovery usually in days–months.',
    fistula: 'Salivary Fistulae & Sialoceles: Saliva collects under skin flap draining through wound. Treat with fluid aspiration, compression dressings, and avoiding salivary stimulants.',
    xerostomia: 'Xerostomia vs Sialorrhea: Dry mouth (medications, aging, radiation, Sjögren) causes foamy saliva, leathery fissured tongue, candidiasis & cervical caries (treat with pilocarpine/hygiene). Sialorrhea treats with atropine or duct transposition/ligation.',
  }[compTab];

  return (
    <Sandbox2DCard
      indexLabel="Sandbox 20.3"
      title="Frey's Syndrome Autonomic Reinnervation & Post-Surgical Complications"
      subtitle="Toggle mastication/salivary stimulus to trace aberrant otic-to-sweat-gland signaling alongside facial paresis, sialoceles, and xerostomia."
    >
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-lg border border-[#E6E8EC] bg-[#FAF8F3] p-4 dark:border-[#1E356D] dark:bg-[#081638] lg:col-span-6">
          <svg viewBox="0 0 380 165" className="w-full" role="img" aria-label="Frey syndrome aberrant nerve pathway">
            <rect x="14" y="14" width="115" height="44" rx="6" fill="#1B3A8C" />
            <text x="71" y="34" textAnchor="middle" className="fill-white text-[10px] font-bold">Otic Ganglion</text>
            <text x="71" y="48" textAnchor="middle" className="fill-[#E6E8EC] text-[9px]">Parasympathetic</text>

            <path
              d="M 129 36 L 205 62"
              stroke={eatingStimulus ? '#C9A24B' : '#94A3B8'}
              strokeWidth="3"
              strokeDasharray={eatingStimulus ? 'none' : '4 3'}
            />

            <rect x="14" y="102" width="115" height="44" rx="6" fill="#0B1F4D" />
            <text x="71" y="122" textAnchor="middle" className="fill-white text-[10px] font-bold">Sup. Cervical Gang.</text>
            <text x="71" y="136" textAnchor="middle" className="fill-[#E6E8EC] text-[9px]">Sympathetic</text>

            <path d="M 129 124 L 205 90" stroke="#64748B" strokeWidth="2" strokeDasharray="4 3" />

            {/* Aberrant union site */}
            <circle cx="212" cy="76" r="14" fill={eatingStimulus ? '#DC2626' : '#94A3B8'} />
            <text x="212" y="80" textAnchor="middle" className="fill-white text-[9px] font-bold">Union</text>

            <path d="M 226 76 L 285 76" stroke={eatingStimulus ? '#C9A24B' : '#94A3B8'} strokeWidth="3" />

            <rect x="285" y="46" width="82" height="60" rx="8" fill={eatingStimulus ? '#FEF2F2' : '#FFFFFF'} stroke="#C9A24B" />
            <text x="326" y="72" textAnchor="middle" className="fill-[#0B1F4D] text-[10px] font-bold">Sweat Glands</text>
            <text x="326" y="88" textAnchor="middle" className={`text-[9px] font-semibold ${eatingStimulus ? 'fill-[#DC2626]' : 'fill-[#64748B]'}`}>
              {eatingStimulus ? 'Sweating & Flush' : 'Idle'}
            </text>
          </svg>

          <button
            type="button"
            onClick={() => setEatingStimulus((v) => !v)}
            className="mt-2 min-h-[38px] w-full rounded-lg bg-[#1B3A8C] px-3 py-1.5 text-xs font-semibold text-white dark:bg-[#C9A24B] dark:text-[#0B1F4D]"
          >
            {eatingStimulus ? 'Salivary / Eating Stimulus: ON' : 'Salivary / Eating Stimulus: OFF'}
          </button>
        </div>

        <div className="space-y-3 lg:col-span-6">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ['frey', "Frey's Syndrome"],
                ['facial_palsy', 'Facial Paresis'],
                ['fistula', 'Fistula / Sialocele'],
                ['xerostomia', 'Xerostomia / Sialorrhea'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setCompTab(id)}
                className={`min-h-[36px] rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                  compTab === id
                    ? 'border-[#C9A24B] bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                    : 'border-[#E6E8EC] bg-[#FAF8F3] text-[#0B1F4D] dark:border-[#1E356D] dark:bg-[#081638] dark:text-[#FAF8F3]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="rounded-lg border border-[#E6E8EC] bg-[#FAF8F3] p-4 text-xs leading-relaxed text-[#334155] dark:border-[#1E356D] dark:bg-[#081638] dark:text-[#CBD5E1]">
            {compText}
          </div>
        </div>
      </div>
    </Sandbox2DCard>
  );
};
