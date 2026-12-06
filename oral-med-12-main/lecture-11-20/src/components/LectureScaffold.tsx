import { useState, type ReactNode } from 'react';
import { BookOpen, CheckCircle2, HelpCircle, Layers, RotateCcw, XCircle } from 'lucide-react';
import type { LectureMeta } from '../types/lecture';

interface LectureScaffoldProps {
  meta: LectureMeta;
  sandboxes3d: ReactNode;
  sandboxes2d: ReactNode;
  onQuizCompleted: (lectureId: string) => void;
}

export function LectureScaffold({
  meta,
  sandboxes3d,
  sandboxes2d,
  onQuizCompleted,
}: LectureScaffoldProps) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const answeredCount = Object.keys(answers).length;
  const totalQuestions = meta.quiz.length;
  const score = meta.quiz.reduce(
    (acc, q) => (answers[q.id] === q.correctOptionId ? acc + 1 : acc),
    0
  );
  const pct = totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0;

  const handleSelectOption = (qId: string, optId: string) => {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [qId]: optId }));
  };

  const handleSubmitQuiz = () => {
    if (answeredCount < totalQuestions) return;
    setSubmitted(true);
    onQuizCompleted(meta.id);
  };

  const handleResetQuiz = () => {
    setAnswers({});
    setSubmitted(false);
  };

  const jumpTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <article
      id={`panel-${meta.id}`}
      role="tabpanel"
      aria-labelledby={`tab-${meta.id}`}
      className="max-w-[1440px] mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-8"
    >
      {/* Hero Banner */}
      <header className="rounded-2xl border border-[#E6E8EC] dark:border-[#1E3A7A] bg-white dark:bg-[#0B1F4D] p-5 sm:p-7 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-5">
          <div className="space-y-2.5 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#1B3A8C] dark:text-[#DFB85E]">
              <span className="font-mono-tabular uppercase tracking-wider">{meta.lectureNumber}</span>
              <span aria-hidden="true" className="text-[#C9A24B]">·</span>
              <span>{meta.lecturer}</span>
              <span aria-hidden="true" className="text-[#C9A24B]">·</span>
              <span className="text-[#4B5873] dark:text-[#A9B8D8] font-normal">
                Source: {meta.sourceFile}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0B1F4D] dark:text-[#FAF8F3]">
              {meta.title}
            </h1>

            <p className="text-sm sm:text-base text-[#4B5873] dark:text-[#CBD5E1] leading-relaxed">
              {meta.summary}
            </p>
          </div>

          {/* Quick Jump Controls */}
          <div className="flex flex-wrap lg:flex-col gap-2 shrink-0">
            <button
              type="button"
              onClick={() => jumpTo(`${meta.id}-3d`)}
              className="min-h-[44px] px-4 rounded-xl bg-[#1B3A8C] text-[#FAF8F3] text-xs font-bold flex items-center justify-center gap-2 cursor-pointer touch-manipulation hover:opacity-90"
            >
              <Layers className="w-4 h-4 text-[#DFB85E]" />
              <span>3D Sandboxes (2)</span>
            </button>
            <button
              type="button"
              onClick={() => jumpTo(`${meta.id}-2d`)}
              className="min-h-[44px] px-4 rounded-xl border border-[#C9A24B] bg-[#FAF8F3] dark:bg-[#071330] text-[#0B1F4D] dark:text-[#FAF8F3] text-xs font-bold flex items-center justify-center gap-2 cursor-pointer touch-manipulation hover:bg-[#C9A24B]/15"
            >
              <BookOpen className="w-4 h-4 text-[#C9A24B]" />
              <span>2D Interactive Labs (4)</span>
            </button>
            <button
              type="button"
              onClick={() => jumpTo(`${meta.id}-quiz`)}
              className="min-h-[44px] px-4 rounded-xl border border-[#E6E8EC] dark:border-[#1E3A7A] text-[#0F1B33] dark:text-[#E2E8F0] text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer touch-manipulation hover:border-[#C9A24B]"
            >
              <HelpCircle className="w-4 h-4 text-[#C9A24B]" />
              <span>Knowledge Check</span>
            </button>
          </div>
        </div>

        {/* Learning Objectives Strip */}
        <div className="mt-5 pt-5 border-t border-[#E6E8EC] dark:border-[#1E3A7A]">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#1B3A8C] dark:text-[#DFB85E] mb-3">
            Learning Objectives
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {meta.objectives.map((obj, i) => (
              <div
                key={obj}
                className="rounded-xl bg-[#FAF8F3] dark:bg-[#071330] border border-[#E6E8EC] dark:border-[#1E3A7A] p-3 text-xs text-[#0F1B33] dark:text-[#E2E8F0] leading-relaxed"
              >
                <span className="font-mono-tabular font-bold text-[#C9A24B] mr-1.5">
                  0{i + 1}
                </span>
                {obj}
              </div>
            ))}
          </div>
        </div>
      </header>

      {/* 3D Interactive Sandboxes Section */}
      <div id={`${meta.id}-3d`} className="space-y-6 scroll-mt-24">
        <div className="flex items-baseline justify-between gap-4 border-b border-[#E6E8EC] dark:border-[#1E3A7A] pb-2">
          <h2 className="text-lg sm:text-xl font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
            3D Spatial Sandboxes
          </h2>
          <span className="text-xs font-semibold text-[#1B3A8C] dark:text-[#DFB85E]">
            Interactive WebGL Models · Rotate &amp; Inspect
          </span>
        </div>
        <div className="space-y-6">{sandboxes3d}</div>
      </div>

      {/* 2D Interactive Sandboxes Section */}
      <div id={`${meta.id}-2d`} className="space-y-6 scroll-mt-24">
        <div className="flex items-baseline justify-between gap-4 border-b border-[#E6E8EC] dark:border-[#1E3A7A] pb-2">
          <h2 className="text-lg sm:text-xl font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
            2D Interactive Clinical Labs
          </h2>
          <span className="text-xs font-semibold text-[#C9A24B]">
            Visual Explorers · Simulators · Decision Trees
          </span>
        </div>
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">{sandboxes2d}</div>
      </div>

      {/* Knowledge Check Section */}
      <section
        id={`${meta.id}-quiz`}
        className="scroll-mt-24 rounded-2xl border border-[#E6E8EC] dark:border-[#1E3A7A] bg-white dark:bg-[#0B1F4D] p-5 sm:p-6 shadow-sm space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-[#E6E8EC] dark:border-[#1E3A7A] pb-4">
          <div>
            <h2 className="text-lg font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
              Lecture Knowledge Check
            </h2>
            <p className="text-xs text-[#4B5873] dark:text-[#CBD5E1] mt-0.5">
              Self-assessment for concept reinforcement only (does not replace clinical supervision).
            </p>
          </div>
          <div className="flex items-center gap-3">
            {submitted && (
              <span className="font-mono-tabular text-sm font-bold text-[#1B3A8C] dark:text-[#DFB85E]">
                Score: {score}/{totalQuestions} ({pct}%)
              </span>
            )}
            <button
              type="button"
              onClick={handleResetQuiz}
              className="min-h-[40px] px-3 rounded-xl border border-[#E6E8EC] dark:border-[#1E3A7A] text-xs font-semibold text-[#0F1B33] dark:text-[#FAF8F3] flex items-center gap-1.5 cursor-pointer touch-manipulation hover:border-[#C9A24B]"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#C9A24B]" />
              <span>Reset Quiz</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {meta.quiz.map((q, qIdx) => {
            const picked = answers[q.id];
            const isCorrect = picked === q.correctOptionId;
            return (
              <div
                key={q.id}
                className="rounded-xl border border-[#E6E8EC] dark:border-[#1E3A7A] bg-[#FAF8F3] dark:bg-[#071330] p-4 space-y-3"
              >
                <p className="text-sm font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
                  <span className="font-mono-tabular text-[#C9A24B] mr-1.5">Q{qIdx + 1}.</span>
                  {q.prompt}
                </p>

                <div className="space-y-2">
                  {q.options.map((opt) => {
                    const selected = picked === opt.id;
                    const optCorrect = opt.id === q.correctOptionId;
                    let cls =
                      'border-[#E6E8EC] dark:border-[#1E3A7A] bg-white dark:bg-[#0B1F4D] text-[#0F1B33] dark:text-[#E2E8F0]';
                    if (submitted) {
                      if (optCorrect) {
                        cls =
                          'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200';
                      } else if (selected && !optCorrect) {
                        cls =
                          'border-rose-600 bg-rose-50 dark:bg-rose-950/50 text-rose-900 dark:text-rose-200';
                      }
                    } else if (selected) {
                      cls =
                        'border-[#1B3A8C] dark:border-[#C9A24B] bg-[#1B3A8C]/10 dark:bg-[#C9A24B]/20 text-[#0B1F4D] dark:text-[#FAF8F3]';
                    }

                    return (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={submitted}
                        onClick={() => handleSelectOption(q.id, opt.id)}
                        className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border text-left text-xs sm:text-[13px] font-medium transition-colors flex items-center justify-between gap-2 cursor-pointer disabled:cursor-default touch-manipulation ${cls}`}
                      >
                        <span>{opt.text}</span>
                        {submitted && optCorrect && (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        )}
                        {submitted && selected && !optCorrect && (
                          <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {submitted && (
                  <p className="text-xs leading-relaxed pt-1 text-[#4B5873] dark:text-[#CBD5E1]">
                    <span
                      className={`font-bold mr-1 ${
                        isCorrect
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-rose-700 dark:text-rose-400'
                      }`}
                    >
                      {isCorrect ? 'Correct:' : 'Review:'}
                    </span>
                    {q.explanation}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        {!submitted && (
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <span className="text-xs text-[#4B5873] dark:text-[#CBD5E1]">
              Answered {answeredCount} of {totalQuestions} questions
            </span>
            <button
              type="button"
              disabled={answeredCount < totalQuestions}
              onClick={handleSubmitQuiz}
              className="min-h-[44px] px-5 rounded-xl bg-[#1B3A8C] text-[#FAF8F3] text-xs font-bold disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed touch-manipulation"
            >
              Check Answers
            </button>
          </div>
        )}
      </section>

      {/* References & Clinical Limitations Footer */}
      <footer className="rounded-2xl border border-[#E6E8EC] dark:border-[#1E3A7A] bg-white dark:bg-[#0B1F4D] p-5 text-xs text-[#4B5873] dark:text-[#CBD5E1] space-y-2">
        <div className="font-bold text-[#0B1F4D] dark:text-[#FAF8F3] uppercase tracking-wider">
          References &amp; Educational Limitations
        </div>
        <ul className="list-disc pl-5 space-y-1">
          {meta.references.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ul>
        {meta.limitationsNote && (
          <p className="pt-1 text-[#1B3A8C] dark:text-[#DFB85E] font-medium">
            Source Note: {meta.limitationsNote}
          </p>
        )}
        <p className="pt-1">
          Educational models simplify anatomical geometry and disease timelines for learning. Verify
          clinical diagnosis, laboratory cutoffs, and prescriptions with qualified faculty.
        </p>
      </footer>
    </article>
  );
}
