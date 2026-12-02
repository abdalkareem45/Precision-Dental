import React, { useEffect, useRef } from 'react';
import { X, FileText, Palette } from 'lucide-react';
import { LECTURES_META } from '../data/lecturesMeta';

interface BrandReferenceDrawerProps {
  open: boolean;
  onClose: () => void;
}

const BRAND_IMAGE_PATH =
  './assets/aistudio/ElevenLabs_image_gpt-image-2-5-sunburst_A_brand_guideli_2026-10-13T17_08_46_a60636c3.png';

const BRAND_SWATCHES = [
  { name: 'Royal Blue', hex: '#1B3A8C' },
  { name: 'Deep Navy', hex: '#0B1F4D' },
  { name: 'Precision Gold', hex: '#C9A24B' },
  { name: 'Ivory White', hex: '#FAF8F3' },
  { name: 'Marble Grey', hex: '#E6E8EC' },
];

export const BrandReferenceDrawer: React.FC<BrandReferenceDrawerProps> = ({ open, onClose }) => {
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const prevFocus = document.activeElement as HTMLElement | null;
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      prevFocus?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1F4D]/75 dark:bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="brand-drawer-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl bg-[#FAF8F3] dark:bg-[#0D1B3E] border border-[#D5D9E2] dark:border-[#1E356B] shadow-2xl p-5 sm:p-6 text-[#0B1F4D] dark:text-[#FAF8F3]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#E6E8EC] dark:border-[#1E356B]">
          <div className="flex items-center gap-2">
            <Palette className="w-5 h-5 text-[#C9A24B]" />
            <h2 id="brand-drawer-title" className="text-base sm:text-lg font-bold">
              Precision Dental Brand System &amp; Source Lecture PDFs
            </h2>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close Brand and PDF Reference"
            className="p-1.5 rounded-lg border border-[#D5D9E2] dark:border-[#294485] bg-white dark:bg-[#122350] text-[#0B1F4D] dark:text-[#FAF8F3] hover:bg-[#E6E8EC] dark:hover:bg-[#1B3A8C] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
          <div className="md:col-span-6 space-y-3">
            <img
              src={BRAND_IMAGE_PATH}
              alt="Precision Dental uploaded brand identity board showing Royal Blue, Deep Navy, Precision Gold, Ivory White, and Marble Grey"
              className="w-full rounded-xl border border-[#D5D9E2] dark:border-[#1E356B] bg-white"
            />
            <div className="grid grid-cols-5 gap-2 text-center">
              {BRAND_SWATCHES.map((s) => (
                <div
                  key={s.hex}
                  className="rounded-lg bg-white dark:bg-[#122350] border border-[#D5D9E2] dark:border-[#1E356B] p-1.5"
                >
                  <div
                    className="w-full h-7 rounded border border-black/10 dark:border-white/15"
                    style={{ backgroundColor: s.hex }}
                  />
                  <div className="text-[10px] font-semibold mt-1 leading-tight">{s.name}</div>
                  <div className="font-mono-tabular text-[9px] text-[#475569] dark:text-[#94A3B8]">
                    {s.hex}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="md:col-span-6 space-y-2.5">
            <div className="text-xs font-bold uppercase tracking-wider text-[#1B3A8C] dark:text-[#C9A24B]">
              7 Uploaded Oral Surgery Source PDFs
            </div>
            <p className="text-xs text-[#334155] dark:text-[#CBD5E1]">
              All 14 interactive 3D studios, 28 interactive 2D labs, and clinical quiz items were authored directly from these lecture documents:
            </p>
            <div className="space-y-1.5">
              {LECTURES_META.map((lec) => (
                <a
                  key={lec.id}
                  href={lec.sourcePdfPath}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-white dark:bg-[#122350] border border-[#D5D9E2] dark:border-[#1E356B] hover:border-[#1B3A8C] dark:hover:border-[#C9A24B] text-xs transition-colors"
                >
                  <span className="font-semibold text-[#0B1F4D] dark:text-[#FAF8F3] truncate">
                    {lec.shortTab} — {lec.lecturer}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[#1B3A8C] dark:text-[#C9A24B] font-medium shrink-0">
                    <FileText className="w-3.5 h-3.5" />
                    <span>PDF</span>
                  </span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
