import React, { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { PrecisionLogoMark } from './components/PrecisionLogo';
import { LectureShell } from './components/LectureShell';
import { LECTURES_DATA } from './data/lecturesData';
import { LectureNumber } from './types/lecture';
import { Lecture10View } from './lectures/lecture-10/Lecture10View';
import { Lecture11View } from './lectures/lecture-11/Lecture11View';
import { Lecture12View } from './lectures/lecture-12/Lecture12View';
import { Lecture13View } from './lectures/lecture-13/Lecture13View';
import { Lecture14View } from './lectures/lecture-14/Lecture14View';
import { Lecture15View } from './lectures/lecture-15/Lecture15View';
import { Lecture16View } from './lectures/lecture-16/Lecture16View';

const STORAGE_THEME_KEY = 'precision-dental-oms-theme-v1';
const STORAGE_LEC_KEY = 'precision-dental-oms-active-lec-v1';

const VALID_LECTURES: LectureNumber[] = [10, 11, 12, 13, 14, 15, 16];
const SOURCE_PDFS: Partial<Record<LectureNumber, string>> = {
  10: 'Laser_lec_10_2a20dc30.pdf',
  11: 'Odontogenic_Diseases_lec_11_bb5c335d.pdf',
  12: 'oral_cancer_12_641813c2.pdf',
  13: 'oral_cancer_2_lec_13_5864a136.pdf',
  14: 'dental_implant_lec_14_79ae178e.pdf',
  15: 'Principles_of_reconstructive_lec_15_72aeccf0.pdf',
  16: 'Principles_of_reconstructive_surgery_2_lec_16_94033353.pdf',
};

function readInitialDarkMode(): boolean {
  try {
    const saved = localStorage.getItem(STORAGE_THEME_KEY);
    if (saved === 'dark') return true;
    if (saved === 'light') return false;
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
  } catch {
    return true;
  }
}

function readInitialLecture(): LectureNumber {
  try {
    const hashMatch = window.location.hash.match(/lecture-(\d+)/);
    if (hashMatch) {
      const n = Number(hashMatch[1]) as LectureNumber;
      if (VALID_LECTURES.includes(n)) return n;
    }
    const saved = Number(localStorage.getItem(STORAGE_LEC_KEY)) as LectureNumber;
    if (VALID_LECTURES.includes(saved)) return saved;
  } catch {
    // ignore storage errors
  }
  return 10;
}

export default function App() {
  const [isDark, setIsDark] = useState<boolean>(readInitialDarkMode);
  const [activeLecture, setActiveLecture] = useState<LectureNumber>(readInitialLecture);

  useEffect(() => {
    const handleShellThemeChange = (event: Event) => {
      const { theme } = (event as CustomEvent<{ theme: string }>).detail;
      if (theme === 'dark' || theme === 'light') setIsDark(theme === 'dark');
    };
    window.addEventListener('precision-dental:shell-theme-change', handleShellThemeChange);
    return () => window.removeEventListener('precision-dental:shell-theme-change', handleShellThemeChange);
  }, []);

  // Sync dark class onto <html> and persist preference
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(STORAGE_THEME_KEY, isDark ? 'dark' : 'light');
    } catch {
      // ignore storage quota errors
    }
  }, [isDark]);

  // Keep hash navigation & document title synchronized safely
  useEffect(() => {
    const lec = LECTURES_DATA.find((l) => l.number === activeLecture);
    if (lec) {
      document.title = `Lec ${lec.number}: ${lec.title} | Precision Dental`;
    }
    try {
      localStorage.setItem(STORAGE_LEC_KEY, String(activeLecture));
    } catch {
      // ignore storage errors
    }
  }, [activeLecture]);

  useEffect(() => {
    const onHashChange = () => {
      const m = window.location.hash.match(/lecture-(\d+)/);
      if (m) {
        const n = Number(m[1]) as LectureNumber;
        if (VALID_LECTURES.includes(n)) {
          setActiveLecture(n);
        }
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const selectLecture = (num: LectureNumber) => {
    setActiveLecture(num);
    const nextHash = `#lecture-${num}`;
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const currentMeta = LECTURES_DATA.find((l) => l.number === activeLecture) ?? LECTURES_DATA[0];

  const renderLectureContent = (section: 'all' | '3d' | '2d') => {
    switch (activeLecture) {
      case 10:
        return <Lecture10View isDark={isDark} section={section} />;
      case 11:
        return <Lecture11View isDark={isDark} section={section} />;
      case 12:
        return <Lecture12View isDark={isDark} section={section} />;
      case 13:
        return <Lecture13View isDark={isDark} section={section} />;
      case 14:
        return <Lecture14View isDark={isDark} section={section} />;
      case 15:
        return <Lecture15View isDark={isDark} section={section} />;
      case 16:
        return <Lecture16View isDark={isDark} section={section} />;
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F3] text-[#0B1F4D] dark:bg-[#061029] dark:text-[#F1F5F9] transition-colors">
      {/* Top Precision Dental Studio Bar (3-zone header: Brand, Lecture Tabs, Dark Mode Toggle) */}
      <header data-pd-legacy-header className="sticky top-0 z-30 border-b border-[#D4D8E2] dark:border-[#1E3368] bg-white/95 dark:bg-[#081536]/95 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 flex flex-wrap lg:flex-nowrap items-center justify-between gap-3">
          {/* Zone 1: Brand Emblem & Subject Identity */}
          <div className="flex items-center gap-2.5 shrink-0">
            <PrecisionLogoMark className="w-9 h-9 shrink-0" />
            <div className="leading-tight">
              <div className="font-display text-sm sm:text-base font-extrabold tracking-wide text-[#0B1F4D] dark:text-[#DFB860]">
                PRECISION DENTAL
              </div>
              <div className="text-[11px] font-medium text-[#475569] dark:text-[#94A3B8]">
                Oral & Maxillofacial Surgery · Lec 10–16
              </div>
            </div>
          </div>

          {/* Zone 2: Separate Lecture Tabs (10–16) */}
          <nav
            aria-label="Oral Surgery Lectures"
            className="order-3 lg:order-2 w-full lg:w-auto flex items-center gap-1 overflow-x-auto pb-1 lg:pb-0"
          >
            {LECTURES_DATA.map((lec) => {
              const active = lec.number === activeLecture;
              return (
                <button
                  key={lec.id}
                  type="button"
                  onClick={() => selectLecture(lec.number)}
                  aria-current={active ? 'page' : undefined}
                  className={`px-2.5 sm:px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A24B] ${
                    active
                      ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#061029] shadow-sm'
                      : 'text-[#0B1F4D] dark:text-[#CBD5E1] hover:bg-[#E6E8EC] dark:hover:bg-[#13295E]'
                  }`}
                >
                  {lec.shortLabel}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Dark Mode Toggle */}
          <div className="order-2 lg:order-3 flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setIsDark((d) => !d)}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#D4D8E2] dark:border-[#243E7E] bg-[#FAF8F3] dark:bg-[#0D2150] text-xs font-semibold text-[#0B1F4D] dark:text-[#DFB860] hover:bg-[#E6E8EC] dark:hover:bg-[#152D6B] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A24B]"
            >
              {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              <span>{isDark ? 'Light' : 'Dark'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Lecture Stage */}
      <main className="max-w-7xl mx-auto px-3 sm:px-6 py-6 sm:py-8">
        {SOURCE_PDFS[currentMeta.number] && (
          <a
            href={`./assets/oral-surgery-10-16/${SOURCE_PDFS[currentMeta.number]}`}
            target="_blank"
            rel="noreferrer"
            className="mb-5 inline-flex rounded-lg border border-[#D4D8E2] bg-white px-3 py-2 text-sm font-semibold text-[#1B3A8C] hover:border-[#C9A24B] dark:border-[#243E7E] dark:bg-[#0D2150] dark:text-[#DFB860]"
          >
            Source PDF · Lecture {currentMeta.number}
          </a>
        )}
        <LectureShell
          key={currentMeta.id}
          lecture={currentMeta}
          renderLabs={renderLectureContent}
        />
      </main>
    </div>
  );
}
