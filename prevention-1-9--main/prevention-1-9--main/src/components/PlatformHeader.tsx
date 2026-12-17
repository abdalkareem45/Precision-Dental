import { Search, Sparkles } from 'lucide-react';

export type RoadmapStep = 'concepts' | 'case' | 'procedure' | 'pearls' | 'quiz';

interface PlatformHeaderProps {
  lectureNumber: number;
  lectureTitle: string;
  isDirectory: boolean;
  activeStep: RoadmapStep;
  onSelectStep: (step: RoadmapStep) => void;
  onOpenSearch: () => void;
  onOpenClinicalPearls: () => void;
  onShowDirectory: () => void;
}

export function PlatformHeader({
  lectureNumber,
  lectureTitle,
  isDirectory,
  activeStep,
  onSelectStep,
  onOpenSearch,
  onOpenClinicalPearls,
  onShowDirectory,
}: PlatformHeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-[#C9A24B]/45 bg-[#0B1F4D] text-white shadow-lg">
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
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
            <img src="../brand-mark.svg" alt="" className="h-9 w-9 shrink-0" />
            <span>
              <span className="block text-xs font-extrabold tracking-wide sm:text-sm">PRECISION DENTAL</span>
              <span className="font-arabic block text-xs font-bold text-[#DFBE72]" lang="ar" dir="rtl">دقة الأسنان</span>
            </span>
          </a>
        </div>

        <div className="order-3 min-w-0 basis-full text-center sm:order-2 sm:basis-auto sm:flex-1 sm:text-left">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#DFBE72]">
            {isDirectory ? '5TH-YEAR CURRICULUM • PREVENTIVE DENTISTRY' : `Preventive Dentistry • Lecture ${String(lectureNumber).padStart(2, '0')} of 25`}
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
        </div>
      </div>

    </header>
  );
}
