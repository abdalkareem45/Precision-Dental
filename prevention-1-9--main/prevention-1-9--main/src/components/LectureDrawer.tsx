import { useEffect, useRef } from 'react';
import { CURRICULUM_LECTURES } from '../data/curriculum';

interface LectureDrawerProps {
  isOpen: boolean;
  activeLectureId: number;
  onClose: () => void;
  onSelectLecture: (id: number) => void;
}

export function LectureDrawer({ isOpen, activeLectureId, onClose, onSelectLecture }: LectureDrawerProps) {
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
      id="lecture-drawer"
      aria-labelledby="lecture-drawer-title"
      onClose={onClose}
      className="m-auto max-h-[88dvh] w-[min(94dvw,56rem)] max-w-none rounded-2xl border border-[#C9A24B]/50 bg-[#FAF8F3] p-0 text-[#0B1F4D] shadow-2xl backdrop:bg-[#0B1F4D]/75 dark:bg-[#102563] dark:text-white"
    >
      <div className="flex items-start justify-between gap-4 border-b border-[#C9A24B]/35 bg-[#0B1F4D] p-5 text-white">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#DFBE72]">Preventive Dentistry</p>
          <h2 id="lecture-drawer-title" className="mt-1 text-xl font-extrabold">Choose a lecture</h2>
          <p className="mt-1 text-xs text-white/75">All 25 lectures, with direct access to every topic.</p>
        </div>
        <button type="button" onClick={() => dialogRef.current?.close()} className="min-h-11 rounded-lg px-3 text-sm font-semibold hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-[#C9A24B]">
          Close
        </button>
      </div>
      <div className="grid max-h-[68dvh] grid-cols-1 gap-2 overflow-y-auto p-4 sm:grid-cols-2 lg:grid-cols-3">
        {CURRICULUM_LECTURES.map(lecture => {
          const active = lecture.id === activeLectureId;
          return (
            <button
              key={lecture.id}
              type="button"
              aria-current={active ? 'page' : undefined}
              onClick={() => {
                onSelectLecture(lecture.id);
                dialogRef.current?.close();
              }}
              className={`min-h-20 rounded-xl border p-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A24B] ${
                active
                  ? 'border-[#C9A24B] bg-[#0B1F4D] text-white'
                  : 'border-[#0B1F4D]/15 bg-white hover:border-[#C9A24B] dark:border-white/15 dark:bg-[#162E6E] dark:hover:border-[#C9A24B]'
              }`}
            >
              <span className={`font-mono-tabular text-[11px] font-bold ${active ? 'text-[#DFBE72]' : 'text-[#1B3A8C] dark:text-[#DFBE72]'}`}>
                LECTURE {String(lecture.id).padStart(2, '0')}
              </span>
              <span className="mt-1 block text-sm font-bold leading-snug">{lecture.title}</span>
            </button>
          );
        })}
      </div>
    </dialog>
  );
}
