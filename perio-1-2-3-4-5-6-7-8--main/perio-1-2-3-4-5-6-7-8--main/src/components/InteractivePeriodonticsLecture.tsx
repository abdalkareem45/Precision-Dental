import { lazy, Suspense, type ComponentType, type LazyExoticComponent } from 'react';
import { BookOpen } from 'lucide-react';
import { ClinicalDisclaimer } from '../interactivePeriodontics/components/ClinicalDisclaimer';
import { QuizPanel } from '../interactivePeriodontics/components/QuizPanel';
import { LECTURES_META } from '../interactivePeriodontics/data/lecturesMeta';
import type { LectureId } from '../interactivePeriodontics/types/lecture';

const LECTURE_COMPONENTS: Record<LectureId, LazyExoticComponent<ComponentType<{ isDark: boolean }>>> = {
  'lec-1-wound-healing': lazy(() => import('../interactivePeriodontics/lectures/Lecture01WoundHealing').then((module) => ({ default: module.Lecture01WoundHealing }))),
  'lec-2-occlusal-trauma': lazy(() => import('../interactivePeriodontics/lectures/Lecture02OcclusalTrauma').then((module) => ({ default: module.Lecture02OcclusalTrauma }))),
  'lec-3-regeneration-gtr': lazy(() => import('../interactivePeriodontics/lectures/Lecture03RegenerationGtr').then((module) => ({ default: module.Lecture03RegenerationGtr }))),
  'lec-4-surgical-flaps': lazy(() => import('../interactivePeriodontics/lectures/Lecture04SurgicalFlaps').then((module) => ({ default: module.Lecture04SurgicalFlaps }))),
  'lec-5-suturing-dressings': lazy(() => import('../interactivePeriodontics/lectures/Lecture05SuturingDressings').then((module) => ({ default: module.Lecture05SuturingDressings }))),
  'lec-6-plastic-surgery': lazy(() => import('../interactivePeriodontics/lectures/Lecture06PlasticSurgery').then((module) => ({ default: module.Lecture06PlasticSurgery }))),
  'lec-7-smile-depigmentation': lazy(() => import('../interactivePeriodontics/lectures/Lecture07SmileDepigmentation').then((module) => ({ default: module.Lecture07SmileDepigmentation }))),
  'lec-8-peri-implant': lazy(() => import('../interactivePeriodontics/lectures/Lecture08PeriImplant').then((module) => ({ default: module.Lecture08PeriImplant }))),
};

const SOURCE_PDFS: Record<LectureId, string[]> = {
  'lec-1-wound-healing': ['new_1_80f07bdd.pdf'],
  'lec-2-occlusal-trauma': ['new_2_237efe0b.pdf'],
  'lec-3-regeneration-gtr': ['new_3_2cfab8ee.pdf'],
  'lec-4-surgical-flaps': ['new_5_6b4b82d6.pdf', 'surgery_1_saif_c0882ff8.pdf'],
  'lec-5-suturing-dressings': ['surgery_1_saif_c0882ff8.pdf'],
  'lec-6-plastic-surgery': ['new_4_68a53d88.pdf', 'plastic_surgery_saif_a38f7b58.pdf'],
  'lec-7-smile-depigmentation': ['plastic_surgery_saif_a38f7b58.pdf'],
  'lec-8-peri-implant': ['new_6_a0bfd245.pdf'],
};

interface InteractivePeriodonticsLectureProps {
  lectureId: LectureId;
  curriculumNumber: number;
}

export function InteractivePeriodonticsLecture({
  lectureId,
  curriculumNumber,
}: InteractivePeriodonticsLectureProps) {
  const lecture = LECTURES_META.find((entry) => entry.id === lectureId);
  if (!lecture) {
    throw new Error(`No archived Periodontics lecture found for "${lectureId}".`);
  }

  const LectureModule = LECTURE_COMPONENTS[lectureId];

  return (
    <article className="w-full space-y-4">
      <header className="rounded-2xl border border-[#C9A24B]/35 bg-[#07132e]/95 p-5 shadow-xl sm:p-7">
        <p className="text-xs font-semibold uppercase tracking-wide text-[#E6C775]">
          Lecture {curriculumNumber} · {lecture.numberLabel} · {lecture.sourceRef}
        </p>
        <h1 className="mt-2 text-2xl font-black leading-tight text-white sm:text-3xl">
          {lecture.title}
        </h1>
        <p className="mt-3 max-w-4xl text-sm leading-relaxed text-slate-300">
          {lecture.subtitle}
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
        <LectureModule isDark />
      </Suspense>

      {lecture.quiz.length > 0 && (
        <QuizPanel lectureTitle={lecture.title} questions={lecture.quiz} />
      )}

      <ClinicalDisclaimer sourceRef={lecture.sourceRef} />

      <footer className="flex flex-col gap-3 rounded-xl border border-[#C9A24B]/20 bg-[#07132e]/70 p-4 text-xs leading-relaxed text-slate-400 sm:flex-row sm:items-center sm:justify-between">
        <p>{lecture.title}</p>
        <div className="flex flex-wrap gap-2">
          {SOURCE_PDFS[lectureId].map((pdf) => (
            <a
              key={pdf}
              href={`./assets/periodontics-interactive/${pdf}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-10 shrink-0 items-center rounded-lg border border-[#C9A24B]/40 px-3 py-2 font-semibold text-[#E6C775] transition-colors hover:bg-[#C9A24B]/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A24B]"
            >
              Open source PDF
            </a>
          ))}
        </div>
      </footer>
    </article>
  );
}
