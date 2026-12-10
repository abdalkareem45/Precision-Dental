import { lazy, Suspense, useEffect, useState } from 'react';
import { AppHeader } from './components/AppHeader';
import { LectureTabBar } from './components/LectureTabBar';
import { LECTURES_META } from './data/lecturesMeta';
import type { LectureId } from './types/lecture';

const Lecture11_12 = lazy(() => import('./lectures/lec11_12/Lecture11_12'));
const Lecture12 = lazy(() => import('./lectures/lec12/Lecture12'));
const Lecture13 = lazy(() => import('./lectures/lec13/Lecture13'));
const Lecture15 = lazy(() => import('./lectures/lec15/Lecture15'));
const Lecture16_17 = lazy(() => import('./lectures/lec16_17/Lecture16_17'));
const Lecture18_19 = lazy(() => import('./lectures/lec18_19/Lecture18_19'));
const Lecture20 = lazy(() => import('./lectures/lec20/Lecture20'));

const THEME_KEY = 'precision-dental-oralmed:v1:theme';
const QUIZ_KEY = 'precision-dental-oralmed:v1:quizzes';

function getInitialLecture(): LectureId {
  if (typeof window === 'undefined') return 'lec-11-12';
  const rawHash = window.location.hash.replace(/^#/, '');
  const match = LECTURES_META.find((l) => l.id === rawHash);
  return match ? match.id : 'lec-11-12';
}

function getInitialTheme(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const saved = window.localStorage.getItem(THEME_KEY);
    if (saved === 'dark') return true;
    if (saved === 'light') return false;
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  } catch {
    return false;
  }
}

function getInitialQuizzes(): Record<string, boolean> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(QUIZ_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, boolean>) : {};
  } catch {
    return {};
  }
}

export default function App() {
  const [activeId, setActiveId] = useState<LectureId>(getInitialLecture);
  const [isDark, setIsDark] = useState<boolean>(getInitialTheme);
  const [completedQuizIds, setCompletedQuizIds] = useState<Record<string, boolean>>(getInitialQuizzes);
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

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light');
    } catch {
      // ignore storage unavailability
    }
  }, [isDark]);

  useEffect(() => {
    const onHashChange = () => {
      const raw = window.location.hash.replace(/^#/, '');
      const found = LECTURES_META.find((l) => l.id === raw);
      if (found) setActiveId(found.id);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const activeMeta = LECTURES_META.find((l) => l.id === activeId) ?? LECTURES_META[0];

  useEffect(() => {
    document.title = `${activeMeta.shortLabel}: ${activeMeta.title} — Precision Dental`;
  }, [activeMeta]);

  const handleSelectLecture = (id: LectureId) => {
    setActiveId(id);
    if (window.location.hash !== `#${id}`) {
      window.history.pushState(null, '', `#${id}`);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleQuizCompleted = (lectureId: string) => {
    setCompletedQuizIds((prev) => {
      const next = { ...prev, [lectureId]: true };
      try {
        window.localStorage.setItem(QUIZ_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F3] dark:bg-[#060F24] text-[#0F1B33] dark:text-[#FAF8F3] transition-colors">
      {!isEmbedded && (
        <>
          <AppHeader
            isDark={isDark}
            onToggleTheme={() => setIsDark((d) => !d)}
            activeLectureShort={activeMeta.shortLabel}
          />
          <LectureTabBar
            lectures={LECTURES_META}
            activeId={activeId}
            onSelect={handleSelectLecture}
            completedQuizIds={completedQuizIds}
          />
        </>
      )}

      <main className="flex-1">
        <Suspense
          fallback={
            <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-16 text-center text-sm font-semibold text-[#1B3A8C] dark:text-[#DFB85E]">
              Loading interactive 3D &amp; 2D sandboxes for {activeMeta.shortLabel}...
            </div>
          }
        >
          {activeId === 'lec-11-12' && (
            <Lecture11_12 isDark={isDark} onQuizCompleted={handleQuizCompleted} />
          )}
          {activeId === 'lec-12' && (
            <Lecture12 isDark={isDark} onQuizCompleted={handleQuizCompleted} />
          )}
          {activeId === 'lec-13' && (
            <Lecture13 isDark={isDark} onQuizCompleted={handleQuizCompleted} />
          )}
          {activeId === 'lec-15' && (
            <Lecture15 isDark={isDark} onQuizCompleted={handleQuizCompleted} />
          )}
          {activeId === 'lec-16-17' && (
            <Lecture16_17 isDark={isDark} onQuizCompleted={handleQuizCompleted} />
          )}
          {activeId === 'lec-18-19' && (
            <Lecture18_19 isDark={isDark} onQuizCompleted={handleQuizCompleted} />
          )}
          {activeId === 'lec-20' && (
            <Lecture20 isDark={isDark} onQuizCompleted={handleQuizCompleted} />
          )}
        </Suspense>
      </main>
    </div>
  );
}
