import React, { useMemo, useState } from 'react';
import { Calculator, RotateCcw } from 'lucide-react';
import { Calculator2DConfig } from '../../types/lecture';

interface CalculatorSandbox2DProps {
  config: Calculator2DConfig;
  indexLabel: string;
}

const DEFAULT_FIELDS_MAP: Record<
  Calculator2DConfig['calculatorType'],
  { id: string; label: string; min: number; max: number; step: number; unit: string; defaultValue: number }[]
> = {
  'radiation-dose': [
    { id: 'dptCount', label: 'DPT (Panoramic)', min: 0, max: 3, step: 1, unit: 'scans', defaultValue: 1 },
    { id: 'cephCount', label: 'Lateral Ceph', min: 0, max: 3, step: 1, unit: 'scans', defaultValue: 1 },
    { id: 'cbctSmall', label: 'CBCT Small FOV', min: 0, max: 2, step: 1, unit: 'scans', defaultValue: 0 },
    { id: 'cbctLarge', label: 'CBCT Large FOV', min: 0, max: 2, step: 1, unit: 'scans', defaultValue: 0 },
    { id: 'mriCount', label: 'MRI TMJ (No X-ray)', min: 0, max: 2, step: 1, unit: 'scans', defaultValue: 0 },
  ],
  'space-analysis': [
    { id: 'lowerIncisorsSum', label: 'Sum of 4 Lower Incisors', min: 19.5, max: 26.0, step: 0.5, unit: 'mm', defaultValue: 22.0 },
    { id: 'incisorRetractMm', label: 'Upper Incisor AP Change (+Advance / -Retract)', min: -4, max: 4, step: 0.5, unit: 'mm', defaultValue: -1.5 },
    { id: 'speeDepth', label: 'Curve of Spee Depth', min: 1, max: 6, step: 0.5, unit: 'mm', defaultValue: 3.0 },
    { id: 'expansionMm', label: 'Upper Intermolar Expansion', min: 0, max: 6, step: 0.5, unit: 'mm', defaultValue: 2.0 },
  ],
  'bolton-ratio': [
    { id: 'mand12', label: 'Mandibular 12-Tooth Sum (6–6)', min: 76, max: 102, step: 0.5, unit: 'mm', defaultValue: 86.5 },
    { id: 'max12', label: 'Maxillary 12-Tooth Sum (6–6)', min: 82, max: 112, step: 0.5, unit: 'mm', defaultValue: 95.0 },
    { id: 'mand6', label: 'Mandibular 6 Anterior Sum (3–3)', min: 30, max: 44, step: 0.5, unit: 'mm', defaultValue: 35.5 },
    { id: 'max6', label: 'Maxillary 6 Anterior Sum (3–3)', min: 38, max: 54, step: 0.5, unit: 'mm', defaultValue: 46.0 },
  ],
  'par-score': [
    { id: 'anterior', label: 'Upper+Lower Ant. Crowding (×1)', min: 0, max: 12, step: 1, unit: 'pts', defaultValue: 4 },
    { id: 'buccal', label: 'Buccal Occlusion (×1)', min: 0, max: 6, step: 1, unit: 'pts', defaultValue: 2 },
    { id: 'overjet', label: 'Overjet Grade (×6)', min: 0, max: 4, step: 1, unit: 'gr', defaultValue: 2 },
    { id: 'overbite', label: 'Overbite Grade (×2)', min: 0, max: 3, step: 1, unit: 'gr', defaultValue: 1 },
    { id: 'centerline', label: 'Centerline Grade (×4)', min: 0, max: 2, step: 1, unit: 'gr', defaultValue: 1 },
    { id: 'postScore', label: 'Post-Tx Total Weighted PAR', min: 0, max: 25, step: 1, unit: 'pts', defaultValue: 4 },
  ],
  'icon-score': [
    { id: 'ac', label: 'IOTN Aesthetic Component 1–10 (×7)', min: 1, max: 10, step: 1, unit: 'AC', defaultValue: 6 },
    { id: 'crossbite', label: 'Crossbite Presence 0/1 (×5)', min: 0, max: 1, step: 1, unit: 'flag', defaultValue: 1 },
    { id: 'crowding', label: 'Upper Crowding/Spacing 0–5 (×5)', min: 0, max: 5, step: 1, unit: 'gr', defaultValue: 2 },
    { id: 'buccalAp', label: 'Buccal AP Relation 0–2 per side (×3)', min: 0, max: 4, step: 1, unit: 'sum', defaultValue: 2 },
    { id: 'vertical', label: 'Anterior Vertical OB/OB 0–4 (×4)', min: 0, max: 4, step: 1, unit: 'gr', defaultValue: 1 },
  ],
  'littles-index': [
    { id: 'c1', label: 'Contact 42–41 Displacement', min: 0, max: 4, step: 0.5, unit: 'mm', defaultValue: 1.5 },
    { id: 'c2', label: 'Contact 41–31 Displacement', min: 0, max: 4, step: 0.5, unit: 'mm', defaultValue: 1.0 },
    { id: 'c3', label: 'Contact 31–32 Displacement', min: 0, max: 4, step: 0.5, unit: 'mm', defaultValue: 2.0 },
    { id: 'c4', label: 'Contact 43–42 Displacement', min: 0, max: 4, step: 0.5, unit: 'mm', defaultValue: 1.5 },
    { id: 'c5', label: 'Contact 32–33 Displacement', min: 0, max: 4, step: 0.5, unit: 'mm', defaultValue: 1.0 },
  ],
  'cleft-genetic-risk': [
    { id: 'affectedParents', label: 'Affected Parents (0, 1, or 2)', min: 0, max: 2, step: 1, unit: 'parents', defaultValue: 0 },
    { id: 'affectedChildren', label: 'Previously Affected Child (0 or 1)', min: 0, max: 1, step: 1, unit: 'child', defaultValue: 1 },
    { id: 'isIsolatedCP', label: 'Cleft Type (0=CLP, 1=Isolated CP)', min: 0, max: 1, step: 1, unit: 'type', defaultValue: 0 },
  ],
  'openbite-lever': [
    { id: 'molarIntrusion', label: 'Posterior Molar Vertical Change (+Intrude / -Extrude)', min: -2.5, max: 3.0, step: 0.5, unit: 'mm', defaultValue: 1.5 },
  ],
  'trauma-wait-time': [
    { id: 'severityTier', label: 'Trauma Tier (1=Concussion/Crown Fx · 2=Severe Lux/Intrusion/Avulsion)', min: 1, max: 2, step: 1, unit: 'tier', defaultValue: 1 },
    { id: 'overjetMm', label: 'Current Overjet', min: 2, max: 12, step: 1, unit: 'mm', defaultValue: 7 },
  ],
  'canine-prognosis-scorer': [
    { id: 'overlap', label: 'Horizontal Overlap (0=None · 1=≤1/2 Root · 2=Complete)', min: 0, max: 2, step: 1, unit: 'tier', defaultValue: 1 },
    { id: 'height', label: 'Vertical Height (0=CEJ–1/2 · 1=1/2–Full · 2=>Full Root)', min: 0, max: 2, step: 1, unit: 'tier', defaultValue: 0 },
    { id: 'angle', label: 'Angulation to Midline (0=0–15° · 1=16–30° · 2=>30°)', min: 0, max: 2, step: 1, unit: 'tier', defaultValue: 1 },
    { id: 'apex', label: 'Apex Position (0=Canine · 1=Above 1st PM · 2=Above 2nd PM)', min: 0, max: 2, step: 1, unit: 'tier', defaultValue: 0 },
  ],
  'screw-expansion-rate': [
    { id: 'quarterTurnsPerWeek', label: 'Quarter-Turns (0.25 mm) per Week', min: 1, max: 14, step: 1, unit: 'turns/wk', defaultValue: 2 },
    { id: 'weeksActive', label: 'Active Duration', min: 1, max: 16, step: 1, unit: 'wks', defaultValue: 6 },
  ],
  'facial-thirds-ratio': [
    { id: 'upperThird', label: 'Upper Third (Trichion–Glabella)', min: 50, max: 75, step: 1, unit: 'mm', defaultValue: 62 },
    { id: 'midThird', label: 'Middle Third (Glabella–Subnasale)', min: 50, max: 75, step: 1, unit: 'mm', defaultValue: 62 },
    { id: 'lowerThird', label: 'Lower Third (Subnasale–Menton)', min: 45, max: 85, step: 1, unit: 'mm', defaultValue: 54 },
  ],
  'aligner-tracking-rate': [
    { id: 'alignersCount', label: 'Planned Aligners', min: 7, max: 45, step: 1, unit: 'trays', defaultValue: 20 },
    { id: 'hoursPerDay', label: 'Daily Patient Wear', min: 10, max: 23, step: 1, unit: 'hrs/day', defaultValue: 21 },
  ],
  'extraction-threshold': [
    { id: 'discrepancyMm', label: 'Arch Space Discrepancy (Crowding)', min: 0, max: 14, step: 0.5, unit: 'mm', defaultValue: 6.5 },
  ],
  'surgical-prediction': [
    { id: 'anbDeg', label: 'Pre-op ANB Angle', min: -8, max: 10, step: 0.5, unit: '°', defaultValue: -5.0 },
    { id: 'lowerIncMand', label: 'Lower Incisor to Mand. Plane', min: 68, max: 105, step: 1, unit: '°', defaultValue: 76 },
  ],
  'medical-prophylaxis-calc': [
    { id: 'ieHighRisk', label: 'High-Risk IE / Prosthetic Joint (0=No, 1=Yes)', min: 0, max: 1, step: 1, unit: 'flag', defaultValue: 1 },
    { id: 'bleedProc', label: 'Procedure (0=Bond/Adjust · 1=Band/TAD/Separator/Extract)', min: 0, max: 1, step: 1, unit: 'type', defaultValue: 1 },
  ],
  'perio-force-guide': [
    { id: 'boneLossMm', label: 'Horizontal Alveolar Bone Loss', min: 0, max: 6, step: 0.5, unit: 'mm', defaultValue: 3.0 },
    { id: 'activePlaque', label: 'Active Periodontal Inflammation (0=Stable, 1=Active)', min: 0, max: 1, step: 1, unit: 'status', defaultValue: 0 },
  ],
  'incisor-torque-limit': [
    { id: 'upperIncMaxPlane', label: 'Upper Incisor to Maxillary Plane', min: 95, max: 130, step: 1, unit: '°', defaultValue: 118 },
    { id: 'lowerIncMandPlane', label: 'Lower Incisor to Mandibular Plane', min: 72, max: 105, step: 1, unit: '°', defaultValue: 82 },
  ],
  'diastema-timing': [
    { id: 'diastemaMm', label: 'Maxillary Midline Diastema Width', min: 0.5, max: 5.0, step: 0.5, unit: 'mm', defaultValue: 2.5 },
    { id: 'caninesErupted', label: 'Permanent Canines Erupted (0=No/Ugly Duckling, 1=Yes)', min: 0, max: 1, step: 1, unit: 'stage', defaultValue: 1 },
  ],
  'serial-root-timing': [
    { id: 'ageYr', label: 'Child Age', min: 7, max: 12, step: 0.5, unit: 'yrs', defaultValue: 8.5 },
    { id: 'pm1RootFraction', label: '1st Premolar Root Development', min: 25, max: 100, step: 5, unit: '%', defaultValue: 50 },
  ],
  'deepbite-spee-calc': [
    { id: 'curveMm', label: 'Depth of Curve of Spee', min: 1, max: 6, step: 0.5, unit: 'mm', defaultValue: 4.0 },
    { id: 'interincisalDeg', label: 'Inter-incisal Angle', min: 120, max: 165, step: 1, unit: '°', defaultValue: 152 },
  ],
  'class2-overjet-trauma': [
    { id: 'overjetMm', label: 'Overjet Measurement', min: 2, max: 13, step: 0.5, unit: 'mm', defaultValue: 8.5 },
    { id: 'competentLips', label: 'Lip Competence (0=Incompetent, 1=Competent)', min: 0, max: 1, step: 1, unit: 'state', defaultValue: 0 },
  ],
};

export const CalculatorSandbox2D: React.FC<CalculatorSandbox2DProps> = ({
  config,
  indexLabel,
}) => {
  const fields = config.fields ?? DEFAULT_FIELDS_MAP[config.calculatorType] ?? [];

  const initialVals = useMemo(() => {
    const out: Record<string, number> = {};
    fields.forEach((f) => {
      out[f.id] = f.defaultValue;
    });
    return out;
  }, [fields]);

  const [vals, setVals] = useState<Record<string, number>>(initialVals);

  const output = useMemo(() => {
    const g = (id: string, fb = 0) => vals[id] ?? fb;

    switch (config.calculatorType) {
      case 'radiation-dose': {
        const minUsv =
          g('dptCount') * 3 +
          g('cephCount') * 2 +
          g('cbctSmall') * 10 +
          g('cbctLarge') * 30;
        const maxUsv =
          g('dptCount') * 38 +
          g('cephCount') * 5.6 +
          g('cbctSmall') * 67 +
          g('cbctLarge') * 1100;
        return {
          primaryLabel: 'Estimated Effective Dose Range (HPA Table)',
          primaryValue: `${minUsv.toFixed(1)} – ${maxUsv.toFixed(1)} µSv`,
          barPercent: Math.min(100, (maxUsv / 1200) * 100),
          interpretation:
            g('mriCount') > 0 && maxUsv === 0
              ? 'MRI delivers 0 µSv ionizing radiation while visualizing TMJ disc & soft tissues.'
              : g('cbctLarge') > 0
                ? 'Large-FOV CBCT (30–1100 µSv) approaches medical CT dose (CT maxilla 100–3000 µSv) — restrict to craniofacial/orthognathic indications.'
                : 'Small-FOV CBCT (10–67 µSv) is suited for localized impacted canines/resorption when conventional 2D views remain insufficient.',
          rows: [
            { k: 'DPT (Lec 8)', v: '3–38 µSv per exposure' },
            { k: 'Lateral Ceph (Lec 8)', v: '2–5.6 µSv per exposure' },
            { k: 'CBCT Small / Large', v: '10–67 / 30–1100 µSv' },
          ],
        };
      }

      case 'space-analysis': {
        const li = g('lowerIncisorsSum', 22);
        const tjMand = li / 2 + 10.5;
        const tjMax = li / 2 + 11.0;
        const incApSpace = g('incisorRetractMm', 0) * 2; // +advance creates 2mm/mm, -retract requires 2mm/mm
        const spee = g('speeDepth', 3);
        const speeReq = spee <= 3 ? 1.0 : spee <= 4 ? 1.5 : 2.0;
        const expGain = g('expansionMm', 0) * 0.6;
        const netAdj = incApSpace - speeReq + expGain;
        return {
          primaryLabel: 'Tanaka–Johnston Unilateral Canine+Premolars Prediction',
          primaryValue: `Max ${tjMax.toFixed(1)} mm · Mand ${tjMand.toFixed(1)} mm`,
          barPercent: Math.min(100, Math.max(8, 50 + netAdj * 5)),
          interpretation: `Arch balance adjustment: Incisor AP (${incApSpace >= 0 ? '+' : ''}${incApSpace.toFixed(1)} mm) − Spee levelling (${speeReq.toFixed(1)} mm) + Expansion (+${expGain.toFixed(1)} mm) = ${netAdj >= 0 ? '+' : ''}${netAdj.toFixed(1)} mm net space change.`,
          rows: [
            { k: 'Incisor AP Rule (2:1)', v: `${incApSpace >= 0 ? '+' : ''}${incApSpace.toFixed(1)} mm` },
            { k: 'Curve of Spee Allowance', v: `−${speeReq.toFixed(1)} mm required` },
            { k: 'Upper Expansion Gain (0.6×)', v: `+${expGain.toFixed(1)} mm` },
          ],
        };
      }

      case 'bolton-ratio': {
        const overall = (g('mand12', 86.5) / g('max12', 95)) * 100;
        const anterior = (g('mand6', 35.5) / g('max6', 46)) * 100;
        const overDesc =
          overall < 90.0 ? 'Maxillary 12-tooth excess (<91.3%)' : overall > 92.6 ? 'Mandibular 12-tooth excess (>91.3%)' : 'Within Overall Norm (91.3%)';
        const antDesc =
          anterior < 75.5 ? 'Maxillary anterior excess (<77.2%)' : anterior > 78.8 ? 'Mandibular anterior excess (>77.2%)' : 'Within Anterior Norm (77.2%)';
        return {
          primaryLabel: 'Bolton Overall & Anterior Ratios',
          primaryValue: `${overall.toFixed(1)}% Overall · ${anterior.toFixed(1)}% Ant.`,
          barPercent: Math.min(100, (overall / 110) * 100),
          interpretation: `${overDesc}. ${antDesc}. Note Lec 12 drawbacks: ideal ratios may not match every racial group and neglect tooth thickness/inclination.`,
          rows: [
            { k: 'Overall Normal Target', v: '91.3%' },
            { k: 'Anterior Normal Target', v: '77.2%' },
          ],
        };
      }

      case 'par-score': {
        const pre =
          g('anterior') * 1 +
          g('buccal') * 1 +
          g('overjet') * 6 +
          g('overbite') * 2 +
          g('centerline') * 4;
        const post = g('postScore');
        const reduction = pre > 0 ? ((pre - post) / pre) * 100 : 0;
        const ptDrop = pre - post;
        const cat =
          reduction >= 70
            ? 'Greatly Improved (>70%)'
            : reduction > 30
              ? 'Improved (>30%)'
              : 'Worse / No Different (<30%)';
        return {
          primaryLabel: 'Weighted PAR Score & Reduction',
          primaryValue: `Pre ${pre} → Post ${post} (${reduction.toFixed(0)}%)`,
          barPercent: Math.max(0, Math.min(100, reduction)),
          interpretation: `${cat}. Drop = ${ptDrop} pts (${ptDrop >= 22 ? 'Meets ≥22 pt Greatly Improved threshold' : 'Below 22 pt threshold'}).`,
          rows: [
            { k: 'High-Weight Overjet (×6)', v: `${g('overjet') * 6} pts` },
            { k: 'Centerline (×4) + OB (×2)', v: `${g('centerline') * 4 + g('overbite') * 2} pts` },
          ],
        };
      }

      case 'icon-score': {
        const total =
          g('ac') * 7 +
          g('crossbite') * 5 +
          g('crowding') * 5 +
          g('buccalAp') * 3 +
          g('vertical') * 4;
        const need = total > 43 ? 'Treatment Need Indicated (>43)' : 'Below ICON Treatment Cutoff (≤43)';
        return {
          primaryLabel: 'ICON Weighted Total Score',
          primaryValue: `${total} pts`,
          barPercent: Math.min(100, (total / 100) * 100),
          interpretation: `${need}. Complexity tiers: <29 Easy · 29–50 Mild · 51–63 Moderate · 64–77 Difficult · >77 Very Difficult.`,
          rows: [
            { k: 'IOTN AC × 7', v: `${g('ac') * 7} pts` },
            { k: 'Crossbite×5 + Crowd×5', v: `${(g('crossbite') + g('crowding')) * 5} pts` },
          ],
        };
      }

      case 'littles-index': {
        const sum = g('c1') + g('c2') + g('c3') + g('c4') + g('c5');
        const tier =
          sum === 0
            ? 'Ideal (0 mm)'
            : sum < 4
              ? 'Minimal Irregularity'
              : sum < 7
                ? 'Moderate Irregularity'
                : sum < 10
                  ? 'Severe Irregularity'
                  : 'Very Severe (≥10 mm)';
        return {
          primaryLabel: "Little's Irregularity Index Sum",
          primaryValue: `${sum.toFixed(1)} mm (${tier})`,
          barPercent: Math.min(100, (sum / 15) * 100),
          interpretation:
            'Sum of horizontal linear displacements of the 5 anatomical contact points of mandibular anterior teeth (mesial of 33 to mesial of 43).',
          rows: [
            { k: 'Contacts Measured', v: '5 mandibular anterior' },
            { k: 'Measured Index', v: 'Alignment / Relapse Complexity' },
          ],
        };
      }

      case 'cleft-genetic-risk': {
        const p = g('affectedParents');
        const c = g('affectedChildren');
        const iso = g('isIsolatedCP') === 1;
        let riskStr = '1 in 700 (Baseline Caucasian)';
        let pct = 0.14;
        if (iso) {
          riskStr = c === 1 && p === 0 ? '1 in 80 (1.25%)' : '1 in 2,000 baseline Isolated CP';
          pct = c === 1 && p === 0 ? 1.25 : 0.05;
        } else {
          if (p === 0 && c === 1) {
            riskStr = '1 in 25 (4%)';
            pct = 4;
          } else if (p === 1 && c === 0) {
            riskStr = '1 in 50 (2%)';
            pct = 2;
          } else if (p === 1 && c === 1) {
            riskStr = '1 in 10 (10%)';
            pct = 10;
          } else if (p === 2) {
            riskStr = '3 in 5 (60%)';
            pct = 60;
          }
        }
        return {
          primaryLabel: 'Recurrence Risk (Lecture 20 Box 1)',
          primaryValue: riskStr,
          barPercent: Math.max(3, pct),
          interpretation: iso
            ? 'Isolated secondary palate clefts occur in ~1 in 2,000 births, affect females more often, and have a lower genetic component (~20% family history).'
            : 'CLP occurs ~1 in 700 Caucasian births, affects males more than females, and shows left-side predominance (~40% family history).',
          rows: [
            { k: 'Parents Affected', v: `${p}` },
            { k: 'Prior Affected Child', v: c === 1 ? 'Yes' : 'No' },
          ],
        };
      }

      case 'openbite-lever': {
        const m = g('molarIntrusion', 1.5);
        const antChange = m * 2; // 1 mm posterior change = 2 mm anterior change
        return {
          primaryLabel: 'Anterior Overbite Change (2:1 Hinge Lever)',
          primaryValue: `${antChange >= 0 ? '+' : ''}${antChange.toFixed(1)} mm ${antChange >= 0 ? 'Closure' : 'Opening'}`,
          barPercent: Math.min(100, Math.abs(antChange) * 16),
          interpretation:
            'Every 1 mm of vertical posterior molar supra-eruption opens the anterior bite by ~2 mm (and conversely, 1 mm molar intrusion closes anterior open bite by ~2 mm via forward mandibular autorotation).',
          rows: [
            { k: 'Posterior Molar Shift', v: `${m >= 0 ? 'Intrusion ' : 'Extrusion '}${Math.abs(m).toFixed(1)} mm` },
            { k: 'Anterior Lever Effect', v: `2× (${antChange.toFixed(1)} mm)` },
          ],
        };
      }

      case 'trauma-wait-time': {
        const tier = g('severityTier', 1);
        const oj = g('overjetMm', 7);
        const waitStr =
          tier === 1
            ? 'Minimum 3 months observation'
            : '6–12 months observation prior to tooth movement';
        return {
          primaryLabel: 'Pre-Orthodontic Trauma Observation Window',
          primaryValue: waitStr,
          barPercent: tier === 1 ? 35 : 85,
          interpretation: `Overjet of ${oj} mm with ${oj > 6 ? 'elevated trauma risk' : 'moderate overjet'}: always obtain long-cone periapicals, color, mobility, percussion, and sensibility tests first; confirm endodontic success if non-vital.`,
          rows: [
            { k: '3-Month Tier (Lec 25)', v: 'Crown fx, concussion, subluxation, extrusion, mild lat. luxation' },
            { k: '6–12 Month Tier (Lec 25)', v: 'Mod/severe lat. luxation, intrusion, avulsion + reimplantation' },
          ],
        };
      }

      case 'canine-prognosis-scorer': {
        const total = g('overlap') + g('height') + g('angle') + g('apex');
        const label =
          total <= 2
            ? 'Favorable Orthodontic Alignment'
            : total <= 5
              ? 'Borderline / Moderate Complexity'
              : 'Poor Alignment Prognosis (Consider Alternatives)';
        return {
          primaryLabel: 'Palatal Canine Composite Prognosis (Lec 30 Fig. 10)',
          primaryValue: label,
          barPercent: 100 - (total / 8) * 85,
          interpretation:
            'Red flags (poor prognosis): complete overlap across central incisor, >full root length height, >30° angulation to midline, or root apex distal to 2nd premolar.',
          rows: [
            { k: 'Worst Single Factor', v: Math.max(g('overlap'), g('height'), g('angle'), g('apex')) === 2 ? 'Poor (Red Zone)' : 'Good / Average' },
            { k: 'Incisor Resorption Check', v: 'Mandatory before traction' },
          ],
        };
      }

      case 'screw-expansion-rate': {
        const tpw = g('quarterTurnsPerWeek', 2);
        const wks = g('weeksActive', 6);
        const weeklyMm = tpw * 0.25;
        const totalMm = weeklyMm * wks;
        const mode =
          tpw <= 3
            ? 'Slow Dentoalveolar Expansion (0.25–0.5 mm/wk)'
            : 'Rapid Maxillary Expansion (RME: 0.25–0.5 mm/day)';
        return {
          primaryLabel: 'Cumulative Expansion & Biological Regime',
          primaryValue: `${totalMm.toFixed(2)} mm total (${weeklyMm.toFixed(2)} mm/wk)`,
          barPercent: Math.min(100, (totalMm / 12) * 100),
          interpretation: `${mode}. Overcorrect until upper palatal cusps occlude on lingual inclines of lower buccal cusps; retain RME fixed 3 months for midpalatal suture bone infill.`,
          rows: [
            { k: 'Per Quarter-Turn', v: '0.25 mm' },
            { k: 'Midline Diastema', v: tpw > 3 ? 'Expected transiently in RME' : 'Minimal in slow expansion' },
          ],
        };
      }

      case 'facial-thirds-ratio': {
        const u = g('upperThird', 62);
        const m = g('midThird', 62);
        const l = g('lowerThird', 54);
        const total = u + m + l;
        const lPct = (l / total) * 100;
        const lipUpper = l / 3;
        const lipLower = (l * 2) / 3;
        return {
          primaryLabel: 'Lower Third Share & Lip Proportions (Lec 18)',
          primaryValue: `${lPct.toFixed(1)}% Lower 1/3 (Ideal ~33.3%)`,
          barPercent: Math.min(100, lPct * 2),
          interpretation:
            l < m - 5
              ? 'Reduced Lower Facial Height (deep bite / forward growth rotation). Within lower third, ideal upper lip height = 1/3 and lower lip+chin = 2/3.'
              : l > m + 5
                ? 'Increased Lower Facial Height (open bite / vertical pattern).'
                : 'Balanced vertical facial thirds.',
          rows: [
            { k: 'Ideal Upper Lip Height (1/3)', v: `${lipUpper.toFixed(1)} mm` },
            { k: 'Ideal Lower Lip–Chin (2/3)', v: `${lipLower.toFixed(1)} mm` },
          ],
        };
      }

      case 'aligner-tracking-rate': {
        const trays = g('alignersCount', 20);
        const hrs = g('hoursPerDay', 21);
        const tracking = hrs >= 20 ? 'High Tracking Compliance' : 'Risk of Poor Aligner Tracking';
        return {
          primaryLabel: 'Clear Aligner Sequence & Compliance Check (Lec 29)',
          primaryValue: `${trays} stages · ${hrs} hrs/day`,
          barPercent: (hrs / 22) * 100,
          interpretation: `${tracking}. If teeth fail to seat fully, check wear hours, inadequate IPR, short clinical crowns/attachments, or overly rapid ClinCheck movements—refine via new intraoral scan or PVS.`,
          rows: [
            { k: 'Common Side Effect', v: 'Posterior open bite' },
            { k: 'Material Alteration', v: 'Crown change requires rescan' },
          ],
        };
      }

      case 'extraction-threshold': {
        const d = g('discrepancyMm', 6.5);
        const rec =
          d < 4
            ? 'Non-Extraction Preferred (IPR / Alignment)'
            : d < 9
              ? "Borderline (5–9 mm): Carey's 2.5–5 mm → 2nd PM / Assess Growth & Profile"
              : 'Extraction Strongly Indicated (≥10 mm · 1st Premolars / Serial Extraction)';
        return {
          primaryLabel: 'Arch-Length Discrepancy Tier (Lec 12 & 14)',
          primaryValue: `${d.toFixed(1)} mm Discrepancy`,
          barPercent: Math.min(100, (d / 12) * 100),
          interpretation: rec,
          rows: [
            { k: 'Mild (<4 mm)', v: 'Non-extraction / Stripping (≤2.5 mm)' },
            { k: 'Severe (≥10 mm)', v: '1st PM / Serial Extraction candidate' },
          ],
        };
      }

      case 'surgical-prediction': {
        const anb = g('anbDeg', -5);
        const lim = g('lowerIncMand', 76);
        const needsSurg = anb < -4 && lim < 80;
        return {
          primaryLabel: 'Class III Camouflage vs Orthognathic Threshold (Lec 24)',
          primaryValue: needsSurg ? 'Surgery Almost Always Required' : 'Evaluate Growth & Camouflage Scope',
          barPercent: needsSurg ? 92 : 45,
          interpretation:
            'Lec 24 Rule: Surgery is almost always indicated when ANB < −4° AND lower incisor-to-mandibular plane angle < 80° (avoid further compensation; decompensate 18–24 mo pre-surgery around age 16–18).',
          rows: [
            { k: 'Max Upper Incisor Limit', v: '120° to Maxillary Plane' },
            { k: 'Min Lower Incisor Limit', v: '80° to Mandibular Plane' },
          ],
        };
      }

      case 'medical-prophylaxis-calc': {
        const hi = g('ieHighRisk', 1) === 1;
        const bleed = g('bleedProc', 1) === 1;
        const needed = hi && bleed;
        return {
          primaryLabel: 'AHA / Infective Endocarditis Protocol (Lec 10)',
          primaryValue: needed ? 'Single-Dose Prophylaxis Required' : 'No Antibiotic Prophylaxis Needed',
          barPercent: needed ? 90 : 20,
          interpretation: needed
            ? 'Bands, separators, TADs, interproximal reduction, and extractions provoke bacteremia: administer single prophylactic dose 30 min–2h prior (consult cardiologist). Avoid fixed acrylic appliances like Nance/RME.'
            : 'Routine bracket bonding, archwire adjustment, and appliance removal without mucosal bleeding do NOT require endocarditis antibiotic prophylaxis.',
          rows: [
            { k: 'High-Risk Procedures', v: 'Bands, separators, IPR, TADs' },
            { k: 'Low-Risk Procedures', v: 'Direct bonding, wire changes' },
          ],
        };
      }

      case 'perio-force-guide': {
        const loss = g('boneLossMm', 3);
        const active = g('activePlaque', 0) === 1;
        return {
          primaryLabel: 'Periodontal Orthodontic Readiness (Lec 27)',
          primaryValue: active ? 'CONTRAINDICATED UNTIL STABILIZED' : 'Proceed with Light Forces + Bonds',
          barPercent: active ? 95 : Math.min(85, 25 + loss * 10),
          interpretation: active
            ? 'Active periodontal disease + plaque is an absolute stop until treated and stabilized with strict hygiene.'
            : `Reduced bone (${loss} mm loss) shifts Center of Resistance apically → increased tipping tendency; apply light forces, bonded molar tubes (avoid bands), strip excess adhesive, and place permanent fixed retention.`,
          rows: [
            { k: 'Molar Attachments', v: 'Bonds > Bands (Hygiene)' },
            { k: 'Retention', v: 'Permanent bonded retainer' },
          ],
        };
      }

      case 'incisor-torque-limit': {
        const ui = g('upperIncMaxPlane', 118);
        const li = g('lowerIncMandPlane', 82);
        const uiOver = ui > 120;
        const liUnder = li < 80;
        return {
          primaryLabel: 'Class III Camouflage Envelope (Lec 24)',
          primaryValue: uiOver || liUnder ? 'Exceeds Acceptable Compromise Limit' : 'Within Dento-Alveolar Envelope',
          barPercent: Math.min(100, ((ui - 95) / 35) * 100),
          interpretation:
            'Limits of acceptable Class III incisor compensation: Upper incisor ≤120° to maxillary plane; Lower incisor ≥80° to mandibular plane.',
          rows: [
            { k: 'Upper Incisor / Mx Plane', v: `${ui}° (Limit 120°)` },
            { k: 'Lower Incisor / Mn Plane', v: `${li}° (Limit 80°)` },
          ],
        };
      }

      case 'diastema-timing': {
        const w = g('diastemaMm', 2.5);
        const cErupt = g('caninesErupted', 1) === 1;
        return {
          primaryLabel: 'Maxillary Midline Diastema Sequence (Lec 15)',
          primaryValue: !cErupt
            ? 'Wait for Canines (Ugly Duckling Stage)'
            : w >= 2
              ? 'Align/Partial Close → Frenectomy → Immediate Final Closure'
              : 'Orthodontic Closure + Long-Term Retention',
          barPercent: Math.min(100, (w / 5) * 100),
          interpretation:
            'If a high fibrous labial frenum causes persistent diastema after canine eruption: perform orthodontic approximation BEFORE frenectomy, excise frenum, then close residual space immediately so healing scar stabilizes teeth.',
          rows: [
            { k: 'Test (Lec 16)', v: 'Lip pull blanch test + IOPA V-notch' },
            { k: 'Retention', v: 'Bonded palatal retainer often required' },
          ],
        };
      }

      case 'serial-root-timing': {
        const age = g('ageYr', 8.5);
        const rootPct = g('pm1RootFraction', 50);
        const stage =
          rootPct < 45
            ? 'Too Early for 1st PM Eruption (D Extraction Only if Enucleation Avoided)'
            : rootPct <= 60
              ? 'Optimal Timing to Extract D (~1/2 1st PM Root)'
              : 'Late Mixed Dentition — Evaluate Canine Root (>1/2 Root) for 1st PM Extraction';
        return {
          primaryLabel: 'Serial Extraction Timing Matrix (Lec 13)',
          primaryValue: `Age ${age} yrs · 1st PM Root ${rootPct}%`,
          barPercent: rootPct,
          interpretation: stage,
          rows: [
            { k: 'Dewel Sequence', v: 'C (8–9y) → D (9–10y @ 1/2 root) → 4 (canine >1/2)' },
            { k: 'Tweed & Nance', v: 'D (~8y) → 4 + C together when 4 at crest' },
          ],
        };
      }

      case 'deepbite-spee-calc': {
        const spee = g('curveMm', 4.0);
        const ii = g('interincisalDeg', 152);
        const req = spee <= 3 ? 1.0 : spee <= 4 ? 1.5 : 2.0;
        return {
          primaryLabel: 'Deep Bite Mechanics & Inter-incisal Target (Lec 18 & 26)',
          primaryValue: `Space Req: ${req.toFixed(1)} mm · Target ~135°`,
          barPercent: Math.min(100, ((ii - 120) / 45) * 100),
          interpretation:
            ii > 140
              ? `Inter-incisal angle (${ii}°) is obtuse — reduce toward ~135° and establish lower incisor edge 0–2 mm anterior to upper root centroid for an occlusal stop.`
              : 'Inter-incisal angle supports stable occlusal stop.',
          rows: [
            { k: 'Curve of Spee Space Cost', v: `${req.toFixed(1)} mm` },
            { k: 'Stable Overbite Target', v: '2–4 mm (1/3–1/2 crown)' },
          ],
        };
      }

      case 'class2-overjet-trauma':
      default: {
        const oj = g('overjetMm', 8.5);
        const comp = g('competentLips', 0) === 1;
        return {
          primaryLabel: 'Overjet Trauma & Stability Assessment (Lec 25)',
          primaryValue: oj > 6 && !comp ? 'High Incisal Trauma Risk' : oj > 4 ? 'Moderate Overjet' : 'Normal Range',
          barPercent: Math.min(100, (oj / 12) * 100),
          interpretation:
            'Early growth modification (<10 yrs) does not yield superior skeletal results vs late mixed dentition, EXCEPT it IS indicated specifically to reduce incisal trauma risk or address teasing/bullying. End stability requires lower lip covering labial incisal 1/3 of upper incisors.',
          rows: [
            { k: 'Lower Lip Control Target', v: 'Labial incisal 1/3 of upper 1s' },
            { k: 'Soft Tissue Drying', v: comp ? 'Protected' : 'Gingivitis risk if lips apart' },
          ],
        };
      }
    }
  }, [config.calculatorType, vals]);

  const handleReset = () => setVals(initialVals);

  return (
    <article className="rounded-xl border border-[#1B3A8C]/15 dark:border-[#C9A24B]/25 bg-white dark:bg-[#0B1F4D] shadow-sm overflow-hidden flex flex-col">
      <div className="px-4 py-3 border-b border-[#E6E8EC] dark:border-[#1B3A8C]/45 bg-[#FAF8F3] dark:bg-[#09193D] flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#C9A24B]">
            2D CLINICAL CALCULATOR {indexLabel}
          </div>
          <h4 className="text-sm sm:text-base font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
            {config.title}
          </h4>
          <p className="text-xs text-[#0B1F4D]/70 dark:text-[#E6E8EC]/75">
            {config.subtitle}
          </p>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1 px-2.5 min-h-[34px] rounded-md border border-[#1B3A8C]/20 dark:border-[#C9A24B]/35 text-xs font-semibold text-[#1B3A8C] dark:text-[#FAF8F3] hover:bg-[#1B3A8C]/5 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset</span>
        </button>
      </div>

      <div className="p-4 grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-6 space-y-3">
          {fields.map((f) => {
            const v = vals[f.id] ?? f.defaultValue;
            return (
              <label key={f.id} className="block text-xs">
                <div className="flex justify-between font-semibold mb-1">
                  <span className="text-[#0B1F4D] dark:text-[#E6E8EC]">{f.label}</span>
                  <span className="font-mono-tabular text-[#1B3A8C] dark:text-[#D9B764]">
                    {v} {f.unit}
                  </span>
                </div>
                <input
                  type="range"
                  min={f.min}
                  max={f.max}
                  step={f.step}
                  value={v}
                  onChange={(e) =>
                    setVals((prev) => ({
                      ...prev,
                      [f.id]: parseFloat(e.target.value),
                    }))
                  }
                  className="w-full accent-[#1B3A8C] dark:accent-[#C9A24B] cursor-pointer"
                />
              </label>
            );
          })}
        </div>

        <div className="lg:col-span-6 rounded-xl p-4 bg-[#FAF8F3] dark:bg-[#09193D] border border-[#1B3A8C]/15 dark:border-[#C9A24B]/30 flex flex-col justify-between gap-3">
          <div>
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#1B3A8C] dark:text-[#C9A24B]">
              <Calculator className="w-3.5 h-3.5" />
              <span>{output.primaryLabel}</span>
            </div>
            <div className="mt-1 font-mono-tabular text-lg sm:text-xl font-extrabold text-[#0B1F4D] dark:text-[#FAF8F3]">
              {output.primaryValue}
            </div>
            <div className="mt-2.5 w-full h-2.5 rounded-full bg-[#E6E8EC] dark:bg-[#102863] overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#1B3A8C] to-[#C9A24B] transition-all duration-300"
                style={{ width: `${Math.max(4, Math.min(100, output.barPercent))}%` }}
              />
            </div>
            <p className="mt-2.5 text-xs text-[#0B1F4D]/85 dark:text-[#E6E8EC]/85 leading-relaxed">
              {output.interpretation}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-[#E6E8EC] dark:border-[#1B3A8C]/40">
            {output.rows.map((row) => (
              <div
                key={row.k}
                className="rounded-md bg-white dark:bg-[#0B1F4D] px-2.5 py-1.5 border border-[#E6E8EC] dark:border-[#1B3A8C]/40"
              >
                <div className="text-[10px] font-semibold text-[#0B1F4D]/65 dark:text-[#E6E8EC]/65">
                  {row.k}
                </div>
                <div className="font-mono-tabular text-xs font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
                  {row.v}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </article>
  );
};
