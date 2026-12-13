import { ArrowLeft, Moon, Search, Sparkles, Sun } from 'lucide-react';

export type RoadmapStep = 'concepts' | 'case' | 'procedure' | 'pearls' | 'quiz';

const ROADMAP_STEPS: { id: RoadmapStep; label: string }[] = [
  { id: 'concepts', label: 'Step 1: Core Concepts' },
  { id: 'case', label: 'Step 2: Clinical Case' },
  { id: 'procedure', label: 'Step 3: Procedure' },
  { id: 'pearls', label: 'Step 4: Clinical Pearls' },
  { id: 'quiz', label: 'Step 5: Board Quiz' },
];

interface PlatformHeaderProps {
  lectureNumber: number;
  lectureTitle: string;
  isDirectory: boolean;
  isDark: boolean;
  activeStep: RoadmapStep;
  onSelectStep: (step: RoadmapStep) => void;
  onOpenSearch: () => void;
  onOpenClinicalPearls: () => void;
  onToggleTheme: () => void;
  onShowDirectory: () => void;
}

export function PlatformHeader({
  lectureNumber,
  lectureTitle,
  isDirectory,
  isDark,
  activeStep,
  onSelectStep,
  onOpenSearch,
  onOpenClinicalPearls,
  onToggleTheme,
  onShowDirectory,
}: PlatformHeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-[#C9A24B]/45 bg-[#0B1F4D] text-white shadow-lg">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-2 sm:gap-3">
          <a
            href="../index.html"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-[#C9A24B]/45 bg-white/5 px-2.5 text-xs font-bold text-white transition-colors hover:border-[#C9A24B] hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-[#C9A24B] sm:px-3"
          >
            <span>All Subjects</span>
          </a>

          <button
            type="button"
            onClick={onShowDirectory}
            className="inline-flex min-h-11 items-center rounded-lg border border-[#C9A24B]/45 bg-white/5 px-2.5 text-xs font-bold text-[#DFBE72] transition-colors hover:border-[#C9A24B] hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-[#C9A24B] sm:px-3"
            aria-current={isDirectory ? 'page' : undefined}
          >
            All Lectures
          </button>

          <a
            href="../index.html"
            className="inline-flex min-h-11 items-center gap-2.5 rounded-lg pr-2 text-[#FAF8F3] focus-visible:outline-2 focus-visible:outline-[#C9A24B]"
            aria-label="Precision Dental — All Subjects"
          >
            <span
              className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border-2 border-[#C9A24B] bg-[#0B1F4D] text-lg font-extrabold text-[#C9A24B]"
              aria-hidden="true"
            >
              P
            </span>
            <span>
              <span className="block text-xs font-extrabold tracking-wide sm:text-sm">PRECISION DENTAL</span>
              <span className="font-arabic block text-xs font-bold text-[#DFBE72]" lang="ar" dir="rtl">دقة الأسنان</span>
            </span>
          </a>
        </div>

        <div className="order-3 min-w-0 basis-full text-center sm:order-2 sm:basis-auto sm:flex-1 sm:text-left">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#DFBE72]">
            {isDirectory ? 'Preventive Dentistry • 25 Lectures' : `Preventive Dentistry • Lecture ${lectureNumber} of 25`}
          </p>
          <p className="truncate text-sm font-bold text-white" aria-live="polite">{isDirectory ? 'Choose a lecture to begin' : lectureTitle}</p>
        </div>

        <div className="order-2 flex items-center gap-1 sm:order-3 sm:gap-2">
          <button
            type="button"
            onClick={onOpenSearch}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg px-2.5 text-xs font-semibold text-white hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-[#C9A24B] sm:px-3"
            aria-label="Search all 25 lectures"
          >
            <Search className="h-4 w-4 text-[#DFBE72]" aria-hidden="true" />
            <span className="hidden md:inline">Search</span>
          </button>
          <button
            type="button"
            onClick={onOpenClinicalPearls}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg px-2.5 text-xs font-semibold text-white hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-[#C9A24B] sm:px-3"
            aria-label="View clinical pearls from all 25 lectures"
          >
            <Sparkles className="h-4 w-4 text-[#DFBE72]" aria-hidden="true" />
            <span className="hidden md:inline">Pearls</span>
          </button>
          <button
            type="button"
            onClick={onToggleTheme}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-white/15 px-2.5 text-xs font-semibold text-white hover:border-[#C9A24B] hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-[#C9A24B] sm:px-3"
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {isDark
              ? <Sun className="h-4 w-4 text-[#DFBE72]" aria-hidden="true" />
              : <Moon className="h-4 w-4 text-[#DFBE72]" aria-hidden="true" />}
            <span className="hidden md:inline">{isDark ? 'Light mode' : 'Dark mode'}</span>
          </button>
        </div>
      </div>

      {!isDirectory && <nav aria-label="Lecture progress roadmap" className="border-t border-white/10 bg-[#0B1F4D]">
        <ol className="mx-auto flex max-w-7xl list-none items-center gap-1.5 overflow-x-auto px-4 py-2 sm:justify-center sm:px-6">
          {ROADMAP_STEPS.map((step, index) => {
            const active = step.id === activeStep;
            return (
              <li key={step.id} className="flex shrink-0 items-center gap-1.5">
                {index > 0 && <span className="text-[#DFBE72]/60" aria-hidden="true">→</span>}
                <button
                  type="button"
                  aria-current={active ? 'step' : undefined}
                  onClick={() => onSelectStep(step.id)}
                  className={`inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DFBE72] ${
                    active
                      ? 'border-2 border-[#C9A24B] bg-[#162E6E] text-[#DFBE72] shadow-[0_0_14px_rgba(201,162,75,0.5)]'
                      : 'border border-white/20 bg-white/5 text-white/90 hover:border-[#C9A24B]/70 hover:bg-white/10'
                  }`}
                >
                  {step.label}
                </button>
              </li>
            );
          })}
        </ol>
      </nav>}
    </header>
  );
}
