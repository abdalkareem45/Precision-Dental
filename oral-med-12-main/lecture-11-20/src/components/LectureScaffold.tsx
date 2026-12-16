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
  const [objectivesOpen, setObjectivesOpen] = useState(false);
  const lectureLabel = String(meta.lectureNumber).replace(/^Lecture\s*/i, '').replace(/^([1-9])/, '0$1').toUpperCase();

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
      className="max-w-[1200px] mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-8"
    >
      {/* Hero Banner */}
      <header className="rounded-2xl border border-[#E6E8EC] dark:border-[#1E3A7A] bg-white dark:bg-[#0B1F4D] p-5 sm:p-7 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-5">
          <div className="space-y-2.5 max-w-3xl">
            <p className="m-0 text-xs font-bold tracking-[0.12em] text-[#C9A24B]">5TH-YEAR CURRICULUM • ORAL MEDICINE • LECTURE {lectureLabel}</p>

            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0B1F4D] dark:text-[#FAF8F3]">
              {meta.title}
            </h1>

            <p className="text-sm sm:text-base text-[#4B5873] dark:text-[#CBD5E1] leading-relaxed">
              {meta.summary}
            </p>
          </div>

          <div className="flex flex-wrap gap-2 shrink-0">
            <button
              type="button"
              onClick={() => jumpTo(`${meta.id}-3d`)}
              className="min-h-[44px] px-4 rounded-xl bg-[#C9A24B] text-[#0B1F4D] text-sm font-bold flex items-center justify-center gap-2 cursor-pointer touch-manipulation hover:bg-[#D9B664]"
            >
              <Layers className="w-4 h-4" />
              <span>Clinical Anatomy &amp; Pathology</span>
            </button>
            <button
              type="button"
              onClick={() => jumpTo(`${meta.id}-2d`)}
              className="min-h-[44px] px-4 rounded-xl border border-[#C9A24B] bg-[#071433] text-[#FAF8F3] text-sm font-bold flex items-center justify-center gap-2 cursor-pointer touch-manipulation hover:bg-[#1B3A8C]"
            >
              <BookOpen className="w-4 h-4 text-[#C9A24B]" />
              <span>Clinical Case &amp; Diagnostic Labs</span>
            </button>
            <button type="button" onClick={() => setObjectivesOpen((open) => !open)} aria-expanded={objectivesOpen} className="min-h-[44px] px-4 rounded-xl border border-[#E6E8EC]/20 bg-[#071433] text-[#FAF8F3] text-sm font-bold flex items-center gap-2 hover:border-[#1B3A8C]">Learning Objectives {objectivesOpen ? '⌃' : '⌄'}</button>
          </div>
        </div>

        {/* Learning Objectives Strip */}
        {objectivesOpen && <div className="mt-5 pt-5 border-t border-[#E6E8EC]/20">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {meta.objectives.map((obj, i) => (
              <div
                key={obj}
                className="rounded-xl bg-[#071433] border border-[#E6E8EC]/16 p-3 text-sm text-[#E6E8EC] leading-relaxed"
              >
                <span className="font-mono-tabular font-bold text-[#C9A24B] mr-1.5">
                  0{i + 1}
                </span>
                {obj}
              </div>
            ))}
          </div>
        </div>}
      </header>

      {/* Clinical Anatomy & Pathology */}
      <div id={`${meta.id}-3d`} className="space-y-6 scroll-mt-24">
        <div className="flex items-baseline justify-between gap-4 border-b border-[#E6E8EC] dark:border-[#1E3A7A] pb-2">
          <h2 className="text-lg sm:text-xl font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
            Clinical Anatomy &amp; Pathology
          </h2>
          <span className="text-xs font-semibold text-[#1B3A8C] dark:text-[#DFB85E]">
            Examine anatomical structures, tissue planes, and pathology models.
          </span>
        </div>
        <div className="space-y-6">{sandboxes3d}</div>
      </div>

      {/* Clinical Case & Diagnostic Labs */}
      <div id={`${meta.id}-2d`} className="space-y-6 scroll-mt-24">
        <div className="flex items-baseline justify-between gap-4 border-b border-[#E6E8EC] dark:border-[#1E3A7A] pb-2">
          <h2 className="text-lg sm:text-xl font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
            Clinical Case &amp; Diagnostic Labs
          </h2>
          <span className="text-xs font-semibold text-[#C9A24B]">
            Explore diagnostic pathways, clinical tables, and interactive scenarios.
          </span>
        </div>
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">{sandboxes2d}</div>
      </div>

      {/* Knowledge Check Section */}
      <section
        id={`${meta.id}-quiz`}
        data-lab-card
        data-quiz-section
        className="quiz-section mx-auto w-full max-w-[1200px] scroll-mt-24 rounded-2xl border border-[#E6E8EC]/16 bg-[#0B1F4D] p-5 sm:p-6 shadow-sm space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-[#E6E8EC]/20 pb-4">
          <div>
            <p className="m-0 text-xs font-bold tracking-[0.12em] text-[#C9A24B]">SELF-ASSESSMENT • LECTURE {lectureLabel} • {answeredCount}/{totalQuestions} ANSWERED</p>
            <h2 className="text-lg font-bold text-[#FAF8F3]">Clinical Concept Check</h2>
            <p className="text-sm text-[#E6E8EC] mt-0.5">{totalQuestions} clinical questions</p>
          </div>
          <div className="flex items-center gap-3">
            {submitted && (
              <span className="font-mono-tabular text-sm font-bold text-[#C9A24B]">
                Score: {score}/{totalQuestions} ({pct}%)
              </span>
            )}
            <button
              type="button"
              onClick={handleResetQuiz}
              className="min-h-[44px] px-3 rounded-xl border border-[#C9A24B] bg-[#071433] text-sm font-bold text-[#C9A24B] flex items-center gap-1.5 cursor-pointer touch-manipulation hover:bg-[#1B3A8C]"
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
                className="rounded-xl border border-[rgba(230,232,236,0.16)] bg-[#071433] p-4 space-y-3"
              >
                <p className="text-sm font-bold text-[#FAF8F3]">
                  <span className="font-mono-tabular text-[#C9A24B] mr-1.5">Q{qIdx + 1}.</span>
                  {q.prompt}
                </p>

                <div className="space-y-2">
                  {q.options.map((opt) => {
                    const selected = picked === opt.id;
                    const optCorrect = opt.id === q.correctOptionId;
                    let cls =
                      'border-[rgba(230,232,236,0.22)] bg-[#071433] text-[#FAF8F3] hover:border-[#1B3A8C] hover:bg-[#1B3A8C]';
                    if (submitted) {
                      if (optCorrect) {
                        cls =
                          'border-[#C9A24B] bg-[#071433] text-[#FAF8F3]';
                      } else if (selected && !optCorrect) {
                        cls =
                          'border-[#D97757] bg-[#2B171B] text-[#F2B69F]';
                      }
                    } else if (selected) {
                      cls =
                        'border-[#C9A24B] bg-[#C9A24B] text-[#0B1F4D] font-bold';
                    }

                    return (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={selected}
                        disabled={submitted}
                        onClick={() => handleSelectOption(q.id, opt.id)}
                        className={`w-full min-w-0 min-h-[44px] px-3.5 py-2.5 rounded-xl border text-left text-sm font-medium transition-colors flex items-center justify-between gap-2 cursor-pointer disabled:cursor-default touch-manipulation ${cls}`}
                      >
                        <span>{opt.text}</span>
                        {submitted && optCorrect && (
                          <CheckCircle2 className="w-4 h-4 text-[#C9A24B] shrink-0" />
                        )}
                        {submitted && selected && !optCorrect && (
                          <XCircle className="w-4 h-4 text-[#D97757] shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {submitted && (
                  <p className="text-sm leading-relaxed pt-1 text-[#E6E8EC]">
                    <span
                      className={`font-bold mr-1 ${
                        isCorrect
                          ? 'text-[#C9A24B]'
                          : 'text-[#D97757]'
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
            <span className="text-sm text-[#E6E8EC]">
              Answered {answeredCount} of {totalQuestions} questions
            </span>
            <button
              type="button"
              disabled={answeredCount < totalQuestions}
              onClick={handleSubmitQuiz}
              className="min-h-[44px] px-5 rounded-xl bg-[#C9A24B] text-[#0B1F4D] text-sm font-bold disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed touch-manipulation"
            >
              Check Answers
            </button>
          </div>
        )}
      </section>

    </article>
  );
}
