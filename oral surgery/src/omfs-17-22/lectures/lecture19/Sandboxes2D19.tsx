import React, { useState } from 'react';
import { Sandbox2DCard } from '../../components/SandboxShells';

/**
 * 2D Sandbox 19.1: Cleft Lip & Palate Surgical Flap Geometry Designer
 */
export const Sandbox2D19FlapDesigner: React.FC = () => {
  const [mode, setMode] = useState<'lip' | 'palate'>('lip');
  const [lipTech, setLipTech] = useState<'millard' | 'tennison' | 'straight' | 'adhesion'>('millard');
  const [palateTech, setPalateTech] = useState<'langenbeck' | 'vy' | 'twoflap' | 'furlow'>('furlow');
  const [closurePct, setClosurePct] = useState(0.35);

  const lipDetails = {
    millard: {
      name: "Millard's Rotation-Advancement Flap",
      desc: 'Most prevalently used cleft lip repair: downward rotation of superiorly displaced medial lip segment + advancement of lateral lip flap to restore Cupid bow & philtrum.',
    },
    tennison: {
      name: 'Tennison-Randall Triangular Flap',
      desc: 'Geometric interdigitation of triangular flaps (similar to Z-plasty reconstruction) based on careful measurements of anatomical landmarks.',
    },
    straight: {
      name: 'Straight-Line (Rose-Thompson) Closure',
      desc: 'Rarely used as primary technique because straight vertical scar contracture causes notching of the vermilion border.',
    },
    adhesion: {
      name: 'Lip Adhesion (3 Months Pre-Definitive)',
      desc: 'Surgically approximates wide cleft segments (especially wide bilateral clefts) 3–9 months before definitive cheiloplasty.',
    },
  }[lipTech];

  const palateDetails = {
    langenbeck: {
      name: 'von Langenbeck Technique',
      desc: 'Bipedicled mucoperiosteal flaps on both sides of the cleft; closes nasal mucosa first, then approximates oral surface.',
    },
    vy: {
      name: 'V-Y Pushback Technique',
      desc: 'Lengthens soft palate and repositions levator muscle favorably, but denuded palatal bone impairs midfacial growth and increases fistula rate.',
    },
    twoflap: {
      name: 'Two-Flap Technique',
      desc: 'Elevates full-thickness mucoperiosteal flaps bilaterally while preserving the greater palatine neurovascular bundle.',
    },
    furlow: {
      name: 'The Furlow Technique (Double-Opposing Z-Plasty)',
      desc: 'Uses opposing Z-plasties of oral and nasal mucosa to lengthen the soft palate and reorient velar muscles while preventing longitudinal scar contracture.',
    },
  }[palateTech];

  const shift = closurePct * 34;

  return (
    <Sandbox2DCard
      indexLabel="Sandbox 19.1"
      title="Cleft Lip & Palate Surgical Flap Geometry Simulator"
      subtitle="Compare cleft lip (Millard, Tennison-Randall, Rose-Thompson) and cleft palate (von Langenbeck, V-Y Pushback, Two-Flap, Furlow Z-plasty) flap mechanics."
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => setMode('lip')}
            className={`min-h-[38px] rounded-lg border px-3.5 py-1.5 text-xs font-semibold ${
              mode === 'lip'
                ? 'border-[#C9A24B] bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                : 'border-[#E6E8EC] bg-[#FAF8F3] text-[#0B1F4D] dark:border-[#1E356D] dark:bg-[#081638] dark:text-[#FAF8F3]'
            }`}
          >
            Cleft Lip Flaps (3-Layer Closure)
          </button>
          <button
            type="button"
            onClick={() => setMode('palate')}
            className={`min-h-[38px] rounded-lg border px-3.5 py-1.5 text-xs font-semibold ${
              mode === 'palate'
                ? 'border-[#C9A24B] bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                : 'border-[#E6E8EC] bg-[#FAF8F3] text-[#0B1F4D] dark:border-[#1E356D] dark:bg-[#081638] dark:text-[#FAF8F3]'
            }`}
          >
            Cleft Palate Flaps (2–3 Layers)
          </button>
        </div>

        <span className="font-mono-tabular text-xs font-semibold text-[#1B3A8C] dark:text-[#C9A24B]">
          Approximation: {Math.round(closurePct * 100)}%
        </span>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-lg border border-[#E6E8EC] bg-[#FAF8F3] p-4 dark:border-[#1E356D] dark:bg-[#081638] lg:col-span-6">
          {mode === 'lip' ? (
            <svg viewBox="0 0 380 210" className="w-full" role="img" aria-label="Cleft lip incision geometry">
              {/* Nostril & alar base */}
              <ellipse cx="145" cy="48" rx="22" ry="14" fill="#0B1F4D" opacity="0.2" />
              <ellipse cx={235 - shift * 0.5} cy="48" rx={28 - shift * 0.15} ry="14" fill="#0B1F4D" opacity="0.2" />

              {/* Medial lip segment */}
              <path
                d={`M 70 65 L 170 65 Q 175 ${105 + shift * 0.3} 165 ${142 + shift * 0.35} L 70 ${142 + shift * 0.2} Z`}
                fill="#F2B5B8"
                stroke="#1B3A8C"
                strokeWidth="2"
              />
              {/* Lateral lip flap */}
              <path
                d={`M ${218 - shift} 65 L 315 65 L 315 150 L ${215 - shift} 150 Z`}
                fill="#E89FA3"
                stroke="#1B3A8C"
                strokeWidth="2"
              />

              {/* Incision lines by technique */}
              {lipTech === 'millard' && (
                <path
                  d={`M 168 68 Q 182 98 164 140 M ${216 - shift} 70 L ${202 - shift} 102 L ${214 - shift} 142`}
                  fill="none"
                  stroke="#C9A24B"
                  strokeWidth="3"
                  strokeDasharray="5 3"
                />
              )}
              {lipTech === 'tennison' && (
                <path
                  d={`M 166 68 L 166 108 L 182 122 L 164 140 M ${218 - shift} 68 L ${200 - shift} 118 L ${216 - shift} 142`}
                  fill="none"
                  stroke="#C9A24B"
                  strokeWidth="3"
                />
              )}
              {lipTech === 'straight' && (
                <path
                  d={`M 166 68 L 166 142 M ${216 - shift} 68 L ${216 - shift} 142`}
                  fill="none"
                  stroke="#DC2626"
                  strokeWidth="3"
                />
              )}
              {lipTech === 'adhesion' && (
                <rect
                  x={168}
                  y="92"
                  width={Math.max(8, 48 - shift)}
                  height="28"
                  fill="#C9A24B"
                  opacity="0.65"
                />
              )}

              <text x="190" y="185" textAnchor="middle" className="fill-[#0B1F4D] dark:fill-[#FAF8F3] text-[11px] font-semibold">
                {lipDetails.name}
              </text>
            </svg>
          ) : (
            <svg viewBox="0 0 380 210" className="w-full" role="img" aria-label="Cleft palate flap geometry">
              {/* Hard & soft palate outline */}
              <path d="M 85 160 C 85 45, 295 45, 295 160" fill="#F2B5B8" stroke="#1B3A8C" strokeWidth="2" />
              {/* Left & Right Flaps */}
              <path
                d={`M 110 155 L 118 68 L ${172 + shift * 0.48} 72 L ${172 + shift * 0.48} ${158 + (palateTech === 'vy' || palateTech === 'furlow' ? shift * 0.35 : 0)} Z`}
                fill="#E79399"
                stroke="#0B1F4D"
                strokeWidth="1.8"
              />
              <path
                d={`M 270 155 L 262 68 L ${208 - shift * 0.48} 72 L ${208 - shift * 0.48} ${158 + (palateTech === 'vy' || palateTech === 'furlow' ? shift * 0.35 : 0)} Z`}
                fill="#E79399"
                stroke="#0B1F4D"
                strokeWidth="1.8"
              />
              {/* Technique markings */}
              {palateTech === 'furlow' && (
                <path
                  d="M 150 120 L 188 140 L 152 162 M 230 120 L 192 140 L 228 162"
                  fill="none"
                  stroke="#C9A24B"
                  strokeWidth="2.8"
                />
              )}
              {palateTech === 'vy' && (
                <path d="M 135 100 L 190 52 L 245 100" fill="none" stroke="#C9A24B" strokeWidth="2.8" strokeDasharray="4 3" />
              )}
              {palateTech === 'langenbeck' && (
                <path d="M 108 74 L 108 152 M 272 74 L 272 152" fill="none" stroke="#C9A24B" strokeWidth="3" />
              )}
              {palateTech === 'twoflap' && (
                <circle cx="130" cy="126" r="6" fill="#1B3A8C" />
              )}
              {palateTech === 'twoflap' && (
                <circle cx="250" cy="126" r="6" fill="#1B3A8C" />
              )}
              <text x="190" y="195" textAnchor="middle" className="fill-[#0B1F4D] dark:fill-[#FAF8F3] text-[11px] font-semibold">
                {palateDetails.name}
              </text>
            </svg>
          )}

          <label className="mt-2 flex flex-col gap-1 text-xs font-medium text-[#0B1F4D] dark:text-[#FAF8F3]">
            <span>Simulate Flap Mobilization & Suturing</span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.02}
              value={closurePct}
              onChange={(e) => setClosurePct(Number(e.target.value))}
              className="pd-slider w-full"
            />
          </label>
        </div>

        <div className="space-y-3 lg:col-span-6">
          <div className="flex flex-wrap gap-1.5">
            {mode === 'lip'
              ? (
                  [
                    ['millard', "Millard Rotation-Advancement"],
                    ['tennison', 'Tennison-Randall'],
                    ['straight', 'Straight-Line'],
                    ['adhesion', 'Lip Adhesion'],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setLipTech(id)}
                    className={`min-h-[38px] rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                      lipTech === id
                        ? 'border-[#C9A24B] bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                        : 'border-[#E6E8EC] bg-[#FAF8F3] text-[#0B1F4D] dark:border-[#1E356D] dark:bg-[#081638] dark:text-[#FAF8F3]'
                    }`}
                  >
                    {label}
                  </button>
                ))
              : (
                  [
                    ['langenbeck', 'von Langenbeck'],
                    ['vy', 'V-Y Pushback'],
                    ['twoflap', 'Two-Flap'],
                    ['furlow', 'Furlow Z-Plasty'],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setPalateTech(id)}
                    className={`min-h-[38px] rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                      palateTech === id
                        ? 'border-[#C9A24B] bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                        : 'border-[#E6E8EC] bg-[#FAF8F3] text-[#0B1F4D] dark:border-[#1E356D] dark:bg-[#081638] dark:text-[#FAF8F3]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
          </div>

          <div className="rounded-lg border border-[#E6E8EC] bg-[#FAF8F3] p-4 text-xs dark:border-[#1E356D] dark:bg-[#081638]">
            <div className="font-bold text-[#1B3A8C] dark:text-[#C9A24B]">
              {mode === 'lip' ? lipDetails.name : palateDetails.name}
            </div>
            <p className="mt-1.5 leading-relaxed text-[#334155] dark:text-[#CBD5E1]">
              {mode === 'lip' ? lipDetails.desc : palateDetails.desc}
            </p>
            <div className="mt-3 border-t border-[#E6E8EC] pt-2.5 text-[11px] text-[#475569] dark:border-[#1E356D] dark:text-[#CBD5E1]">
              <strong>Post-Op Palatoplasty Care:</strong> Active sucking avoided for at least 2 weeks; elbow immobilizers may be used; breakdown causes oronasal fistula (most common at hard-soft palate junction).
            </div>
          </div>
        </div>
      </div>
    </Sandbox2DCard>
  );
};

/**
 * 2D Sandbox 19.2: Rule of 10's Surgical Readiness, Multidisciplinary Timeline & Bone Donor Matrix
 */
export const Sandbox2D19TimingAndGrafts: React.FC = () => {
  const [ageWeeks, setAgeWeeks] = useState(11);
  const [weightLbs, setWeightLbs] = useState(11);
  const [hbGdL, setHbGdL] = useState(10.6);
  const [donorSite, setDonorSite] = useState<'iliac' | 'cranium' | 'tibia' | 'symphysis' | 'substitutes'>('iliac');

  const passesRule = ageWeeks >= 10 && weightLbs >= 10 && hbGdL >= 10;

  const donorSpecs = {
    iliac: {
      name: 'Iliac Crest (Most Common)',
      pros: 'Easy harvest, abundant fresh autologous cancellous bone, simultaneous cleft preparation.',
      cons: 'Possible scarring, post-op pain, delayed ambulation, cutaneous nerve injury risk.',
    },
    cranium: {
      name: 'Cranium (Calvarial)',
      pros: 'Little resorption, less post-op pain, concealed scar.',
      cons: 'Longer operative time; rare serious risks (hematoma, seroma, dural tear/exposure, CSF leak).',
    },
    tibia: {
      name: 'Tibia',
      pros: 'Less bleeding, less pain/scarring, faster ambulation, shorter hospital stay.',
      cons: 'Relatively small bone yield; risk of epiphyseal cartilage injury & growth disturbance in children.',
    },
    symphysis: {
      name: 'Mandibular Symphysis',
      pros: 'Same embryonic origin (low resorption), same operative field, reduced discomfort.',
      cons: 'Risk to tooth roots and mental nerve; yield limited by mandibular development.',
    },
    substitutes: {
      name: 'Allogeneic / Synthetic Substitutes + Growth Factors',
      pros: 'DFDB, FDB, FDM, Hydroxyapatite (HA), TCP; combined with PRP / PRF growth factors to avoid donor-site morbidity.',
      cons: 'Lacks viable autologous osteoprogenitor cell transfer of fresh cancellous bone.',
    },
  }[donorSite];

  return (
    <Sandbox2DCard
      indexLabel="Sandbox 19.2"
      title="Rule of 10's Surgical Readiness, Care Timeline & Bone Graft Donor Matrix"
      subtitle="Verify infant anesthesia clearance for primary lip repair, trace lifelong surgical milestones, and weigh autologous donor sites."
    >
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 rounded-lg border border-[#E6E8EC] bg-[#FAF8F3] p-4 dark:border-[#1E356D] dark:bg-[#081638] lg:col-span-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">Rule of 10&apos;s Checker (CL Repair)</span>
            <span
              className={`font-mono-tabular text-xs font-bold ${
                passesRule ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'
              }`}
            >
              {passesRule ? 'CLEARED FOR CL REPAIR' : 'DEFER SURGERY'}
            </span>
          </div>

          <label className="flex flex-col gap-1 text-xs">
            <div className="flex justify-between">
              <span>Age (Minimum 10 weeks)</span>
              <span className="font-mono-tabular font-semibold">{ageWeeks} wks</span>
            </div>
            <input type="range" min={2} max={24} value={ageWeeks} onChange={(e) => setAgeWeeks(Number(e.target.value))} className="pd-slider" />
          </label>

          <label className="flex flex-col gap-1 text-xs">
            <div className="flex justify-between">
              <span>Weight (Minimum 10 lbs)</span>
              <span className="font-mono-tabular font-semibold">{weightLbs} lbs</span>
            </div>
            <input type="range" min={5} max={20} step={0.5} value={weightLbs} onChange={(e) => setWeightLbs(Number(e.target.value))} className="pd-slider" />
          </label>

          <label className="flex flex-col gap-1 text-xs">
            <div className="flex justify-between">
              <span>Hemoglobin (Minimum 10 g/dL)</span>
              <span className="font-mono-tabular font-semibold">{hbGdL.toFixed(1)} g/dL</span>
            </div>
            <input type="range" min={7.5} max={14} step={0.1} value={hbGdL} onChange={(e) => setHbGdL(Number(e.target.value))} className="pd-slider" />
          </label>
        </div>

        <div className="space-y-4 lg:col-span-7">
          <div className="rounded-lg border border-[#E6E8EC] bg-[#FAF8F3] p-4 dark:border-[#1E356D] dark:bg-[#081638]">
            <div className="text-xs font-bold text-[#0B1F4D] dark:text-[#FAF8F3] mb-2">
              Staged Multidisciplinary Surgical Timeline
            </div>
            <div className="grid grid-cols-2 gap-2 text-[11px] sm:grid-cols-3">
              {[
                ['> 10 weeks', 'Cleft Lip Repair'],
                ['9–18 months', 'Cleft Palate Repair'],
                ['3–5 years', 'Pharyngoplasty (Speech)'],
                ['6–9 (8–12) yrs', 'Alveolar Bone Graft'],
                ['14–16F / 16–18M', 'Orthognathic Surgery'],
                ['Skeletal Maturity', 'Rhinoplasty / Lip Revision'],
              ].map(([time, proc]) => (
                <div key={proc} className="rounded-md border border-[#E6E8EC] bg-white p-2 dark:border-[#1E356D] dark:bg-[#0B1F4D]">
                  <div className="font-mono-tabular font-bold text-[#1B3A8C] dark:text-[#C9A24B]">{time}</div>
                  <div className="mt-0.5 text-[#334155] dark:text-[#CBD5E1]">{proc}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-[#E6E8EC] bg-[#FAF8F3] p-4 dark:border-[#1E356D] dark:bg-[#081638]">
            <div className="flex flex-wrap gap-1.5 mb-2.5">
              {(
                [
                  ['iliac', 'Iliac Crest'],
                  ['cranium', 'Cranium'],
                  ['tibia', 'Tibia'],
                  ['symphysis', 'Symphysis'],
                  ['substitutes', 'Substitutes + PRP/PRF'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setDonorSite(id)}
                  className={`min-h-[34px] rounded-md border px-2.5 py-1 text-xs font-semibold ${
                    donorSite === id
                      ? 'border-[#C9A24B] bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                      : 'border-[#E6E8EC] bg-white text-[#0B1F4D] dark:border-[#1E356D] dark:bg-[#0B1F4D] dark:text-[#FAF8F3]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="text-xs">
              <div className="font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">{donorSpecs.name}</div>
              <p className="mt-1 text-[#334155] dark:text-[#CBD5E1]"><strong>Advantages:</strong> {donorSpecs.pros}</p>
              <p className="mt-0.5 text-[#334155] dark:text-[#CBD5E1]"><strong>Limitations:</strong> {donorSpecs.cons}</p>
            </div>
          </div>
        </div>
      </div>
    </Sandbox2DCard>
  );
};

/**
 * 2D Sandbox 19.3: Genetic Recurrence Risk, Epidemiology & Feeding Suction Simulator
 */
export const Sandbox2D19GeneticsAndFeeding: React.FC = () => {
  const [history, setHistory] = useState<'one_child' | 'two_children' | 'parent_and_child'>('one_child');
  const [cleftType, setCleftType] = useState<'isolated_cl' | 'cleft_palate'>('cleft_palate');

  const riskMap = {
    one_child: { pct: '2–4%', label: '1 previous child affected (unaffected parents)' },
    two_children: { pct: '~10%', label: '2 previous children affected' },
    parent_and_child: { pct: '17%', label: '1 parent + 1 child affected' },
  }[history];

  return (
    <Sandbox2DCard
      indexLabel="Sandbox 19.3"
      title="Genetic Counseling Recurrence, Epidemiology & Infant Feeding Seal Lab"
      subtitle="Explore empirical CLP recurrence risk scenarios and visualize why cleft palate disrupts negative-pressure bottle feeding."
    >
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-lg border border-[#E6E8EC] bg-[#FAF8F3] p-4 dark:border-[#1E356D] dark:bg-[#081638]">
          <div className="text-xs font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">Empirical CLP Recurrence Risk</div>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {(
              [
                ['one_child', '1 Affected Child'],
                ['two_children', '2 Affected Children'],
                ['parent_and_child', '1 Parent + 1 Child'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setHistory(id)}
                className={`min-h-[36px] rounded-md border px-2.5 py-1 text-xs font-semibold ${
                  history === id
                    ? 'border-[#C9A24B] bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                    : 'border-[#E6E8EC] bg-white text-[#0B1F4D] dark:border-[#1E356D] dark:bg-[#0B1F4D] dark:text-[#FAF8F3]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="mt-3 flex items-baseline justify-between rounded-md border border-[#E6E8EC] bg-white p-3.5 dark:border-[#1E356D] dark:bg-[#0B1F4D]">
            <span className="text-xs text-[#334155] dark:text-[#CBD5E1]">{riskMap.label}</span>
            <span className="font-mono-tabular text-xl font-bold text-[#1B3A8C] dark:text-[#C9A24B]">{riskMap.pct}</span>
          </div>

          <div className="mt-3 grid grid-cols-3 gap-2 text-center font-mono-tabular text-[11px]">
            <div className="rounded border border-[#E6E8EC] bg-white p-2 dark:border-[#1E356D] dark:bg-[#0B1F4D]">
              <div className="font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">1:500</div>
              <div className="text-[#475569] dark:text-[#CBD5E1]">Asians (CLP)</div>
            </div>
            <div className="rounded border border-[#E6E8EC] bg-white p-2 dark:border-[#1E356D] dark:bg-[#0B1F4D]">
              <div className="font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">1:1000</div>
              <div className="text-[#475569] dark:text-[#CBD5E1]">Whites (CLP)</div>
            </div>
            <div className="rounded border border-[#E6E8EC] bg-white p-2 dark:border-[#1E356D] dark:bg-[#0B1F4D]">
              <div className="font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">1:2000</div>
              <div className="text-[#475569] dark:text-[#CBD5E1]">African-Am. / Iso CP</div>
            </div>
          </div>
          <p className="mt-2.5 text-[11px] text-[#475569] dark:text-[#CBD5E1]">
            Distribution: Isolated CL 21–25% · Isolated CP 33–40% · CLP 35–46%. Syndromic links: Van der Woude, DiGeorge (velocardiofacial), Stickler, Trisomy 13 & 18.
          </p>
        </div>

        <div className="rounded-lg border border-[#E6E8EC] bg-[#FAF8F3] p-4 dark:border-[#1E356D] dark:bg-[#081638]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">Infant Feeding Negative-Pressure Seal</span>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => setCleftType('isolated_cl')}
                className={`rounded border px-2.5 py-1 text-xs font-semibold ${
                  cleftType === 'isolated_cl'
                    ? 'border-[#C9A24B] bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                    : 'border-[#E6E8EC] bg-white text-[#0B1F4D] dark:border-[#1E356D] dark:bg-[#0B1F4D] dark:text-[#FAF8F3]'
                }`}
              >
                Isolated CL
              </button>
              <button
                type="button"
                onClick={() => setCleftType('cleft_palate')}
                className={`rounded border px-2.5 py-1 text-xs font-semibold ${
                  cleftType === 'cleft_palate'
                    ? 'border-[#C9A24B] bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                    : 'border-[#E6E8EC] bg-white text-[#0B1F4D] dark:border-[#1E356D] dark:bg-[#0B1F4D] dark:text-[#FAF8F3]'
                }`}
              >
                Cleft Palate
              </button>
            </div>
          </div>

          <svg viewBox="0 0 360 135" className="mt-3 w-full" role="img" aria-label="Tongue palate feeding seal comparison">
            <rect x="18" y="12" width="324" height="110" rx="8" fill="#FFFFFF" stroke="#E6E8EC" />
            {/* Nasal Cavity */}
            <text x="180" y="32" textAnchor="middle" className="fill-[#64748B] text-[10px]">Nasal Cavity</text>
            {/* Palate Roof */}
            {cleftType === 'isolated_cl' ? (
              <path d="M 60 52 L 300 52" stroke="#1B3A8C" strokeWidth="8" strokeLinecap="round" />
            ) : (
              <>
                <path d="M 60 52 L 152 52 M 208 52 L 300 52" stroke="#DC2626" strokeWidth="8" strokeLinecap="round" />
                <path d="M 180 78 L 180 35" stroke="#DC2626" strokeWidth="2.5" strokeDasharray="4 3" />
                <text x="180" y="47" textAnchor="middle" className="fill-[#DC2626] text-[9px] font-bold">AIR LEAK</text>
              </>
            )}
            {/* Tongue + Nipple */}
            <path d="M 95 98 Q 180 68 265 98" fill="#E89FA3" stroke="#9A7627" strokeWidth="1.5" />
            <text x="180" y="112" textAnchor="middle" className="fill-[#0B1F4D] text-[10px] font-semibold">
              {cleftType === 'isolated_cl'
                ? 'Intact Tongue–Palate Seal → Normal Negative Pressure'
                : 'No Seal → Specialized Nipples & Bottles Required'}
            </text>
          </svg>
        </div>
      </div>
    </Sandbox2DCard>
  );
};
