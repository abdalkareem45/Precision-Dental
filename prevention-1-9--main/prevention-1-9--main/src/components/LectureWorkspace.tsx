import React, { useState } from 'react';
import {
  AlertTriangle,
  Box,
  CheckCircle2,
  FileText,
  Layers,
  SlidersHorizontal,
} from 'lucide-react';
import { LectureData, LectureId } from '../types/lecture';
import { QuizPanel } from './QuizPanel';
import { Sandbox2DRenderer } from './sandboxes2d/Sandbox2DRenderer';
import { ThreeSandboxViewport } from './three/ThreeSandboxViewport';

type ViewFilter = 'all' | '3d' | '2d' | 'concepts';

interface LectureWorkspaceProps {
  lecture: LectureData;
  isDark: boolean;
  isCompleted: boolean;
  onToggleComplete: (id: LectureId) => void;
  onQuizComplete: (id: LectureId, scorePct: number) => void;
}

export const LectureWorkspace: React.FC<LectureWorkspaceProps> = ({
  lecture,
  isDark,
  isCompleted,
  onToggleComplete,
  onQuizComplete,
}) => {
  const [filter, setFilter] = useState<ViewFilter>('all');

  const show3D = filter === 'all' || filter === '3d';
  const show2D = filter === 'all' || filter === '2d';
  const showConcepts = filter === 'all' || filter === 'concepts';

  return (
    <article className="space-y-6">
      {/* Compact Hero Header */}
      <header className="rounded-2xl border border-[#0B1F4D]/12 dark:border-white/12 bg-white dark:bg-[#0D1E47] p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
          <div className="min-w-0 space-y-2">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-semibold text-[#1B3A8C] dark:text-[#DDB75C]">
              <span className="font-mono-tabular uppercase tracking-wider">
                Lecture {lecture.number}
              </span>
              <span aria-hidden="true">·</span>
              <span>{lecture.category}</span>
              <span aria-hidden="true">·</span>
              <span>{lecture.lecturer}</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#0B1F4D]/65 dark:text-[#FAF8F3]/65">
                {lecture.sourceLabel}
              </span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0B1F4D] dark:text-[#FAF8F3] text-balance">
              {lecture.title}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <a
              href={lecture.pdfPath}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#0B1F4D]/15 dark:border-white/15 bg-[#FAF8F3] dark:bg-[#07132E] px-3.5 py-2 text-xs font-semibold text-[#0B1F4D] dark:text-[#FAF8F3] hover:border-[#1B3A8C] dark:hover:border-[#DDB75C] transition-colors whitespace-nowrap"
            >
              <FileText className="h-4 w-4 text-[#1B3A8C] dark:text-[#DDB75C]" />
              Source PDF
            </a>

            <button
              type="button"
              onClick={() => onToggleComplete(lecture.id)}
              aria-pressed={isCompleted}
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-colors whitespace-nowrap ${
                isCompleted
                  ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                  : 'bg-[#1B3A8C] text-[#FAF8F3] hover:bg-[#0B1F4D] dark:bg-[#DDB75C] dark:text-[#07132E] dark:hover:bg-[#E8C872]'
              }`}
            >
              <CheckCircle2 className="h-4 w-4" />
              {isCompleted ? 'Completed' : 'Mark Studied'}
            </button>
          </div>
        </div>

        {/* Visual Learning Objectives Strip */}
        <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {lecture.objectives.map((obj, idx) => (
            <div
              key={obj}
              className="flex items-start gap-2.5 rounded-xl border border-[#0B1F4D]/8 dark:border-white/10 bg-[#FAF8F3]/85 dark:bg-[#07132E]/75 px-3.5 py-2.5 text-xs text-[#0B1F4D]/85 dark:text-[#FAF8F3]/85 leading-relaxed"
            >
              <span className="font-mono-tabular mt-0.5 font-bold text-[#1B3A8C] dark:text-[#DDB75C]">
                0{idx + 1}
              </span>
              <span>{obj}</span>
            </div>
          ))}
        </div>

        {/* Clinical Safeguard Banner */}
        <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-[#C9A24B]/40 bg-[#C9A24B]/10 dark:bg-[#C9A24B]/12 px-3.5 py-2.5 text-xs text-[#0B1F4D] dark:text-[#FAF8F3]">
          <AlertTriangle className="h-4 w-4 shrink-0 text-[#9A7624] dark:text-[#DDB75C] mt-0.5" />
          <p className="leading-relaxed">{lecture.clinicalCaution}</p>
        </div>

        {/* Segmented Workspace Filter Tabs (great for iPad focus) */}
        <div
          role="tablist"
          aria-label="Lecture module filter"
          className="mt-5 flex flex-wrap items-center gap-2 border-t border-[#0B1F4D]/10 dark:border-white/10 pt-4"
        >
          {(
            [
              { id: 'all', label: 'All Visuals (2×3D + 4×2D)', icon: Layers },
              { id: '3d', label: '3D Sandboxes (2)', icon: Box },
              { id: '2d', label: '2D Sandboxes (4)', icon: SlidersHorizontal },
              { id: 'concepts', label: 'Key Visuals & Quiz', icon: CheckCircle2 },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(tab.id)}
                className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#1B3A8C] text-[#FAF8F3] dark:bg-[#DDB75C] dark:text-[#07132E] shadow-xs'
                    : 'border border-[#0B1F4D]/15 dark:border-white/15 bg-[#FAF8F3] dark:bg-[#07132E] text-[#0B1F4D]/80 dark:text-[#FAF8F3]/80 hover:border-[#1B3A8C] dark:hover:border-[#DDB75C]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </header>

      {/* SECTION 1: 2 INTERACTIVE 3D SANDBOXES */}
      {show3D && (
        <section id="section-3d" aria-label="Interactive 3D Sandboxes" className="space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h3 className="text-lg sm:text-xl font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
                Interactive 3D Simulation Lab
              </h3>
              <p className="text-xs text-[#0B1F4D]/70 dark:text-[#FAF8F3]/70">
                Orbit with mouse or iPad touch · Tap anatomical parts to inspect · Adjust parameters live
              </p>
            </div>
            <span className="font-mono-tabular text-xs font-semibold text-[#1B3A8C] dark:text-[#DDB75C]">
              2 Real-Time WebGL Models
            </span>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
            {lecture.sandboxes3D.map((spec3d) => (
              <ThreeSandboxViewport key={spec3d.id} spec={spec3d} isDark={isDark} />
            ))}
          </div>
        </section>
      )}

      {/* SECTION 2: 4 INTERACTIVE 2D SANDBOXES */}
      {show2D && (
        <section id="section-2d" aria-label="Interactive 2D Sandboxes" className="space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h3 className="text-lg sm:text-xl font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
                Interactive 2D Concept Sandboxes
              </h3>
              <p className="text-xs text-[#0B1F4D]/70 dark:text-[#FAF8F3]/70">
                Hands-on clinical curves, thresholds, decision matrices, and biochemical toggles
              </p>
            </div>
            <span className="font-mono-tabular text-xs font-semibold text-[#1B3A8C] dark:text-[#DDB75C]">
              4 Interactive Simulators
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {lecture.sandboxes2D.map((spec2d, idx) => (
              <Sandbox2DRenderer key={spec2d.id} spec={spec2d} index={idx} />
            ))}
          </div>
        </section>
      )}

      {/* SECTION 3: VISUAL KEY CONCEPTS + QUIZ */}
      {showConcepts && (
        <section id="section-summary" aria-label="Visual Takeaways and Quiz" className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
            {lecture.keyConcepts.map((kc) => (
              <div
                key={kc.id}
                className="rounded-2xl border border-[#0B1F4D]/12 dark:border-white/12 bg-white dark:bg-[#0D1E47] p-4 shadow-sm"
              >
                {kc.metric && (
                  <div className="font-mono-tabular text-xs font-bold uppercase tracking-wider text-[#C9A24B] dark:text-[#DDB75C]">
                    {kc.metric}
                  </div>
                )}
                <h4 className="mt-1 text-sm font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
                  {kc.title}
                </h4>
                <p className="mt-1.5 text-xs text-[#0B1F4D]/75 dark:text-[#FAF8F3]/75 leading-relaxed">
                  {kc.summary}
                </p>
              </div>
            ))}
          </div>

          <QuizPanel
            lectureId={lecture.id}
            questions={lecture.quiz}
            onComplete={onQuizComplete}
          />
        </section>
      )}
    </article>
  );
};
