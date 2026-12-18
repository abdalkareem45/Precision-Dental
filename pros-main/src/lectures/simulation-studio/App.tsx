import { Suspense, useCallback, useEffect, useMemo, useReducer, useState } from 'react';
import { ChallengeQuizSection } from './components/ChallengeQuizSection';
import { ClinicalCasesSection } from './components/ClinicalCasesSection';
import { ConceptSection } from './components/ConceptSection';
import { HeroScene } from './components/HeroScene';
import { ProgressModal } from './components/ProgressModal';
import { ThreeDProsthoSandbox } from './components/ThreeDProsthoSandbox';
import { TwoDSandboxes } from './components/TwoDSandboxes';
import { getLectureById } from './data/lectures';
import type { LectureId, SceneId } from './types/prosthodontics';
import { loadStoredProgress, loadStoredTheme, progressReducer, STORAGE_KEY, THEME_STORAGE_KEY } from './utils/progress';
import { sanitizeStudentCopyTree } from '../../utils/student-facing-copy';
import './index.css';

export interface SimulationStudioProps { lectureId: LectureId }

// Keying only the lecture view resets transient controls without losing course progress/theme.
export default function App({ lectureId }: SimulationStudioProps) {
  const [progress, dispatch] = useReducer(progressReducer, undefined, loadStoredProgress);
  const [isDark, setIsDark] = useState(loadStoredTheme);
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
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress)); } catch { /* Storage is optional. */ }
  }, [progress]);
  useEffect(() => {
    try { window.localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light'); } catch { /* Storage is optional. */ }
  }, [isDark]);
  return (
    <Suspense fallback={<div data-theme="dark" className="prostho-studio min-h-screen bg-[#0B1F4D] p-8 text-[#FAF8F3]"><p role="status">Loading clinical lecture content…</p></div>}>
      <LectureView key={lectureId} lectureId={lectureId} progress={progress} dispatch={dispatch} isDark={isDark} />
    </Suspense>
  );
}

function LectureView({ lectureId, progress, dispatch, isDark }: SimulationStudioProps & {
  progress: import('./types/prosthodontics').ProgressMap;
  dispatch: React.Dispatch<import('./utils/progress').ProgressAction>;
  isDark: boolean;
}) {
  const lecture = useMemo(() => sanitizeStudentCopyTree(getLectureById(lectureId)), [lectureId]);
  const [activeScene, setActiveScene] = useState<SceneId>('scene-1');
  const [progressModalOpen, setProgressModalOpen] = useState(false);
  useEffect(() => {
    let lastVisitedScene = '';
    let scrollFrame = 0;
    const sceneElements = Array.from({ length: 6 }, (_, index) =>
      document.getElementById(`prostho-studio-scene-${index + 1}`)
    ).filter((element): element is HTMLElement => Boolean(element));
    const markSceneVisited = (element: HTMLElement) => {
      const scene = element.id.replace('prostho-studio-', '') as SceneId;
      if (lastVisitedScene === scene) return;
      lastVisitedScene = scene;
      setActiveScene(scene);
      dispatch({ type: 'visit', lectureId, scene });
    };
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        markSceneVisited(entry.target as HTMLElement);
      });
    }, { rootMargin: '0px', threshold: 0 });

    const trackScrollPosition = () => {
      scrollFrame = 0;
      const readingLine = window.innerHeight * 0.35;
      const currentSection = sceneElements.find((section) => {
        const bounds = section.getBoundingClientRect();
        return bounds.top <= readingLine && bounds.bottom > readingLine;
      });
      if (currentSection) markSceneVisited(currentSection);
    };
    const handleScroll = () => {
      if (!scrollFrame) scrollFrame = window.requestAnimationFrame(trackScrollPosition);
    };

    sceneElements.forEach((section) => observer.observe(section));
    window.addEventListener('scroll', handleScroll, { passive: true });
    trackScrollPosition();

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', handleScroll);
      if (scrollFrame) window.cancelAnimationFrame(scrollFrame);
    };
  }, [dispatch, lectureId]);
  const handleSelectScene = useCallback((scene: SceneId) => {
    setActiveScene(scene);
    dispatch({ type: 'visit', lectureId, scene });
    document.getElementById('prostho-studio-' + scene)?.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start',
    });
  }, [lectureId, dispatch]);
  const markSandboxCompleted = useCallback((sandboxId: string) => {
    dispatch({ type: 'sandbox', lectureId, sandboxId });
  }, [lectureId, dispatch]);
  const handleInteract3D = useCallback(() => markSandboxCompleted('sandbox-3d'), [markSandboxCompleted]);
  const handleSolveCase = useCallback((caseId: string) => dispatch({ type: 'case', lectureId, caseId }), [lectureId, dispatch]);
  const handleSubmitQuiz = useCallback((score: number) => dispatch({ type: 'quiz', lectureId, score }), [lectureId, dispatch]);
  const handleResetAllProgress = useCallback(() => dispatch({ type: 'reset' }), [dispatch]);
  const currentProgress = progress[lectureId];

  return (
    <div data-theme={isDark ? 'dark' : 'light'} className="prostho-studio min-h-screen flex flex-col bg-[#FAF8F3] data-[theme=dark]:bg-[#06112B] text-[#0B1F4D] data-[theme=dark]:text-[#FAF8F3] transition-colors">
      <div className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-12">
        {/* Scene 1: Overview & Learning Journey Map */}
        <div id="prostho-studio-scene-1">
          <Suspense fallback={<p role="status" className="p-6 text-sm text-[#E6E8EC]">Loading clinical overview…</p>}>
            <HeroScene
              lecture={lecture}
              activeScene={activeScene}
              onSelectScene={handleSelectScene}
              onOpenProgress={() => setProgressModalOpen(true)}
            />
          </Suspense>
        </div>

        {/* Scene 2: Concept Exploration */}
        <div id="prostho-studio-scene-2">
          <Suspense fallback={<p role="status" className="p-6 text-sm text-[#E6E8EC]">Loading clinical concepts…</p>}>
            <ConceptSection lecture={lecture} onSelectScene={handleSelectScene} />
          </Suspense>
        </div>

        {/* Scene 3: Lecture Interactive Visuals */}
        <div id="prostho-studio-scene-3" role="region" aria-label="Clinical Anatomy & Prosthodontic Models" className="space-y-8">
          <div>
            <div className="text-xs font-medium text-[#1B3A8C] in-[.prostho-studio[data-theme=dark]]:text-[#C9A24B]">
              Clinical Anatomy & Prosthodontic Models
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#0B1F4D] in-[.prostho-studio[data-theme=dark]]:text-[#FAF8F3] mt-1">
              Lecture {String(lecture.number).padStart(2, '0')} · Clinical Anatomy & Prosthodontic Models
            </h2>
          </div>

          <Suspense fallback={<div data-pd-viewport role="status" className="min-h-[400px] w-full rounded-xl">Loading clinical topic explorer…</div>}>
            <ThreeDProsthoSandbox
              lecture={lecture}
              isDark={isDark}
              onInteract={handleInteract3D}
            />
          </Suspense>

          <Suspense fallback={<p role="status" className="p-6 text-sm text-[#E6E8EC]">Loading clinical case labs…</p>}>
            <TwoDSandboxes
              lecture={lecture}
              completedSandboxes={currentProgress.completedSandboxes}
              onCompleteSandbox={markSandboxCompleted}
            />
          </Suspense>
        </div>

        {/* Scene 4: Tiered Clinical Cases (Beginner, Intermediate, Advanced) */}
        <div id="prostho-studio-scene-4" role="region" aria-label="Clinical Case & Diagnostic Labs">
          <Suspense fallback={<p role="status" className="p-6 text-sm text-[#E6E8EC]">Loading clinical cases…</p>}>
            <ClinicalCasesSection
              lecture={lecture}
              solvedCases={currentProgress.solvedCases}
              onSolveCase={handleSolveCase}
            />
          </Suspense>
        </div>

        {/* Scene 5: Challenge Mode & Knowledge Assessment */}
        <div id="prostho-studio-scene-5">
          <Suspense fallback={<p role="status" className="p-6 text-sm text-[#E6E8EC]">Loading exam checkpoint…</p>}>
            <ChallengeQuizSection
              lecture={lecture}
              bestScore={currentProgress.quizBestScore}
              onSubmitQuiz={handleSubmitQuiz}
            />
          </Suspense>
        </div>

        {/* Learning outcomes */}
        <div id="prostho-studio-scene-6">
          <section className="space-y-5 rounded-xl border border-[#E6E8EC] bg-white p-6 in-[.prostho-studio[data-theme=dark]]:border-[#1B3A8C]/50 in-[.prostho-studio[data-theme=dark]]:bg-[#0B1F4D]">
            <div>
              <div className="text-xs font-medium text-[#1B3A8C] in-[.prostho-studio[data-theme=dark]]:text-[#C9A24B]">Clinical Review</div>
              <h2 className="mt-1 text-xl font-bold text-[#0B1F4D] in-[.prostho-studio[data-theme=dark]]:text-[#FAF8F3]">Key Learning Outcomes</h2>
            </div>
            <ul className="space-y-2 text-sm leading-relaxed text-[#334155] in-[.prostho-studio[data-theme=dark]]:text-[#E6E8EC]">
              {lecture.journeyMap.expectedOutcomes.map((outcome) => <li key={outcome}>{outcome}</li>)}
            </ul>
          </section>
        </div>
      </div>

      <Suspense fallback={null}>
        <ProgressModal
          open={progressModalOpen}
          progress={progress}
          onClose={() => setProgressModalOpen(false)}
          onResetAll={handleResetAllProgress}
        />
      </Suspense>
    </div>
  );
}
