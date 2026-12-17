import React, { useEffect, useState } from 'react';
import { CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { LectureId, QuizQuestion } from '../types/lecture';

interface QuizPanelProps {
  lectureId: LectureId;
  questions: QuizQuestion[];
}

export const QuizPanel: React.FC<QuizPanelProps> = ({ lectureId, questions }) => {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const lectureNumber = Number(String(lectureId).match(/\d+$/)?.[0] ?? lectureId);

  useEffect(() => {
    setAnswers({});
    setSubmitted(false);
  }, [lectureId]);

  const answeredCount = questions.filter((q) => Boolean(answers[q.id])).length;
  const correctCount = questions.filter(
    (q) => answers[q.id] === q.correctOptionId,
  ).length;
  const scorePct =
    questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 0;

  const handleSelect = (questionId: string, optionId: string) => {
    if (submitted) return;
    setAnswers((current) => ({ ...current, [questionId]: optionId }));
  };

  return (
    <section
      aria-label="Clinical Concept Check"
      className="rounded-2xl border border-[#C9A24B]/30 bg-[#071433] p-4 shadow-sm sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/15 pb-4">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-[#C9A24B]">
            SELF-ASSESSMENT • LECTURE {String(lectureNumber).padStart(2, '0')} • {answeredCount}/{questions.length} ANSWERED
          </div>
          <h2 className="mt-0.5 text-lg font-bold text-[#FAF8F3]">
            Clinical Concept Check
          </h2>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              setAnswers({});
              setSubmitted(false);
            }}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-white/20 bg-[#0B1F4D] px-3 text-sm font-semibold text-[#FAF8F3] hover:border-[#C9A24B]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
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
              className="rounded-xl border border-white/15 bg-[#0B1F4D] p-4"
            >
              <legend className="px-1 text-sm font-bold text-[#FAF8F3]">
                <span className="mr-1.5 font-mono-tabular text-[#C9A24B]">
                  Q{String(qIdx + 1).padStart(2, '0')}.
                </span>
                {q.question}
              </legend>

              <div className="mt-3 grid grid-cols-1 gap-2">
                {q.options.map((opt) => {
                  const chosen = picked === opt.id;
                  const right = opt.id === q.correctOptionId;

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={chosen}
                      disabled={submitted}
                      onClick={() => handleSelect(q.id, opt.id)}
                      className="flex min-h-11 w-full items-center justify-between gap-3 rounded-xl border border-white/20 bg-[#071433] px-3.5 py-2.5 text-left text-[13px] font-medium text-[#FAF8F3] transition-colors hover:border-[#C9A24B]"
                    >
                      <span>{opt.text}</span>
                      {submitted && right && (
                        <span className="inline-flex shrink-0 items-center gap-1 text-[13px] font-bold text-[#C9A24B]">
                          <CheckCircle2 className="h-4 w-4" />
                          Correct
                        </span>
                      )}
                      {submitted && chosen && !right && (
                        <span className="inline-flex shrink-0 items-center gap-1 text-[13px] font-bold text-[#DFBE72]">
                          <XCircle className="h-4 w-4" />
                          Incorrect
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {submitted && isAnswered && (
                <div
                  className="mt-3 rounded-xl border border-[#C9A24B]/40 bg-[#071433] px-3.5 py-2.5 text-[13px] leading-relaxed text-[#E6E8EC]"
                >
                  <span className="font-bold text-[#C9A24B]">
                    {isCorrect ? 'Correct · Clinical Explanation: ' : 'Review · Clinical Explanation: '}
                  </span>
                  {q.explanation}
                </div>
              )}
            </fieldset>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-[13px] text-[#E6E8EC]">
          Quiz results support self-study review and do not establish clinical competence.
        </p>
        {submitted && (
          <p aria-live="polite" className="font-mono-tabular text-sm font-bold text-[#C9A24B]">
            Score: {correctCount}/{questions.length} ({scorePct}%)
          </p>
        )}
        <button
          type="button"
          onClick={() => setSubmitted(true)}
          disabled={answeredCount !== questions.length || submitted}
          data-pd-primary-action
          className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#C9A24B] px-4 text-sm font-bold text-[#0B1F4D] transition-colors hover:bg-[#DFBE72] disabled:cursor-not-allowed disabled:opacity-45"
        >
          Check Answers
        </button>
      </div>
    </section>
  );
};
