import { useState } from 'react';
import { BookOpen, Box, FileText, Layers, ShieldAlert, Sparkles } from 'lucide-react';
import { ThreeStage } from '../three/ThreeStage';
import { Sandbox2DRenderer } from '../sandboxes2d/Sandbox2DRenderer';
import { LECTURES_12_TO_25 } from '../../data/lectures';
import type { LectureNumber } from '../../types/lecture';

type WorkspaceFilter = 'all' | '3d' | '2d' | 'summary';

const WORKSPACE_FILTERS = [
  { id: 'all', label: 'All interactive labs', icon: Sparkles },
  { id: '3d', label: '3D sandboxes', icon: Box },
  { id: '2d', label: '2D labs', icon: Layers },
  { id: 'summary', label: 'Takeaways', icon: ShieldAlert },
] as const;

interface AdditionalPediatricLectureProps {
  lectureNumber: LectureNumber;
}

export function AdditionalPediatricLecture({ lectureNumber }: AdditionalPediatricLectureProps) {
  const [workspaceFilter, setWorkspaceFilter] = useState<WorkspaceFilter>('all');
  const lecture = LECTURES_12_TO_25.find((entry) => entry.number === lectureNumber);

  if (!lecture) {
    throw new Error(`No pediatric lecture found for lecture ${lectureNumber}.`);
  }

  const pdfHref = `${import.meta.env.BASE_URL}assets/pediatric-lectures/lecture-${lecture.number}-source.pdf`;

  return (
    <article
      className="space-y-6 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C9A24B]"
    >
      <header className="rounded-2xl border border-[#1B3A8C]/15 bg-white p-5 shadow-sm sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold uppercase tracking-wide text-[#1B3A8C]">
              Lecture {lecture.number} of 25 · {lecture.moduleGroup}
            </p>
            <h1 className="mt-2 text-xl font-extrabold leading-tight text-[#0B1F4D] sm:text-2xl">
              {lecture.title}
            </h1>
            <p className="mt-2 text-sm text-[#52607A]">
              {lecture.lecturer}
            </p>
          </div>
          <a
            href={pdfHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-[#1B3A8C]/20 bg-[#FAF8F3] px-3 py-2 text-xs font-semibold text-[#1B3A8C] transition hover:border-[#C9A24B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A24B]"
          >
            <FileText className="h-4 w-4 text-[#C9A24B]" />
            Source lecture PDF
          </a>
        </div>

        <section aria-labelledby="pediatric-learning-objectives" className="mt-5 border-t border-[#E6E8EC] pt-4">
          <h2 id="pediatric-learning-objectives" className="inline-flex items-center gap-2 text-sm font-bold text-[#0B1F4D]">
            <BookOpen className="h-4 w-4 text-[#C9A24B]" />
            Learning objectives
          </h2>
          <ul className="mt-3 grid grid-cols-1 gap-2 md:grid-cols-2">
            {lecture.learningObjectives.map((objective, index) => (
              <li
                key={objective}
                className="flex items-start gap-2 rounded-lg bg-[#FAF8F3] px-3 py-2 text-xs leading-relaxed text-[#334155]"
              >
                <span aria-hidden="true" className="mt-0.5 font-mono font-extrabold text-[#C9A24B]">
                  {String(index + 1).padStart(2, '0')}
                </span>
                {objective}
              </li>
            ))}
          </ul>
        </section>

        <div className="mt-5 flex flex-wrap gap-2 border-t border-[#E6E8EC] pt-4" role="group" aria-label="Filter lecture content">
          {WORKSPACE_FILTERS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              aria-pressed={workspaceFilter === id}
              onClick={() => setWorkspaceFilter(id)}
              className={`inline-flex min-h-10 items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A24B] ${
                workspaceFilter === id
                  ? 'border-[#C9A24B] bg-[#1B3A8C] text-white'
                  : 'border-[#E6E8EC] bg-[#FAF8F3] text-[#0B1F4D] hover:border-[#1B3A8C]/40'
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          ))}
        </div>
      </header>

      {(workspaceFilter === 'all' || workspaceFilter === '3d') && (
        <section aria-label={`Lecture ${lecture.number} interactive 3D sandboxes`} className="space-y-5">
          <h2 className="text-base font-extrabold uppercase tracking-wide text-[#0B1F4D]">
            Interactive 3D clinical sandboxes
          </h2>
          {lecture.sandboxes3D.map((sandbox) => (
            <ThreeStage key={sandbox.id} config={sandbox} isDark={false} />
          ))}
        </section>
      )}

      {(workspaceFilter === 'all' || workspaceFilter === '2d') && (
        <section aria-label={`Lecture ${lecture.number} interactive 2D sandboxes`} className="space-y-5">
          <h2 className="text-base font-extrabold uppercase tracking-wide text-[#0B1F4D]">
            Interactive 2D visualizers and clinical labs
          </h2>
          {lecture.sandboxes2D.map((sandbox) => (
            <Sandbox2DRenderer key={sandbox.id} config={sandbox} />
          ))}
        </section>
      )}

      {(workspaceFilter === 'all' || workspaceFilter === 'summary') && (
        <section className="rounded-2xl border border-[#1B3A8C]/15 bg-white p-5 shadow-sm">
          <h2 className="text-sm font-extrabold uppercase tracking-wide text-[#1B3A8C]">
            Key takeaways
          </h2>
          <ul className="mt-3 grid grid-cols-1 gap-2 md:grid-cols-2">
            {lecture.keyTakeaways.map((takeaway) => (
              <li key={takeaway} className="rounded-lg bg-[#FAF8F3] px-3 py-2 text-xs leading-relaxed text-[#334155]">
                {takeaway}
              </li>
            ))}
          </ul>
          <p className="mt-4 border-t border-[#E6E8EC] pt-3 text-xs leading-relaxed text-[#52607A]">
            <strong>Educational use:</strong> {lecture.clinicalDisclaimer} Interactive models support study and do not replace supervised clinical assessment.
          </p>
        </section>
      )}
    </article>
  );
}
