import React from 'react';
import { sanitizeStudentFacingCopy } from '../../utils/student-facing-copy';

interface SandboxHeaderProps {
  kind: '3D Sandbox' | '2D Sandbox';
  indexLabel: string;
  title: string;
  subtitle: string;
  children: React.ReactNode;
}

export const SandboxCard: React.FC<SandboxHeaderProps> = ({
  kind,
  indexLabel,
  title,
  subtitle,
  children,
}) => {
  return (
    <section
      className="rounded-xl border border-[#D8DCE6] dark:border-[#1E356B] bg-white dark:bg-[#0B1F4D] shadow-sm overflow-hidden"
      aria-label={`${kind === '3D Sandbox' ? 'Clinical Model' : 'Clinical Lab'} ${indexLabel}: ${sanitizeStudentFacingCopy(title)}`}
    >
      <div className="px-5 py-4 sm:px-6 border-b border-[#E6E8EC] dark:border-[#1A3063] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium text-[#556585] dark:text-[#A5B4D4]">
            <span className="font-semibold text-[#1B3A8C] dark:text-[#E2BE68]">
              {kind === '3D Sandbox' ? 'CLINICAL MODEL' : 'CLINICAL LAB'}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-num">{indexLabel}</span>
          </div>
          <h3 className="mt-1 text-lg sm:text-xl font-bold tracking-tight text-[#0B1F4D] dark:text-[#FAF8F3]">
            {sanitizeStudentFacingCopy(title)}
          </h3>
          <p className="mt-0.5 text-sm text-[#4A5A78] dark:text-[#B8C5E0] max-w-3xl leading-relaxed">
            {sanitizeStudentFacingCopy(subtitle)}
          </p>
        </div>
      </div>
      <div>{children}</div>
    </section>
  );
};
