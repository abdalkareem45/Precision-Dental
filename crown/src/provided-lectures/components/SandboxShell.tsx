import React from 'react';

interface SandboxShellProps {
  indexLabel: string;
  modeLabel: '3D Interactive Sandbox' | '2D Interactive Sandbox';
  title: string;
  subtitle: string;
  stage: React.ReactNode;
  controls: React.ReactNode;
  footerNote?: string;
}

export const SandboxShell: React.FC<SandboxShellProps> = ({
  indexLabel,
  modeLabel,
  title,
  subtitle,
  stage,
  controls,
  footerNote,
}) => {
  return (
    <section
      aria-label={title}
      className="rounded-xl border border-[#D9DDE4] dark:border-[#1D315C] bg-white dark:bg-[#0D1A38] overflow-hidden transition-colors"
    >
      {/* Clean unboxed editorial header */}
      <div className="px-5 py-4 sm:px-6 sm:py-5 border-b border-[#E6E8EC] dark:border-[#1B2E56]">
        <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#5A6782] dark:text-[#9CB0D9]">
          <span className="font-mono-tabular text-[#1B3A8C] dark:text-[#D6B25E]">
            {indexLabel}
          </span>
          <span aria-hidden="true">·</span>
          <span>{modeLabel}</span>
        </div>
        <h3 className="mt-1 text-lg sm:text-xl font-bold tracking-tight text-[#0B1F4D] dark:text-[#F5F3EE]">
          {title}
        </h3>
        <p className="mt-1 text-sm text-[#4A556E] dark:text-[#B8C4DD] leading-relaxed max-w-3xl">
          {subtitle}
        </p>
      </div>

      {/* Two-zone interactive sandbox: Stage (left/top) + Control & Concept Deck (right/bottom) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 xl:col-span-8 p-4 sm:p-5 bg-[#FAF8F3] dark:bg-[#081228] flex flex-col justify-between min-w-0">
          {stage}
        </div>
        <div className="lg:col-span-5 xl:col-span-4 p-4 sm:p-5 border-t lg:border-t-0 lg:border-l border-[#E6E8EC] dark:border-[#1B2E56] flex flex-col justify-between gap-4 min-w-0 bg-white dark:bg-[#0D1A38]">
          {controls}
        </div>
      </div>

      {footerNote && (
        <div className="px-5 py-3 border-t border-[#E6E8EC] dark:border-[#1B2E56] bg-[#F5F6F9] dark:bg-[#0A152F] text-xs text-[#55617A] dark:text-[#98A9CE]">
          {footerNote}
        </div>
      )}
    </section>
  );
};
