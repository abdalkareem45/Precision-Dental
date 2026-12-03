import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import { Sequence2DConfig } from '../../types/lecture';

interface SequenceSandbox2DProps {
  config: Sequence2DConfig;
  indexLabel: string;
}

export const SequenceSandbox2D: React.FC<SequenceSandbox2DProps> = ({
  config,
  indexLabel,
}) => {
  const [trackId, setTrackId] = useState<string>(config.tracks[0]?.id ?? '');
  const [stepIdx, setStepIdx] = useState<number>(0);

  const activeTrack =
    config.tracks.find((t) => t.id === trackId) ?? config.tracks[0];
  const steps = activeTrack?.steps ?? [];
  const safeIdx = Math.min(stepIdx, Math.max(0, steps.length - 1));
  const current = steps[safeIdx];

  const handleTrackSwitch = (id: string) => {
    setTrackId(id);
    setStepIdx(0);
  };

  const handleReset = () => {
    setTrackId(config.tracks[0]?.id ?? '');
    setStepIdx(0);
  };

  return (
    <article className="rounded-xl border border-[#1B3A8C]/15 dark:border-[#C9A24B]/25 bg-white dark:bg-[#0B1F4D] shadow-sm overflow-hidden flex flex-col">
      <div className="px-4 py-3 border-b border-[#E6E8EC] dark:border-[#1B3A8C]/45 bg-[#FAF8F3] dark:bg-[#09193D] flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#C9A24B]">
            2D CLINICAL SEQUENCE {indexLabel}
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

      {config.tracks.length > 1 && (
        <div className="px-4 py-2 border-b border-[#E6E8EC] dark:border-[#1B3A8C]/40 flex flex-wrap gap-1.5">
          {config.tracks.map((tr) => {
            const active = tr.id === activeTrack?.id;
            return (
              <button
                key={tr.id}
                type="button"
                onClick={() => handleTrackSwitch(tr.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  active
                    ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                    : 'bg-[#E6E8EC]/70 text-[#0B1F4D] dark:bg-[#102863] dark:text-[#E6E8EC]'
                }`}
              >
                {tr.label}
              </button>
            );
          })}
        </div>
      )}

      <div className="p-4 flex flex-col gap-4">
        {/* Horizontal Timeline Stepper */}
        <div className="flex items-center gap-2 overflow-x-auto pd-scroll pb-1">
          {steps.map((st, idx) => {
            const isCurrent = idx === safeIdx;
            const isPast = idx < safeIdx;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => setStepIdx(idx)}
                className={`flex-1 min-w-[115px] text-left p-2.5 rounded-lg border transition-colors cursor-pointer ${
                  isCurrent
                    ? 'border-[#1B3A8C] bg-[#1B3A8C]/8 dark:border-[#C9A24B] dark:bg-[#C9A24B]/15'
                    : isPast
                      ? 'border-[#C9A24B]/45 bg-[#FAF8F3] dark:bg-[#09193D]'
                      : 'border-[#E6E8EC] dark:border-[#1B3A8C]/40 bg-transparent hover:border-[#1B3A8C]/35'
                }`}
              >
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#C9A24B]">
                  {st.stepLabel}
                </div>
                <div className="text-xs font-bold text-[#0B1F4D] dark:text-[#FAF8F3] line-clamp-1 mt-0.5">
                  {st.title}
                </div>
                <div className="font-mono-tabular text-[10px] text-[#0B1F4D]/65 dark:text-[#E6E8EC]/65 mt-0.5">
                  {st.timing}
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Stage Card */}
        {current && (
          <div className="rounded-xl p-4 bg-[#FAF8F3] dark:bg-[#09193D] border border-[#1B3A8C]/15 dark:border-[#C9A24B]/30">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#1B3A8C] dark:text-[#C9A24B]">
                  {current.stepLabel} · {current.timing}
                </span>
                <h5 className="text-base font-bold text-[#0B1F4D] dark:text-[#FAF8F3] mt-0.5">
                  {current.title}
                </h5>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={safeIdx === 0}
                  onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
                  className="inline-flex items-center gap-1 px-2.5 min-h-[34px] rounded-md border border-[#1B3A8C]/20 dark:border-[#C9A24B]/35 text-xs font-semibold disabled:opacity-40 cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>Prev</span>
                </button>
                <button
                  type="button"
                  disabled={safeIdx >= steps.length - 1}
                  onClick={() =>
                    setStepIdx((i) => Math.min(steps.length - 1, i + 1))
                  }
                  className="inline-flex items-center gap-1 px-2.5 min-h-[34px] rounded-md bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#0B1F4D] text-xs font-semibold disabled:opacity-40 cursor-pointer"
                >
                  <span>Next</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-[#0B1F4D]/85 dark:text-[#E6E8EC]/90 mt-2.5 leading-relaxed">
              {current.description}
            </p>

            <div className="mt-3 rounded-lg p-3 bg-white dark:bg-[#0B1F4D] border border-[#C9A24B]/35 text-xs text-[#0B1F4D] dark:text-[#FAF8F3]">
              <strong className="text-[#C9A24B] font-bold mr-1">Clinical Key:</strong>
              {current.clinicalPearl}
            </div>

            {current.keyMetrics && current.keyMetrics.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {current.keyMetrics.map((m) => (
                  <span
                    key={m}
                    className="font-mono-tabular text-[11px] font-semibold px-2.5 py-1 rounded bg-[#1B3A8C]/8 text-[#1B3A8C] dark:bg-[#102863] dark:text-[#D9B764]"
                  >
                    {m}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </article>
  );
};
