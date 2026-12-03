import React, { useMemo, useState } from 'react';
import { CheckCircle2, XCircle, RotateCcw } from 'lucide-react';
import { Quiz2DConfig } from '../../types/lecture';

interface QuizSandbox2DProps {
  config: Quiz2DConfig;
  indexLabel: string;
}

export const QuizSandbox2D: React.FC<QuizSandbox2DProps> = ({
  config,
  indexLabel,
}) => {
  const [answers, setAnswers] = useState<Record<string, string>>({});

  const stats = useMemo(() => {
    const total = config.questions.length;
    let answered = 0;
    let correct = 0;
    for (const q of config.questions) {
      const selId = answers[q.id];
      if (selId) {
        answered++;
        const opt = q.options.find((o) => o.id === selId);
        if (opt?.isCorrect) correct++;
      }
    }
    const pct = total > 0 ? Math.round((correct / total) * 100) : 0;
    return { total, answered, unanswered: total - answered, correct, pct };
  }, [answers, config.questions]);

  const handleSelect = (questionId: string, optionId: string) => {
    // Prevent re-scoring / altering already locked question unless reset
    setAnswers((prev) => {
      if (prev[questionId]) return prev;
      return { ...prev, [questionId]: optionId };
    });
  };

  const handleReset = () => setAnswers({});

  return (
    <article className="rounded-xl border border-[#1B3A8C]/15 dark:border-[#C9A24B]/25 bg-white dark:bg-[#0B1F4D] shadow-sm overflow-hidden flex flex-col">
      <div className="px-4 py-3 border-b border-[#E6E8EC] dark:border-[#1B3A8C]/45 bg-[#FAF8F3] dark:bg-[#09193D] flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#C9A24B]">
            2D CASE & KNOWLEDGE CHECK {indexLabel}
          </div>
          <h4 className="text-sm sm:text-base font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
            {config.title}
          </h4>
          <p className="text-xs text-[#0B1F4D]/70 dark:text-[#E6E8EC]/75">
            {config.subtitle}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right font-mono-tabular text-xs">
            <div className="font-bold text-[#1B3A8C] dark:text-[#D9B764]">
              Score: {stats.correct}/{stats.total} ({stats.pct}%)
            </div>
            <div className="text-[11px] text-[#0B1F4D]/65 dark:text-[#E6E8EC]/65">
              {stats.unanswered === 0
                ? 'All questions answered'
                : `${stats.unanswered} unanswered`}
            </div>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 px-2.5 min-h-[34px] rounded-md border border-[#1B3A8C]/20 dark:border-[#C9A24B]/35 text-xs font-semibold text-[#1B3A8C] dark:text-[#FAF8F3] hover:bg-[#1B3A8C]/5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Quiz</span>
          </button>
        </div>
      </div>

      <div className="p-4 space-y-4">
        {config.questions.map((q, qIdx) => {
          const selectedId = answers[q.id];
          const selectedOpt = q.options.find((o) => o.id === selectedId);
          return (
            <div
              key={q.id}
              className="rounded-xl p-4 bg-[#FAF8F3] dark:bg-[#09193D] border border-[#E6E8EC] dark:border-[#1B3A8C]/45"
            >
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#C9A24B]">
                Question {qIdx + 1} of {config.questions.length}
              </div>
              {q.scenario && (
                <p className="text-xs italic text-[#0B1F4D]/75 dark:text-[#E6E8EC]/80 mt-1">
                  Case Scenario: {q.scenario}
                </p>
              )}
              <h5 className="text-sm font-bold text-[#0B1F4D] dark:text-[#FAF8F3] mt-1">
                {q.stem}
              </h5>

              <div className="mt-3 space-y-2">
                {q.options.map((opt) => {
                  const isPicked = selectedId === opt.id;
                  const showState = Boolean(selectedId);
                  let cls =
                    'bg-white dark:bg-[#0B1F4D] border-[#E6E8EC] dark:border-[#1B3A8C]/45 hover:border-[#1B3A8C]';
                  if (showState) {
                    if (opt.isCorrect) {
                      cls =
                        'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-600 dark:border-emerald-400';
                    } else if (isPicked) {
                      cls =
                        'bg-red-50 dark:bg-red-950/40 border-red-600 dark:border-red-400';
                    } else {
                      cls = 'bg-white/60 dark:bg-[#0B1F4D]/50 border-[#E6E8EC] opacity-75';
                    }
                  }

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={Boolean(selectedId)}
                      onClick={() => handleSelect(q.id, opt.id)}
                      className={`w-full text-left p-3 rounded-lg border text-xs transition-colors flex items-start justify-between gap-2 ${cls} ${
                        selectedId ? 'cursor-default' : 'cursor-pointer'
                      }`}
                    >
                      <span className="font-medium text-[#0B1F4D] dark:text-[#FAF8F3]">
                        {opt.text}
                      </span>
                      {showState && opt.isCorrect && (
                        <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-300 font-bold shrink-0">
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Correct</span>
                        </span>
                      )}
                      {showState && isPicked && !opt.isCorrect && (
                        <span className="inline-flex items-center gap-1 text-red-700 dark:text-red-300 font-bold shrink-0">
                          <XCircle className="w-4 h-4" />
                          <span>Incorrect</span>
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {selectedOpt && (
                <div
                  aria-live="polite"
                  className="mt-3 rounded-lg p-3 bg-white dark:bg-[#0B1F4D] border border-[#1B3A8C]/20 dark:border-[#C9A24B]/35 text-xs text-[#0B1F4D]/85 dark:text-[#E6E8EC]/90"
                >
                  <strong className="text-[#1B3A8C] dark:text-[#C9A24B] mr-1">
                    {selectedOpt.isCorrect ? 'Rationale (Correct):' : 'Clinical Feedback:'}
                  </strong>
                  {selectedOpt.rationale}
                </div>
              )}
            </div>
          );
        })}

        <p className="text-[11px] text-[#0B1F4D]/65 dark:text-[#E6E8EC]/65">
          Self-assessment scores support formative review of lecture concepts only and do not establish clinical competence.
        </p>
      </div>
    </article>
  );
};
