import React, { useState } from 'react';
import { CheckCircle2, XCircle, RotateCcw, HelpCircle } from 'lucide-react';
import { QuizQuestion } from '../types/lecture';

interface QuizPanelProps {
  lectureTitle: string;
  curriculumNumber: number;
  questions: QuizQuestion[];
}

export const QuizPanel: React.FC<QuizPanelProps> = ({ lectureTitle, curriculumNumber, questions }) => {
  const [selectedByQ, setSelectedByQ] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const answeredCount = questions.filter((q) => Boolean(selectedByQ[q.id])).length;
  const correctCount = questions.filter(
    (q) => selectedByQ[q.id] === q.correctOptionId
  ).length;
  const scorePct =
    questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 0;

  const handleSelect = (qId: string, optionId: string) => {
    if (submitted) return;
    setSelectedByQ((prev) => ({ ...prev, [qId]: optionId }));
  };

  const handleReset = () => {
    setSelectedByQ({});
    setSubmitted(false);
  };

  return (
    <section
      aria-label={`Clinical Concept Check for Lecture ${String(curriculumNumber).padStart(2, '0')}: ${lectureTitle}`}
      className="rounded-2xl border border-[#E6E8EC] dark:border-[#1E3A7A] bg-white/95 dark:bg-[#0B1F4D]/85 p-5 shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E6E8EC] dark:border-[#1E3A7A]">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#C9A24B]">
            SELF-ASSESSMENT • LECTURE {String(curriculumNumber).padStart(2, '0')} • {answeredCount}/{questions.length} ANSWERED
          </div>
          <h3 className="text-base sm:text-lg font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
            Clinical Concept Check
          </h3>
        </div>
        <div className="flex items-center gap-2">
          {submitted && (
            <span className="font-mono-num text-sm font-bold text-[#1B3A8C] dark:text-[#C9A24B] px-3 py-1.5 rounded-xl bg-[#FAF8F3] dark:bg-[#09183D] border border-[#C9A24B]/50">
              {correctCount}/{questions.length} ({scorePct}%)
            </span>
          )}
          <button
            type="button"
            onClick={handleReset}
            className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border border-[#E6E8EC] dark:border-[#24438F] text-[#0B1F4D] dark:text-[#FAF8F3] hover:border-[#C9A24B] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C9A24B]"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#C9A24B]" />
            Reset Quiz
          </button>
        </div>
      </div>

      <div className="divide-y divide-[#E6E8EC] dark:divide-[#1E3A7A]">
        {questions.map((q, idx) => {
          const chosen = selectedByQ[q.id];
          return (
            <div key={q.id} className="py-4">
              <p className="text-sm font-semibold text-[#0B1F4D] dark:text-[#FAF8F3] mb-3">
                <span className="font-mono-num text-[#C9A24B] mr-1.5">Q{idx + 1}.</span>
                {q.prompt}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {q.options.map((opt) => {
                  const isChosen = chosen === opt.id;
                  const isCorrect = opt.id === q.correctOptionId;

                  let cls =
                    'min-h-[44px] w-full text-left px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium border transition-colors flex items-center justify-between gap-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C9A24B] ';

                  if (!submitted) {
                    cls += isChosen
                      ? 'bg-[#1B3A8C] text-[#FAF8F3] border-[#C9A24B]'
                      : 'bg-[#FAF8F3] dark:bg-[#09183D] text-[#0B1F4D] dark:text-[#E6E8EC] border-[#E6E8EC] dark:border-[#24438F] hover:border-[#C9A24B]';
                  } else if (isCorrect) {
                    cls +=
                      'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-200 border-emerald-500';
                  } else if (isChosen && !isCorrect) {
                    cls +=
                      'bg-rose-50 dark:bg-rose-950/60 text-rose-900 dark:text-rose-200 border-rose-500';
                  } else {
                    cls +=
                      'bg-[#FAF8F3]/60 dark:bg-[#09183D]/50 text-[#0B1F4D]/60 dark:text-[#E6E8EC]/60 border-[#E6E8EC] dark:border-[#1E3A7A]';
                  }

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={submitted}
                      onClick={() => handleSelect(q.id, opt.id)}
                      aria-pressed={isChosen}
                      className={cls}
                    >
                      <span>{opt.label}</span>
                      {submitted && isCorrect && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      )}
                      {submitted && isChosen && !isCorrect && (
                        <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {submitted && (
                <div
                  role="status"
                  className="mt-3 px-3.5 py-2.5 rounded-xl bg-[#FAF8F3] dark:bg-[#09183D] border border-[#C9A24B]/40 text-xs text-[#0B1F4D]/85 dark:text-[#E6E8EC]/90"
                >
                  <strong className="text-[#1B3A8C] dark:text-[#C9A24B]">
                    {chosen === q.correctOptionId
                      ? 'Correct: '
                      : chosen
                        ? 'Review: '
                        : 'Unanswered — Key Concept: '}
                  </strong>
                  {q.explanation}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {!submitted && (
        <div className="pt-3 flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-[#0B1F4D]/70 dark:text-[#E6E8EC]/75 inline-flex items-center gap-1.5">
            <HelpCircle className="w-4 h-4 text-[#C9A24B]" />
            Answered {answeredCount} of {questions.length} questions
          </span>
          <button
            type="button"
            onClick={() => setSubmitted(true)}
            data-pd-primary-action
            className="min-h-[44px] px-5 py-2 rounded-xl text-xs sm:text-sm font-bold bg-[#1B3A8C] text-[#FAF8F3] border border-[#C9A24B] hover:bg-[#142D70] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C9A24B]"
          >
            Check Answers
          </button>
        </div>
      )}
      <p className="pt-3 text-xs leading-relaxed text-[#E6E8EC]">
        Quiz results support self-study review and do not establish clinical competence.
      </p>
    </section>
  );
};
