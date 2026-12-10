import React, { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { BrandMark } from './components/BrandMark';
import { Lecture1View } from './lectures/lecture1/Lecture1View';
import { Lecture2View } from './lectures/lecture2/Lecture2View';
import { Lecture3View } from './lectures/lecture3/Lecture3View';
import { LectureId, LectureMeta, ThemeMode } from './types/lecture';

const LECTURES: LectureMeta[] = [
  {
    id: 'lecture-1',
    number: '01',
    shortTitle: 'Lecture 1',
    title: 'Classification of Completely Edentulous Patients',
    lecturer: 'Dr. Thekra Ismael',
    sourceLabel: '5th Year Prosthodontics · Lec. 1',
    summary:
      'Interactive exploration of the ACP Class I–IV diagnostic criteria: mandibular bone height, maxillary residual ridge morphology, mandibular muscle attachments, and maxillomandibular relationships.',
    objectives: [
      'Mandibular Bone Height (Types I–IV)',
      'Maxillary Ridge Morphology (Types A–D)',
      'Muscle Attachments (Types A–E)',
      'ACP Table 1 Mixed-Criteria Staging',
    ],
    sandboxCount3D: 2,
    sandboxCount2D: 4,
  },
  {
    id: 'lecture-2',
    number: '02',
    shortTitle: 'Lecture 2',
    title: 'Ridge Relationships & Abnormal Jaw Relations',
    lecturer: 'Dr. Thekra Ismael',
    sourceLabel: '5th Year Prosthodontics · Lec. 2',
    summary:
      'Visualize maxillary centripetal vs. mandibular centrifugal resorption, the 80° interalveolar crest line, FMA angles, and Class II / Class III anterior and cross-arch posterior tooth arrangements.',
    objectives: [
      'Resorption Vectors & 80° Crest Line',
      'Skeletal vs. Dental Classification & Neutral Zone',
      'Class II Protrusion & Wider Upper Arch',
      'Class III Prognathism & Cross-Arch Interchange',
    ],
    sandboxCount3D: 2,
    sandboxCount2D: 4,
  },
  {
    id: 'lecture-3',
    number: '03',
    shortTitle: 'Lecture 3',
    title: 'Single Complete Denture & Kelly’s Syndrome',
    lecturer: 'Dr. Ghasak Hisham (ا.م. د. غسق هشام)',
    sourceLabel: 'Prosthodontics · Lec. 1 (Single Denture)',
    summary:
      'Explore occlusal modification techniques (Yurkstas, Swenson, Bruce), Kelly’s Combination Syndrome pathogenesis, artificial tooth wear materials, cast metal bases, and the 7 construction steps.',
    objectives: [
      'Yurkstas, Swenson & Bruce Modification',
      'Kelly’s Combination Syndrome (1972)',
      'Porcelain vs. Acrylic vs. Gold & Amalgam Stops',
      'Mandibular Single Denture & 7-Step Sequence',
    ],
    sandboxCount3D: 2,
    sandboxCount2D: 4,
  },
];

function getInitialLecture(): LectureId {
  const hash = window.location.hash.replace('#', '');
  if (hash === 'lecture-1' || hash === 'lecture-2' || hash === 'lecture-3') {
    return hash;
  }
  return 'lecture-1';
}

function getInitialTheme(): ThemeMode {
  try {
    const saved = window.localStorage.getItem('pd_prosthodontics_theme_v1');
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // Ignore storage unavailability
  }
  return 'light';
}

export default function App() {
  const [activeLecture, setActiveLecture] = useState<LectureId>(getInitialLecture);
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);

  useEffect(() => {
    const syncFromShell = (event?: Event) => {
      const eventTheme = event ? (event as CustomEvent<{ theme: ThemeMode }>).detail.theme : undefined;
      const currentTheme = eventTheme ?? document.documentElement.dataset.pdTheme;
      if (currentTheme === 'dark' || currentTheme === 'light') setTheme(currentTheme);
    };
    syncFromShell();
    window.addEventListener('precision-dental:shell-theme-change', syncFromShell);
    return () => window.removeEventListener('precision-dental:shell-theme-change', syncFromShell);
  }, []);

  // Sync dark class on <html> & persist preference
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem('pd_prosthodontics_theme_v1', theme);
    } catch {
      // Ignore storage error
    }
  }, [theme]);

  // Sync hash navigation & browser back/forward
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
    if (window.location.hash !== `#${id}`) {
      window.location.hash = id;
    }
  };

  const activeMeta = LECTURES.find((l) => l.id === activeLecture) ?? LECTURES[0];

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F3] text-[#0B1F4D] dark:bg-[#07122B] dark:text-[#FAF8F3] transition-colors duration-200">
      {/* Slim Top Navigation Bar (Strict 3-Zone Contract) */}
      <header data-pd-legacy-header className="sticky top-0 z-30 border-b border-[#E6E8EC] dark:border-[#1E356B] bg-[#FAF8F3] dark:bg-[#07122B]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Mark */}
          <a
            href="#lecture-1"
            onClick={(e) => {
              e.preventDefault();
              selectLecture('lecture-1');
            }}
            className="inline-flex items-center gap-2.5 text-base sm:text-lg font-bold tracking-tight text-[#0B1F4D] dark:text-[#FAF8F3] whitespace-nowrap shrink-0"
          >
            <BrandMark className="w-8 h-8 shrink-0" />
            <span>Precision Dental</span>
          </a>

          {/* Zone 2: Single-line Lecture Navigation Tabs (Desktop & iPad Landscape) */}
          <nav
            aria-label="Prosthodontics lectures"
            className="hidden md:flex items-center gap-6 text-sm font-semibold"
          >
            {LECTURES.map((lec) => {
              const isActive = activeLecture === lec.id;
              return (
                <a
                  key={lec.id}
                  href={`#${lec.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    selectLecture(lec.id);
                  }}
                  aria-current={isActive ? 'page' : undefined}
                  className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'border-[#C9A24B] text-[#1B3A8C] dark:text-[#E2BE68]'
                      : 'border-transparent text-[#4A5A78] dark:text-[#A5B4D4] hover:text-[#0B1F4D] dark:hover:text-[#FAF8F3]'
                  }`}
                >
                  {lec.shortTitle}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Primary Action — Theme Toggle */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
              aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
              className="min-h-[40px] px-3.5 py-2 rounded-lg border border-[#D8DCE6] dark:border-[#243E7D] bg-white dark:bg-[#0B1F4D] text-xs font-semibold text-[#0B1F4D] dark:text-[#FAF8F3] hover:border-[#1B3A8C] dark:hover:border-[#C9A24B] inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {theme === 'light' ? (
                <>
                  <Moon className="w-4 h-4 text-[#1B3A8C]" />
                  <span>Dark Mode</span>
                </>
              ) : (
                <>
                  <Sun className="w-4 h-4 text-[#E2BE68]" />
                  <span>Light Mode</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {/* Hero Brand & Interactive Lecture Switcher Deck */}
        <section className="rounded-2xl border border-[#D8DCE6] dark:border-[#1E356B] bg-white dark:bg-[#0B1F4D] p-5 sm:p-7">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="space-y-2 max-w-3xl">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#556585] dark:text-[#A5B4D4]">
                <span className="font-semibold text-[#1B3A8C] dark:text-[#E2BE68]">
                  Prosthodontics Interactive Studio
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-arabic text-sm font-bold text-[#C9A24B]">دقة الأسنان</span>
                <span aria-hidden="true">·</span>
                <span>{activeMeta.sourceLabel}</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1F4D] dark:text-[#FAF8F3] [text-wrap:balance]">
                {activeMeta.title}
              </h1>
              <p className="text-sm text-[#4A5A78] dark:text-[#B8C5E0] leading-relaxed">
                {activeMeta.summary}
              </p>
              <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-[#556585] dark:text-[#A5B4D4] pt-1">
                <span>{activeMeta.sandboxCount3D} Interactive 3D Sandboxes</span>
                <span aria-hidden="true">·</span>
                <span>{activeMeta.sandboxCount2D} Interactive 2D Sandboxes</span>
                <span aria-hidden="true">·</span>
                <span>Touch &amp; Mouse Orbit Enabled</span>
              </div>
            </div>

            {/* Segmented Lecture Selector Cards (Always visible on iPad & Mobile & Laptop) */}
            <div
              role="tablist"
              aria-label="Select prosthodontics lecture"
              className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 lg:w-[460px] shrink-0"
            >
              {LECTURES.map((lec) => {
                const selected = activeLecture === lec.id;
                return (
                  <button
                    key={lec.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => selectLecture(lec.id)}
                    className={`min-h-[64px] text-left px-3.5 py-2.5 rounded-xl border transition-colors cursor-pointer flex flex-col justify-between ${
                      selected
                        ? 'bg-[#1B3A8C] text-white border-[#1B3A8C] dark:bg-[#C9A24B] dark:text-[#0B1F4D] dark:border-[#C9A24B]'
                        : 'bg-[#FAF8F3] dark:bg-[#081533] text-[#0B1F4D] dark:text-[#FAF8F3] border-[#D8DCE6] dark:border-[#243E7D] hover:border-[#1B3A8C] dark:hover:border-[#C9A24B]'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px] font-semibold opacity-90">
                      <span>{lec.shortTitle}</span>
                      <span className="font-mono-num">
                        {lec.sandboxCount3D}×3D · {lec.sandboxCount2D}×2D
                      </span>
                    </div>
                    <div className="mt-1 text-xs font-bold leading-snug line-clamp-2">
                      {lec.id === 'lecture-1'
                        ? 'Edentulous ACP Classification'
                        : lec.id === 'lecture-2'
                        ? 'Abnormal Jaw Relations'
                        : 'Single Complete Denture'}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Active Lecture Interactive Content */}
        {activeLecture === 'lecture-1' && <Lecture1View theme={theme} />}
        {activeLecture === 'lecture-2' && <Lecture2View theme={theme} />}
        {activeLecture === 'lecture-3' && <Lecture3View theme={theme} />}
      </main>

      {/* Clean Educational Footer */}
      <footer className="border-t border-[#E6E8EC] dark:border-[#1E356B] bg-white dark:bg-[#0B1F4D] mt-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#556585] dark:text-[#A5B4D4]">
          <div className="flex items-center gap-2">
            <BrandMark className="w-5 h-5 shrink-0" />
            <span className="font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">
              Precision Dental
            </span>
            <span aria-hidden="true">·</span>
            <span>Prosthodontics Interactive Curriculum</span>
          </div>
          <p className="max-w-2xl leading-relaxed">
            Educational visualization models based on supplied 5th-year prosthodontics lectures (Dr. Thekra Ismael &amp; Dr. Ghasak Hisham). Simplified 2D/3D simulations are for dental study only and do not replace clinical diagnosis or specialist judgment.
          </p>
        </div>
      </footer>
    </div>
  );
}
