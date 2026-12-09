import { useEffect, useRef, useState } from 'react';
import { BookOpen, Search, X } from 'lucide-react';
import { CURRICULUM_LECTURES } from '../data/curriculum';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectLecture: (id: number) => void;
}

export function SearchModal({ isOpen, onClose, onSelectLecture }: SearchModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) dialog.showModal();
    if (!isOpen && dialog.open) dialog.close();
    if (!isOpen) setSearchTerm('');
  }, [isOpen]);

  const term = searchTerm.toLowerCase().trim();
  const results = CURRICULUM_LECTURES.filter(lecture =>
    !term || [
      lecture.title,
      lecture.subtitle,
      lecture.summary,
      lecture.detail,
      ...lecture.keywords,
      ...lecture.takeaways.flatMap(item => [item.title, item.description]),
    ].some(value => value.toLowerCase().includes(term)),
  );

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="lecture-search-title"
      onClose={onClose}
      className="m-auto max-h-[88dvh] w-[min(94dvw,48rem)] max-w-none overflow-hidden rounded-2xl border border-[#C9A24B]/50 bg-[#FAF8F3] p-0 text-[#0B1F4D] shadow-2xl backdrop:bg-[#0B1F4D]/75 dark:bg-[#102563] dark:text-white"
    >
      <div className="flex items-center gap-3 border-b border-[#E6E8EC] bg-white p-4 dark:border-white/15 dark:bg-[#162E6E]">
        <Search className="h-5 w-5 shrink-0 text-[#1B3A8C] dark:text-[#DFBE72]" aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <label id="lecture-search-title" htmlFor="lecture-search-input" className="sr-only">Search all 25 lectures</label>
          <input
            id="lecture-search-input"
            type="search"
            placeholder="Search lectures, topics, or clinical pearls"
            value={searchTerm}
            onChange={event => setSearchTerm(event.target.value)}
            autoFocus
            className="w-full bg-transparent text-sm font-medium text-[#0B1F4D] placeholder-slate-400 outline-none dark:text-white"
          />
        </div>
        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          aria-label="Close lecture search"
          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-slate-500 hover:bg-[#E6E8EC] focus-visible:outline-2 focus-visible:outline-[#C9A24B] dark:text-white/75 dark:hover:bg-white/10"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <div className="max-h-[68dvh] overflow-y-auto p-4">
        {results.length === 0 ? (
          <p className="py-10 text-center text-sm text-slate-500 dark:text-white/65" role="status">
            No matching topics. Try another search term.
          </p>
        ) : (
          <ul className="space-y-2">
            {results.map(lecture => (
              <li key={lecture.id}>
                <button
                  type="button"
                  onClick={() => {
                    onSelectLecture(lecture.id);
                    dialogRef.current?.close();
                  }}
                  className="group flex min-h-16 w-full items-center gap-3 rounded-xl border border-[#E6E8EC] bg-white p-3.5 text-left shadow-xs transition-colors hover:border-[#C9A24B]/60 hover:bg-[#FAF8F3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A24B] dark:border-white/15 dark:bg-[#162E6E] dark:hover:bg-[#1B3A8C]"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#0B1F4D] text-xs font-bold text-[#DFBE72]">
                    {lecture.id}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-bold text-[#0B1F4D] group-hover:text-[#1B3A8C] dark:text-white">
                      {lecture.title}
                    </span>
                    <span className="mt-1 block line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-white/65">
                      {lecture.summary}
                    </span>
                  </span>
                  <BookOpen className="h-4 w-4 shrink-0 text-[#C9A24B]" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="flex items-center justify-between border-t border-[#E6E8EC] bg-white px-4 py-3 text-xs dark:border-white/15 dark:bg-[#162E6E]">
        <span className="text-slate-500 dark:text-white/65">Search the complete Preventive Dentistry curriculum</span>
        <span className="font-semibold text-[#1B3A8C] dark:text-[#DFBE72]">{results.length} lectures</span>
      </div>
    </dialog>
  );
}
