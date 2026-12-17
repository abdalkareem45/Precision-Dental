import { createElement, lazy, Suspense, useEffect, useMemo, useState } from 'react';
import LegacyApp from './LegacyApp';
import { LECTURES_META as INTERACTIVE_LECTURES } from './data/lecturesMeta';
import { LECTURES_DATA as ORAL_SURGERY_LECTURES } from './oral-surgery-10-16/data/lecturesData';
import { LECTURES_META as OMFS_LECTURES } from './omfs-17-22/data/lecturesMeta';
import { mountLectureShell, updateLectureShell } from '../../scripts/precision-lecture-shell.js';
import { createLectureDirectory } from '../../scripts/lecture-directory.js';

const StudioApp = lazy(() => import('./StudioApp'));
const OralSurgeryStudio = lazy(() => import('./oral-surgery-10-16/App'));
const OmfsStudio = lazy(() => import('./omfs-17-22/App'));

type Collection = 'foundations' | 'studio' | 'oral-surgery-studio' | 'omfs';

function initialCollection(): Collection {
  const hash = window.location.hash;
  if (/^#foundation-[12]$/.test(hash)) return 'foundations';
  if (/^#lecture-(10|11|12|13|14|15|16)$/.test(hash)) return 'oral-surgery-studio';
  if (/^#lecture-(17|18|19|20|21|22)$/.test(hash)) return 'omfs';
  return /^#lecture-[1-7]$/.test(hash) ? 'studio' : 'foundations';
}

function buildShellLectures() {
  return [
    { id: 'oral-surgery-1', target: 'foundation-1', href: '#foundation-1', number: 1, title: 'Facial Fractures & ATLS' },
    { id: 'oral-surgery-2', target: 'foundation-2', href: '#foundation-2', number: 2, title: 'Fractures of the Mandible' },
    ...INTERACTIVE_LECTURES.map((lecture, index) => ({
      id: `oral-surgery-${index + 3}`,
      target: `studio-${lecture.id}`,
      href: `#lecture-${index + 1}`,
      number: index + 3,
      title: lecture.title,
    })),
    ...ORAL_SURGERY_LECTURES.map(lecture => ({
      id: `oral-surgery-${lecture.number}`,
      target: lecture.id,
      href: `#lecture-${lecture.number}`,
      number: lecture.number,
      title: lecture.title,
    })),
    ...OMFS_LECTURES.map(lecture => ({
      id: `oral-surgery-${lecture.number}`,
      target: lecture.id,
      href: `#lecture-${lecture.number}`,
      number: lecture.number,
      title: lecture.title,
    })),
  ].sort((a, b) => a.number - b.number);
}

function initialGlobalLecture() {
  const foundation = window.location.hash.match(/^#foundation-([12])$/)?.[1];
  if (foundation) return Number(foundation);
  const lecture = Number(window.location.hash.match(/^#lecture-(\d+)$/)?.[1]);
  if (lecture >= 1 && lecture <= 7) return lecture + 2;
  if (lecture >= 10 && lecture <= 22) return lecture;
  return 1;
}

export default function App() {
  const shellLectures = useMemo(buildShellLectures, []);
  const [collection, setCollection] = useState<Collection>(initialCollection);
  const [activeLectureNumber, setActiveLectureNumber] = useState(initialGlobalLecture);
  const [foundationLecture, setFoundationLecture] = useState(() => initialGlobalLecture() === 2 ? 'lec2' : 'lec1');
  const [directoryOpen, setDirectoryOpen] = useState(() => !window.location.hash);

  useEffect(() => {
    const handleShellNavigation = (event: Event) => {
      const { number } = (event as CustomEvent<{ number: number }>).detail;
      const lecture = shellLectures.find(item => item.number === number);
      if (!lecture) return;
      setDirectoryOpen(false);
      setActiveLectureNumber(number);
      if (number <= 2) {
        setCollection('foundations');
        setFoundationLecture(number === 1 ? 'lec1' : 'lec2');
        window.location.hash = `foundation-${number}`;
      } else if (number <= 9) {
        setCollection('studio');
        window.location.hash = `lecture-${number - 2}`;
      } else if (number <= 16) {
        setCollection('oral-surgery-studio');
        window.location.hash = `lecture-${number}`;
      } else {
        setCollection('omfs');
        window.location.hash = `lecture-${number}`;
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    const syncFromHash = () => {
      const number = initialGlobalLecture();
      setDirectoryOpen(!window.location.hash);
      setActiveLectureNumber(number);
      setCollection(initialCollection());
      if (number <= 2) setFoundationLecture(number === 2 ? 'lec2' : 'lec1');
    };
    const dispose = mountLectureShell({
      subject: 'Oral & Maxillofacial Surgery',
      subjectKey: 'oral-surgery',
      count: 22,
      lectures: shellLectures,
      hideSelectors: ['#root > div > header', '#root [data-pd-legacy-header]', '#root [data-pd-legacy-navigation]'],
    });
    window.addEventListener('precision-dental:shell-navigate', handleShellNavigation);
    window.addEventListener('hashchange', syncFromHash);
    return () => {
      window.removeEventListener('precision-dental:shell-navigate', handleShellNavigation);
      window.removeEventListener('hashchange', syncFromHash);
      dispose();
    };
  }, []);

  useEffect(() => {
    const lecture = shellLectures.find(item => item.number === activeLectureNumber);
    updateLectureShell(directoryOpen ? null : lecture?.id ?? null, directoryOpen ? 'Choose a lecture to begin' : lecture?.title ?? 'Choose a lecture to begin');
  }, [activeLectureNumber, directoryOpen]);

  return (
    <div className="min-h-screen bg-[#102563] text-white">
      {directoryOpen ? (
        <main>
          {createLectureDirectory(
            { createElement },
            'Oral & Maxillofacial Surgery',
            shellLectures,
            lecture => {
              const target = shellLectures.find(item => item.number === lecture.number);
              if (!target) return;
              window.dispatchEvent(new CustomEvent('precision-dental:shell-navigate', {
                detail: { id: target.target, number: target.number, type: 'lecture' },
              }));
            },
          )}
        </main>
      ) : collection === 'foundations' ? (
        <LegacyApp activeLecture={foundationLecture} />
      ) : (
        <Suspense
          fallback={
            <div className="mx-auto max-w-7xl px-4 py-12 text-center" role="status" aria-live="polite">
              Loading the interactive studio…
            </div>
          }
        >
          {collection === 'studio' && <StudioApp />}
          {collection === 'oral-surgery-studio' && <OralSurgeryStudio />}
          {collection === 'omfs' && <OmfsStudio />}
        </Suspense>
      )}
    </div>
  );
}
