import React, { useState } from 'react';
import { RotateCcw, Crosshair } from 'lucide-react';
import { Diagram2DConfig } from '../../types/lecture';
import { DiagramVisualSvg } from './DiagramVisualSvg';

interface DiagramSandbox2DProps {
  config: Diagram2DConfig;
  indexLabel: string;
}

export const DiagramSandbox2D: React.FC<DiagramSandbox2DProps> = ({
  config,
  indexLabel,
}) => {
  const [activeModeId, setActiveModeId] = useState<string>(
    config.modes[0]?.id ?? ''
  );
  const [selectedPinId, setSelectedPinId] = useState<string>(
    config.hotspots[0]?.id ?? ''
  );

  const activeMode =
    config.modes.find((m) => m.id === activeModeId) ?? config.modes[0];
  const activePin =
    config.hotspots.find((h) => h.id === selectedPinId) ?? config.hotspots[0];

  const handleReset = () => {
    setActiveModeId(config.modes[0]?.id ?? '');
    setSelectedPinId(config.hotspots[0]?.id ?? '');
  };

  return (
    <article className="rounded-xl border border-[#1B3A8C]/15 dark:border-[#C9A24B]/25 bg-white dark:bg-[#0B1F4D] shadow-sm overflow-hidden flex flex-col">
      <div className="px-4 py-3 border-b border-[#E6E8EC] dark:border-[#1B3A8C]/45 bg-[#FAF8F3] dark:bg-[#09193D] flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#C9A24B]">
            2D INTERACTIVE DIAGRAM {indexLabel}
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

      {/* Mode selector strip */}
      <div className="px-4 py-2.5 border-b border-[#E6E8EC] dark:border-[#1B3A8C]/40 flex flex-wrap gap-1.5">
        {config.modes.map((m) => {
          const active = m.id === activeMode?.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => setActiveModeId(m.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                active
                  ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                  : 'bg-[#E6E8EC]/70 text-[#0B1F4D] hover:bg-[#1B3A8C]/10 dark:bg-[#102863] dark:text-[#E6E8EC]'
              }`}
            >
              {m.label}
            </button>
          );
        })}
      </div>

      <div className="p-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Interactive Canvas with Clickable Hotspots */}
        <div className="lg:col-span-7 relative rounded-lg border border-[#E6E8EC] dark:border-[#1B3A8C]/50 bg-[#FAF8F3] dark:bg-[#071330] aspect-[16/10] overflow-hidden">
          <DiagramVisualSvg
            diagramType={config.diagramType}
            visualPreset={activeMode?.visualPreset ?? 'normal'}
          />
          {config.hotspots.map((pin, idx) => {
            const selected = pin.id === activePin?.id;
            return (
              <button
                key={pin.id}
                type="button"
                onClick={() => setSelectedPinId(pin.id)}
                style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
                aria-label={`Inspect landmark: ${pin.title}`}
                className={`-translate-x-1/2 -translate-y-1/2 absolute min-w-[28px] min-h-[28px] px-1.5 rounded-full text-[11px] font-bold border-2 transition-transform cursor-pointer flex items-center justify-center shadow ${
                  selected
                    ? 'scale-110 bg-[#C9A24B] text-[#0B1F4D] border-white ring-2 ring-[#1B3A8C] dark:ring-[#FAF8F3]'
                    : 'bg-[#1B3A8C] text-white border-white/90 hover:scale-105'
                }`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>

        {/* Right Info Readout */}
        <div className="lg:col-span-5 flex flex-col gap-3">
          {activeMode && (
            <div className="rounded-lg p-3 bg-[#FAF8F3] dark:bg-[#09193D] border border-[#E6E8EC] dark:border-[#1B3A8C]/45">
              <div className="text-xs font-bold text-[#1B3A8C] dark:text-[#C9A24B] uppercase tracking-wider">
                {activeMode.label}
              </div>
              <p className="text-xs text-[#0B1F4D]/85 dark:text-[#E6E8EC]/85 mt-1 leading-relaxed">
                {activeMode.summary}
              </p>
              <div className="mt-2.5 grid grid-cols-2 gap-2">
                {activeMode.metrics.map((met) => (
                  <div
                    key={met.label}
                    className="rounded px-2.5 py-1.5 bg-white dark:bg-[#0B1F4D] border border-[#E6E8EC] dark:border-[#1B3A8C]/45"
                  >
                    <div className="text-[10px] font-medium text-[#0B1F4D]/65 dark:text-[#E6E8EC]/65">
                      {met.label}
                    </div>
                    <div
                      className={`font-mono-tabular text-xs font-bold ${
                        met.status === 'alert'
                          ? 'text-red-600 dark:text-amber-300'
                          : met.status === 'warning'
                            ? 'text-amber-700 dark:text-amber-300'
                            : 'text-[#0B1F4D] dark:text-[#FAF8F3]'
                      }`}
                    >
                      {met.value}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activePin && (
            <div className="rounded-lg p-3 border border-[#C9A24B]/40 bg-[#C9A24B]/10 dark:bg-[#C9A24B]/15">
              <div className="flex items-center justify-between gap-2">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
                  <Crosshair className="w-3.5 h-3.5 text-[#C9A24B]" />
                  <span>{activePin.title}</span>
                </div>
                {activePin.metric && (
                  <span className="font-mono-tabular text-[11px] font-bold text-[#1B3A8C] dark:text-[#D9B764]">
                    {activePin.metric}
                  </span>
                )}
              </div>
              <p className="text-xs text-[#0B1F4D]/85 dark:text-[#E6E8EC]/90 mt-1.5 leading-relaxed">
                {activePin.detail}
              </p>
            </div>
          )}

          {/* Pin Quick Selector */}
          <div className="flex flex-wrap gap-1.5">
            {config.hotspots.map((pin, idx) => (
              <button
                key={pin.id}
                type="button"
                onClick={() => setSelectedPinId(pin.id)}
                className={`px-2.5 py-1 rounded text-[11px] font-semibold cursor-pointer border ${
                  pin.id === activePin?.id
                    ? 'border-[#C9A24B] bg-[#C9A24B]/20 text-[#0B1F4D] dark:text-[#FAF8F3]'
                    : 'border-[#E6E8EC] dark:border-[#1B3A8C]/50 text-[#0B1F4D]/75 dark:text-[#E6E8EC]/75 hover:border-[#1B3A8C]/40'
                }`}
              >
                {idx + 1}. {pin.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </article>
  );
};
