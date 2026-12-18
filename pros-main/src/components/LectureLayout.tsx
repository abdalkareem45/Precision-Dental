import { useState } from 'react';
import { BookOpen, ChevronDown, ChevronUp } from 'lucide-react';
import { LectureMeta } from '../types/lecture';
import { sanitizeStudentFacingCopy } from '../utils/student-facing-copy';

interface LectureLayoutProps {
  meta: LectureMeta;
  sandboxes3D: React.ReactNode;
  sandboxes2D: React.ReactNode;
  quiz: React.ReactNode;
}

export function LectureLayout({
  meta,
  sandboxes3D,
  sandboxes2D,
  quiz,
}: LectureLayoutProps) {
  const [objectivesOpen, setObjectivesOpen] = useState(false);

  return (
    <div className="space-y-8">
      {/* Compact Clinical Module Header */}
      <header className="rounded-2xl border border-[#D5DBE6] dark:border-[#C9A24B]/25 bg-white dark:bg-[#0D1B3E] p-4 sm:p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
          <div className="space-y-1.5 max-w-3xl">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-semibold text-[#1B3A8C] dark:text-[#D8B259]">
              <span>5TH-YEAR CURRICULUM</span>
              <span aria-hidden="true">•</span>
              <span>PROSTHODONTICS</span>
              <span aria-hidden="true">•</span>
              <span className="font-mono-tabular">LECTURE {String(meta.number).padStart(2, '0')}</span>
            </div>
            <h1 className="text-xl sm:text-2xl lg:text-[26px] font-extrabold tracking-tight text-[#0B1F4D] dark:text-[#FAF8F3]">
              {sanitizeStudentFacingCopy(meta.title)}
            </h1>
            <p className="text-sm text-[#3C4D70] dark:text-[#B9C4DC] leading-relaxed">
              {sanitizeStudentFacingCopy(meta.clinicalFocus)}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setObjectivesOpen((v) => !v)}
              aria-expanded={objectivesOpen}
              className="min-h-[42px] px-3.5 py-2 rounded-xl border border-[#D5DBE6] dark:border-[#C9A24B]/30 bg-[#FAF8F3] dark:bg-[#132552] text-xs font-semibold text-[#0B1F4D] dark:text-[#FAF8F3] inline-flex items-center gap-2 hover:border-[#1B3A8C] dark:hover:border-[#D8B259] cursor-pointer transition-colors"
            >
              <BookOpen className="w-4 h-4 text-[#1B3A8C] dark:text-[#D8B259]" />
              <span>Learning Objectives</span>
              {objectivesOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {objectivesOpen && (
          <div className="mt-4 pt-4 border-t border-[#E6E8EC] dark:border-[#C9A24B]/20">
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs sm:text-sm text-[#3C4D70] dark:text-[#B9C4DC]">
              {meta.learningObjectives.map((obj, idx) => (
                <li key={obj} className="flex items-start gap-2.5">
                  <span className="font-mono-tabular font-bold text-[#1B3A8C] dark:text-[#D8B259] shrink-0">
                    0{idx + 1}.
                  </span>
                  <span>{obj}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </header>

      {/* Section 1: 3D Interactive Sandboxes */}
      <section aria-label="Clinical Anatomy & Prosthodontic Models" className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
              Clinical Anatomy &amp; Prosthodontic Models
            </h2>
            <p className="text-xs sm:text-sm text-[#3C4D70] dark:text-[#B9C4DC]">
              Examine denture anatomy, occlusal relationships, and implant-supported prostheses through guided clinical models.
            </p>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-6">{sandboxes3D}</div>
      </section>

      {/* Section 2: 2D Interactive Sandboxes & Demos */}
      <section aria-label="Clinical Case & Diagnostic Labs" className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
              Clinical Case & Diagnostic Labs
            </h2>
            <p className="text-xs sm:text-sm text-[#3C4D70] dark:text-[#B9C4DC]">
              Explore classification worksheets, jaw-relation calculators, shade selection tools, and clinical decision scenarios.
            </p>
          </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">{sandboxes2D}</div>
      </section>

      {/* Section 3: Knowledge Check */}
      {quiz}

    </div>
  );
}
