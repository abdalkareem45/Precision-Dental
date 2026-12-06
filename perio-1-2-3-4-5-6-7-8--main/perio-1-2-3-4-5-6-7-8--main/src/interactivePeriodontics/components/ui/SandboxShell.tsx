import React from 'react';

interface Sandbox2DCardProps {
  indexLabel: string;
  title: string;
  subtitle: string;
  children: React.ReactNode;
}

export const Sandbox2DCard: React.FC<Sandbox2DCardProps> = ({
  indexLabel,
  title,
  subtitle,
  children,
}) => {
  return (
    <section
      aria-label={title}
      className="flex flex-col rounded-2xl border border-[#E6E8EC] dark:border-[#1E3A7A] bg-white/95 dark:bg-[#0B1F4D]/85 shadow-sm overflow-hidden"
    >
      <div className="px-4 py-3 border-b border-[#E6E8EC] dark:border-[#1E3A7A] flex items-baseline justify-between gap-3">
        <div className="min-w-0">
          <div className="text-[11px] font-semibold tracking-wider uppercase text-[#1B3A8C] dark:text-[#C9A24B]">
            2D Interactive Lab · {indexLabel}
          </div>
          <h3 className="text-sm sm:text-base font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
            {title}
          </h3>
          <p className="text-xs text-[#0B1F4D]/70 dark:text-[#E6E8EC]/80">{subtitle}</p>
        </div>
      </div>
      <div className="p-4 flex-1 flex flex-col gap-3">{children}</div>
    </section>
  );
};

interface SegmentedOption<T extends string> {
  id: T;
  label: string;
}

interface SegmentedControlProps<T extends string> {
  label: string;
  options: SegmentedOption<T>[];
  value: T;
  onChange: (val: T) => void;
}

export function SegmentedControl<T extends string>({
  label,
  options,
  value,
  onChange,
}: SegmentedControlProps<T>) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-[11px] font-semibold uppercase tracking-wider text-[#0B1F4D]/70 dark:text-[#E6E8EC]/75">
        {label}
      </span>
      <div
        role="group"
        aria-label={label}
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
              className={
                active
                  ? 'min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#1B3A8C] text-[#FAF8F3] border border-[#C9A24B] shadow-xs cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-[#C9A24B]'
                  : 'min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#FAF8F3] dark:bg-[#09183D] text-[#0B1F4D] dark:text-[#E6E8EC] border border-[#E6E8EC] dark:border-[#24438F] hover:border-[#C9A24B] cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-[#C9A24B]'
              }
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

interface RangeSliderProps {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  onChange: (val: number) => void;
}

export const RangeSlider: React.FC<RangeSliderProps> = ({
  id,
  label,
  value,
  min,
  max,
  step = 0.5,
  unit = '',
  onChange,
}) => {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between gap-2 text-xs">
        <label
          htmlFor={id}
          className="font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]"
        >
          {label}
        </label>
        <span className="font-mono-num font-semibold text-[#1B3A8C] dark:text-[#C9A24B] tabular-nums">
          {Number.isInteger(step) ? value.toFixed(0) : value.toFixed(1)}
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
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="pd-slider w-full focus-visible:outline-2 focus-visible:outline-[#C9A24B]"
      />
    </div>
  );
};
