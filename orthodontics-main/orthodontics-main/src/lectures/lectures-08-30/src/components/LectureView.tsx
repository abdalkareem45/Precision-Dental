import React from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Box,
  Compass,
  FileText,
  Layers,
  Target,
} from 'lucide-react';
import { LectureDefinition } from '../types/lecture';
import { ThreeSandboxCard } from './three/ThreeSandboxCard';
import { Sandbox2DContainer } from './sandboxes2d/Sandbox2DContainer';

interface LectureViewProps {
  lecture: LectureDefinition;
  isDark: boolean;
  prevLecture?: LectureDefinition;
  nextLecture?: LectureDefinition;
  onNavigate: (id: string) => void;
}

export const LectureView: React.FC<LectureViewProps> = ({
  lecture,
  isDark,
  prevLecture,
  nextLecture,
  onNavigate,
}) => {
  const baseHref = `${import.meta.env.BASE_URL}assets/orthodontics-studio/${lecture.pdfFile}`;

  return (
    <div className="max-w-[1440px] mx-auto px-3 sm:px-6 py-6 space-y-8">
      {/* Lecture Hero Summary Card */}
      <section className="rounded-2xl border border-[#1B3A8C]/15 dark:border-[#C9A24B]/30 bg-white dark:bg-[#0B1F4D] shadow-sm overflow-hidden">
        <div className="p-5 sm:p-7 bg-gradient-to-br from-[#0B1F4D] via-[#122B6B] to-[#1B3A8C] text-white">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold tracking-[0.14em] uppercase text-[#D9B764]">
              <span>LECTURE {lecture.number}</span>
              <span aria-hidden="true">·</span>
              <span className="text-white/85">{lecture.moduleLabel}</span>
              <span aria-hidden="true">·</span>
              <span className="text-white/75 font-medium normal-case tracking-normal">
                {lecture.pdfHeaderNote}
              </span>
            </div>

            <a
              href={baseHref}
              download={lecture.pdfFile}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-semibold text-white transition-colors"
            >
              <FileText className="w-3.5 h-3.5 text-[#D9B764]" />
              <span>Source PDF ({lecture.pdfFile})</span>
            </a>
          </div>

          <h1 className="mt-2.5 text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight text-white">
            {lecture.title}
          </h1>

          <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-white/80">
            <span>Instructor: {lecture.instructor}</span>
            <span>
              Interactive Studio: {lecture.sandboxes3D.length} 3D WebGL Sandboxes ·{' '}
              {lecture.sandboxes2D.length} 2D Labs
            </span>
          </div>
        </div>

        {/* Learning Objectives + Visual Key Concepts */}
        <div className="p-5 sm:p-6 space-y-6 bg-[#FAF8F3]/60 dark:bg-[#09193D]/60">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[#1B3A8C] dark:text-[#C9A24B] mb-3">
              <Target className="w-4 h-4" />
              <span>Learning Objectives</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {lecture.objectives.map((obj, idx) => (
                <div
                  key={idx}
                  className="rounded-xl p-3.5 bg-white dark:bg-[#0B1F4D] border border-[#1B3A8C]/12 dark:border-[#C9A24B]/25 flex gap-3 items-start"
                >
                  <span className="font-mono-tabular shrink-0 w-6 h-6 rounded-md bg-[#1B3A8C] dark:bg-[#C9A24B] text-white dark:text-[#0B1F4D] text-xs font-bold flex items-center justify-center">
                    {idx + 1}
                  </span>
                  <p className="text-xs sm:text-[13px] text-[#0B1F4D]/90 dark:text-[#E6E8EC]/90 leading-relaxed">
                    {obj}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[#1B3A8C] dark:text-[#C9A24B] mb-3">
              <Compass className="w-4 h-4" />
              <span>Core Clinical Principles</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              {lecture.keyConcepts.map((kc) => (
                <article
                  key={kc.id}
                  className="rounded-xl p-4 bg-white dark:bg-[#0B1F4D] border border-[#1B3A8C]/12 dark:border-[#C9A24B]/25 flex flex-col justify-between gap-3"
                >
                  <div>
                    <h2 className="text-sm font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
                      {kc.title}
                    </h2>
                    <p className="mt-1.5 text-xs text-[#0B1F4D]/80 dark:text-[#E6E8EC]/80 leading-relaxed">
                      {kc.summary}
                    </p>
                  </div>
                  {kc.metrics && kc.metrics.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-2 border-t border-[#E6E8EC] dark:border-[#1B3A8C]/45">
                      {kc.metrics.map((m) => (
                        <span
                          key={m}
                          className="font-mono-tabular px-2 py-0.5 rounded bg-[#FAF8F3] dark:bg-[#09193D] border border-[#C9A24B]/40 text-[11px] font-semibold text-[#1B3A8C] dark:text-[#D9B764]"
                        >
                          {m}
                        </span>
                      ))}
                    </div>
                  )}
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Interactive 3D WebGL Sandboxes */}
      <section aria-labelledby="heading-3d-sandboxes" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[#C9A24B]">
              <Box className="w-4 h-4" />
              <span>Interactive 3D Biomechanical Studio</span>
            </div>
            <h2
              id="heading-3d-sandboxes"
              className="text-lg sm:text-xl font-extrabold text-[#0B1F4D] dark:text-[#FAF8F3]"
            >
              3D Interactive Sandboxes ({lecture.sandboxes3D.length})
            </h2>
          </div>
          <p className="text-xs text-[#0B1F4D]/70 dark:text-[#E6E8EC]/70">
            Orbit 360°, switch clinical presets, and manipulate vectors in real time.
          </p>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {lecture.sandboxes3D.map((sb, idx) => (
            <ThreeSandboxCard
              key={sb.id}
              config={sb}
              indexLabel={`#${idx + 1}`}
              isDark={isDark}
            />
          ))}
        </div>
      </section>

      {/* Interactive 2D Sandboxes & Demos */}
      <section aria-labelledby="heading-2d-sandboxes" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[#C9A24B]">
              <Layers className="w-4 h-4" />
              <span>Interactive 2D Labs, Calculators & Assessments</span>
            </div>
            <h2
              id="heading-2d-sandboxes"
              className="text-lg sm:text-xl font-extrabold text-[#0B1F4D] dark:text-[#FAF8F3]"
            >
              2D Interactive Sandboxes & Demos ({lecture.sandboxes2D.length})
            </h2>
          </div>
          <p className="text-xs text-[#0B1F4D]/70 dark:text-[#E6E8EC]/70">
            Explore schematic pins, quantitative indices, clinical sequences, and knowledge checks.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {lecture.sandboxes2D.map((sb, idx) => (
            <Sandbox2DContainer key={sb.id} config={sb} index={idx} />
          ))}
        </div>
      </section>

      {/* References, Clinical Review Notice & Prev/Next Footer */}
      <footer className="rounded-2xl border border-[#1B3A8C]/15 dark:border-[#C9A24B]/25 bg-white dark:bg-[#0B1F4D] p-5 sm:p-6 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[#1B3A8C] dark:text-[#C9A24B] mb-2">
              <BookOpen className="w-4 h-4" />
              <span>Primary Lecture Sources</span>
            </div>
            <ul className="space-y-1 text-xs text-[#0B1F4D]/80 dark:text-[#E6E8EC]/80 list-disc pl-4">
              {lecture.references.map((ref, idx) => (
                <li key={idx}>{ref}</li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl p-3.5 bg-[#FAF8F3] dark:bg-[#09193D] border border-amber-500/30 flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-300 shrink-0 mt-0.5" />
            <div className="text-xs text-[#0B1F4D]/85 dark:text-[#E6E8EC]/85 leading-relaxed">
              <strong className="block font-bold text-[#0B1F4D] dark:text-[#FAF8F3] mb-0.5">
                Educational & Clinical Review Notice
              </strong>
              {lecture.clinicalReviewNote} Quiz scores and simplified 2D/3D simulations support study and do not establish clinical competence or replace qualified specialist supervision.
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-[#E6E8EC] dark:border-[#1B3A8C]/45 flex flex-wrap items-center justify-between gap-3">
          {prevLecture ? (
            <a
              href={`#${prevLecture.id}`}
              onClick={() => onNavigate(prevLecture.id)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#1B3A8C]/25 dark:border-[#C9A24B]/35 bg-[#FAF8F3] dark:bg-[#09193D] text-xs font-bold text-[#1B3A8C] dark:text-[#FAF8F3] hover:bg-[#1B3A8C]/5 dark:hover:bg-[#1B3A8C]/35 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{prevLecture.tabLabel}</span>
            </a>
          ) : (
            <div />
          )}

          {nextLecture && (
            <a
              href={`#${nextLecture.id}`}
              onClick={() => onNavigate(nextLecture.id)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#0B1F4D] text-xs font-bold hover:opacity-95 transition-opacity ml-auto"
            >
              <span>{nextLecture.tabLabel}</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          )}
        </div>
      </footer>
    </div>
  );
};
