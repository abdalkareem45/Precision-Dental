import React, { useEffect, useState } from 'react';
import { CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { LectureId, QuizQuestion } from '../types/lecture';

interface QuizPanelProps {
  lectureId: LectureId;
  questions: QuizQuestion[];
  onComplete?: (lectureId: LectureId, scorePct: number) => void;
}

export const QuizPanel: React.FC<QuizPanelProps> = ({
  lectureId,
  questions,
  onComplete,
}) => {
  const [answers, setAnswers] = useState<Record<string, string>>({});

  useEffect(() => {
    setAnswers({});
  }, [lectureId]);

  const answeredCount = questions.filter((q) => Boolean(answers[q.id])).length;
  const correctCount = questions.filter(
    (q) => answers[q.id] === q.correctOptionId,
  ).length;
  const scorePct =
    questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 0;

  const handleSelect = (questionId: string, optionId: string) => {
    if (answers[questionId]) return; // Prevent unintended repeated scoring after reveal
    const next = { ...answers, [questionId]: optionId };
    setAnswers(next);
    const nextAnswered = questions.filter((q) => Boolean(next[q.id])).length;
    if (nextAnswered === questions.length && onComplete) {
      const nextCorrect = questions.filter(
        (q) => next[q.id] === q.correctOptionId,
      ).length;
      onComplete(lectureId, Math.round((nextCorrect / questions.length) * 100));
    }
  };

  return (
    <section
      aria-label="Knowledge Check"
      className="rounded-2xl border border-[#0B1F4D]/12 dark:border-white/12 bg-white dark:bg-[#0D1E47] p-4 sm:p-6 shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#0B1F4D]/10 dark:border-white/10 pb-4">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#1B3A8C] dark:text-[#DDB75C]">
            Formative Knowledge Check
          </div>
          <h3 className="mt-0.5 text-lg font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
            Concept Verification ({answeredCount}/{questions.length} Answered)
          </h3>
        </div>
        <div className="flex items-center gap-3">
          <div
            aria-live="polite"
            className="font-mono-tabular text-sm font-bold text-[#1B3A8C] dark:text-[#DDB75C]"
          >
            Score: {correctCount}/{questions.length} ({scorePct}%)
          </div>
          <button
            type="button"
            onClick={() => setAnswers({})}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#0B1F4D]/15 dark:border-white/15 bg-[#FAF8F3] dark:bg-[#07132E] px-3 text-xs font-semibold text-[#0B1F4D] dark:text-[#FAF8F3] hover:border-[#1B3A8C] dark:hover:border-[#DDB75C]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Quiz
          </button>
        </div>
      </div>

      <div className="mt-4 space-y-5">
        {questions.map((q, qIdx) => {
          const picked = answers[q.id];
          const isAnswered = Boolean(picked);
          const isCorrect = picked === q.correctOptionId;

          return (
            <fieldset
              key={q.id}
              className="rounded-xl border border-[#0B1F4D]/10 dark:border-white/10 bg-[#FAF8F3]/80 dark:bg-[#07132E]/70 p-4"
            >
              <legend className="px-1 text-sm font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
                <span className="font-mono-tabular text-[#1B3A8C] dark:text-[#DDB75C] mr-1.5">
                  Q{qIdx + 1}.
                </span>
                {q.question}
              </legend>

              <div className="mt-3 grid grid-cols-1 gap-2">
                {q.options.map((opt) => {
                  const chosen = picked === opt.id;
                  const right = opt.id === q.correctOptionId;

                  let style =
                    'border-[#0B1F4D]/15 dark:border-white/15 bg-white dark:bg-[#0D1E47] text-[#0B1F4D] dark:text-[#FAF8F3] hover:border-[#1B3A8C] dark:hover:border-[#DDB75C]';
                  if (isAnswered) {
                    if (right) {
                      style =
                        'border-emerald-500 bg-emerald-50 text-emerald-950 dark:bg-emerald-950/50 dark:text-emerald-100';
                    } else if (chosen && !right) {
                      style =
                        'border-rose-500 bg-rose-50 text-rose-950 dark:bg-rose-950/50 dark:text-rose-100';
                    } else {
                      style =
                        'border-[#0B1F4D]/10 dark:border-white/10 bg-white/50 dark:bg-[#0D1E47]/50 text-[#0B1F4D]/60 dark:text-[#FAF8F3]/60';
                    }
                  }

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={isAnswered}
                      onClick={() => handleSelect(q.id, opt.id)}
                      className={`flex min-h-[44px] w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left text-xs sm:text-sm font-medium transition-colors ${style}`}
                    >
                      <span>{opt.text}</span>
                      {isAnswered && right && (
                        <span className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                          <CheckCircle2 className="h-4 w-4" />
                          Correct
                        </span>
                      )}
                      {isAnswered && chosen && !right && (
                        <span className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-rose-700 dark:text-rose-300">
                          <XCircle className="h-4 w-4" />
                          Incorrect
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {isAnswered && (
                <div
                  className={`mt-3 rounded-lg px-3 py-2 text-xs leading-relaxed ${
                    isCorrect
                      ? 'bg-emerald-100/70 text-emerald-950 dark:bg-emerald-950/60 dark:text-emerald-100'
                      : 'bg-amber-100/80 text-amber-950 dark:bg-amber-950/50 dark:text-amber-100'
                  }`}
                >
                  <span className="font-bold">
                    {isCorrect ? 'Verified: ' : 'Clinical Explanation: '}
                  </span>
                  {q.explanation}
                </div>
              )}
            </fieldset>
          );
        })}
      </div>

      <p className="mt-4 text-[11px] text-[#0B1F4D]/65 dark:text-[#FAF8F3]/65">
        Educational self-check only; quiz scores support lecture revision and do not establish clinical competence.
      </p>
    </section>
  );
};
