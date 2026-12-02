import React, { useEffect, useState } from 'react';
import { CheckCircle2, XCircle, RotateCcw, Award } from 'lucide-react';
import { QuizQuestion } from '../types/lecture';

interface LectureQuizProps {
  lectureTitle: string;
  questions: QuizQuestion[];
}

export const LectureQuiz: React.FC<LectureQuizProps> = ({ lectureTitle, questions }) => {
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  // Reset cleanly whenever switching to another lecture
  useEffect(() => {
    setSelectedAnswers({});
    setSubmitted(false);
  }, [lectureTitle, questions]);

  const answeredCount = Object.keys(selectedAnswers).length;
  const totalCount = questions.length;
  const score = questions.reduce(
    (acc, q) => (selectedAnswers[q.id] === q.correctOptionId ? acc + 1 : acc),
    0
  );
  const percentage = totalCount > 0 ? Math.round((score / totalCount) * 100) : 0;

  const handleSelect = (questionId: string, optionId: string) => {
    if (submitted) return; // Prevent unintended repeated scoring after submit
    setSelectedAnswers((prev) => ({ ...prev, [questionId]: optionId }));
  };

  const handleReset = () => {
    setSelectedAnswers({});
    setSubmitted(false);
  };

  return (
    <section
      aria-label="Clinical Knowledge Check"
      className="rounded-xl border border-[#D5D9E2] dark:border-[#1E356B] bg-white dark:bg-[#0D1B3E] p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E6E8EC] dark:border-[#1E356B]">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-[#1B3A8C] dark:text-[#C9A24B]">
            Clinical Self-Check · {lectureTitle}
          </div>
          <h3 className="text-lg font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
            Applied Knowledge Verification
          </h3>
        </div>
        <div className="flex items-center gap-3">
          {submitted && (
            <div className="inline-flex items-center gap-1.5 font-mono-tabular text-sm font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
              <Award className="w-4 h-4 text-[#C9A24B]" />
              <span>
                Score: {score}/{totalCount} ({percentage}%)
              </span>
            </div>
          )}
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D5D9E2] dark:border-[#294485] bg-[#FAF8F3] dark:bg-[#122350] text-xs font-semibold text-[#0B1F4D] dark:text-[#FAF8F3] hover:bg-[#E6E8EC] dark:hover:bg-[#1B3A8C] transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Quiz</span>
          </button>
        </div>
      </div>

      <div className="space-y-5 mt-5">
        {questions.map((q, idx) => {
          const picked = selectedAnswers[q.id];
          const isCorrect = picked === q.correctOptionId;
          const isUnanswered = !picked;

          return (
            <div
              key={q.id}
              className="rounded-xl bg-[#FAF8F3] dark:bg-[#122350] border border-[#E6E8EC] dark:border-[#1E356B] p-4"
            >
              <div className="text-xs font-bold text-[#1B3A8C] dark:text-[#C9A24B] mb-1 font-mono-tabular">
                Question {idx + 1} of {totalCount}
              </div>
              <p className="text-sm font-semibold text-[#0B1F4D] dark:text-[#FAF8F3] leading-snug mb-3">
                {q.prompt}
              </p>

              <div className="grid grid-cols-1 gap-2" role="radiogroup" aria-label={`Question ${idx + 1}`}>
                {q.options.map((opt) => {
                  const chosen = picked === opt.id;
                  const rightOption = opt.id === q.correctOptionId;

                  let btnClass =
                    'bg-white dark:bg-[#0B1633] text-[#0B1F4D] dark:text-[#E6E8EC] border-[#D5D9E2] dark:border-[#1E356B] hover:bg-[#E6E8EC] dark:hover:bg-[#162C63]';
                  if (submitted) {
                    if (rightOption) {
                      btnClass =
                        'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-950 dark:text-emerald-100 border-emerald-500 font-semibold';
                    } else if (chosen && !rightOption) {
                      btnClass =
                        'bg-red-50 dark:bg-red-950/60 text-red-950 dark:text-red-100 border-red-400 dark:border-red-500';
                    } else {
                      btnClass =
                        'bg-white/60 dark:bg-[#0B1633]/55 text-[#475569] dark:text-[#94A3B8] border-[#E6E8EC] dark:border-[#192D5C]';
                    }
                  } else if (chosen) {
                    btnClass =
                      'bg-[#0B1F4D] dark:bg-[#1B3A8C] text-[#FAF8F3] border-[#C9A24B] font-semibold';
                  }

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={submitted}
                      onClick={() => handleSelect(q.id, opt.id)}
                      className={`w-full text-left px-3.5 py-2.5 rounded-lg border text-xs sm:text-sm transition-colors flex items-start gap-2.5 ${btnClass}`}
                    >
                      <span className="font-mono-tabular font-bold uppercase shrink-0 mt-0.5">
                        {opt.id}.
                      </span>
                      <span className="flex-1">{opt.label}</span>
                      {submitted && rightOption && (
                        <CheckCircle2
                          className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5"
                          aria-label="Correct option"
                        />
                      )}
                      {submitted && chosen && !rightOption && (
                        <XCircle
                          className="w-4 h-4 text-red-700 dark:text-red-400 shrink-0 mt-0.5"
                          aria-label="Incorrect selection"
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              {submitted && (
                <div
                  className={`mt-3 rounded-lg p-3 text-xs leading-relaxed border ${
                    isUnanswered
                      ? 'bg-amber-50 dark:bg-amber-950/50 border-amber-300 dark:border-amber-600/60 text-amber-950 dark:text-amber-100'
                      : isCorrect
                      ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-600/60 text-emerald-950 dark:text-emerald-100'
                      : 'bg-red-50 dark:bg-red-950/50 border-red-200 dark:border-red-600/60 text-red-950 dark:text-red-100'
                  }`}
                >
                  <div className="font-bold mb-0.5">
                    {isUnanswered
                      ? `Unanswered — Correct Option: ${q.correctOptionId.toUpperCase()}`
                      : isCorrect
                      ? 'Correct'
                      : `Incorrect — Correct Option: ${q.correctOptionId.toUpperCase()}`}
                  </div>
                  <p>{q.explanation}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#E6E8EC] dark:border-[#1E356B]">
        <div className="text-xs text-[#475569] dark:text-[#94A3B8]">
          <span className="font-mono-tabular font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">
            {answeredCount}/{totalCount} answered
          </span>{' '}
          · Self-assessment scores support study review and do not establish clinical competence.
        </div>
        {!submitted && (
          <button
            type="button"
            onClick={() => setSubmitted(true)}
            className="px-4 py-2 rounded-lg bg-[#1B3A8C] text-white text-xs font-semibold hover:bg-[#0B1F4D] dark:bg-[#C9A24B] dark:text-[#0B1F4D] dark:hover:bg-[#E0BC68] transition-colors whitespace-nowrap shrink-0"
          >
            Submit Answers
          </button>
        )}
      </div>
    </section>
  );
};
