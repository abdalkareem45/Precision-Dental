import { Suspense, useCallback, useEffect, useReducer, useState } from 'react';
import { ChallengeQuizSection } from './components/ChallengeQuizSection';
import { ClinicalCasesSection } from './components/ClinicalCasesSection';
import { ConceptSection } from './components/ConceptSection';
import { HeroScene } from './components/HeroScene';
import { PrecisionLogo } from './components/PrecisionLogo';
import { ProgressModal } from './components/ProgressModal';
import { ThreeDProsthoSandbox } from './components/ThreeDProsthoSandbox';
import { TopNav } from './components/TopNav';
import { TwoDSandboxes } from './components/TwoDSandboxes';
import { getLectureById } from './data/lectures';
import type { LectureId, SceneId } from './types/prosthodontics';
import { loadStoredProgress, loadStoredTheme, progressReducer, STORAGE_KEY, THEME_STORAGE_KEY } from './utils/progress';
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
  const lecture = getLectureById(lectureId);
  const [activeScene, setActiveScene] = useState<SceneId>('scene-1');
  const [progressModalOpen, setProgressModalOpen] = useState(false);
  const handleSelectScene = useCallback((scene: SceneId) => {
    setActiveScene(scene);
    dispatch({ type: 'visit', lectureId, scene });
    document.getElementById('prostho-studio-' + scene)?.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start',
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
      <Suspense fallback={<p role="status" className="p-8 text-center text-sm text-[#E6E8EC]">Loading clinical lecture content…</p>}>
      <Suspense fallback={<p role="status" className="px-4 py-3 text-center text-sm text-[#E6E8EC]">Loading clinical navigation…</p>}>
        <TopNav
          activeScene={activeScene}
          onSelectScene={handleSelectScene}
          onOpenProgress={() => setProgressModalOpen(true)}
        />
      </Suspense>

      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-14">
        {/* Scene 1: Overview & Learning Journey Map */}
        <div id="prostho-studio-scene-1">
          <Suspense fallback={<p role="status" className="p-6 text-sm text-[#E6E8EC]">Loading clinical overview…</p>}>
            <HeroScene
              lecture={lecture}
              activeScene={activeScene}
              onSelectScene={handleSelectScene}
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
        <div id="prostho-studio-scene-3" className="space-y-8">
          <div>
            <div className="text-xs font-medium text-[#1B3A8C] in-[.prostho-studio[data-theme=dark]]:text-[#C9A24B]">
              Scene 03 · Anatomical Landmark & Stress Explorer
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#0B1F4D] in-[.prostho-studio[data-theme=dark]]:text-[#FAF8F3] mt-1">
              Lecture {lecture.number} · Clinical Anatomy & Biomechanics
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
        <div id="prostho-studio-scene-4">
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

        {/* Scene 6: Student Review & References */}
        <div id="prostho-studio-scene-6">
          <section className="space-y-5 rounded-xl border border-[#E6E8EC] bg-white p-6 in-[.prostho-studio[data-theme=dark]]:border-[#1B3A8C]/50 in-[.prostho-studio[data-theme=dark]]:bg-[#0B1F4D]">
            <div>
              <div className="text-xs font-medium text-[#1B3A8C] in-[.prostho-studio[data-theme=dark]]:text-[#C9A24B]">Lecture Review</div>
              <h2 className="mt-1 text-xl font-bold text-[#0B1F4D] in-[.prostho-studio[data-theme=dark]]:text-[#FAF8F3]">Key Learning Outcomes</h2>
            </div>
            <ul className="space-y-2 text-sm leading-relaxed text-[#334155] in-[.prostho-studio[data-theme=dark]]:text-[#E6E8EC]">
              {lecture.journeyMap.expectedOutcomes.map((outcome) => <li key={outcome}>{outcome}</li>)}
            </ul>
            <div className="border-t border-[#E6E8EC] pt-4 in-[.prostho-studio[data-theme=dark]]:border-[#1B3A8C]/45">
              <h3 className="mb-2 text-sm font-bold text-[#0B1F4D] in-[.prostho-studio[data-theme=dark]]:text-[#FAF8F3]">References & Clinical Limitations</h3>
              <ul className="space-y-1 text-xs leading-relaxed text-[#475569] in-[.prostho-studio[data-theme=dark]]:text-[#CBD5E1]">
                {lecture.referencesAndLimitations.map((reference) => <li key={reference}>• {reference}</li>)}
              </ul>
            </div>
          </section>
        </div>
      </div>

      <Suspense fallback={null}>
      <footer className="border-t border-[#E6E8EC] in-[.prostho-studio[data-theme=dark]]:border-[#1B3A8C]/45 bg-white in-[.prostho-studio[data-theme=dark]]:bg-[#0B1F4D] mt-12 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <PrecisionLogo className="w-10 h-10 shrink-0" />
            <div>
              <div className="text-sm font-bold text-[#0B1F4D] in-[.prostho-studio[data-theme=dark]]:text-[#FAF8F3]">
                Precision Dental · Prosthodontics Interactive Platform
              </div>
              <div className="text-xs text-[#0B1F4D]/70 in-[.prostho-studio[data-theme=dark]]:text-[#E6E8EC]/75">
                Advanced Dentistry For A Brighter Tomorrow · Lectures 4–10
              </div>
            </div>
          </div>

          <p className="text-xs text-[#0B1F4D]/70 in-[.prostho-studio[data-theme=dark]]:text-[#E6E8EC]/75 max-w-xl leading-relaxed">
            Educational visualizations, clinical guides, and case simulations support dental study only. They are not clinically validated medical devices, and quiz scores do not establish clinical competence or replace qualified faculty supervision.
          </p>
        </div>
      </footer>
      </Suspense>

      <Suspense fallback={null}>
        <ProgressModal
          open={progressModalOpen}
          progress={progress}
          onClose={() => setProgressModalOpen(false)}
          onResetAll={handleResetAllProgress}
        />
      </Suspense>
      </Suspense>
    </div>
  );
}
