import { lazy, Suspense, useCallback, useEffect, useState, type ComponentType, type LazyExoticComponent } from 'react';
import { ArrowRight, BookOpen } from 'lucide-react';
import { LECTURES as STUDIO_LECTURES } from './lectures/simulation-studio/data/lectures';
import { LECTURES_CATALOG } from './data/lecturesCatalog';
import type { LectureId as AtlasLectureId, LectureModuleProps } from './types/lecture';
import { mountLectureShell, updateLectureShell } from '../../scripts/precision-lecture-shell.js';

const SimulationStudio = lazy(() => import('./lectures/simulation-studio/App'));
const ProvidedLecture1 = lazy(() => import('./provided-lectures/lectures/lecture1/Lecture1View').then(module => ({ default: module.Lecture1View })));
const ProvidedLecture2 = lazy(() => import('./provided-lectures/lectures/lecture2/Lecture2View').then(module => ({ default: module.Lecture2View })));
const ProvidedLecture3 = lazy(() => import('./provided-lectures/lectures/lecture3/Lecture3View').then(module => ({ default: module.Lecture3View })));
const ATLAS_COMPONENTS: Record<AtlasLectureId, LazyExoticComponent<ComponentType<LectureModuleProps>>> = {
  'lec-11': lazy(() => import('./lectures/Lec11Retention')),
  'lec-12': lazy(() => import('./lectures/Lec12StabilitySupport')),
  'lec-13-14': lazy(() => import('./lectures/Lec13_14RRR')),
  'lec-15': lazy(() => import('./lectures/Lec15Occlusion')),
  'lec-16': lazy(() => import('./lectures/Lec16Esthetics')),
  'lec-17': lazy(() => import('./lectures/Lec17Implantology')),
  'lec-18': lazy(() => import('./lectures/Lec18CopyDenture')),
  'lec-19': lazy(() => import('./lectures/Lec19ImplantMaterials')),
  'lec-20': lazy(() => import('./lectures/Lec20Overdentures')),
  'lec-21': lazy(() => import('./lectures/Lec21Attachments')),
  'lec-22': lazy(() => import('./lectures/Lec22Geriatric')),
  'lec-23': lazy(() => import('./lectures/Lec23NeutralZone')),
};

const THEME_STORAGE_KEY = 'precision-dental:prosthodontics:theme:v1';
const QUIZ_STORAGE_KEY = 'precision-dental-pros-progress-v1';

type QuizProgress = Record<string, { score: number; total: number }>;
type LectureNavigationItem = {
  id: string;
  number: number;
  title: string;
  summary: string;
  legacyId?: string;
  tabLabel?: string;
};

const foundations = [
  { id: 'lecture-1', number: 1, title: 'Classification of Completely Edentulous Patients', summary: 'Explore ACP diagnostic criteria, mandibular bone height, maxillary ridge morphology, muscle attachments, and maxillomandibular relationships.' },
  { id: 'lecture-2', number: 2, title: 'Ridge Relationships & Abnormal Jaw Relations', summary: 'Study ridge resorption, jaw relationships, anterior tooth arrangement, cross-arch interchange, and neutral-zone concepts.' },
  { id: 'lecture-3', number: 3, title: 'Single Complete Denture & Kelly’s Syndrome', summary: 'Explore Kelly’s combination syndrome, single-denture materials, occlusal modification, biomechanics, and clinical workflows.' },
] as const;
const PROVIDED_LECTURE_COMPONENTS = {
  'lecture-1': ProvidedLecture1,
  'lecture-2': ProvidedLecture2,
  'lecture-3': ProvidedLecture3,
};
const lectures: LectureNavigationItem[] = [
  ...foundations,
  ...STUDIO_LECTURES.map(lecture => ({
    id: lecture.id, number: lecture.number, title: lecture.title, summary: lecture.hero.subheadline,
  })),
  ...LECTURES_CATALOG.map(lecture => ({
    id: lecture.id,
    number: lecture.number,
    title: lecture.title,
    summary: lecture.clinicalFocus,
    tabLabel: lecture.tabLabel.replace(/^Lec/, 'Lecture'),
  })),
];

const shellLectures = Array.from({ length: 23 }, (_, index) => {
  const number = index + 1;
  const lecture = lectures.find(item => item.number === number)
    ?? (number === 14 ? lectures.find(item => item.id === 'lec-13-14') : undefined);
  return {
    id: `slot-${number}`,
    target: number === 14 ? 'lecture-14' : lecture?.id ?? `lecture-${number}`,
    number,
    title: lecture?.title ?? `Lecture ${number}`,
  };
});

function selectedLecture() {
  if (window.location.hash === '#lecture-14') return lectures.find(item => item.id === 'lec-13-14');
  return lectures.find(lecture => `#${lecture.id}` === window.location.hash);
}

function selectedLectureNumber(lecture = selectedLecture()) {
  return window.location.hash === '#lecture-14' ? 14 : lecture?.number ?? null;
}

function readInitialDark() {
  try {
    return window.localStorage.getItem(THEME_STORAGE_KEY) !== 'light';
  } catch {
    return true;
  }
}

function isQuizProgress(value: unknown): value is QuizProgress {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    && Object.values(value).every(item => item !== null && typeof item === 'object'
      && typeof item.score === 'number' && typeof item.total === 'number');
}

function readSavedQuizProgress(): QuizProgress {
  try {
    const raw = window.localStorage.getItem(QUIZ_STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    return isQuizProgress(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

export default function SubjectApp() {
  const [lecture, setLecture] = useState(selectedLecture);
  const [isDark, setIsDark] = useState(readInitialDark);
  const [quizProgress, setQuizProgress] = useState(readSavedQuizProgress);
  const [lecturePosition, setLecturePosition] = useState(selectedLectureNumber);
  const foundation = foundations.find(item => item.id === lecture?.id);
  const studio = STUDIO_LECTURES.find(item => item.id === lecture?.id);
  const atlasLecture = LECTURES_CATALOG.find(item => item.id === lecture?.id);
  const ProvidedLecture = foundation ? PROVIDED_LECTURE_COMPONENTS[foundation.id] : null;
  const AtlasComponent = atlasLecture ? ATLAS_COMPONENTS[atlasLecture.id] : null;
  useEffect(() => {
    const sync = () => {
      const current = selectedLecture();
      setLecture(current);
      setLecturePosition(selectedLectureNumber(current));
    };
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);

  useEffect(() => {
    document.title = lecture
      ? `${lecture.tabLabel ?? `Lecture ${lecture.number}`}: ${lecture.title} | Precision Dental`
      : 'Prosthodontics | Precision Dental';
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [lecture]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
    } catch {
      // Theme persistence is optional.
    }
  }, [isDark]);

  useEffect(() => {
    const handleShellThemeChange = (event: Event) => {
      const { theme } = (event as CustomEvent<{ theme: string }>).detail;
      if (theme === 'dark' || theme === 'light') setIsDark(theme === 'dark');
    };
    window.addEventListener('precision-dental:shell-theme-change', handleShellThemeChange);
    return () => window.removeEventListener('precision-dental:shell-theme-change', handleShellThemeChange);
  }, []);

  const handleCompleteQuiz = useCallback((id: AtlasLectureId, score: number, total: number) => {
    setQuizProgress(previous => {
      const next = { ...previous, [id]: { score, total } };
      try {
        window.localStorage.setItem(QUIZ_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Quiz progress persistence is optional.
      }
      return next;
    });
  }, []);

  useEffect(() => {
    const handleShellNavigation = (event: Event) => {
      const { number } = (event as CustomEvent<{ number: number }>).detail;
      const next = number === 14
        ? lectures.find(item => item.id === 'lec-13-14')
        : lectures.find(item => item.number === number);
      if (!next) return;
      setLecture(next);
      setLecturePosition(number);
      const hash = number === 14 ? '#lecture-14' : `#${next.id}`;
      if (window.location.hash !== hash) window.location.hash = hash;
    };
    const dispose = mountLectureShell({
      subject: 'Prosthodontics',
      subjectKey: 'prosthodontics',
      count: 23,
      lectures: shellLectures,
      hideSelectors: ['#root > div > nav[aria-label="Prosthodontics lectures"]', '#root [data-pd-legacy-header]', '#root [aria-label="Toggle studio dark theme"]'],
    });
    window.addEventListener('precision-dental:shell-navigate', handleShellNavigation);
    return () => {
      window.removeEventListener('precision-dental:shell-navigate', handleShellNavigation);
      dispose();
    };
  }, []);

  useEffect(() => {
    const shellItem = shellLectures.find(item => item.number === lecturePosition);
    updateLectureShell(shellItem?.id ?? null, lecture?.title ?? 'Choose a lecture to begin');
  }, [lecture, lecturePosition]);

  return (
    <div className="min-h-screen bg-[#102563] text-white">

      <Suspense fallback={<p role="status" className="p-8 text-center">Loading lecture…</p>}>
        {foundation ? (
          <main className="mx-auto w-full max-w-[1440px] px-3 py-5 sm:px-6 sm:py-7">
            <div className="mb-6">
              <p className="text-sm font-bold text-maxblue">Lecture {foundation.number}</p>
              <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">{foundation.title}</h1>
              <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600">{foundation.summary}</p>
            </div>
            {ProvidedLecture && <ProvidedLecture theme={isDark ? 'dark' : 'light'} />}
          </main>
        ) : studio ? (
          <main>
            <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
              <p className="text-sm font-bold text-maxblue">Lecture {studio.number}</p>
              <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">{studio.title}</h1>
              <p className="mt-2 text-sm text-slate-600">{studio.hero.subheadline}</p>
            </div>
            <SimulationStudio lectureId={studio.id} />
          </main>
        ) : atlasLecture && AtlasComponent ? (
          <main className="mx-auto w-full max-w-[1440px] px-3 py-5 sm:px-6 sm:py-7">
            <AtlasComponent key={atlasLecture.id} isDark={isDark} onCompleteQuiz={handleCompleteQuiz} />
          </main>
        ) : (
          <main className="mx-auto max-w-6xl px-5 py-12 sm:py-20">
            <div className="mb-4 inline-flex items-center gap-2 text-sm font-bold text-maxblue"><BookOpen size={18} aria-hidden="true" /> Precision Dental · 23 Lecture Curriculum</div>
            <h1 className="text-3xl font-extrabold sm:text-5xl">Prosthodontics</h1>
            <p className="mt-4 max-w-3xl leading-relaxed text-slate-600">Choose a lecture to explore clinical assessment, anatomical landmarks, occlusion and jaw relations, implant protocols, and board exam checks.</p>
            <div className="mt-10 grid gap-5 md:grid-cols-2">
              {lectures.map(item => (
                <a key={item.id} href={`#${item.id}`} className="group flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-prostgold focus-visible:outline-2 focus-visible:outline-maxblue">
                  <span className="text-xs font-bold uppercase tracking-widest text-maxblue">{item.tabLabel ?? `Lecture ${item.number}`}</span>
                  <h2 className="mt-2 text-xl font-bold">{item.title}</h2>
                  <p className="mb-6 mt-3 flex-1 text-sm leading-relaxed text-slate-600">{item.summary}</p>
                  <span className="inline-flex items-center gap-2 text-sm font-bold text-maxblue">Open lecture <ArrowRight size={16} aria-hidden="true" /></span>
                </a>
              ))}
            </div>
            <p className="mt-8 text-xs leading-relaxed text-slate-500">Educational simulations only. Clinical decisions require professional assessment and current clinical guidance.</p>
          </main>
        )}
      </Suspense>
    </div>
  );
}
