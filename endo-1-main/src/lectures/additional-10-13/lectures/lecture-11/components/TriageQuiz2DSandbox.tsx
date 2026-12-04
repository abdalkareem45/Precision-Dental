import React, { useState } from 'react';
import { CheckCircle2, XCircle, RotateCcw } from 'lucide-react';
import { SandboxFrame } from '../../../components/shared/SandboxFrame';
import { QuizSandbox } from '../../../components/shared/QuizSandbox';
import { LECTURE_11_QUIZ } from '../data/lecture11Data';

interface Vignette {
  id: string;
  patientStory: string;
  choices: { id: string; label: string }[];
  correctChoiceId: string;
  rationale: string;
}

const VIGNETTES: Vignette[] = [
  {
    id: 'v1',
    patientStory:
      'Mandibular molar has deep caries, necrotic pulp, normal 2 mm probing around most surfaces, and a solitary narrow sinus tract draining into the furcation.',
    choices: [
      { id: 'c1', label: 'Primary Endodontic Lesion -> Nonsurgical RCT alone' },
      { id: 'c2', label: 'Primary Periodontal Lesion -> Scaling & root planing only' },
      { id: 'c3', label: 'True Combined Lesion -> Extract immediately' },
    ],
    correctChoiceId: 'c1',
    rationale: 'A necrotic pulp with a narrow furcation tract and minimal plaque/generalized pocketing is Primary Endodontic; RCT alone resolves it.',
  },
  {
    id: 'v2',
    patientStory:
      'Tooth with a long history of deep generalized periodontitis and heavy subgingival calculus suddenly develops acute spontaneous pulpal pain as pocket depth reaches a lateral canal.',
    choices: [
      { id: 'c1', label: 'Primary Endodontic Lesion -> RCT only' },
      { id: 'c2', label: 'Primary Periodontal with Secondary Endodontic -> RCT + continuing Perio therapy' },
      { id: 'c3', label: 'Vertical Root Fracture -> Extraction' },
    ],
    correctChoiceId: 'c2',
    rationale: 'Temporal sequence: pre-existing deep periodontitis secondarily exposed the pulp via lateral canals/dentinal tubules. Requires both RCT and ongoing periodontal care.',
  },
  {
    id: 'v3',
    patientStory:
      'Endodontically treated premolar with a post presents with an isolated narrow deep pocket and bone loss strictly tracing a vertical line down the root face.',
    choices: [
      { id: 'c1', label: 'Retreat root canal and place antibiotic paste' },
      { id: 'c2', label: 'Vertical Root Fracture -> Extraction due to poor prognosis' },
      { id: 'c3', label: 'Primary Periodontal -> Crown lengthening only' },
    ],
    correctChoiceId: 'c2',
    rationale: 'Bone loss along a vertical root fracture line carries a poor prognosis; extraction is the indicated treatment.',
  },
];

export const TriageQuiz2DSandbox: React.FC = () => {
  const [vignetteIdx, setVignetteIdx] = useState(0);
  const [picked, setPicked] = useState<Record<string, string>>({});

  const v = VIGNETTES[vignetteIdx];
  const choiceId = picked[v.id];

  return (
    <SandboxFrame
      indexLabel="Sandbox 11.4"
      title="Endo-Perio Clinical Vignette Triage & Knowledge Check"
      subtitle="Diagnose clinical sequences in real patient scenarios and complete the Lecture 11 self-assessment."
    >
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-5 rounded-xl border border-[#E6E8EC] dark:border-[#162D66] bg-[#FAF8F3] dark:bg-[#08173A] p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-sm font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
              Clinical Case Vignette {vignetteIdx + 1}/{VIGNETTES.length}
            </h4>
            <div className="flex flex-wrap items-center gap-1.5">
              {VIGNETTES.map((item, i) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setVignetteIdx(i)}
                  className={`px-2.5 py-1.5 rounded text-xs font-bold min-h-[34px] cursor-pointer ${
                    vignetteIdx === i
                      ? 'bg-[#1B3A8C] text-[#FAF8F3] dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                      : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132963] dark:text-[#E6E8EC]'
                  }`}
                >
                  Case {i + 1}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setPicked({});
                  setVignetteIdx(0);
                }}
                aria-label="Reset clinical vignettes"
                className="p-2 rounded border border-[#D4D7DF] dark:border-[#1E3A7A] text-[#0B1F4D] dark:text-[#FAF8F3] min-h-[34px] min-w-[34px] flex items-center justify-center cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          <p className="text-sm text-[#0B1F4D] dark:text-[#FAF8F3] leading-relaxed font-medium">
            {v.patientStory}
          </p>

          <div className="space-y-2">
            {v.choices.map((c) => {
              const isChosen = choiceId === c.id;
              const isRight = c.id === v.correctChoiceId;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setPicked((prev) => ({ ...prev, [v.id]: c.id }))}
                  className={`w-full text-left p-3 rounded-lg border text-xs font-semibold transition-colors flex items-center justify-between gap-2 min-h-[44px] cursor-pointer ${
                    choiceId
                      ? isRight
                        ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-100'
                        : isChosen
                        ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-100'
                        : 'border-[#D4D7DF] dark:border-[#1E3A7A] text-[#64748B] dark:text-[#94A3B8]'
                      : 'border-[#D4D7DF] dark:border-[#1E3A7A] bg-white dark:bg-[#0B1F4D] text-[#0B1F4D] dark:text-[#FAF8F3] hover:border-[#1B3A8C]'
                  }`}
                >
                  <span>{c.label}</span>
                  {choiceId && isRight && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
                  )}
                  {choiceId && isChosen && !isRight && (
                    <XCircle className="w-4 h-4 text-rose-600 shrink-0" aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </div>

          {choiceId && (
            <div aria-live="polite" className="p-3 rounded-lg border border-[#D4D7DF] dark:border-[#1E3A7A] bg-white dark:bg-[#0B1F4D] text-xs text-[#475569] dark:text-[#CBD5E1]">
              <strong className="text-[#0B1F4D] dark:text-[#FAF8F3]">Reasoning: </strong>
              {v.rationale}
            </div>
          )}
        </div>

        <div className="xl:col-span-7 rounded-xl border border-[#E6E8EC] dark:border-[#162D66] bg-[#FAF8F3] dark:bg-[#08173A] p-4">
          <QuizSandbox questions={LECTURE_11_QUIZ} title="Lecture 11 Knowledge Check" />
        </div>
      </div>
    </SandboxFrame>
  );
};
