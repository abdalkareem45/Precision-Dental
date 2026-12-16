import React, { Suspense, lazy, startTransition, useState } from 'react';
import './index.css';
import { MotionConfig } from 'motion/react';
import {
  Box,
  SlidersHorizontal,
  LayoutGrid,
  ClipboardCheck,
} from 'lucide-react';
import { ProcedureFlowSandbox } from './components/sandboxes/ProcedureFlowSandbox';
import { ClinicalCaseSandbox } from './components/sandboxes/ClinicalCaseSandbox';
import { MaterialComparisonSandbox } from './components/sandboxes/MaterialComparisonSandbox';
import { DiagnosticPlannerSandbox } from './components/sandboxes/DiagnosticPlannerSandbox';
import { VisualLearningGridSkeleton } from './components/visuals/VisualLearningGridSkeleton';
import { LectureQuizSkeleton } from './components/quiz/LectureQuizSkeleton';
import { ProgressDashboard } from './components/ProgressDashboard';
import { getLectureById } from './data/lectures';
import { useLabStore } from './store/useLabStore';
import { LectureId, WorkspaceSection } from './types/lecture';

const Dental3DSandbox = lazy(() =>
  import('./components/three/Dental3DSandbox').then((m) => ({
    default: m.Dental3DSandbox,
  }))
);

const VisualLearningGrid = lazy(() =>
  import('./components/visuals/VisualLearningGrid').then((m) => ({
    default: m.VisualLearningGrid,
  }))
);

const LectureQuizModule = lazy(() =>
  import('./components/quiz/LectureQuizModule').then((m) => ({
    default: m.LectureQuizModule,
  }))
);

const SECTION_TABS: {
  id: WorkspaceSection;
  label: string;
  countLabel: string;
  Icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'lab3d', label: 'Clinical topics & cases', countLabel: '1 Explorer', Icon: Box },
  { id: 'sandboxes', label: 'Clinical case labs', countLabel: '4 Case Labs', Icon: SlidersHorizontal },
  { id: 'visuals', label: 'Clinical topics & cases', countLabel: '10 Topics & Cases', Icon: LayoutGrid },
  { id: 'assessment', label: 'Exam checkpoints', countLabel: '5 Questions', Icon: ClipboardCheck },
];

export interface VirtualLabProps {
  lectureId: LectureId;
  onSelectLecture: (id: LectureId) => void;
}

export default function VirtualLab({ lectureId, onSelectLecture }: VirtualLabProps) {
  const activeSection = useLabStore((s) => s.activeSection);
  const setActiveSection = useLabStore((s) => s.setActiveSection);
  const [showDashboard, setShowDashboard] = useState(false);

  const lecture = getLectureById(lectureId);
  const handleSelectSection = (sec: WorkspaceSection) => {
    startTransition(() => {
      setActiveSection(sec);
    });
  };

  const handleSelectLecture = (id: LectureId) => {
    startTransition(() => onSelectLecture(id));
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="crown-virtual-lab min-h-screen flex flex-col bg-[#0B1F4D] text-[#FAF8F3]">
        <div className="flex-1 mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8 py-6 space-y-6">
          {/* Lecture Header */}
          <section
            aria-labelledby="virtual-lab-lecture-title"
            className="rounded-2xl border border-marble bg-white p-5 sm:p-6 shadow-sm space-y-4"
          >
            <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
              <div className="space-y-1.5 max-w-4xl">
                <p className="text-xs font-bold tracking-[0.12em] text-gold">
                  5TH-YEAR CURRICULUM • CROWN &amp; BRIDGE • {lecture.numberLabel.toUpperCase()}
                </p>
                <h2
                  id="virtual-lab-lecture-title"
                  className="text-xl sm:text-2xl font-bold text-navy tracking-tight leading-snug"
                >
                  {lecture.title}
                </h2>
                <p className="text-sm text-navy/80 leading-relaxed">{lecture.summary}</p>
              </div>

            </div>

            {/* Section Workspace Switcher */}
            <div
              role="tablist"
              aria-label="Lecture learning modules"
              className="grid grid-cols-2 lg:grid-cols-4 gap-2 pt-2"
            >
              {SECTION_TABS.map(({ id, label, countLabel, Icon }) => {
                const active = activeSection === id;
                return (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    id={`virtual-lab-tab-${id}`}
                    aria-selected={active}
                    aria-controls={`virtual-lab-panel-${id}`}
                    tabIndex={active ? 0 : -1}
                    onClick={() => handleSelectSection(id)}
                    onKeyDown={(event) => {
                      const current = SECTION_TABS.findIndex((tab) => tab.id === id);
                      const next = event.key === 'ArrowRight' ? (current + 1) % SECTION_TABS.length
                        : event.key === 'ArrowLeft' ? (current - 1 + SECTION_TABS.length) % SECTION_TABS.length
                        : event.key === 'Home' ? 0 : event.key === 'End' ? SECTION_TABS.length - 1 : -1;
                      if (next < 0) return;
                      event.preventDefault();
                      const nextId = SECTION_TABS[next].id;
                      handleSelectSection(nextId);
                      event.currentTarget.parentElement?.querySelector<HTMLButtonElement>(`#virtual-lab-tab-${nextId}`)?.focus();
                    }}
                    className={`flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                      active
                        ? 'border-royal bg-royal text-ivory shadow-sm'
                        : 'border-marble bg-ivory/70 text-navy hover:border-royal/50'
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-gold' : 'text-royal'}`} />
                      <span className="text-xs font-bold truncate">{label}</span>
                    </span>
                    <span
                      className={`font-mono text-[11px] tabular-nums shrink-0 ${
                        active ? 'text-ivory/85' : 'text-navy/60'
                      }`}
                    >
                      {id === 'visuals' ? `${lecture.visualComponents.length} Topics & Cases` : id === 'assessment' ? `${lecture.quiz.length} Questions` : countLabel}
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={() => setShowDashboard(true)}
                className="rounded-lg border border-gold/60 bg-navy px-4 py-2 text-xs font-bold text-gold transition hover:bg-royal"
              >
                View learning activity
              </button>
            </div>
          </section>

          {/* Active Workspace Content */}
          <div role="tabpanel" id={`virtual-lab-panel-${activeSection}`}
            aria-labelledby={`virtual-lab-tab-${activeSection}`} tabIndex={0} className="space-y-6">
            {activeSection === 'lab3d' && (
              <Suspense
                fallback={
                  <div className="h-[520px] rounded-2xl border border-marble bg-white flex items-center justify-center text-sm font-semibold text-royal">
                    Loading clinical topics &amp; cases...
                  </div>
                }
              >
                <Dental3DSandbox key={lecture.id} lecture={lecture} />
              </Suspense>
            )}

            {activeSection === 'sandboxes' && (
              <div className="space-y-6">
                <ProcedureFlowSandbox
                  key={`${lecture.id}-flow`}
                  lectureId={lecture.id}
                  config={lecture.procedureFlow}
                />
                <ClinicalCaseSandbox
                  key={`${lecture.id}-case`}
                  lectureId={lecture.id}
                  config={lecture.clinicalCase}
                />
                <MaterialComparisonSandbox
                  key={`${lecture.id}-material`}
                  lectureId={lecture.id}
                  config={lecture.materialComparison}
                />
                <DiagnosticPlannerSandbox
                  key={`${lecture.id}-diag`}
                  lectureId={lecture.id}
                  config={lecture.diagnosticPlanner}
                />
              </div>
            )}

            {activeSection === 'visuals' && (
              <Suspense
                fallback={
                  <VisualLearningGridSkeleton cardCount={lecture.visualComponents.length || 6} />
                }
              >
                <VisualLearningGrid
                  key={`${lecture.id}-visuals`}
                  lectureId={lecture.id}
                  items={lecture.visualComponents}
                />
              </Suspense>
            )}

            {activeSection === 'assessment' && (
              <Suspense
                fallback={
                  <LectureQuizSkeleton questionCount={lecture.quiz.length || 4} />
                }
              >
                <LectureQuizModule
                  key={`${lecture.id}-quiz`}
                  lectureId={lecture.id}
                  questions={lecture.quiz}
                />
              </Suspense>
            )}
          </div>
        </div>
        <ProgressDashboard
          open={showDashboard}
          onClose={() => setShowDashboard(false)}
          onJumpToLecture={handleSelectLecture}
        />
      </div>
    </MotionConfig>
  );
}
