import React, { useState } from 'react';
import { ShieldAlert, Eye, Activity, Droplets } from 'lucide-react';

// 3.1: ATLS ABCDE+F Primary Survey & Trimodal Mortality Peak Simulator
export const AtlsTrimodalLab: React.FC = () => {
  const [peak, setPeak] = useState<1 | 2 | 3>(2);
  const [stepLetter, setStepLetter] = useState<'A' | 'B' | 'C' | 'D' | 'E' | 'F'>('A');

  const peaks = {
    1: {
      title: 'Peak 1 — Immediate (Seconds to Minutes)',
      cause: 'Severe laceration of brain, brainstem, high spinal cord, heart, aorta, or great vessels.',
      impact: 'Few survive even with prompt care; prevention is the primary reducer.',
    },
    2: {
      title: 'Peak 2 — Early ("The Golden Hour" · Minutes to Hours)',
      cause: 'Airway obstruction, tension pneumothorax, hemothorax, subdural/epidural hematoma, ruptured spleen/liver.',
      impact: 'PRIMARY TARGET OF ATLS — rapid ABCDE intervention dramatically saves lives.',
    },
    3: {
      title: 'Peak 3 — Late (Days to Weeks)',
      cause: 'Sepsis and Multiple Organ Failure (MOF).',
      impact: 'Directly minimized by early adequate oxygenation, hemorrhage control, and aseptic surgical care during Peak 2.',
    },
  };

  const steps = {
    A: 'Airway + Cervical Spine Control: Keep neck neutral with collar/sandbags until C1–T1 X-ray clearance. Chin lift, jaw thrust, suction, OPA, ETT, or cricothyroidotomy. NEVER use NPA if anterior skull base fracture suspected.',
    B: 'Breathing & Ventilation: Expose chest, inspect/palpate/auscultate. Rule out tension pneumothorax, open pneumothorax, flail chest (≥3 adjacent ribs in ≥2 places), massive hemothorax, diaphragmatic rupture.',
    C: 'Circulation & Hemorrhage Control: Direct pressure, IV access, 3:1 crystalloid:blood (2000 mL adult / 20 mL/kg child, Group O-neg), postnasal Foley balloons (24–48h). Monitor pulse pressure & urine output.',
    D: 'Disability (Neurological Status): AVPU (Alert, Voice, Pain, Unresponsive) + GCS (3–15; <8 cannot protect airway) + pupillary light reflexes.',
    E: 'Exposure & Environment: Completely undress patient to prevent missed injuries + warm blankets/fluids to prevent hypothermia.',
    F: 'Full Vital Signs & Secondary Survey (Logroll): AMPLE history, head-to-toe inspection, logroll maintaining spinal alignment.',
  };

  return (
    <div className="rounded-xl border border-[#D5D9E2] dark:border-[#1E356B] bg-white dark:bg-[#0D1B3E] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E6E8EC] dark:border-[#1E356B]">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-[#1B3A8C] dark:text-[#C9A24B]">
            2D Lab 3.1 · ATLS Triage Architecture
          </div>
          <h4 className="text-base font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
            Trimodal Trauma Mortality Distribution & ABCDE+F Sequencer
          </h4>
        </div>
        <span className="font-mono-tabular text-xs font-bold text-[#C9A24B] bg-[#0B1F4D] px-2.5 py-1 rounded">
          Peak {peak} Selected
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mt-4">
        <div className="lg:col-span-6 space-y-3">
          <svg viewBox="0 0 360 150" className="w-full rounded-lg bg-[#0B1F4D] border border-[#1B3A8C]">
            <line x1="30" y1="125" x2="340" y2="125" stroke="#E6E8EC" strokeWidth="1.5" />
            {/* 3 Mortality Curve Peaks */}
            <path
              d="M35,125 Q50,25 68,125"
              fill={peak === 1 ? '#EF4444' : '#334155'}
              opacity="0.8"
              onClick={() => setPeak(1)}
              className="cursor-pointer"
            />
            <path
              d="M95,125 Q145,35 195,125"
              fill={peak === 2 ? '#C9A24B' : '#334155'}
              opacity="0.85"
              onClick={() => setPeak(2)}
              className="cursor-pointer"
            />
            <path
              d="M235,125 Q280,68 325,125"
              fill={peak === 3 ? '#60A5FA' : '#334155'}
              opacity="0.8"
              onClick={() => setPeak(3)}
              className="cursor-pointer"
            />
            <text x="36" y="140" fill="#FAF8F3" fontSize="9">Peak 1 (s–m)</text>
            <text x="112" y="140" fill="#C9A24B" fontSize="9" fontWeight="700">Peak 2 (Golden Hr)</text>
            <text x="245" y="140" fill="#FAF8F3" fontSize="9">Peak 3 (d–wks)</text>
          </svg>
          <div className="rounded-lg bg-[#FAF8F3] dark:bg-[#122350] border border-[#E6E8EC] dark:border-[#1E356B] p-3 text-xs text-[#0B1F4D] dark:text-[#E6E8EC]">
            <div className="font-bold text-[#1B3A8C] dark:text-[#C9A24B]">{peaks[peak].title}</div>
            <p className="mt-1"><strong>Mechanism:</strong> {peaks[peak].cause}</p>
            <p className="mt-1"><strong>ATLS Role:</strong> {peaks[peak].impact}</p>
          </div>
        </div>

        <div className="lg:col-span-6 space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {(['A', 'B', 'C', 'D', 'E', 'F'] as const).map((L) => (
              <button
                key={L}
                type="button"
                onClick={() => setStepLetter(L)}
                className={`w-10 h-10 rounded-lg text-sm font-bold transition-colors border ${
                  stepLetter === L
                    ? 'bg-[#0B1F4D] dark:bg-[#1B3A8C] text-[#C9A24B] border-[#C9A24B]'
                    : 'bg-[#FAF8F3] dark:bg-[#122350] text-[#0B1F4D] dark:text-[#E6E8EC] border-[#D5D9E2] dark:border-[#1E356B] hover:bg-[#E6E8EC] dark:hover:bg-[#19306A]'
                }`}
              >
                {L}
              </button>
            ))}
          </div>
          <div className="rounded-xl bg-[#FAF8F3] dark:bg-[#122350] border border-[#E6E8EC] dark:border-[#1E356B] p-4 text-xs text-[#0B1F4D] dark:text-[#E6E8EC] leading-relaxed">
            <div className="font-bold text-[#1B3A8C] dark:text-[#C9A24B] mb-1">ATLS Step {stepLetter} Protocol</div>
            {steps[stepLetter]}
          </div>
        </div>
      </div>
    </div>
  );
};

// 3.2: Interactive Glasgow Coma Scale (GCS 3-15) & Ipsilateral Pupil Neuro Lab
export const GcsPupilNeuroLab: React.FC = () => {
  const [eye, setEye] = useState(3);
  const [verbal, setVerbal] = useState(3);
  const [motor, setMotor] = useState(4);
  const [rightPupilDilated, setRightPupilDilated] = useState(false);

  const totalGcs = eye + verbal + motor;
  const airwayCompromised = totalGcs < 8;

  return (
    <div className="rounded-xl border border-[#D5D9E2] dark:border-[#1E356B] bg-white dark:bg-[#0D1B3E] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E6E8EC] dark:border-[#1E356B]">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-[#1B3A8C] dark:text-[#C9A24B]">
            2D Lab 3.2 · Disability Assessment (D)
          </div>
          <h4 className="text-base font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
            Interactive Glasgow Coma Scale (GCS 3–15) & Pupil Reactivity Lab
          </h4>
        </div>
        <div
          className={`font-mono-tabular text-xs font-bold px-2.5 py-1 rounded ${
            airwayCompromised ? 'bg-red-700 text-white' : 'bg-[#0B1F4D] text-[#C9A24B]'
          }`}
        >
          GCS Total: {totalGcs} / 15 {airwayCompromised ? '· AIRWAY UNPROTECTED (<8)' : ''}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-4 text-xs">
        <div className="rounded-lg bg-[#FAF8F3] dark:bg-[#122350] border border-[#E6E8EC] dark:border-[#1E356B] p-3 space-y-1.5">
          <div className="font-bold text-[#1B3A8C] dark:text-[#C9A24B]">Eye Opening (1–4)</div>
          {[
            [4, '4 · Spontaneous'],
            [3, '3 · To Speech'],
            [2, '2 · To Pain'],
            [1, '1 · None'],
          ].map(([v, lbl]) => (
            <button
              key={v}
              type="button"
              onClick={() => setEye(Number(v))}
              className={`w-full text-left px-2.5 py-1.5 rounded ${
                eye === v ? 'bg-[#1B3A8C] text-white font-semibold' : 'bg-white dark:bg-[#0B1633] text-[#0B1F4D] dark:text-[#E6E8EC] border border-[#D5D9E2] dark:border-[#1E356B]'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>

        <div className="rounded-lg bg-[#FAF8F3] dark:bg-[#122350] border border-[#E6E8EC] dark:border-[#1E356B] p-3 space-y-1.5">
          <div className="font-bold text-[#1B3A8C] dark:text-[#C9A24B]">Verbal Response (1–5)</div>
          {[
            [5, '5 · Oriented'],
            [4, '4 · Confused'],
            [3, '3 · Inappropriate Words'],
            [2, '2 · Incomprehensible Sounds'],
            [1, '1 · None'],
          ].map(([v, lbl]) => (
            <button
              key={v}
              type="button"
              onClick={() => setVerbal(Number(v))}
              className={`w-full text-left px-2.5 py-1.5 rounded ${
                verbal === v ? 'bg-[#1B3A8C] text-white font-semibold' : 'bg-white dark:bg-[#0B1633] text-[#0B1F4D] dark:text-[#E6E8EC] border border-[#D5D9E2] dark:border-[#1E356B]'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>

        <div className="rounded-lg bg-[#FAF8F3] dark:bg-[#122350] border border-[#E6E8EC] dark:border-[#1E356B] p-3 space-y-1.5">
          <div className="font-bold text-[#1B3A8C] dark:text-[#C9A24B]">Motor Response (1–6)</div>
          {[
            [6, '6 · Obeys Commands'],
            [5, '5 · Localizes Pain'],
            [4, '4 · Normal Flexion / Withdraws'],
            [3, '3 · Abnormal Flexion (Decorticate)'],
            [2, '2 · Extension (Decerebrate)'],
            [1, '1 · None'],
          ].map(([v, lbl]) => (
            <button
              key={v}
              type="button"
              onClick={() => setMotor(Number(v))}
              className={`w-full text-left px-2.5 py-1 rounded ${
                motor === v ? 'bg-[#1B3A8C] text-white font-semibold' : 'bg-white dark:bg-[#0B1633] text-[#0B1F4D] dark:text-[#E6E8EC] border border-[#D5D9E2] dark:border-[#1E356B]'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-[#0B1F4D] text-[#FAF8F3] p-3 text-xs">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-white">
              <span className="w-3 h-3 rounded-full bg-[#0B1F4D]" />
            </span>
            <span>L (3mm)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-white">
              <span
                className={`rounded-full bg-[#0B1F4D] transition-all ${
                  rightPupilDilated ? 'w-6 h-6' : 'w-3 h-3'
                }`}
              />
            </span>
            <span>R ({rightPupilDilated ? '7mm Fixed' : '3mm'})</span>
          </div>
          <button
            type="button"
            onClick={() => setRightPupilDilated((v) => !v)}
            className="px-2.5 py-1 rounded bg-[#132963] border border-[#C9A24B]/50 hover:bg-[#1B3A8C]"
          >
            Toggle Ipsilateral Dilated Pupil
          </button>
        </div>

        <div className="text-[11px] text-[#E6E8EC] max-w-md">
          {rightPupilDilated
            ? 'Unilateral dilated non-reactive pupil: rule out 1) direct globe injury, 2) optic nerve damage, 3) CN III compression from raised ICP (uncal herniation).'
            : 'Severity bands: Mild 13–15 · Moderate 9–12 · Severe ≤8 (Coma / secure airway).'}
        </div>
      </div>
    </div>
  );
};

// 3.3: Hypovolemic Shock 3:1 Crystalloid & Urine Output Adequacy Monitor
export const ShockResuscitationLab: React.FC = () => {
  const [weightKg, setWeightKg] = useState(70);
  const [bloodLossMl, setBloodLossMl] = useState(900);
  const [patientGroup, setPatientGroup] = useState<'adult' | 'child' | 'infant'>('adult');
  const [measuredUopMlHr, setMeasuredUopMlHr] = useState(28);

  const crystalloidNeeded = bloodLossMl * 3; // Lecture 3:1 rule
  const bolusVolume = patientGroup === 'adult' ? 2000 : Math.round(weightKg * 20);
  const thresholdPerKg = patientGroup === 'adult' ? 0.5 : patientGroup === 'child' ? 1.0 : 2.0;
  const minUopRequired = +(weightKg * thresholdPerKg).toFixed(1);
  const adequate = measuredUopMlHr >= minUopRequired;

  return (
    <div className="rounded-xl border border-[#D5D9E2] dark:border-[#1E356B] bg-white dark:bg-[#0D1B3E] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E6E8EC] dark:border-[#1E356B]">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-[#1B3A8C] dark:text-[#C9A24B]">
            2D Lab 3.3 · Circulation (C) Resuscitation Math
          </div>
          <h4 className="text-base font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
            Hypovolemic Shock 3:1 Crystalloid & Urine Output Monitor
          </h4>
        </div>
        <Droplets className="w-4 h-4 text-[#C9A24B]" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 mt-4 items-center">
        <div className="md:col-span-6 space-y-3 text-xs">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ['adult', 'Adult (<0.5 mL/kg/hr)'],
                ['child', 'Child (<1.0 mL/kg/hr)'],
                ['infant', 'Infant <1y (<2.0 mL/kg/hr)'],
              ] as [typeof patientGroup, string][]
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => {
                  setPatientGroup(k);
                  setWeightKg(k === 'adult' ? 70 : k === 'child' ? 22 : 8);
                }}
                className={`px-2.5 py-1 rounded font-semibold border ${
                  patientGroup === k
                    ? 'bg-[#1B3A8C] text-white border-[#1B3A8C] dark:border-[#C9A24B]'
                    : 'bg-[#FAF8F3] dark:bg-[#122350] text-[#0B1F4D] dark:text-[#E6E8EC] border-[#D5D9E2] dark:border-[#1E356B]'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>

          <label className="block">
            <div className="flex justify-between font-medium text-[#0B1F4D] dark:text-[#FAF8F3] mb-1">
              <span>Patient Weight</span>
              <span className="font-mono-tabular font-bold">{weightKg} kg</span>
            </div>
            <input
              type="range"
              min={patientGroup === 'infant' ? 4 : patientGroup === 'child' ? 10 : 45}
              max={patientGroup === 'infant' ? 12 : patientGroup === 'child' ? 40 : 120}
              value={weightKg}
              onChange={(e) => setWeightKg(Number(e.target.value))}
              className="pd-slider w-full"
            />
          </label>

          <label className="block">
            <div className="flex justify-between font-medium text-[#0B1F4D] dark:text-[#FAF8F3] mb-1">
              <span>Estimated Blood Loss</span>
              <span className="font-mono-tabular font-bold">{bloodLossMl} mL</span>
            </div>
            <input
              type="range"
              min={250}
              max={2500}
              step={50}
              value={bloodLossMl}
              onChange={(e) => setBloodLossMl(Number(e.target.value))}
              className="pd-slider w-full"
            />
          </label>

          <label className="block">
            <div className="flex justify-between font-medium text-[#0B1F4D] dark:text-[#FAF8F3] mb-1">
              <span>Observed Urine Output</span>
              <span className="font-mono-tabular font-bold">{measuredUopMlHr} mL/hr</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={measuredUopMlHr}
              onChange={(e) => setMeasuredUopMlHr(Number(e.target.value))}
              className="pd-slider w-full"
            />
          </label>
        </div>

        <div className="md:col-span-6 space-y-3">
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-lg bg-[#FAF8F3] dark:bg-[#122350] border border-[#E6E8EC] dark:border-[#1E356B] p-3">
              <div className="text-[#475569] dark:text-[#94A3B8] font-medium">3:1 Crystalloid Target</div>
              <div className="font-mono-tabular text-lg font-bold text-[#1B3A8C] dark:text-[#C9A24B] mt-0.5">
                {crystalloidNeeded} mL
              </div>
              <div className="text-[11px] text-[#475569] dark:text-[#94A3B8]">Initial bolus: {bolusVolume} mL</div>
            </div>
            <div className="rounded-lg bg-[#FAF8F3] dark:bg-[#122350] border border-[#E6E8EC] dark:border-[#1E356B] p-3">
              <div className="text-[#475569] dark:text-[#94A3B8] font-medium">Minimum Urine Output</div>
              <div className="font-mono-tabular text-lg font-bold text-[#0B1F4D] dark:text-[#FAF8F3] mt-0.5">
                ≥ {minUopRequired} mL/hr
              </div>
              <div className="text-[11px] text-[#475569] dark:text-[#94A3B8]">Type O-neg if persistent shock</div>
            </div>
          </div>

          <div
            className={`rounded-lg border p-3 text-xs font-medium flex items-start gap-2 ${
              adequate
                ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-300 dark:border-emerald-600/60 text-emerald-900 dark:text-emerald-100'
                : 'bg-red-50 dark:bg-red-950/50 border-red-300 dark:border-red-600/60 text-red-900 dark:text-red-100'
            }`}
          >
            <Activity className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <strong>
                {adequate ? 'ADEQUATE END-ORGAN PERFUSION' : 'INADEQUATE FLUID REPLACEMENT'}
              </strong>
              <p className="mt-0.5">
                Earliest shock signs: tachycardia (HR &gt; 100/min), narrowing pulse pressure, cold clammy skin, falling urine output (BP drops late).
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// 3.4: Vision-Threatening Orbital Emergencies & Secondary Survey Checklist
export const OrbitalVisionSecondaryLab: React.FC = () => {
  const [selectedEyeThreat, setSelectedEyeThreat] = useState<'rbh' | 'ton' | 'globe' | 'lid'>('rbh');

  const items = {
    rbh: {
      title: 'Orbital Compartment Syndrome / Retrobulbar Hemorrhage',
      signs: 'Severe eye pain, tense proptosis, decreasing visual acuity, dilated fixed pupil / RAPD.',
      action: 'ACUTE EMERGENCY: Immediate lateral canthotomy/cantholysis + IV Mannitol / Acetazolamide / Dexamethasone before CT delay.',
    },
    ton: {
      title: 'Traumatic Optic Neuropathy (TON)',
      signs: 'Reduced visual acuity and Relative Afferent Pupillary Defect (Marcus Gunn pupil) with normal anterior globe.',
      action: 'Urgent ophthalmology & high-resolution orbital apex CT; exclude bony spicule compression.',
    },
    globe: {
      title: 'Open vs. Closed Globe Injury',
      signs: 'Peaked teardrop pupil, flat anterior chamber, extruded uveal tissue, hemorrhagic chemosis.',
      action: 'DO NOT apply pressure or palpate globe; place rigid eye shield & urgent ophthalmology repair.',
    },
    lid: {
      title: 'Eyelid & Canalicular Lacerations',
      signs: 'Medial eyelid tear involving lacrimal punctum/canaliculus or levator palpebrae.',
      action: 'Assess visual acuity first; specialized stenting/layered tarsal repair.',
    },
  };

  return (
    <div className="rounded-xl border border-[#D5D9E2] dark:border-[#1E356B] bg-white dark:bg-[#0D1B3E] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E6E8EC] dark:border-[#1E356B]">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-[#1B3A8C] dark:text-[#C9A24B]">
            2D Lab 3.4 · Head-to-Toe Secondary Survey & Eye Triage
          </div>
          <h4 className="text-base font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
            Vision-Threatening Maxillofacial Triage & AMPLE Logroll Matrix
          </h4>
        </div>
        <Eye className="w-4 h-4 text-[#C9A24B]" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 mt-4">
        <div className="lg:col-span-5 flex flex-col gap-1.5">
          {(Object.keys(items) as (keyof typeof items)[]).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setSelectedEyeThreat(k)}
              className={`text-left px-3 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                selectedEyeThreat === k
                  ? 'bg-[#0B1F4D] dark:bg-[#1B3A8C] text-[#FAF8F3] border-[#C9A24B]'
                  : 'bg-[#FAF8F3] dark:bg-[#122350] text-[#0B1F4D] dark:text-[#E6E8EC] border-[#D5D9E2] dark:border-[#1E356B]'
              }`}
            >
              {items[k].title}
            </button>
          ))}
        </div>
        <div className="lg:col-span-7 rounded-xl bg-[#FAF8F3] dark:bg-[#122350] border border-[#E6E8EC] dark:border-[#1E356B] p-4 text-xs text-[#0B1F4D] dark:text-[#E6E8EC] space-y-2">
          <div className="flex items-center gap-1.5 font-bold text-red-700 dark:text-red-400">
            <ShieldAlert className="w-4 h-4" />
            <span>{items[selectedEyeThreat].title}</span>
          </div>
          <p><strong>Hallmark Signs:</strong> {items[selectedEyeThreat].signs}</p>
          <p><strong>Priority Intervention:</strong> {items[selectedEyeThreat].action}</p>
          <div className="pt-2 border-t border-[#D5D9E2] dark:border-[#1E356B] text-[11px] text-[#475569] dark:text-[#94A3B8]">
            <strong>Secondary Survey Reminder:</strong> Complete AMPLE history (Allergies, Medications, Past illnesses, Last meal, Events) + coordinated logroll to inspect posterior spine &amp; perineum.
          </div>
        </div>
      </div>
    </div>
  );
};
