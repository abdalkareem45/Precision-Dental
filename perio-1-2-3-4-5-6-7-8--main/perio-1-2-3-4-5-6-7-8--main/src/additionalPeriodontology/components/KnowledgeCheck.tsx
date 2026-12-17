import { useState } from 'react';
import { CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import type { QuizQuestion } from '../types/lecture';

interface KnowledgeCheckProps {
  lectureTitle: string;
  curriculumNumber: number;
  questions: QuizQuestion[];
}

export function KnowledgeCheck({ lectureTitle, curriculumNumber, questions }: KnowledgeCheckProps) {
  const [selected, setSelected] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const answeredCount = Object.keys(selected).length;
  const correctCount = questions.reduce((acc, q) => {
    return selected[q.id] === q.correctOptionId ? acc + 1 : acc;
  }, 0);
  const percentage = questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 0;

  const handleSelect = (questionId: string, optionId: string) => {
    if (submitted) return;
    setSelected((prev) => ({ ...prev, [questionId]: optionId }));
  };

  const handleSubmit = () => {
    setSubmitted(true);
  };

  const handleReset = () => {
    setSelected({});
    setSubmitted(false);
  };

  return (
    <section
      id="knowledge-check"
      className="bg-white border border-[#D8DDE6] rounded-xl overflow-hidden shadow-[0_1px_2px_rgba(11,31,77,0.04)]"
    >
      <div className="px-5 py-4 sm:px-6 border-b border-[#E6E8EC] bg-[#0B1F4D] text-white flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <div className="text-xs text-[#E6C775] font-medium">
            SELF-ASSESSMENT • LECTURE {String(curriculumNumber).padStart(2, '0')} • {answeredCount}/{questions.length} ANSWERED
          </div>
          <h3 className="text-lg font-bold tracking-tight mt-0.5">
            Clinical Concept Check
          </h3>
        </div>
        <div className="flex items-center gap-4 text-sm">
          <span className="font-mono tabular-nums text-[#E6E8EC]">
            Answered: {answeredCount}/{questions.length}
          </span>
          {submitted && (
            <span className="font-mono tabular-nums font-semibold text-[#E6C775]">
              Score: {correctCount}/{questions.length} ({percentage}%)
            </span>
          )}
        </div>
      </div>

      <div className="p-5 sm:p-6 space-y-6">
        {questions.map((q, idx) => {
          const userChoice = selected[q.id];
          const isAnswered = Boolean(userChoice);
          const isCorrect = userChoice === q.correctOptionId;

          return (
            <fieldset
              key={q.id}
              className="pb-6 border-b border-[#E6E8EC] last:border-b-0 last:pb-0"
            >
              <legend className="text-sm sm:text-base font-semibold text-[#0B1F4D] leading-snug mb-3">
                <span className="font-mono tabular-nums text-[#1B3A8C] mr-2">
                  {String(idx + 1).padStart(2, '0')}.
                </span>
                {q.prompt}
              </legend>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {q.options.map((opt) => {
                  const isChosen = userChoice === opt.id;
                  const isRightAnswer = opt.id === q.correctOptionId;

                  let stateStyle =
                    'bg-[#FAF8F3] border-[#D8DDE6] text-[#0B1F4D] hover:border-[#1B3A8C]';
                  if (!submitted && isChosen) {
                    stateStyle = 'bg-[#1B3A8C] border-[#1B3A8C] text-white';
                  } else if (submitted && isRightAnswer) {
                    stateStyle = 'bg-emerald-50 border-emerald-600 text-emerald-950';
                  } else if (submitted && isChosen && !isRightAnswer) {
                    stateStyle = 'bg-rose-50 border-rose-600 text-rose-950';
                  } else if (submitted) {
                    stateStyle = 'bg-[#FAF8F3]/60 border-[#E6E8EC] text-[#64748B]';
                  }

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={submitted}
                      onClick={() => handleSelect(q.id, opt.id)}
                      aria-pressed={isChosen}
                      className={`text-left px-4 py-3 rounded-lg border text-sm font-medium transition-colors min-h-[44px] flex items-center justify-between gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A24B] ${stateStyle}`}
                    >
                      <span>{opt.label}</span>
                      {submitted && isRightAnswer && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" aria-label="Correct option" />
                      )}
                      {submitted && isChosen && !isRightAnswer && (
                        <XCircle className="w-4 h-4 text-rose-700 shrink-0" aria-label="Incorrect selection" />
                      )}
                    </button>
                  );
                })}
              </div>

              {submitted && (
                <div
                  role="status"
                  className={`mt-3 rounded-lg px-4 py-3 text-xs sm:text-sm leading-relaxed border ${
                    !isAnswered
                      ? 'bg-amber-50 border-amber-300 text-amber-950'
                      : isCorrect
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                        : 'bg-rose-50 border-rose-200 text-rose-950'
                  }`}
                >
                  <span className="font-semibold mr-1.5">
                    {!isAnswered ? 'Unanswered:' : isCorrect ? 'Correct:' : 'Review:'}
                  </span>
                  {q.explanation}
                </div>
              )}
            </fieldset>
          );
        })}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <p className="text-xs text-[#52607A]">
            Quiz results support self-study review and do not establish clinical competence.
          </p>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#D8DDE6] bg-white text-sm font-medium text-[#0B1F4D] hover:bg-[#FAF8F3] transition-colors whitespace-nowrap shrink-0 min-h-[40px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A24B]"
            >
              <RotateCcw className="w-4 h-4" />
              Reset Quiz
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              data-pd-primary-action
              disabled={submitted}
              className="px-5 py-2 rounded-lg bg-[#1B3A8C] text-white text-sm font-semibold hover:bg-[#0B1F4D] disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 min-h-[40px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A24B]"
            >
              {submitted ? 'Answers Graded' : 'Check Answers'}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
