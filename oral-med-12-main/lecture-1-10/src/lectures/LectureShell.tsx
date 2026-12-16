import { useEffect, useState } from 'react';
import { Box, CheckCircle2, ChevronDown, ChevronUp, Layers, RotateCcw } from 'lucide-react';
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
  const lectureLabel = String(lecture.id).padStart(2, '0');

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
    <main className="max-w-[1200px] mx-auto px-3 sm:px-6 py-5 sm:py-7 space-y-8">
      {/* Compact Lecture Header & Learning Objectives */}
      <section className="rounded-2xl border border-[#E6E8EC] dark:border-[#1B2B4B] bg-white dark:bg-[#0D1B3A] p-4 sm:p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5 min-w-0 flex-1">
            <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#C9A24B]">
              5TH-YEAR CURRICULUM • ORAL MEDICINE • LECTURE {lectureLabel}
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
                Clinical Anatomy &amp; Pathology
              </h2>
              <p className="text-xs text-[#0B1F4D]/70 dark:text-[#E6E8EC]/70">
                Examine anatomical structures, tissue planes, and pathology models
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
                  aria-pressed={active}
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
                  <span className="font-mono-num">CLINICAL MODEL {idx + 1} OF {sandboxes3D.length}</span>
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

  {/* Section 2: Clinical Case & Diagnostic Labs */}
      <section id="labs-2d" className="space-y-4 scroll-mt-24">
        <div className="flex items-center gap-2">
          <Layers className="w-5 h-5 text-[#1B3A8C] dark:text-[#C9A24B]" />
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-[#0B1F4D] dark:text-[#FAF8F3]">
              Clinical Case & Diagnostic Labs
            </h2>
            <p className="text-xs text-[#0B1F4D]/70 dark:text-[#E6E8EC]/70">
              Explore diagnostic flowcharts, clinical tables, and interactive scenarios.
            </p>
          </div>
        </div>

        {render2DSandboxes()}
      </section>

      {/* Section 3: Grounded Knowledge Check + Clinical Disclaimer */}
      <section id="quick-check" className="quiz-section mx-auto w-full max-w-[1200px] scroll-mt-24">
        <div data-lab-card className="quiz-section lab-card mx-auto w-full rounded-2xl border border-[#E6E8EC]/16 bg-[#0B1F4D] p-4 sm:p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-xs font-bold uppercase tracking-[0.14em] text-[#C9A24B]">
                SELF-ASSESSMENT • LECTURE {lectureLabel} • {Object.keys(answers).length}/{lecture.quiz.length} ANSWERED
              </div>
              <h2 className="text-base sm:text-lg font-extrabold text-[#0B1F4D] dark:text-[#FAF8F3]">
                Clinical Concept Check
              </h2>
            </div>

            {submitted && (
              <div className="text-sm font-bold font-mono-num text-[#C9A24B]">
                Score: {correctCount} / {lecture.quiz.length}
              </div>
            )}
          </div>

          <div className="space-y-4">
            {lecture.quiz.map((q, qi) => (
              <div
                key={q.id}
                className="rounded-xl bg-[#071433] p-3.5 border border-[#E6E8EC]/16 space-y-2.5"
              >
                <div className="text-sm font-bold text-[#FAF8F3]">
                  <span className="font-mono-num text-[#C9A24B] mr-1.5">Q{qi + 1}.</span>
                  {q.prompt}
                </div>
                <div className="space-y-1.5">
                  {q.options.map((opt) => {
                    const picked = answers[q.id] === opt.id;
                    const isCorrect = opt.id === q.correctOptionId;
                    let optionStyle =
                      'border-[rgba(230,232,236,0.22)] bg-[#071433] text-[#FAF8F3] hover:border-[#1B3A8C] hover:bg-[#1B3A8C]';
                    if (submitted) {
                      if (isCorrect) {
                        optionStyle =
                          'border-[#C9A24B] bg-[#071433] text-[#FAF8F3] font-semibold';
                      } else if (picked && !isCorrect) {
                        optionStyle =
                          'border-[#D97757] bg-[#2B171B] text-[#F2B69F]';
                      }
                    } else if (picked) {
                      optionStyle =
                        'border-[#C9A24B] bg-[#C9A24B] text-[#0B1F4D] font-bold';
                    }

                    return (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={picked}
                        disabled={submitted}
                        onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: opt.id }))}
                        className={`w-full min-w-0 text-left min-h-[44px] px-3 py-2 rounded-lg border text-sm leading-relaxed transition-colors cursor-pointer disabled:cursor-default flex items-center justify-between gap-2 ${optionStyle}`}
                      >
                        <span>{opt.text}</span>
                        {submitted && isCorrect && <span className="text-sm font-bold text-[#C9A24B] shrink-0">Correct</span>}
                        {submitted && picked && !isCorrect && <span className="text-sm font-bold text-[#D97757] shrink-0">Incorrect</span>}
                      </button>
                    );
                  })}
                </div>
                {submitted && (
                  <p className="text-sm text-[#E6E8EC] pt-1 border-t border-[#E6E8EC]/20">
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
                className="min-h-[44px] px-4 py-2 rounded-xl bg-[#C9A24B] text-[#0B1F4D] text-sm font-bold cursor-pointer hover:bg-[#D9B664]"
              >
                Check Answers
              </button>
            ) : (
              <button
                type="button"
                onClick={handleResetQuiz}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-[#C9A24B] bg-[#071433] text-sm font-bold text-[#C9A24B] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Quiz</span>
              </button>
            )}
          </div>
          <p className="m-0 text-sm text-[#E6E8EC]">Quiz results support self-study review and do not establish clinical competence.</p>
        </div>

      </section>
    </main>
  );
}
