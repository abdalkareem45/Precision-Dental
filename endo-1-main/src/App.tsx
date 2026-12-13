import { createElement, lazy, Suspense, useEffect, useState } from 'react';
import { Box, Stethoscope, Syringe } from 'lucide-react';
import { LECTURES as CURRICULUM_LECTURES } from './lectures/curriculum/data/lectures';
import { mountLectureShell, updateLectureShell } from '../../scripts/precision-lecture-shell.js';
import { createLectureDirectory } from '../../scripts/lecture-directory.js';

const Lecture01 = lazy(() => import('./Lecture01'));
const Lecture02 = lazy(() => import('./lectures/lecture-02/App'));
const Curriculum = lazy(() => import('./lectures/curriculum/App'));
const AdditionalLecture = lazy(() => import('./lectures/AdditionalEndodonticsLecture'));

const lectures = [
  {
    id: 'lecture-1',
    number: 1,
    title: 'Endodontic Diagnosis',
    description: 'Explore tooth anatomy, pulpal pain, clinical tests, cracked teeth, and diagnostic cases.',
    icon: Stethoscope,
    component: Lecture01,
  },
  {
    id: 'lecture-2',
    number: 2,
    title: 'Pain Control in Endodontics',
    description: 'Study neurophysiology, local anesthesia, supplemental techniques, and referred pain with simulators and a knowledge check.',
    icon: Syringe,
    component: Lecture02,
  },
  ...CURRICULUM_LECTURES.map(lecture => ({
    id: lecture.id,
    number: lecture.lectureNumberLabel.replace('Lecture ', ''),
    title: lecture.title,
    description: lecture.subtitle,
    icon: Box,
    component: () => (
      <main>
        <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6">
          <p className="text-sm font-bold text-precision-gold">{lecture.lectureNumberLabel}</p>
          <h1 className="mt-2 text-2xl font-bold sm:text-3xl">{lecture.title}</h1>
          <p className="mt-2 text-sm text-marble-grey">{lecture.subtitle}</p>
        </div>
        <Curriculum lectureId={lecture.id} />
      </main>
    ),
  })),
  {
    id: 'lecture-10',
    number: 10,
    title: 'Restoration of Endodontically Treated Teeth',
    description: 'Explore post-core restorations, ferrule biomechanics, and clinical protocols.',
    icon: Box,
    component: () => <AdditionalLecture lectureNumber={10} />,
  },
  {
    id: 'lecture-11',
    number: 11,
    title: 'Endodontic-Periodontal Relation',
    description: 'Explore pulpal-periodontal pathways, lesion diagnosis, and management.',
    icon: Box,
    component: () => <AdditionalLecture lectureNumber={11} />,
  },
  {
    id: 'lecture-12',
    number: 12,
    title: 'Microbiology in Endodontics',
    description: 'Study root canal biofilms, infection pathways, and antimicrobial strategies.',
    icon: Box,
    component: () => <AdditionalLecture lectureNumber={12} />,
  },
  {
    id: 'lecture-13',
    number: 13,
    title: 'Tooth Discoloration and Bleaching',
    description: 'Explore discoloration causes, bleaching chemistry, and safe clinical protocols.',
    icon: Box,
    component: () => <AdditionalLecture lectureNumber={13} />,
  },
];

function selectedLecture() {
  return lectures.find(lecture => `#${lecture.id}` === window.location.hash);
}

export default function App() {
  const [lecture, setLecture] = useState(selectedLecture);

  useEffect(() => {
    const handleShellNavigation = (event: Event) => {
      const { id } = (event as CustomEvent<{ id: string }>).detail;
      const next = lectures.find(item => item.id === id);
      if (!next) return;
      setLecture(next);
      if (window.location.hash !== `#${id}`) window.location.hash = id;
      window.scrollTo({ top: 0, behavior: 'instant' });
    };
    const dispose = mountLectureShell({
      subject: 'Endodontics',
      subjectKey: 'endodontics',
      count: 13,
      lectures: lectures.map((item, index) => ({ id: item.id, number: index + 1, title: item.title })),
      hideSelectors: ['#root > div > nav[aria-label="Endodontics lectures"]', '.endo-curriculum-toolbar button[aria-label^="Switch curriculum"]'],
    });
    window.addEventListener('precision-dental:shell-navigate', handleShellNavigation);
    return () => {
      window.removeEventListener('precision-dental:shell-navigate', handleShellNavigation);
      dispose();
    };
  }, []);

  useEffect(() => {
    const syncLecture = () => setLecture(selectedLecture());
    window.addEventListener('hashchange', syncLecture);
    return () => window.removeEventListener('hashchange', syncLecture);
  }, []);

  useEffect(() => {
    const { overflowX, overflowY } = document.body.style;
    const isCurriculumLecture = lecture && CURRICULUM_LECTURES.some(item => item.id === lecture.id);
    if (!isCurriculumLecture) {
      document.body.style.overflowX = 'hidden';
      document.body.style.overflowY = 'auto';
    }
    return () => {
      document.body.style.overflowX = overflowX;
      document.body.style.overflowY = overflowY;
    };
  }, [lecture?.id]);

  useEffect(() => {
    document.title = lecture
      ? `Lecture ${lecture.number}: ${lecture.title} | Precision Dental`
      : 'Endodontics | Precision Dental';
    updateLectureShell(lecture?.id ?? null, lecture?.title ?? 'Choose a lecture to begin');
  }, [lecture]);

  const ActiveLecture = lecture?.component;

  return (
    <div className="min-h-screen flex flex-col bg-[#102563] text-ivory-white">
      <div key={lecture?.id ?? 'lectures'} className="flex-1">
        {ActiveLecture ? (
          <Suspense fallback={<p role="status" className="p-8 text-center">Loading lecture…</p>}>
            <ActiveLecture />
          </Suspense>
        ) : (
          <main>
            {createLectureDirectory(
              { createElement },
              'Endodontics',
              lectures.map((item, index) => ({
                id: item.id,
                number: index + 1,
                href: `#${item.id}`,
                title: item.title,
                summary: item.description,
              })),
              lecture => window.dispatchEvent(new CustomEvent('precision-dental:shell-navigate', {
                detail: { id: String(lecture.id ?? ''), number: lecture.number, type: 'lecture' },
              })),
            )}
          </main>
        )}
      </div>
    </div>
  );
}
