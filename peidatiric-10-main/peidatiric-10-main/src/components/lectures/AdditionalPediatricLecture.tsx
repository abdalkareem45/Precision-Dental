import { useState } from 'react';
import { BookOpen, Box, Layers, ShieldAlert, Sparkles } from 'lucide-react';
import { ThreeStage } from '../three/ThreeStage';
import { Sandbox2DRenderer } from '../sandboxes2d/Sandbox2DRenderer';
import { LECTURES_12_TO_25 } from '../../data/lectures';
import type { LectureNumber } from '../../types/lecture';

type WorkspaceFilter = 'anatomy' | 'cases' | 'takeaways' | 'assessment';

const WORKSPACE_FILTERS = [
  { id: 'anatomy', label: '01 Clinical Anatomy & Pathology', icon: Box },
  { id: 'cases', label: '02 Clinical Case & Diagnostic Labs', icon: Layers },
  { id: 'takeaways', label: '03 Clinical Takeaways', icon: ShieldAlert },
  { id: 'assessment', label: '04 Clinical Concept Check', icon: Sparkles },
] as const;

interface AdditionalPediatricLectureProps {
  lectureNumber: LectureNumber;
}

export function AdditionalPediatricLecture({ lectureNumber }: AdditionalPediatricLectureProps) {
  const [workspaceFilter, setWorkspaceFilter] = useState<WorkspaceFilter>('anatomy');
  const lecture = LECTURES_12_TO_25.find((entry) => entry.number === lectureNumber);

  if (!lecture) {
    throw new Error(`No pediatric lecture found for lecture ${lectureNumber}.`);
  }

  return (
    <article
      className="pediatric-later-lecture space-y-6 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C9A24B]"
    >
      <header className="pediatric-lecture-hero rounded-2xl border p-5 shadow-sm sm:p-7">
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-wide text-[#C9A24B]">
            5TH-YEAR CURRICULUM • PEDIATRIC DENTISTRY • LECTURE {String(lecture.number).padStart(2, '0')}
          </p>
          <h1 className="mt-2 text-xl font-extrabold leading-tight text-[#FAF8F3] sm:text-2xl">
            {lecture.title}
          </h1>
          <p className="mt-2 text-sm text-[#E6E8EC]">{lecture.moduleGroup} • Clinical topics, case labs, and focused review.</p>
        </div>

        <details className="mt-5 border-t border-white/10 pt-4">
          <summary className="inline-flex min-h-10 cursor-pointer list-none items-center gap-2 text-sm font-bold text-[#FAF8F3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A24B]">
            <BookOpen className="h-4 w-4 text-[#C9A24B]" />
            Learning Objectives
          </summary>
          <ul className="mt-3 grid grid-cols-1 gap-2 md:grid-cols-2">
            {lecture.learningObjectives.map((objective, index) => (
              <li key={objective} className="flex items-start gap-2 rounded-lg border border-white/10 bg-[#071433] px-3 py-2 text-sm leading-relaxed text-[#FAF8F3]">
                <span aria-hidden="true" className="mt-0.5 font-mono font-extrabold text-[#C9A24B]">{String(index + 1).padStart(2, '0')}</span>
                {objective}
              </li>
            ))}
          </ul>
        </details>

        <nav className="pediatric-section-navigation mt-5 flex flex-wrap gap-2 border-t border-white/10 pt-4" aria-label="Lecture section navigation">
          {WORKSPACE_FILTERS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              aria-pressed={workspaceFilter === id}
              onClick={() => {
                setWorkspaceFilter(id);
                const target = document.getElementById(`pediatric-section-${id}`);
                target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                target?.focus({ preventScroll: true });
              }}
              className={`inline-flex min-h-10 items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A24B] ${
                workspaceFilter === id
                  ? 'border-[#C9A24B] bg-[#1B3A8C] text-white'
                  : 'border-white/20 bg-[#071433] text-[#FAF8F3] hover:border-[#C9A24B]/50'
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          ))}
        </nav>
      </header>

      <section id="pediatric-section-anatomy" tabIndex={-1} aria-label={`Lecture ${lecture.number} clinical anatomy and pathology`} className="space-y-5">
          <div className="pediatric-section-heading">
            <h2 className="text-base font-extrabold uppercase tracking-wide text-[#FAF8F3]">
              Clinical Anatomy &amp; Pathology
            </h2>
            <p className="mt-1 text-sm text-[#E6E8EC]">Examine primary and mixed dentition anatomy, trauma classifications, and developmental anomalies.</p>
          </div>
          {lecture.sandboxes3D.map((sandbox) => (
            <ThreeStage key={sandbox.id} config={sandbox} isDark={true} />
          ))}
      </section>

      <section id="pediatric-section-cases" tabIndex={-1} aria-label={`Lecture ${lecture.number} clinical case and diagnostic labs`} className="space-y-5">
          <div className="pediatric-section-heading">
            <h2 className="text-base font-extrabold uppercase tracking-wide text-[#FAF8F3]">
              Clinical Case &amp; Diagnostic Labs
            </h2>
            <p className="mt-1 text-sm text-[#E6E8EC]">Explore pediatric clinical scenarios, treatment timelines, dosage calculators, and differential matrices.</p>
          </div>
          {lecture.sandboxes2D.map((sandbox) => (
            <Sandbox2DRenderer key={sandbox.id} config={sandbox} />
          ))}
      </section>

      <section id="pediatric-section-takeaways" tabIndex={-1} className="pediatric-takeaways rounded-2xl border p-5 shadow-sm">
          <h2 className="text-sm font-extrabold uppercase tracking-wide text-[#C9A24B]">
            Clinical Takeaways
          </h2>
          <ul className="mt-3 grid grid-cols-1 gap-2 md:grid-cols-2">
            {lecture.keyTakeaways.map((takeaway) => (
              <li key={takeaway} className="rounded-lg border border-white/10 bg-[#071433] px-3 py-2 text-sm leading-relaxed text-[#FAF8F3]">
                {takeaway}
              </li>
            ))}
          </ul>
          <p className="mt-4 border-t border-white/10 pt-3 text-sm leading-relaxed text-[#E6E8EC]">
            For educational purposes only. Clinical decisions require professional assessment and current clinical guidance.
          </p>
      </section>
    </article>
  );
}
