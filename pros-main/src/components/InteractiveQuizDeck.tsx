import { useState } from 'react';
import { CheckCircle2, HelpCircle, RotateCcw, XCircle } from 'lucide-react';
import { QuizQuestion } from '../types/lecture';
import { sanitizeStudentFacingCopy } from '../utils/student-facing-copy';

interface InteractiveQuizDeckProps {
  lectureTitle: string;
  lectureNumber: number;
  questions: QuizQuestion[];
  onCompleted?: (score: number, total: number) => void;
}

export function InteractiveQuizDeck({
  lectureTitle,
  lectureNumber,
  questions,
  onCompleted,
}: InteractiveQuizDeckProps) {
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [checkedQuestions, setCheckedQuestions] = useState<Record<string, boolean>>({});
  const [submittedAll, setSubmittedAll] = useState(false);

  const answeredCount = Object.keys(selectedAnswers).length;
  const correctCount = questions.reduce(
    (acc, q) => (selectedAnswers[q.id] === q.correctOptionId ? acc + 1 : acc),
    0
  );

  const handleSelect = (qId: string, optId: string) => {
    if (checkedQuestions[qId] || submittedAll) return;
    setSelectedAnswers((prev) => ({ ...prev, [qId]: optId }));
  };

  const handleCheckOne = (qId: string) => {
    if (!selectedAnswers[qId]) return;
    setCheckedQuestions((prev) => ({ ...prev, [qId]: true }));
  };

  const handleSubmitAll = () => {
    const allChecked: Record<string, boolean> = {};
    questions.forEach((q) => {
      allChecked[q.id] = true;
    });
    setCheckedQuestions(allChecked);
    setSubmittedAll(true);
    onCompleted?.(correctCount, questions.length);
  };

  const handleReset = () => {
    setSelectedAnswers({});
    setCheckedQuestions({});
    setSubmittedAll(false);
  };

  const percent = questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 0;

  return (
    <section
      aria-label="Clinical Concept Check"
      data-lecture-title={sanitizeStudentFacingCopy(lectureTitle)}
      className="rounded-2xl border border-[#D5DBE6] dark:border-[#C9A24B]/25 bg-white dark:bg-[#0D1B3E] shadow-sm overflow-hidden"
    >
      <div className="px-4 sm:px-5 py-3.5 border-b border-[#E6E8EC] dark:border-[#C9A24B]/20 bg-[#FAF8F3] dark:bg-[#0A1635] flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#1B3A8C] dark:text-[#D8B259]">
            <HelpCircle className="w-3.5 h-3.5" />
            <span>SELF-ASSESSMENT • LECTURE {String(lectureNumber).padStart(2, '0')} • {answeredCount}/{questions.length} ANSWERED</span>
          </div>
          <h3 className="text-base sm:text-lg font-bold text-[#0B1F4D] dark:text-[#FAF8F3] mt-0.5">
            Clinical Concept Check
          </h3>
        </div>

        <div className="flex items-center gap-3">
          <div
            aria-live="polite"
            className="font-mono-tabular text-xs sm:text-sm font-semibold text-[#0B1F4D] dark:text-[#FAF8F3] px-3 py-1.5 rounded-lg bg-[#E6E8EC]/80 dark:bg-[#132552]"
          >
            {submittedAll
              ? `Score: ${correctCount}/${questions.length} (${percent}%)`
              : `${answeredCount}/${questions.length} selected`}
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 bg-[#E6E8EC]/80 hover:bg-[#D5DBE6] text-[#0B1F4D] dark:bg-[#132552] dark:text-[#FAF8F3] dark:hover:bg-[#1E3672] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Quiz</span>
          </button>
        </div>
      </div>

      <div className="p-4 sm:p-5 space-y-5">
        {questions.map((q, idx) => {
          const picked = selectedAnswers[q.id];
          const isRevealed = Boolean(checkedQuestions[q.id] || submittedAll);
          const isCorrect = picked === q.correctOptionId;

          return (
            <div
              key={q.id}
              className="p-4 rounded-xl border border-[#E6E8EC] dark:border-[#C9A24B]/20 bg-[#FAF8F3]/60 dark:bg-[#0A1635]/60 space-y-3"
            >
              <div className="flex items-start justify-between gap-3">
                <p className="text-sm sm:text-base font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">
                  <span className="font-mono-tabular text-[#1B3A8C] dark:text-[#D8B259] mr-2">
                    Q{idx + 1}.
                  </span>
                  {sanitizeStudentFacingCopy(q.prompt)}
                </p>
                {!isRevealed && picked && (
                  <button
                    type="button"
                    onClick={() => handleCheckOne(q.id)}
                    className="shrink-0 min-h-[36px] px-3 py-1 rounded-lg text-xs font-semibold bg-[#1B3A8C] text-white hover:bg-[#142c6b] dark:bg-[#C9A24B] dark:text-[#060F26] cursor-pointer"
                  >
                    Check
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {q.options.map((opt) => {
                  const isPicked = picked === opt.id;
                  const isRightOpt = opt.id === q.correctOptionId;

                  let stateClasses =
                    'border-[#D5DBE6] dark:border-[#C9A24B]/20 bg-white dark:bg-[#0D1B3E] text-[#0B1F4D] dark:text-[#FAF8F3] hover:border-[#1B3A8C] dark:hover:border-[#D8B259]';

                  if (isRevealed) {
                    if (isRightOpt) {
                      stateClasses =
                        'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-950 dark:text-emerald-200';
                    } else if (isPicked && !isRightOpt) {
                      stateClasses =
                        'border-rose-600 bg-rose-50 dark:bg-rose-950/50 text-rose-950 dark:text-rose-200';
                    } else {
                      stateClasses =
                        'border-[#E6E8EC] dark:border-[#C9A24B]/15 bg-white/60 dark:bg-[#0D1B3E]/50 text-[#3C4D70] dark:text-[#B9C4DC] opacity-75';
                    }
                  } else if (isPicked) {
                    stateClasses =
                      'border-[#1B3A8C] dark:border-[#D8B259] bg-[#1B3A8C]/10 dark:bg-[#C9A24B]/15 text-[#0B1F4D] dark:text-[#FAF8F3] font-semibold';
                  }

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={isRevealed}
                      aria-pressed={isPicked}
                      onClick={() => handleSelect(q.id, opt.id)}
                      className={`min-h-[44px] px-3.5 py-2.5 rounded-xl border text-left text-xs sm:text-sm flex items-center justify-between gap-2 transition-colors ${
                        isRevealed ? 'cursor-default' : 'cursor-pointer'
                      } ${stateClasses}`}
                    >
                      <span>{sanitizeStudentFacingCopy(opt.text)}</span>
                      {isRevealed && isRightOpt && (
                        <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      )}
                      {isRevealed && isPicked && !isRightOpt && (
                        <XCircle className="w-4 h-4 shrink-0 text-rose-600 dark:text-rose-400" />
                      )}
                    </button>
                  );
                })}
              </div>

              {isRevealed && (
                <div
                  className={`p-3 rounded-lg text-xs sm:text-sm ${
                    isCorrect
                      ? 'bg-emerald-50/90 dark:bg-emerald-950/35 text-emerald-950 dark:text-emerald-100'
                      : 'bg-amber-50/90 dark:bg-amber-950/35 text-amber-950 dark:text-amber-100'
                  }`}
                >
                  <p className="font-semibold">
                    {!picked
                      ? 'Unanswered — Correct option highlighted above.'
                      : isCorrect
                      ? 'Correct.'
                      : 'Review reasoning:'}{' '}
                    <span className="font-normal">{sanitizeStudentFacingCopy(q.explanation)}</span>
                  </p>
                </div>
              )}
            </div>
          );
        })}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <p className="text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
            Quiz results support self-study review and do not establish clinical competence.
          </p>
          <button
            type="button"
            onClick={handleSubmitAll}
            className="min-h-[44px] px-5 py-2.5 rounded-xl font-semibold text-sm bg-[#1B3A8C] text-white hover:bg-[#142c6b] dark:bg-[#C9A24B] dark:text-[#060F26] dark:hover:bg-[#d7b564] cursor-pointer transition-colors"
          >
            Check Answers
          </button>
        </div>
      </div>
    </section>
  );
}
