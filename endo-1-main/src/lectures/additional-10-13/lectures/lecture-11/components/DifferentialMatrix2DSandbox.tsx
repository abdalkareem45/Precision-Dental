import React, { useState } from 'react';
import { CheckCircle2, XCircle, RotateCcw } from 'lucide-react';
import { SandboxFrame } from '../../../components/shared/SandboxFrame';
import { DIFFERENTIAL_MATRIX_ROWS, type DiffDiagRow } from '../data/lecture11Data';

export const DifferentialMatrix2DSandbox: React.FC = () => {
  const [sectionFilter, setSectionFilter] = useState<'All' | DiffDiagRow['section']>('All');
  const [challengeMode, setChallengeMode] = useState<boolean>(false);
  const [guesses, setGuesses] = useState<Record<string, 'pulpal' | 'periodontal'>>({});

  const visibleRows =
    sectionFilter === 'All'
      ? DIFFERENTIAL_MATRIX_ROWS
      : DIFFERENTIAL_MATRIX_ROWS.filter((r) => r.section === sectionFilter);

  const totalGuessed = Object.keys(guesses).length;
  const totalRight = DIFFERENTIAL_MATRIX_ROWS.filter((r) => guesses[r.id] === 'pulpal').length;

  return (
    <SandboxFrame
      indexLabel="Sandbox 11.2"
      title="Differential Diagnosis Between Pulpal and Periodontal Disease"
      subtitle="Filter across Clinical, Radiographic, Histopathology, and Treatment rows—or switch to Challenge Mode to identify which column describes Pulpal pathology."
      headerAction={
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setChallengeMode((v) => !v)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              challengeMode
                ? 'bg-[#C9A24B] text-[#0B1F4D]'
                : 'bg-[#1B3A8C] text-[#FAF8F3] dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
            }`}
          >
            {challengeMode ? 'Exit Challenge Mode' : 'Start Challenge Mode'}
          </button>
          {challengeMode && (
            <button
              type="button"
              onClick={() => setGuesses({})}
              aria-label="Reset matrix guesses"
              className="p-2 rounded-lg border border-[#D4D7DF] dark:border-[#1E3A7A] text-[#0B1F4D] dark:text-[#FAF8F3] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      }
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {(['All', 'Clinical', 'Radiographic', 'Histopathology', 'Treatment'] as const).map((sec) => (
              <button
                key={sec}
                type="button"
                onClick={() => setSectionFilter(sec)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  sectionFilter === sec
                    ? 'bg-[#1B3A8C] text-[#FAF8F3] dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                    : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132963] dark:text-[#E6E8EC]'
                }`}
              >
                {sec}
              </button>
            ))}
          </div>

          {challengeMode && (
            <span className="text-xs font-semibold font-mono-tabular text-[#1B3A8C] dark:text-[#C9A24B]">
              Click the PULPAL finding in each row · {totalRight}/{DIFFERENTIAL_MATRIX_ROWS.length} identified ({totalGuessed} attempted)
            </span>
          )}
        </div>

        <div className="overflow-x-auto rounded-xl border border-[#D4D7DF] dark:border-[#1E3A7A]">
          <table className="w-full min-w-[580px] text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-[#FAF8F3] dark:bg-[#08173A] border-b border-[#D4D7DF] dark:border-[#1E3A7A] text-[#0B1F4D] dark:text-[#FAF8F3]">
                <th className="py-3 px-4 font-bold">Category</th>
                <th className="py-3 px-4 font-bold">Parameter</th>
                <th className="py-3 px-4 font-bold">{challengeMode ? 'Option A' : 'Pulpal Disease'}</th>
                <th className="py-3 px-4 font-bold">{challengeMode ? 'Option B' : 'Periodontal Disease'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6E8EC] dark:divide-[#162D66]">
              {visibleRows.map((row, idx) => {
                const swapCols = challengeMode && idx % 2 === 1;
                const colAIsPulpal = !swapCols;
                const colAText = colAIsPulpal ? row.pulpal : row.periodontal;
                const colBText = colAIsPulpal ? row.periodontal : row.pulpal;
                const guessed = guesses[row.id];

                return (
                  <tr key={row.id} className="bg-white dark:bg-[#0B1F4D]">
                    <td className="py-2.5 px-4 text-xs font-semibold text-[#1B3A8C] dark:text-[#C9A24B] whitespace-nowrap">
                      {row.section}
                    </td>
                    <td className="py-2.5 px-4 font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
                      {row.feature}
                    </td>
                    <td className="py-2.5 px-4">
                      {challengeMode ? (
                        <button
                          type="button"
                          onClick={() =>
                            setGuesses((prev) => ({
                              ...prev,
                              [row.id]: colAIsPulpal ? 'pulpal' : 'periodontal',
                            }))
                          }
                          className={`w-full text-left px-3 py-1.5 rounded-md border text-xs font-medium transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                            guessed
                              ? colAIsPulpal
                                ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-100'
                                : guessed === 'periodontal'
                                ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-100'
                                : 'border-[#D4D7DF] dark:border-[#1E3A7A] text-[#475569] dark:text-[#CBD5E1]'
                              : 'border-[#D4D7DF] dark:border-[#1E3A7A] hover:border-[#1B3A8C] dark:hover:border-[#C9A24B] text-[#0B1F4D] dark:text-[#FAF8F3]'
                          }`}
                        >
                          <span>{colAText}</span>
                          {guessed && colAIsPulpal && (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
                          )}
                          {guessed === 'periodontal' && !colAIsPulpal && (
                            <XCircle className="w-3.5 h-3.5 text-rose-600 shrink-0" aria-hidden="true" />
                          )}
                        </button>
                      ) : (
                        <span className="text-[#0B1F4D] dark:text-[#FAF8F3]">{row.pulpal}</span>
                      )}
                    </td>
                    <td className="py-2.5 px-4">
                      {challengeMode ? (
                        <button
                          type="button"
                          onClick={() =>
                            setGuesses((prev) => ({
                              ...prev,
                              [row.id]: !colAIsPulpal ? 'pulpal' : 'periodontal',
                            }))
                          }
                          className={`w-full text-left px-3 py-1.5 rounded-md border text-xs font-medium transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                            guessed
                              ? !colAIsPulpal
                                ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-100'
                                : guessed === 'periodontal'
                                ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-100'
                                : 'border-[#D4D7DF] dark:border-[#1E3A7A] text-[#475569] dark:text-[#CBD5E1]'
                              : 'border-[#D4D7DF] dark:border-[#1E3A7A] hover:border-[#1B3A8C] dark:hover:border-[#C9A24B] text-[#0B1F4D] dark:text-[#FAF8F3]'
                          }`}
                        >
                          <span>{colBText}</span>
                          {guessed && !colAIsPulpal && (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
                          )}
                          {guessed === 'periodontal' && colAIsPulpal && (
                            <XCircle className="w-3.5 h-3.5 text-rose-600 shrink-0" aria-hidden="true" />
                          )}
                        </button>
                      ) : (
                        <span className="text-[#475569] dark:text-[#CBD5E1]">{row.periodontal}</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </SandboxFrame>
  );
};
