import type { KeyboardEvent } from 'react';
import type { LectureId, LectureMeta } from '../types/lecture';

interface LectureTabBarProps {
  lectures: LectureMeta[];
  activeId: LectureId;
  onSelect: (id: LectureId) => void;
  completedQuizIds: Record<string, boolean>;
}

export function LectureTabBar({
  lectures,
  activeId,
  onSelect,
  completedQuizIds,
}: LectureTabBarProps) {
  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      const next = lectures[(idx + 1) % lectures.length];
      onSelect(next.id);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      const prev = lectures[(idx - 1 + lectures.length) % lectures.length];
      onSelect(prev.id);
    }
  };

  return (
    <nav
      aria-label="Oral Medicine Lectures"
      className="border-b border-[#E6E8EC] dark:border-[#1E3A7A] bg-white dark:bg-[#0B1F4D]"
    >
      <div className="max-w-[1440px] mx-auto px-3 sm:px-6">
        <div
          role="tablist"
          aria-label="Lecture Tabs"
          className="pd-scroll-rail flex items-stretch gap-1.5 overflow-x-auto py-2.5"
        >
          {lectures.map((lec, idx) => {
            const isActive = lec.id === activeId;
            const quizDone = Boolean(completedQuizIds[lec.id]);
            return (
              <button
                key={lec.id}
                role="tab"
                aria-selected={isActive}
                id={`tab-${lec.id}`}
                aria-controls={`panel-${lec.id}`}
                type="button"
                onClick={() => onSelect(lec.id)}
                onKeyDown={(e) => handleKeyDown(e, idx)}
                className={`group relative min-h-[48px] shrink-0 px-3.5 py-2 rounded-xl text-left transition-all cursor-pointer touch-manipulation border ${
                  isActive
                    ? 'bg-[#1B3A8C] dark:bg-[#1B3A8C] text-[#FAF8F3] border-[#C9A24B] shadow-sm'
                    : 'bg-[#FAF8F3] dark:bg-[#071330] text-[#0F1B33] dark:text-[#E2E8F0] border-[#E6E8EC] dark:border-[#1E3A7A] hover:border-[#C9A24B]/70'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`font-mono-tabular text-[11px] font-semibold tracking-wider uppercase ${
                      isActive ? 'text-[#DFB85E]' : 'text-[#1B3A8C] dark:text-[#DFB85E]'
                    }`}
                  >
                    {lec.shortLabel}
                  </span>
                  {quizDone && (
                    <span
                      title="Knowledge check completed"
                      className="text-[10px] font-bold text-[#C9A24B]"
                    >
                      ✓
                    </span>
                  )}
                </div>
                <div className="text-xs sm:text-[13px] font-semibold leading-tight mt-0.5 whitespace-nowrap">
                  {lec.title}
                </div>
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-3 right-3 h-[2.5px] rounded-full bg-[#C9A24B]"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
