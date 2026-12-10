import React, { useEffect, useRef, useState } from 'react';
import {
  FileText,
  Menu,
  X,
  Box,
  SlidersHorizontal,
  HelpCircle,
  BookOpen,
  Sun,
  Moon,
} from 'lucide-react';
import { LECTURES_META } from './data/lecturesMeta';
import { LectureId } from './types/lecture';
import { PrecisionLogo } from './components/PrecisionLogo';
import { LectureQuiz } from './components/LectureQuiz';
import { BrandReferenceDrawer } from './components/BrandReferenceDrawer';

// 14 Interactive 3D Sandboxes (2 per lecture)
import { PainNerve3DSandbox, PainTMJ3DSandbox } from './components/three/sandboxes/PainThreeSandboxes';
import {
  PreprostheticAlveoloplasty3DSandbox,
  PreprostheticAugment3DSandbox,
} from './components/three/sandboxes/PreprostheticThreeSandboxes';
import {
  Trauma1Airway3DSandbox,
  Trauma1ThoraxHemorrhage3DSandbox,
} from './components/three/sandboxes/Trauma1ThreeSandboxes';
import {
  Trauma2Biomechanics3DSandbox,
  Trauma2Osteosynthesis3DSandbox,
} from './components/three/sandboxes/Trauma2ThreeSandboxes';
import {
  Trauma3ToothSocket3DSandbox,
  Trauma3SplintClosure3DSandbox,
} from './components/three/sandboxes/Trauma3ThreeSandboxes';
import {
  Trauma4LeFort3DSandbox,
  Trauma4OrbitZygoma3DSandbox,
} from './components/three/sandboxes/Trauma4ThreeSandboxes';
import { CystGrowth3DSandbox, CystTreatment3DSandbox } from './components/three/sandboxes/CystThreeSandboxes';

// 28 Interactive 2D Labs (4 per lecture)
import {
  PainHistoryTriageLab,
  SensoryGlossaryLab,
  VascularHeadacheMatrixLab,
  ReferredPainLocalizerLab,
} from './components/twoD/Lecture1Labs';
import {
  TallgrenResorptionLab,
  VestibuloplastyComparatorLab,
  FrenectomySoftTissueLab,
  AugmentationDistractionLab,
} from './components/twoD/Lecture2Labs';
import {
  AtlsTrimodalLab,
  GcsPupilNeuroLab,
  ShockResuscitationLab,
  OrbitalVisionSecondaryLab,
} from './components/twoD/Lecture3Labs';
import {
  MandibularClassificationLab,
  MandibleRadiologyLab,
  TeethInFractureLab,
  ImmobilizationCalculatorLab,
} from './components/twoD/Lecture4Labs';
import {
  AvulsionStorageLab,
  RootFractureFlowLab,
  PostTraumaComplicationsLab,
  SoftTissueAbrasionLab,
} from './components/twoD/Lecture5Labs';
import {
  CampbellTrapnellLab,
  CsfAndRetrobulbarLab,
  FacialApproachesLab,
  NasalSeptalLab,
} from './components/twoD/Lecture6Labs';
import {
  CystTaxonomyLab,
  AspirationWorkbenchLab,
  OkcBramleyMatrixLab,
  SoftTissueCystAnatomyLab,
} from './components/twoD/Lecture7Labs';

type ThemeMode = 'light' | 'dark';

const THEME_STORAGE_KEY = 'precision-dental:oral-surgery:theme:v1';

function getInitialTheme(): ThemeMode {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') {
      return saved;
    }
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
  } catch {
    // Ignore storage errors in sandboxed/private browsers
  }
  return 'dark';
}

function parseLectureHash(hash: string): LectureId {
  const cleaned = hash.replace(/^#/, '').toLowerCase();
  const match = LECTURES_META.find((l) => l.id === cleaned);
  return match ? match.id : 'lecture-1';
}

export default function App() {
  const [activeLectureId, setActiveLectureId] = useState<LectureId>(() =>
    parseLectureHash(window.location.hash)
  );
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [brandDrawerOpen, setBrandDrawerOpen] = useState(false);

  useEffect(() => {
    const handleShellThemeChange = (event: Event) => {
      const { theme: nextTheme } = (event as CustomEvent<{ theme: ThemeMode }>).detail;
      if (nextTheme === 'dark' || nextTheme === 'light') setTheme(nextTheme);
    };
    window.addEventListener('precision-dental:shell-theme-change', handleShellThemeChange);
    return () => window.removeEventListener('precision-dental:shell-theme-change', handleShellThemeChange);
  }, []);

  const objectivesRef = useRef<HTMLElement | null>(null);
  const section3dRef = useRef<HTMLElement | null>(null);
  const section2dRef = useRef<HTMLElement | null>(null);
  const quizRef = useRef<HTMLDivElement | null>(null);

  const activeLecture =
    LECTURES_META.find((l) => l.id === activeLectureId) ?? LECTURES_META[0];

  // Apply & persist dark mode class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage quota / privacy errors
    }
  }, [theme]);

  // Sync URL hash <-> active tab cleanly for Back / Forward / Refresh
  useEffect(() => {
    const onHashChange = () => {
      setActiveLectureId(parseLectureHash(window.location.hash));
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    document.title = `${activeLecture.shortTab} · Precision Dental Oral Surgery`;
  }, [activeLecture]);

  const selectLecture = (id: LectureId) => {
    if (window.location.hash !== `#${id}`) {
      window.location.hash = `#${id}`;
    }
    setActiveLectureId(id);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToSection = (ref: React.RefObject<HTMLElement | HTMLDivElement | null>) => {
    setMobileMenuOpen(false);
    ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F3] dark:bg-[#07112B] text-[#0B1F4D] dark:text-[#FAF8F3] transition-colors">
      {/* Zone 1–3 Top Header Bar (Strict 3-Zone Balance, Single-Line Controls) */}
      <header data-pd-legacy-header className="sticky top-0 z-40 bg-[#FAF8F3]/95 dark:bg-[#0B1633]/95 border-b border-[#D5D9E2] dark:border-[#1E356B]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          {/* Left: Brand Logo + Wordmark */}
          <a
            href={`#${activeLecture.id}`}
            className="flex items-center gap-2.5 shrink-0 focus-visible:outline-2 focus-visible:outline-[#1B3A8C] dark:focus-visible:outline-[#C9A24B] rounded-md"
          >
            <PrecisionLogo size={36} />
            <div className="leading-tight">
              <div className="text-sm font-bold tracking-wide text-[#0B1F4D] dark:text-[#FAF8F3] whitespace-nowrap">
                PRECISION DENTAL
              </div>
              <div className="text-[11px] font-medium text-[#1B3A8C] dark:text-[#C9A24B] whitespace-nowrap">
                Oral Surgery Interactive Studio
              </div>
            </div>
          </a>

          {/* Center: 4 Single-Line Section Jump Controls (Does not overwrite #lecture-N hash) */}
          <nav
            aria-label="Active Lecture Sections"
            className="hidden md:flex items-center gap-1 lg:gap-2"
          >
            {[
              { label: 'Objectives', ref: objectivesRef, Icon: BookOpen },
              { label: '3D Sandboxes (2)', ref: section3dRef, Icon: Box },
              { label: '2D Labs (4)', ref: section2dRef, Icon: SlidersHorizontal },
              { label: 'Clinical Quiz', ref: quizRef, Icon: HelpCircle },
            ].map(({ label, ref, Icon }) => (
              <button
                key={label}
                type="button"
                onClick={() => scrollToSection(ref)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#0B1F4D] dark:text-[#E6E8EC] hover:bg-[#E6E8EC] dark:hover:bg-[#132963] transition-colors whitespace-nowrap shrink-0"
              >
                <Icon className="w-3.5 h-3.5 text-[#1B3A8C] dark:text-[#C9A24B]" />
                <span>{label}</span>
              </button>
            ))}
          </nav>

          {/* Right: Dark Mode Toggle + Brand & PDFs CTA + Mobile Menu Toggle */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-pressed={theme === 'dark'}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg border border-[#D5D9E2] dark:border-[#294485] bg-white dark:bg-[#122350] text-xs font-semibold text-[#0B1F4D] dark:text-[#FAF8F3] hover:bg-[#E6E8EC] dark:hover:bg-[#1B3A8C] transition-colors whitespace-nowrap shrink-0"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-[#C9A24B]" />
                  <span className="hidden sm:inline">Light</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-[#1B3A8C]" />
                  <span className="hidden sm:inline">Dark</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setBrandDrawerOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1B3A8C] dark:bg-[#C9A24B] text-white dark:text-[#0B1F4D] text-xs font-semibold hover:bg-[#0B1F4D] dark:hover:bg-[#E0BC68] transition-colors whitespace-nowrap shrink-0"
            >
              <FileText className="w-3.5 h-3.5 text-[#C9A24B] dark:text-[#0B1F4D]" />
              <span>Brand &amp; PDFs</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Close lecture menu' : 'Open lecture menu'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden p-2 rounded-lg border border-[#D5D9E2] dark:border-[#294485] bg-white dark:bg-[#122350] text-[#0B1F4D] dark:text-[#FAF8F3]"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Dedicated 7-Lecture Tab Strip (Desktop & Tablet Horizontal Scroll) */}
        <div className="border-t border-[#E6E8EC] dark:border-[#1E356B] bg-[#E6E8EC]/65 dark:bg-[#07112B]/85">
          <nav
            aria-label="Oral Surgery Lectures"
            className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center gap-1 overflow-x-auto pd-scroll py-1.5"
          >
            {LECTURES_META.map((lec) => {
              const isActive = lec.id === activeLectureId;
              return (
                <a
                  key={lec.id}
                  href={`#${lec.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    selectLecture(lec.id);
                  }}
                  aria-current={isActive ? 'page' : undefined}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors border ${
                    isActive
                      ? 'bg-[#0B1F4D] dark:bg-[#1B3A8C] text-[#FAF8F3] border-[#C9A24B]'
                      : 'bg-white/80 dark:bg-[#0D1B3E] text-[#0B1F4D] dark:text-[#CBD5E1] border-transparent hover:bg-white dark:hover:bg-[#132963] hover:border-[#D5D9E2] dark:hover:border-[#294485]'
                  }`}
                >
                  {lec.shortTab}
                </a>
              );
            })}
          </nav>
        </div>

        {/* Mobile Quick Jump Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#D5D9E2] dark:border-[#1E356B] bg-[#FAF8F3] dark:bg-[#0B1633] px-4 py-3 space-y-2">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#1B3A8C] dark:text-[#C9A24B]">
              Jump Within {activeLecture.shortTab}
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {[
                { label: 'Objectives', ref: objectivesRef },
                { label: '3D Sandboxes (2)', ref: section3dRef },
                { label: '2D Labs (4)', ref: section2dRef },
                { label: 'Clinical Quiz', ref: quizRef },
              ].map(({ label, ref }) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => scrollToSection(ref)}
                  className="px-3 py-2 rounded-lg bg-white dark:bg-[#122350] border border-[#D5D9E2] dark:border-[#1E356B] text-xs font-semibold text-left text-[#0B1F4D] dark:text-[#FAF8F3]"
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        )}
      </header>

      {/* Main Active Lecture Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-8">
        {/* Compact Lecture Hero & Objectives */}
        <section
          ref={objectivesRef}
          className="rounded-2xl border border-[#D5D9E2] dark:border-[#1E356B] bg-white dark:bg-[#0D1B3E] p-5 sm:p-7 scroll-mt-32"
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-3xl space-y-2">
              <div className="text-xs font-semibold text-[#1B3A8C] dark:text-[#C9A24B] tracking-wide">
                Lecture {activeLecture.number} of 7 · {activeLecture.lecturer} · 2 Interactive 3D Studios · 4 Interactive 2D Labs
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-[#0B1F4D] dark:text-[#FAF8F3] leading-tight">
                {activeLecture.title}
              </h1>
              <p className="text-sm text-[#334155] dark:text-[#CBD5E1] leading-relaxed">
                {activeLecture.summary}
              </p>
            </div>
            <a
              href={activeLecture.sourcePdfPath}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#D5D9E2] dark:border-[#294485] bg-[#FAF8F3] dark:bg-[#122350] text-xs font-semibold text-[#0B1F4D] dark:text-[#FAF8F3] hover:bg-[#E6E8EC] dark:hover:bg-[#1B3A8C] transition-colors whitespace-nowrap shrink-0"
            >
              <FileText className="w-4 h-4 text-[#1B3A8C] dark:text-[#C9A24B]" />
              <span>Open Source PDF</span>
            </a>
          </div>

          <div className="mt-5 pt-4 border-t border-[#E6E8EC] dark:border-[#1E356B]">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#1B3A8C] dark:text-[#C9A24B] mb-2.5">
              Learning Objectives
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {activeLecture.objectives.map((obj, idx) => (
                <div
                  key={obj}
                  className="flex items-start gap-2.5 rounded-lg bg-[#FAF8F3] dark:bg-[#122350] border border-[#E6E8EC] dark:border-[#1E356B] p-3 text-xs text-[#0B1F4D] dark:text-[#E6E8EC]"
                >
                  <span className="font-mono-tabular font-bold text-[#C9A24B] shrink-0">
                    0{idx + 1}
                  </span>
                  <span className="leading-relaxed">{obj}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Section 1: 2 Interactive 3D Sandboxes */}
        <section ref={section3dRef} className="space-y-5 scroll-mt-32">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-[#1B3A8C] dark:text-[#C9A24B]">
                Spatial Anatomical Simulation
              </div>
              <h2 className="text-xl font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
                Interactive 3D Sandboxes
              </h2>
            </div>
            <div className="text-xs text-[#475569] dark:text-[#94A3B8]">
              Drag to orbit · Scroll to zoom · Use preset angles &amp; surgical sliders
            </div>
          </div>

          <div className="space-y-6">
            {activeLectureId === 'lecture-1' && (
              <>
                <PainNerve3DSandbox />
                <PainTMJ3DSandbox />
              </>
            )}
            {activeLectureId === 'lecture-2' && (
              <>
                <PreprostheticAlveoloplasty3DSandbox />
                <PreprostheticAugment3DSandbox />
              </>
            )}
            {activeLectureId === 'lecture-3' && (
              <>
                <Trauma1Airway3DSandbox />
                <Trauma1ThoraxHemorrhage3DSandbox />
              </>
            )}
            {activeLectureId === 'lecture-4' && (
              <>
                <Trauma2Biomechanics3DSandbox />
                <Trauma2Osteosynthesis3DSandbox />
              </>
            )}
            {activeLectureId === 'lecture-5' && (
              <>
                <Trauma3ToothSocket3DSandbox />
                <Trauma3SplintClosure3DSandbox />
              </>
            )}
            {activeLectureId === 'lecture-6' && (
              <>
                <Trauma4LeFort3DSandbox />
                <Trauma4OrbitZygoma3DSandbox />
              </>
            )}
            {activeLectureId === 'lecture-7' && (
              <>
                <CystGrowth3DSandbox />
                <CystTreatment3DSandbox />
              </>
            )}
          </div>
        </section>

        {/* Section 2: 4 Interactive 2D Sandboxes & Visual Labs */}
        <section ref={section2dRef} className="space-y-5 scroll-mt-32">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-[#1B3A8C] dark:text-[#C9A24B]">
                Visual Diagnostic &amp; Surgical Workbenches
              </div>
              <h2 className="text-xl font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
                Interactive 2D Sandboxes &amp; Visual Demos
              </h2>
            </div>
            <div className="text-xs text-[#475569] dark:text-[#94A3B8]">
              4 hands-on visual modules grounded in Lecture {activeLecture.number}
            </div>
          </div>

          <div className="space-y-5">
            {activeLectureId === 'lecture-1' && (
              <>
                <PainHistoryTriageLab />
                <SensoryGlossaryLab />
                <VascularHeadacheMatrixLab />
                <ReferredPainLocalizerLab />
              </>
            )}
            {activeLectureId === 'lecture-2' && (
              <>
                <TallgrenResorptionLab />
                <VestibuloplastyComparatorLab />
                <FrenectomySoftTissueLab />
                <AugmentationDistractionLab />
              </>
            )}
            {activeLectureId === 'lecture-3' && (
              <>
                <AtlsTrimodalLab />
                <GcsPupilNeuroLab />
                <ShockResuscitationLab />
                <OrbitalVisionSecondaryLab />
              </>
            )}
            {activeLectureId === 'lecture-4' && (
              <>
                <MandibularClassificationLab />
                <MandibleRadiologyLab />
                <TeethInFractureLab />
                <ImmobilizationCalculatorLab />
              </>
            )}
            {activeLectureId === 'lecture-5' && (
              <>
                <AvulsionStorageLab />
                <RootFractureFlowLab />
                <PostTraumaComplicationsLab />
                <SoftTissueAbrasionLab />
              </>
            )}
            {activeLectureId === 'lecture-6' && (
              <>
                <CampbellTrapnellLab />
                <CsfAndRetrobulbarLab />
                <FacialApproachesLab />
                <NasalSeptalLab />
              </>
            )}
            {activeLectureId === 'lecture-7' && (
              <>
                <CystTaxonomyLab />
                <AspirationWorkbenchLab />
                <OkcBramleyMatrixLab />
                <SoftTissueCystAnatomyLab />
              </>
            )}
          </div>
        </section>

        {/* Section 3: Clinical Knowledge Check */}
        <div ref={quizRef} className="scroll-mt-32">
          <LectureQuiz lectureTitle={activeLecture.title} questions={activeLecture.quiz} />
        </div>
      </main>

      {/* Educational Footer & Safeguard Disclaimer */}
      <footer className="border-t border-[#D5D9E2] dark:border-[#1E356B] bg-[#E6E8EC]/55 dark:bg-[#0B1633] mt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 text-xs text-[#334155] dark:text-[#94A3B8] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <strong className="text-[#0B1F4D] dark:text-[#FAF8F3]">Precision Dental · Oral Surgery</strong> · Precision in Every Smile
          </div>
          <div className="max-w-2xl">
            Educational Use Notice: Simplified anatomical &amp; clinical sandboxes reflect the supplied dental lecture PDFs for undergraduate study only; they are not clinically validated decision tools and require qualified clinical supervision.
          </div>
        </div>
      </footer>

      <BrandReferenceDrawer open={brandDrawerOpen} onClose={() => setBrandDrawerOpen(false)} />
    </div>
  );
}
