import React, { useState } from 'react';
import { CheckCircle2, RotateCcw, XCircle } from 'lucide-react';

const CONSTRUCTION_STEPS = [
  {
    step: 1,
    title: 'Diagnosis & Mounted Diagnostic Casts',
    detail: 'Evaluate ridge relationship, interdental space, occlusal plane, spaces, tooth position (cusp inclination & rotations), and tooth wear.',
  },
  {
    step: 2,
    title: 'Occlusal Adjustment & Tooth Modification',
    detail: 'Correct uneven occlusal planes, tilted teeth, and interferences using Yurkstas, Swenson, or Bruce techniques.',
  },
  {
    step: 3,
    title: 'Final Impression',
    detail: 'Provide maximum extension without muscle impingement, intimate tissue contact, proper border form (including posterior border), and relief of hard/sensitive areas.',
  },
  {
    step: 4,
    title: 'Jaw Relation',
    detail: 'Establish provisional centric interocclusal record at an acceptable occlusal vertical dimension.',
  },
  {
    step: 5,
    title: 'Facebow Transfer & Intermaxillary Record',
    detail: 'Mount upper cast via facebow; freely remove wax from upper rim as needed for closure; reference lower natural teeth for anterior incisal level & occlusal plane.',
  },
  {
    step: 6,
    title: 'Artificial Teeth Adjustment & Wax Try-In',
    detail: 'Verify esthetics, lip support, minimal overbite, and balanced or monoplane articulation.',
  },
  {
    step: 7,
    title: 'Delivery',
    detail: 'Deliver finished prosthesis with occlusal verification and recall schedule to monitor tissue preservation.',
  },
];

const QUIZ = [
  {
    id: 'l3q1',
    prompt: 'Which set of 5 core signs defines Kelly’s Combination Syndrome (1972)?',
    options: [
      { id: 'a', text: 'Anterior maxillary bone loss, tuberosity downgrowth, palatal papillary hyperplasia, lower anterior extrusion, bone loss beneath RPD base' },
      { id: 'b', text: 'Posterior maxillary bone gain, deep overbite, mandibular tori, enamel caries, ankylosis' },
    ],
    correctId: 'a',
    rationale:
      'Kelly (1972) described those exact 5 classic signs when a maxillary complete denture opposes a mandibular distal extension RPD.',
  },
  {
    id: 'l3q2',
    prompt: 'Why does a mandibular single complete denture against maxillary natural teeth carry a very poor prognosis?',
    options: [
      { id: 'a', text: 'Mandible has smaller denture-bearing area, limited firmly attached mucosa, and greater stresses per unit area causing excessive ridge resorption.' },
      { id: 'b', text: 'Because maxillary natural teeth always extrude upward.' },
    ],
    correctId: 'a',
    rationale:
      'Lower ridge area is smaller than the maxilla with less firmly attached mucosa, so natural tooth forces cause excessive mandibular resorption; implants or resilient liners are alternatives.',
  },
];

export const SingleDentureWorkflow2D: React.FC = () => {
  const [activeStep, setActiveStep] = useState<number>(1);
  const [answers, setAnswers] = useState<Record<string, string>>({});

  const current = CONSTRUCTION_STEPS.find((s) => s.step === activeStep) ?? CONSTRUCTION_STEPS[0];
  const correctCount = QUIZ.filter((q) => answers[q.id] === q.correctId).length;

  return (
    <div className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* 7-Step Clinical Sequence Explorer */}
      <div className="lg:col-span-7 space-y-3">
        <div className="text-xs font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
          7 Steps for Single Complete Denture Construction
        </div>
        <div className="flex flex-wrap gap-1.5">
          {CONSTRUCTION_STEPS.map((s) => (
            <button
              key={s.step}
              type="button"
              onClick={() => setActiveStep(s.step)}
              className={`min-h-[38px] px-3 py-1.5 text-xs font-semibold rounded-md border transition-colors cursor-pointer ${
                activeStep === s.step
                  ? 'bg-[#1B3A8C] text-white border-[#1B3A8C] dark:bg-[#C9A24B] dark:text-[#0B1F4D] dark:border-[#C9A24B]'
                  : 'bg-[#FAF8F3] dark:bg-[#081533] border-[#D8DCE6] dark:border-[#243E7D]'
              }`}
            >
              Step {s.step}
            </button>
          ))}
        </div>

        <div className="rounded-xl border border-[#D8DCE6] dark:border-[#1E356B] bg-[#FAF8F3] dark:bg-[#081533] p-4 space-y-2">
          <div className="text-xs font-semibold text-[#1B3A8C] dark:text-[#E2BE68]">
            Step {current.step} of 7
          </div>
          <h4 className="text-base font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
            {current.title}
          </h4>
          <p className="text-xs text-[#4A5A78] dark:text-[#B8C5E0] leading-relaxed">
            {current.detail}
          </p>
        </div>
      </div>

      {/* Mastery Check */}
      <div className="lg:col-span-5 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-[#1B3A8C] dark:text-[#E2BE68]">
            Single Denture Review · <span className="font-mono-num">{correctCount}/{QUIZ.length}</span>
          </span>
          <button
            type="button"
            onClick={() => setAnswers({})}
            className="min-h-[34px] px-2.5 py-1 text-xs font-semibold rounded-md border border-[#D8DCE6] dark:border-[#243E7D] inline-flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>

        {QUIZ.map((q, idx) => {
          const picked = answers[q.id];
          const isRight = picked === q.correctId;
          return (
            <div
              key={q.id}
              className="rounded-xl border border-[#E6E8EC] dark:border-[#1E356B] bg-[#FAF8F3]/70 dark:bg-[#081533]/70 p-3.5 space-y-2"
            >
              <p className="text-xs font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
                {idx + 1}. {q.prompt}
              </p>
              <div className="space-y-1.5">
                {q.options.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setAnswers((p) => ({ ...p, [q.id]: opt.id }))}
                    className={`w-full min-h-[38px] text-left px-3 py-1.5 text-xs rounded-md border transition-colors cursor-pointer ${
                      picked === opt.id
                        ? opt.id === q.correctId
                          ? 'bg-emerald-700 text-white border-emerald-700'
                          : 'bg-rose-700 text-white border-rose-700'
                        : 'bg-white dark:bg-[#0B1F4D] border-[#D8DCE6] dark:border-[#243E7D]'
                    }`}
                  >
                    {opt.text}
                  </button>
                ))}
              </div>
              {picked && (
                <div className="flex items-start gap-2 text-[11px]">
                  {isRight ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  )}
                  <span className="text-[#4A5A78] dark:text-[#B8C5E0]">{q.rationale}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
