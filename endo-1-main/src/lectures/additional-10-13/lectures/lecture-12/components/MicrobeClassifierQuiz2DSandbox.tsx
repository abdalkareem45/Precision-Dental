import React, { useState } from 'react';
import { CheckCircle2, RotateCcw } from 'lucide-react';
import { SandboxFrame } from '../../../components/shared/SandboxFrame';
import { QuizSandbox } from '../../../components/shared/QuizSandbox';
import { LECTURE_12_QUIZ, MICROBE_GENERA, type GenusItem } from '../data/lecture12Data';

export const MicrobeClassifierQuiz2DSandbox: React.FC = () => {
  const [selectedGroup, setSelectedGroup] = useState<Record<string, GenusItem['group']>>({});

  const correctCount = MICROBE_GENERA.filter((g) => selectedGroup[g.id] === g.group).length;

  return (
    <SandboxFrame
      indexLabel="Sandbox 12.4"
      title="Endodontic Microbial Genera Classifier & Knowledge Check"
      subtitle="Classify prevalent root canal genera into Gram-Negative, Gram-Positive, or Fungi/Viruses, then complete the Lecture 12 self-check."
    >
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-5 rounded-xl border border-[#E6E8EC] dark:border-[#162D66] bg-[#FAF8F3] dark:bg-[#08173A] p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-sm font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
              Microbe Classification ({correctCount}/{MICROBE_GENERA.length})
            </h4>
            <button
              type="button"
              onClick={() => setSelectedGroup({})}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-semibold border border-[#D4D7DF] dark:border-[#1E3A7A] text-[#0B1F4D] dark:text-[#FAF8F3] cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>

          <div className="space-y-2">
            {MICROBE_GENERA.map((item) => {
              const choice = selectedGroup[item.id];
              const isRight = choice === item.group;
              return (
                <div
                  key={item.id}
                  className="p-2.5 rounded-lg border border-[#D4D7DF] dark:border-[#1E3A7A] bg-white dark:bg-[#0B1F4D] text-xs space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold italic text-[#0B1F4D] dark:text-[#FAF8F3]">{item.name}</span>
                    {choice && (
                      <span
                        className={`inline-flex items-center gap-1 font-semibold ${
                          isRight ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {isRight && <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />}
                        {isRight ? 'Correct' : 'Try again'}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { id: 'gram-neg' as const, label: 'Gram −' },
                      { id: 'gram-pos' as const, label: 'Gram +' },
                      { id: 'other' as const, label: 'Fungi / Virus' },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={choice === opt.id}
                        onClick={() => setSelectedGroup((p) => ({ ...p, [item.id]: opt.id }))}
                        className={`px-3 py-1.5 min-h-[34px] rounded-md text-xs font-semibold cursor-pointer ${
                          choice === opt.id
                            ? opt.id === item.group
                              ? 'bg-emerald-600 text-white'
                              : 'bg-rose-600 text-white'
                            : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132963] dark:text-[#E6E8EC]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                  {isRight && (
                    <p className="text-[11px] text-[#475569] dark:text-[#CBD5E1]">{item.note}</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="xl:col-span-7 rounded-xl border border-[#E6E8EC] dark:border-[#162D66] bg-[#FAF8F3] dark:bg-[#08173A] p-4">
          <QuizSandbox questions={LECTURE_12_QUIZ} title="Lecture 12 Knowledge Check" />
        </div>
      </div>
    </SandboxFrame>
  );
};
