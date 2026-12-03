import React, { useMemo, useState } from 'react';
import { GitBranch, RotateCcw, AlertTriangle } from 'lucide-react';
import { Decision2DConfig } from '../../types/lecture';

interface DecisionSandbox2DProps {
  config: Decision2DConfig;
  indexLabel: string;
}

export const DecisionSandbox2D: React.FC<DecisionSandbox2DProps> = ({
  config,
  indexLabel,
}) => {
  const initialSelections = useMemo(() => {
    const out: Record<string, string> = {};
    config.groups.forEach((g) => {
      out[g.id] = g.choices[0]?.id ?? '';
    });
    return out;
  }, [config.groups]);

  const [selections, setSelections] =
    useState<Record<string, string>>(initialSelections);

  const outcome = useMemo(() => {
    const matched = config.rules.find((rule) =>
      Object.entries(rule.match).every(
        ([k, v]) => v === '*' || selections[k] === v
      )
    );
    return matched ?? config.fallbackOutcome;
  }, [config.rules, config.fallbackOutcome, selections]);

  const handleReset = () => setSelections(initialSelections);

  return (
    <article className="rounded-xl border border-[#1B3A8C]/15 dark:border-[#C9A24B]/25 bg-white dark:bg-[#0B1F4D] shadow-sm overflow-hidden flex flex-col">
      <div className="px-4 py-3 border-b border-[#E6E8EC] dark:border-[#1B3A8C]/45 bg-[#FAF8F3] dark:bg-[#09193D] flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#C9A24B]">
            2D DECISION ENGINE {indexLabel}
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

      <div className="p-4 grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-6 space-y-3">
          {config.groups.map((grp) => (
            <div key={grp.id}>
              <div className="text-xs font-bold text-[#0B1F4D] dark:text-[#E6E8EC] mb-1.5">
                {grp.label}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {grp.choices.map((ch) => {
                  const active = selections[grp.id] === ch.id;
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() =>
                        setSelections((prev) => ({ ...prev, [grp.id]: ch.id }))
                      }
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#1B3A8C] text-white border-[#1B3A8C] dark:bg-[#C9A24B] dark:text-[#0B1F4D] dark:border-[#C9A24B]'
                          : 'bg-[#FAF8F3] text-[#0B1F4D] border-[#E6E8EC] hover:border-[#1B3A8C]/40 dark:bg-[#09193D] dark:text-[#E6E8EC] dark:border-[#1B3A8C]/50'
                      }`}
                    >
                      {ch.label}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="lg:col-span-6 rounded-xl p-4 bg-[#FAF8F3] dark:bg-[#09193D] border border-[#C9A24B]/40 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#1B3A8C] dark:text-[#C9A24B]">
              <GitBranch className="w-3.5 h-3.5" />
              <span>Clinical Decision Output</span>
            </span>
            <span className="font-mono-tabular text-[11px] font-bold px-2 py-0.5 rounded bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#0B1F4D]">
              {outcome.badge}
            </span>
          </div>

          <h5 className="text-sm sm:text-base font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
            {outcome.headline}
          </h5>
          <p className="text-xs sm:text-sm text-[#0B1F4D]/85 dark:text-[#E6E8EC]/90 leading-relaxed">
            {outcome.protocol}
          </p>

          {outcome.cautions.length > 0 && (
            <div className="pt-2 border-t border-[#E6E8EC] dark:border-[#1B3A8C]/45 space-y-1.5">
              {outcome.cautions.map((c) => (
                <div
                  key={c}
                  className="flex items-start gap-2 text-xs text-amber-900 dark:text-amber-200"
                >
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#C9A24B]" />
                  <span>{c}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </article>
  );
};
