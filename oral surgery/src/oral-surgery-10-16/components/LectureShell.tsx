import React, { useState } from 'react';
import { Box, Layers, GraduationCap, AlertCircle } from 'lucide-react';
import { LectureMeta } from '../types/lecture';
import { QuizPanel } from './QuizPanel';

interface LectureShellProps {
  lecture: LectureMeta;
  renderLabs: (section: 'all' | '3d' | '2d') => React.ReactNode;
}

type StudioSection = 'all' | '3d' | '2d' | 'quiz';

export const LectureShell: React.FC<LectureShellProps> = ({
  lecture,
  renderLabs,
}) => {
  const [section, setSection] = useState<StudioSection>('all');

  return (
    <div className="space-y-8">
      {/* Lecture Hero Summary Banner */}
      <section className="rounded-xl border border-[#D4D8E2] dark:border-[#1E3368] bg-white dark:bg-[#0B1B42] p-5 sm:p-7">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
          <div className="space-y-2.5 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#1B3A8C] dark:text-[#DFB860]">
              <span>Oral & Maxillofacial Surgery</span>
              <span aria-hidden="true">·</span>
              <span>Lecture {lecture.number}</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#475569] dark:text-[#94A3B8]">{lecture.lecturer}</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0B1F4D] dark:text-white tracking-tight text-balance">
              {lecture.title}
            </h1>
            <p className="text-sm sm:text-base text-[#334155] dark:text-[#CBD5E1] leading-relaxed">
              {lecture.subtitle}
            </p>
          </div>

          {/* Interactive Studio Filter Controls */}
          <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-lg bg-[#FAF8F3] dark:bg-[#071330] border border-[#E6E8EC] dark:border-[#1B3166] self-start shrink-0">
            <button
              type="button"
              onClick={() => setSection('all')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                section === 'all'
                  ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#061029]'
                  : 'text-[#0B1F4D] dark:text-[#CBD5E1] hover:bg-[#E6E8EC] dark:hover:bg-[#13295E]'
              }`}
            >
              All Labs ({lecture.sandboxes3dCount + lecture.sandboxes2dCount})
            </button>
            <button
              type="button"
              onClick={() => setSection('3d')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                section === '3d'
                  ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#061029]'
                  : 'text-[#0B1F4D] dark:text-[#CBD5E1] hover:bg-[#E6E8EC] dark:hover:bg-[#13295E]'
              }`}
            >
              <Box className="w-3.5 h-3.5" />
              <span>3D Sandboxes ({lecture.sandboxes3dCount})</span>
            </button>
            <button
              type="button"
              onClick={() => setSection('2d')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                section === '2d'
                  ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#061029]'
                  : 'text-[#0B1F4D] dark:text-[#CBD5E1] hover:bg-[#E6E8EC] dark:hover:bg-[#13295E]'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>2D Labs ({lecture.sandboxes2dCount})</span>
            </button>
            <button
              type="button"
              onClick={() => setSection('quiz')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                section === 'quiz'
                  ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#061029]'
                  : 'text-[#0B1F4D] dark:text-[#CBD5E1] hover:bg-[#E6E8EC] dark:hover:bg-[#13295E]'
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5" />
              <span>Quiz ({lecture.quiz.length})</span>
            </button>
          </div>
        </div>

        {/* Learning Objectives Strip */}
        <div className="mt-5 pt-4 border-t border-[#E6E8EC] dark:border-[#1B3166]">
          <div className="text-xs font-semibold text-[#0B1F4D] dark:text-[#DFB860] mb-2">
            Core Visual Learning Objectives
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {lecture.objectives.map((obj, idx) => (
              <div
                key={obj}
                className="rounded-lg border border-[#E6E8EC] dark:border-[#1B3166] bg-[#FAF8F3] dark:bg-[#071330] px-3 py-2 text-xs text-[#334155] dark:text-[#CBD5E1] leading-snug"
              >
                <span className="font-mono-tabular font-semibold text-[#1B3A8C] dark:text-[#C9A24B] mr-1.5">
                  0{idx + 1}.
                </span>
                {obj}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Filtered 3D & 2D Interactive Sandboxes */}
      {section !== 'quiz' && renderLabs(section)}

      {/* Knowledge Check */}
      {(section === 'all' || section === 'quiz') && (
        <QuizPanel lectureNumber={lecture.number} questions={lecture.quiz} />
      )}

      {/* Educational Disclaimer */}
      <footer className="rounded-lg border border-[#E6E8EC] dark:border-[#1B3166] bg-[#FAF8F3] dark:bg-[#081536] px-4 py-3 flex items-start gap-2.5 text-xs text-[#475569] dark:text-[#94A3B8]">
        <AlertCircle className="w-4 h-4 text-[#C9A24B] shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          Educational simulation model built from the supplied Oral & Maxillofacial Surgery lecture notes. Simplified 3D geometries and schematic timelines illustrate core surgical concepts and are not clinically validated for patient-specific diagnosis or dosing.
        </p>
      </footer>
    </div>
  );
};
