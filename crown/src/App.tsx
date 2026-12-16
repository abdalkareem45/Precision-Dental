import { createElement, lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { CROWN_LECTURES, isFoundation, isVirtualLab, lectureHash, pageFromHash, type CrownPage } from './navigation';
import { mountLectureShell, updateLectureShell } from '../../scripts/precision-lecture-shell.js';
import { createLectureDirectory } from '../../scripts/lecture-directory.js';

const shellLectures = CROWN_LECTURES.map((lecture, index) => ({
  id: lecture.id,
  number: index + 1,
  displayNumber: lecture.numberLabel.replace(/^Lecture\s+/i, '').replace(/^([1-9])(?=\b)/, '0$1'),
  title: lecture.title,
}));

const CrownLectureStudio = lazy(() => import('./provided-lectures/App'));
const VirtualLab = lazy(() => import('./lectures/virtual-lab/App'));

export default function App() {
  const [page, setPage] = useState<CrownPage>(() => pageFromHash(window.location.hash));

  useEffect(() => {
    const syncPage = () => setPage(pageFromHash(window.location.hash));
    window.addEventListener('hashchange', syncPage);
    return () => window.removeEventListener('hashchange', syncPage);
  }, []);

  useEffect(() => {
    const lecture = CROWN_LECTURES.find(item => item.id === page);
    document.title = lecture
      ? `${lecture.numberLabel}: ${lecture.title} | Precision Dental`
      : 'Crown & Bridge | Precision Dental';
  }, [page]);

  const selectPage = useCallback((next: CrownPage) => {
    setPage(next);
    if (window.location.hash !== lectureHash(next)) window.location.hash = lectureHash(next);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  useEffect(() => {
    const handleShellNavigation = (event: Event) => {
      const { id } = (event as CustomEvent<{ id: string }>).detail;
      if (shellLectures.some(lecture => lecture.id === id)) selectPage(id as CrownPage);
    };
    const dispose = mountLectureShell({
      subject: 'Crown & Bridge',
      subjectKey: 'crown-and-bridge',
      count: 12,
      lectures: shellLectures,
      hideSelectors: ['#root > div > header', '#root [data-pd-legacy-header]'],
    });
    window.addEventListener('precision-dental:shell-navigate', handleShellNavigation);
    return () => {
      window.removeEventListener('precision-dental:shell-navigate', handleShellNavigation);
      dispose();
    };
  }, [selectPage]);

  useEffect(() => {
    const lecture = CROWN_LECTURES.find(item => item.id === page);
    updateLectureShell(page === 'overview' ? null : page, lecture?.title ?? 'Choose a lecture to begin');
  }, [page]);

  return (
    <div className="min-h-screen bg-[#0B1F4D] text-[#FAF8F3]">
      <main>
        {page === 'overview' ? createLectureDirectory(
        { createElement },
        'Crown & Bridge',
        CROWN_LECTURES.map((lecture, index) => ({
          id: lecture.id,
          number: index + 1,
          href: lectureHash(lecture.id),
          badge: `LECTURE ${lecture.numberLabel.replace(/^Lecture\s+/i, '')}`,
          title: lecture.title,
          summary: lecture.summary,
        })),
        lecture => selectPage(String(lecture.id ?? '') as CrownPage),
      ) : (
          <Suspense fallback={<p role="status" className="p-8 text-center">Loading lecture…</p>}>
            {isFoundation(page) && <CrownLectureStudio />}
            {isVirtualLab(page) && <VirtualLab key={page} lectureId={page} onSelectLecture={selectPage} />}
          </Suspense>
        )}
      </main>
    </div>
  );
}
