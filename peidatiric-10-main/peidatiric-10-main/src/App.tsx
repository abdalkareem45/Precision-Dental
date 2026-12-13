import { createElement, lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { LectureId, LectureTab } from './types';
import { BrandLogo } from './components/brand/BrandLogo';
import { Lec1Exam } from './components/lectures/Lec1Exam';
import { Lec2Intraoral } from './components/lectures/Lec2Intraoral';
import { Lec3Behavior } from './components/lectures/Lec3Behavior';
import { Lec7TraumaExamFractures } from './components/lectures/Lec7TraumaExamFractures';
import { Lec8VitalPulpImmature } from './components/lectures/Lec8VitalPulpImmature';
import { Lec9ReactionsToTrauma } from './components/lectures/Lec9ReactionsToTrauma';
import { Lec10LuxationAvulsion } from './components/lectures/Lec10LuxationAvulsion';
import { Lec11RootFracturesBurns } from './components/lectures/Lec11RootFracturesBurns';
import { LecSystemicSpecialNeeds } from './components/lectures/LecSystemicSpecialNeeds';
import { GrandRoundsQuiz } from './components/lectures/GrandRoundsQuiz';
import { ADDITIONAL_PEDIATRIC_TABS } from './data/additionalPediatricTabs';
import { mountLectureShell, updateLectureShell } from '../../../scripts/precision-lecture-shell.js';
import { createLectureDirectory } from '../../../scripts/lecture-directory.js';

const AdditionalPediatricLecture = lazy(() =>
  import('./components/lectures/AdditionalPediatricLecture').then((module) => ({
    default: module.AdditionalPediatricLecture,
  })),
);
export default function App() {
  const [activeTab, setActiveTab] = useState<LectureId>('lec1');
  const [unavailableLecture, setUnavailableLecture] = useState<number | null>(null);
  const [directoryOpen, setDirectoryOpen] = useState(() => !window.location.hash);

  const tabs = useMemo<LectureTab[]>(() => [
    {
      id: 'lec1',
      badge: 'Lec 1',
      title: 'Mouth & TMJ Exam',
      arabicTitle: 'فحص الفم والمفصل',
      iconName: 'Stethoscope',
      summary: 'History taking, parent reporting challenges, extraoral signs, TMJ opening (40-45mm), and lip competence.',
    },
    {
      id: 'lec2',
      badge: 'Lec 2',
      title: 'Intraoral & 3 C’s',
      arabicTitle: 'الأنسجة الرخوة والصلبة',
      iconName: 'Layers',
      summary: 'Soft tissue 3 C’s (Color, Contour, Consistency), high labial frenum, tongue-tie, and 6 treatment phases.',
    },
    {
      id: 'lec3',
      badge: 'Lec 3',
      title: 'Child Behavior & Triangle',
      arabicTitle: 'إدارة سلوك الأطفال',
      iconName: 'Users',
      summary: 'The Pedodontic Triangle, developmental milestones (2-5 yrs), Binet IQ, fears, clinic scheduling, and attire.',
    },
    {
      id: 'lec7',
      badge: 'Lec 7',
      title: 'Trauma 2: Exam & Reattachment',
      arabicTitle: 'إصابات الأسنان وإعادة اللصق',
      iconName: 'Wand2',
      summary: 'Methods of exam, tetanus protocol, crown craze vs fractures, and step-by-step fragment reattachment.',
    },
    {
      id: 'lec8',
      badge: 'Lec 8',
      title: 'Trauma 3: Vital Pulp & REPs',
      arabicTitle: 'اللب الحي وتجديد الأنسجة',
      iconName: 'Sparkles',
      summary: 'Cvek shallow pulpotomy, apexogenesis, blunderbuss canals, MTA apexification, and complete AAE REP protocol.',
    },
    {
      id: 'lec9',
      badge: 'Lec 9',
      title: 'Trauma 4: Reactions & Ellis-Davey',
      arabicTitle: 'استجابة السن وتصنيف إليس',
      iconName: 'Flame',
      summary: 'Hyperemia, internal hemorrhage, calcific metamorphosis, pink spot resorption, and Ellis & Davey classes I-IX.',
    },
    {
      id: 'lec10',
      badge: 'Lec 10',
      title: 'Trauma 5: Luxation & Avulsion',
      arabicTitle: 'انخلاع وانغراس الأسنان',
      iconName: 'ShieldAlert',
      summary: 'Intrusion, extrusion, lateral luxation, storage media rankings, flexible splinting, and avulsion flowchart.',
    },
    {
      id: 'lec11',
      badge: 'Lec 11',
      title: 'Trauma 6: Root Fractures & Burns',
      arabicTitle: 'كسور الجذور وحروق الفم',
      iconName: 'Activity',
      summary: 'Apical vs middle vs cervical third fractures, 4 healing types, rigid splinting, and electrical oral burns.',
    },
    {
      id: 'systemic',
      badge: 'Systemic',
      title: 'Special Needs & Systemic',
      arabicTitle: 'الأمراض الجهازية والاحتياجات',
      iconName: 'Heart',
      summary: 'IE antibiotic prophylaxis calculator, Hemophilia (no blocks!), Leukemia platelet rules, Epilepsy, and Diabetes.',
    },
    {
      id: 'quiz',
      badge: 'Grand Rounds',
      title: 'Clinical Case Simulator',
      arabicTitle: 'الحالات السريرية التفاعلية',
      iconName: 'Award',
      summary: 'Interactive clinical case scenarios testing emergency trauma diagnosis, drug dosing, and pediatric decisions.',
    },
    ...ADDITIONAL_PEDIATRIC_TABS,
  ], []);

  const shellLectures = useMemo(() => Array.from({ length: 25 }, (_, index) => {
    const number = index + 1;
    const tab = tabs.find(item => Number(item.badge.match(/\d+/)?.[0]) === number);
    const missingTitles: Record<number, string> = {
      4: 'Child behavior and non-pharmacologic management',
      5: 'Crown and root fractures with pediatric pulp therapy',
      6: 'Luxation, avulsion, and pediatric trauma protocols',
    };
    return tab
      ? { id: tab.id, target: tab.id, number, title: tab.title, summary: tab.summary }
      : { id: `missing-${number}`, target: `missing-${number}`, number, title: missingTitles[number] ?? `Lecture ${number}`, unavailable: true };
  }), [tabs]);

  const shellTools = useMemo(() => [
    { id: 'tool-exam', target: 'lec1', number: 0, title: 'Pediatric Clinical Examination' },
    { id: 'tool-trauma', target: 'lec10', number: 0, title: 'Trauma Management Protocol' },
    { id: 'tool-dosage', target: 'systemic', number: 0, title: 'Weight-Based Sedation & LA Calculator' },
    { id: 'tool-grand-rounds', target: 'quiz', number: 0, title: 'Clinical Grand Rounds Quiz' },
  ], []);

  const additionalLecture = ADDITIONAL_PEDIATRIC_TABS.find((tab) => tab.id === activeTab);

  const selectLecture = (number: number) => {
    const selected = shellLectures.find(lecture => lecture.number === number);
    if (!selected) return;
    setDirectoryOpen(false);
    if (selected.unavailable) {
      setUnavailableLecture(selected.number);
    } else {
      setUnavailableLecture(null);
      setActiveTab(selected.target as LectureId);
    }
    const hash = `#lecture-${number}`;
    if (window.location.hash !== hash) window.location.hash = hash;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const syncFromHash = () => {
      if (!window.location.hash) {
        setDirectoryOpen(true);
        setUnavailableLecture(null);
        return;
      }
      const number = Number(window.location.hash.match(/^#lecture-(\d+)$/i)?.[1]);
      if (Number.isInteger(number)) selectLecture(number);
    };
    syncFromHash();
    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, [shellLectures]);

  useEffect(() => {
    const handleShellNavigation = (event: Event) => {
      const { id, type } = (event as CustomEvent<{ id: string; type: string }>).detail;
      if (type === 'tool') {
        setDirectoryOpen(false);
        setUnavailableLecture(null);
        setActiveTab(id as LectureId);
        return;
      }
      const selected = shellLectures.find(lecture => lecture.id === id);
      if (!selected) return;
      selectLecture(selected.number);
    };
    const dispose = mountLectureShell({
      subject: 'Pediatric Dentistry',
      subjectKey: 'pediatric-dentistry',
      count: 25,
      lectures: shellLectures,
      tools: shellTools,
      hideSelectors: ['#root > div > header'],
    });
    window.addEventListener('precision-dental:shell-navigate', handleShellNavigation);
    return () => {
      window.removeEventListener('precision-dental:shell-navigate', handleShellNavigation);
      dispose();
    };
  }, [shellLectures, shellTools]);

  useEffect(() => {
    const currentLecture = unavailableLecture
      ? shellLectures.find(lecture => lecture.number === unavailableLecture)
      : shellLectures.find(lecture => lecture.target === activeTab);
    updateLectureShell(directoryOpen ? null : currentLecture?.id ?? null, directoryOpen ? 'Choose a lecture to begin' : currentLecture?.title);
  }, [activeTab, shellLectures, unavailableLecture, directoryOpen]);

  return (
    <div className="min-h-screen bg-[#102563] text-white flex flex-col font-montserrat">
      {/* Main Content Area */}
      <main
        id="lecture-panel"
        aria-label="Pediatric Dentistry lecture content"
        tabIndex={0}
        className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 py-4 sm:py-6 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C9A24B]"
      >
        {directoryOpen ? createLectureDirectory(
          { createElement },
          'Pediatric Dentistry',
          shellLectures,
          lecture => selectLecture(lecture.number ?? 1),
        ) : unavailableLecture ? (
          <section className="rounded-2xl border border-[#C9A24B]/50 bg-[#162E6E] p-6 text-white" role="status">
            <h1 className="text-xl font-bold">Lecture {unavailableLecture} source unavailable</h1>
            <p className="mt-3 text-sm text-slate-200">The supplied project does not contain this lecture module. The curriculum slot is reserved; no lesson content has been invented.</p>
          </section>
        ) : (
          <>
            {activeTab === 'lec1' && <Lec1Exam />}
            {activeTab === 'lec2' && <Lec2Intraoral />}
            {activeTab === 'lec3' && <Lec3Behavior />}
            {activeTab === 'lec7' && <Lec7TraumaExamFractures />}
            {activeTab === 'lec8' && <Lec8VitalPulpImmature />}
            {activeTab === 'lec9' && <Lec9ReactionsToTrauma />}
            {activeTab === 'lec10' && <Lec10LuxationAvulsion />}
            {activeTab === 'lec11' && <Lec11RootFracturesBurns />}
            {activeTab === 'systemic' && <LecSystemicSpecialNeeds />}
            {activeTab === 'quiz' && <GrandRoundsQuiz />}
            {additionalLecture && (
          <Suspense
            fallback={
              <div role="status" aria-live="polite" className="rounded-xl bg-white p-8 text-center text-sm text-[#52607A]">
                Loading interactive pediatric lecture…
              </div>
            }
          >
            <AdditionalPediatricLecture lectureNumber={additionalLecture.lectureNumber} />
          </Suspense>
            )}
          </>
        )}
      </main>

      {/* Brand Footer */}
      <footer className="bg-[#0B1F4D] text-white border-t border-[#C9A24B]/30 mt-12 py-8 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <BrandLogo size="md" theme="dark" showSubtitle={true} />

          <div className="text-center md:text-right text-xs text-gray-300 space-y-1">
            <p className="font-semibold text-white">
              Pedodontics &amp; Preventive Dentistry Department
            </p>
            <p>
              University of Baghdad • College of Dentistry (Fifth Year Curriculum)
            </p>
            <p className="text-[#C9A24B] font-medium text-[11px] pt-1">
              HEALTH • CONFIDENCE • BEAUTIFUL SMILES — PRECISION IN EVERY SMILE
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
