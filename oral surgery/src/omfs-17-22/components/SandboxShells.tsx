import React, { useState } from 'react';
import { CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { QuizQuestion } from '../types/lecture';

interface Sandbox2DCardProps {
  indexLabel: string;
  title: string;
  subtitle: string;
  children: React.ReactNode;
}

export const Sandbox2DCard: React.FC<Sandbox2DCardProps> = ({
  indexLabel,
  title,
  subtitle,
  children,
}) => {
  return (
    <section className="rounded-xl border border-[#E6E8EC] bg-white p-5 shadow-sm dark:border-[#1E356D] dark:bg-[#0B1F4D] sm:p-6">
      <header className="mb-4 flex flex-col gap-1 border-b border-[#E6E8EC] pb-3.5 dark:border-[#1E356D]">
        <div className="flex items-center gap-2 text-xs font-medium text-[#1B3A8C] dark:text-[#C9A24B]">
          <span>{indexLabel}</span>
          <span aria-hidden="true">·</span>
          <span>2D Interactive Simulation</span>
        </div>
        <h3 className="text-lg font-bold text-[#0B1F4D] dark:text-[#FAF8F3]" style={{ textWrap: 'balance' }}>
          {title}
        </h3>
        <p className="text-xs leading-relaxed text-[#475569] dark:text-[#CBD5E1] sm:text-sm">
          {subtitle}
        </p>
      </header>
      <div>{children}</div>
    </section>
  );
};

interface KnowledgeCheckProps {
  lectureTitle: string;
  questions: QuizQuestion[];
}

export const KnowledgeCheck: React.FC<KnowledgeCheckProps> = ({ lectureTitle, questions }) => {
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
    <section className="rounded-xl border border-[#E6E8EC] bg-white p-5 shadow-sm dark:border-[#1E356D] dark:bg-[#0B1F4D] sm:p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4 border-b border-[#E6E8EC] pb-4 dark:border-[#1E356D]">
        <div>
          <div className="text-xs font-medium text-[#1B3A8C] dark:text-[#C9A24B]">
            Interactive Self-Assessment · {lectureTitle}
          </div>
          <h3 className="text-lg font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
            Clinical & Visual Knowledge Check
          </h3>
          <p className="text-xs text-[#475569] dark:text-[#CBD5E1]">
            Educational practice check only — does not substitute for clinical competence assessment.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {submitted && (
            <div className="font-mono-tabular text-sm font-semibold text-[#0B1F4D] dark:text-[#C9A24B]">
              Score: {correctCount}/{questions.length} ({percentage}%)
            </div>
          )}
          {!submitted ? (
            <button
              type="button"
              onClick={() => setSubmitted(true)}
              disabled={answeredCount === 0}
              className="min-h-[40px] rounded-lg bg-[#1B3A8C] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0B1F4D] disabled:cursor-not-allowed disabled:opacity-45 dark:bg-[#C9A24B] dark:text-[#0B1F4D] dark:hover:bg-[#d8b665]"
            >
              Check Answers ({answeredCount}/{questions.length})
            </button>
          ) : (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#E6E8EC] px-4 py-2 text-xs font-semibold text-[#0B1F4D] transition-colors hover:border-[#C9A24B] dark:border-[#1E356D] dark:text-[#FAF8F3]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Retry Quiz</span>
            </button>
          )}
        </div>
      </div>

      <div className="space-y-5">
        {questions.map((q, idx) => {
          const chosen = selectedAnswers[q.id];
          const isCorrect = chosen === q.correctOptionId;
          const isUnanswered = !chosen;

          return (
            <div
              key={q.id}
              className="rounded-lg border border-[#E6E8EC] bg-[#FAF8F3] p-4 dark:border-[#1E356D] dark:bg-[#081638]"
            >
              <div className="text-xs font-medium text-[#1B3A8C] dark:text-[#C9A24B]">
                Question {idx + 1} · {q.clinicalContext}
              </div>
              <p className="mt-1 text-sm font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">
                {q.prompt}
              </p>

              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {q.options.map((opt) => {
                  const isSelected = chosen === opt.id;
                  const isAnswerKey = opt.id === q.correctOptionId;

                  let btnStyle =
                    'border-[#E6E8EC] bg-white text-[#0B1F4D] hover:border-[#1B3A8C] dark:border-[#1E356D] dark:bg-[#0B1F4D] dark:text-[#FAF8F3] dark:hover:border-[#C9A24B]';

                  if (submitted) {
                    if (isAnswerKey) {
                      btnStyle =
                        'border-emerald-600 bg-emerald-50 text-emerald-950 dark:border-emerald-400 dark:bg-emerald-950/50 dark:text-emerald-100';
                    } else if (isSelected && !isAnswerKey) {
                      btnStyle =
                        'border-rose-600 bg-rose-50 text-rose-950 dark:border-rose-400 dark:bg-rose-950/50 dark:text-rose-100';
                    } else {
                      btnStyle =
                        'border-[#E6E8EC] bg-white/60 text-[#64748B] dark:border-[#1E356D] dark:bg-[#0B1F4D]/60 dark:text-[#94A3B8]';
                    }
                  } else if (isSelected) {
                    btnStyle =
                      'border-[#1B3A8C] bg-[#1B3A8C] text-white dark:border-[#C9A24B] dark:bg-[#C9A24B] dark:text-[#0B1F4D]';
                  }

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleSelect(q.id, opt.id)}
                      disabled={submitted}
                      className={`flex min-h-[42px] items-center justify-between gap-2 rounded-lg border px-3.5 py-2 text-left text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A24B] ${btnStyle}`}
                    >
                      <span>{opt.label}</span>
                      {submitted && isAnswerKey && (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-label="Correct option" />
                      )}
                      {submitted && isSelected && !isAnswerKey && (
                        <XCircle className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" aria-label="Incorrect option" />
                      )}
                    </button>
                  );
                })}
              </div>

              {submitted && (
                <div
                  aria-live="polite"
                  className="mt-3 rounded-md border border-[#E6E8EC] bg-white p-3 text-xs leading-relaxed text-[#334155] dark:border-[#1E356D] dark:bg-[#0B1F4D] dark:text-[#CBD5E1]"
                >
                  <span className="font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
                    {isUnanswered ? 'Unanswered — ' : isCorrect ? 'Correct — ' : 'Review — '}
                  </span>
                  {q.rationale}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};
