import { createElement, useEffect, useState } from 'react';
import { LECTURES_DATA } from './data/lecturesData';
import { CURRICULUM_LECTURES } from './data/curriculum';
import { PlatformHeader, type RoadmapStep } from './components/PlatformHeader';
import { LectureDrawer } from './components/LectureDrawer';
import { SearchModal } from './components/SearchModal';
import { ClinicalPearlsModal } from './components/ClinicalPearlsModal';
import { LectureQuiz } from './components/LectureQuiz';
import { LectureWorkspace } from './components/LectureWorkspace';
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

export default function App() {
  const [activeLectureId, setActiveLectureId] = useState<number>(lectureFromHash);
  const [directoryOpen, setDirectoryOpen] = useState(() => !window.location.hash);
  const [activeRoadmapStep, setActiveRoadmapStep] = useState<RoadmapStep>('concepts');
  const [syllabusExpanded, setSyllabusExpanded] = useState<boolean>(false);
  const isDark = true;
  const [lectureDrawerOpen, setLectureDrawerOpen] = useState(false);
  const [searchModalOpen, setSearchModalOpen] = useState<boolean>(false);
  const [pearlsModalOpen, setPearlsModalOpen] = useState(false);

  const currentLecture = LECTURES_DATA[activeLectureId] ?? LECTURES_DATA[1];
  const activeVisualLecture =
    ALL_LECTURES.find((lecture) => lecture.number === activeLectureId) ?? ALL_LECTURES[0];
  const currentCurriculumLecture = CURRICULUM_LECTURES[activeLectureId - 1];

  useEffect(() => {
    const syncLecture = () => {
      setActiveLectureId(lectureFromHash());
      setDirectoryOpen(!window.location.hash);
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
      : `Lecture ${String(activeLectureId).padStart(2, '0')}: ${currentCurriculumLecture.title} | Preventive Dentistry`;
  }, [activeLectureId, currentCurriculumLecture.title, isDark, directoryOpen]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeLectureId]);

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
  }, [activeLectureId, directoryOpen]);

  const selectLecture = (id: number) => {
    if (!Number.isInteger(id) || id < 1 || id > 25) return;
    setDirectoryOpen(false);
    setActiveLectureId(id);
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

    document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div
      className="pd-app min-h-screen flex flex-col bg-[#0A192F] font-sans text-white selection:bg-[#1D4ED8]/30 selection:text-white"
      data-theme="dark"
      data-pd-subject="preventive-dentistry"
    >
      <PlatformHeader
        lectureNumber={activeLectureId}
        lectureTitle={currentCurriculumLecture.title}
        isDirectory={directoryOpen}
        activeStep={activeRoadmapStep}
        onSelectStep={selectRoadmapStep}
        onOpenSearch={() => setSearchModalOpen(true)}
        onOpenClinicalPearls={() => setPearlsModalOpen(true)}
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
          className="mx-auto w-full max-w-[1200px] flex-1 space-y-7 px-3 pb-28 pt-6 sm:px-6 sm:pt-8"
        >
          <header className="relative overflow-hidden rounded-3xl border border-white/15 bg-[#071433] p-5 shadow-sm sm:p-7">
            <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-gradient-to-br from-[#C9A24B]/15 to-transparent blur-2xl" />

            <div className="relative z-10 max-w-4xl space-y-2.5">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#C9A24B]">
                5TH-YEAR CURRICULUM • PREVENTIVE DENTISTRY • LECTURE {String(currentLecture.meta.id).padStart(2, '0')}
              </p>

              <h1 className="text-balance text-2xl font-extrabold tracking-tight text-[#FAF8F3] sm:text-3xl">
                {currentLecture.meta.title}
              </h1>

              <p
                lang="ar"
                dir="rtl"
                className="font-arabic text-base font-bold leading-snug text-[#DFBE72] sm:text-lg"
              >
                {currentLecture.meta.arabicTitle}
              </p>

              <p className="pt-0.5 text-sm leading-relaxed text-[#E6E8EC]">
                {currentLecture.meta.summary}
              </p>
            </div>

            <section
              id="section-core-concepts"
              aria-label="Learning Objectives"
              className="mt-5 scroll-mt-32 border-t border-white/15 pt-4"
            >
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setSyllabusExpanded((open) => !open)}
                  aria-expanded={syllabusExpanded}
                  aria-controls="learning-objectives-content"
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-white/20 bg-[#0B1F4D] px-3 text-sm font-bold text-[#FAF8F3] hover:border-[#C9A24B]"
                >
                  <BookOpen className="h-4 w-4 text-[#C9A24B]" aria-hidden="true" />
                  <span>Learning Objectives</span>
                  {syllabusExpanded ? (
                    <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                </button>
              </div>

              <div id="learning-objectives-content" hidden={!syllabusExpanded}>
                <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
                  {currentLecture.meta.keyTopics.map((topic, idx) => (
                    <div
                      key={topic}
                      className="flex items-start gap-2.5 rounded-xl border border-white/15 bg-[#0B1F4D] px-3.5 py-2.5 text-[13px] leading-relaxed text-[#E6E8EC]"
                    >
                      <span className="font-mono-tabular mt-0.5 font-bold text-[#1B3A8C] dark:text-[#C9A24B]">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span>{topic}</span>
                    </div>
                  ))}
                </div>

                <div className="mt-4 space-y-5 rounded-2xl border border-[#C9A24B]/30 bg-[#071433] p-4 sm:p-6">
                  {currentLecture.detailedSections.map((sec, sIdx) => (
                    <div key={sIdx} className="space-y-2.5">
                      <h2 className="border-l-3 border-[#C9A24B] pl-3 text-sm font-extrabold text-[#FAF8F3] sm:text-base">
                        {sec.title}
                      </h2>
                      <div className="space-y-2 text-xs leading-relaxed text-[#E6E8EC] sm:text-sm">
                        {sec.content.map((p, pIdx) => (
                          <p key={pIdx}>{p}</p>
                        ))}
                      </div>

                      {sec.subsections && sec.subsections.length > 0 && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                          {sec.subsections.map((sub, subIdx) => (
                            <div
                              key={subIdx}
                              className="space-y-2 rounded-xl border border-white/15 bg-[#0B1F4D] p-4"
                            >
                              <h3 className="text-xs font-bold text-[#C9A24B] sm:text-sm">
                                {sub.title}
                              </h3>
                              <ul className="list-inside list-disc space-y-1.5 text-xs text-[#E6E8EC]">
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
              </div>
            </section>
          </header>

          <div className="space-y-7">
            <section
              id="section-clinical-case"
              aria-label="Clinical Anatomy & Preventive Models"
              className="space-y-4 scroll-mt-32"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2 rounded-2xl border border-white/15 bg-[#071433] px-4 py-3">
                <div>
                  <h2 className="flex items-center gap-2 text-base font-bold text-[#FAF8F3] sm:text-lg">
                    <Stethoscope className="h-4 w-4 text-[#C9A24B]" aria-hidden="true" />
                    <span>Clinical Anatomy &amp; Preventive Models</span>
                  </h2>
                  <p className="text-[13px] text-[#E6E8EC]">
                    Examine tooth morphology, biofilm ecology, and preventive mechanisms.
                  </p>
                </div>
                <span className="text-xs font-bold text-[#C9A24B]">
                  Clinical topics &amp; cases
                </span>
              </div>

              <div data-pd-model-layout className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.65fr)_minmax(280px,1fr)]">
                <div data-pd-viewer-stage className="min-w-0">
                  {activeLectureId === 1 && <HealthDimensions3D />}
                  {activeLectureId === 2 && <SealantProcedure3D />}
                  {activeLectureId === 3 && <MinimalInvasive3D />}
                  {activeLectureId === 4 && <BiofilmStephan3D />}
                  {activeLectureId === 5 && <SweetenersBiofilm3D />}
                  {activeLectureId === 6 && <FluorideCrystal3D />}
                  {activeLectureId === 7 && <Organogenesis3D />}
                  {activeLectureId === 8 && <PeriodontalPocket3D />}
                  {activeLectureId === 9 && <DentalImplant3D />}
                </div>
                <aside className="min-w-0 rounded-2xl border border-white/15 bg-[#071433] p-4">
                  <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#C9A24B]">Clinical Model Goals</p>
                  <p className="mt-2 text-[13px] leading-relaxed text-[#E6E8EC]">{currentLecture.meta.subtitle}</p>
                  <div data-pd-controls-target className="mt-4" />
                  <ul className="mt-4 space-y-2">
                    {currentLecture.clinicalPearls.slice(0, 3).map((pearl) => (
                      <li key={pearl.title} className="rounded-lg border border-white/10 bg-[#0B1F4D] p-3">
                        <h3 className="text-[13px] font-semibold text-[#FAF8F3]">{pearl.title}</h3>
                        <p className="mt-1 text-[13px] leading-relaxed text-[#E6E8EC]">{pearl.description}</p>
                      </li>
                    ))}
                  </ul>
                  <details className="mt-4 rounded-lg border border-white/10 bg-[#0B1F4D] p-3">
                    <summary className="cursor-pointer text-sm font-semibold text-[#FAF8F3] focus-visible:outline-2 focus-visible:outline-[#C9A24B]">
                      Structural Guide &amp; Anatomical Summary
                    </summary>
                    <p className="mt-2 text-[13px] leading-relaxed text-[#E6E8EC]">{currentLecture.meta.summary}</p>
                  </details>
                </aside>
              </div>
            </section>

            <section
              id="section-procedure"
              aria-label="Clinical Case & Diagnostic Labs"
              className="space-y-4 scroll-mt-32"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2 rounded-2xl border border-white/15 bg-[#071433] px-4 py-3">
                <div>
                  <h2 className="flex items-center gap-2 text-base font-bold text-[#FAF8F3] sm:text-lg">
                    <ClipboardList className="h-4 w-4 text-[#C9A24B]" aria-hidden="true" />
                    <span>Clinical Case &amp; Diagnostic Labs</span>
                  </h2>
                  <p className="text-[13px] text-[#E6E8EC]">
                    Explore preventive care pathways, clinical charts, and interactive scenarios.
                  </p>
                </div>
                <span className="text-xs font-bold text-[#C9A24B]">Clinical case labs</span>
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
          className="mx-auto w-full max-w-[1200px] flex-1 space-y-7 px-3 pb-28 pt-6 sm:px-6 sm:pt-8"
        >
          <LectureWorkspace
            lecture={activeVisualLecture}
            isDark={isDark}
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
        className="fixed bottom-3 left-1/2 z-30 flex w-[min(calc(100%-1.5rem),1200px)] -translate-x-1/2 items-center justify-between gap-2 rounded-2xl border border-[#C9A24B]/55 bg-[#0B1F4D]/95 px-3 py-2 text-white shadow-2xl backdrop-blur-md sm:px-5"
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
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-white/20 bg-[#071433] px-3 text-xs font-bold text-[#FAF8F3] hover:border-[#C9A24B]"
            aria-label={`Choose a lecture, currently Lecture ${String(activeLectureId).padStart(2, '0')} of 25`}
          >
            <span>Lecture {String(activeLectureId).padStart(2, '0')} of 25</span>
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
      <footer className="mb-20 mt-12 border-t border-white/15 bg-[#071433] py-6 text-xs text-[#E6E8EC]">
        <div className="mx-auto flex max-w-[1200px] flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6">
          <div className="flex items-center gap-3">
            <img src="../brand-mark.svg" alt="" className="h-9 w-9 shrink-0" />
            <p className="font-sans text-center sm:text-left">
              <span className="font-bold text-[#FAF8F3]">PRECISION DENTAL</span> · <span lang="ar" dir="rtl" className="font-arabic font-bold text-[#C9A24B]">دقة الأسنان</span>
              <span className="block text-[13px]">Precision Dental — 5th-Year Curriculum • Preventive Dentistry (25 Lectures)</span>
            </p>
          </div>
          <p className="max-w-xl text-center text-[13px] sm:text-right">
            For educational purposes only. Clinical decisions require professional assessment and current clinical guidance.
          </p>
        </div>
      </footer>
    </div>
  );
}
