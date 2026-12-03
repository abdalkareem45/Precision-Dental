import React, { useEffect, useState } from 'react';
import { CheckCircle2, XCircle, RotateCcw, Award } from 'lucide-react';
import type { Sandbox2DCaseQuiz } from '../../types/lecture';

interface CaseQuiz2DProps {
  config: Sandbox2DCaseQuiz;
  onScoreChange?: (correct: number, total: number) => void;
}

export const CaseQuiz2D: React.FC<CaseQuiz2DProps> = ({ config, onScoreChange }) => {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [activeIndex, setActiveIndex] = useState<number>(0);

  useEffect(() => {
    setAnswers({});
    setActiveIndex(0);
  }, [config]);

  const total = config.questions.length;
  const answeredCount = Object.keys(answers).length;
  const correctCount = config.questions.reduce(
    (sum, q) => (answers[q.id] === q.correctOptionId ? sum + 1 : sum),
    0,
  );
  const pct = total > 0 ? Math.round((correctCount / total) * 100) : 0;

  useEffect(() => {
    if (answeredCount > 0) {
      onScoreChange?.(correctCount, total);
    }
  }, [answeredCount, correctCount, total, onScoreChange]);

  const currentQ = config.questions[activeIndex] ?? config.questions[0];
  const chosenOptionId = currentQ ? answers[currentQ.id] : undefined;
  const chosenOption = currentQ?.options.find((o) => o.id === chosenOptionId);

  const handleSelectOption = (questionId: string, optionId: string) => {
    setAnswers((prev) => {
      // Prevent unintended repeated scoring overwrite if already answered
      if (prev[questionId]) return prev;
      return { ...prev, [questionId]: optionId };
    });
  };

  const handleReset = () => {
    setAnswers({});
    setActiveIndex(0);
  };

  return (
    <div className="rounded-xl border border-[#1B3A8C]/15 bg-white shadow-sm dark:border-[#C9A24B]/25 dark:bg-[#0B1F4D]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6E8EC] px-4 py-3 dark:border-[#1B3A8C]/40">
        <div>
          <span className="text-[11px] font-bold tracking-widest text-[#1B3A8C] uppercase dark:text-[#D8B45A]">
            2D Applied Clinical Case & Knowledge Check
          </span>
          <h4 className="text-sm font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
            {config.title}
          </h4>
          <p className="text-xs text-[#0B1F4D]/70 dark:text-[#E6E8EC]/70">
            {config.subtitle}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="font-mono-num flex items-center gap-1.5 rounded-lg bg-[#FAF8F3] px-2.5 py-1 text-xs font-bold text-[#1B3A8C] dark:bg-[#07122B] dark:text-[#D8B45A]">
            <Award className="h-3.5 w-3.5 text-[#C9A24B]" />
            <span>
              {correctCount}/{total} ({pct}%)
            </span>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 rounded-lg border border-[#1B3A8C]/20 px-2.5 py-1 text-xs font-semibold text-[#1B3A8C] hover:border-[#C9A24B] dark:border-[#C9A24B]/30 dark:text-[#FAF8F3]"
          >
            <RotateCcw className="h-3 w-3" />
            Reset Quiz
          </button>
        </div>
      </div>

      <div className="p-4">
        {/* Question Navigation Dots */}
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {config.questions.map((q, idx) => {
              const ans = answers[q.id];
              const isCurrent = idx === activeIndex;
              let btnStyle =
                'border-[#E6E8EC] bg-[#FAF8F3] text-[#0B1F4D] dark:border-[#1B3A8C]/40 dark:bg-[#07122B] dark:text-[#E6E8EC]';
              if (ans) {
                btnStyle =
                  ans === q.correctOptionId
                    ? 'border-emerald-600 bg-emerald-600 text-white'
                    : 'border-rose-600 bg-rose-600 text-white';
              } else if (isCurrent) {
                btnStyle = 'border-[#C9A24B] bg-[#1B3A8C] text-white';
              }
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-bold transition ${btnStyle} ${
                    isCurrent ? 'ring-2 ring-[#C9A24B]/60' : ''
                  }`}
                >
                  Case {idx + 1}
                </button>
              );
            })}
          </div>
          <span className="text-[11px] font-medium text-[#0B1F4D]/65 dark:text-[#E6E8EC]/65">
            Answered: {answeredCount} of {total}
          </span>
        </div>

        {currentQ && (
          <div className="space-y-3">
            <div className="rounded-lg bg-[#FAF8F3] p-3 text-xs leading-relaxed dark:bg-[#07122B]">
              <p className="font-semibold text-[#1B3A8C] dark:text-[#D8B45A]">
                Clinical Vignette:
              </p>
              <p className="mt-1 text-[#0B1F4D]/90 dark:text-[#E6E8EC]/90">
                {currentQ.vignette}
              </p>
              <p className="mt-2 font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
                {currentQ.question}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {currentQ.options.map((opt) => {
                const isPicked = chosenOptionId === opt.id;
                const isCorrect = opt.id === currentQ.correctOptionId;
                let cls =
                  'border-[#E6E8EC] bg-white text-[#0B1F4D] hover:border-[#1B3A8C]/50 dark:border-[#1B3A8C]/40 dark:bg-[#07122B] dark:text-[#E6E8EC]';
                if (chosenOptionId) {
                  if (isCorrect) {
                    cls =
                      'border-emerald-600 bg-emerald-50 text-emerald-950 dark:bg-emerald-950/60 dark:text-emerald-200';
                  } else if (isPicked) {
                    cls =
                      'border-rose-600 bg-rose-50 text-rose-950 dark:bg-rose-950/60 dark:text-rose-200';
                  }
                }
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={Boolean(chosenOptionId)}
                    onClick={() => handleSelectOption(currentQ.id, opt.id)}
                    className={`flex items-start gap-2 rounded-lg border p-2.5 text-left text-xs font-medium transition ${cls}`}
                  >
                    {chosenOptionId && isCorrect && (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    )}
                    {chosenOptionId && isPicked && !isCorrect && (
                      <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
                    )}
                    <span>{opt.text}</span>
                  </button>
                );
              })}
            </div>

            {chosenOption && (
              <div
                role="status"
                className={`rounded-lg border p-3 text-xs ${
                  chosenOption.id === currentQ.correctOptionId
                    ? 'border-emerald-600/30 bg-emerald-50/90 text-emerald-950 dark:bg-emerald-950/50 dark:text-emerald-200'
                    : 'border-rose-600/30 bg-rose-50/90 text-rose-950 dark:bg-rose-950/50 dark:text-rose-200'
                }`}
              >
                <p className="font-bold">
                  {chosenOption.id === currentQ.correctOptionId ? 'Correct' : 'Incorrect'} ·{' '}
                  {chosenOption.feedback}
                </p>
                <p className="mt-1 text-[11px] opacity-90">
                  Takeaway: {currentQ.takeaway}
                </p>
              </div>
            )}

            {answeredCount === total && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#C9A24B]/50 bg-[#C9A24B]/10 px-3 py-2 text-xs">
                <span className="font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
                  Review Complete: {correctCount} of {total} items answered accurately ({pct}%). Self-check score is for study reinforcement only.
                </span>
                {activeIndex < total - 1 ? null : (
                  <button
                    type="button"
                    onClick={handleReset}
                    className="rounded bg-[#1B3A8C] px-2.5 py-1 text-[11px] font-bold text-white"
                  >
                    Retry All
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
