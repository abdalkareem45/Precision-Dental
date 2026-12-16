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
          <span>Interactive Module</span>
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
  const lectureNumber = lectureTitle.match(/Lecture\s+(\d+)/i)?.[1];
  const lectureLabel = lectureNumber ? lectureNumber.padStart(2, '0') : '01';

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
    <section data-lab-card className="quiz-section lab-card mx-auto w-full max-w-[1200px] rounded-xl border border-[#E6E8EC]/16 bg-[#0B1F4D] p-5 shadow-sm sm:p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4 border-b border-[#E6E8EC] pb-4 dark:border-[#1E356D]">
        <div>
          <p className="m-0 text-xs font-bold tracking-[0.12em] text-[#C9A24B]">
            SELF-ASSESSMENT • LECTURE {lectureLabel} • {answeredCount}/{questions.length} ANSWERED
          </p>
          <h3 className="text-lg font-bold text-[#FAF8F3]">
            Clinical Concept Check
          </h3>
          <p className="text-sm text-[#E6E8EC]">
            Quiz results support self-study review and do not establish clinical competence.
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
              className="min-h-[44px] rounded-lg bg-[#C9A24B] px-4 py-2 text-sm font-bold text-[#0B1F4D] transition-colors hover:bg-[#D9B664] disabled:cursor-not-allowed disabled:opacity-45"
            >
              Check Answers
            </button>
          ) : (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#C9A24B] bg-[#071433] px-4 py-2 text-sm font-bold text-[#C9A24B] transition-colors hover:bg-[#1B3A8C]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Quiz</span>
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
              className="rounded-lg border border-[rgba(230,232,236,0.16)] bg-[#071433] p-4"
            >
              <div className="text-[13px] font-semibold text-[#C9A24B]">
                Question {idx + 1} · {q.clinicalContext}
              </div>
              <p className="mt-1 text-sm font-semibold text-[#FAF8F3]">
                {q.prompt}
              </p>

              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {q.options.map((opt) => {
                  const isSelected = chosen === opt.id;
                  const isAnswerKey = opt.id === q.correctOptionId;

                  let btnStyle =
                    'border-[rgba(230,232,236,0.22)] bg-[#071433] text-[#FAF8F3] hover:border-[#1B3A8C] hover:bg-[#1B3A8C]';

                  if (submitted) {
                    if (isAnswerKey) {
                      btnStyle =
                        'border-[#C9A24B] bg-[#071433] text-[#FAF8F3]';
                    } else if (isSelected && !isAnswerKey) {
                      btnStyle =
                        'border-[#D97757] bg-[#2B171B] text-[#F2B69F]';
                    } else {
                      btnStyle =
                        'border-[rgba(230,232,236,0.14)] bg-[#071433] text-[#E6E8EC]/60';
                    }
                  } else if (isSelected) {
                    btnStyle =
                      'border-[#C9A24B] bg-[#C9A24B] text-[#0B1F4D] font-bold';
                  }

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => handleSelect(q.id, opt.id)}
                      disabled={submitted}
                      className={`flex min-h-[44px] min-w-0 items-center justify-between gap-2 rounded-lg border px-3.5 py-2 text-left text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A24B] ${btnStyle}`}
                    >
                      <span>{opt.label}</span>
                      {submitted && isAnswerKey && (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#C9A24B]" aria-label="Correct option" />
                      )}
                      {submitted && isSelected && !isAnswerKey && (
                        <XCircle className="h-4 w-4 shrink-0 text-[#D97757]" aria-label="Incorrect option" />
                      )}
                    </button>
                  );
                })}
              </div>

              {submitted && (
                <div
                  aria-live="polite"
                  className="mt-3 rounded-md border border-[rgba(230,232,236,0.16)] bg-[#071433] p-3 text-sm leading-relaxed text-[#E6E8EC]"
                >
                  <span className={`font-bold ${isCorrect ? 'text-[#C9A24B]' : 'text-[#D97757]'}`}>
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
