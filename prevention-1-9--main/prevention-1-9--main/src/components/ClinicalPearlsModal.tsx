import { useEffect, useRef } from 'react';
import { AlertTriangle, ShieldCheck, Sparkles } from 'lucide-react';
import { CURRICULUM_LECTURES } from '../data/curriculum';

interface ClinicalPearlsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectLecture: (id: number) => void;
}

export function ClinicalPearlsModal({ isOpen, onClose, onSelectLecture }: ClinicalPearlsModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) dialog.showModal();
    if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="clinical-pearls-title"
      onClose={onClose}
      className="m-auto max-h-[88dvh] w-[min(94dvw,64rem)] max-w-none overflow-hidden rounded-2xl border border-[#C9A24B]/50 bg-[#FAF8F3] p-0 text-[#0B1F4D] shadow-2xl backdrop:bg-[#0B1F4D]/75 dark:bg-[#102563] dark:text-white"
    >
      <div className="flex items-start justify-between gap-4 border-b border-[#C9A24B]/35 bg-[#0B1F4D] p-4 text-white sm:p-5">
        <div className="flex items-start gap-3">
          <Sparkles className="mt-1 h-5 w-5 shrink-0 text-[#DFBE72]" aria-hidden="true" />
          <div>
            <h2 id="clinical-pearls-title" className="text-sm font-extrabold sm:text-base">
              Clinical Pearls & Golden Rules
            </h2>
            <p className="mt-1 text-xs text-white/75">High-yield guidance from all 25 Preventive Dentistry lectures.</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          className="min-h-11 shrink-0 rounded-lg px-3 text-xs font-semibold hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-[#C9A24B]"
        >
          Close
        </button>
      </div>

      <div className="max-h-[70dvh] space-y-3 overflow-y-auto p-4 sm:p-6">
        {CURRICULUM_LECTURES.map(lecture => (
          <section key={lecture.id} className="rounded-xl border border-[#E6E8EC] bg-white p-4 shadow-xs dark:border-[#C9A24B]/25 dark:bg-[#162E6E]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E6E8EC] pb-3 dark:border-white/10">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#1B3A8C] dark:text-[#DFBE72]">
                  Lecture {String(lecture.id).padStart(2, '0')}
                </p>
                <h3 className="mt-1 text-sm font-bold text-[#0B1F4D] dark:text-white">{lecture.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  onSelectLecture(lecture.id);
                  dialogRef.current?.close();
                }}
                className="min-h-10 rounded-lg px-3 text-xs font-bold text-[#1B3A8C] hover:bg-[#FAF8F3] focus-visible:outline-2 focus-visible:outline-[#C9A24B] dark:text-[#DFBE72] dark:hover:bg-white/10"
              >
                Open Lecture {lecture.id}
              </button>
            </div>

            {lecture.takeaways.length > 0 ? (
              <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {lecture.takeaways.map((pearl, index) => {
                  const Icon = pearl.significance === 'warning' ? AlertTriangle : pearl.significance === 'crucial' ? ShieldCheck : Sparkles;
                  const tone = pearl.significance === 'warning'
                    ? 'border-amber-200 bg-amber-50/80 text-amber-950 dark:border-[#C9A24B]/50 dark:bg-[#0B1F4D] dark:text-[#E6E8EC]'
                    : pearl.significance === 'crucial'
                      ? 'border-blue-200 bg-blue-50/80 text-blue-950 dark:border-[#C9A24B]/35 dark:bg-[#102563] dark:text-[#E6E8EC]'
                      : 'border-[#E6E8EC] bg-[#FAF8F3] text-slate-800 dark:border-white/15 dark:bg-[#102563] dark:text-[#E6E8EC]';
                  return (
                    <li key={`${pearl.title}-${index}`} className={`rounded-lg border p-3 text-xs ${tone}`}>
                      <p className="flex items-center gap-1.5 font-bold dark:text-white">
                        <Icon className="h-3.5 w-3.5 shrink-0 text-[#1B3A8C] dark:text-[#C9A24B]" aria-hidden="true" />
                        {pearl.title}
                      </p>
                      <p className="mt-1.5 text-[11px] leading-relaxed opacity-90">{pearl.description}</p>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="mt-3 text-xs text-slate-600 dark:text-white/65">{lecture.summary}</p>
            )}
          </section>
        ))}
      </div>
    </dialog>
  );
}
