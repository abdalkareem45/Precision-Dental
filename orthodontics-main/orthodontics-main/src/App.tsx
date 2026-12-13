/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { createElement, lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { LectureTab } from './types/ortho';
import { BrandLogo } from './components/common/BrandLogo';
import { Lecture1And2View } from './components/lecture1_2/Lecture1And2View';
import { Lecture3View } from './components/lecture3/Lecture3View';
import { VirtualLabView } from './components/lab/VirtualLabView';
import { ClinicalCaseSimulator } from './components/clinical/ClinicalCaseSimulator';
import { ExamQuizModule } from './components/clinical/ExamQuizModule';
import {
  allAdditionalLectures,
  isAdditionalLecture,
  isOrthodonticsStudioLecture,
  isOrthodonticsStudioLectureId,
  tabFromHash,
  tabHashes,
} from './navigation';
import { mountLectureShell, updateLectureShell } from '../../../scripts/precision-lecture-shell.js';
import { createLectureDirectory } from '../../../scripts/lecture-directory.js';

const AdditionalLecture = lazy(() => import('./lectures/lectures-04-07/App'));
const OrthodonticsStudioLecture = lazy(() => import('./lectures/lectures-08-30/AdditionalOrthodonticsLecture'));

const shellLectures = [
  { id: 'lecture-1', target: 'lecture1_2', number: 1, title: 'Orthodontic History & Clinical Examination' },
  { id: 'lecture-2', target: 'lecture1_2', number: 2, title: 'Extraoral and Intraoral Examination' },
  { id: 'lecture-3', target: 'lecture3', number: 3, title: 'Occlusion & Malocclusion Concepts' },
  ...allAdditionalLectures.map(lecture => ({ id: `lecture-${lecture.number}`, target: lecture.id, number: lecture.number, title: lecture.title })),
  { id: 'lecture-22', target: 'missing-22', number: 22, title: 'Cleft Lip & Palate Management', unavailable: true },
].sort((a, b) => a.number - b.number);

const shellTools = [
  { id: 'tool-overview', target: 'overview', number: 0, title: 'Curriculum Overview' },
  { id: 'tool-cephalometrics', target: 'lecture-5', number: 0, title: 'Cephalometric Tracing & Landmark Explorer' },
  { id: 'tool-opg', target: 'lecture-6', number: 0, title: 'Radiographic & OPG Analysis' },
  { id: 'tool-biomechanics', target: '3d_lab', number: 0, title: 'Biomechanical Force Simulator' },
  { id: 'tool-cases', target: 'cases', number: 0, title: 'Clinical Case Assessment' },
  { id: 'tool-quiz', target: 'quiz', number: 0, title: 'Board Exam Quiz' },
];

function courseNumberFromHash(hash: string) {
  const number = Number(hash.match(/^#lecture-(\d+)$/i)?.[1]);
  return shellLectures.some(lecture => lecture.number === number) ? number : null;
}

export default function App() {
  const [activeTab, setActiveTab] = useState<LectureTab>(() => tabFromHash(window.location.hash));
  const [selectedCourseNumber, setSelectedCourseNumber] = useState<number | null>(() => courseNumberFromHash(window.location.hash));
  const [unavailableLecture, setUnavailableLecture] = useState<number | null>(() => {
    const number = courseNumberFromHash(window.location.hash);
    return shellLectures.find(lecture => lecture.number === number)?.unavailable ? number : null;
  });

  useEffect(() => {
    const syncTab = () => {
      const number = courseNumberFromHash(window.location.hash);
      const lecture = shellLectures.find(item => item.number === number);
      setActiveTab(tabFromHash(window.location.hash));
      setSelectedCourseNumber(number);
      setUnavailableLecture(lecture?.unavailable ? number : null);
    };
    window.addEventListener('hashchange', syncTab);
    return () => window.removeEventListener('hashchange', syncTab);
  }, []);

  useEffect(() => {
    const lecture = allAdditionalLectures.find(item => item.id === activeTab);
    document.title = lecture
      ? `Lecture ${lecture.number}: ${lecture.title} | Precision Dental`
      : 'Orthodontics | Precision Dental';
  }, [activeTab]);

  const selectTab = useCallback((tab: LectureTab) => {
    setActiveTab(tab);
    setUnavailableLecture(null);
    setSelectedCourseNumber(shellLectures.find(lecture => lecture.target === tab)?.number ?? null);
    if (window.location.hash !== tabHashes[tab]) window.location.hash = tabHashes[tab];
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  useEffect(() => {
    const handleShellNavigation = (event: Event) => {
      const { id, type, number } = (event as CustomEvent<{ id: string; type: string; number: number }>).detail;
      if (type === 'tool') {
        selectTab(id as LectureTab);
        return;
      }
      const lecture = shellLectures.find(item => item.number === number);
      if (!lecture) return;
      setSelectedCourseNumber(lecture.number);
      if (lecture.unavailable) {
        setUnavailableLecture(lecture.number);
        setActiveTab('overview');
        if (window.location.hash !== `#lecture-${lecture.number}`) window.location.hash = `#lecture-${lecture.number}`;
        return;
      }
      setUnavailableLecture(null);
      setActiveTab(lecture.target as LectureTab);
      if (window.location.hash !== `#lecture-${lecture.number}`) window.location.hash = `#lecture-${lecture.number}`;
      window.scrollTo({ top: 0, behavior: 'instant' });
    };
    const dispose = mountLectureShell({
      subject: 'Orthodontics',
      subjectKey: 'orthodontics',
      count: 30,
      lectures: shellLectures,
      tools: shellTools,
      hideSelectors: ['#root > div > header'],
    });
    window.addEventListener('precision-dental:shell-navigate', handleShellNavigation);
    return () => {
      window.removeEventListener('precision-dental:shell-navigate', handleShellNavigation);
      dispose();
    };
  }, [selectTab]);

  useEffect(() => {
    const lecture = shellLectures.find(item => item.number === selectedCourseNumber);
    const tool = shellTools.find(item => item.target === activeTab);
    updateLectureShell(lecture?.id ?? null, lecture?.title ?? tool?.title ?? 'Choose a lecture to begin');
  }, [activeTab, selectedCourseNumber]);

  return (
    <div className="min-h-screen flex flex-col bg-[#102563] text-slate-100 selection:bg-[#C9A24B]/40 selection:text-white overflow-x-hidden">
      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-2.5 sm:px-6 lg:px-8 py-4 sm:py-8">
        {unavailableLecture ? (
          <section className="rounded-2xl border border-[#C9A24B]/50 bg-[#162E6E] p-6 text-white" role="status">
            <h1 className="text-xl font-bold">Lecture {unavailableLecture} source unavailable</h1>
            <p className="mt-3 text-sm text-slate-200">The supplied project does not contain this lecture module. The curriculum slot is reserved; no lesson content has been invented.</p>
          </section>
        ) : <>
        {activeTab === 'overview' && createLectureDirectory(
          { createElement },
          'Orthodontics',
          shellLectures,
          lecture => window.dispatchEvent(new CustomEvent('precision-dental:shell-navigate', {
            detail: { id: lecture.target ?? lecture.id, number: lecture.number, type: 'lecture' },
          })),
        )}

        {activeTab === 'lecture1_2' && (
          <Lecture1And2View />
        )}

        {activeTab === 'lecture3' && (
          <Lecture3View />
        )}

        {isAdditionalLecture(activeTab) && (
          <Suspense fallback={<p role="status" className="p-8 text-center">Loading lecture…</p>}>
            <AdditionalLecture lectureId={activeTab} />
          </Suspense>
        )}

        {isOrthodonticsStudioLecture(activeTab) && (
          <Suspense fallback={<p role="status" className="p-8 text-center">Loading lecture…</p>}>
            <OrthodonticsStudioLecture
              lectureId={activeTab}
              onNavigate={id => {
                if (isOrthodonticsStudioLectureId(id)) selectTab(id);
              }}
            />
          </Suspense>
        )}

        {activeTab === '3d_lab' && (
          <VirtualLabView />
        )}

        {activeTab === 'cases' && (
          <ClinicalCaseSimulator />
        )}

        {activeTab === 'quiz' && (
          <ExamQuizModule />
        )}
        </>}
      </main>

      {/* Institutional Brand Footer */}
      <footer className="mt-16 bg-[#071330]/95 backdrop-blur-xl text-white border-t border-[#C9A24B]/30">
        <div className="h-1 bg-linear-to-r from-[#1B3A8C] via-[#C9A24B] to-[#1B3A8C]" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <BrandLogo size="md" inverted={true} />

            <div className="flex flex-col items-center md:items-end text-center md:text-right gap-1 text-xs text-slate-300">
              <span className="font-bold text-white">
                Department of Orthodontics · Precision Dental Academy
              </span>
              <span>Unified 30-lecture curriculum</span>
              <span className="font-arabic text-[#DFC17B] text-sm mt-0.5">
                دقة الأسنان · تعليم تفاعلي ثلاثي الأبعاد
              </span>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-400">
            <p>
              © 2026 Precision Dental Orthodontics Academy. All educational rights reserved.
            </p>
            <div className="flex items-center gap-4">
              <span>WCAG AA Accessible</span>
              <span>·</span>
              <span>WebGL 3D Accelerated</span>
              <span>·</span>
              <span>Fully Responsive (Tablet & Desktop)</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
