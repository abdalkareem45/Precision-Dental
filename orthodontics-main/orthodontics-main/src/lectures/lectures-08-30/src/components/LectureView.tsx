import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Box,
  Compass,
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
  const [objectivesOpen, setObjectivesOpen] = React.useState(false);
  const lectureNumber = String(lecture.number).padStart(2, '0');

  return (
    <div className="max-w-[1200px] mx-auto px-3 sm:px-6 py-6 space-y-8">
      {/* Lecture Hero Summary Card */}
      <section className="rounded-2xl border border-[#E6E8EC]/16 bg-[#0B1F4D] shadow-sm overflow-hidden">
        <div className="p-5 sm:p-7 bg-[#071433] text-[#FAF8F3]">
          <p className="m-0 text-xs font-bold tracking-[0.12em] text-[#C9A24B]">5TH-YEAR CURRICULUM • ORTHODONTICS • LECTURE {lectureNumber}</p>
          <h1 className="mt-2.5 text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight text-[#FAF8F3]">
            {lecture.title}
          </h1>
          <p className="mt-2 text-sm text-[#E6E8EC] leading-relaxed">
            {lecture.keyConcepts[0]?.summary ?? lecture.moduleLabel}
          </p>
        </div>

        {/* Learning Objectives + Visual Key Concepts */}
        <div className="p-5 sm:p-6 space-y-6 bg-[#0B1F4D]">
          <details className="rounded-xl border border-[#E6E8EC]/16 bg-[#071433] p-4">
            <summary className="cursor-pointer text-sm font-bold text-[#C9A24B]">Learning Objectives v</summary>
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
          </details>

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

      {/* Clinical Anatomy & Biomechanics */}
      <section aria-labelledby="heading-3d-sandboxes" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[#C9A24B]">
              <Box className="w-4 h-4" />
              <span>CLINICAL ANATOMY &amp; BIOMECHANICS</span>
            </div>
            <h2
              id="heading-3d-sandboxes"
              className="text-lg sm:text-xl font-extrabold text-[#0B1F4D] dark:text-[#FAF8F3]"
            >
              Clinical Anatomy &amp; Biomechanics
            </h2>
          </div>
          <p className="text-xs text-[#0B1F4D]/70 dark:text-[#E6E8EC]/70">
            Examine craniofacial anatomy, tooth movement biomechanics, and clinical models.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6">
          {lecture.sandboxes3D.map((sb, idx) => (
            <ThreeSandboxCard
              key={sb.id}
              config={sb}
              indexLabel={`${String(lecture.number).padStart(2, '0')}.${idx + 1}`}
              isDark={isDark}
            />
          ))}
        </div>
      </section>

      {/* Clinical Case & Diagnostic Labs */}
      <section aria-labelledby="heading-2d-sandboxes" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[#C9A24B]">
              <Layers className="w-4 h-4" />
              <span>CLINICAL CASE &amp; DIAGNOSTIC LABS</span>
            </div>
            <h2
              id="heading-2d-sandboxes"
              className="text-lg sm:text-xl font-extrabold text-[#0B1F4D] dark:text-[#FAF8F3]"
            >
              Clinical Case &amp; Diagnostic Labs
            </h2>
          </div>
          <p className="text-xs text-[#0B1F4D]/70 dark:text-[#E6E8EC]/70">
            Explore cephalometric tracings, space analyses, diagnostic calculators, and clinical scenarios.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {lecture.sandboxes2D
            .filter((sb) => sb.kind !== 'quiz')
            .map((sb, idx) => (
              <Sandbox2DContainer key={sb.id} config={sb} index={idx} lectureNumber={lecture.number} />
            ))}
        </div>
      </section>

      {lecture.sandboxes2D
        .filter((sb) => sb.kind === 'quiz')
        .map((quiz) => (
          <Sandbox2DContainer key={quiz.id} config={quiz} index={0} lectureNumber={lecture.number} />
        ))}

      <footer className="mx-auto w-full max-w-[1200px] border-t border-[#E6E8EC]/16 bg-[#0B1F4D] p-4 flex flex-wrap items-center justify-between gap-3">
          {prevLecture ? (
            <a
              href={`#${prevLecture.id}`}
              onClick={() => onNavigate(prevLecture.id)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#C9A24B]/55 bg-[#071433] text-sm font-bold text-[#FAF8F3] hover:bg-[#1B3A8C] transition-colors"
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
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#C9A24B] text-[#0B1F4D] text-sm font-bold hover:bg-[#D9B664] transition-colors ml-auto"
            >
              <span>{nextLecture.tabLabel.replace(/\bLecture\s+([1-9])(?=\b)/i, 'Lecture 0$1')}</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          )}
      </footer>
    </div>
  );
};
