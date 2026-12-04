import React, { useState } from 'react';
import { CheckCircle2, XCircle, RotateCcw, BookOpen } from 'lucide-react';
import { QuizQuestion } from '../types/lecture';

interface QuizPanelProps {
  lectureNumber: number;
  questions: QuizQuestion[];
}

export const QuizPanel: React.FC<QuizPanelProps> = ({ lectureNumber, questions }) => {
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const answeredCount = Object.keys(selectedAnswers).length;
  const correctCount = questions.reduce(
    (acc, q) => (selectedAnswers[q.id] === q.correctOptionId ? acc + 1 : acc),
    0
  );
  const percentage = questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 0;

  const handleSelect = (questionId: string, optionId: string) => {
    if (submitted) return;
    setSelectedAnswers((prev) => ({ ...prev, [questionId]: optionId }));
  };

  const handleReset = () => {
    setSelectedAnswers({});
    setSubmitted(false);
  };

  return (
    <section
      aria-label={`Lecture ${lectureNumber} Knowledge Check`}
      className="rounded-xl border border-[#D4D8E2] dark:border-[#1E3368] bg-white dark:bg-[#0B1B42] p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E6E8EC] dark:border-[#1B3166]">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium text-[#1B3A8C] dark:text-[#DFB860]">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Lecture {lectureNumber} Knowledge Check</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular">
              {answeredCount}/{questions.length} answered
            </span>
          </div>
          <h3 className="font-display text-lg font-bold text-[#0B1F4D] dark:text-white mt-0.5">
            Applied Concept Assessment
          </h3>
        </div>

        <div className="flex items-center gap-3">
          {submitted && (
            <div className="text-sm font-semibold text-[#0B1F4D] dark:text-[#DFB860] font-mono-tabular">
              Score: {correctCount}/{questions.length} ({percentage}%)
            </div>
          )}
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-[#D4D8E2] dark:border-[#243E7E] text-[#0B1F4D] dark:text-[#E2E8F0] hover:bg-[#FAF8F3] dark:hover:bg-[#13295E] transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Quiz</span>
          </button>
        </div>
      </div>

      <div className="divide-y divide-[#E6E8EC] dark:divide-[#1B3166]">
        {questions.map((q, idx) => {
          const chosen = selectedAnswers[q.id];
          const isCorrect = chosen === q.correctOptionId;

          return (
            <div key={q.id} className="py-5 space-y-3">
              <p className="text-sm sm:text-base font-semibold text-[#0B1F4D] dark:text-white leading-snug">
                {idx + 1}. {q.prompt}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {q.options.map((opt) => {
                  const isSelected = chosen === opt.id;
                  const isAnswer = opt.id === q.correctOptionId;

                  let buttonStyle =
                    'border-[#D4D8E2] dark:border-[#243E7E] bg-[#FAF8F3] dark:bg-[#081536] text-[#0B1F4D] dark:text-[#E2E8F0] hover:border-[#1B3A8C] dark:hover:border-[#C9A24B]';
                  if (!submitted && isSelected) {
                    buttonStyle =
                      'border-[#1B3A8C] dark:border-[#C9A24B] bg-[#1B3A8C]/10 dark:bg-[#C9A24B]/15 text-[#0B1F4D] dark:text-white ring-1 ring-[#1B3A8C] dark:ring-[#C9A24B]';
                  } else if (submitted && isAnswer) {
                    buttonStyle =
                      'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-950 dark:text-emerald-200';
                  } else if (submitted && isSelected && !isAnswer) {
                    buttonStyle =
                      'border-rose-600 bg-rose-50 dark:bg-rose-950/50 text-rose-950 dark:text-rose-200';
                  }

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={submitted}
                      onClick={() => handleSelect(q.id, opt.id)}
                      className={`flex items-start gap-2.5 text-left px-3.5 py-2.5 rounded-lg border text-sm transition-colors cursor-pointer disabled:cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A24B] ${buttonStyle}`}
                    >
                      <span className="font-mono-tabular font-bold text-xs mt-0.5 shrink-0">
                        {opt.label}.
                      </span>
                      <span className="flex-1">{opt.text}</span>
                      {submitted && isAnswer && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                      )}
                      {submitted && isSelected && !isAnswer && (
                        <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                      )}
                    </button>
                  );
                })}
              </div>

              {submitted && (
                <div
                  className={`rounded-lg border px-3.5 py-2.5 text-xs sm:text-sm ${
                    isCorrect
                      ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-950 dark:text-emerald-100'
                      : 'border-amber-300 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30 text-amber-950 dark:text-amber-100'
                  }`}
                >
                  <div className="font-semibold mb-1">
                    {isCorrect
                      ? 'Correct — Rationale:'
                      : chosen
                        ? 'Incorrect — Rationale:'
                        : 'Unanswered — Rationale:'}
                  </div>
                  <p className="leading-relaxed">{q.explanation}</p>
                  <p className="mt-1 text-[11px] opacity-80">Source reference: {q.sourceNote}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="pt-4 border-t border-[#E6E8EC] dark:border-[#1B3166] flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-[#475569] dark:text-[#94A3B8]">
          Educational self-assessment only; scores do not establish clinical competence.
        </p>
        {!submitted && (
          <button
            type="button"
            onClick={() => setSubmitted(true)}
            className="px-4 py-2 text-sm font-semibold rounded-lg bg-[#1B3A8C] text-white hover:bg-[#152E72] dark:bg-[#C9A24B] dark:text-[#061029] dark:hover:bg-[#DFB860] transition-colors cursor-pointer whitespace-nowrap"
          >
            Check Answers ({answeredCount}/{questions.length})
          </button>
        )}
      </div>
    </section>
  );
};
