import React, { Suspense, lazy, useEffect, useState } from 'react';
import { BookOpen, ChevronDown, ChevronUp, Moon, Sun } from 'lucide-react';
import { PrecisionToothEmblem } from './components/PrecisionLogo';
import { KnowledgeCheck } from './components/SandboxShells';
import { LECTURES_META } from './data/lecturesMeta';
import { LectureId } from './types/lecture';

const Lecture17View = lazy(() =>
  import('./lectures/lecture17/Lecture17View').then((m) => ({ default: m.Lecture17View }))
);
const Lecture18View = lazy(() =>
  import('./lectures/lecture18/Lecture18View').then((m) => ({ default: m.Lecture18View }))
);
const Lecture19View = lazy(() =>
  import('./lectures/lecture19/Lecture19View').then((m) => ({ default: m.Lecture19View }))
);
const Lecture20View = lazy(() =>
  import('./lectures/lecture20/Lecture20View').then((m) => ({ default: m.Lecture20View }))
);
const Lecture21View = lazy(() =>
  import('./lectures/lecture21/Lecture21View').then((m) => ({ default: m.Lecture21View }))
);
const Lecture22View = lazy(() =>
  import('./lectures/lecture22/Lecture22View').then((m) => ({ default: m.Lecture22View }))
);

const THEME_STORAGE_KEY = 'precision_dental_oms_theme_v1';

function parseHashToLectureId(): LectureId {
  if (typeof window === 'undefined') return 'lecture-17';
  const raw = window.location.hash.replace('#', '').toLowerCase();
  const match = LECTURES_META.find((lec) => lec.id === raw);
  return match ? match.id : 'lecture-17';
}

function loadInitialDark(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark') return true;
    if (saved === 'light') return false;
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? true;
  } catch {
    return true;
  }
}

export default function App() {
  const [activeId, setActiveId] = useState<LectureId>(parseHashToLectureId);
  const [isDark, setIsDark] = useState<boolean>(loadInitialDark);
  const [objectivesOpen, setObjectivesOpen] = useState<boolean>(false);

  useEffect(() => {
    const handleShellThemeChange = (event: Event) => {
      const { theme } = (event as CustomEvent<{ theme: string }>).detail;
      if (theme === 'dark' || theme === 'light') setIsDark(theme === 'dark');
    };
    window.addEventListener('precision-dental:shell-theme-change', handleShellThemeChange);
    return () => window.removeEventListener('precision-dental:shell-theme-change', handleShellThemeChange);
  }, []);

  const activeLecture = LECTURES_META.find((l) => l.id === activeId) ?? LECTURES_META[0];

  // Sync dark mode class on <html> & persist preference
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage quota / privacy mode failures
    }
  }, [isDark]);

  // Sync document title & browser hash navigation (Back/Forward support)
  useEffect(() => {
    document.title = `Lec ${activeLecture.number}: ${activeLecture.shortTitle} | Precision Dental`;
  }, [activeLecture.number, activeLecture.shortTitle]);

  useEffect(() => {
    const onHashChange = () => {
      setActiveId(parseHashToLectureId());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const handleSelectLecture = (id: LectureId) => {
    setActiveId(id);
    if (window.location.hash !== `#${id}`) {
      window.location.hash = `#${id}`;
    }
  };

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F3] text-[#0B1F4D] transition-colors dark:bg-[#07122C] dark:text-[#FAF8F3]">
      {/* Top 3-Zone Brand Header */}
      <header data-pd-legacy-header className="sticky top-0 z-30 border-b border-[#E6E8EC] bg-white/95 dark:border-[#1E356D] dark:bg-[#0B1F4D]/95">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2.5 sm:px-6">
          {/* Zone 1: Brand Emblem & Bilingual Wordmark */}
          <div className="flex min-w-0 items-center gap-3">
            <PrecisionToothEmblem className="h-9 w-9 shrink-0 sm:h-10 sm:w-10" />
            <div className="min-w-0">
              <div className="flex items-baseline gap-2">
                <span className="truncate text-sm font-extrabold tracking-wide text-[#0B1F4D] dark:text-[#FAF8F3] sm:text-base">
                  PRECISION DENTAL
                </span>
                <span className="font-arabic hidden text-sm font-bold text-[#C9A24B] sm:inline">
                  دقة الأسنان
                </span>
              </div>
              <div className="truncate text-[11px] font-medium text-[#475569] dark:text-[#CBD5E1]">
                Oral &amp; Maxillofacial Surgery · Lectures 17–22
              </div>
            </div>
          </div>

          {/* Zone 2: Section Jump Links (Desktop) */}
          <nav aria-label="Section shortcuts" className="hidden items-center gap-1 md:flex">
            {[
              { id: 'sec-sandboxes', label: 'Clinical Anatomy & Pathology' },
              { id: 'sec-quiz', label: 'Self-Assessment' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className="rounded-md px-3 py-1.5 text-xs font-semibold text-[#0B1F4D] whitespace-nowrap transition-colors hover:bg-[#FAF8F3] hover:text-[#1B3A8C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A24B] dark:text-[#FAF8F3] dark:hover:bg-[#1E356D]/50 dark:hover:text-[#C9A24B]"
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Zone 3: Dark / Light Mode Toggle */}
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setIsDark((prev) => !prev)}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#E6E8EC] bg-[#FAF8F3] px-3 py-1.5 text-xs font-semibold text-[#0B1F4D] whitespace-nowrap transition-colors hover:border-[#C9A24B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A24B] dark:border-[#1E356D] dark:bg-[#081638] dark:text-[#FAF8F3]"
            >
              {isDark ? (
                <>
                  <Sun className="h-3.5 w-3.5 text-[#C9A24B]" />
                  <span>Light</span>
                </>
              ) : (
                <>
                  <Moon className="h-3.5 w-3.5 text-[#1B3A8C]" />
                  <span>Dark</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* 6-Lecture Navigation Tab Bar */}
        <div className="border-t border-[#E6E8EC] bg-[#FAF8F3] dark:border-[#1E356D] dark:bg-[#081638]">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div
              role="tablist"
              aria-label="Oral and Maxillofacial Surgery Lectures"
              className="flex gap-1.5 overflow-x-auto py-2"
            >
              {LECTURES_META.map((lec) => {
                const isSelected = lec.id === activeLecture.id;
                return (
                  <button
                    key={lec.id}
                    type="button"
                    role="tab"
                    id={`tab-${lec.id}`}
                    aria-selected={isSelected}
                    aria-controls={`panel-${lec.id}`}
                    onClick={() => handleSelectLecture(lec.id)}
                    className={`flex min-h-[40px] shrink-0 items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A24B] ${
                      isSelected
                        ? 'border-[#C9A24B] bg-[#1B3A8C] text-white shadow-sm dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                        : 'border-[#E6E8EC] bg-white text-[#0B1F4D] hover:border-[#C9A24B] dark:border-[#1E356D] dark:bg-[#0B1F4D] dark:text-[#FAF8F3]'
                    }`}
                  >
                    <span className="font-mono-tabular opacity-85">Lec {lec.number}</span>
                    <span aria-hidden="true">·</span>
                    <span>{lec.shortTitle}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Workspace */}
      <main
        id={`panel-${activeLecture.id}`}
        role="tabpanel"
        aria-labelledby={`tab-${activeLecture.id}`}
        className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6"
      >
        {/* Compact Lecture Hero Strip */}
        <section className="rounded-xl border border-[#E6E8EC]/16 bg-[#0B1F4D] p-5 shadow-sm">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold tracking-[0.12em] text-[#C9A24B]">
                <span>5TH-YEAR CURRICULUM • ORAL &amp; MAXILLOFACIAL SURGERY • LECTURE {String(activeLecture.number).padStart(2, '0')}</span>
              </div>
              <h1
                className="text-xl font-bold text-[#FAF8F3] sm:text-2xl"
                style={{ textWrap: 'balance' }}
              >
                {activeLecture.title}
              </h1>
            </div>

            <button
              type="button"
              onClick={() => setObjectivesOpen((v) => !v)}
              aria-expanded={objectivesOpen}
              className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 self-start rounded-lg border border-[#C9A24B]/50 bg-[#071433] px-3 py-2 text-sm font-bold text-[#FAF8F3] whitespace-nowrap transition-colors hover:border-[#1B3A8C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A24B] sm:self-center"
            >
              <BookOpen className="h-3.5 w-3.5 text-[#C9A24B]" />
              <span>Learning Objectives</span>
              {objectivesOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            </button>
          </div>

          {objectivesOpen && (
            <div className="mt-4 border-t border-[#E6E8EC] pt-3.5 dark:border-[#1E356D]">
              <ul className="grid gap-2 text-sm leading-relaxed text-[#E6E8EC] sm:grid-cols-2">
                {activeLecture.objectives.map((obj, idx) => (
                  <li key={idx} className="flex gap-2">
                    <span className="font-mono-tabular font-bold text-[#C9A24B]">
                      {idx + 1}.
                    </span>
                    <span>{obj}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        {/* Active Lecture Interactive Modules */}
        <section id="sec-sandboxes" aria-label="Clinical Anatomy & Pathology">
          <Suspense
            fallback={
              <div role="status" aria-live="polite" className="flex h-64 items-center justify-center rounded-xl border border-[#1E293B] bg-[#0B1120] text-xs font-semibold text-[#F8FAFC]">
                Loading clinical anatomy and pathology…
              </div>
            }
          >
            {activeLecture.id === 'lecture-17' && <Lecture17View isDark={isDark} />}
            {activeLecture.id === 'lecture-18' && <Lecture18View isDark={isDark} />}
            {activeLecture.id === 'lecture-19' && <Lecture19View isDark={isDark} />}
            {activeLecture.id === 'lecture-20' && <Lecture20View isDark={isDark} />}
            {activeLecture.id === 'lecture-21' && <Lecture21View isDark={isDark} />}
            {activeLecture.id === 'lecture-22' && <Lecture22View isDark={isDark} />}
          </Suspense>
        </section>

        {/* Knowledge Check Assessment */}
        <section id="sec-quiz" className="mx-auto w-full max-w-[1200px]">
          <KnowledgeCheck
            key={activeLecture.id}
            lectureTitle={`Lecture ${activeLecture.number}: ${activeLecture.shortTitle}`}
            questions={activeLecture.quiz}
          />
        </section>

      </main>
    </div>
  );
}
