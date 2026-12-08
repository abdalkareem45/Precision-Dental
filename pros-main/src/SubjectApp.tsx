import { lazy, Suspense, useCallback, useEffect, useRef, useState, type ComponentType, type LazyExoticComponent } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, ChevronLeft, ChevronRight, Moon, Sun } from 'lucide-react';
import { LECTURES as STUDIO_LECTURES } from './lectures/simulation-studio/data/lectures';
import { LECTURES_CATALOG } from './data/lecturesCatalog';
import type { LectureId as AtlasLectureId, LectureModuleProps } from './types/lecture';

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

const THEME_STORAGE_KEY = 'precision-dental-pros-theme-v1';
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

function selectedLecture() {
  return lectures.find(lecture => `#${lecture.id}` === window.location.hash);
}

function readInitialDark() {
  try {
    return window.localStorage.getItem(THEME_STORAGE_KEY) === 'dark';
  } catch {
    return false;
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
  const foundation = foundations.find(item => item.id === lecture?.id);
  const studio = STUDIO_LECTURES.find(item => item.id === lecture?.id);
  const atlasLecture = LECTURES_CATALOG.find(item => item.id === lecture?.id);
  const ProvidedLecture = foundation ? PROVIDED_LECTURE_COMPONENTS[foundation.id] : null;
  const AtlasComponent = atlasLecture ? ATLAS_COMPONENTS[atlasLecture.id] : null;
  const tabStripRef = useRef<HTMLDivElement | null>(null);
  const selectedLinkRef = useRef<HTMLAnchorElement | null>(null);

  useEffect(() => {
    const sync = () => setLecture(selectedLecture());
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);

  useEffect(() => {
    document.title = lecture
      ? `${lecture.tabLabel ?? `Lecture ${lecture.number}`}: ${lecture.title} | Precision Dental`
      : 'Prosthodontics | Precision Dental';
    window.scrollTo({ top: 0, behavior: 'instant' });
    selectedLinkRef.current?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' });
  }, [lecture]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
    } catch {
      // Theme persistence is optional.
    }
  }, [isDark]);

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

  const scrollLectureNav = (direction: -1 | 1) => {
    tabStripRef.current?.scrollBy({ left: direction * 260, behavior: 'smooth' });
  };
  const completedAtlasQuizzes = LECTURES_CATALOG.filter(item => quizProgress[item.id]).length;

  return (
    <div className="min-h-screen bg-clinical text-slatenavy dark:bg-[#060F26] dark:text-[#FAF8F3]">
      <nav aria-label="Prosthodontics lectures" className="border-b border-prostgold/40 bg-navybrand px-3 py-3 text-white">
        <div className="mx-auto max-w-[1550px]">
          <div className="flex items-center justify-between gap-3">
            <a href="../index.html" className="inline-flex shrink-0 items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-semibold hover:bg-maxblue focus-visible:outline-2 focus-visible:outline-prostgold">
              <ArrowLeft size={15} aria-hidden="true" /> All subjects
            </a>
            <div className="flex items-center gap-3">
              <span className="hidden text-xs font-semibold text-white/80 sm:inline">
                {completedAtlasQuizzes}/{LECTURES_CATALOG.length} quizzes completed
              </span>
              <button
                type="button"
                onClick={() => setIsDark(value => !value)}
                aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                className="inline-flex min-h-10 items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-semibold hover:bg-maxblue focus-visible:outline-2 focus-visible:outline-prostgold"
              >
                {isDark ? <Sun size={16} aria-hidden="true" /> : <Moon size={16} aria-hidden="true" />}
                <span className="hidden sm:inline">{isDark ? 'Light' : 'Dark'}</span>
              </button>
            </div>
          </div>
          <div className="mt-2 flex min-w-0 items-center gap-1 text-xs font-semibold">
            <a href="#" aria-current={!lecture ? 'page' : undefined} className="shrink-0 rounded-lg px-2 py-1.5 hover:bg-maxblue aria-[current=page]:bg-maxblue">Prosthodontics</a>
            <button type="button" onClick={() => scrollLectureNav(-1)} aria-label="Scroll lecture links left"
              className="hidden min-h-9 min-w-8 shrink-0 items-center justify-center rounded-lg hover:bg-maxblue focus-visible:outline-2 focus-visible:outline-prostgold sm:inline-flex">
              <ChevronLeft size={16} aria-hidden="true" />
            </button>
            <div ref={tabStripRef} className="min-w-0 flex-1 overflow-x-auto scroll-smooth">
              <div className="flex w-max flex-nowrap items-center gap-1">
                {lectures.map(item => (
                  <a key={item.id} ref={lecture?.id === item.id ? selectedLinkRef : null}
                    href={`#${item.id}`} aria-current={lecture?.id === item.id ? 'page' : undefined}
                    className="shrink-0 whitespace-nowrap rounded-lg px-2 py-1.5 hover:bg-maxblue aria-[current=page]:bg-prostgold aria-[current=page]:text-navybrand">
                    {item.tabLabel ?? `Lecture ${item.number}`}
                    {quizProgress[item.id] && <CheckCircle2 className="ml-1 inline-block" size={13} aria-hidden="true" />}
                  </a>
                ))}
              </div>
            </div>
            <button type="button" onClick={() => scrollLectureNav(1)} aria-label="Scroll lecture links right"
              className="hidden min-h-9 min-w-8 shrink-0 items-center justify-center rounded-lg hover:bg-maxblue focus-visible:outline-2 focus-visible:outline-prostgold sm:inline-flex">
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          </div>
        </div>
      </nav>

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
            <div className="mb-4 inline-flex items-center gap-2 text-sm font-bold text-maxblue"><BookOpen size={18} aria-hidden="true" /> Precision Dental · {lectures.length} Lecture Tabs</div>
            <h1 className="text-3xl font-extrabold sm:text-5xl">Prosthodontics</h1>
            <p className="mt-4 max-w-3xl leading-relaxed text-slate-600">Choose an individual lecture to study the original foundations or explore interactive 3D models, clinical cases, quizzes, and source PDFs.</p>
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
