import React, { useMemo, useState } from 'react';
import { CheckCircle2, XCircle, RotateCcw } from 'lucide-react';
import { Quiz2DConfig } from '../../types/lecture';

interface QuizSandbox2DProps {
  config: Quiz2DConfig;
  lectureNumber: number;
}

export const QuizSandbox2D: React.FC<QuizSandbox2DProps> = ({
  config,
  lectureNumber,
}) => {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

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
    return { total, answered, correct, pct };
  }, [answers, config.questions]);

  const handleSelect = (questionId: string, optionId: string) => {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [questionId]: optionId }));
  };

  const handleReset = () => {
    setAnswers({});
    setSubmitted(false);
  };

  return (
    <section
      aria-label={`Lecture ${String(lectureNumber).padStart(2, '0')} Clinical Concept Check`}
      data-lab-card
      data-quiz-section
      className="lab-card quiz-section mx-auto w-full max-w-[1200px] rounded-xl border border-[#E6E8EC]/16 bg-[#0B1F4D] overflow-hidden flex flex-col"
    >
      <div className="px-4 py-3 border-b border-[rgba(230,232,236,0.16)] bg-[#071433] flex flex-wrap items-center justify-between gap-2">
        <div>
          <p aria-live="polite" aria-atomic="true" className="text-xs font-bold tracking-[0.1em] text-[#C9A24B]">
            SELF-ASSESSMENT • LECTURE {String(lectureNumber).padStart(2, '0')} • {stats.answered}/{stats.total} ANSWERED
          </p>
          <h3 className="text-lg sm:text-xl font-bold text-[#FAF8F3]">
            Clinical Concept Check
          </h3>
        </div>

        <div className="flex items-center gap-3">
          {submitted && (
            <div role="status" className="text-right font-mono-tabular text-xs">
              <div className="font-bold text-[#C9A24B]">
                Score: {stats.correct}/{stats.total} ({stats.pct}%)
              </div>
            </div>
          )}
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 px-3 min-h-[40px] rounded-md border border-[rgba(230,232,236,0.22)] bg-[#071433] text-xs font-semibold text-[#FAF8F3] hover:border-[#C9A24B] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Quiz</span>
          </button>
        </div>
      </div>

      <div className="p-4 space-y-4 bg-[#0B1F4D]">
        {config.questions.map((q, qIdx) => {
          const selectedId = answers[q.id];
          const selectedOpt = q.options.find((o) => o.id === selectedId);
          return (
            <div
              key={q.id}
              className="rounded-xl p-4 bg-[#071433] border border-[rgba(230,232,236,0.16)]"
            >
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#C9A24B]">
                Question {qIdx + 1} of {config.questions.length}
              </div>
              {q.scenario && (
              <p className="text-sm italic text-[#E6E8EC] mt-1">
                  Case Scenario: {q.scenario}
                </p>
              )}
              <h4 className="text-base font-bold text-[#FAF8F3] mt-1">
                {q.stem}
              </h4>

              <div className="mt-3 space-y-2">
                {q.options.map((opt) => {
                  const isPicked = selectedId === opt.id;
                  const showState = submitted;
                  let cls =
                    'bg-[#0B1F4D] text-[#FAF8F3] border-[rgba(230,232,236,0.22)] hover:border-[#C9A24B]';
                  if (showState) {
                    if (opt.isCorrect) {
                      cls = 'bg-[#C9A24B] text-[#0B1F4D] border-[#C9A24B] font-bold';
                    } else if (isPicked) {
                      cls = 'bg-[#071433] text-[#FAF8F3] border-[#D97757]';
                    } else {
                      cls = 'bg-[#071433] text-[#E6E8EC] border-[rgba(230,232,236,0.16)]';
                    }
                  } else if (isPicked) {
                    cls = 'bg-[#C9A24B] text-[#0B1F4D] border-[#C9A24B] font-bold';
                  }

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={submitted}
                      aria-pressed={isPicked}
                      onClick={() => handleSelect(q.id, opt.id)}
                      className={`w-full text-left p-3 rounded-lg border text-sm leading-relaxed transition-colors flex items-start justify-between gap-2 ${cls} ${
                        submitted ? 'cursor-default' : 'cursor-pointer'
                      }`}
                    >
                      <span className="font-medium text-[#FAF8F3]">
                        {opt.text}
                      </span>
                      {showState && opt.isCorrect && (
                        <span className="inline-flex items-center gap-1 text-[#C9A24B] font-bold shrink-0">
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Correct</span>
                        </span>
                      )}
                      {showState && isPicked && !opt.isCorrect && (
                        <span className="inline-flex items-center gap-1 text-[#D97757] font-bold shrink-0">
                          <XCircle className="w-4 h-4" />
                          <span>Incorrect</span>
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {submitted && selectedOpt && (
                <div
                  aria-live="polite"
                  className="mt-3 rounded-lg p-3 bg-[#071433] border border-[rgba(230,232,236,0.16)] text-sm text-[#E6E8EC]"
                >
                  <strong className="text-[#C9A24B] mr-1">
                    {selectedOpt.isCorrect ? 'Rationale (Correct):' : 'Clinical Feedback:'}
                  </strong>
                  {selectedOpt.rationale}
                </div>
              )}
            </div>
          );
        })}

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[rgba(230,232,236,0.16)] pt-4">
          <p className="text-sm text-[#E6E8EC]">
            Quiz results support self-study review and do not establish clinical competence.
          </p>
          {!submitted && (
            <button
              type="button"
              onClick={() => setSubmitted(true)}
              className="min-h-[42px] rounded-lg bg-[#C9A24B] px-5 py-2.5 text-sm font-bold text-[#0B1F4D] hover:bg-[#D9B664] cursor-pointer"
            >
              Check Answers
            </button>
          )}
        </div>
      </div>
    </section>
  );
};
