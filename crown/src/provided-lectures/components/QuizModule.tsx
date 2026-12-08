import React, { useState } from 'react';
import { CheckCircle2, XCircle, RotateCcw } from 'lucide-react';
import type { QuizQuestion } from '../types/lecture';

interface QuizModuleProps {
  lectureLabel: string;
  questions: QuizQuestion[];
}

export const QuizModule: React.FC<QuizModuleProps> = ({
  lectureLabel,
  questions,
}) => {
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const answeredCount = Object.keys(selectedAnswers).length;
  const correctCount = questions.reduce((acc, q) => {
    return acc + (selectedAnswers[q.id] === q.correctOptionId ? 1 : 0);
  }, 0);
  const percentage =
    questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 0;

  const handleSelect = (questionId: string, optionId: string) => {
    if (submitted) return;
    setSelectedAnswers((prev) => ({
      ...prev,
      [questionId]: optionId,
    }));
  };

  const handleReset = () => {
    setSelectedAnswers({});
    setSubmitted(false);
  };

  return (
    <section
      aria-label={`${lectureLabel} Knowledge Check`}
      className="rounded-xl border border-[#D9DDE4] dark:border-[#1D315C] bg-white dark:bg-[#0D1A38] p-5 sm:p-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-[#E6E8EC] dark:border-[#1B2E56]">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium text-[#5A6782] dark:text-[#9CB0D9]">
            <span className="font-mono-tabular text-[#1B3A8C] dark:text-[#D6B25E]">
              Self-Assessment
            </span>
            <span aria-hidden="true">·</span>
            <span>{lectureLabel}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular">
              {answeredCount}/{questions.length} answered
            </span>
          </div>
          <h3 className="mt-1 text-lg sm:text-xl font-bold text-[#0B1F4D] dark:text-[#F5F3EE]">
            Clinical Concept Check
          </h3>
        </div>

        <div className="flex items-center gap-3">
          {submitted && (
            <div
              role="status"
              aria-live="polite"
              className="text-sm font-semibold font-mono-tabular text-[#1B3A8C] dark:text-[#E6C675]"
            >
              Score: {correctCount}/{questions.length} ({percentage}%)
            </div>
          )}
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 text-xs font-semibold rounded-lg border border-[#D0D6E0] dark:border-[#274073] text-[#0B1F4D] dark:text-[#E9EDF5] hover:bg-[#F1F3F7] dark:hover:bg-[#14264F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Reset Quiz
          </button>
        </div>
      </div>

      <div className="mt-5 space-y-6">
        {questions.map((q, idx) => {
          const chosenId = selectedAnswers[q.id];
          const isCorrect = chosenId === q.correctOptionId;
          const isUnanswered = !chosenId;

          return (
            <fieldset
              key={q.id}
              className="pb-5 border-b border-[#EEF0F4] dark:border-[#182A52] last:border-b-0 last:pb-0"
            >
              <legend className="text-sm sm:text-base font-semibold text-[#0B1F4D] dark:text-[#F5F3EE] leading-snug">
                <span className="font-mono-tabular text-[#C9A24B] mr-2">
                  Q{idx + 1}.
                </span>
                {q.prompt}
              </legend>

              <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {q.options.map((opt) => {
                  const isSelected = chosenId === opt.id;
                  const isRightAnswer = opt.id === q.correctOptionId;

                  let buttonClasses =
                    'border-[#D5DAE3] dark:border-[#223868] bg-[#FAF8F3] dark:bg-[#091530] text-[#0B1F4D] dark:text-[#E5EAF5] hover:border-[#1B3A8C] dark:hover:border-[#C9A24B]';

                  if (!submitted && isSelected) {
                    buttonClasses =
                      'border-[#1B3A8C] dark:border-[#C9A24B] bg-[#1B3A8C]/8 dark:bg-[#C9A24B]/15 text-[#0B1F4D] dark:text-[#FAF8F3] ring-1 ring-[#1B3A8C] dark:ring-[#C9A24B]';
                  } else if (submitted && isRightAnswer) {
                    buttonClasses =
                      'border-emerald-600 dark:border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-950 dark:text-emerald-100';
                  } else if (submitted && isSelected && !isRightAnswer) {
                    buttonClasses =
                      'border-rose-600 dark:border-rose-500 bg-rose-50 dark:bg-rose-950/50 text-rose-950 dark:text-rose-100';
                  }

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={submitted}
                      aria-pressed={isSelected}
                      onClick={() => handleSelect(q.id, opt.id)}
                      className={`text-left min-h-[44px] px-3.5 py-2.5 rounded-lg border text-xs sm:text-sm font-medium transition-colors flex items-center justify-between gap-2 cursor-pointer disabled:cursor-default ${buttonClasses}`}
                    >
                      <span>{opt.label}</span>
                      {submitted && isRightAnswer && (
                        <CheckCircle2
                          className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0"
                          aria-label="Correct option"
                        />
                      )}
                      {submitted && isSelected && !isRightAnswer && (
                        <XCircle
                          className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0"
                          aria-label="Incorrect selection"
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              {submitted && (
                <div
                  className={`mt-3 px-3.5 py-2.5 rounded-lg text-xs sm:text-sm leading-relaxed border ${
                    isUnanswered
                      ? 'border-amber-300 dark:border-amber-700 bg-amber-50/70 dark:bg-amber-950/30 text-amber-950 dark:text-amber-100'
                      : isCorrect
                      ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-50/60 dark:bg-emerald-950/30 text-emerald-950 dark:text-emerald-100'
                      : 'border-rose-300 dark:border-rose-700 bg-rose-50/60 dark:bg-rose-950/30 text-rose-950 dark:text-rose-100'
                  }`}
                >
                  <span className="font-semibold">
                    {isUnanswered
                      ? 'Unanswered — '
                      : isCorrect
                      ? 'Correct — '
                      : 'Review — '}
                  </span>
                  {q.explanation}{' '}
                  <span className="font-mono-tabular opacity-80">
                    ({q.sourcePage})
                  </span>
                </div>
              )}
            </fieldset>
          );
        })}
      </div>

      <div className="mt-5 pt-4 border-t border-[#E6E8EC] dark:border-[#1B2E56] flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-[#5A6782] dark:text-[#9CB0D9]">
          Quiz results support self-study review and do not establish clinical competence.
        </p>
        <button
          type="button"
          onClick={() => setSubmitted(true)}
          disabled={submitted}
          className="min-h-[44px] px-5 py-2.5 rounded-lg text-xs sm:text-sm font-semibold bg-[#1B3A8C] text-white hover:bg-[#142D70] disabled:opacity-50 dark:bg-[#C9A24B] dark:text-[#0B1F4D] dark:hover:bg-[#D9B664] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
        >
          {submitted ? 'Answers Checked' : 'Check Answers'}
        </button>
      </div>
    </section>
  );
};
