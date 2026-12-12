import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { ArrowRight, BookOpen } from 'lucide-react';
import { CROWN_LECTURES, isFoundation, isVirtualLab, lectureHash, pageFromHash, type CrownPage } from './navigation';
import { mountLectureShell, updateLectureShell } from '../../scripts/precision-lecture-shell.js';

const shellLectures = CROWN_LECTURES.map((lecture, index) => ({
  id: lecture.id,
  number: index + 1,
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
    <div className="min-h-screen bg-[#102563] text-white">
      <main>
        {page === 'overview' ? (
          <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
            <h1 className="text-3xl font-extrabold">Crown &amp; Bridge</h1>
            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[#CBD5E1]">Choose one of {CROWN_LECTURES.length} learning modules, including the newly supplied Lectures 1–3 and nine interactive simulation modules. Source labels include split lectures 7A/7B and 10A/10B; Lectures 8 and 9 were not supplied.</p>
            <div className="mt-8 grid gap-4 md:grid-cols-2">
              {CROWN_LECTURES.map(lecture => (
                <a key={lecture.id} href={lectureHash(lecture.id)} onClick={event => { event.preventDefault(); selectPage(lecture.id); }}
                  className="flex flex-col rounded-2xl border p-5 text-white shadow-sm transition hover:border-[#DFBA63] focus-visible:outline-2 focus-visible:outline-gold"
                  style={{ backgroundImage: 'linear-gradient(145deg, #122B6B 0%, #0D2052 100%)', borderColor: 'rgba(201, 162, 75, 0.32)' }}>
                  <BookOpen size={25} className="mb-4 text-[#C9A24B]" aria-hidden="true" />
                  <span className="text-xs font-bold uppercase text-[#C9A24B]">{lecture.numberLabel}</span>
                  <h2 className="mt-2 block text-lg font-bold text-white opacity-100">{lecture.title}</h2>
                  <p className="mt-3 flex-1 text-sm leading-relaxed text-[#CBD5E1]">{lecture.summary}</p>
                  <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#E5C16C]">Open lecture <ArrowRight size={15} aria-hidden="true" /></span>
                </a>
              ))}
            </div>
            <p className="mt-8 text-xs leading-relaxed text-[#CBD5E1]">Educational simulations only. Simplified models and source-derived thresholds are not patient-specific treatment guidance; clinical use requires qualified professional review.</p>
          </div>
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
