import type { ReactNode } from 'react';
import { RotateCcw } from 'lucide-react';

interface SandboxFrameProps {
  indexLabel: string;
  title: string;
  objectiveHint: string;
  onReset?: () => void;
  children: ReactNode;
}

export function SandboxFrame({
  indexLabel,
  title,
  objectiveHint,
  onReset,
  children,
}: SandboxFrameProps) {
  return (
    <section className="rounded-2xl border border-[#E6E8EC] dark:border-[#1B2B4B] bg-white dark:bg-[#0D1B3A] overflow-hidden shadow-sm flex flex-col">
      <div className="px-4 py-3 border-b border-[#E6E8EC] dark:border-[#1B2B4B] flex flex-wrap items-start justify-between gap-2 bg-[#FAF8F3]/60 dark:bg-[#13254D]/40">
        <div className="min-w-0 flex-1">
          <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#1B3A8C] dark:text-[#C9A24B]">
            2D Interactive Lab · {indexLabel}
          </div>
          <h4 className="text-sm sm:text-base font-bold text-[#0B1F4D] dark:text-[#FAF8F3] mt-0.5">
            {title}
          </h4>
          <p className="text-xs text-[#0B1F4D]/70 dark:text-[#E6E8EC]/70 mt-0.5">
            {objectiveHint}
          </p>
        </div>

        {onReset && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1 min-h-[34px] px-2.5 py-1 rounded-lg border border-[#E6E8EC] dark:border-[#243B6B] bg-white dark:bg-[#0D1B3A] text-[11px] font-semibold text-[#0B1F4D] dark:text-[#E6E8EC] hover:border-[#1B3A8C] dark:hover:border-[#C9A24B] cursor-pointer shrink-0"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset</span>
          </button>
        )}
      </div>

      <div className="p-4 flex-1 flex flex-col gap-3">{children}</div>
    </section>
  );
}

interface SegmentedOption {
  id: string;
  label: string;
}

export function SegmentedBar({
  options,
  value,
  onChange,
}: {
  options: SegmentedOption[];
  value: string;
  onChange: (id: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {options.map((opt) => {
        const active = opt.id === value;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onChange(opt.id)}
            className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              active
                ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                : 'bg-[#FAF8F3] dark:bg-[#13254D] text-[#0B1F4D] dark:text-[#E6E8EC] border border-[#E6E8EC] dark:border-[#243B6B] hover:border-[#1B3A8C]'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
