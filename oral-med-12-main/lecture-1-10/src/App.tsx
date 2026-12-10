import { useEffect, useMemo, useState } from 'react';
import { X } from 'lucide-react';
import { LECTURES_META } from './data/lecturesMeta';
import { Header, type LectureSectionAnchor } from './components/Header';
import { LectureTabs } from './components/LectureTabs';
import { BrandLogo } from './components/BrandLogo';
import { LectureShell } from './lectures/LectureShell';
import type { LectureProgress } from './types/lecture';

const STORAGE_PROGRESS_KEY = 'precision-dental-oralmed-progress-v1';
const STORAGE_THEME_KEY = 'precision-dental-theme';

function parseLectureFromHash(): number {
  try {
    const match = window.location.hash.match(/^#lecture-(\d+)$/i);
    if (match) {
      const id = Number(match[1]);
      if (id >= 1 && id <= 10) return id;
    }
  } catch {
    // ignore
  }
  return 1;
}

function loadInitialProgress(): LectureProgress {
  try {
    const raw = localStorage.getItem(STORAGE_PROGRESS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<LectureProgress>;
      return {
        exploredSandboxes: parsed.exploredSandboxes ?? {},
        quizScores: parsed.quizScores ?? {},
      };
    }
  } catch {
    // ignore unavailable or malformed storage
  }
  return { exploredSandboxes: {}, quizScores: {} };
}

export default function App() {
  const [activeLectureId, setActiveLectureId] = useState<number>(() => parseLectureFromHash());
  const [isDark, setIsDark] = useState<boolean>(() =>
    typeof document !== 'undefined' ? document.documentElement.classList.contains('dark') : false,
  );
  const [progress, setProgress] = useState<LectureProgress>(() => loadInitialProgress());
  const [aboutOpen, setAboutOpen] = useState(false);

  useEffect(() => {
    const syncFromShell = (event?: Event) => {
      const eventTheme = event ? (event as CustomEvent<{ theme: string }>).detail.theme : undefined;
      const currentTheme = eventTheme ?? document.documentElement.dataset.pdTheme;
      if (currentTheme !== 'dark' && currentTheme !== 'light') return;
      const dark = currentTheme === 'dark';
      document.documentElement.classList.toggle('dark', dark);
      setIsDark(dark);
    };
    syncFromShell();
    window.addEventListener('precision-dental:shell-theme-change', syncFromShell);
    return () => window.removeEventListener('precision-dental:shell-theme-change', syncFromShell);
  }, []);

  // Sync hash changes (Back/Forward browser navigation & direct #lecture-N URLs)
  useEffect(() => {
    const onHashChange = () => {
      setActiveLectureId(parseLectureFromHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Update document title on active lecture change
  const activeLecture = useMemo(
    () => LECTURES_META.find((l) => l.id === activeLectureId) ?? LECTURES_META[0],
    [activeLectureId],
  );

  useEffect(() => {
    document.title = `Lec ${activeLecture.id}: ${activeLecture.shortTitle} · Precision Dental Oral Medicine`;
  }, [activeLecture]);

  // Escape key closes modal
  useEffect(() => {
    if (!aboutOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAboutOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [aboutOpen]);

  const handleSelectLecture = (id: number) => {
    setActiveLectureId(id);
    try {
      window.location.hash = `lecture-${id}`;
    } catch {
      // ignore
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleTheme = () => {
    setIsDark((prev) => {
      const next = !prev;
      document.documentElement.classList.toggle('dark', next);
      try {
        localStorage.setItem(STORAGE_THEME_KEY, next ? 'dark' : 'light');
      } catch {
        // ignore
      }
      return next;
    });
  };

  const handleInteractSandbox = (sandboxId: string) => {
    setProgress((prev) => {
      if (prev.exploredSandboxes[sandboxId]) return prev;
      const next: LectureProgress = {
        ...prev,
        exploredSandboxes: { ...prev.exploredSandboxes, [sandboxId]: true },
      };
      try {
        localStorage.setItem(STORAGE_PROGRESS_KEY, JSON.stringify(next));
      } catch {
        // ignore quota errors
      }
      return next;
    });
  };

  const handleSaveQuizScore = (lectureId: number, correct: number, total: number) => {
    setProgress((prev) => {
      const next: LectureProgress = {
        ...prev,
        quizScores: { ...prev.quizScores, [lectureId]: { correct, total } },
      };
      try {
        localStorage.setItem(STORAGE_PROGRESS_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const handleJumpSection = (section: LectureSectionAnchor) => {
    const el = document.getElementById(section);
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const exploredByLecture = useMemo(() => {
    const counts: Record<number, number> = {};
    for (let i = 1; i <= 10; i++) {
      const prefix = `lec${i}-`;
      counts[i] = Object.keys(progress.exploredSandboxes).filter((k) => k.startsWith(prefix)).length;
    }
    return counts;
  }, [progress.exploredSandboxes]);

  const totalExplored = Object.keys(progress.exploredSandboxes).length;
  const isEmbedded = new URLSearchParams(window.location.search).get('embedded') === '1';

  return (
    <div className="min-h-screen bg-[#FAF8F3] text-[#0B1F4D] dark:bg-[#071128] dark:text-[#FAF8F3] transition-colors flex flex-col">
      {!isEmbedded && (
        <>
          <Header
            isDark={isDark}
            onToggleTheme={handleToggleTheme}
            activeLectureNumber={activeLecture.id}
            exploredCount={totalExplored}
            totalSandboxes={60}
            onJumpSection={handleJumpSection}
            onOpenAbout={() => setAboutOpen(true)}
          />
          <LectureTabs
            lectures={LECTURES_META}
            activeId={activeLecture.id}
            onSelect={handleSelectLecture}
            exploredByLecture={exploredByLecture}
          />
        </>
      )}

      <div className="flex-1">
        <LectureShell
          lecture={activeLecture}
          isDark={isDark}
          exploredMap={progress.exploredSandboxes}
          onInteractSandbox={handleInteractSandbox}
          onSaveQuizScore={handleSaveQuizScore}
        />
      </div>

      {!isEmbedded && (
        <footer className="border-t border-[#E6E8EC] dark:border-[#1B2B4B] bg-white dark:bg-[#0D1B3A] py-5 px-4 sm:px-6 mt-8">
          <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-4 text-xs text-[#0B1F4D]/70 dark:text-[#E6E8EC]/70">
            <BrandLogo compact />
            <div className="text-right">
              <div>Oral Medicine Interactive Curriculum · Lectures 1–10 (20× 3D + 40× 2D Labs)</div>
              <div className="text-[11px] opacity-80">Educational study simulation only · Not a substitute for clinical diagnosis</div>
            </div>
          </div>
        </footer>
      )}

      {/* Curriculum & Educational Overview Modal */}
      {aboutOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55"
          role="dialog"
          aria-modal="true"
          aria-labelledby="about-modal-title"
          onClick={() => setAboutOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-[#E6E8EC] dark:border-[#1B2B4B] bg-white dark:bg-[#0D1B3A] p-6 shadow-xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 id="about-modal-title" className="text-lg font-extrabold text-[#0B1F4D] dark:text-[#FAF8F3]">
                  Precision Dental · Oral Medicine Studio
                </h2>
                <p className="text-xs text-[#0B1F4D]/70 dark:text-[#E6E8EC]/70 mt-0.5">
                  Interactive curriculum built directly from Lectures 1–10
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAboutOpen(false)}
                className="min-h-[36px] min-w-[36px] rounded-lg border border-[#E6E8EC] dark:border-[#243B6B] inline-flex items-center justify-center text-[#0B1F4D] dark:text-[#FAF8F3] cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="rounded-xl bg-[#FAF8F3] dark:bg-[#13254D] p-3 border border-[#E6E8EC] dark:border-[#243B6B]">
                <div className="text-xl font-extrabold font-mono-num text-[#1B3A8C] dark:text-[#C9A24B]">10</div>
                <div className="text-[11px] font-semibold">Lecture Tabs</div>
              </div>
              <div className="rounded-xl bg-[#FAF8F3] dark:bg-[#13254D] p-3 border border-[#E6E8EC] dark:border-[#243B6B]">
                <div className="text-xl font-extrabold font-mono-num text-[#1B3A8C] dark:text-[#C9A24B]">20</div>
                <div className="text-[11px] font-semibold">3D Sandboxes</div>
              </div>
              <div className="rounded-xl bg-[#FAF8F3] dark:bg-[#13254D] p-3 border border-[#E6E8EC] dark:border-[#243B6B]">
                <div className="text-xl font-extrabold font-mono-num text-[#1B3A8C] dark:text-[#C9A24B]">40</div>
                <div className="text-[11px] font-semibold">2D Visual Labs</div>
              </div>
            </div>

            <p className="text-xs text-[#0B1F4D]/80 dark:text-[#E6E8EC]/80 leading-relaxed">
              Optimized for both iPad touch gestures (single-finger 3D orbit, two-finger pinch zoom, horizontal lecture swipe) and laptop/desktop mouse + keyboard workflows. Progress and theme preference are stored locally on your device only.
            </p>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setAboutOpen(false)}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-[#1B3A8C] dark:bg-[#C9A24B] text-white dark:text-[#0B1F4D] text-xs font-bold cursor-pointer"
              >
                Return to Lecture
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
