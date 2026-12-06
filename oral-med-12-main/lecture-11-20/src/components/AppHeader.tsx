import { useEffect, useRef, useState } from 'react';
import { Moon, ShieldAlert, Sun, X } from 'lucide-react';
import { PrecisionLogo } from './PrecisionLogo';

interface AppHeaderProps {
  isDark: boolean;
  onToggleTheme: () => void;
  activeLectureShort: string;
}

export function AppHeader({ isDark, onToggleTheme, activeLectureShort }: AppHeaderProps) {
  const [showDisclaimer, setShowDisclaimer] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!showDisclaimer) return;
    closeRef.current?.focus();
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowDisclaimer(false);
        triggerRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [showDisclaimer]);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[#E6E8EC] dark:border-[#1E3A7A] bg-[#FAF8F3]/95 dark:bg-[#071330]/95 backdrop-blur-md">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          {/* Zone 1: Brand Mark */}
          <div className="flex items-center gap-3 min-w-0">
            <PrecisionLogo className="w-9 h-9 shrink-0" />
            <div className="min-w-0">
              <div className="flex items-baseline gap-2">
                <span className="font-bold tracking-tight text-base sm:text-lg text-[#0B1F4D] dark:text-[#FAF8F3] truncate">
                  Precision Dental
                </span>
                <span className="hidden md:inline font-arabic text-xs font-bold text-[#C9A24B]">
                  دقة الأسنان
                </span>
              </div>
              <p className="text-[11px] font-medium tracking-wide uppercase text-[#4B5873] dark:text-[#A9B8D8] truncate">
                Oral Medicine Interactive Studio · {activeLectureShort}
              </p>
            </div>
          </div>

          {/* Zone 2: Quiet Workspace Meta (Desktop/iPad landscape) */}
          <div className="hidden lg:flex items-center gap-3 text-xs font-medium text-[#4B5873] dark:text-[#B6C2DC]">
            <span>7 Lectures</span>
            <span aria-hidden="true" className="text-[#C9A24B]">·</span>
            <span className="font-mono-tabular">14× 3D Sandboxes</span>
            <span aria-hidden="true" className="text-[#C9A24B]">·</span>
            <span className="font-mono-tabular">28× 2D Labs</span>
          </div>

          {/* Zone 3: Actions */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              ref={triggerRef}
              type="button"
              onClick={() => setShowDisclaimer(true)}
              className="min-h-[44px] px-3 rounded-xl border border-[#E6E8EC] dark:border-[#1E3A7A] bg-white dark:bg-[#0B1F4D] text-xs font-semibold text-[#0B1F4D] dark:text-[#FAF8F3] hover:border-[#C9A24B] transition-colors flex items-center gap-1.5 cursor-pointer touch-manipulation"
              aria-label="Clinical and Educational Use Notice"
            >
              <ShieldAlert className="w-4 h-4 text-[#C9A24B]" />
              <span className="hidden sm:inline">Clinical Scope</span>
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="min-h-[44px] min-w-[44px] px-3 rounded-xl bg-[#1B3A8C] dark:bg-[#C9A24B] text-[#FAF8F3] dark:text-[#0B1F4D] font-semibold text-xs flex items-center justify-center gap-2 hover:opacity-90 transition-opacity cursor-pointer touch-manipulation"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              <span className="hidden sm:inline">{isDark ? 'Light' : 'Dark'}</span>
            </button>
          </div>
        </div>
      </header>

      {showDisclaimer && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B1F4D]/60"
          role="dialog"
          aria-modal="true"
          aria-labelledby="disclaimer-title"
          onClick={() => {
            setShowDisclaimer(false);
            triggerRef.current?.focus();
          }}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-[#E6E8EC] dark:border-[#1E3A7A] bg-[#FAF8F3] dark:bg-[#0B1F4D] p-6 shadow-2xl text-[#0F1B33] dark:text-[#FAF8F3]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 mb-4">
              <div className="flex items-center gap-2.5">
                <ShieldAlert className="w-5 h-5 text-[#C9A24B] shrink-0" />
                <h2 id="disclaimer-title" className="text-base font-bold">
                  Educational & Clinical Scope Notice
                </h2>
              </div>
              <button
                ref={closeRef}
                type="button"
                onClick={() => {
                  setShowDisclaimer(false);
                  triggerRef.current?.focus();
                }}
                className="min-h-[40px] min-w-[40px] rounded-lg flex items-center justify-center hover:bg-[#E6E8EC] dark:hover:bg-[#1A2C54] cursor-pointer"
                aria-label="Close clinical scope dialog"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3 text-sm leading-relaxed text-[#4B5873] dark:text-[#CBD5E1]">
              <p>
                This interactive Oral Medicine studio transforms Precision Dental undergraduate
                lecture handouts (Lectures 11–20) into spatial 3D models and 2D clinical sandboxes.
              </p>
              <p>
                Simulations are simplified educational models—not validated diagnostic or patient-dosing
                tools. Quiz scores indicate concept recall rather than clinical competence. Always verify
                drug dosages, contraindications, biopsy protocols, and laboratory reference intervals
                against local hospital guidelines and qualified clinical supervision.
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
