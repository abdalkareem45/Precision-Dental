import React, { useState } from 'react';
import { CheckCircle2, RotateCcw, XCircle } from 'lucide-react';

type RelationType = 'I' | 'II' | 'III';

interface QuizQuestion {
  id: string;
  prompt: string;
  options: { id: string; text: string }[];
  correctId: string;
  rationale: string;
}

const QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    prompt:
      'A patient has 22 mm mandibular bone height (Type I), Type A maxilla, Type B muscle attachments, and mild xerostomia/psychosocial modifier. Which ACP Class applies?',
    options: [
      { id: 'a', text: 'Class I' },
      { id: 'b', text: 'Class II' },
      { id: 'c', text: 'Class III' },
      { id: 'd', text: 'Class IV' },
    ],
    correctId: 'b',
    rationale:
      'Minor modifiers, psychosocial considerations, and mild systemic disease with oral manifestation place an otherwise Class I ridge into Class II.',
  },
  {
    id: 'q2',
    prompt:
      'Why is residual ridge morphology rather than panoramic bone height used as the objective criterion for the maxilla?',
    options: [
      { id: 'a', text: 'Maxillary bone never resorbs after extractions.' },
      { id: 'b', text: 'Measurement of maxillary residual bone height by panoramic radiography is not reliable.' },
      { id: 'c', text: 'Maxillary dentures do not rely on palatal morphology.' },
    ],
    correctId: 'b',
    rationale:
      'As stated in Lecture 1, radiographic measurement of maxillary residual bone height is not reliable, so ridge morphology is used instead.',
  },
  {
    id: 'q3',
    prompt:
      'In which mandibular muscle attachment type is attached mucosa present ONLY in the posterior lingual region?',
    options: [
      { id: 'a', text: 'Type B' },
      { id: 'b', text: 'Type C' },
      { id: 'c', text: 'Type D' },
      { id: 'd', text: 'Type E' },
    ],
    correctId: 'c',
    rationale:
      'Type D has an attached mucosal base only in the posterior lingual region; Type E has no attached mucosa in any region.',
  },
];

export const MaxillomandibularCases2D: React.FC = () => {
  const [relation, setRelation] = useState<RelationType>('I');
  const [answers, setAnswers] = useState<Record<string, string>>({});

  const mandShiftX = relation === 'I' ? 0 : relation === 'II' ? -34 : 38;
  const relDetails: Record<RelationType, { title: string; summary: string }> = {
    I: {
      title: 'Class I Maxillomandibular Relation (Most Favorable)',
      summary: 'Allows artificial tooth position with normal articulation supported directly over the residual ridge.',
    },
    II: {
      title: 'Class II Maxillomandibular Relation',
      summary:
        'Requires tooth placement outside normal ridge relation (excessive anterior vertical/horizontal overlap exceeding balanced articulation principles).',
    },
    III: {
      title: 'Class III Maxillomandibular Relation',
      summary:
        'Requires crossbite arrangement where anterior or posterior teeth are not supported by the residual ridge.',
    },
  };

  const answeredCount = Object.keys(answers).length;
  const correctCount = QUESTIONS.filter((q) => answers[q.id] === q.correctId).length;

  return (
    <div className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Maxillomandibular Relationship Visual Explorer */}
      <div className="lg:col-span-6 space-y-4">
        <div className="flex items-center gap-2">
          {(['I', 'II', 'III'] as RelationType[]).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRelation(r)}
              className={`flex-1 min-h-[40px] text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                relation === r
                  ? 'bg-[#1B3A8C] text-white border-[#1B3A8C] dark:bg-[#C9A24B] dark:text-[#0B1F4D] dark:border-[#C9A24B]'
                  : 'bg-[#FAF8F3] dark:bg-[#081533] border-[#D8DCE6] dark:border-[#243E7D]'
              }`}
            >
              Class {r}
            </button>
          ))}
        </div>

        <div className="rounded-xl border border-[#D8DCE6] dark:border-[#1E356B] bg-[#FAF8F3] dark:bg-[#081533] p-4">
          <svg
            viewBox="0 0 420 210"
            className="w-full h-auto"
            role="img"
            aria-label={`Sagittal diagram of Class ${relation} maxillomandibular relationship`}
          >
            {/* Maxillary ridge & tooth */}
            <path d="M 110 30 L 235 30 Q 258 65 232 82 L 110 82 Z" fill="#E6DEC8" stroke="#9D8D6C" strokeWidth="1.5" />
            <path d="M 224 80 L 246 80 L 252 114 L 222 114 Z" fill="#FAF8F3" stroke="#C9A24B" strokeWidth="2" />
            <text x="118" y="60" fill="#0B1F4D" fontSize="11" fontWeight="600">
              Maxillary Ridge
            </text>

            {/* Mandibular ridge & tooth (shifts dynamically) */}
            <g transform={`translate(${mandShiftX}, 0)`}>
              <path d="M 110 140 L 225 140 Q 245 165 222 185 L 110 185 Z" fill="#D7C9AA" stroke="#9D8D6C" strokeWidth="1.5" />
              <path d="M 214 106 L 236 106 L 232 140 L 208 140 Z" fill="#FAF8F3" stroke="#1B3A8C" strokeWidth="2" />
              <text x="118" y="168" fill="#0B1F4D" fontSize="11" fontWeight="600">
                Mandibular Ridge
              </text>
            </g>

            {/* Vertical ridge alignment line */}
            <line x1="234" y1="22" x2="234" y2="195" stroke="#1B3A8C" strokeDasharray="4 4" strokeWidth="1.5" />
          </svg>
          <p className="mt-2 text-xs font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
            {relDetails[relation].title}
          </p>
          <p className="mt-0.5 text-xs text-[#4A5A78] dark:text-[#B8C5E0]">
            {relDetails[relation].summary}
          </p>
        </div>
      </div>

      {/* Diagnostic Self-Check */}
      <div className="lg:col-span-6 space-y-3">
        <div className="flex items-center justify-between">
          <div className="text-xs font-semibold text-[#1B3A8C] dark:text-[#E2BE68]">
            ACP Diagnostic Check · <span className="font-mono-num">{correctCount}/{QUESTIONS.length}</span> correct
            {answeredCount < QUESTIONS.length ? ` (${QUESTIONS.length - answeredCount} unanswered)` : ''}
          </div>
          <button
            type="button"
            onClick={() => setAnswers({})}
            className="min-h-[34px] px-2.5 py-1 text-xs font-semibold rounded-md border border-[#D8DCE6] dark:border-[#243E7D] inline-flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>

        {QUESTIONS.map((q, idx) => {
          const picked = answers[q.id];
          const isCorrect = picked === q.correctId;
          return (
            <div
              key={q.id}
              className="rounded-lg border border-[#E6E8EC] dark:border-[#1E356B] bg-[#FAF8F3]/70 dark:bg-[#081533]/70 p-3.5 space-y-2"
            >
              <p className="text-xs font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">
                {idx + 1}. {q.prompt}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {q.options.map((opt) => {
                  const chosen = picked === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: opt.id }))}
                      className={`min-h-[38px] text-left px-3 py-1.5 text-xs rounded-md border transition-colors cursor-pointer ${
                        chosen
                          ? opt.id === q.correctId
                            ? 'bg-emerald-700 text-white border-emerald-700'
                            : 'bg-rose-700 text-white border-rose-700'
                          : 'bg-white dark:bg-[#0B1F4D] border-[#D8DCE6] dark:border-[#243E7D]'
                      }`}
                    >
                      {opt.text}
                    </button>
                  );
                })}
              </div>
              {picked && (
                <div className="flex items-start gap-2 text-[11px] pt-1">
                  {isCorrect ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  )}
                  <span className="text-[#4A5A78] dark:text-[#B8C5E0]">
                    <strong>{isCorrect ? 'Correct:' : 'Review:'}</strong> {q.rationale}
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
