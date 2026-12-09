import React from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Layers,
  Sparkles,
  Stethoscope,
} from 'lucide-react';
import { LectureData, LectureId } from '../types/lecture';
import { QuizPanel } from './QuizPanel';
import { Sandbox2DRenderer } from './sandboxes2d/Sandbox2DRenderer';
import { ThreeSandboxViewport } from './three/ThreeSandboxViewport';

export type ViewFilter = 'all' | '3d' | '2d' | 'concepts';

interface LectureWorkspaceProps {
  lecture: LectureData;
  isDark: boolean;
  filter: ViewFilter;
  onFilterChange: (filter: ViewFilter) => void;
  onQuizComplete: (id: LectureId, scorePct: number) => void;
}

export const LectureWorkspace: React.FC<LectureWorkspaceProps> = ({
  lecture,
  isDark,
  filter,
  onFilterChange,
  onQuizComplete,
}) => {
  const show3D = filter === 'all' || filter === '3d';
  const show2D = filter === 'all' || filter === '2d';
  const showConcepts = filter === 'all' || filter === 'concepts';

  return (
    <article className="space-y-6">
      {/* Unified Bilingual Lecture Header & Core Concepts */}
      <header className="relative overflow-hidden rounded-3xl border border-[#E6E8EC] dark:border-[#C9A24B]/30 bg-white dark:bg-[#162E6E] p-5 sm:p-7 shadow-sm">
        <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-gradient-to-br from-[#C9A24B]/15 to-transparent blur-2xl" />

        <div className="relative z-10 space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-[#0B1F4D] px-3 py-1 text-xs font-extrabold text-[#C9A24B] border border-[#C9A24B]/40">
              LECTURE {lecture.number} OF 25
            </span>
            <span className="rounded-full border border-[#E6E8EC] dark:border-white/15 bg-[#FAF8F3] dark:bg-[#102563] px-3 py-1 text-xs font-semibold text-[#1B3A8C] dark:text-[#DFBE72]">
              {lecture.category}
            </span>
            <span className="text-xs font-medium text-slate-600 dark:text-[#E6E8EC]">
              {lecture.lecturer} · {lecture.sourceLabel}
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0B1F4D] dark:text-white text-balance">
            {lecture.title}
          </h1>

          <p
            lang="ar"
            dir="rtl"
            className="font-arabic text-base sm:text-lg font-bold text-[#1B3A8C] dark:text-[#DFBE72] leading-snug"
          >
            {lecture.arabicTitle}
          </p>
        </div>

        {/* Step 1: Core Concepts / Learning Objectives */}
        <section
          id="section-core-concepts"
          aria-label="Core concepts"
          className="mt-5 border-t border-[#E6E8EC] dark:border-white/15 pt-4 scroll-mt-44"
        >
          <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#1B3A8C] dark:text-[#DFBE72]">
            <BookOpen className="h-4 w-4 text-[#C9A24B]" aria-hidden="true" />
            <span>Step 1 · Core Concepts &amp; Clinical Objectives</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {lecture.objectives.map((obj, idx) => (
              <div
                key={obj}
                className="flex items-start gap-2.5 rounded-xl border border-[#0B1F4D]/10 dark:border-white/15 bg-[#FAF8F3]/85 dark:bg-[#102563] px-3.5 py-2.5 text-xs text-[#0B1F4D]/90 dark:text-[#E6E8EC] leading-relaxed"
              >
                <span className="font-mono-tabular mt-0.5 font-bold text-[#1B3A8C] dark:text-[#C9A24B]">
                  0{idx + 1}
                </span>
                <span>{obj}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Clinical Safeguard Banner */}
        <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-[#C9A24B]/50 bg-[#C9A24B]/10 dark:bg-[#0B1F4D]/85 px-3.5 py-2.5 text-xs text-[#0B1F4D] dark:text-[#E6E8EC]">
          <AlertTriangle className="h-4 w-4 shrink-0 text-[#9A7624] dark:text-[#C9A24B] mt-0.5" />
          <p className="leading-relaxed">{lecture.clinicalCaution}</p>
        </div>

        {/* Focused Bento View Filter */}
        <div
          role="group"
          aria-label="Filter lecture sections"
          className="mt-5 flex flex-wrap items-center gap-2 border-t border-[#0B1F4D]/10 dark:border-white/12 pt-4"
        >
          {(
            [
              { id: 'all', label: 'Complete Bento View', icon: Layers },
              { id: '3d', label: 'Clinical Case Models (2)', icon: Stethoscope },
              { id: '2d', label: 'Procedures & Clinical Charts (4)', icon: ClipboardList },
              { id: 'concepts', label: 'High-Yield Pearls & Quiz', icon: CheckCircle2 },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                aria-pressed={active}
                onClick={() => onFilterChange(tab.id)}
                className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#0B1F4D] shadow-xs'
                    : 'border border-[#0B1F4D]/15 dark:border-white/15 bg-[#FAF8F3] dark:bg-[#102563] text-[#0B1F4D]/85 dark:text-[#E6E8EC] hover:border-[#1B3A8C] dark:hover:border-[#C9A24B]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </header>

      {/* Two-Column Responsive Bento Workspace (Side-by-side on Laptop & iPad Landscape) */}
      {(show3D || show2D || showConcepts) && (
        <div
          className={`grid grid-cols-1 gap-6 items-start ${
            show3D && (show2D || showConcepts) ? 'lg:grid-cols-12' : ''
          }`}
        >
          {/* LEFT COLUMN: Interactive Clinical Case Models */}
          {show3D && (
            <section
              id="section-clinical-case"
              aria-label="Clinical case models"
              className={`space-y-4 scroll-mt-44 ${
                show2D || showConcepts ? 'lg:col-span-6' : ''
              }`}
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2 rounded-2xl border border-[#E6E8EC] dark:border-[#C9A24B]/25 bg-white dark:bg-[#162E6E] px-4 py-3">
                <div>
                  <h2 className="text-base sm:text-lg font-bold text-[#0B1F4D] dark:text-white flex items-center gap-2">
                    <Stethoscope className="h-4 w-4 text-[#C9A24B]" aria-hidden="true" />
                    <span>Interactive Clinical Case Models</span>
                  </h2>
                  <p className="text-xs text-[#0B1F4D]/70 dark:text-[#E6E8EC]">
                    Rotate anatomical structures · Tap step controls · Tap Full Screen to inspect
                  </p>
                </div>
                <span className="font-mono-tabular text-xs font-bold text-[#1B3A8C] dark:text-[#DFBE72]">
                  2 Clinical Models
                </span>
              </div>

              <div className="space-y-5">
                {lecture.sandboxes3D.map((spec3d) => (
                  <ThreeSandboxViewport key={spec3d.id} spec={spec3d} isDark={isDark} />
                ))}
              </div>
            </section>
          )}

          {/* RIGHT COLUMN: Clinical Charts, Step-by-Step Procedures & High-Yield Pearls */}
          {(show2D || showConcepts) && (
            <div className={`space-y-5 ${show3D ? 'lg:col-span-6' : ''}`}>
              {showConcepts && (
                <section
                  id="section-clinical-pearls"
                  aria-label="High-yield clinical pearls"
                  className="rounded-2xl border border-[#E6E8EC] dark:border-[#C9A24B]/35 bg-white dark:bg-[#162E6E] p-4 sm:p-5 shadow-sm scroll-mt-44"
                >
                  <div className="mb-3 flex items-center justify-between gap-2 border-b border-[#E6E8EC] dark:border-white/12 pb-2.5">
                    <h2 className="flex items-center gap-2 text-base font-bold text-[#0B1F4D] dark:text-white">
                      <Sparkles className="h-4 w-4 text-[#C9A24B]" aria-hidden="true" />
                      <span>High-Yield Clinical Pearls</span>
                    </h2>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#C9A24B]">
                      Exam Revision
                    </span>
                  </div>
                  <ul className="space-y-2.5">
                    {lecture.keyConcepts.map((kc) => (
                      <li
                        key={kc.id}
                        className="flex items-start gap-3 rounded-xl border border-[#C9A24B]/35 bg-[#FAF8F3] dark:bg-[#102563] p-3"
                      >
                        <span
                          className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-[#C9A24B] shadow-[0_0_8px_rgba(201,162,75,0.65)]"
                          aria-hidden="true"
                        />
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-xs sm:text-sm font-bold text-[#0B1F4D] dark:text-white">
                              {kc.title}
                            </h3>
                            {kc.metric && (
                              <span className="rounded-md bg-[#0B1F4D] px-2 py-0.5 font-mono-tabular text-[10px] font-bold uppercase tracking-wider text-[#C9A24B]">
                                {kc.metric}
                              </span>
                            )}
                          </div>
                          <p className="mt-1 text-xs text-[#0B1F4D]/80 dark:text-[#E6E8EC] leading-relaxed">
                            {kc.summary}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {show2D && (
                <section id="section-procedure" aria-label="Step-by-step procedures and clinical charts" className="space-y-4 scroll-mt-44">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 rounded-2xl border border-[#E6E8EC] dark:border-[#C9A24B]/25 bg-white dark:bg-[#162E6E] px-4 py-3">
                    <div>
                      <h2 className="text-base sm:text-lg font-bold text-[#0B1F4D] dark:text-white flex items-center gap-2">
                        <ClipboardList className="h-4 w-4 text-[#C9A24B]" aria-hidden="true" />
                        <span>Step-by-Step Procedures &amp; Clinical Charts</span>
                      </h2>
                      <p className="text-xs text-[#0B1F4D]/70 dark:text-[#E6E8EC]">
                        Interactive clinical curves, protocols, thresholds &amp; decision guides
                      </p>
                    </div>
                    <span className="font-mono-tabular text-xs font-bold text-[#1B3A8C] dark:text-[#DFBE72]">
                      4 Clinical Charts
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-4">
                    {lecture.sandboxes2D.map((spec2d, idx) => (
                      <Sandbox2DRenderer key={spec2d.id} spec={spec2d} index={idx} />
                    ))}
                  </div>
                </section>
              )}
            </div>
          )}
        </div>
      )}

      {/* BOTTOM SECTION: Board Exam Knowledge Check */}
      {showConcepts && (
        <div id="section-board-quiz" className="scroll-mt-44">
          <QuizPanel
            lectureId={lecture.id}
            questions={lecture.quiz}
            onComplete={onQuizComplete}
          />
        </div>
      )}
    </article>
  );
};
