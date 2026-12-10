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
const SOURCE_PDFS: Record<LectureId, string> = {
  'lecture-17': 'Vascular_Anomalies_lec_17_b6946538.pdf',
  'lecture-18': 'lec_18_91bffb56.pdf',
  'lecture-19': 'lec_19_351ece34.pdf',
  'lecture-20': 'lec_20_cfbb4a83.pdf',
  'lecture-21': 'lec_21_d1244ac9.pdf',
  'lecture-22': 'lec_22_ba98fd5a.pdf',
};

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
              { id: 'sec-sandboxes', label: '3D & 2D Sandboxes' },
              { id: 'sec-quiz', label: 'Knowledge Check' },
              { id: 'sec-refs', label: 'References & Palette' },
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
        <section className="rounded-xl border border-[#E6E8EC] bg-white p-5 shadow-sm dark:border-[#1E356D] dark:bg-[#0B1F4D]">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#1B3A8C] dark:text-[#C9A24B]">
                <span className="font-mono-tabular">Lecture {activeLecture.number}</span>
                <span aria-hidden="true">·</span>
                <span>{activeLecture.lecturer}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {activeLecture.sandbox3DCount} Interactive 3D &amp; {activeLecture.sandbox2DCount} Interactive 2D Sandboxes
                </span>
              </div>
              <h1
                className="text-xl font-bold text-[#0B1F4D] dark:text-[#FAF8F3] sm:text-2xl"
                style={{ textWrap: 'balance' }}
              >
                {activeLecture.title}
              </h1>
              <a
                href={`./assets/omfs-17-22/${SOURCE_PDFS[activeLecture.id]}`}
                target="_blank"
                rel="noreferrer"
                className="mt-2 inline-flex text-sm font-semibold text-[#1B3A8C] underline underline-offset-4 dark:text-[#DFB860]"
              >
                Source PDF · Lecture {activeLecture.number}
              </a>
            </div>

            <button
              type="button"
              onClick={() => setObjectivesOpen((v) => !v)}
              aria-expanded={objectivesOpen}
              className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 self-start rounded-lg border border-[#E6E8EC] bg-[#FAF8F3] px-3 py-1.5 text-xs font-semibold text-[#0B1F4D] whitespace-nowrap transition-colors hover:border-[#C9A24B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A24B] dark:border-[#1E356D] dark:bg-[#081638] dark:text-[#FAF8F3] sm:self-center"
            >
              <BookOpen className="h-3.5 w-3.5 text-[#C9A24B]" />
              <span>Learning Objectives</span>
              {objectivesOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            </button>
          </div>

          {objectivesOpen && (
            <div className="mt-4 border-t border-[#E6E8EC] pt-3.5 dark:border-[#1E356D]">
              <ul className="grid gap-2 text-xs leading-relaxed text-[#334155] dark:text-[#CBD5E1] sm:grid-cols-2">
                {activeLecture.objectives.map((obj, idx) => (
                  <li key={idx} className="flex gap-2">
                    <span className="font-mono-tabular font-bold text-[#1B3A8C] dark:text-[#C9A24B]">
                      {idx + 1}.
                    </span>
                    <span>{obj}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        {/* Active Lecture Interactive 3D + 2D Sandboxes */}
        <section id="sec-sandboxes" aria-label="Interactive 3D and 2D Sandboxes">
          <Suspense
            fallback={
              <div className="flex h-64 items-center justify-center rounded-xl border border-[#E6E8EC] bg-white text-xs font-semibold text-[#475569] dark:border-[#1E356D] dark:bg-[#0B1F4D] dark:text-[#CBD5E1]">
                Loading interactive 3D &amp; 2D laboratory...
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
        <section id="sec-quiz">
          <KnowledgeCheck
            key={activeLecture.id}
            lectureTitle={`Lecture ${activeLecture.number}: ${activeLecture.shortTitle}`}
            questions={activeLecture.quiz}
          />
        </section>

        {/* References, Brand Identity Swatches & Educational Disclaimer */}
        <footer
          id="sec-refs"
          className="rounded-xl border border-[#E6E8EC] bg-white p-5 text-xs shadow-sm dark:border-[#1E356D] dark:bg-[#0B1F4D] sm:p-6"
        >
          <div className="grid gap-6 md:grid-cols-12">
            <div className="space-y-2 md:col-span-7">
              <div className="font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
                Source References &amp; Educational Use Notice
              </div>
              <ul className="space-y-1 text-[#475569] dark:text-[#CBD5E1]">
                {activeLecture.references.map((ref, idx) => (
                  <li key={idx}>• {ref}</li>
                ))}
              </ul>
              <p className="pt-1 leading-relaxed text-[#64748B] dark:text-[#94A3B8]">
                Educational Simulation Notice: Interactive 3D anatomical diagrams, hemodynamic/biochemical sliders, and self-assessment questions are simplified visual learning aids based on the supplied 5th-stage Oral &amp; Maxillofacial Surgery lecture PDFs. They are not clinically validated diagnostic calculators and must not replace qualified specialist supervision or patient-specific clinical guidelines.
              </p>
            </div>

            <div className="space-y-2 border-t border-[#E6E8EC] pt-4 dark:border-[#1E356D] md:col-span-5 md:border-t-0 md:border-l md:pt-0 md:pl-6">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">Precision Dental Palette</span>
                <span className="font-arabic font-bold text-[#C9A24B]">دقة الأسنان</span>
              </div>
              <div className="grid grid-cols-5 gap-2 pt-1">
                {[
                  { name: 'Royal Blue', hex: '#1B3A8C' },
                  { name: 'Deep Navy', hex: '#0B1F4D' },
                  { name: 'Gold', hex: '#C9A24B' },
                  { name: 'Ivory', hex: '#FAF8F3' },
                  { name: 'Marble', hex: '#E6E8EC' },
                ].map((swatch) => (
                  <div key={swatch.hex} className="space-y-1 text-center">
                    <div
                      className="h-7 w-full rounded-md border border-[#CBD5E1] dark:border-[#1E356D]"
                      style={{ backgroundColor: swatch.hex }}
                      title={`${swatch.name} (${swatch.hex})`}
                    />
                    <div className="font-mono-tabular text-[10px] text-[#475569] dark:text-[#CBD5E1]">
                      {swatch.hex}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}
