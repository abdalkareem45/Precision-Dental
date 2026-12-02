import React, { useState } from 'react';
import { Layers, Scissors, ArrowUpRight, AlertCircle } from 'lucide-react';

// 2.1: Tallgren Resorption Curve & Osteoporosis vs. Osteomalacia Matrix Lab
export const TallgrenResorptionLab: React.FC = () => {
  const [years, setYears] = useState(5);
  const [condition, setCondition] = useState<'normal' | 'osteoporosis' | 'osteomalacia'>('normal');

  // Tallgren (1972): Year 1 loss ~1.0 mm (10x subsequent ~0.1 mm/yr), Mandible 4x Maxilla
  const factor = condition === 'normal' ? 1 : condition === 'osteoporosis' ? 1.45 : 1.35;
  const maxLoss = +(years >= 1 ? (0.25 + (years - 1) * 0.03) * factor : years * 0.25 * factor).toFixed(2);
  const mandLoss = +(maxLoss * 4).toFixed(2);

  return (
    <div className="rounded-xl border border-[#D5D9E2] dark:border-[#1E356B] bg-white dark:bg-[#0D1B3E] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E6E8EC] dark:border-[#1E356B]">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-[#1B3A8C] dark:text-[#C9A24B]">
            2D Lab 2.1 · Tallgren (1972) Bone Remodeling Physics
          </div>
          <h4 className="text-base font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
            Edentulous Resorption Curve & Metabolic Bone Matrix
          </h4>
        </div>
        <div className="font-mono-tabular text-xs font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
          Mandible : Maxilla Ratio = 4 : 1
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mt-4 items-center">
        <div className="lg:col-span-7">
          <svg viewBox="0 0 380 190" className="w-full rounded-lg bg-[#0B1F4D] border border-[#1B3A8C]">
            {/* Grid */}
            <line x1="48" y1="155" x2="355" y2="155" stroke="#E6E8EC" strokeWidth="1.5" />
            <line x1="48" y1="20" x2="48" y2="155" stroke="#E6E8EC" strokeWidth="1.5" />
            <text x="160" y="178" fill="#E6E8EC" fontSize="10">Years Edentulous (0–10 yr)</text>
            <text x="15" y="105" fill="#E6E8EC" fontSize="10" transform="rotate(-90 15 105)">Loss (mm)</text>

            {/* Year 1 steep zone */}
            <rect x="48" y="20" width="30" height="135" fill="#C9A24B" opacity="0.16" />
            <text x="52" y="34" fill="#C9A24B" fontSize="8.5" fontWeight="700">Yr 1 (10×)</text>

            {/* Maxilla curve (1x) */}
            <polyline
              points="48,155 78,146 140,143 230,140 350,136"
              fill="none"
              stroke="#60A5FA"
              strokeWidth="2.5"
            />
            {/* Mandible curve (4x) */}
            <polyline
              points={`48,155 78,${155 - 36 * factor} 140,${155 - 45 * factor} 230,${155 - 56 * factor} 350,${155 - 70 * factor}`}
              fill="none"
              stroke="#C9A24B"
              strokeWidth="3"
            />
            {/* Current Year Marker */}
            <line
              x1={48 + (years / 10) * 302}
              y1="20"
              x2={48 + (years / 10) * 302}
              y2="155"
              stroke="#FAF8F3"
              strokeDasharray="3 3"
            />
            <text x="245" y="42" fill="#C9A24B" fontSize="10" fontWeight="700">Mandible: {mandLoss} mm</text>
            <text x="245" y="56" fill="#60A5FA" fontSize="10" fontWeight="700">Maxilla: {maxLoss} mm</text>
          </svg>
        </div>

        <div className="lg:col-span-5 space-y-3">
          <label className="block">
            <div className="flex justify-between text-xs font-semibold text-[#0B1F4D] dark:text-[#FAF8F3] mb-1">
              <span>Denture Wearing Duration</span>
              <span className="font-mono-tabular text-[#1B3A8C] dark:text-[#C9A24B]">{years} Years</span>
            </div>
            <input
              type="range"
              min={1}
              max={10}
              value={years}
              onChange={(e) => setYears(Number(e.target.value))}
              className="pd-slider w-full"
            />
          </label>

          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ['normal', 'Normal Mineralization'],
                ['osteoporosis', 'Osteoporosis'],
                ['osteomalacia', 'Osteomalacia'],
              ] as [typeof condition, string][]
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setCondition(k)}
                className={`px-2.5 py-1.5 rounded text-xs font-medium transition-colors ${
                  condition === k
                    ? 'bg-[#1B3A8C] text-white'
                    : 'bg-[#FAF8F3] dark:bg-[#122350] text-[#0B1F4D] dark:text-[#E6E8EC] border border-[#D5D9E2] dark:border-[#1E356B]'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>

          <div className="rounded-lg bg-[#FAF8F3] dark:bg-[#122350] border border-[#E6E8EC] dark:border-[#1E356B] p-3 text-xs text-[#0B1F4D] dark:text-[#E6E8EC] space-y-1">
            {condition === 'normal' && (
              <p><strong>Normal Balance:</strong> Most bone loss occurs in Year 1 (up to 1 mm/yr, 10× subsequent years). Maxilla spreads load over broad palatal vault.</p>
            )}
            {condition === 'osteoporosis' && (
              <p><strong>Osteoporosis:</strong> Total bone mass reduced, but the <em>ratio of osteoid to mineralized bone remains NORMAL</em>. Common systemic cofactor in rapid denture ridge loss.</p>
            )}
            {condition === 'osteomalacia' && (
              <p><strong>Osteomalacia:</strong> Defective mineralization yields an <em>INCREASED ratio of unmineralized osteoid to mineralized bone</em>.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// 2.2: Vestibuloplasty Cross-Section Comparator (Kazanjian, Clark, Obwegeser, Trauner)
export const VestibuloplastyComparatorLab: React.FC = () => {
  const [tech, setTech] = useState<'kazanjian' | 'clark' | 'obwegeser' | 'trauner'>('obwegeser');

  const data = {
    kazanjian: {
      title: 'Kazanjian Technique (1924)',
      site: 'Labial Anterior Mandible (Requires ≥15 mm bone height)',
      flap: 'Pedicled mucosal flap raised from INNER LIP & sutured down into deepened labial periosteum.',
      healing: 'Exposed lip donor site heals by secondary epithelialization.',
      drawback: 'Relapse / loss of vestibular depth and visible lip vermilion scar contracture.',
    },
    clark: {
      title: 'Clark’s Technique',
      site: 'Labial Mandible / Maxilla (Requires ≥15 mm height)',
      flap: 'Mucosal flap raised from ALVEOLAR CREST side; supraperiosteal dissection deepens sulcus.',
      healing: 'Flap edge sutured to depth of periosteum + percutaneous chin mattress sutures; periosteum heals secondarily.',
      drawback: 'Less lip scarring than Kazanjian, but secondary ridge healing can still allow ~50% relapse.',
    },
    obwegeser: {
      title: 'Obwegeser (1959) Submucosal / Graft Vestibuloplasty',
      site: 'Labial +/- Combined Lingual Floor Lowering',
      flap: 'Split-thickness palatal mucosa or split-thickness skin graft covers denuded alveolar periosteum.',
      healing: 'Stent / existing denture fixed 7–10 days stabilizes graft directly onto periosteum.',
      drawback: 'Minimal relapse compared to ungrafted techniques; palatal/skin donor morbidity.',
    },
    trauner: {
      title: 'Trauner Lingual Floor-of-Mouth Vestibuloplasty',
      site: 'Lingual Posterior Mandible',
      flap: 'Detaches mylohyoid muscle from lingual crest & secures floor mucosa lower toward inferior border.',
      healing: 'Often combined with buccal Obwegeser vestibuloplasty for total ridge exposure.',
      drawback: 'Risk of hematoma or lingual nerve / submandibular duct irritation if poorly retracted.',
    },
  };

  const active = data[tech];

  return (
    <div className="rounded-xl border border-[#D5D9E2] dark:border-[#1E356B] bg-white dark:bg-[#0D1B3E] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E6E8EC] dark:border-[#1E356B]">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-[#1B3A8C] dark:text-[#C9A24B]">
            2D Lab 2.2 · Sulcus Extension Mechanics
          </div>
          <h4 className="text-base font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
            Vestibuloplasty Flap & Graft Cross-Section Comparator
          </h4>
        </div>
        <span className="font-mono-tabular text-xs font-semibold text-[#1B3A8C] dark:text-[#C9A24B]">
          Criterion: ≥ 15 mm Anterior Bone Height
        </span>
      </div>

      <div className="flex flex-wrap gap-2 mt-4">
        {(Object.keys(data) as (keyof typeof data)[]).map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => setTech(k)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors border ${
              tech === k
                ? 'bg-[#0B1F4D] dark:bg-[#1B3A8C] text-[#FAF8F3] border-[#C9A24B]'
                : 'bg-[#FAF8F3] dark:bg-[#122350] text-[#0B1F4D] dark:text-[#E6E8EC] border-[#D5D9E2] dark:border-[#1E356B]'
            }`}
          >
            {data[k].title.split(' ')[0]} {k === 'obwegeser' ? '(Graft)' : k === 'trauner' ? '(Lingual)' : '(Ungrafted)'}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mt-4 items-center">
        <div className="lg:col-span-5">
          <svg viewBox="0 0 260 180" className="w-full rounded-lg bg-[#0B1F4D] border border-[#1B3A8C]">
            {/* Mandibular bone cross section */}
            <rect x="105" y="45" width="50" height="115" rx="22" fill="#F0E7D4" />
            <text x="115" y="105" fill="#0B1F4D" fontSize="9" fontWeight="700">15mm+</text>
            {/* Lip on left */}
            <path d="M25,35 Q65,40 65,120 L25,155 Z" fill="#D87782" opacity="0.85" />
            {/* Tongue/Floor on right */}
            <path d="M195,55 Q235,60 235,145 L165,155 Z" fill="#A63C46" opacity="0.85" />

            {/* Flap / Graft indicator */}
            {tech === 'kazanjian' && (
              <path d="M62,55 C68,95 85,125 103,125" fill="none" stroke="#C9A24B" strokeWidth="4" />
            )}
            {tech === 'clark' && (
              <path d="M105,52 C88,75 75,118 68,142" fill="none" stroke="#60A5FA" strokeWidth="4" />
            )}
            {tech === 'obwegeser' && (
              <path d="M102,48 L102,128 L72,128" fill="none" stroke="#34D399" strokeWidth="4.5" />
            )}
            {tech === 'trauner' && (
              <path d="M156,55 L158,136 L205,136" fill="none" stroke="#F59E0B" strokeWidth="4.5" />
            )}
            <text x="16" y="24" fill="#FAF8F3" fontSize="9">LABIAL</text>
            <text x="195" y="24" fill="#FAF8F3" fontSize="9">LINGUAL</text>
          </svg>
        </div>

        <div className="lg:col-span-7 space-y-2.5 text-xs text-[#0B1F4D] dark:text-[#E6E8EC]">
          <div className="text-sm font-bold text-[#1B3A8C] dark:text-[#C9A24B]">{active.title}</div>
          <div className="rounded-lg bg-[#FAF8F3] dark:bg-[#122350] border border-[#E6E8EC] dark:border-[#1E356B] p-3 space-y-1.5">
            <p><strong>Target Zone:</strong> {active.site}</p>
            <p><strong>Flap / Graft Mechanics:</strong> {active.flap}</p>
            <p><strong>Healing &amp; Stabilization:</strong> {active.healing}</p>
            <p className="text-amber-800 dark:text-amber-300 font-medium"><strong>Pitfall / Complication:</strong> {active.drawback}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

// 2.3: Frenectomy & Soft Tissue Lesion Mapper
export const FrenectomySoftTissueLab: React.FC = () => {
  const [item, setItem] = useState<'cross' | 'zplasty' | 'vy' | 'epulis' | 'papillary'>('zplasty');

  const specs = {
    cross: {
      title: 'Cross-Diamond (Simple) Labial Frenectomy',
      indication: 'Routine high broad labial frenum without severe vertical scar contracture.',
      steps: 'Clamp frenum with hemostat -> excise triangular wedge along both blades -> undermine submucosally -> close edges edge-to-edge.',
    },
    zplasty: {
      title: 'Z-Plasty Frenectomy',
      indication: 'Hypertrophic fibrous frenum with short vestibule requiring simultaneous LENGTHENING & tension release.',
      steps: 'Vertical incision along frenum + two 60° angled limbs -> transpose triangular flaps to lengthen vertical axis & break scar line.',
    },
    vy: {
      title: 'V-Y Localized Vestibuloplasty / Frenectomy',
      indication: 'Localized shallow vestibular attachment with adequate mucosa.',
      steps: 'V-shaped incision over frenum apex -> displace flap apically -> suture in Y-shaped configuration.',
    },
    epulis: {
      title: 'Epulis Fissurata (Inflammatory Fibrous Hyperplasia)',
      indication: 'Overextended sharp denture flange traumatizing vestibular mucosa.',
      steps: 'Relieve denture flange + soft tissue conditioner first -> if mature fibrotic folds persist, excise cleanly (supraperiosteal) & reline denture.',
    },
    papillary: {
      title: 'Inflammatory Papillary Hyperplasia of Palate',
      indication: 'Cobblestone palatal mucosa under ill-fitting upper denture (24/7 wear + Candida albicans).',
      steps: 'Antifungal therapy (nystatin/clotrimazole) + denture hygiene/night removal -> curette/laser/loop cautery persistent hyperplastic papillae.',
    },
  };

  return (
    <div className="rounded-xl border border-[#D5D9E2] dark:border-[#1E356B] bg-white dark:bg-[#0D1B3E] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E6E8EC] dark:border-[#1E356B]">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-[#1B3A8C] dark:text-[#C9A24B]">
            2D Lab 2.3 · Soft Tissue Preprosthetic Geometry
          </div>
          <h4 className="text-base font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
            Frenectomy Incisions & Denture-Induced Lesion Protocol
          </h4>
        </div>
        <Scissors className="w-4 h-4 text-[#C9A24B]" />
      </div>

      <div className="flex flex-wrap gap-1.5 mt-4">
        {(Object.keys(specs) as (keyof typeof specs)[]).map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => setItem(k)}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
              item === k
                ? 'bg-[#1B3A8C] text-white border-[#1B3A8C] dark:border-[#C9A24B]'
                : 'bg-[#FAF8F3] dark:bg-[#122350] text-[#0B1F4D] dark:text-[#E6E8EC] border-[#D5D9E2] dark:border-[#1E356B]'
            }`}
          >
            {specs[k].title.split(' ')[0]} {specs[k].title.split(' ')[1]}
          </button>
        ))}
      </div>

      <div className="mt-4 grid grid-cols-1 md:grid-cols-12 gap-4 items-center rounded-xl bg-[#FAF8F3] dark:bg-[#122350] border border-[#E6E8EC] dark:border-[#1E356B] p-4">
        <div className="md:col-span-4 flex justify-center">
          <svg viewBox="0 0 140 120" className="w-36 h-28 rounded bg-[#0B1F4D] border border-[#1B3A8C]">
            {item === 'cross' && (
              <polygon points="70,15 95,60 70,105 45,60" fill="none" stroke="#C9A24B" strokeWidth="3" />
            )}
            {item === 'zplasty' && (
              <polyline points="42,32 70,20 70,100 98,88" fill="none" stroke="#C9A24B" strokeWidth="3" />
            )}
            {item === 'vy' && (
              <g stroke="#C9A24B" strokeWidth="3" fill="none">
                <polyline points="45,25 70,65 95,25" />
                <line x1="70" y1="65" x2="70" y2="105" />
              </g>
            )}
            {item === 'epulis' && (
              <g>
                <ellipse cx="70" cy="60" rx="40" ry="14" fill="#D87782" />
                <line x1="25" y1="60" x2="115" y2="60" stroke="#FAF8F3" strokeDasharray="3 3" strokeWidth="2" />
              </g>
            )}
            {item === 'papillary' && (
              <g fill="#D87782">
                {[45, 62, 79, 95].map((cx) =>
                  [40, 60, 80].map((cy) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="6.5" />)
                )}
              </g>
            )}
          </svg>
        </div>
        <div className="md:col-span-8 text-xs text-[#0B1F4D] dark:text-[#E6E8EC] space-y-2">
          <div className="text-sm font-bold text-[#1B3A8C] dark:text-[#C9A24B]">{specs[item].title}</div>
          <p><strong>Indication:</strong> {specs[item].indication}</p>
          <p><strong>Surgical &amp; Prosthetic Protocol:</strong> {specs[item].steps}</p>
        </div>
      </div>
    </div>
  );
};

// 2.4: Augmentation Graft Resorption & Distraction Osteogenesis Phase Planner
export const AugmentationDistractionLab: React.FC = () => {
  const [graftType, setGraftType] = useState<'autogenous' | 'marx' | 'do'>('autogenous');
  const [doDay, setDoDay] = useState(14); // 0-28 days timeline

  const doPhase =
    doDay === 0
      ? 'Stage 1: Osteotomy & Distractor Insertion'
      : doDay <= 7
      ? 'Stage 2: 7-Day Latency Period (Callus Initiation — NO activation)'
      : doDay <= 21
      ? 'Stage 3: Distraction Activation (0.25–0.5 mm TWICE daily)'
      : 'Stage 4: Consolidation & Remodeling before Implant Placement';

  const heightGainMm = doDay <= 7 ? 0 : Math.min(10, +(((Math.min(doDay, 21) - 7) * 0.75)).toFixed(1));

  return (
    <div className="rounded-xl border border-[#D5D9E2] dark:border-[#1E356B] bg-white dark:bg-[#0D1B3E] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E6E8EC] dark:border-[#1E356B]">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-[#1B3A8C] dark:text-[#C9A24B]">
            2D Lab 2.4 · Severe Atrophy (&lt;15 mm or &lt;5–8 mm Pathologic Risk)
          </div>
          <h4 className="text-base font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
            Graft Resorption Timeline & Distraction Osteogenesis Planner
          </h4>
        </div>
        <Layers className="w-4 h-4 text-[#C9A24B]" />
      </div>

      <div className="flex flex-wrap gap-2 mt-4">
        <button
          type="button"
          onClick={() => setGraftType('autogenous')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
            graftType === 'autogenous'
              ? 'bg-[#0B1F4D] dark:bg-[#1B3A8C] text-[#FAF8F3] border-[#C9A24B]'
              : 'bg-[#FAF8F3] dark:bg-[#122350] text-[#0B1F4D] dark:text-[#E6E8EC] border-[#D5D9E2] dark:border-[#1E356B]'
          }`}
        >
          Superior Autogenous Onlay (Iliac/Rib)
        </button>
        <button
          type="button"
          onClick={() => setGraftType('marx')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
            graftType === 'marx'
              ? 'bg-[#0B1F4D] dark:bg-[#1B3A8C] text-[#FAF8F3] border-[#C9A24B]'
              : 'bg-[#FAF8F3] dark:bg-[#122350] text-[#0B1F4D] dark:text-[#E6E8EC] border-[#D5D9E2] dark:border-[#1E356B]'
          }`}
        >
          Marx / Saunders Inferior-Border Tray
        </button>
        <button
          type="button"
          onClick={() => setGraftType('do')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
            graftType === 'do'
              ? 'bg-[#0B1F4D] dark:bg-[#1B3A8C] text-[#FAF8F3] border-[#C9A24B]'
              : 'bg-[#FAF8F3] dark:bg-[#122350] text-[#0B1F4D] dark:text-[#E6E8EC] border-[#D5D9E2] dark:border-[#1E356B]'
          }`}
        >
          Distraction Osteogenesis (DO)
        </button>
      </div>

      {graftType === 'autogenous' && (
        <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
          {[
            ['6 Months', '28% Resorption'],
            ['1 Year', '45% Resorption'],
            ['2 Years', '78% Resorption'],
            ['3–5 Years', '89% Resorption'],
          ].map(([t, val]) => (
            <div key={t} className="rounded-lg bg-[#FAF8F3] dark:bg-[#122350] border border-[#D5D9E2] dark:border-[#1E356B] p-3">
              <div className="text-[11px] font-semibold text-[#1B3A8C] dark:text-[#C9A24B]">{t}</div>
              <div className="font-mono-tabular text-base font-bold text-[#0B1F4D] dark:text-[#FAF8F3] mt-1">{val}</div>
            </div>
          ))}
          <div className="col-span-full text-xs text-[#334155] dark:text-[#CBD5E1] text-left pt-1">
            <AlertCircle className="inline w-3.5 h-3.5 text-[#C9A24B] mr-1" />
            Davis superior rib/iliac crest onlay experiences rapid remodeling under denture load (~89% lost by 3–5 yrs). Sandwich osteotomy (between mental foramina) achieves ~98% implant success.
          </div>
        </div>
      )}

      {graftType === 'marx' && (
        <div className="mt-4 rounded-xl bg-[#FAF8F3] dark:bg-[#122350] border border-[#E6E8EC] dark:border-[#1E356B] p-4 text-xs text-[#0B1F4D] dark:text-[#FAF8F3] space-y-2">
          <div className="flex flex-wrap gap-6 font-mono-tabular">
            <span><strong>Approach:</strong> Extraoral Supraclavicular Incision</span>
            <span><strong>Vertical Gain:</strong> 11–17 mm</span>
            <span><strong>Resorption Rate:</strong> Only ~5%</span>
          </div>
          <p className="text-[#334155] dark:text-[#CBD5E1]">
            Marx, Saunders & Quinn inferior-border grafting uses a cadaveric freeze-dried allogenic mandibular crib tray packed with particulate cancellous bone/marrow secured to the inferior border—preserving intraoral mucosa and avoiding denture direct pressure on the graft.
          </p>
        </div>
      )}

      {graftType === 'do' && (
        <div className="mt-4 rounded-xl bg-[#FAF8F3] dark:bg-[#122350] border border-[#E6E8EC] dark:border-[#1E356B] p-4 space-y-3">
          <label className="block">
            <div className="flex justify-between text-xs font-semibold text-[#0B1F4D] dark:text-[#FAF8F3] mb-1">
              <span>Post-Osteotomy Timeline</span>
              <span className="font-mono-tabular text-[#1B3A8C] dark:text-[#C9A24B]">Day {doDay} · Gain +{heightGainMm} mm</span>
            </div>
            <input
              type="range"
              min={0}
              max={28}
              value={doDay}
              onChange={(e) => setDoDay(Number(e.target.value))}
              className="pd-slider w-full"
            />
          </label>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">
            <ArrowUpRight className="w-4 h-4 text-[#C9A24B]" />
            <span>{doPhase}</span>
          </div>
        </div>
      )}
    </div>
  );
};
