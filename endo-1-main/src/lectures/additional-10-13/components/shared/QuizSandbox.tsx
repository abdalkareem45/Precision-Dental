import React, { useState } from 'react';
import { CheckCircle2, XCircle, RotateCcw, ArrowRight } from 'lucide-react';
import type { QuizQuestion } from '../../types/lecture';

interface QuizSandboxProps {
  questions: QuizQuestion[];
  title?: string;
}

export const QuizSandbox: React.FC<QuizSandboxProps> = ({
  questions,
  title = 'Knowledge Check',
}) => {
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [submittedIds, setSubmittedIds] = useState<Record<string, boolean>>({});
  const [activeIndex, setActiveIndex] = useState(0);

  if (questions.length === 0) return null;

  const safeIndex = Math.min(activeIndex, questions.length - 1);
  const currentQuestion = questions[safeIndex];
  const selectedId = selectedAnswers[currentQuestion.id];
  const isSubmitted = Boolean(submittedIds[currentQuestion.id]);
  const isCorrect = selectedId === currentQuestion.correctOptionId;

  const totalSubmitted = questions.filter((q) => Boolean(submittedIds[q.id])).length;
  const totalCorrect = questions.filter(
    (q) => submittedIds[q.id] && selectedAnswers[q.id] === q.correctOptionId
  ).length;
  const scorePct = totalSubmitted > 0 ? Math.round((totalCorrect / questions.length) * 100) : 0;
  const allCompleted = totalSubmitted === questions.length;

  const handleSelect = (optionId: string) => {
    if (isSubmitted) return;
    setSelectedAnswers((prev) => ({ ...prev, [currentQuestion.id]: optionId }));
  };

  const handleCheck = () => {
    if (!selectedId || isSubmitted) return;
    setSubmittedIds((prev) => ({ ...prev, [currentQuestion.id]: true }));
  };

  const handleReset = () => {
    setSelectedAnswers({});
    setSubmittedIds({});
    setActiveIndex(0);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E6E8EC] dark:border-[#162D66]">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">{title}</span>
          <span className="text-xs text-[#475569] dark:text-[#CBD5E1] font-mono-tabular">
            Question {safeIndex + 1} of {questions.length} · Score {totalCorrect}/{questions.length} ({scorePct}%)
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {questions.map((q, idx) => {
            const done = Boolean(submittedIds[q.id]);
            const right = done && selectedAnswers[q.id] === q.correctOptionId;
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`Go to question ${idx + 1}`}
                aria-current={idx === safeIndex ? 'step' : undefined}
                className={`w-9 h-9 rounded-md text-xs font-bold font-mono-tabular transition-colors cursor-pointer ${
                  idx === safeIndex
                    ? 'bg-[#1B3A8C] text-[#FAF8F3] dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                    : done
                    ? right
                      ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200 border border-emerald-400'
                      : 'bg-rose-100 text-rose-900 dark:bg-rose-950 dark:text-rose-200 border border-rose-400'
                    : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132963] dark:text-[#E6E8EC]'
                }`}
              >
                {idx + 1}
              </button>
            );
          })}
          <button
            type="button"
            onClick={handleReset}
            className="ml-1 inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-semibold border border-[#D4D7DF] dark:border-[#1E3A7A] text-[#0B1F4D] dark:text-[#FAF8F3] hover:bg-[#E6E8EC] dark:hover:bg-[#143072] transition-colors whitespace-nowrap shrink-0 min-h-[36px] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Reset Quiz</span>
          </button>
        </div>
      </div>

      <div>
        <p className="text-base font-semibold text-[#0B1F4D] dark:text-[#FAF8F3] leading-relaxed mb-4">
          {currentQuestion.prompt}
        </p>

        <div className="grid gap-2.5">
          {currentQuestion.options.map((opt) => {
            const isChosen = selectedId === opt.id;
            const isAnswerKey = opt.id === currentQuestion.correctOptionId;
            let stateClasses =
              'border-[#D4D7DF] dark:border-[#1E3A7A] bg-[#FAF8F3] dark:bg-[#08173A] hover:border-[#1B3A8C] dark:hover:border-[#C9A24B] text-[#0B1F4D] dark:text-[#FAF8F3]';

            if (isSubmitted) {
              if (isAnswerKey) {
                stateClasses =
                  'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-950 dark:text-emerald-100';
              } else if (isChosen && !isAnswerKey) {
                stateClasses =
                  'border-rose-600 bg-rose-50 dark:bg-rose-950/60 text-rose-950 dark:text-rose-100';
              } else {
                stateClasses =
                  'border-[#E6E8EC] dark:border-[#162D66] bg-[#FAF8F3]/60 dark:bg-[#08173A]/60 text-[#64748B] dark:text-[#94A3B8]';
              }
            } else if (isChosen) {
              stateClasses =
                'border-[#1B3A8C] dark:border-[#C9A24B] bg-[#1B3A8C]/8 dark:bg-[#C9A24B]/15 text-[#0B1F4D] dark:text-[#FAF8F3]';
            }

            return (
              <button
                key={opt.id}
                type="button"
                disabled={isSubmitted}
                aria-pressed={isChosen}
                onClick={() => handleSelect(opt.id)}
                className={`w-full text-left px-4 py-3 rounded-lg border text-sm font-medium transition-colors flex items-center justify-between gap-3 min-h-[46px] cursor-pointer disabled:cursor-default ${stateClasses}`}
              >
                <span>{opt.text}</span>
                {isSubmitted && isAnswerKey && (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 dark:text-emerald-300 shrink-0">
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    <span>Correct</span>
                  </span>
                )}
                {isSubmitted && isChosen && !isAnswerKey && (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-rose-700 dark:text-rose-300 shrink-0">
                    <XCircle className="w-4 h-4" aria-hidden="true" />
                    <span>Incorrect</span>
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <div className="flex items-center gap-3">
          <button
            type="button"
            disabled={!selectedId || isSubmitted}
            onClick={handleCheck}
            className="px-4 py-2.5 rounded-lg text-sm font-semibold bg-[#1B3A8C] text-[#FAF8F3] dark:bg-[#C9A24B] dark:text-[#0B1F4D] disabled:opacity-45 hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 min-h-[42px] cursor-pointer disabled:cursor-not-allowed"
          >
            Check Answer
          </button>
          {safeIndex < questions.length - 1 && (
            <button
              type="button"
              onClick={() => setActiveIndex((i) => Math.min(questions.length - 1, i + 1))}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-sm font-semibold border border-[#D4D7DF] dark:border-[#1E3A7A] text-[#0B1F4D] dark:text-[#FAF8F3] hover:bg-[#E6E8EC] dark:hover:bg-[#143072] transition-colors whitespace-nowrap shrink-0 min-h-[42px] cursor-pointer"
            >
              <span>Next Question</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <p className="text-xs text-[#475569] dark:text-[#CBD5E1]">
          Educational self-check only — does not establish clinical competence.
        </p>
      </div>

      {isSubmitted && (
        <div
          aria-live="polite"
          className={`p-4 rounded-lg border text-sm leading-relaxed ${
            isCorrect
              ? 'border-emerald-300 bg-emerald-50/70 text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-100'
              : 'border-amber-300 bg-amber-50/70 text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-100'
          }`}
        >
          <span className="font-bold block mb-1">
            {isCorrect ? 'Correct Reasoning:' : 'Clinical Rationale:'}
          </span>
          {currentQuestion.explanation}
        </div>
      )}

      {allCompleted && (
        <div className="p-3.5 rounded-lg border border-[#1B3A8C]/30 dark:border-[#C9A24B]/40 bg-white dark:bg-[#0B1F4D] flex flex-wrap items-center justify-between gap-3 text-xs">
          <span className="font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
            Completed all {questions.length} questions — Final Score: {totalCorrect}/{questions.length} ({scorePct}%)
          </span>
          <button
            type="button"
            onClick={handleReset}
            className="px-3 py-1.5 rounded-md font-semibold bg-[#1B3A8C] text-[#FAF8F3] dark:bg-[#C9A24B] dark:text-[#0B1F4D] cursor-pointer"
          >
            Retry Quiz
          </button>
        </div>
      )}
    </div>
  );
};
