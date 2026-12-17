import { Suspense, lazy, useCallback, useEffect, useRef, type ReactNode } from 'react';
import { LECTURES_META } from './data/lecturesMeta';
import type { LectureId } from './types/lecture';
import './content.css';

const LECTURE_VIEWS = {
  'lecture-4': lazy(() => import('./components/lectures/lecture4/Lecture4View')),
  'lecture-5': lazy(() => import('./components/lectures/lecture5/Lecture5View')),
  'lecture-6': lazy(() => import('./components/lectures/lecture6/Lecture6View')),
  'lecture-7': lazy(() => import('./components/lectures/lecture7/Lecture7View')),
};

export interface OrthodonticsLectureContentProps {
  lectureId: LectureId;
}

function ReadyContent({ children, onReady }: { children: ReactNode; onReady: () => void }) {
  useEffect(onReady, [onReady]);
  return children;
}

function LectureContent({ lectureId }: OrthodonticsLectureContentProps) {
  const activeLecture = LECTURES_META.find((lecture) => lecture.id === lectureId)!;
  const LectureView = LECTURE_VIEWS[lectureId];
  const rootRef = useRef<HTMLElement>(null);
  const pendingJumpRef = useRef<string | null>(null);
  const titleId = `lec${activeLecture.number}-title`;
  const lectureLabel = String(activeLecture.number).padStart(2, '0');

  const scrollToSection = useCallback((sectionId: string) => {
    const section = rootRef.current?.querySelector<HTMLElement>(`#${sectionId}`);
    if (!section) {
      pendingJumpRef.current = sectionId;
      return;
    }
    pendingJumpRef.current = null;
    section.tabIndex = -1;
    section.focus({ preventScroll: true });
    section.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      block: 'start',
    });
  }, []);

  const onReady = useCallback(() => {
    if (pendingJumpRef.current) scrollToSection(pendingJumpRef.current);
  }, [scrollToSection]);

  return (
    <article
      ref={rootRef}
      aria-labelledby={titleId}
      className="ortho-04-07 w-full max-w-[1200px] mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-8 bg-[#0B1F4D] text-[#FAF8F3]"
    >
      <section aria-labelledby={titleId} className="bg-[#0B1F4D] border border-[rgba(230,232,236,0.16)] rounded-xl p-5 sm:p-7">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <p className="m-0 text-xs font-bold tracking-[0.12em] text-[#C9A24B]">5TH-YEAR CURRICULUM • ORTHODONTICS • LECTURE {lectureLabel}</p>
            <h2 id={titleId} className="text-2xl sm:text-3xl font-extrabold text-[#FAF8F3] tracking-tight text-balance">
              {activeLecture.title}
            </h2>
            <p className="text-sm sm:text-base text-[#E6E8EC] leading-relaxed">{activeLecture.subtitle}</p>
          </div>
          <details className="w-full lg:max-w-[380px] bg-[#071433] border border-[rgba(230,232,236,0.16)] rounded-xl p-4">
            <summary className="cursor-pointer text-sm font-bold text-[#C9A24B]">Learning Objectives v</summary>
            <ul className="space-y-2">
              {activeLecture.objectives.map((objective, index) => (
                <li key={objective} className="flex items-start gap-2.5 text-sm text-[#E6E8EC] leading-relaxed">
                  <span className="font-mono font-bold text-[#C9A24B] shrink-0">{String(index + 1).padStart(2, '0')}.</span>
                  <span>{objective}</span>
                </li>
              ))}
            </ul>
          </details>
        </div>
        <nav aria-label={`Lecture ${lectureLabel} module navigation`} className="mt-6 pt-4 border-t border-[#E6E8EC] flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-[#E6E8EC] mr-1">Jump to module:</span>
          {activeLecture.sandboxes.map((sandbox) => (
            <button
              key={sandbox.id}
              type="button"
              onClick={() => scrollToSection(sandbox.id)}
              className="min-w-0 max-w-full px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#071433] border border-[rgba(230,232,236,0.22)] text-[#FAF8F3] hover:border-[#1B3A8C] hover:bg-[#1B3A8C] transition-colors cursor-pointer"
            >
              <span className="text-[#C9A24B] mr-1.5">{sandbox.kind === '3D Sandbox' ? 'CLINICAL MODEL' : sandbox.kind === '2D Sandbox' ? 'CLINICAL LAB' : 'SELF-ASSESSMENT'}</span>
              {sandbox.kind === 'Knowledge Check' ? 'Clinical Concept Check' : sandbox.label.replace(/\b(?:2D|3D)\b/gi, '').replace(/\s{2,}/g, ' ').trim()}
            </button>
          ))}
        </nav>
      </section>

      <Suspense fallback={
        <div role="status" className="bg-[#071433] border border-[rgba(230,232,236,0.16)] rounded-xl p-8 text-center text-sm font-medium text-[#E6E8EC]">
          Loading clinical topics and case labs for Lecture {lectureLabel}…
        </div>
      }>
        <ReadyContent onReady={onReady}>
          <LectureView meta={activeLecture} />
        </ReadyContent>
      </Suspense>

    </article>
  );
}

export default function OrthodonticsLectureContent(props: OrthodonticsLectureContentProps) {
  return <LectureContent key={props.lectureId} {...props} />;
}
