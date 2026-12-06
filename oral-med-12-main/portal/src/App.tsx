import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { LECTURES_META as FIRST_LECTURES } from '../../lecture-1-10/src/data/lecturesMeta';
import { LECTURES_META as MIDDLE_LECTURES } from '../../lecture-11-20/src/data/lecturesMeta';
import { LECTURES_DATA as LAST_LECTURES } from '../../lecture-21-29/src/data/lecturesData';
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

const middleLectureSources: Record<number, string | null> = {
  11: 'lec-11-12',
  12: 'lec-12',
  13: 'lec-13',
  14: null,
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
  14: { shortTitle: 'Source unavailable', title: 'Lecture 14 content is not included in the supplied archives.' },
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
  ...Array.from({ length: 10 }, (_, index) => {
    const number = index + 11;
    const sourceHash = middleLectureSources[number];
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

function getLectureFromHash() {
  const number = Number(window.location.hash.match(/^#lecture-(\d+)$/i)?.[1]);
  return LECTURE_TABS.some((lecture) => lecture.number === number) ? number : 1;
}

export default function App() {
  const [activeNumber, setActiveNumber] = useState(getLectureFromHash);
  const tabRefs = useRef(new Map<number, HTMLButtonElement>());
  const activeLecture = useMemo(
    () => LECTURE_TABS.find((lecture) => lecture.number === activeNumber) ?? LECTURE_TABS[0],
    [activeNumber],
  );

  useEffect(() => {
    const syncFromHash = () => setActiveNumber(getLectureFromHash());
    window.addEventListener('hashchange', syncFromHash);
    window.addEventListener('popstate', syncFromHash);
    return () => {
      window.removeEventListener('hashchange', syncFromHash);
      window.removeEventListener('popstate', syncFromHash);
    };
  }, []);

  useEffect(() => {
    document.title = `Lecture ${activeLecture.number}: ${activeLecture.shortTitle} | Precision Dental`;
    tabRefs.current.get(activeNumber)?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [activeLecture, activeNumber]);

  const selectLecture = (number: number) => {
    setActiveNumber(number);
    const hash = `#lecture-${number}`;
    if (window.location.hash !== hash) window.history.pushState(null, '', hash);
  };

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex: number | undefined;
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % LECTURE_TABS.length;
    if (event.key === 'ArrowLeft') nextIndex = (index - 1 + LECTURE_TABS.length) % LECTURE_TABS.length;
    if (event.key === 'Home') nextIndex = 0;
    if (event.key === 'End') nextIndex = LECTURE_TABS.length - 1;
    if (nextIndex === undefined) return;
    event.preventDefault();
    const next = LECTURE_TABS[nextIndex];
    tabRefs.current.get(next.number)?.focus();
  };

  const iframeSource = activeLecture.source
    ? `./${activeLecture.source.directory}/index.html?embedded=1#${activeLecture.source.hash}`
    : null;

  return (
    <div className="portal">
      <header className="portal-header">
        <div>
          <h1>Oral Medicine Lectures 1–29</h1>
          <p>Interactive lecture workspaces · Use arrow keys to browse, then Enter to open a lecture</p>
        </div>
        <span className="lecture-count">29 lectures</span>
      </header>

      <div className="lecture-rail" role="tablist" aria-label="Oral Medicine lectures 1 through 29">
        {LECTURE_TABS.map((lecture, index) => {
          const selected = lecture.number === activeNumber;
          return (
            <button
              key={lecture.number}
              ref={(element) => {
                if (element) tabRefs.current.set(lecture.number, element);
                else tabRefs.current.delete(lecture.number);
              }}
              id={`lecture-tab-${lecture.number}`}
              className="lecture-tab"
              type="button"
              role="tab"
              aria-selected={selected}
              tabIndex={selected ? 0 : -1}
              onClick={() => selectLecture(lecture.number)}
              onKeyDown={(event) => handleTabKeyDown(event, index)}
            >
              <span className="lecture-number">Lec {lecture.number}</span>
              <span className="lecture-short-title">{lecture.shortTitle}</span>
            </button>
          );
        })}
      </div>

      <main
        className="lecture-panel"
        role="tabpanel"
        tabIndex={0}
        aria-labelledby={`lecture-tab-${activeLecture.number}`}
      >
        {iframeSource ? (
          <iframe
            key={activeLecture.number}
            title={`Lecture ${activeLecture.number}: ${activeLecture.title}`}
            src={iframeSource}
            allow="fullscreen"
          />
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

      <footer className="portal-footer">
        Educational use only. Clinical decisions require review by a qualified practitioner.
      </footer>
    </div>
  );
}
