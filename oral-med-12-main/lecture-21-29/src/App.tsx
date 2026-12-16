import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Box,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Layers,
  Moon,
  Sparkles,
  Sun,
} from 'lucide-react';
import { PrecisionDentalLogo } from './components/PrecisionDentalLogo';
import { QuizPanel } from './components/QuizPanel';
import { SANDBOXES_2D_BY_ID } from './components/sandboxes2d';
import { ThreeSandboxShell } from './components/three/ThreeSandboxShell';
import { LECTURES_DATA } from './data/lecturesData';
import { SANDBOXES_3D_BY_ID } from './lectures/scenes3d';

type SectionView = 'all' | '3d' | '2d' | 'facts' | 'quiz';

function parseLectureHash(): number {
  if (typeof window === 'undefined') return 21;
  const match = window.location.hash.match(/lecture-(\d+)/i);
  if (match) {
    const num = Number(match[1]);
    if (num >= 21 && num <= 29) return num;
  }
  return 21;
}

export default function App() {
  const [activeLectureNum, setActiveLectureNum] = useState<number>(() => parseLectureHash());
  const [sectionView, setSectionView] = useState<SectionView>('all');
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      const saved = window.localStorage.getItem('pd_oralmed_theme_v1');
      if (saved === 'dark') return true;
      if (saved === 'light') return false;
      return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
    } catch {
      return false;
    }
  });
  const isEmbedded = new URLSearchParams(window.location.search).get('embedded') === '1';

  useEffect(() => {
    const syncFromShell = (event?: Event) => {
      const eventTheme = event ? (event as CustomEvent<{ theme: string }>).detail.theme : undefined;
      const currentTheme = eventTheme ?? document.documentElement.dataset.pdTheme;
      if (currentTheme === 'dark' || currentTheme === 'light') setIsDark(currentTheme === 'dark');
    };
    syncFromShell();
    window.addEventListener('precision-dental:shell-theme-change', syncFromShell);
    return () => window.removeEventListener('precision-dental:shell-theme-change', syncFromShell);
  }, []);

  // Sync Tailwind dark class on <html>
  useEffect(() => {
    const rootEl = document.documentElement;
    if (isDark) {
      rootEl.classList.add('dark');
    } else {
      rootEl.classList.remove('dark');
    }
    try {
      window.localStorage.setItem('pd_oralmed_theme_v1', isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage failures in restricted contexts
    }
  }, [isDark]);

  // Listen to browser Back/Forward hash navigation
  useEffect(() => {
    const onHashChange = () => {
      setActiveLectureNum(parseLectureHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const selectLecture = (num: number) => {
    setActiveLectureNum(num);
    const targetHash = `#lecture-${num}`;
    if (window.location.hash !== targetHash) {
      window.history.pushState(null, '', targetHash);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const activeLecture =
    LECTURES_DATA.find((l) => l.number === activeLectureNum) ?? LECTURES_DATA[0];

  useEffect(() => {
    document.title = `Lec ${activeLecture.number}: ${activeLecture.shortTitle} · Precision Dental Oral Medicine`;
  }, [activeLecture]);

  const activeIdx = LECTURES_DATA.findIndex((l) => l.number === activeLecture.number);
  const prevLecture = activeIdx > 0 ? LECTURES_DATA[activeIdx - 1] : null;
  const nextLecture =
    activeIdx < LECTURES_DATA.length - 1 ? LECTURES_DATA[activeIdx + 1] : null;

  const show3D = true;
  const show2D = true;
  const showFacts = true;
  const showQuiz = true;
  const scrollToSection = (section: SectionView) => {
    setSectionView(section);
    if (section === 'all') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    document.getElementById(`sec-${section}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F3] dark:bg-[#060D21] text-[#0B1F4D] dark:text-[#FAF8F3]">
      {/* Compact Sticky Brand Header (<= 60px for iPad/Mobile viewport budget) */}
      {!isEmbedded && <header className="sticky top-0 z-40 h-14 border-b border-[#E6E8EC] dark:border-[#1E3A8A]/70 bg-[#FAF8F3] dark:bg-[#0B1F4D] px-3 sm:px-6 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <PrecisionDentalLogo className="w-9 h-9 shrink-0" />
          <div className="min-w-0 leading-tight">
            <div className="text-sm sm:text-base font-extrabold tracking-wide text-[#0B1F4D] dark:text-[#FAF8F3] truncate">
              PRECISION DENTAL
            </div>
            <div className="text-[11px] font-medium text-[#1B3A8C] dark:text-[#C9A24B] truncate">
              Oral Medicine Interactive Studio · Lectures 21–29
            </div>
          </div>
        </div>

        {/* Desktop Compact Anchor / View Switcher + Dark Mode Toggle */}
        <div className="flex items-center gap-2 shrink-0">
          <nav aria-label="Section focus" className="hidden lg:flex items-center gap-1 mr-2">
            {(
              [
                { id: 'all', label: 'Full Lecture' },
                { id: '3d', label: 'Clinical Anatomy & Pathology' },
                { id: '2d', label: 'Clinical Case & Diagnostic Labs' },
                { id: 'facts', label: 'Clinical Case Studies' },
                { id: 'quiz', label: 'Self-Assessment' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={sectionView === item.id}
                onClick={() => scrollToSection(item.id)}
                className={`px-2.5 py-1.5 rounded-md text-sm font-semibold transition-colors whitespace-nowrap ${
                  sectionView === item.id
                    ? 'bg-[#C9A24B] text-[#0B1F4D] font-bold'
                    : 'text-[#FAF8F3] bg-[#071433] border border-[rgba(230,232,236,0.16)] hover:bg-[#1B3A8C]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <button
            type="button"
            onClick={() => setIsDark((d) => !d)}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-lg border border-[#E6E8EC] dark:border-[#284594] bg-white dark:bg-[#10265E] text-xs font-semibold text-[#0B1F4D] dark:text-[#FAF8F3] hover:border-[#C9A24B] transition-colors"
          >
            {isDark ? (
              <>
                <Sun className="w-4 h-4 text-[#C9A24B]" aria-hidden="true" />
                <span className="hidden sm:inline">Light</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 text-[#1B3A8C]" aria-hidden="true" />
                <span className="hidden sm:inline">Dark</span>
              </>
            )}
          </button>
        </div>
      </header>}

      {/* 9-Tab Lecture Rail (Touch-friendly >= 44px targets for iPad & Laptop) */}
      {!isEmbedded && <nav
        aria-label="Oral Medicine Lectures 21 to 29"
        className="border-b border-[#E6E8EC] dark:border-[#1E3A8A]/70 bg-white dark:bg-[#081534] px-3 sm:px-6 py-2"
      >
        <div className="max-w-7xl mx-auto flex items-center gap-2 overflow-x-auto pd-scroll-rail pb-1">
          {LECTURES_DATA.map((lec) => {
            const active = lec.number === activeLecture.number;
            return (
              <a
                key={lec.id}
                href={`#lecture-${lec.number}`}
                onClick={(e) => {
                  e.preventDefault();
                  selectLecture(lec.number);
                }}
                aria-current={active ? 'page' : undefined}
                className={`min-h-[44px] px-3.5 py-2 rounded-xl border text-left transition-all shrink-0 flex flex-col justify-center ${
                  active
                    ? 'bg-[#1B3A8C] text-[#FAF8F3] border-[#C9A24B] shadow-sm dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                    : 'bg-[#FAF8F3] dark:bg-[#0B1F4D] text-[#0B1F4D] dark:text-[#E6E8EC] border-[#E6E8EC] dark:border-[#1E3A8A] hover:border-[#C9A24B]'
                }`}
              >
                <span
                  className={`font-mono-tabular text-[10px] font-bold uppercase tracking-wider ${
                    active
                      ? 'text-[#E6C97A] dark:text-[#0B1F4D]/80'
                      : 'text-[#1B3A8C] dark:text-[#C9A24B]'
                  }`}
                >
                  Lec {lec.number}
                </span>
                <span className="text-xs font-bold whitespace-nowrap">{lec.shortTitle}</span>
              </a>
            );
          })}
        </div>
      </nav>}

      {/* Mobile / iPad Section Filter Bar */}
      <div className="lg:hidden border-b border-[#E6E8EC] dark:border-[#1E3A8A]/60 bg-[#FAF8F3] dark:bg-[#07122C] px-3 py-2">
        <div className="flex items-center gap-1.5 overflow-x-auto pd-scroll-rail">
          {(
            [
              { id: 'all', label: 'All Sections' },
              { id: '3d', label: '3D Sandboxes (2)' },
              { id: '2d', label: '2D Labs (4)' },
              { id: 'facts', label: 'Visual Facts' },
              { id: 'quiz', label: 'Self-Check' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSectionView(item.id)}
              className={`min-h-[38px] px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 border ${
                sectionView === item.id
                  ? 'bg-[#1B3A8C] text-[#FAF8F3] border-[#1B3A8C] dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                  : 'bg-white dark:bg-[#0B1F4D] text-[#0B1F4D] dark:text-[#E6E8EC] border-[#E6E8EC] dark:border-[#1E3A8A]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Active Lecture Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 py-5 sm:py-7 space-y-8">
        {/* Lecture Hero Overview Card */}
        <section
          aria-labelledby="lecture-heading"
          className="rounded-2xl border border-[#E6E8EC] dark:border-[#1E3A8A]/70 bg-white dark:bg-[#0B1F4D] p-5 sm:p-6 shadow-sm"
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-2 max-w-3xl">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#1B3A8C] dark:text-[#C9A24B]">
                <span>{activeLecture.lecturer}</span>
                <span aria-hidden="true">·</span>
                <span>2 Interactive 3D Sandboxes</span>
                <span aria-hidden="true">·</span>
                <span>4 Interactive 2D Labs</span>
                <span aria-hidden="true">·</span>
                <a
                  href={`${import.meta.env.BASE_URL}assets/aistudio/${activeLecture.pdfFile}`}
                  target="_blank"
                  rel="noreferrer"
                  className="underline decoration-[#C9A24B] hover:text-[#0B1F4D] dark:hover:text-[#FAF8F3]"
                >
                  Source PDF ({activeLecture.pdfFile})
                </a>
              </div>
              <h1
                id="lecture-heading"
                className="text-xl sm:text-2xl font-extrabold text-[#0B1F4D] dark:text-[#FAF8F3] tracking-tight"
              >
                {activeLecture.fullTitle}
              </h1>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={!prevLecture}
                onClick={() => prevLecture && selectLecture(prevLecture.number)}
                className="inline-flex items-center gap-1 min-h-[42px] px-3 py-1.5 rounded-lg text-xs font-semibold border border-[#E6E8EC] dark:border-[#284594] bg-[#FAF8F3] dark:bg-[#07122C] text-[#0B1F4D] dark:text-[#FAF8F3] disabled:opacity-40 hover:border-[#C9A24B] transition-colors"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                <span>{prevLecture ? `Lec ${prevLecture.number}` : 'Start'}</span>
              </button>
              <button
                type="button"
                disabled={!nextLecture}
                onClick={() => nextLecture && selectLecture(nextLecture.number)}
                className="inline-flex items-center gap-1 min-h-[42px] px-3 py-1.5 rounded-lg text-xs font-semibold border border-[#E6E8EC] dark:border-[#284594] bg-[#FAF8F3] dark:bg-[#07122C] text-[#0B1F4D] dark:text-[#FAF8F3] disabled:opacity-40 hover:border-[#C9A24B] transition-colors"
              >
                <span>{nextLecture ? `Lec ${nextLecture.number}` : 'End'}</span>
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-[#E6E8EC] dark:border-[#1E3A8A]/70">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#C9A24B] mb-2">
              Learning Objectives
            </h2>
            <ul className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs text-[#0B1F4D]/90 dark:text-[#E6E8EC]/90 leading-relaxed">
              {activeLecture.objectives.map((obj, idx) => (
                <li
                  key={obj}
                  className="p-3 rounded-xl bg-[#FAF8F3] dark:bg-[#07122C] border border-[#E6E8EC] dark:border-[#1E3A8A]/60"
                >
                  <span className="font-mono-tabular font-bold text-[#1B3A8C] dark:text-[#C9A24B] mr-1.5">
                    0{idx + 1}.
                  </span>
                  {obj}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* SECTION 1: 2 Interactive 3D Sandboxes */}
        {show3D && (
          <section aria-labelledby="sec-3d" className="space-y-4">
            <div className="flex items-center gap-2">
              <Box className="w-5 h-5 text-[#C9A24B]" aria-hidden="true" />
              <h2 id="sec-3d" className="text-lg sm:text-xl font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
                Clinical Anatomy &amp; Pathology
              </h2>
            </div>

            <div className="space-y-6">
              {activeLecture.sandbox3DIds.map((sandboxId) => {
                const cfg = SANDBOXES_3D_BY_ID[sandboxId];
                if (!cfg) return null;
                return (
                  <ThreeSandboxShell
                    key={`${activeLecture.id}-${sandboxId}`}
                    config={cfg}
                    isDark={isDark}
                  />
                );
              })}
            </div>
          </section>
        )}

        {/* SECTION 2: 4 Interactive 2D Sandboxes */}
        {show2D && (
          <section aria-labelledby="sec-2d" className="space-y-4">
            <div className="flex items-center gap-2">
              <Layers className="w-5 h-5 text-[#C9A24B]" aria-hidden="true" />
              <h2 id="sec-2d" className="text-lg sm:text-xl font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
                Clinical Case &amp; Diagnostic Labs
              </h2>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
              {activeLecture.sandbox2DIds.map((sbId) => {
                const meta = SANDBOXES_2D_BY_ID[sbId];
                if (!meta) return null;
                const SandboxComp = meta.Component;
                return (
                  <article
                    key={`${activeLecture.id}-${sbId}`}
                    className="rounded-xl border border-[#E6E8EC] dark:border-[#1E3A8A]/70 bg-white dark:bg-[#0B1F4D] p-4 sm:p-5 shadow-sm flex flex-col gap-4"
                  >
                    <div className="border-b border-[#E6E8EC] dark:border-[#1E3A8A]/60 pb-3">
                      <div className="text-[11px] font-semibold text-[#1B3A8C] dark:text-[#C9A24B]">
                        {meta.badgeText}
                      </div>
                      <h3 className="text-base font-bold text-[#0B1F4D] dark:text-[#FAF8F3] mt-0.5">
                        {meta.title}
                      </h3>
                      <p className="text-xs text-[#0B1F4D]/75 dark:text-[#E6E8EC]/75 mt-0.5">
                        {meta.subtitle}
                      </p>
                    </div>
                    <SandboxComp />
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {/* SECTION 3: High-Yield Visual Facts & Clinical Pearls */}
        {showFacts && (
          <section aria-labelledby="sec-facts" className="space-y-4">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#C9A24B]" aria-hidden="true" />
              <h2 id="sec-facts" className="text-lg sm:text-xl font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
                High-Yield Visual Matrix &amp; Clinical Pearls
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {activeLecture.visualFacts.map((fact) => (
                <div
                  key={fact.id}
                  className="rounded-xl border border-[#E6E8EC] dark:border-[#1E3A8A]/70 bg-white dark:bg-[#0B1F4D] p-4 sm:p-5 space-y-2"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-sm sm:text-base font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
                      {fact.title}
                    </h3>
                    {fact.metric && (
                      <span className="font-mono-tabular text-xs font-bold text-[#1B3A8C] dark:text-[#C9A24B]">
                        {fact.metric}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#0B1F4D]/85 dark:text-[#E6E8EC]/85 leading-relaxed">
                    {fact.summary}
                  </p>
                  <div className="pt-2 border-t border-[#E6E8EC] dark:border-[#1E3A8A]/60 text-xs text-[#1B3A8C] dark:text-[#E6C97A] font-medium">
                    Clinical Pearl: {fact.clinicalPearl}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* SECTION 4: Knowledge Check Quiz */}
        {showQuiz && (
          <section aria-labelledby="sec-quiz" className="space-y-4">
            <div className="flex items-center gap-2">
              <CheckSquare className="w-5 h-5 text-[#C9A24B]" aria-hidden="true" />
              <h2 id="sec-quiz" className="text-lg sm:text-xl font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
                Clinical Concept Check
              </h2>
            </div>
            <QuizPanel lectureId={activeLecture.id} questions={activeLecture.quiz} />
          </section>
        )}
      </main>

      {/* Footer & Educational Disclaimer */}
      {!isEmbedded && <footer className="border-t border-[#E6E8EC] dark:border-[#1E3A8A]/70 bg-white dark:bg-[#0B1F4D] px-4 sm:px-6 py-4 text-xs text-[#0B1F4D]/75 dark:text-[#E6E8EC]/75">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-[#C9A24B] shrink-0" aria-hidden="true" />
            <span>{activeLecture.disclaimer}</span>
          </div>
          <div className="font-mono-tabular shrink-0 text-[#1B3A8C] dark:text-[#C9A24B] font-semibold">
            Precision Dental · دقة الأسنان
          </div>
        </div>
      </footer>}
    </div>
  );
}
