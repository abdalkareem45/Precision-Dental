import { useState } from 'react';
import { CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import type { QuizQuestion } from '../../types/lecture';

interface KnowledgeCheckProps {
  id: string;
  lectureNumber: number;
  questions: QuizQuestion[];
}

export function KnowledgeCheck({ id, lectureNumber, questions }: KnowledgeCheckProps) {
  const [selected, setSelected] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const answeredCount = Object.keys(selected).length;
  const correctCount = questions.reduce(
    (sum, q) => (selected[q.id] === q.correctOptionId ? sum + 1 : sum),
    0
  );
  const percentage = questions.length ? Math.round((correctCount / questions.length) * 100) : 0;

  const handleSelect = (questionId: string, optionId: string) => {
    if (submitted) return;
    setSelected((prev) => ({ ...prev, [questionId]: optionId }));
  };

  const handleReset = () => {
    setSelected({});
    setSubmitted(false);
  };

  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="bg-[#0B1F4D] border border-[rgba(230,232,236,0.16)] rounded-xl overflow-hidden scroll-mt-24"
    >
      <div className="px-5 py-4 sm:px-6 border-b border-[rgba(230,232,236,0.16)] flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[13px] font-bold tracking-[0.1em] text-[#C9A24B] mb-1">
            SELF-ASSESSMENT • LECTURE {String(lectureNumber).padStart(2, '0')} • {answeredCount}/{questions.length} ANSWERED
          </p>
          <h3 id={`${id}-title`} className="text-lg sm:text-xl font-bold text-[#FAF8F3]">
            Clinical Concept Check
          </h3>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-[14px] font-semibold text-[#FAF8F3] bg-[#071433] border border-[rgba(230,232,236,0.22)] rounded-lg hover:border-[#1B3A8C] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Reset Quiz</span>
          </button>
        </div>
      </div>

      <div className="p-5 sm:p-6 space-y-6">
        {questions.map((q, idx) => {
          const chosenId = selected[q.id];
          const isAnswered = chosenId !== undefined;
          const isCorrect = chosenId === q.correctOptionId;

          return (
            <fieldset key={q.id} className="pb-6 border-b border-[rgba(230,232,236,0.16)] last:border-b-0 last:pb-0">
              <legend className="text-sm sm:text-base font-semibold text-[#FAF8F3] mb-3">
                <span className="font-mono text-[#C9A24B] mr-2">0{idx + 1}.</span>
                {q.prompt}
              </legend>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {q.options.map((opt) => {
                  const isThisSelected = chosenId === opt.id;
                  const isThisCorrect = opt.id === q.correctOptionId;

                  let styleClass =
                    'bg-[#071433] border-[rgba(230,232,236,0.22)] text-[#FAF8F3] hover:border-[#1B3A8C]';
                  if (!submitted && isThisSelected) {
                    styleClass = 'bg-[#C9A24B] border-[#C9A24B] text-[#0B1F4D] font-bold';
                  } else if (submitted && isThisSelected && isThisCorrect) {
                    styleClass = 'bg-[#C9A24B] border-[#C9A24B] text-[#0B1F4D] font-bold';
                  } else if (submitted && isThisCorrect) {
                    styleClass = 'bg-[#071433] border-[#C9A24B] text-[#FAF8F3]';
                  } else if (submitted && isThisSelected) {
                    styleClass = 'bg-[#D97757] border-[#D97757] text-[#0B1F4D] font-bold';
                  }

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={submitted}
                      aria-pressed={isThisSelected}
                      onClick={() => handleSelect(q.id, opt.id)}
                      className={`text-left px-4 py-3 rounded-lg border text-[14px] font-medium transition-colors flex items-start gap-2.5 cursor-pointer disabled:cursor-default ${styleClass}`}
                    >
                      <span className="font-mono text-[13px] uppercase mt-0.5 shrink-0 text-[#C9A24B]">
                        {opt.id}.
                      </span>
                      <span className="flex-1 leading-snug">{opt.text}</span>
                      {submitted && isThisCorrect && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
                      )}
                      {submitted && isThisSelected && !isThisCorrect && (
                        <XCircle className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" aria-hidden="true" />
                      )}
                    </button>
                  );
                })}
              </div>

              {submitted && (
                <div
                  className={`mt-3 rounded-lg p-3 text-[13px] leading-relaxed border ${
                    !isAnswered
                      ? 'bg-[#071433] border-[rgba(201,162,75,0.4)] text-[#FAF8F3]'
                      : isCorrect
                        ? 'bg-[#071433] border-[rgba(201,162,75,0.4)] text-[#FAF8F3]'
                        : 'bg-[#071433] border-[rgba(217,119,87,0.48)] text-[#FAF8F3]'
                  }`}
                >
                  <span className="font-bold mr-1.5">
                    {!isAnswered ? 'Unanswered:' : isCorrect ? 'Correct:' : 'Review:'}
                  </span>
                  {q.explanation}
                </div>
              )}
            </fieldset>
          );
        })}

        <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
          {!submitted ? (
            <button
              type="button"
              onClick={() => setSubmitted(true)}
              className="px-5 py-2.5 text-[14px] font-bold text-[#0B1F4D] bg-[#C9A24B] hover:bg-[#D9B664] rounded-lg transition-colors cursor-pointer"
            >
              Check Answers
            </button>
          ) : (
            <div className="flex flex-wrap items-center gap-4" role="status" aria-live="polite">
              <p className="text-sm font-bold text-[#C9A24B] tabular-nums">
                Score: {correctCount} / {questions.length} ({percentage}%)
              </p>
              <span className="text-[13px] text-[#E6E8EC]">
                Practice self-check only — does not establish clinical competence.
              </span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
