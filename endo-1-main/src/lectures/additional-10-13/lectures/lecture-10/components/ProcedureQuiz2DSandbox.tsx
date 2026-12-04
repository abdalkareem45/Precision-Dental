import React, { useState } from 'react';
import { ArrowUp, ArrowDown, CheckCircle2, RotateCcw } from 'lucide-react';
import { SandboxFrame } from '../../../components/shared/SandboxFrame';
import { QuizSandbox } from '../../../components/shared/QuizSandbox';
import { LECTURE_10_QUIZ, PEESO_WORKFLOW_STEPS } from '../data/lecture10Data';

const INITIAL_SHUFFLED_IDS = [
  'step-peeso',
  'step-xray',
  'step-cement',
  'step-access',
  'step-core',
  'step-fit',
];

export const ProcedureQuiz2DSandbox: React.FC = () => {
  const [orderIds, setOrderIds] = useState<string[]>(INITIAL_SHUFFLED_IDS);
  const [checked, setChecked] = useState(false);

  const stepMap = Object.fromEntries(PEESO_WORKFLOW_STEPS.map((s) => [s.id, s]));
  const correctCount = orderIds.filter((id, idx) => stepMap[id].order === idx + 1).length;

  const moveStep = (index: number, delta: -1 | 1) => {
    const nextIdx = index + delta;
    if (nextIdx < 0 || nextIdx >= orderIds.length) return;
    const copy = [...orderIds];
    const tmp = copy[index];
    copy[index] = copy[nextIdx];
    copy[nextIdx] = tmp;
    setOrderIds(copy);
    setChecked(false);
  };

  const resetSequence = () => {
    setOrderIds(INITIAL_SHUFFLED_IDS);
    setChecked(false);
  };

  return (
    <SandboxFrame
      indexLabel="Sandbox 10.4"
      title="Peeso Post-Space Procedure Sequencer & Knowledge Check"
      subtitle="Arrange the 6 clinical steps for post space preparation and cementation, then test your Lecture 10 mastery."
    >
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left: 6-step Interactive Sequencer */}
        <div className="xl:col-span-5 rounded-xl border border-[#E6E8EC] dark:border-[#162D66] bg-[#FAF8F3] dark:bg-[#08173A] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-sm font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
              Post Space Preparation Order
            </h4>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setChecked(true)}
                className="px-3 py-1.5 rounded-md text-xs font-semibold bg-[#1B3A8C] text-[#FAF8F3] dark:bg-[#C9A24B] dark:text-[#0B1F4D] cursor-pointer whitespace-nowrap shrink-0"
              >
                Verify Order
              </button>
              <button
                type="button"
                onClick={resetSequence}
                aria-label="Reset step order"
                className="p-1.5 rounded-md border border-[#D4D7DF] dark:border-[#1E3A7A] text-[#0B1F4D] dark:text-[#FAF8F3] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="space-y-2">
            {orderIds.map((id, idx) => {
              const step = stepMap[id];
              const isInPlace = step.order === idx + 1;
              return (
                <div
                  key={id}
                  className={`p-3 rounded-lg border flex items-center justify-between gap-3 text-xs ${
                    checked
                      ? isInPlace
                        ? 'border-emerald-400 bg-emerald-50/70 dark:bg-emerald-950/35 text-[#0B1F4D] dark:text-[#FAF8F3]'
                        : 'border-amber-400 bg-amber-50/70 dark:bg-amber-950/35 text-[#0B1F4D] dark:text-[#FAF8F3]'
                      : 'border-[#D4D7DF] dark:border-[#1E3A7A] bg-white dark:bg-[#0B1F4D] text-[#0B1F4D] dark:text-[#FAF8F3]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="font-bold flex items-center gap-1.5">
                      <span className="font-mono-tabular text-[#1B3A8C] dark:text-[#C9A24B]">
                        {idx + 1}.
                      </span>
                      <span>{step.title}</span>
                      {checked && isInPlace && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
                      )}
                    </div>
                    <p className="text-[11px] text-[#475569] dark:text-[#CBD5E1] mt-0.5">{step.detail}</p>
                  </div>
                  <div className="flex flex-col gap-1.5 shrink-0">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveStep(idx, -1)}
                      aria-label={`Move ${step.title} up`}
                      className="w-9 h-9 flex items-center justify-center rounded-md border border-[#D4D7DF] dark:border-[#1E3A7A] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed hover:bg-[#E6E8EC] dark:hover:bg-[#143072]"
                    >
                      <ArrowUp className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === orderIds.length - 1}
                      onClick={() => moveStep(idx, 1)}
                      aria-label={`Move ${step.title} down`}
                      className="w-9 h-9 flex items-center justify-center rounded-md border border-[#D4D7DF] dark:border-[#1E3A7A] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed hover:bg-[#E6E8EC] dark:hover:bg-[#143072]"
                    >
                      <ArrowDown className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {checked && (
            <div aria-live="polite" className="text-xs font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">
              {correctCount === 6
                ? 'All 6 steps are in the correct clinical sequence.'
                : `${correctCount}/6 steps in the exact position. Use the arrows to adjust.`}
            </div>
          )}
        </div>

        {/* Right: Lecture 10 Quiz */}
        <div className="xl:col-span-7 rounded-xl border border-[#E6E8EC] dark:border-[#162D66] bg-[#FAF8F3] dark:bg-[#08173A] p-4">
          <QuizSandbox questions={LECTURE_10_QUIZ} title="Lecture 10 Knowledge Check" />
        </div>
      </div>
    </SandboxFrame>
  );
};
