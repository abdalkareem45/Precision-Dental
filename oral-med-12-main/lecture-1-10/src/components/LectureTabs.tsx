import { useRef } from 'react';
import { CheckCircle2, ChevronLeft, ChevronRight } from 'lucide-react';
import type { LectureMetadata } from '../types/lecture';

interface LectureTabsProps {
  lectures: LectureMetadata[];
  activeId: number;
  onSelect: (id: number) => void;
  exploredByLecture: Record<number, number>;
}

export function LectureTabs({
  lectures,
  activeId,
  onSelect,
  exploredByLecture,
}: LectureTabsProps) {
  const scrollerRef = useRef<HTMLDivElement | null>(null);

  const scrollTabs = (dir: 'left' | 'right') => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({ left: dir === 'left' ? -260 : 260, behavior: 'smooth' });
  };

  return (
    <div className="border-b border-[#E6E8EC] dark:border-[#1B2B4B] bg-white dark:bg-[#0D1B3A]">
      <div className="max-w-[1440px] mx-auto px-2 sm:px-6 py-2 flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => scrollTabs('left')}
          className="hidden sm:inline-flex min-h-[38px] min-w-[34px] items-center justify-center rounded-lg border border-[#E6E8EC] dark:border-[#1B2B4B] text-[#0B1F4D] dark:text-[#E6E8EC] hover:border-[#1B3A8C] shrink-0 cursor-pointer"
          aria-label="Scroll lectures left"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <div
          ref={scrollerRef}
          role="tablist"
          aria-label="Oral Medicine Lectures 1 to 10"
          className="flex items-center gap-2 overflow-x-auto pd-scroll-thin py-1 flex-1"
        >
          {lectures.map((lec) => {
            const isActive = lec.id === activeId;
            const explored = exploredByLecture[lec.id] ?? 0;
            const completed = explored >= 6;
            return (
              <button
                key={lec.id}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => onSelect(lec.id)}
                className={`min-h-[44px] px-3.5 py-1.5 rounded-xl text-left transition-all shrink-0 cursor-pointer border flex items-center gap-2.5 ${
                  isActive
                    ? 'bg-[#1B3A8C] text-white border-[#1B3A8C] dark:bg-[#C9A24B] dark:text-[#0B1F4D] dark:border-[#C9A24B] shadow-sm'
                    : 'bg-[#FAF8F3] dark:bg-[#13254D]/65 text-[#0B1F4D] dark:text-[#E6E8EC] border-[#E6E8EC] dark:border-[#243B6B] hover:border-[#1B3A8C] dark:hover:border-[#C9A24B]'
                }`}
              >
                <span
                  className={`font-mono-num text-xs font-bold px-1.5 py-0.5 rounded-md ${
                    isActive
                      ? 'bg-white/20 text-white dark:bg-[#0B1F4D]/15 dark:text-[#0B1F4D]'
                      : 'bg-[#E6E8EC] dark:bg-[#0B1F4D] text-[#1B3A8C] dark:text-[#C9A24B]'
                  }`}
                >
                  L{lec.id}
                </span>
                <div className="flex flex-col leading-tight">
                  <span className="text-xs font-bold whitespace-nowrap">{lec.shortTitle}</span>
                  <span
                    className={`text-[10px] font-mono-num whitespace-nowrap ${
                      isActive ? 'opacity-85' : 'opacity-65'
                    }`}
                  >
                    2×3D · 4×2D
                  </span>
                </div>
                {completed && (
                  <CheckCircle2
                    className={`w-3.5 h-3.5 shrink-0 ${
                      isActive ? 'text-[#C9A24B] dark:text-[#0B1F4D]' : 'text-emerald-600 dark:text-emerald-400'
                    }`}
                    aria-label="All sandboxes explored"
                  />
                )}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => scrollTabs('right')}
          className="hidden sm:inline-flex min-h-[38px] min-w-[34px] items-center justify-center rounded-lg border border-[#E6E8EC] dark:border-[#1B2B4B] text-[#0B1F4D] dark:text-[#E6E8EC] hover:border-[#1B3A8C] shrink-0 cursor-pointer"
          aria-label="Scroll lectures right"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
