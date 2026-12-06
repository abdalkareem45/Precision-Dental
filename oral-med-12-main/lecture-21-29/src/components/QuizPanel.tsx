import React, { useEffect, useState } from 'react';
import { CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import type { QuizQuestion } from '../types/lecture';

interface QuizPanelProps {
  lectureId: string;
  questions: QuizQuestion[];
}

export const QuizPanel: React.FC<QuizPanelProps> = ({ lectureId, questions }) => {
  const [answers, setAnswers] = useState<Record<string, string>>({});

  // Reset local answers state cleanly when switching lecture tabs
  useEffect(() => {
    setAnswers({});
  }, [lectureId]);

  const answeredCount = questions.filter((q) => Boolean(answers[q.id])).length;
  const correctCount = questions.filter(
    (q) => answers[q.id] === q.correctOptionId
  ).length;
  const percentage =
    questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 0;

  const handleSelect = (qId: string, optId: string) => {
    setAnswers((prev) => {
      if (prev[qId]) return prev; // Prevent unintended repeated scoring once answered
      return { ...prev, [qId]: optId };
    });
  };

  const handleReset = () => {
    setAnswers({});
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-[#FAF8F3] dark:bg-[#07122C] border border-[#E6E8EC] dark:border-[#1E3A8A]/70">
        <div>
          <h3 className="text-base font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
            Interactive Self-Check Assessment
          </h3>
          <p className="text-xs text-[#0B1F4D]/75 dark:text-[#E6E8EC]/75 mt-0.5">
            Select an option to reveal clinical rationale. Score reflects practice only and does not establish clinical competence.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right font-mono-tabular">
            <div className="text-xs text-[#0B1F4D]/70 dark:text-[#E6E8EC]/70">
              Answered {answeredCount}/{questions.length}
            </div>
            <div className="text-sm font-bold text-[#1B3A8C] dark:text-[#C9A24B]">
              Score: {correctCount}/{questions.length} ({percentage}%)
            </div>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold border border-[#E6E8EC] dark:border-[#284594] bg-white dark:bg-[#0B1F4D] text-[#0B1F4D] dark:text-[#FAF8F3] hover:border-[#C9A24B] transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#C9A24B]" aria-hidden="true" />
            Reset Quiz
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {questions.map((q, qIdx) => {
          const chosen = answers[q.id];
          const isAnswered = Boolean(chosen);
          const isCorrect = chosen === q.correctOptionId;

          return (
            <div
              key={q.id}
              className="p-4 sm:p-5 rounded-xl bg-white dark:bg-[#0B1F4D] border border-[#E6E8EC] dark:border-[#1E3A8A]/70 space-y-3"
            >
              <div className="flex items-start gap-2.5">
                <span className="font-mono-tabular text-xs font-bold text-[#1B3A8C] dark:text-[#C9A24B] mt-0.5 shrink-0">
                  Q{qIdx + 1}.
                </span>
                <p className="text-sm font-semibold text-[#0B1F4D] dark:text-[#FAF8F3] leading-snug">
                  {q.prompt}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {q.options.map((opt) => {
                  const isThisSelected = chosen === opt.id;
                  const isThisCorrect = opt.id === q.correctOptionId;

                  let btnClass =
                    'bg-[#FAF8F3] dark:bg-[#07122C] text-[#0B1F4D] dark:text-[#E6E8EC] border-[#E6E8EC] dark:border-[#1E3A8A] hover:border-[#1B3A8C] dark:hover:border-[#C9A24B]';
                  if (isAnswered) {
                    if (isThisCorrect) {
                      btnClass =
                        'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 border-emerald-500';
                    } else if (isThisSelected) {
                      btnClass =
                        'bg-red-50 dark:bg-red-950/40 text-red-900 dark:text-red-200 border-red-500';
                    } else {
                      btnClass =
                        'bg-[#FAF8F3]/60 dark:bg-[#07122C]/60 text-[#0B1F4D]/60 dark:text-[#E6E8EC]/60 border-[#E6E8EC] dark:border-[#1E3A8A]/50';
                    }
                  }

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={isAnswered}
                      onClick={() => handleSelect(q.id, opt.id)}
                      className={`min-h-[44px] text-left px-3.5 py-2.5 rounded-lg text-xs font-medium border transition-colors flex items-center justify-between gap-2 ${btnClass}`}
                    >
                      <span>{opt.text}</span>
                      {isAnswered && isThisCorrect && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" aria-label="Correct option" />
                      )}
                      {isAnswered && isThisSelected && !isThisCorrect && (
                        <XCircle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" aria-label="Incorrect option" />
                      )}
                    </button>
                  );
                })}
              </div>

              {isAnswered && (
                <div
                  role="status"
                  className={`p-3 rounded-lg text-xs leading-relaxed border ${
                    isCorrect
                      ? 'bg-emerald-50/70 dark:bg-emerald-950/25 border-emerald-300 dark:border-emerald-700/60 text-[#0B1F4D] dark:text-[#FAF8F3]'
                      : 'bg-amber-50/80 dark:bg-amber-950/25 border-amber-300 dark:border-amber-700/60 text-[#0B1F4D] dark:text-[#FAF8F3]'
                  }`}
                >
                  <strong className="mr-1">
                    {isCorrect ? 'Correct:' : 'Review Rationale:'}
                  </strong>
                  {q.explanation}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
