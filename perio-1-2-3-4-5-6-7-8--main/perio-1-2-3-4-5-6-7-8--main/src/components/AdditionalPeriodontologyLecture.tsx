import { lazy, Suspense, type ComponentType, type LazyExoticComponent } from 'react';
import { BookOpen } from 'lucide-react';
import { LECTURES, LECTURE_QUIZZES } from '../additionalPeriodontology/data/lectures';
import type { LectureId } from '../additionalPeriodontology/types/lecture';
import { KnowledgeCheck } from '../additionalPeriodontology/components/KnowledgeCheck';

const LECTURE_COMPONENTS: Record<LectureId, LazyExoticComponent<ComponentType>> = {
  'lecture-1': lazy(() => import('../additionalPeriodontology/lectures/lecture-01/Lecture01')),
  'lecture-2': lazy(() => import('../additionalPeriodontology/lectures/lecture-02/Lecture02')),
  'lecture-3': lazy(() => import('../additionalPeriodontology/lectures/lecture-03/Lecture03')),
  'lecture-4': lazy(() => import('../additionalPeriodontology/lectures/lecture-04/Lecture04')),
  'lecture-5': lazy(() => import('../additionalPeriodontology/lectures/lecture-05/Lecture05')),
  'lecture-6': lazy(() => import('../additionalPeriodontology/lectures/lecture-06/Lecture06')),
  'lecture-7': lazy(() => import('../additionalPeriodontology/lectures/lecture-07/Lecture07')),
};

const LECTURE_PDFS: Record<LectureId, string> = {
  'lecture-1': 'lecture-09-dentine-hypersensitivity.pdf',
  'lecture-2': 'lecture-10-gingival-crevicular-fluid.pdf',
  'lecture-3': 'lecture-11-controlled-release-antimicrobials.pdf',
  'lecture-4': 'lecture-12-periodontal-epidemiology.pdf',
  'lecture-5': 'lecture-13-mucosa-implant-interface.pdf',
  'lecture-6': 'lecture-14-furcation-therapy-part-ii.pdf',
  'lecture-7': 'lecture-15-tooth-mobility.pdf',
};

interface AdditionalPeriodontologyLectureProps {
  lectureId: LectureId;
  curriculumNumber: number;
}

export function AdditionalPeriodontologyLecture({
  lectureId,
  curriculumNumber,
}: AdditionalPeriodontologyLectureProps) {
  const lecture = LECTURES.find((entry) => entry.id === lectureId);
  if (!lecture) {
    throw new Error(`No Periodontology lecture found for "${lectureId}".`);
  }

  const LectureModule = LECTURE_COMPONENTS[lectureId];
  const questions = LECTURE_QUIZZES[lectureId] ?? [];

  return (
    <article className="w-full space-y-4">
      <header className="rounded-2xl border border-[#C9A24B]/35 bg-[#07132e]/95 p-5 shadow-xl sm:p-7">
        <p className="text-xs font-semibold uppercase tracking-wide text-[#E6C775]">
          Lecture {curriculumNumber} · {lecture.instructor} · {lecture.courseLabel}
        </p>
        <h1 className="mt-2 text-2xl font-black leading-tight text-white sm:text-3xl">
          {lecture.title}
        </h1>
        <p className="mt-3 max-w-4xl text-sm leading-relaxed text-slate-300">
          {lecture.summary}
        </p>
        <details className="mt-5 rounded-xl border border-slate-700 bg-slate-900/70 p-4">
          <summary className="flex cursor-pointer list-none items-center gap-2 text-sm font-bold text-white focus-visible:outline-2 focus-visible:outline-[#C9A24B]">
            <BookOpen className="h-4 w-4 text-[#C9A24B]" />
            Learning objectives ({lecture.objectives.length})
          </summary>
          <ul className="mt-3 list-disc space-y-2 pl-6 text-sm leading-relaxed text-slate-300">
            {lecture.objectives.map((objective) => (
              <li key={objective}>{objective}</li>
            ))}
          </ul>
        </details>
      </header>

      <Suspense
        fallback={
          <div role="status" aria-live="polite" className="rounded-xl bg-white p-8 text-center text-sm text-[#52607A]">
            Loading interactive lecture and clinical simulations…
          </div>
        }
      >
        <LectureModule />
      </Suspense>

      {questions.length > 0 && (
        <KnowledgeCheck lectureTitle={lecture.title} questions={questions} />
      )}

      <footer className="flex flex-col gap-3 rounded-xl border border-[#C9A24B]/20 bg-[#07132e]/70 p-4 text-xs leading-relaxed text-slate-400 sm:flex-row sm:items-center sm:justify-between">
        <p>{lecture.referencesNote}</p>
        <a
          href={`./assets/periodontology-lectures/${LECTURE_PDFS[lectureId]}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-10 shrink-0 items-center rounded-lg border border-[#C9A24B]/40 px-3 py-2 font-semibold text-[#E6C775] transition-colors hover:bg-[#C9A24B]/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A24B]"
        >
          Open source lecture PDF
        </a>
      </footer>
    </article>
  );
}
