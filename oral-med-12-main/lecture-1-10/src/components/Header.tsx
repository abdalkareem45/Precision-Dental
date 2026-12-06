import { Moon, Sun, Info } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

export type LectureSectionAnchor = 'labs-3d' | 'labs-2d' | 'quick-check';

interface HeaderProps {
  isDark: boolean;
  onToggleTheme: () => void;
  activeLectureNumber: number;
  exploredCount: number;
  totalSandboxes: number;
  onJumpSection: (section: LectureSectionAnchor) => void;
  onOpenAbout: () => void;
}

export function Header({
  isDark,
  onToggleTheme,
  activeLectureNumber,
  exploredCount,
  totalSandboxes,
  onJumpSection,
  onOpenAbout,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-[#E6E8EC] dark:border-[#1B2B4B] bg-[#FAF8F3]/95 dark:bg-[#071128]/95 backdrop-blur-md">
      <div className="max-w-[1440px] mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-3">
        {/* Zone 1: Brand Logo & Wordmark */}
        <div className="shrink-0">
          <BrandLogo compact />
        </div>

        {/* Zone 2: Concise Section Jump Links (desktop/tablet) */}
        <nav aria-label="Lecture sections" className="hidden md:flex items-center gap-6">
          <button
            type="button"
            onClick={() => onJumpSection('labs-3d')}
            className="text-xs font-semibold tracking-wide text-[#0B1F4D]/80 dark:text-[#E6E8EC]/80 hover:text-[#1B3A8C] dark:hover:text-[#C9A24B] whitespace-nowrap shrink-0 cursor-pointer transition-colors"
          >
            3D Sandboxes
          </button>
          <button
            type="button"
            onClick={() => onJumpSection('labs-2d')}
            className="text-xs font-semibold tracking-wide text-[#0B1F4D]/80 dark:text-[#E6E8EC]/80 hover:text-[#1B3A8C] dark:hover:text-[#C9A24B] whitespace-nowrap shrink-0 cursor-pointer transition-colors"
          >
            2D Interactive Labs
          </button>
          <button
            type="button"
            onClick={() => onJumpSection('quick-check')}
            className="text-xs font-semibold tracking-wide text-[#0B1F4D]/80 dark:text-[#E6E8EC]/80 hover:text-[#1B3A8C] dark:hover:text-[#C9A24B] whitespace-nowrap shrink-0 cursor-pointer transition-colors"
          >
            Clinical Check
          </button>
        </nav>

        {/* Zone 3: Primary Controls (Progress readout + Info + Theme toggle) */}
        <div className="flex items-center gap-2 shrink-0">
          <span className="hidden sm:inline text-xs font-semibold text-[#0B1F4D]/75 dark:text-[#E6E8EC]/75 whitespace-nowrap">
            Lec {activeLectureNumber} · <span className="font-mono-num text-[#1B3A8C] dark:text-[#C9A24B]">{exploredCount}/{totalSandboxes}</span> explored
          </span>

          <button
            type="button"
            onClick={onOpenAbout}
            className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl border border-[#E6E8EC] dark:border-[#1B2B4B] bg-white dark:bg-[#0D1B3A] text-[#0B1F4D] dark:text-[#FAF8F3] hover:border-[#1B3A8C] dark:hover:border-[#C9A24B] transition-colors cursor-pointer"
            aria-label="Clinical disclaimer and curriculum overview"
          >
            <Info className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            className="min-h-[40px] px-3 inline-flex items-center gap-1.5 rounded-xl bg-[#1B3A8C] dark:bg-[#C9A24B] text-white dark:text-[#0B1F4D] text-xs font-bold hover:opacity-95 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            <span className="hidden sm:inline">{isDark ? 'Light' : 'Dark'}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
