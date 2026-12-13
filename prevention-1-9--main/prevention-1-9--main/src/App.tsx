import { createElement, useEffect, useRef, useState } from 'react';
import { LECTURES_DATA } from './data/lecturesData';
import { CURRICULUM_LECTURES } from './data/curriculum';
import { PlatformHeader, type RoadmapStep } from './components/PlatformHeader';
import { LectureDrawer } from './components/LectureDrawer';
import { SearchModal } from './components/SearchModal';
import { ClinicalPearlsModal } from './components/ClinicalPearlsModal';
import { LectureQuiz } from './components/LectureQuiz';
import { LectureWorkspace, type ViewFilter } from './components/LectureWorkspace';
import { ALL_LECTURES } from './data/lectures';
import { createLectureDirectory } from '../../../scripts/lecture-directory.js';

// Clinical Case Models (Lectures 1–9)
import { HealthDimensions3D } from './components/visuals/3d/HealthDimensions3D';
import { SealantProcedure3D } from './components/visuals/3d/SealantProcedure3D';
import { MinimalInvasive3D } from './components/visuals/3d/MinimalInvasive3D';
import { BiofilmStephan3D } from './components/visuals/3d/BiofilmStephan3D';
import { SweetenersBiofilm3D } from './components/visuals/3d/SweetenersBiofilm3D';
import { FluorideCrystal3D } from './components/visuals/3d/FluorideCrystal3D';
import { Organogenesis3D } from './components/visuals/3d/Organogenesis3D';
import { PeriodontalPocket3D } from './components/visuals/3d/PeriodontalPocket3D';
import { DentalImplant3D } from './components/visuals/3d/DentalImplant3D';

// Clinical Charts & Procedures (Lectures 1–9)
import { Lec1Visuals } from './components/visuals/2d/Lec1Visuals';
import { Lec2Visuals } from './components/visuals/2d/Lec2Visuals';
import { Lec3Visuals } from './components/visuals/2d/Lec3Visuals';
import { Lec4Visuals } from './components/visuals/2d/Lec4Visuals';
import { Lec5Visuals } from './components/visuals/2d/Lec5Visuals';
import { Lec6Visuals } from './components/visuals/2d/Lec6Visuals';
import { Lec7Visuals } from './components/visuals/2d/Lec7Visuals';
import { Lec8Visuals } from './components/visuals/2d/Lec8Visuals';
import { Lec9Visuals } from './components/visuals/2d/Lec9Visuals';

import {
  BookOpen,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ClipboardList,
  Sparkles,
  Stethoscope,
} from 'lucide-react';

function lectureFromHash(): number {
  const match = window.location.hash.match(/^#lecture-(\d{1,2})$/);
  const id = match ? Number(match[1]) : 1;
  return id >= 1 && id <= 25 ? id : 1;
}

function readInitialTheme(): boolean {
  try {
    const saved = window.localStorage.getItem('precision-dental-prevention-theme');
    return saved ? saved === 'dark' : true;
  } catch {
    return true;
  }
}

export default function App() {
  const [activeLectureId, setActiveLectureId] = useState<number>(lectureFromHash);
  const [directoryOpen, setDirectoryOpen] = useState(() => !window.location.hash);
  const [workspaceFilter, setWorkspaceFilter] = useState<ViewFilter>('all');
  const [activeRoadmapStep, setActiveRoadmapStep] = useState<RoadmapStep>('concepts');
  const [syllabusExpanded, setSyllabusExpanded] = useState<boolean>(false);
  const [isDark, setIsDark] = useState(readInitialTheme);
  const [lectureDrawerOpen, setLectureDrawerOpen] = useState(false);
  const [searchModalOpen, setSearchModalOpen] = useState<boolean>(false);
  const [pearlsModalOpen, setPearlsModalOpen] = useState(false);
  const roadmapTargetRef = useRef<string | null>(null);

  const currentLecture = LECTURES_DATA[activeLectureId] ?? LECTURES_DATA[1];
  const activeVisualLecture =
    ALL_LECTURES.find((lecture) => lecture.number === activeLectureId) ?? ALL_LECTURES[0];
  const currentCurriculumLecture = CURRICULUM_LECTURES[activeLectureId - 1];

  useEffect(() => {
    const syncLecture = () => {
      setActiveLectureId(lectureFromHash());
      setDirectoryOpen(!window.location.hash);
      setWorkspaceFilter('all');
      setActiveRoadmapStep('concepts');
      setSyllabusExpanded(false);
    };
    window.addEventListener('hashchange', syncLecture);
    return () => window.removeEventListener('hashchange', syncLecture);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    document.documentElement.dataset.theme = isDark ? 'dark' : 'light';
    document.title = directoryOpen
      ? 'Preventive Dentistry Lectures | Precision Dental'
      : `Lecture ${activeLectureId}: ${currentCurriculumLecture.title} | Preventive Dentistry`;
    try {
      window.localStorage.setItem('precision-dental-prevention-theme', isDark ? 'dark' : 'light');
    } catch {
      // Theme selection remains available when storage is disabled.
    }
  }, [activeLectureId, currentCurriculumLecture.title, isDark, directoryOpen]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeLectureId]);

  useEffect(() => {
    const targetId = roadmapTargetRef.current;
    if (!targetId) return;
    const raf = requestAnimationFrame(() => {
      document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      roadmapTargetRef.current = null;
    });
    return () => cancelAnimationFrame(raf);
  }, [activeLectureId, workspaceFilter]);

  useEffect(() => {
    const sectionMap: { id: string; step: RoadmapStep }[] = [
      { id: 'section-core-concepts', step: 'concepts' },
      { id: 'section-clinical-case', step: 'case' },
      { id: 'section-procedure', step: 'procedure' },
      { id: 'section-clinical-pearls', step: 'pearls' },
      { id: 'section-board-quiz', step: 'quiz' },
    ];

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length === 0) return;
        const match = sectionMap.find((s) => s.id === visible[0].target.id);
        if (match) setActiveRoadmapStep(match.step);
      },
      { rootMargin: '-18% 0px -60% 0px', threshold: 0.05 }
    );

    for (const { id } of sectionMap) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, [activeLectureId, workspaceFilter]);

  const selectLecture = (id: number) => {
    if (!Number.isInteger(id) || id < 1 || id > 25) return;
    setDirectoryOpen(false);
    setActiveLectureId(id);
    setWorkspaceFilter('all');
    setActiveRoadmapStep('concepts');
    setSyllabusExpanded(false);
    if (window.location.hash !== `#lecture-${id}`) window.location.hash = `lecture-${id}`;
  };

  const handlePrevLecture = () => {
    if (activeLectureId > 1) selectLecture(activeLectureId - 1);
  };

  const handleNextLecture = () => {
    if (activeLectureId < 25) selectLecture(activeLectureId + 1);
  };

  const selectRoadmapStep = (step: RoadmapStep) => {
    const targetIds: Record<RoadmapStep, string> = {
      concepts: 'section-core-concepts',
      case: 'section-clinical-case',
      procedure: 'section-procedure',
      pearls: 'section-clinical-pearls',
      quiz: 'section-board-quiz',
    };
    const targetId = targetIds[step];
    setActiveRoadmapStep(step);

    if (activeLectureId > 9 && workspaceFilter !== 'all') {
      roadmapTargetRef.current = targetId;
      setWorkspaceFilter('all');
      return;
    }

    document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleWorkspaceFilterChange = (filter: ViewFilter) => {
    setWorkspaceFilter(filter);
    setActiveRoadmapStep(
      filter === '3d' ? 'case' : filter === '2d' ? 'procedure' : filter === 'concepts' ? 'pearls' : 'concepts'
    );
  };

  return (
    <div
      className={`pd-app min-h-screen flex flex-col font-sans selection:bg-[#C9A24B]/30 selection:text-[#0B1F4D] ${
        isDark
          ? 'bg-gradient-to-b from-[#102563] to-[#1B3A8C] text-white'
          : 'bg-[#FAF8F3] text-[#0B1F4D]'
      }`}
      data-theme={isDark ? 'dark' : 'light'}
    >
      <PlatformHeader
        lectureNumber={activeLectureId}
        lectureTitle={currentCurriculumLecture.title}
        isDirectory={directoryOpen}
        isDark={isDark}
        activeStep={activeRoadmapStep}
        onSelectStep={selectRoadmapStep}
        onOpenSearch={() => setSearchModalOpen(true)}
        onOpenClinicalPearls={() => setPearlsModalOpen(true)}
        onToggleTheme={() => setIsDark((dark) => !dark)}
        onShowDirectory={() => {
          setDirectoryOpen(true);
          window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
        }}
      />

      {directoryOpen ? (
        <main>
          {createLectureDirectory(
            { createElement },
            'Preventive Dentistry',
            CURRICULUM_LECTURES.map(lecture => ({
              id: lecture.id,
              number: lecture.id,
              title: lecture.title,
              summary: lecture.summary,
            })),
            lecture => selectLecture(lecture.number ?? 1),
          )}
        </main>
      ) : activeLectureId <= 9 ? (
        <main
          id="lecture-panel"
          className="flex-1 max-w-[1440px] w-full mx-auto px-3 sm:px-6 pt-6 sm:pt-8 pb-28 space-y-6"
        >
          {/* Bilingual Lecture Header & Core Concepts */}
          <header className="relative overflow-hidden rounded-3xl border border-[#E6E8EC] dark:border-[#C9A24B]/30 bg-white dark:bg-[#162E6E] p-5 sm:p-7 shadow-sm">
            <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-gradient-to-br from-[#C9A24B]/15 to-transparent blur-2xl" />

            <div className="relative z-10 space-y-2.5 max-w-4xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[#0B1F4D] px-3 py-1 text-xs font-extrabold text-[#C9A24B] border border-[#C9A24B]/40">
                  LECTURE {currentLecture.meta.id} OF 25
                </span>
                <span className="rounded-full border border-[#E6E8EC] dark:border-white/15 bg-[#FAF8F3] dark:bg-[#102563] px-3 py-1 text-xs font-semibold text-[#1B3A8C] dark:text-[#DFBE72]">
                  {currentLecture.meta.readTime}
                </span>
                <span className="text-xs font-medium text-slate-600 dark:text-[#E6E8EC]">
                  {currentLecture.meta.professor} · College of Dentistry, University of Baghdad
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B1F4D] dark:text-white tracking-tight leading-tight">
                {currentLecture.meta.title}
              </h1>

              <p
                lang="ar"
                dir="rtl"
                className="text-base sm:text-lg font-arabic font-bold text-[#1B3A8C] dark:text-[#DFBE72] leading-snug"
              >
                {currentLecture.meta.arabicTitle}
              </p>

              <p className="text-xs sm:text-sm text-slate-600 dark:text-[#E6E8EC] leading-relaxed pt-0.5">
                {currentLecture.meta.summary}
              </p>
            </div>

            {/* Step 1: Core Concepts & Syllabus Notes */}
            <section
              id="section-core-concepts"
              aria-label="Core concepts"
              className="mt-5 border-t border-[#E6E8EC] dark:border-white/15 pt-4 scroll-mt-44"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#1B3A8C] dark:text-[#DFBE72]">
                  <BookOpen className="h-4 w-4 text-[#C9A24B]" aria-hidden="true" />
                  <span>Step 1 · Core Concepts &amp; Key Topics</span>
                </div>
                <button
                  type="button"
                  onClick={() => setSyllabusExpanded((open) => !open)}
                  aria-expanded={syllabusExpanded}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#C9A24B]/50 bg-[#FAF8F3] dark:bg-[#102563] px-3 py-1.5 text-xs font-bold text-[#0B1F4D] dark:text-[#DFBE72] hover:border-[#C9A24B]"
                >
                  <span>{syllabusExpanded ? 'Hide Full Syllabus Text' : 'Read Full Syllabus Notes'}</span>
                  {syllabusExpanded ? (
                    <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {currentLecture.meta.keyTopics.map((topic, idx) => (
                  <div
                    key={topic}
                    className="flex items-start gap-2.5 rounded-xl border border-[#0B1F4D]/10 dark:border-white/15 bg-[#FAF8F3]/85 dark:bg-[#102563] px-3.5 py-2.5 text-xs text-[#0B1F4D]/90 dark:text-[#E6E8EC] leading-relaxed"
                  >
                    <span className="font-mono-tabular mt-0.5 font-bold text-[#1B3A8C] dark:text-[#C9A24B]">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span>{topic}</span>
                  </div>
                ))}
              </div>

              {syllabusExpanded && (
                <div className="mt-4 space-y-5 rounded-2xl border border-[#E6E8EC] dark:border-[#C9A24B]/30 bg-[#FAF8F3] dark:bg-[#102563] p-4 sm:p-6">
                  {currentLecture.detailedSections.map((sec, sIdx) => (
                    <div key={sIdx} className="space-y-2.5">
                      <h2 className="font-extrabold text-sm sm:text-base text-[#0B1F4D] dark:text-white border-l-3 border-[#C9A24B] pl-3">
                        {sec.title}
                      </h2>
                      <div className="space-y-2 text-xs sm:text-sm text-slate-700 dark:text-[#E6E8EC] leading-relaxed">
                        {sec.content.map((p, pIdx) => (
                          <p key={pIdx}>{p}</p>
                        ))}
                      </div>

                      {sec.subsections && sec.subsections.length > 0 && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                          {sec.subsections.map((sub, subIdx) => (
                            <div
                              key={subIdx}
                              className="p-4 rounded-xl bg-white dark:bg-[#162E6E] border border-[#E6E8EC] dark:border-white/15 space-y-2"
                            >
                              <h3 className="font-bold text-xs sm:text-sm text-[#1B3A8C] dark:text-[#DFBE72]">
                                {sub.title}
                              </h3>
                              <ul className="text-xs text-slate-700 dark:text-[#E6E8EC] space-y-1.5 list-disc list-inside">
                                {sub.items.map((item, itemIdx) => (
                                  <li key={itemIdx} className="leading-relaxed">
                                    {item}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>
          </header>

          {/* Two-Column Responsive Bento Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* LEFT COLUMN: Interactive Clinical Case Model */}
            <section
              id="section-clinical-case"
              aria-label="Clinical case model"
              className="lg:col-span-6 space-y-4 scroll-mt-44"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2 rounded-2xl border border-[#E6E8EC] dark:border-[#C9A24B]/25 bg-white dark:bg-[#162E6E] px-4 py-3">
                <div>
                  <h2 className="text-base sm:text-lg font-bold text-[#0B1F4D] dark:text-white flex items-center gap-2">
                    <Stethoscope className="h-4 w-4 text-[#C9A24B]" aria-hidden="true" />
                    <span>Interactive Clinical Case Model</span>
                  </h2>
                  <p className="text-xs text-[#0B1F4D]/70 dark:text-[#E6E8EC]">
                    Rotate anatomical model · Select clinical steps · Tap Full Screen to inspect
                  </p>
                </div>
                <span className="font-mono-tabular text-xs font-bold text-[#1B3A8C] dark:text-[#DFBE72]">
                  Clinical Case
                </span>
              </div>

              {activeLectureId === 1 && <HealthDimensions3D />}
              {activeLectureId === 2 && <SealantProcedure3D />}
              {activeLectureId === 3 && <MinimalInvasive3D />}
              {activeLectureId === 4 && <BiofilmStephan3D />}
              {activeLectureId === 5 && <SweetenersBiofilm3D />}
              {activeLectureId === 6 && <FluorideCrystal3D />}
              {activeLectureId === 7 && <Organogenesis3D />}
              {activeLectureId === 8 && <PeriodontalPocket3D />}
              {activeLectureId === 9 && <DentalImplant3D />}
            </section>

            {/* RIGHT COLUMN: High-Yield Clinical Pearls + Clinical Charts & Procedures */}
            <div className="lg:col-span-6 space-y-5">
              <section
                id="section-clinical-pearls"
                aria-label="High-yield clinical pearls"
                className="rounded-2xl border border-[#E6E8EC] dark:border-[#C9A24B]/35 bg-white dark:bg-[#162E6E] p-4 sm:p-5 shadow-sm scroll-mt-44"
              >
                <div className="mb-3 flex items-center justify-between gap-2 border-b border-[#E6E8EC] dark:border-white/12 pb-2.5">
                  <h2 className="flex items-center gap-2 text-base font-bold text-[#0B1F4D] dark:text-white">
                    <Sparkles className="h-4 w-4 text-[#C9A24B]" aria-hidden="true" />
                    <span>High-Yield Clinical Pearls</span>
                  </h2>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#C9A24B]">
                    Exam Revision
                  </span>
                </div>
                <ul className="space-y-2.5">
                  {currentLecture.clinicalPearls.map((pearl, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-3 rounded-xl border border-[#C9A24B]/35 bg-[#FAF8F3] dark:bg-[#102563] p-3"
                    >
                      <span
                        className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-[#C9A24B] shadow-[0_0_8px_rgba(201,162,75,0.65)]"
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <h3 className="text-xs sm:text-sm font-bold text-[#0B1F4D] dark:text-white">
                          {pearl.title}
                        </h3>
                        <p className="mt-1 text-xs text-slate-700 dark:text-[#E6E8EC] leading-relaxed">
                          {pearl.description}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              </section>

              <section
                id="section-procedure"
                aria-label="Step-by-step procedures and clinical charts"
                className="space-y-4 scroll-mt-44"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2 rounded-2xl border border-[#E6E8EC] dark:border-[#C9A24B]/25 bg-white dark:bg-[#162E6E] px-4 py-3">
                  <div>
                    <h2 className="text-base sm:text-lg font-bold text-[#0B1F4D] dark:text-white flex items-center gap-2">
                      <ClipboardList className="h-4 w-4 text-[#C9A24B]" aria-hidden="true" />
                      <span>Step-by-Step Procedures &amp; Clinical Charts</span>
                    </h2>
                    <p className="text-xs text-[#0B1F4D]/70 dark:text-[#E6E8EC]">
                      Interactive clinical diagrams, protocols, and calculators
                    </p>
                  </div>
                  <span className="font-mono-tabular text-xs font-bold text-[#1B3A8C] dark:text-[#DFBE72]">
                    Clinical Charts
                  </span>
                </div>

                {activeLectureId === 1 && <Lec1Visuals />}
                {activeLectureId === 2 && <Lec2Visuals />}
                {activeLectureId === 3 && <Lec3Visuals />}
                {activeLectureId === 4 && <Lec4Visuals />}
                {activeLectureId === 5 && <Lec5Visuals />}
                {activeLectureId === 6 && <Lec6Visuals />}
                {activeLectureId === 7 && <Lec7Visuals />}
                {activeLectureId === 8 && <Lec8Visuals />}
                {activeLectureId === 9 && <Lec9Visuals />}
              </section>
            </div>
          </div>

          {/* BOTTOM SECTION: Board Exam Knowledge Check */}
          <div id="section-board-quiz" className="scroll-mt-44">
            <LectureQuiz
              lectureId={currentLecture.meta.id}
              lectureTitle={currentLecture.meta.title}
              questions={currentLecture.quiz}
              onComplete={() => setActiveRoadmapStep('quiz')}
            />
          </div>
        </main>
      ) : (
        <main
          id="lecture-panel"
          className="flex-1 max-w-[1440px] w-full mx-auto px-3 sm:px-6 pt-6 sm:pt-8 pb-28 space-y-6"
        >
          <LectureWorkspace
            lecture={activeVisualLecture}
            isDark={isDark}
            filter={workspaceFilter}
            onFilterChange={handleWorkspaceFilterChange}
            onQuizComplete={(id) => {
              if (id === activeVisualLecture.id) setActiveRoadmapStep('quiz');
            }}
          />
        </main>
      )}

      {/* Global Modals */}
      <SearchModal
        isOpen={searchModalOpen}
        onClose={() => setSearchModalOpen(false)}
        onSelectLecture={selectLecture}
      />

      <ClinicalPearlsModal
        isOpen={pearlsModalOpen}
        onClose={() => setPearlsModalOpen(false)}
        onSelectLecture={selectLecture}
      />

      <LectureDrawer
        isOpen={lectureDrawerOpen}
        activeLectureId={activeLectureId}
        onClose={() => setLectureDrawerOpen(false)}
        onSelectLecture={selectLecture}
      />

      {/* Floating Bottom Dock */}
      {!directoryOpen && <nav
        aria-label="Lecture navigation"
        className="fixed bottom-3 left-1/2 z-30 flex w-[min(calc(100%-1.5rem),54rem)] -translate-x-1/2 items-center justify-between gap-2 rounded-2xl border border-[#C9A24B]/55 bg-[#0B1F4D]/95 px-3 py-2 text-white shadow-2xl backdrop-blur-md"
      >
        <button
          type="button"
          onClick={handlePrevLecture}
          disabled={activeLectureId === 1}
          aria-label="Previous Lecture"
          className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-white/10 px-3 text-xs font-semibold hover:bg-white/15 disabled:opacity-35"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          <span>Previous Lecture</span>
        </button>

        <div className="flex min-h-11 items-center gap-2">
          <button
            type="button"
            onClick={() => setLectureDrawerOpen(true)}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[#C9A24B]/70 bg-[#162E6E] px-3 text-xs font-bold text-white hover:border-[#C9A24B] hover:bg-[#1B3A8C]"
            aria-label={`Choose a lecture, currently Lecture ${activeLectureId} of 25`}
          >
            <span>Lecture {activeLectureId} of 25</span>
            <ChevronDown className="h-3.5 w-3.5 text-[#DFBE72]" aria-hidden="true" />
          </button>
        </div>

        <button
          type="button"
          onClick={handleNextLecture}
          disabled={activeLectureId === 25}
          aria-label="Next Lecture"
          className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-[#C9A24B] px-3.5 text-xs font-bold text-[#0B1F4D] hover:bg-[#DFBE72] disabled:opacity-35 disabled:bg-white/10 disabled:text-white"
        >
          <span>Next Lecture</span>
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </nav>}

      {/* Footer */}
      <footer className="border-t border-[#E6E8EC] dark:border-[#C9A24B]/25 bg-white dark:bg-[#0B1F4D] py-6 mt-12 mb-20 text-center text-xs text-slate-500 dark:text-[#E6E8EC]">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="font-sans">
            Precision Dental • <span lang="ar" dir="rtl" className="font-arabic font-bold text-[#C9A24B]">دقة الأسنان</span> — Unified 5th-Year Dental Curriculum
          </p>
          <p className="text-[11px] text-[#1B3A8C] dark:text-[#DFBE72] font-semibold">
            Prof. Dr. Ban Sahib &amp; Assist. Prof. Alhan Ahmed • College of Dentistry, University of Baghdad
          </p>
        </div>
      </footer>
    </div>
  );
}
