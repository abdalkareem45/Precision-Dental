import { createElement, useCallback, useEffect, useMemo, useState } from 'react';
import { LECTURES_META as FIRST_LECTURES } from '../../lecture-1-10/src/data/lecturesMeta';
import { LECTURES_META as MIDDLE_LECTURES } from '../../lecture-11-20/src/data/lecturesMeta';
import { LECTURES_DATA as LAST_LECTURES } from '../../lecture-21-29/src/data/lecturesData';
import { mountLectureShell, updateLectureShell } from '../../../scripts/precision-lecture-shell.js';
import { createLectureDirectory } from '../../../scripts/lecture-directory.js';
import './index.css';

type LectureSource = {
  directory: string;
  hash: string;
};

type LectureTab = {
  number: number;
  shortTitle: string;
  title: string;
  source: LectureSource | null;
};

const middleLectureSources: Record<number, string> = {
  11: 'lec-11-12',
  12: 'lec-12',
  13: 'lec-13',
  15: 'lec-15',
  16: 'lec-16-17',
  17: 'lec-16-17',
  18: 'lec-18-19',
  19: 'lec-18-19',
  20: 'lec-20',
};

const MIDDLE_TITLES: Record<number, { shortTitle: string; title: string }> = {
  11: { shortTitle: 'Ulcerative lesions', title: 'Ulcerative, Vesicular & Bullous Lesions' },
  12: { shortTitle: 'TMJ disorders', title: 'Temporomandibular Joint Disorders' },
  13: { shortTitle: 'Lab tests', title: 'Laboratory Tests: Endocrine, Hepatic & Renal' },
  15: { shortTitle: 'Hematology', title: 'Hematological Exam & Diagnostic Biopsy' },
  16: { shortTitle: 'Orofacial pain I', title: 'Orofacial Pain (combined source module for Lectures 16–17)' },
  17: { shortTitle: 'Orofacial pain II', title: 'Orofacial Pain (combined source module for Lectures 16–17)' },
  18: { shortTitle: 'Salivary glands I', title: 'Salivary Gland Diseases (combined source module for Lectures 18–19)' },
  19: { shortTitle: 'Salivary glands II', title: 'Salivary Gland Diseases (combined source module for Lectures 18–19)' },
  20: { shortTitle: 'Pigmented lesions', title: 'Pigmented Lesions of the Oral Mucosa' },
};

const LECTURE_TABS: LectureTab[] = [
  ...FIRST_LECTURES.map((lecture) => ({
    number: lecture.id,
    shortTitle: lecture.shortTitle,
    title: lecture.title,
    source: { directory: 'lecture-1-10', hash: `lecture-${lecture.id}` },
  })),
  ...Object.entries(middleLectureSources).map(([numberText, sourceHash]) => {
    const number = Number(numberText);
    const metadata = sourceHash
      ? MIDDLE_LECTURES.find((lecture) => lecture.id === sourceHash)
      : undefined;
    const fallback = MIDDLE_TITLES[number];
    return {
      number,
      shortTitle: fallback?.shortTitle ?? metadata?.shortLabel ?? `Lecture ${number}`,
      title: fallback?.title ?? metadata?.title ?? `Lecture ${number}`,
      source: sourceHash ? { directory: 'lecture-11-20', hash: sourceHash } : null,
    };
  }),
  ...LAST_LECTURES.map((lecture) => ({
    number: lecture.number,
    shortTitle: lecture.shortTitle,
    title: lecture.fullTitle,
    source: { directory: 'lecture-21-29', hash: `lecture-${lecture.number}` },
  })),
];

const shellLectures = LECTURE_TABS.map((lecture, index) => ({
  id: String(lecture.number),
  number: index + 1,
  displayNumber: String(index + 1).padStart(2, '0'),
  badge: `LECTURE ${String(index + 1).padStart(2, '0')}`,
  title: lecture.title,
  unavailable: !lecture.source,
}));

function getLectureFromHash() {
  const number = Number(window.location.hash.match(/^#lecture-(\d+)$/i)?.[1]);
  return LECTURE_TABS.some((lecture) => lecture.number === number) ? number : null;
}

export default function App() {
  const [activeNumber, setActiveNumber] = useState<number | null>(getLectureFromHash);
  const [directoryOpen, setDirectoryOpen] = useState(() => getLectureFromHash() === null);
  const [loadedLectureNumber, setLoadedLectureNumber] = useState<number | null>(null);
  const activeLecture = useMemo(
    () => LECTURE_TABS.find((lecture) => lecture.number === activeNumber) ?? LECTURE_TABS[0],
    [activeNumber],
  );
  const activePosition = activeNumber === null ? null : LECTURE_TABS.findIndex((lecture) => lecture.number === activeNumber) + 1;

  useEffect(() => {
    const syncFromHash = () => {
      const number = getLectureFromHash();
      setActiveNumber(number);
      setLoadedLectureNumber(null);
      setDirectoryOpen(number === null);
    };
    window.addEventListener('hashchange', syncFromHash);
    window.addEventListener('popstate', syncFromHash);
    return () => {
      window.removeEventListener('hashchange', syncFromHash);
      window.removeEventListener('popstate', syncFromHash);
    };
  }, []);

  useEffect(() => {
    document.title = directoryOpen
      ? 'Oral Medicine Lectures | Precision Dental'
      : `Lecture ${String(activePosition).padStart(2, '0')}: ${activeLecture.shortTitle} | Precision Dental`;
  }, [activeLecture, activeNumber, directoryOpen]);

  const selectLecture = useCallback((number: number) => {
    setActiveNumber(number);
    setLoadedLectureNumber(null);
    setDirectoryOpen(false);
    const hash = `#lecture-${number}`;
    if (window.location.hash !== hash) window.location.hash = hash;
  }, []);

  useEffect(() => {
    const handleShellNavigation = (event: Event) => {
      const { id } = (event as CustomEvent<{ id: string }>).detail;
      const number = Number(id);
      if (Number.isInteger(number) && shellLectures.some(lecture => lecture.id === String(number))) selectLecture(number);
    };
    const dispose = mountLectureShell({
      subject: 'Oral Medicine',
      subjectKey: 'oral-medicine',
      count: 28,
      lectures: shellLectures,
      hideSelectors: ['.portal-header', '.lecture-rail'],
    });
    window.addEventListener('precision-dental:shell-navigate', handleShellNavigation);
    return () => {
      window.removeEventListener('precision-dental:shell-navigate', handleShellNavigation);
      dispose();
    };
  }, [selectLecture]);

  useEffect(() => {
    const lecture = LECTURE_TABS.find(item => item.number === activeNumber);
    updateLectureShell(directoryOpen ? null : String(activeNumber), directoryOpen ? 'Choose a lecture to begin' : lecture?.title ?? 'Choose a lecture to begin');
  }, [activeNumber, directoryOpen]);


  const iframeSource = activeLecture.source
    ? `./${activeLecture.source.directory}/index.html?embedded=1#${activeLecture.source.hash}`
    : null;

  return (
    <div className="portal">
      {directoryOpen ? (
        <main>
          {createLectureDirectory(
            { createElement },
            'Oral Medicine',
            shellLectures.map(lecture => ({
              ...lecture,
              href: `#lecture-${lecture.id}`,
              summary: lecture.unavailable ? undefined : 'Explore clinical presentation, differential diagnosis, diagnostic workup, and oral medicine management.',
            })),
            lecture => selectLecture(Number(lecture.id ?? 1)),
          )}
        </main>
      ) : (
        <main
          className="lecture-panel"
          id="lecture-panel"
          tabIndex={0}
        >
          {iframeSource ? (
            <div className="lecture-frame">
              <iframe
                key={activeLecture.number}
                title={`Lecture ${String(activePosition).padStart(2, '0')}: ${activeLecture.title}`}
                src={iframeSource}
                allow="fullscreen"
                onLoad={() => setLoadedLectureNumber(activeLecture.number)}
              />
              {loadedLectureNumber !== activeLecture.number && (
                <div className="lecture-loading" role="status" aria-label="Loading lecture">
                  <span className="lecture-loading-spinner" aria-hidden="true" />
                  <span>Loading lecture…</span>
                </div>
              )}
            </div>
          ) : (
            <section className="missing-source" role="status">
              <h2>Lecture 14 source unavailable</h2>
              <p>
                The supplied archives do not include a Lecture 14 module or source file. This tab is
                reserved for Lecture 14; no lecture content has been invented.
              </p>
            </section>
          )}
        </main>
      )}

      <footer className="portal-footer">
        Educational use only. Clinical decisions require review by a qualified practitioner.
      </footer>
    </div>
  );
}
