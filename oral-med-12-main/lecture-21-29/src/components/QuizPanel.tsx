import React, { useEffect, useState } from 'react';
import { CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import type { QuizQuestion } from '../types/lecture';

interface QuizPanelProps {
  lectureId: string;
  questions: QuizQuestion[];
}

export const QuizPanel: React.FC<QuizPanelProps> = ({ lectureId, questions }) => {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const lectureNumber = lectureId.replace(/^lecture-/i, '').replace(/^([1-9])/, '0$1').toUpperCase();

  // Reset local answers state cleanly when switching lecture tabs
  useEffect(() => {
    setAnswers({});
  }, [lectureId]);

  const answeredCount = questions.filter((q) => Boolean(answers[q.id])).length;
  const correctCount = questions.filter(
    (q) => answers[q.id] === q.correctOptionId
  ).length;
  const percentage =
    questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 0;

  const handleSelect = (qId: string, optId: string) => {
    setAnswers((prev) => {
      if (prev[qId]) return prev; // Prevent unintended repeated scoring once answered
      return { ...prev, [qId]: optId };
    });
  };

  const handleReset = () => {
    setAnswers({});
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-[#071433] border border-[rgba(230,232,236,0.16)]">
        <div>
          <p className="m-0 text-xs font-bold tracking-[0.12em] text-[#C9A24B]">
            SELF-ASSESSMENT • LECTURE {lectureNumber} • {answeredCount}/{questions.length} ANSWERED
          </p>
          <h3 className="text-base font-bold text-[#FAF8F3] mt-1">
            Clinical Concept Check
          </h3>
          <p className="text-sm text-[#E6E8EC] mt-0.5">
            Quiz results support self-study review and do not establish clinical competence.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right font-mono-tabular">
            <div className="text-sm font-bold text-[#C9A24B]">
              Score: {correctCount}/{questions.length} ({percentage}%)
            </div>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 min-h-[44px] px-3 py-1.5 rounded-lg text-sm font-bold border border-[#C9A24B] bg-[#071433] text-[#C9A24B] hover:bg-[#1B3A8C] transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#C9A24B]" aria-hidden="true" />
            Reset Quiz
          </button>
        </div>
      </div>

      <div data-quiz-section className="quiz-section mx-auto w-full max-w-[1200px] space-y-4">
        {questions.map((q, qIdx) => {
          const chosen = answers[q.id];
          const isAnswered = Boolean(chosen);
          const isCorrect = chosen === q.correctOptionId;

          return (
            <div
              key={q.id}
              className="p-4 sm:p-5 rounded-xl bg-[#071433] border border-[rgba(230,232,236,0.16)] space-y-3"
            >
              <div className="flex items-start gap-2.5">
                <span className="font-mono-tabular text-sm font-bold text-[#C9A24B] mt-0.5 shrink-0">
                  Q{qIdx + 1}.
                </span>
                <p className="text-sm font-semibold text-[#FAF8F3] leading-snug">
                  {q.prompt}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {q.options.map((opt) => {
                  const isThisSelected = chosen === opt.id;
                  const isThisCorrect = opt.id === q.correctOptionId;

                  let btnClass =
                    'bg-[#071433] text-[#FAF8F3] border-[rgba(230,232,236,0.22)] hover:border-[#1B3A8C] hover:bg-[#1B3A8C]';
                  if (isAnswered) {
                    if (isThisCorrect) {
                      btnClass =
                        'bg-[#071433] text-[#FAF8F3] border-[#C9A24B]';
                    } else if (isThisSelected) {
                      btnClass =
                        'bg-[#2B171B] text-[#F2B69F] border-[#D97757]';
                    } else {
                      btnClass =
                        'bg-[#071433] text-[#E6E8EC]/65 border-[rgba(230,232,236,0.14)]';
                    }
                  }

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={isThisSelected}
                      disabled={isAnswered}
                      onClick={() => handleSelect(q.id, opt.id)}
                      className={`min-h-[44px] min-w-0 text-left px-3.5 py-2.5 rounded-lg text-sm font-medium border transition-colors flex items-center justify-between gap-2 ${btnClass}`}
                    >
                      <span>{opt.text}</span>
                      {isAnswered && isThisCorrect && (
                        <CheckCircle2 className="w-4 h-4 text-[#C9A24B] shrink-0" aria-label="Correct option" />
                      )}
                      {isAnswered && isThisSelected && !isThisCorrect && (
                        <XCircle className="w-4 h-4 text-[#D97757] shrink-0" aria-label="Incorrect option" />
                      )}
                    </button>
                  );
                })}
              </div>

              {isAnswered && (
                <div
                  role="status"
                  className={`p-3 rounded-lg text-sm leading-relaxed border ${
                    isCorrect
                      ? 'bg-[#071433] border-[#C9A24B] text-[#FAF8F3]'
                      : 'bg-[#2B171B] border-[#D97757] text-[#F2B69F]'
                  }`}
                >
                  <strong className="mr-1">
                    {isCorrect ? 'Correct:' : 'Review Rationale:'}
                  </strong>
                  {q.explanation}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
