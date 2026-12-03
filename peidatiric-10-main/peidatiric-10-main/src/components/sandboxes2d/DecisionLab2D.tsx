import React, { useEffect, useState } from 'react';
import { CheckCircle2, AlertTriangle, RotateCcw } from 'lucide-react';
import type { Sandbox2DDecisionLab } from '../../types/lecture';

interface DecisionLab2DProps {
  config: Sandbox2DDecisionLab;
}

export const DecisionLab2D: React.FC<DecisionLab2DProps> = ({ config }) => {
  const [selectedItemId, setSelectedItemId] = useState<string>(config.items[0]?.id ?? '');
  const [scenarioIndex, setScenarioIndex] = useState<number>(0);
  const [pickedId, setPickedId] = useState<string | null>(null);

  useEffect(() => {
    setSelectedItemId(config.items[0]?.id ?? '');
    setScenarioIndex(0);
    setPickedId(null);
  }, [config]);

  const activeItem =
    config.items.find((i) => i.id === selectedItemId) ?? config.items[0];
  const activeScenario = config.scenarios[scenarioIndex] ?? config.scenarios[0];

  const handleReset = () => {
    setSelectedItemId(config.items[0]?.id ?? '');
    setScenarioIndex(0);
    setPickedId(null);
  };

  return (
    <div className="rounded-xl border border-[#1B3A8C]/15 bg-white shadow-sm dark:border-[#C9A24B]/25 dark:bg-[#0B1F4D]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6E8EC] px-4 py-3 dark:border-[#1B3A8C]/40">
        <div>
          <span className="text-[11px] font-bold tracking-widest text-[#1B3A8C] uppercase dark:text-[#D8B45A]">
            2D Differential Matrix & Decision Lab
          </span>
          <h4 className="text-sm font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
            {config.title}
          </h4>
          <p className="text-xs text-[#0B1F4D]/70 dark:text-[#E6E8EC]/70">
            {config.subtitle}
          </p>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1 rounded-lg border border-[#1B3A8C]/20 px-2.5 py-1 text-xs font-semibold text-[#1B3A8C] hover:border-[#C9A24B] dark:border-[#C9A24B]/30 dark:text-[#FAF8F3]"
        >
          <RotateCcw className="h-3 w-3" />
          Reset
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 p-4 lg:grid-cols-12">
        {/* Modality / Differential Matrix Explorer */}
        <div className="space-y-3 lg:col-span-6">
          <span className="block text-[11px] font-bold tracking-wider text-[#1B3A8C] uppercase dark:text-[#D8B45A]">
            {config.modeLabel}
          </span>
          <div className="flex flex-wrap gap-1.5">
            {config.items.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedItemId(item.id)}
                className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                  item.id === selectedItemId
                    ? 'border-[#C9A24B] bg-[#1B3A8C] text-white'
                    : 'border-[#E6E8EC] bg-[#FAF8F3] text-[#0B1F4D] hover:border-[#1B3A8C]/40 dark:border-[#1B3A8C]/40 dark:bg-[#07122B] dark:text-[#E6E8EC]'
                }`}
              >
                {item.name}
              </button>
            ))}
          </div>

          {activeItem && (
            <div className="rounded-lg bg-[#FAF8F3] p-3 text-xs dark:bg-[#07122B]">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
                  {activeItem.name}
                </span>
                <span className="font-mono-num text-[11px] font-semibold text-[#C9A24B]">
                  {activeItem.keyMetric}
                </span>
              </div>
              <p className="mt-1 text-[#0B1F4D]/80 dark:text-[#E6E8EC]/80">
                {activeItem.summary}
              </p>
              <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                <div>
                  <span className="block text-[10.5px] font-bold text-emerald-700 uppercase dark:text-emerald-400">
                    Indications / Features
                  </span>
                  <ul className="mt-1 space-y-1 text-[11px] text-[#0B1F4D]/80 dark:text-[#E6E8EC]/80">
                    {activeItem.indications.map((ind) => (
                      <li key={ind}>• {ind}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <span className="block text-[10.5px] font-bold text-amber-700 uppercase dark:text-amber-400">
                    Cautions / Contraindications
                  </span>
                  <ul className="mt-1 space-y-1 text-[11px] text-[#0B1F4D]/80 dark:text-[#E6E8EC]/80">
                    {activeItem.contraindicationsOrCautions.map((con) => (
                      <li key={con}>• {con}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Interactive Clinical Scenario Triage */}
        <div className="flex flex-col justify-between rounded-lg border border-[#1B3A8C]/15 bg-[#FAF8F3] p-3.5 lg:col-span-6 dark:border-[#C9A24B]/25 dark:bg-[#07122B]">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold tracking-wider text-[#1B3A8C] uppercase dark:text-[#D8B45A]">
                Clinical Match Challenge ({scenarioIndex + 1}/{config.scenarios.length})
              </span>
              <div className="flex gap-1">
                {config.scenarios.map((sc, idx) => (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => {
                      setScenarioIndex(idx);
                      setPickedId(null);
                    }}
                    className={`h-6 w-6 rounded text-xs font-bold ${
                      idx === scenarioIndex
                        ? 'bg-[#1B3A8C] text-white'
                        : 'bg-white text-[#0B1F4D] dark:bg-[#0B1F4D] dark:text-[#E6E8EC]'
                    }`}
                    aria-label={`Scenario ${idx + 1}`}
                  >
                    {idx + 1}
                  </button>
                ))}
              </div>
            </div>

            {activeScenario && (
              <>
                <p className="mt-2.5 text-xs leading-relaxed font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">
                  {activeScenario.scenario}
                </p>

                <div className="mt-3 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                  {config.items.map((opt) => {
                    const isPicked = pickedId === opt.id;
                    const isRight = opt.id === activeScenario.recommendedItemId;
                    let cls =
                      'border-[#E6E8EC] bg-white text-[#0B1F4D] hover:border-[#1B3A8C]/50 dark:border-[#1B3A8C]/40 dark:bg-[#0B1F4D] dark:text-[#E6E8EC]';
                    if (pickedId) {
                      if (isRight) {
                        cls =
                          'border-emerald-600 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200';
                      } else if (isPicked) {
                        cls =
                          'border-rose-600 bg-rose-50 text-rose-900 dark:bg-rose-950/60 dark:text-rose-200';
                      }
                    }
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setPickedId(opt.id);
                          setSelectedItemId(opt.id);
                        }}
                        className={`rounded-lg border px-2.5 py-2 text-left text-xs font-semibold transition ${cls}`}
                      >
                        {opt.name}
                      </button>
                    );
                  })}
                </div>

                {pickedId && (
                  <div
                    role="status"
                    className={`mt-3 flex items-start gap-2 rounded-lg p-2.5 text-xs ${
                      pickedId === activeScenario.recommendedItemId
                        ? 'bg-emerald-100/80 text-emerald-950 dark:bg-emerald-950/70 dark:text-emerald-200'
                        : 'bg-amber-100/80 text-amber-950 dark:bg-amber-950/70 dark:text-amber-200'
                    }`}
                  >
                    {pickedId === activeScenario.recommendedItemId ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                    ) : (
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                    )}
                    <div>
                      <span className="font-bold">
                        {pickedId === activeScenario.recommendedItemId
                          ? 'Correct clinical match — '
                          : 'Re-evaluate — '}
                      </span>
                      {activeScenario.rationale}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
