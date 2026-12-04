import React, { useState } from 'react';
import { Sandbox2DCard } from '../../components/SandboxShells';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';

/**
 * 2D Sandbox 17.1: Hemangioma Natural History Timeline & Phase-Specific Therapy
 */
export const Sandbox2D17NaturalHistory: React.FC = () => {
  const [ageMonths, setAgeMonths] = useState(6);
  const [threatLevel, setThreatLevel] = useState<'routine' | 'sight-life'>('routine');
  const [kasabachMerritt, setKasabachMerritt] = useState(false);

  const stage =
    ageMonths <= 10 ? 'Proliferative Stage (0–10 mo)' : ageMonths <= 108 ? 'Involutive Stage (1–9 yrs)' : 'Involuted Stage (>9 yrs)';

  // Compute illustrative curve height strictly matching PDF milestones (peak ~10 mo, 50% resolved at 5 yrs = 60 mo, 90% at 9 yrs = 108 mo)
  const volumePct =
    ageMonths <= 10
      ? Math.round(15 + (ageMonths / 10) * 85)
      : ageMonths <= 60
      ? Math.round(100 - ((ageMonths - 10) / 50) * 50)
      : ageMonths <= 108
      ? Math.round(50 - ((ageMonths - 60) / 48) * 40)
      : 10;

  const therapyRecommendation =
    ageMonths <= 10
      ? threatLevel === 'routine'
        ? 'Watchful neglect with parent education and regular follow-up (non-threatening lesions).'
        : 'First-line Pharmacotherapy: Propranolol 1–3 mg/kg/day (best therapeutic modality) or Prednisolone 2 mg/kg orally (30–90% response, more side effects). Avoid Interferon α-2A/B (neurotoxic).'
      : ageMonths <= 108
      ? 'Corticosteroids are NOT effective here. Match to depth: PDL / Nd:YAG laser for superficial lesions; surgical resection for deep lesions.'
      : '40% of patients retain permanent residual changes (atrophy, scarring, fibrofatty tissue, telangiectasia) — treat with laser and surgical revision.';

  const lesionColor =
    ageMonths <= 10 ? '#DC2626' : ageMonths <= 108 ? '#7E3AF2' : '#D4A3A3';

  return (
    <Sandbox2DCard
      indexLabel="Sandbox 17.1"
      title="Hemangioma Natural History Timeline & Phase-Matched Therapy"
      subtitle="Scrub patient age from birth to 12 years to track endothelial proliferation, 5-year (50%) and 9-year (90%) involution milestones, and drug/laser indications."
    >
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Interactive SVG Growth Curve & Lesion Preview */}
        <div className="rounded-lg border border-[#E6E8EC] bg-[#FAF8F3] p-4 dark:border-[#1E356D] dark:bg-[#081638] lg:col-span-7">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">{stage}</span>
            <span className="font-mono-tabular text-xs font-semibold text-[#1B3A8C] dark:text-[#C9A24B]">
              Age: {ageMonths < 12 ? `${ageMonths} mo` : `${(ageMonths / 12).toFixed(1)} yrs`} · Lesion Mass: {volumePct}%
            </span>
          </div>

          <svg viewBox="0 0 540 220" className="w-full" role="img" aria-label="Hemangioma proliferation and involution curve">
            {/* Grid */}
            <line x1="45" y1="25" x2="45" y2="180" stroke="currentColor" className="text-[#CBD5E1] dark:text-[#1E356D]" strokeWidth="1.5" />
            <line x1="45" y1="180" x2="515" y2="180" stroke="currentColor" className="text-[#CBD5E1] dark:text-[#1E356D]" strokeWidth="1.5" />
            <line x1="92" y1="25" x2="92" y2="180" stroke="#C9A24B" strokeDasharray="4 4" strokeWidth="1.2" />
            <line x1="275" y1="25" x2="275" y2="180" stroke="#1B3A8C" strokeDasharray="4 4" strokeWidth="1" opacity="0.5" />
            <line x1="445" y1="25" x2="445" y2="180" stroke="#1B3A8C" strokeDasharray="4 4" strokeWidth="1" opacity="0.5" />

            {/* Growth & Involution Path */}
            <path
              d="M 45 162 Q 70 40 92 40 C 160 40 215 105 275 110 C 335 115 390 158 445 166 L 510 166"
              fill="none"
              stroke={lesionColor}
              strokeWidth="3.5"
              strokeLinecap="round"
            />

            {/* Milestone labels */}
            <text x="92" y="19" textAnchor="middle" className="fill-[#C9A24B] text-[10px] font-semibold">
              10 mo Peak
            </text>
            <text x="275" y="19" textAnchor="middle" className="fill-[#475569] dark:fill-[#CBD5E1] text-[10px]">
              5 yrs (50% resolved)
            </text>
            <text x="445" y="19" textAnchor="middle" className="fill-[#475569] dark:fill-[#CBD5E1] text-[10px]">
              9 yrs (90% resolved)
            </text>

            {/* Active Scrubber Marker */}
            {(() => {
              const xPos = 45 + (ageMonths / 144) * 465;
              const yPos = 180 - (volumePct / 100) * 140;
              return (
                <g>
                  <line x1={xPos} y1="25" x2={xPos} y2="180" stroke="#0B1F4D" className="dark:stroke-[#FAF8F3]" strokeWidth="1.2" />
                  <circle cx={xPos} cy={yPos} r="7" fill={lesionColor} stroke="#FAF8F3" strokeWidth="2.5" />
                </g>
              );
            })()}

            <text x="45" y="202" className="fill-[#64748B] text-[10px]">Birth</text>
            <text x="275" y="202" textAnchor="middle" className="fill-[#64748B] text-[10px]">5 Years</text>
            <text x="445" y="202" textAnchor="middle" className="fill-[#64748B] text-[10px]">9 Years</text>
            <text x="512" y="202" textAnchor="end" className="fill-[#64748B] text-[10px]">12 Years</text>
          </svg>

          <label className="mt-2 flex flex-col gap-1.5 text-xs font-medium text-[#0B1F4D] dark:text-[#FAF8F3]">
            <span>Patient Age Scrubber (0–144 months)</span>
            <input
              type="range"
              min={0}
              max={144}
              step={1}
              value={ageMonths}
              onChange={(e) => setAgeMonths(Number(e.target.value))}
              className="pd-slider w-full"
            />
          </label>
        </div>

        {/* Right: Clinical Controls & Outcomes */}
        <div className="flex flex-col justify-between gap-4 lg:col-span-5">
          <div className="space-y-3">
            <div className="text-xs font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">
              Clinical Presentation & Complication Toggles
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setThreatLevel('routine')}
                className={`min-h-[38px] rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  threatLevel === 'routine'
                    ? 'border-[#C9A24B] bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                    : 'border-[#E6E8EC] bg-white text-[#0B1F4D] dark:border-[#1E356D] dark:bg-[#081638] dark:text-[#FAF8F3]'
                }`}
              >
                Uncomplicated
              </button>
              <button
                type="button"
                onClick={() => setThreatLevel('sight-life')}
                className={`min-h-[38px] rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  threatLevel === 'sight-life'
                    ? 'border-[#C9A24B] bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                    : 'border-[#E6E8EC] bg-white text-[#0B1F4D] dark:border-[#1E356D] dark:bg-[#081638] dark:text-[#FAF8F3]'
                }`}
              >
                Sight / Airway Threatening
              </button>
              <button
                type="button"
                onClick={() => setKasabachMerritt((v) => !v)}
                className={`min-h-[38px] rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  kasabachMerritt
                    ? 'border-rose-600 bg-rose-600 text-white'
                    : 'border-[#E6E8EC] bg-white text-[#0B1F4D] dark:border-[#1E356D] dark:bg-[#081638] dark:text-[#FAF8F3]'
                }`}
              >
                Kasabach-Merritt Check
              </button>
            </div>

            <div className="rounded-lg border border-[#E6E8EC] bg-[#FAF8F3] p-3.5 text-xs leading-relaxed text-[#334155] dark:border-[#1E356D] dark:bg-[#081638] dark:text-[#CBD5E1]">
              <div className="font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">Recommended Management</div>
              <p className="mt-1">{therapyRecommendation}</p>
            </div>

            {kasabachMerritt && (
              <div className="rounded-lg border border-rose-500/60 bg-rose-50 p-3 text-xs text-rose-950 dark:bg-rose-950/50 dark:text-rose-100">
                <div className="flex items-center gap-1.5 font-bold">
                  <AlertTriangle className="h-4 w-4 text-rose-600 dark:text-rose-400" />
                  <span>Kasabach-Merritt Syndrome (30–40% Mortality)</span>
                </div>
                <p className="mt-1">
                  Rapidly growing vascular tumor + severe thrombocytopenia + microangiopathic hemolytic anemia + consumptive coagulopathy.
                </p>
              </div>
            )}
          </div>

          <div className="grid grid-cols-3 gap-2 text-center font-mono-tabular">
            <div className="rounded-md border border-[#E6E8EC] p-2 dark:border-[#1E356D]">
              <div className="text-sm font-bold text-[#1B3A8C] dark:text-[#C9A24B]">60%</div>
              <div className="text-[11px] text-[#475569] dark:text-[#CBD5E1]">Head & Neck</div>
            </div>
            <div className="rounded-md border border-[#E6E8EC] p-2 dark:border-[#1E356D]">
              <div className="text-sm font-bold text-[#1B3A8C] dark:text-[#C9A24B]">3:1</div>
              <div className="text-[11px] text-[#475569] dark:text-[#CBD5E1]">Female:Male</div>
            </div>
            <div className="rounded-md border border-[#E6E8EC] p-2 dark:border-[#1E356D]">
              <div className="text-sm font-bold text-[#1B3A8C] dark:text-[#C9A24B]">20%</div>
              <div className="text-[11px] text-[#475569] dark:text-[#CBD5E1]">Complications</div>
            </div>
          </div>
        </div>
      </div>
    </Sandbox2DCard>
  );
};

/**
 * 2D Sandbox 17.2: Selective Photothermolysis & Sclerosant Simulator
 */
export const Sandbox2D17LaserAndSclero: React.FC = () => {
  const [laserType, setLaserType] = useState<'pdl' | 'ktp' | 'ndyag'>('pdl');
  const [ectasiaGrade, setEctasiaGrade] = useState(2);
  const [scleroCategory, setScleroCategory] = useState<'osmotic' | 'chemical' | 'anticancer' | 'detergent'>('detergent');

  const laserSpecs = {
    pdl: {
      name: 'Pulsed Dye Laser (PDL)',
      depthMm: 0.9,
      oxyAbsorb: 'High oxyhemoglobin selectivity',
      scarringRisk: 'Low scarring/pigment risk (Treatment of choice for Capillary Malformations)',
      color: '#C9A24B',
    },
    ktp: {
      name: 'KTP / Copper Vapour / Argon',
      depthMm: 1.2,
      oxyAbsorb: 'Alternative for PDL-resistant lesions',
      scarringRisk: 'Higher risk of scarring, hypopigmentation & hyperpigmentation',
      color: '#D97706',
    },
    ndyag: {
      name: 'Nd:YAG Laser',
      depthMm: 2.2,
      oxyAbsorb: 'Deeper penetration for late proliferative/thick lesions',
      scarringRisk: 'Deeper thermal zone — use carefully to preserve surrounding tissue',
      color: '#1B3A8C',
    },
  }[laserType];

  const scleroDetails = {
    osmotic: { title: 'Osmotic Substances', agents: 'Hypertonic saline, salicylates', note: 'Dehydrates endothelial cells leading to sclerosis.' },
    chemical: { title: 'Chemical Substances', agents: 'Ethanol, iodine', note: 'Potent endothelial ablation; higher local tissue necrosis risk.' },
    anticancer: { title: 'Anticancer Substances', agents: 'Bleomycin (oil/aqueous)', note: 'Nearly 90% success rate in lymphatic malformations.' },
    detergent: { title: 'Detergents', agents: 'Polidocanol, sodium tetradecyl sulfate (STS), diatrizoate sodium', note: 'Widely used for venous malformations; combine with compartmentalization sutures in large lesions.' },
  }[scleroCategory];

  return (
    <Sandbox2DCard
      indexLabel="Sandbox 17.2"
      title="Selective Photothermolysis & Sclerotherapy Mechanics Lab"
      subtitle="Adjust vessel ectasia grade (I–IV) and laser chromophore penetration vs sclerosing agent classes."
    >
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Selective Photothermolysis SVG */}
        <div className="rounded-lg border border-[#E6E8EC] bg-[#FAF8F3] p-4 dark:border-[#1E356D] dark:bg-[#081638]">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
              Selective Thermolysis (Oxyhemoglobin Target)
            </span>
            <span className="font-mono-tabular text-xs font-semibold text-[#1B3A8C] dark:text-[#C9A24B]">
              Penetration: {laserSpecs.depthMm} mm · Grade {ectasiaGrade}
            </span>
          </div>

          <svg viewBox="0 0 420 170" className="w-full" role="img" aria-label="Laser penetration depth across skin layers">
            {/* Skin layers */}
            <rect x="20" y="30" width="380" height="24" fill="#F2C6B8" rx="3" />
            <rect x="20" y="54" width="380" height="48" fill="#E5989B" />
            <rect x="20" y="102" width="380" height="54" fill="#D4A373" rx="3" />
            <text x="28" y="46" className="fill-[#0B1F4D] text-[10px] font-semibold">Epidermis</text>
            <text x="28" y="72" className="fill-[#0B1F4D] text-[10px] font-semibold">Papillary Dermis (0.7–1 mm)</text>
            <text x="28" y="122" className="fill-[#0B1F4D] text-[10px] font-semibold">Reticular Dermis / Subcutis</text>

            {/* Ectatic vessels scaled by Grade I-IV */}
            {[150, 210, 270, 330].map((cx, i) => (
              <circle
                key={cx}
                cx={cx}
                cy={78 + (i % 2) * 10}
                r={5 + ectasiaGrade * 2.4}
                fill="#B91C1C"
                stroke="#FAF8F3"
                strokeWidth="1.2"
              />
            ))}

            {/* Laser Beam */}
            <polygon
              points={`225,8 255,8 ${255 + laserSpecs.depthMm * 8},${30 + laserSpecs.depthMm * 48} ${225 - laserSpecs.depthMm * 8},${30 + laserSpecs.depthMm * 48}`}
              fill={laserSpecs.color}
              opacity="0.38"
            />
            <line x1="240" y1="8" x2="240" y2={30 + laserSpecs.depthMm * 48} stroke={laserSpecs.color} strokeWidth="2.5" strokeDasharray="4 3" />
          </svg>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {(['pdl', 'ktp', 'ndyag'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setLaserType(t)}
                className={`min-h-[36px] rounded-md border px-2.5 py-1 text-xs font-semibold ${
                  laserType === t
                    ? 'border-[#C9A24B] bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                    : 'border-[#E6E8EC] bg-white text-[#0B1F4D] dark:border-[#1E356D] dark:bg-[#0B1F4D] dark:text-[#FAF8F3]'
                }`}
              >
                {t.toUpperCase()}
              </button>
            ))}
          </div>

          <label className="mt-3 flex flex-col gap-1 text-xs font-medium text-[#0B1F4D] dark:text-[#FAF8F3]">
            <span>Vessel Ectasia Grade (I–IV): Grade {ectasiaGrade}</span>
            <input
              type="range"
              min={1}
              max={4}
              step={1}
              value={ectasiaGrade}
              onChange={(e) => setEctasiaGrade(Number(e.target.value))}
              className="pd-slider w-full"
            />
          </label>
          <p className="mt-2 text-xs text-[#334155] dark:text-[#CBD5E1]">
            <strong className="text-[#0B1F4D] dark:text-[#FAF8F3]">{laserSpecs.name}:</strong> {laserSpecs.oxyAbsorb}. {laserSpecs.scarringRisk}. Average 2–6 sessions; leftover abnormally innervated papillary vessels cause recurrence.
          </p>
        </div>

        {/* Sclerotherapy & Compartmentalization */}
        <div className="flex flex-col justify-between rounded-lg border border-[#E6E8EC] bg-[#FAF8F3] p-4 dark:border-[#1E356D] dark:bg-[#081638]">
          <div>
            <div className="text-xs font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
              Sclerotherapy Agents & Venous / Lymphatic Compartmentalization
            </div>
            <p className="mt-1 text-xs text-[#475569] dark:text-[#CBD5E1]">
              Recurrence after sclerotherapy is caused by recanalization. Large venous lesions benefit from deep compartmentalization sutures + sclerosant prior to resection.
            </p>

            <div className="mt-3 grid grid-cols-2 gap-2">
              {(['osmotic', 'chemical', 'anticancer', 'detergent'] as const).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setScleroCategory(k)}
                  className={`min-h-[38px] rounded-md border px-3 py-1.5 text-left text-xs font-semibold capitalize ${
                    scleroCategory === k
                      ? 'border-[#C9A24B] bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                      : 'border-[#E6E8EC] bg-white text-[#0B1F4D] dark:border-[#1E356D] dark:bg-[#0B1F4D] dark:text-[#FAF8F3]'
                  }`}
                >
                  {k}
                </button>
              ))}
            </div>

            <div className="mt-3 rounded-lg border border-[#E6E8EC] bg-white p-3.5 text-xs dark:border-[#1E356D] dark:bg-[#0B1F4D]">
              <div className="font-bold text-[#1B3A8C] dark:text-[#C9A24B]">{scleroDetails.title}</div>
              <div className="mt-1 font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">Agents: {scleroDetails.agents}</div>
              <p className="mt-1 text-[#334155] dark:text-[#CBD5E1]">{scleroDetails.note}</p>
            </div>
          </div>

          <div className="mt-4 rounded-lg border border-[#E6E8EC] bg-white p-3 text-xs dark:border-[#1E356D] dark:bg-[#0B1F4D]">
            <div className="font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">Lymphatic Malformation Subtypes</div>
            <div className="mt-1 grid grid-cols-2 gap-2 text-[11px] text-[#334155] dark:text-[#CBD5E1]">
              <div>
                <span className="font-semibold">Macrocystic (&gt;2 cm³):</span> Cervical cystic hygroma; respects tissue planes, easier excision.
              </div>
              <div>
                <span className="font-semibold">Microcystic (&lt;2 cm³):</span> Floor of mouth, cheek, tongue lymphangioma; diffuse, multiple operations.
              </div>
            </div>
          </div>
        </div>
      </div>
    </Sandbox2DCard>
  );
};

/**
 * 2D Sandbox 17.3: Diagnostic Imaging Selector & ISSVA Differential Matrix
 */
export const Sandbox2D17ImagingTriage: React.FC = () => {
  const [modality, setModality] = useState<'mri' | 'ct' | 'doppler' | 'dsa' | 'intralesional'>('mri');

  const modalities = {
    mri: {
      name: 'MRI (Investigation of Choice)',
      role: 'Gold standard for soft-tissue extent, multiplanar mapping, tissue contrast, and distinguishing vascular anomaly subtypes.',
      bestFor: 'Suspected deep hemangioma, venous, lymphatic, or combined malformations.',
    },
    ct: {
      name: 'Contrast-Enhanced CT',
      role: 'Evaluates intraosseous lesions and bony margins before extensive surgical resection.',
      bestFor: 'Intraosseous jaw lesions and skeletal hypertrophy/distortion (up to 35% in VM, 80% in LM).',
    },
    doppler: {
      name: 'Grey-Scale US + Doppler',
      role: 'Distinguishes solid vs cystic components and detects presence or absence of high-flow arterial vessels.',
      bestFor: 'Rapid bedside screening of high-flow (AVM) vs low-flow (venous/lymphatic).',
    },
    dsa: {
      name: 'DSA Arterial Angiography',
      role: 'NOT first-line; reserved for mapping feeder arteries, draining veins, collateral flow, and therapeutic embolization.',
      bestFor: 'Arteriovenous malformations (AVMs) and endovascular intervention planning.',
    },
    intralesional: {
      name: 'Direct Intralesional Contrast',
      role: 'Direct puncture injection of contrast medium to outline slow-flow venous spaces.',
      bestFor: 'Analysis of low-flow venous malformations prior to sclerotherapy.',
    },
  }[modality];

  return (
    <Sandbox2DCard
      indexLabel="Sandbox 17.3"
      title="Diagnostic Imaging Modality Explorer & ISSVA Differential Board"
      subtitle="Select an imaging modality to verify its indication and compare Hemangioma vs Vascular Malformation clinical behavior."
    >
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-6">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ['mri', 'MRI (First Choice)'],
                ['ct', 'Contrast CT'],
                ['doppler', 'Doppler US'],
                ['dsa', 'DSA Angiography'],
                ['intralesional', 'Direct Contrast'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setModality(id)}
                className={`min-h-[38px] rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                  modality === id
                    ? 'border-[#C9A24B] bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                    : 'border-[#E6E8EC] bg-[#FAF8F3] text-[#0B1F4D] dark:border-[#1E356D] dark:bg-[#081638] dark:text-[#FAF8F3]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="rounded-lg border border-[#E6E8EC] bg-[#FAF8F3] p-4 text-xs dark:border-[#1E356D] dark:bg-[#081638]">
            <div className="flex items-center gap-1.5 font-bold text-[#1B3A8C] dark:text-[#C9A24B]">
              <CheckCircle2 className="h-4 w-4" />
              <span>{modalities.name}</span>
            </div>
            <p className="mt-2 leading-relaxed text-[#334155] dark:text-[#CBD5E1]">{modalities.role}</p>
            <p className="mt-2 font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">Best for: {modalities.bestFor}</p>
            <p className="mt-2 text-[11px] text-[#64748B] dark:text-[#94A3B8]">
              Note: Repeat clinical exam in 3–4 months improves diagnosis in equivocal cases; preoperative biopsy is seldom necessary.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto lg:col-span-6">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#E6E8EC] text-[#1B3A8C] dark:border-[#1E356D] dark:text-[#C9A24B]">
                <th className="py-2 pr-3 font-semibold">Feature</th>
                <th className="py-2 pr-3 font-semibold">Hemangioma (Tumor)</th>
                <th className="py-2 font-semibold">Vascular Malformation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6E8EC] text-[#334155] dark:divide-[#1E356D] dark:text-[#CBD5E1]">
              <tr>
                <td className="py-2 pr-3 font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">Endothelium</td>
                <td className="py-2 pr-3">Proliferating endothelial cells</td>
                <td className="py-2">Stable mature endothelium (no proliferation)</td>
              </tr>
              <tr>
                <td className="py-2 pr-3 font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">Gender</td>
                <td className="py-2 pr-3 font-mono-tabular">Female &gt; Male (3:1)</td>
                <td className="py-2">Equal sex distribution</td>
              </tr>
              <tr>
                <td className="py-2 pr-3 font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">Present at Birth</td>
                <td className="py-2 pr-3">Usually No (except congenital subtype)</td>
                <td className="py-2">Yes (always present; may appear later)</td>
              </tr>
              <tr>
                <td className="py-2 pr-3 font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">Natural Course</td>
                <td className="py-2 pr-3">Rapid proliferation then spontaneous involution</td>
                <td className="py-2">Proportionate lifelong growth; surges at puberty, pregnancy, trauma</td>
              </tr>
              <tr>
                <td className="py-2 pr-3 font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">Skeletal Change</td>
                <td className="py-2 pr-3">Rare</td>
                <td className="py-2 font-mono-tabular">Up to 35% (VM) / 80% (LM)</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </Sandbox2DCard>
  );
};
