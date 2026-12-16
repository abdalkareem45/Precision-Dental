import React, { useEffect, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import type { LectureId, LectureMeta, ThemeMode } from './types/lecture';
import { PrecisionLogo } from './components/PrecisionLogo';
import { QuizModule } from './components/QuizModule';

import { LECTURE_1_META, LECTURE_1_QUIZ } from './data/lecture1Data';
import { CrownTypes3DSandbox } from './components/lecture1/CrownTypes3DSandbox';
import { BridgeAnatomy3DSandbox } from './components/lecture1/BridgeAnatomy3DSandbox';
import {
  BridgeUnitBuilder2D,
  PosteriorBiteCollapse2D,
  ProsthodonticClassification2D,
  ToothLossSequelae2D,
} from './components/lecture1/Lecture1Sandboxes2D';

import { LECTURE_2_META, LECTURE_2_QUIZ } from './data/lecture2Data';
import { BridgeDesigns3DSandbox } from './components/lecture2/BridgeDesigns3DSandbox';
import { ToothReduction3DSandbox } from './components/lecture2/ToothReduction3DSandbox';
import {
  ForceTransmissionFpdVsRpd2D,
  FpdIndicationsTriage2D,
  OcclusalCoverageFailure2D,
  SpringCantilever2D,
} from './components/lecture2/Lecture2Sandboxes2D';

import { LECTURE_3_META, LECTURE_3_QUIZ } from './data/lecture3Data';
import { RootConfig3DSandbox } from './components/lecture3/RootConfig3DSandbox';
import { CrownRootRatio3DSandbox } from './components/lecture3/CrownRootRatio3DSandbox';
import {
  AntesLawCalculator2D,
  AxialRelationship2D,
  EvaluationAidsLab2D,
  ToothFactorsPlanner2D,
} from './components/lecture3/Lecture3Sandboxes2D';

const LECTURES: LectureMeta[] = [LECTURE_1_META, LECTURE_2_META, LECTURE_3_META];

function getInitialLecture(): LectureId {
  if (typeof window !== 'undefined') {
    const hash = window.location.hash.replace('#', '');
    if (hash === 'lecture-1' || hash === 'lecture-2' || hash === 'lecture-3') {
      return hash;
    }
  }
  return 'lecture-1';
}

export default function App() {
  const [activeLecture, setActiveLecture] = useState<LectureId>(getInitialLecture);
  const [objectivesOpen, setObjectivesOpen] = useState<boolean>(false);
  const theme: ThemeMode = 'dark';

  // Sync hash navigation on back/forward
  useEffect(() => {
    const onHashChange = () => {
      const h = window.location.hash.replace('#', '');
      if (h === 'lecture-1' || h === 'lecture-2' || h === 'lecture-3') {
        setActiveLecture(h);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const selectLecture = (id: LectureId) => {
    setActiveLecture(id);
    if (typeof window !== 'undefined') {
      if (window.location.hash !== `#${id}`) window.location.hash = id;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const currentMeta = LECTURES.find((l) => l.id === activeLecture) || LECTURES[0];

  useEffect(() => {
    document.title = `${currentMeta.shortLabel}: ${currentMeta.title} — Precision Dental`;
  }, [currentMeta]);

  return (
    <div className="min-h-screen flex flex-col bg-[#0B1F4D] text-[#FAF8F3]">
      {/* Top Navigation Bar (Strict 3-Zone Contract) */}
      <header data-pd-legacy-header className="sticky top-0 z-30 border-b border-[#DCE1EA] dark:border-[#1B2D54] bg-[#FAF8F3]/95 dark:bg-[#071022]/95">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand wordmark + custom Precision Dental logo */}
          <a
            href="#lecture-1"
            onClick={(e) => {
              e.preventDefault();
              selectLecture('lecture-1');
            }}
            className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#C9A24B] rounded-md"
          >
            <PrecisionLogo className="w-8 h-8 shrink-0" />
            <span className="text-base sm:text-lg font-bold tracking-tight text-[#0B1F4D] dark:text-[#F5F3EE]">
              Precision Dental
            </span>
          </a>

          {/* Zone 2: Lecture Tabs (Desktop & iPad Landscape) */}
          <nav aria-label="Lectures" className="hidden md:flex items-center gap-7">
            {LECTURES.map((lec) => {
              const isActive = lec.id === activeLecture;
              return (
                <a
                  key={lec.id}
                  href={`#${lec.id}`}
                  onClick={() => selectLecture(lec.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`py-2 text-sm font-semibold whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                    isActive
                      ? 'border-[#C9A24B] text-[#1B3A8C] dark:text-[#E6C675]'
                      : 'border-transparent text-[#4A556E] hover:text-[#0B1F4D] dark:text-[#A9B7D6] dark:hover:text-[#F5F3EE]'
                  }`}
                >
                  {lec.shortLabel}
                </a>
              );
            })}
          </nav>

        </div>

        {/* Tablet Portrait / Mobile Lecture Switcher */}
        <nav aria-label="Lecture selection" className="md:hidden border-t border-[#E6E8EC] dark:border-[#182A52] px-4 py-2 flex items-center gap-2 overflow-x-auto">
          {LECTURES.map((lec) => {
            const isActive = lec.id === activeLecture;
            return (
              <a
                key={lec.id}
                href={`#${lec.id}`}
                aria-current={isActive ? 'page' : undefined}
                onClick={() => selectLecture(lec.id)}
                className={`flex-1 min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                    : 'bg-[#EEF0F5] text-[#0B1F4D] dark:bg-[#132347] dark:text-[#DDE5F7]'
                }`}
              >
                {lec.shortLabel}
              </a>
            );
          })}
        </nav>
      </header>

      {/* Main Lecture Workspace */}
      <main className="lecture-content flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-8">
        {/* Clean Editorial Lecture Header */}
        <section className="pb-6 border-b border-[#DCE1EA] dark:border-[#1B2D54]">
          <p className="lecture-eyebrow text-xs font-bold tracking-[0.12em] text-[#C9A24B]">
            5TH-YEAR CURRICULUM • CROWN &amp; BRIDGE • {currentMeta.shortLabel.toUpperCase()}
          </p>

          <div className="mt-2 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
            <div className="max-w-3xl">
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1F4D] dark:text-[#F5F3EE] text-balance">
                {currentMeta.title}
              </h1>
              <p className="mt-2 text-sm sm:text-base text-[#4A556E] dark:text-[#B8C4DD] leading-relaxed">
                {currentMeta.subtitle}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setObjectivesOpen((v) => !v)}
              aria-expanded={objectivesOpen}
              className="self-start lg:self-end min-h-[42px] px-4 py-2 rounded-lg border border-[#D0D6E0] dark:border-[#274073] bg-white dark:bg-[#0D1A38] text-xs font-semibold text-[#0B1F4D] dark:text-[#E9EDF5] inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Learning Objectives</span>
              {objectivesOpen ? (
                <ChevronUp className="w-4 h-4" aria-hidden="true" />
              ) : (
                <ChevronDown className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          </div>

          {objectivesOpen && (
            <div className="mt-4 p-4 rounded-xl bg-white dark:bg-[#0D1A38] border border-[#DCE1EA] dark:border-[#1E3361]">
              <ol className="space-y-1.5 text-xs sm:text-sm text-[#0B1F4D] dark:text-[#E5EAF5] list-decimal pl-5">
                {currentMeta.objectives.map((obj) => (
                  <li key={obj}>{obj}</li>
                ))}
              </ol>
            </div>
          )}
        </section>

        {/* Lecture 1 clinical case labs and concept check */}
        {activeLecture === 'lecture-1' && (
          <div className="space-y-8">
            <CrownTypes3DSandbox theme={theme} />
            <BridgeAnatomy3DSandbox theme={theme} />
            <ProsthodonticClassification2D />
            <ToothLossSequelae2D />
            <PosteriorBiteCollapse2D />
            <BridgeUnitBuilder2D />
            <QuizModule lectureLabel={currentMeta.shortLabel} questions={LECTURE_1_QUIZ} />
          </div>
        )}

        {/* Lecture 2 clinical case labs and concept check */}
        {activeLecture === 'lecture-2' && (
          <div className="space-y-8">
            <BridgeDesigns3DSandbox theme={theme} />
            <ToothReduction3DSandbox theme={theme} />
            <ForceTransmissionFpdVsRpd2D />
            <FpdIndicationsTriage2D />
            <SpringCantilever2D />
            <OcclusalCoverageFailure2D />
            <QuizModule lectureLabel={currentMeta.shortLabel} questions={LECTURE_2_QUIZ} />
          </div>
        )}

        {/* Lecture 3 clinical case labs and concept check */}
        {activeLecture === 'lecture-3' && (
          <div className="space-y-8">
            <RootConfig3DSandbox theme={theme} />
            <CrownRootRatio3DSandbox theme={theme} />
            <AntesLawCalculator2D />
            <ToothFactorsPlanner2D />
            <EvaluationAidsLab2D />
            <AxialRelationship2D />
            <QuizModule lectureLabel={currentMeta.shortLabel} questions={LECTURE_3_QUIZ} />
          </div>
        )}
      </main>

    </div>
  );
}
