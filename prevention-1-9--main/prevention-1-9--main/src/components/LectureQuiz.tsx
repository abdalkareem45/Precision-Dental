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

  useEffect(() => {
    setSelectedAnswers({});
  }, [lectureId]);

  const handleSelectOption = (questionId: string, optionIndex: number) => {
    if (selectedAnswers[questionId] !== undefined) return;
    const next = { ...selectedAnswers, [questionId]: optionIndex };
    setSelectedAnswers(next);
    if (questions.every(q => next[q.id] !== undefined) && onComplete) {
      onComplete();
    }
  };

  const handleResetQuiz = () => {
    setSelectedAnswers({});
  };

  const answeredCount = questions.filter(q => selectedAnswers[q.id] !== undefined).length;
  const score = questions.reduce(
    (acc, q) => acc + (selectedAnswers[q.id] === q.correctIndex ? 1 : 0),
    0
  );
  const scorePct = questions.length > 0 ? Math.round((score / questions.length) * 100) : 0;

  return (
    <section
      aria-label="Board Exam Knowledge Check"
      className="rounded-2xl border border-[#E6E8EC] dark:border-[#C9A24B]/30 bg-white dark:bg-[#162E6E] p-5 sm:p-6 shadow-sm"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#E6E8EC] dark:border-white/15 gap-3">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#1B3A8C] dark:text-[#DFBE72] block">
            Board Exam Knowledge Check
          </span>
          <h2 className="text-base sm:text-lg font-bold text-[#0B1F4D] dark:text-white flex items-center gap-2 mt-0.5">
            <HelpCircle className="w-5 h-5 text-[#C9A24B]" aria-hidden="true" />
            <span>Lecture {lectureId}: {lectureTitle} ({answeredCount}/{questions.length} Answered)</span>
          </h2>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-2 bg-[#FAF8F3] dark:bg-[#102563] px-3.5 py-1.5 rounded-xl border border-[#C9A24B]/50">
            <Award className="w-4 h-4 text-[#C9A24B]" aria-hidden="true" />
            <span className="text-xs font-bold text-[#0B1F4D] dark:text-[#DFBE72]" aria-live="polite">
              Score: {score} / {questions.length} ({scorePct}%)
            </span>
          </div>
          <button
            type="button"
            onClick={handleResetQuiz}
            className="inline-flex min-h-[38px] items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#E6E8EC] dark:border-white/15 bg-[#FAF8F3] dark:bg-[#102563] text-xs font-semibold text-[#0B1F4D] dark:text-white hover:border-[#C9A24B] transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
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
            <fieldset key={q.id} className="p-4 rounded-xl bg-[#FAF8F3] dark:bg-[#102563] border border-[#E6E8EC] dark:border-white/15 space-y-3">
              <legend className="flex items-start gap-2.5 px-1">
                <span className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-[#0B1F4D] text-[#C9A24B] text-xs font-bold shrink-0">
                  {qIndex + 1}
                </span>
                <span className="font-bold text-xs sm:text-sm text-[#0B1F4D] dark:text-white leading-snug">
                  {q.question}
                </span>
              </legend>

              {/* Options */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                {q.options.map((opt, oIndex) => {
                  const isSelected = userChoice === oIndex;
                  const isAnswerCorrect = oIndex === q.correctIndex;

                  let btnStyle = 'bg-white dark:bg-[#162E6E] text-slate-700 dark:text-[#E6E8EC] hover:border-[#1B3A8C] dark:hover:border-[#C9A24B] border-[#E6E8EC] dark:border-white/15';

                  if (isAnswered) {
                    if (isAnswerCorrect) {
                      btnStyle = 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-950 dark:text-emerald-100 border-emerald-500 font-bold';
                    } else if (isSelected && !isCorrect) {
                      btnStyle = 'bg-rose-50 dark:bg-rose-950/60 text-rose-950 dark:text-rose-100 border-rose-500';
                    } else {
                      btnStyle = 'bg-white/60 dark:bg-[#162E6E]/50 text-slate-400 dark:text-[#E6E8EC]/55 border-slate-200 dark:border-white/10';
                    }
                  }

                  return (
                    <button
                      key={oIndex}
                      type="button"
                      onClick={() => handleSelectOption(q.id, oIndex)}
                      disabled={isAnswered}
                      className={`p-3 rounded-xl border text-left text-xs transition-all flex items-start justify-between gap-2 min-h-[44px] ${btnStyle}`}
                    >
                      <span className="flex items-start gap-2">
                        <span className="font-bold opacity-75 shrink-0">
                          {String.fromCharCode(65 + oIndex)}.
                        </span>
                        <span className="leading-snug">{opt}</span>
                      </span>
                      {isAnswered && isAnswerCorrect && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-300 shrink-0 mt-0.5" aria-hidden="true" />
                      )}
                      {isAnswered && isSelected && !isCorrect && (
                        <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-300 shrink-0 mt-0.5" aria-hidden="true" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Immediate Explanatory Feedback in Gold-Bordered Box */}
              {isAnswered && (
                <div className="p-3.5 rounded-xl border-2 border-[#C9A24B] bg-white dark:bg-[#0B1F4D] text-xs leading-relaxed text-[#0B1F4D] dark:text-[#E6E8EC] flex items-start gap-2.5 shadow-xs">
                  {isCorrect ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-300 shrink-0 mt-0.5" aria-hidden="true" />
                  ) : (
                    <XCircle className="w-4 h-4 text-[#C9A24B] shrink-0 mt-0.5" aria-hidden="true" />
                  )}
                  <div>
                    <strong className={`font-bold block mb-0.5 ${isCorrect ? 'text-emerald-700 dark:text-emerald-300' : 'text-[#9A7624] dark:text-[#DFBE72]'}`}>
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
    </section>
  );
};
