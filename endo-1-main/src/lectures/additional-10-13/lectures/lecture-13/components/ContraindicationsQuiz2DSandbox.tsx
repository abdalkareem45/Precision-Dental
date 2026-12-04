import React, { useState } from 'react';
import { CheckCircle2, XCircle, RotateCcw } from 'lucide-react';
import { SandboxFrame } from '../../../components/shared/SandboxFrame';
import { QuizSandbox } from '../../../components/shared/QuizSandbox';
import { LECTURE_13_QUIZ } from '../data/lecture13Data';

interface ScreeningProfile {
  id: string;
  patientTitle: string;
  decision: 'proceed' | 'defer' | 'contraindicated';
  explanation: string;
}

const SCREENING_PROFILES: ScreeningProfile[] = [
  {
    id: 'p1',
    patientTitle: 'Suspected or confirmed bulimia seeking whitening',
    decision: 'contraindicated',
    explanation:
      'Patients with suspected/confirmed bulimia must NOT receive bleaching. Resolve the underlying psychological condition first; most require veneers or full-coverage restorations.',
  },
  {
    id: 'p2',
    patientTitle: 'Fixed orthodontic bracket bonding scheduled next week',
    decision: 'defer',
    explanation:
      'Do NOT bleach within 2–3 weeks prior to adhesive bracket placement—residual peroxide oxygen weakens composite resin bonding.',
  },
  {
    id: 'p3',
    patientTitle: 'White or brown spot enamel discolorations',
    decision: 'defer',
    explanation:
      'Bleaching teeth with white or brown spots can increase the existing contrast; evaluate restorative/variation options and counsel patient expectations.',
  },
  {
    id: 'p4',
    patientTitle: 'Severe attrition, abfraction, caries, or leaking restorations with dentin hypersensitivity',
    decision: 'defer',
    explanation:
      'Resolve underlying caries, leaking restorations, and hypersensitivity before engaging in external tooth whitening.',
  },
  {
    id: 'p5',
    patientTitle: 'Nonvital darkened central incisor with sound RCT obturation and realistic expectations',
    decision: 'proceed',
    explanation:
      'Ideal candidate for intracoronal walking bleach using a 2 mm GIC orifice barrier and sodium perborate paste.',
  },
];

export const ContraindicationsQuiz2DSandbox: React.FC = () => {
  const [selectedProfileId, setSelectedProfileId] = useState(SCREENING_PROFILES[0].id);
  const [userGuesses, setUserGuesses] = useState<Record<string, ScreeningProfile['decision']>>({});

  const profile = SCREENING_PROFILES.find((p) => p.id === selectedProfileId) ?? SCREENING_PROFILES[0];
  const guess = userGuesses[profile.id];

  return (
    <SandboxFrame
      indexLabel="Sandbox 13.4"
      title="Bleaching Contraindications Screening & Knowledge Check"
      subtitle="Evaluate clinical screening cases (bulimia, pre-orthodontics, white spots, hypersensitivity) and test your Lecture 13 knowledge."
    >
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-5 rounded-xl border border-[#E6E8EC] dark:border-[#162D66] bg-[#FAF8F3] dark:bg-[#08173A] p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-sm font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
              Patient Screening Cases
            </h4>
            <button
              type="button"
              onClick={() => {
                setUserGuesses({});
                setSelectedProfileId(SCREENING_PROFILES[0].id);
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded text-xs font-semibold border border-[#D4D7DF] dark:border-[#1E3A7A] text-[#0B1F4D] dark:text-[#FAF8F3] cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>
          <div className="space-y-1.5">
            {SCREENING_PROFILES.map((item, i) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedProfileId(item.id)}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-semibold border transition-colors min-h-[40px] cursor-pointer ${
                  selectedProfileId === item.id
                    ? 'border-[#1B3A8C] bg-[#1B3A8C] text-[#FAF8F3] dark:border-[#C9A24B] dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                    : 'border-[#D4D7DF] dark:border-[#1E3A7A] bg-white dark:bg-[#0B1F4D] text-[#0B1F4D] dark:text-[#FAF8F3]'
                }`}
              >
                {i + 1}. {item.patientTitle}
              </button>
            ))}
          </div>

          <div className="pt-2 space-y-2">
            <div className="text-xs font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
              Select Clinical Decision:
            </div>
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'proceed' as const, label: 'Proceed with Bleaching' },
                { id: 'defer' as const, label: 'Defer / Treat Underlying Issue First' },
                { id: 'contraindicated' as const, label: 'Contraindicated' },
              ].map((opt) => {
                const chosen = guess === opt.id;
                const correct = opt.id === profile.decision;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setUserGuesses((p) => ({ ...p, [profile.id]: opt.id }))}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border min-h-[38px] cursor-pointer ${
                      chosen
                        ? correct
                          ? 'border-emerald-600 bg-emerald-600 text-white'
                          : 'border-rose-600 bg-rose-600 text-white'
                        : 'border-[#D4D7DF] dark:border-[#1E3A7A] bg-white dark:bg-[#0B1F4D] text-[#0B1F4D] dark:text-[#FAF8F3]'
                    }`}
                  >
                    {chosen && correct && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
                    {chosen && !correct && <XCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>

            {guess && (
              <div aria-live="polite" className="p-3 rounded-lg border border-[#D4D7DF] dark:border-[#1E3A7A] bg-white dark:bg-[#0B1F4D] text-xs text-[#475569] dark:text-[#CBD5E1]">
                <strong className="text-[#0B1F4D] dark:text-[#FAF8F3]">
                  {guess === profile.decision ? 'Correct: ' : 'Clinical Note: '}
                </strong>
                {profile.explanation}
              </div>
            )}
          </div>
        </div>

        <div className="xl:col-span-7 rounded-xl border border-[#E6E8EC] dark:border-[#162D66] bg-[#FAF8F3] dark:bg-[#08173A] p-4">
          <QuizSandbox questions={LECTURE_13_QUIZ} title="Lecture 13 Knowledge Check" />
        </div>
      </div>
    </SandboxFrame>
  );
};
