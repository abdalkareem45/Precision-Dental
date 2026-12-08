import React, { useState } from 'react';
import { CheckCircle2, RotateCcw, XCircle } from 'lucide-react';

interface QItem {
  id: string;
  prompt: string;
  options: { id: string; text: string }[];
  correctId: string;
  rationale: string;
}

const QUIZ: QItem[] = [
  {
    id: 'l2q1',
    prompt:
      'In a normal posterior ridge relationship, what angle does the interalveolar crest line form with the horizontal plane?',
    options: [
      { id: 'a', text: '45 degrees' },
      { id: 'b', text: '80 degrees' },
      { id: 'c', text: '110 degrees' },
    ],
    correctId: 'b',
    rationale:
      'Posteriorly, the interalveolar crest line between the two ridges forms an 80-degree angle to the horizontal plane.',
  },
  {
    id: 'l2q2',
    prompt:
      'During cross-arch posterior tooth interchange in a severe Class III wider lower arch, which tooth must be eliminated from the smaller upper arch?',
    options: [
      { id: 'a', text: 'Upper canine' },
      { id: 'b', text: 'First premolar' },
      { id: 'c', text: 'Second molar' },
    ],
    correctId: 'b',
    rationale:
      'Because the upper arch is smaller, the first premolar is eliminated so the second premolar, first molar, and second molar (lower teeth) develop correct intercuspal relations on the upper ridge.',
  },
  {
    id: 'l2q3',
    prompt:
      'Why should Class II anterior overjet NOT be corrected by moving upper anterior teeth palatally or lower anterior teeth labially?',
    options: [
      { id: 'a', text: 'It places teeth off their supporting ridge/neutral zone, compromising stability, lip support, and esthetics.' },
      { id: 'b', text: 'It increases interarch space excessively.' },
      { id: 'c', text: 'It causes maxillary tuberosity downgrowth.' },
    ],
    correctId: 'a',
    rationale:
      'Lecture 2 states no attempt should be made to reduce Class II horizontal overlap by moving upper anteriors palatally or lower anteriors labially.',
  },
  {
    id: 'l2q4',
    prompt:
      'Which posterior tooth form provides the greatest buccolingual placement freedom in both Class II and Class III abnormal jaw relations?',
    options: [
      { id: 'a', text: '33-degree anatomical porcelain teeth' },
      { id: 'b', text: 'Nonanatomical (cuspless) posterior teeth' },
      { id: 'c', text: 'Extra lower incisors' },
    ],
    correctId: 'b',
    rationale:
      'Nonanatomical posterior teeth allow greater freedom in buccolingual placement while still maintaining effective occlusal contact on ridge crests.',
  },
];

export const JawRelationsQuiz2D: React.FC = () => {
  const [picked, setPicked] = useState<Record<string, string>>({});
  const correctCount = QUIZ.filter((q) => picked[q.id] === q.correctId).length;

  return (
    <div className="p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs font-semibold text-[#1B3A8C] dark:text-[#E2BE68]">
          Clinical Arrangement Mastery Check · <span className="font-mono-num">{correctCount}/{QUIZ.length}</span>
        </div>
        <button
          type="button"
          onClick={() => setPicked({})}
          className="min-h-[34px] px-3 py-1.5 text-xs font-semibold rounded-md border border-[#D8DCE6] dark:border-[#243E7D] inline-flex items-center gap-1 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Quiz</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {QUIZ.map((q, idx) => {
          const ans = picked[q.id];
          const isRight = ans === q.correctId;
          return (
            <div
              key={q.id}
              className="rounded-xl border border-[#E6E8EC] dark:border-[#1E356B] bg-[#FAF8F3]/70 dark:bg-[#081533]/70 p-4 space-y-2.5"
            >
              <p className="text-xs font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
                {idx + 1}. {q.prompt}
              </p>
              <div className="space-y-1.5">
                {q.options.map((opt) => {
                  const chosen = ans === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setPicked((prev) => ({ ...prev, [q.id]: opt.id }))}
                      className={`w-full min-h-[38px] text-left px-3 py-2 text-xs rounded-md border transition-colors cursor-pointer ${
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
              {ans && (
                <div className="flex items-start gap-2 text-[11px] pt-1">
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
