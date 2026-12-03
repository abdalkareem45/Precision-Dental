import React, { useState } from 'react';
import { Columns2, RotateCcw } from 'lucide-react';
import { Compare2DConfig } from '../../types/lecture';

interface CompareSandbox2DProps {
  config: Compare2DConfig;
  indexLabel: string;
}

export const CompareSandbox2D: React.FC<CompareSandbox2DProps> = ({
  config,
  indexLabel,
}) => {
  const [selectedA, setSelectedA] = useState<string>(config.items[0]?.id ?? '');
  const [selectedB, setSelectedB] = useState<string>(
    config.items[1]?.id ?? config.items[0]?.id ?? ''
  );

  const itemA =
    config.items.find((i) => i.id === selectedA) ?? config.items[0];
  const itemB =
    config.items.find((i) => i.id === selectedB) ??
    config.items[1] ??
    config.items[0];

  const handleReset = () => {
    setSelectedA(config.items[0]?.id ?? '');
    setSelectedB(config.items[1]?.id ?? config.items[0]?.id ?? '');
  };

  return (
    <article className="rounded-xl border border-[#1B3A8C]/15 dark:border-[#C9A24B]/25 bg-white dark:bg-[#0B1F4D] shadow-sm overflow-hidden flex flex-col">
      <div className="px-4 py-3 border-b border-[#E6E8EC] dark:border-[#1B3A8C]/45 bg-[#FAF8F3] dark:bg-[#09193D] flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#C9A24B]">
            2D COMPARISON LAB {indexLabel}
          </div>
          <h4 className="text-sm sm:text-base font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
            {config.title}
          </h4>
          <p className="text-xs text-[#0B1F4D]/70 dark:text-[#E6E8EC]/75">
            {config.subtitle}
          </p>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1 px-2.5 min-h-[34px] rounded-md border border-[#1B3A8C]/20 dark:border-[#C9A24B]/35 text-xs font-semibold text-[#1B3A8C] dark:text-[#FAF8F3] hover:bg-[#1B3A8C]/5 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset</span>
        </button>
      </div>

      {/* Selector Bar */}
      <div className="px-4 py-2.5 border-b border-[#E6E8EC] dark:border-[#1B3A8C]/40 flex flex-wrap items-center gap-3 bg-white dark:bg-[#0B1F4D]">
        <div className="flex items-center gap-2 text-xs">
          <span className="font-bold text-[#1B3A8C] dark:text-[#C9A24B]">Panel A:</span>
          <select
            aria-label="Select Panel A item"
            value={itemA?.id ?? ''}
            onChange={(e) => setSelectedA(e.target.value)}
            className="rounded-md border border-[#1B3A8C]/25 dark:border-[#C9A24B]/35 bg-[#FAF8F3] dark:bg-[#09193D] px-2.5 py-1 text-xs font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]"
          >
            {config.items.map((it) => (
              <option key={it.id} value={it.id}>
                {it.label}
              </option>
            ))}
          </select>
        </div>

        <Columns2 className="w-4 h-4 text-[#C9A24B] hidden sm:block" />

        <div className="flex items-center gap-2 text-xs">
          <span className="font-bold text-[#1B3A8C] dark:text-[#C9A24B]">Panel B:</span>
          <select
            aria-label="Select Panel B item"
            value={itemB?.id ?? ''}
            onChange={(e) => setSelectedB(e.target.value)}
            className="rounded-md border border-[#1B3A8C]/25 dark:border-[#C9A24B]/35 bg-[#FAF8F3] dark:bg-[#09193D] px-2.5 py-1 text-xs font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]"
          >
            {config.items.map((it) => (
              <option key={it.id} value={it.id}>
                {it.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
        {[itemA, itemB].map((item, idx) =>
          item ? (
            <div
              key={`${item.id}-${idx}`}
              className="rounded-xl p-4 bg-[#FAF8F3] dark:bg-[#09193D] border border-[#E6E8EC] dark:border-[#1B3A8C]/50 flex flex-col gap-3"
            >
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#C9A24B]">
                  {item.category}
                </div>
                <h5 className="text-sm font-bold text-[#0B1F4D] dark:text-[#FAF8F3] mt-0.5">
                  {item.label}
                </h5>
                <p className="text-xs text-[#0B1F4D]/80 dark:text-[#E6E8EC]/85 mt-1 leading-relaxed">
                  {item.mechanism}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {item.metrics.map((m) => (
                  <div
                    key={m.label}
                    className="rounded-md bg-white dark:bg-[#0B1F4D] px-2.5 py-1.5 border border-[#E6E8EC] dark:border-[#1B3A8C]/40"
                  >
                    <div className="text-[10px] text-[#0B1F4D]/65 dark:text-[#E6E8EC]/65">
                      {m.label}
                    </div>
                    <div className="font-mono-tabular text-xs font-bold text-[#1B3A8C] dark:text-[#D9B764]">
                      {m.value}
                    </div>
                  </div>
                ))}
              </div>

              <div className="text-xs space-y-1">
                <div className="font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
                  Key Indications & Strengths:
                </div>
                <ul className="list-disc pl-4 space-y-0.5 text-[#0B1F4D]/80 dark:text-[#E6E8EC]/85">
                  {item.indications.map((ind) => (
                    <li key={ind}>{ind}</li>
                  ))}
                </ul>
              </div>

              <div className="text-xs space-y-1">
                <div className="font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
                  Limitations & Risks:
                </div>
                <ul className="list-disc pl-4 space-y-0.5 text-[#0B1F4D]/75 dark:text-[#E6E8EC]/80">
                  {item.limitations.map((lim) => (
                    <li key={lim}>{lim}</li>
                  ))}
                </ul>
              </div>
            </div>
          ) : null
        )}
      </div>
    </article>
  );
};
