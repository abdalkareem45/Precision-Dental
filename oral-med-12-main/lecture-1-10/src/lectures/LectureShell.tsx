import { useEffect, useState } from 'react';
import { Box, CheckCircle2, ChevronDown, ChevronUp, Layers, RotateCcw, ShieldAlert } from 'lucide-react';
import type { LectureMetadata } from '../types/lecture';
import { getLecture3DSandboxes } from '../components/three/scenes';
import { ThreeViewport } from '../components/three/ThreeViewport';
import { Lec01Sandboxes } from './Lec01Sandboxes';
import { Lec02Sandboxes } from './Lec02Sandboxes';
import { Lec03Sandboxes } from './Lec03Sandboxes';
import { Lec04Sandboxes } from './Lec04Sandboxes';
import { Lec05Sandboxes } from './Lec05Sandboxes';
import { Lec06Sandboxes } from './Lec06Sandboxes';
import { Lec07Sandboxes } from './Lec07Sandboxes';
import { Lec08Sandboxes } from './Lec08Sandboxes';
import { Lec09Sandboxes } from './Lec09Sandboxes';
import { Lec10Sandboxes } from './Lec10Sandboxes';

interface LectureShellProps {
  lecture: LectureMetadata;
  isDark: boolean;
  exploredMap: Record<string, boolean>;
  onInteractSandbox: (sandboxId: string) => void;
  onSaveQuizScore: (lectureId: number, correct: number, total: number) => void;
}

export function LectureShell({
  lecture,
  isDark,
  exploredMap,
  onInteractSandbox,
  onSaveQuizScore,
}: LectureShellProps) {
  const [active3DIdx, setActive3DIdx] = useState<0 | 1>(0);
  const [objectivesOpen, setObjectivesOpen] = useState(false);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  // Reset local quiz and default to first 3D lab when changing lecture tabs
  useEffect(() => {
    setActive3DIdx(0);
    setObjectivesOpen(false);
    setAnswers({});
    setSubmitted(false);
  }, [lecture.id]);

  const sandboxes3D = getLecture3DSandboxes(lecture.id);
  const active3DConfig = sandboxes3D[active3DIdx];

  const render2DSandboxes = () => {
    switch (lecture.id) {
      case 1:
        return <Lec01Sandboxes onInteract={onInteractSandbox} />;
      case 2:
        return <Lec02Sandboxes onInteract={onInteractSandbox} />;
      case 3:
        return <Lec03Sandboxes onInteract={onInteractSandbox} />;
      case 4:
        return <Lec04Sandboxes onInteract={onInteractSandbox} />;
      case 5:
        return <Lec05Sandboxes onInteract={onInteractSandbox} />;
      case 6:
        return <Lec06Sandboxes onInteract={onInteractSandbox} />;
      case 7:
        return <Lec07Sandboxes onInteract={onInteractSandbox} />;
      case 8:
        return <Lec08Sandboxes onInteract={onInteractSandbox} />;
      case 9:
        return <Lec09Sandboxes onInteract={onInteractSandbox} />;
      case 10:
      default:
        return <Lec10Sandboxes onInteract={onInteractSandbox} />;
    }
  };

  const correctCount = lecture.quiz.reduce(
    (sum, q) => sum + (answers[q.id] === q.correctOptionId ? 1 : 0),
    0,
  );

  const handleSubmitQuiz = () => {
    setSubmitted(true);
    onSaveQuizScore(lecture.id, correctCount, lecture.quiz.length);
  };

  const handleResetQuiz = () => {
    setAnswers({});
    setSubmitted(false);
  };

  return (
    <main className="max-w-[1440px] mx-auto px-3 sm:px-6 py-5 sm:py-7 space-y-8">
      {/* Compact Lecture Header & Learning Objectives */}
      <section className="rounded-2xl border border-[#E6E8EC] dark:border-[#1B2B4B] bg-white dark:bg-[#0D1B3A] p-4 sm:p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5 min-w-0 flex-1">
            <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#C9A24B]">
              {lecture.code} · {lecture.lecturer} · {lecture.sourcePdf}
            </div>
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight text-[#0B1F4D] dark:text-[#FAF8F3]">
              {lecture.title}
            </h1>
            <p className="text-xs sm:text-sm font-medium text-[#0B1F4D]/70 dark:text-[#E6E8EC]/70">
              {lecture.focusArea}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setObjectivesOpen((v) => !v)}
            aria-expanded={objectivesOpen}
            className="min-h-[40px] px-3.5 py-2 rounded-xl border border-[#E6E8EC] dark:border-[#243B6B] bg-[#FAF8F3] dark:bg-[#13254D] text-xs font-bold text-[#0B1F4D] dark:text-[#FAF8F3] inline-flex items-center gap-1.5 hover:border-[#1B3A8C] dark:hover:border-[#C9A24B] cursor-pointer shrink-0"
          >
            <span>Learning Objectives ({lecture.objectives.length})</span>
            {objectivesOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>

        {objectivesOpen && (
          <ul className="mt-4 pt-4 border-t border-[#E6E8EC] dark:border-[#1B2B4B] grid grid-cols-1 md:grid-cols-3 gap-3">
            {lecture.objectives.map((obj, idx) => (
              <li
                key={obj}
                className="rounded-xl bg-[#FAF8F3] dark:bg-[#13254D] p-3 border border-[#E6E8EC] dark:border-[#243B6B] text-xs text-[#0B1F4D] dark:text-[#FAF8F3] leading-relaxed"
              >
                <span className="font-mono-num font-bold text-[#1B3A8C] dark:text-[#C9A24B] mr-1.5">
                  0{idx + 1}.
                </span>
                {obj}
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Section 1: 3D Interactive Sandboxes Studio (2 per lecture, single active WebGL canvas for iPad stability) */}
      <section id="labs-3d" className="space-y-4 scroll-mt-24">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Box className="w-5 h-5 text-[#1B3A8C] dark:text-[#C9A24B]" />
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-[#0B1F4D] dark:text-[#FAF8F3]">
                3D Interactive Anatomy & Pathology Sandboxes
              </h2>
              <p className="text-xs text-[#0B1F4D]/70 dark:text-[#E6E8EC]/70">
                Switch between the 2 interactive 3D simulations below — drag to orbit, pinch/scroll to zoom, tap structures
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {sandboxes3D.map((sb, idx) => {
              const active = active3DIdx === idx;
              const visited = Boolean(exploredMap[sb.id]);
              return (
                <button
                  key={sb.id}
                  type="button"
                  onClick={() => {
                    setActive3DIdx(idx as 0 | 1);
                    onInteractSandbox(sb.id);
                  }}
                  className={`min-h-[42px] px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer border inline-flex items-center gap-2 ${
                    active
                      ? 'bg-[#1B3A8C] text-white border-[#1B3A8C] dark:bg-[#C9A24B] dark:text-[#0B1F4D] dark:border-[#C9A24B]'
                      : 'bg-white dark:bg-[#0D1B3A] text-[#0B1F4D] dark:text-[#E6E8EC] border-[#E6E8EC] dark:border-[#243B6B] hover:border-[#1B3A8C]'
                  }`}
                >
                  <span className="font-mono-num">3D #{idx + 1}</span>
                  <span className="truncate max-w-[200px] sm:max-w-xs">{sb.title.replace(/^3D\s+/i, '')}</span>
                  {visited && <CheckCircle2 className="w-3.5 h-3.5 shrink-0 opacity-85" />}
                </button>
              );
            })}
          </div>
        </div>

        <ThreeViewport
          key={active3DConfig.id}
          config={active3DConfig}
          isDark={isDark}
          onInteract={onInteractSandbox}
        />
      </section>

      {/* Section 2: 4 Interactive 2D Visual Sandboxes */}
      <section id="labs-2d" className="space-y-4 scroll-mt-24">
        <div className="flex items-center gap-2">
          <Layers className="w-5 h-5 text-[#1B3A8C] dark:text-[#C9A24B]" />
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-[#0B1F4D] dark:text-[#FAF8F3]">
              2D Interactive Clinical Visualizers & Demos
            </h2>
            <p className="text-xs text-[#0B1F4D]/70 dark:text-[#E6E8EC]/70">
              4 hands-on diagnostic trees, threshold sliders, pedigrees, and interaction planners
            </p>
          </div>
        </div>

        {render2DSandboxes()}
      </section>

      {/* Section 3: Grounded Knowledge Check + Clinical Disclaimer */}
      <section id="quick-check" className="grid grid-cols-1 lg:grid-cols-12 gap-5 scroll-mt-24">
        <div className="lg:col-span-8 rounded-2xl border border-[#E6E8EC] dark:border-[#1B2B4B] bg-white dark:bg-[#0D1B3A] p-4 sm:p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#C9A24B]">
                Self-Assessment · Lecture {lecture.id}
              </div>
              <h2 className="text-base sm:text-lg font-extrabold text-[#0B1F4D] dark:text-[#FAF8F3]">
                Clinical Concept Check
              </h2>
            </div>

            {submitted && (
              <div className="text-xs font-bold font-mono-num text-[#1B3A8C] dark:text-[#C9A24B]">
                Score: {correctCount} / {lecture.quiz.length}
              </div>
            )}
          </div>

          <div className="space-y-4">
            {lecture.quiz.map((q, qi) => (
              <div
                key={q.id}
                className="rounded-xl bg-[#FAF8F3] dark:bg-[#13254D] p-3.5 border border-[#E6E8EC] dark:border-[#243B6B] space-y-2.5"
              >
                <div className="text-xs sm:text-sm font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
                  <span className="font-mono-num text-[#1B3A8C] dark:text-[#C9A24B] mr-1.5">Q{qi + 1}.</span>
                  {q.prompt}
                </div>
                <div className="space-y-1.5">
                  {q.options.map((opt) => {
                    const picked = answers[q.id] === opt.id;
                    const isCorrect = opt.id === q.correctOptionId;
                    let optionStyle =
                      'border-[#E6E8EC] dark:border-[#243B6B] bg-white dark:bg-[#0D1B3A] text-[#0B1F4D] dark:text-[#E6E8EC]';
                    if (submitted) {
                      if (isCorrect) {
                        optionStyle =
                          'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200 font-semibold';
                      } else if (picked && !isCorrect) {
                        optionStyle =
                          'border-rose-600 bg-rose-50 dark:bg-rose-950/50 text-rose-900 dark:text-rose-200';
                      }
                    } else if (picked) {
                      optionStyle =
                        'border-[#1B3A8C] dark:border-[#C9A24B] bg-[#1B3A8C]/10 dark:bg-[#C9A24B]/15 text-[#0B1F4D] dark:text-[#FAF8F3] font-semibold';
                    }

                    return (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={submitted}
                        onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: opt.id }))}
                        className={`w-full text-left min-h-[40px] px-3 py-2 rounded-lg border text-xs transition-colors cursor-pointer disabled:cursor-default flex items-center justify-between gap-2 ${optionStyle}`}
                      >
                        <span>{opt.text}</span>
                        {submitted && isCorrect && <span className="text-[11px] font-bold shrink-0">Correct</span>}
                        {submitted && picked && !isCorrect && <span className="text-[11px] font-bold shrink-0">Incorrect</span>}
                      </button>
                    );
                  })}
                </div>
                {submitted && (
                  <p className="text-xs text-[#0B1F4D]/85 dark:text-[#E6E8EC]/85 pt-1 border-t border-[#E6E8EC] dark:border-[#243B6B]">
                    {q.explanation}
                  </p>
                )}
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {!submitted ? (
              <button
                type="button"
                onClick={handleSubmitQuiz}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-[#1B3A8C] dark:bg-[#C9A24B] text-white dark:text-[#0B1F4D] text-xs font-bold cursor-pointer hover:opacity-95"
              >
                Check Answers
              </button>
            ) : (
              <button
                type="button"
                onClick={handleResetQuiz}
                className="min-h-[40px] px-4 py-2 rounded-xl border border-[#E6E8EC] dark:border-[#243B6B] text-xs font-bold text-[#0B1F4D] dark:text-[#FAF8F3] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Retry Check</span>
              </button>
            )}
          </div>
        </div>

        {/* Educational Disclaimer Card */}
        <aside className="lg:col-span-4 rounded-2xl border border-[#E6E8EC] dark:border-[#1B2B4B] bg-[#FAF8F3] dark:bg-[#0D1B3A] p-4 sm:p-6 space-y-3">
          <div className="flex items-center gap-2 text-[#1B3A8C] dark:text-[#C9A24B]">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <h3 className="text-xs font-extrabold uppercase tracking-wider">Educational Disclaimer & Scope</h3>
          </div>
          <p className="text-xs text-[#0B1F4D]/80 dark:text-[#E6E8EC]/80 leading-relaxed">
            Content in this module is synthesized from <strong>{lecture.sourcePdf}</strong> ({lecture.lecturer}) for undergraduate dental education.
          </p>
          <p className="text-xs text-[#0B1F4D]/75 dark:text-[#E6E8EC]/75 leading-relaxed">
            Interactive 3D anatomical meshes and 2D clinical simulations are simplified educational models—not clinically validated diagnostic devices. Quiz scores confirm concept review only and do not establish clinical competence. Verify drug doses, biopsy timing, and systemic differentials with qualified clinical faculty.
          </p>
        </aside>
      </section>
    </main>
  );
}
