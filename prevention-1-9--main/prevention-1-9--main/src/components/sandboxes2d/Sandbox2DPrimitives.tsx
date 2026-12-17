import React from 'react';
import { RotateCcw } from 'lucide-react';
import { Sandbox2DSpec } from '../../types/lecture';
import { sanitizeStudentFacingLabel } from '../../utils/student-facing-label';

export const Sandbox2DCard: React.FC<{
  spec: Sandbox2DSpec;
  index: number;
  onReset: () => void;
  badgeText?: string;
  children: React.ReactNode;
}> = ({ spec, index, onReset, badgeText, children }) => {
  const displayTitle = sanitizeStudentFacingLabel(spec.title);
  const displaySubtitle = sanitizeStudentFacingLabel(spec.subtitle);
  const displayLearningGoal = sanitizeStudentFacingLabel(spec.learningGoal);

  return (
    <section
      aria-label={displayTitle}
      className="flex flex-col rounded-2xl border border-[#0B1F4D]/12 dark:border-[#C9A24B]/25 bg-white dark:bg-[#162E6E] shadow-sm transition-colors"
    >
      <div className="flex items-start justify-between gap-3 border-b border-[#0B1F4D]/10 dark:border-white/12 px-4 py-3.5 sm:px-5">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-semibold uppercase tracking-wider text-[#1B3A8C] dark:text-[#DFBE72]">
            <span>CLINICAL LAB {String(index + 1).padStart(2, '0')}</span>
            {badgeText && (
              <>
                <span aria-hidden="true">·</span>
                <span data-module-badge>{sanitizeStudentFacingLabel(badgeText)}</span>
              </>
            )}
          </div>
          <h4 className="mt-0.5 text-base font-bold text-[#0B1F4D] dark:text-white text-balance" data-module-title>
            {displayTitle}
          </h4>
          <p className="text-xs text-[#0B1F4D]/70 dark:text-[#E6E8EC]" data-module-badge>
            {displaySubtitle}
          </p>
        </div>
        <button
          type="button"
          onClick={onReset}
          aria-label={`Reset ${displayTitle}`}
          className="inline-flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center gap-1.5 rounded-lg border border-[#0B1F4D]/15 dark:border-white/15 bg-[#FAF8F3] dark:bg-[#102563] px-2.5 text-xs font-semibold text-[#0B1F4D] dark:text-white hover:border-[#1B3A8C] dark:hover:border-[#C9A24B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A24B] transition-colors whitespace-nowrap"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Reset</span>
        </button>
      </div>

      <div className="flex-1 p-4 sm:p-5 space-y-4">{children}</div>

      <div className="border-t border-[#0B1F4D]/8 dark:border-white/10 bg-[#FAF8F3]/75 dark:bg-[#102563]/80 px-4 py-2.5 sm:px-5 rounded-b-2xl">
        <p className="text-xs text-[#0B1F4D]/75 dark:text-[#E6E8EC] leading-relaxed">
          <span className="font-semibold text-[#1B3A8C] dark:text-[#DFBE72]">Clinical Insight: </span>
          {displayLearningGoal}
        </p>
      </div>
    </section>
  );
};

export const SliderControl: React.FC<{
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  onChange: (val: number) => void;
}> = ({ id, label, value, min, max, step = 1, unit = '', onChange }) => (
  <div className="space-y-1.5">
    <div className="flex items-center justify-between gap-2">
      <label
        htmlFor={id}
        className="text-xs font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]"
      >
        {sanitizeStudentFacingLabel(label)}
      </label>
      <span className="font-mono-tabular text-xs font-bold text-[#1B3A8C] dark:text-[#DDB75C]">
        {value}
        {unit ? ` ${unit}` : ''}
      </span>
    </div>
    <input
      id={id}
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      className="pd-slider w-full"
    />
  </div>
);

export const SegmentedChoice: React.FC<{
  options: { id: string; label: string }[];
  value: string;
  onChange: (id: string) => void;
  ariaLabel: string;
}> = ({ options, value, onChange, ariaLabel }) => (
  <div
    role="group"
    aria-label={sanitizeStudentFacingLabel(ariaLabel)}
    className="flex flex-wrap gap-1.5"
  >
    {options.map((opt) => {
      const active = opt.id === value;
      return (
        <button
          key={opt.id}
          type="button"
          onClick={() => onChange(opt.id)}
          aria-pressed={active}
          className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3A8C] ${
            active
              ? 'bg-[#1B3A8C] text-[#FAF8F3] dark:bg-[#DDB75C] dark:text-[#07132E] shadow-xs'
              : 'bg-[#FAF8F3] text-[#0B1F4D]/80 border border-[#0B1F4D]/15 hover:border-[#1B3A8C]/50 dark:bg-[#07132E] dark:text-[#FAF8F3]/80 dark:border-white/15 dark:hover:border-[#DDB75C]/50'
          }`}
        >
          {sanitizeStudentFacingLabel(opt.label)}
        </button>
      );
    })}
  </div>
);

export const MetricTile: React.FC<{
  label: string;
  value: string;
  tone?: 'neutral' | 'good' | 'warn' | 'danger';
}> = ({ label, value, tone = 'neutral' }) => {
  const toneClasses: Record<string, string> = {
    neutral:
      'bg-[#FAF8F3] dark:bg-[#07132E] border-[#0B1F4D]/12 dark:border-white/12 text-[#0B1F4D] dark:text-[#FAF8F3]',
    good:
      'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300/60 dark:border-emerald-500/30 text-emerald-900 dark:text-emerald-200',
    warn:
      'bg-amber-50 dark:bg-amber-950/40 border-amber-300/60 dark:border-amber-500/30 text-amber-900 dark:text-amber-200',
    danger:
      'bg-rose-50 dark:bg-rose-950/40 border-rose-300/60 dark:border-rose-500/30 text-rose-900 dark:text-rose-200',
  };

  return (
    <div className={`rounded-xl border px-3 py-2 ${toneClasses[tone]}`}>
      <div className="text-[11px] font-medium opacity-75">{sanitizeStudentFacingLabel(label)}</div>
      <div className="mt-0.5 font-mono-tabular text-sm font-bold">{sanitizeStudentFacingLabel(value)}</div>
    </div>
  );
};
