import React, { useEffect, useState } from 'react';
import { QuizQuestion } from '../types/dental';
import { HelpCircle, CheckCircle2, XCircle, RotateCcw, Award } from 'lucide-react';

interface LectureQuizProps {
  lectureId: number;
  lectureTitle: string;
  questions: QuizQuestion[];
  onComplete?: () => void;
}

export const LectureQuiz: React.FC<LectureQuizProps> = ({
  lectureId,
  lectureTitle,
  questions,
  onComplete,
}) => {
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    setSelectedAnswers({});
    setSubmitted(false);
  }, [lectureId]);

  const handleSelectOption = (questionId: string, optionIndex: number) => {
    if (submitted) return;
    const next = { ...selectedAnswers, [questionId]: optionIndex };
    setSelectedAnswers(next);
  };

  const handleResetQuiz = () => {
    setSelectedAnswers({});
    setSubmitted(false);
  };

  const answeredCount = questions.filter(q => selectedAnswers[q.id] !== undefined).length;
  const score = questions.reduce(
    (acc, q) => acc + (selectedAnswers[q.id] === q.correctIndex ? 1 : 0),
    0
  );
  const scorePct = questions.length > 0 ? Math.round((score / questions.length) * 100) : 0;

  return (
    <section
      aria-label="Clinical Concept Check"
      className="rounded-2xl border border-[#C9A24B]/30 bg-[#071433] p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-col gap-3 border-b border-white/15 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="block text-xs font-bold uppercase tracking-wider text-[#C9A24B]">
            SELF-ASSESSMENT • LECTURE {String(lectureId).padStart(2, '0')} • {answeredCount}/{questions.length} ANSWERED
          </span>
          <h2 className="mt-0.5 flex items-center gap-2 text-base font-bold text-[#FAF8F3] sm:text-lg">
            <HelpCircle className="h-5 w-5 text-[#C9A24B]" aria-hidden="true" />
            <span>Clinical Concept Check</span>
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleResetQuiz}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-white/20 bg-[#0B1F4D] px-3 text-sm font-semibold text-[#FAF8F3] hover:border-[#C9A24B]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Reset Quiz</span>
          </button>
        </div>
      </div>

      <div className="space-y-5 my-5">
        {questions.map((q, qIndex) => {
          const userChoice = selectedAnswers[q.id];
          const isAnswered = userChoice !== undefined;
          const isCorrect = userChoice === q.correctIndex;

          return (
            <fieldset key={q.id} className="space-y-3 rounded-xl border border-white/15 bg-[#0B1F4D] p-4">
              <legend className="flex items-start gap-2.5 px-1 text-[13px] font-bold text-[#FAF8F3] sm:text-sm">
                <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#071433] text-xs font-bold text-[#C9A24B]">
                  {String(qIndex + 1).padStart(2, '0')}
                </span>
                <span className="leading-snug">
                  {q.question}
                </span>
              </legend>

              {/* Options */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                {q.options.map((opt, oIndex) => {
                  const isSelected = userChoice === oIndex;
                  const isAnswerCorrect = oIndex === q.correctIndex;

                  return (
                    <button
                      key={oIndex}
                      type="button"
                      onClick={() => handleSelectOption(q.id, oIndex)}
                      aria-pressed={isSelected}
                      disabled={submitted}
                      className="flex min-h-11 items-start justify-between gap-2 rounded-xl border border-white/20 bg-[#071433] p-3 text-left text-[13px] text-[#FAF8F3] transition-colors hover:border-[#C9A24B]"
                    >
                      <span className="flex items-start gap-2">
                        <span className="font-bold opacity-75 shrink-0">
                          {String.fromCharCode(65 + oIndex)}.
                        </span>
                        <span className="leading-snug">{opt}</span>
                      </span>
                      {submitted && isAnswerCorrect && (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#C9A24B]" aria-hidden="true" />
                      )}
                      {submitted && isSelected && !isCorrect && (
                        <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#DFBE72]" aria-hidden="true" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Immediate Explanatory Feedback in Gold-Bordered Box */}
              {submitted && isAnswered && (
                <div className="flex items-start gap-2.5 rounded-xl border border-[#C9A24B]/40 bg-[#071433] p-3.5 text-[13px] leading-relaxed text-[#E6E8EC]">
                  {isCorrect ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#C9A24B]" aria-hidden="true" />
                  ) : (
                    <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#DFBE72]" aria-hidden="true" />
                  )}
                  <div>
                    <strong className="mb-0.5 block font-bold text-[#C9A24B]">
                      {isCorrect ? 'Correct Answer' : `Correct Answer: Option ${String.fromCharCode(65 + q.correctIndex)}`}
                    </strong>
                    <span>{q.explanation}</span>
                  </div>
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
          <div aria-live="polite" className="flex items-center gap-2 font-mono-tabular text-sm font-bold text-[#C9A24B]">
            <Award className="h-4 w-4" aria-hidden="true" />
            Score: {score}/{questions.length} ({scorePct}%)
          </div>
        )}
        <button
          type="button"
          onClick={() => {
            setSubmitted(true);
            if (onComplete) onComplete();
          }}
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
