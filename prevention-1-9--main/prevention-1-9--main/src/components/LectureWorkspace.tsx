import React from 'react';
import {
  BookOpen,
  ClipboardList,
  Sparkles,
  Stethoscope,
} from 'lucide-react';
import { LectureData } from '../types/lecture';
import { QuizPanel } from './QuizPanel';
import { Sandbox2DRenderer } from './sandboxes2d/Sandbox2DRenderer';
import { ThreeSandboxViewport } from './three/ThreeSandboxViewport';

interface LectureWorkspaceProps {
  lecture: LectureData;
  isDark: boolean;
}

export const LectureWorkspace: React.FC<LectureWorkspaceProps> = ({ lecture, isDark }) => {
  const lectureNumber = String(lecture.number).padStart(2, '0');

  return (
    <article className="mx-auto w-full max-w-[1200px] space-y-7">
      {/* Unified Bilingual Lecture Header & Core Concepts */}
      <header className="relative rounded-3xl border border-[#C9A24B]/25 bg-[#071433] p-5 shadow-sm sm:p-7">
        <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-gradient-to-br from-[#C9A24B]/15 to-transparent blur-2xl" />

        <div className="relative z-10 space-y-2.5">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#C9A24B]">
            5TH-YEAR CURRICULUM • PREVENTIVE DENTISTRY • LECTURE {lectureNumber}
          </p>

          <h1 className="text-balance text-2xl font-extrabold tracking-tight text-[#FAF8F3] sm:text-3xl">
            {lecture.title}
          </h1>

          <p
            lang="ar"
            dir="rtl"
            className="font-arabic text-base font-bold leading-snug text-[#DFBE72] sm:text-lg"
          >
            {lecture.arabicTitle}
          </p>

          <p className="max-w-4xl text-sm leading-relaxed text-[#E6E8EC]">{lecture.clinicalCaution}</p>
        </div>

        <details id="section-core-concepts" className="relative z-10 mt-5 border-t border-white/15 pt-4">
          <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 text-sm font-bold text-[#FAF8F3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A24B]">
            <BookOpen className="h-4 w-4 text-[#C9A24B]" aria-hidden="true" />
            Learning Objectives
          </summary>
          <div className="mt-3 grid grid-cols-1 gap-2.5 md:grid-cols-2">
            {lecture.objectives.map((objective, index) => (
              <p key={objective} className="rounded-xl border border-white/15 bg-[#0B1F4D] px-3.5 py-2.5 text-[13px] leading-relaxed text-[#E6E8EC]">
                <span className="mr-2 font-mono font-bold text-[#C9A24B]">{String(index + 1).padStart(2, '0')}</span>
                {objective}
              </p>
            ))}
          </div>
        </details>
      </header>

      <div className="space-y-7">
          {/* LEFT COLUMN: Interactive Clinical Case Models */}
            <section
              id="section-clinical-case"
              aria-label="Clinical Anatomy & Preventive Models"
              className="space-y-4 scroll-mt-32"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2 rounded-2xl border border-white/15 bg-[#071433] px-4 py-3">
                <div>
                  <h2 className="flex items-center gap-2 text-base font-bold text-[#FAF8F3] sm:text-lg">
                    <Stethoscope className="h-4 w-4 text-[#C9A24B]" aria-hidden="true" />
                    <span>Clinical Anatomy &amp; Preventive Models</span>
                  </h2>
                  <p className="text-[13px] text-[#E6E8EC]">
                    Examine tooth morphology, biofilm ecology, and preventive mechanisms.
                  </p>
                </div>
                <span className="text-xs font-bold text-[#C9A24B]">
                  Clinical topics &amp; cases
                </span>
              </div>

              <div className="space-y-5">
                {lecture.sandboxes3D.map((spec3d) => (
                  <ThreeSandboxViewport key={spec3d.id} spec={spec3d} isDark={isDark} />
                ))}
              </div>
            </section>

                <section
                  id="section-clinical-pearls"
                  aria-label="High-Yield Clinical Pearls"
                  className="rounded-2xl border border-[#C9A24B]/35 bg-[#071433] p-4 shadow-sm sm:p-5 scroll-mt-32"
                >
                  <div className="mb-3 flex items-center justify-between gap-2 border-b border-white/15 pb-2.5">
                    <h2 className="flex items-center gap-2 text-base font-bold text-[#FAF8F3]">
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
                        className="flex items-start gap-3 rounded-xl border border-white/15 bg-[#0B1F4D] p-3"
                      >
                        <span
                          className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-[#C9A24B] shadow-[0_0_8px_rgba(201,162,75,0.65)]"
                          aria-hidden="true"
                        />
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-[13px] font-bold text-[#FAF8F3] sm:text-sm">
                              {kc.title}
                            </h3>
                            {kc.metric && (
                              <span className="rounded-md bg-[#0B1F4D] px-2 py-0.5 font-mono-tabular text-[10px] font-bold uppercase tracking-wider text-[#C9A24B]">
                                {kc.metric}
                              </span>
                            )}
                          </div>
                          <p className="mt-1 text-[13px] leading-relaxed text-[#E6E8EC]">
                            {kc.summary}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </section>

                <section id="section-procedure" aria-label="Clinical Case & Diagnostic Labs" className="space-y-4 scroll-mt-32">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 rounded-2xl border border-white/15 bg-[#071433] px-4 py-3">
                    <div>
                      <h2 className="flex items-center gap-2 text-base font-bold text-[#FAF8F3] sm:text-lg">
                        <ClipboardList className="h-4 w-4 text-[#C9A24B]" aria-hidden="true" />
                        <span>Clinical Case &amp; Diagnostic Labs</span>
                      </h2>
                      <p className="text-[13px] text-[#E6E8EC]">
                        Explore preventive care pathways, clinical tables, and interactive scenarios.
                      </p>
                    </div>
                    <span className="text-xs font-bold text-[#C9A24B]">
                      Clinical case labs
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-4">
                    {lecture.sandboxes2D.map((spec2d, idx) => (
                      <Sandbox2DRenderer key={spec2d.id} spec={spec2d} index={idx} />
                    ))}
                  </div>
                </section>

        <div id="section-board-quiz" className="scroll-mt-44">
          <QuizPanel
            lectureId={lecture.id}
            questions={lecture.quiz}
          />
        </div>
      </div>
    </article>
  );
};
