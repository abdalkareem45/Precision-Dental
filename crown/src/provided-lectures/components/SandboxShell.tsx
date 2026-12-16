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
}) => {
  const clinicalTitle = title.replace(/\s+(?:Explorer|Visualizer|Simulator|Calculator|Builder|Guide)$/i, '');
  return (
    <section
      aria-label={title}
      data-lab-card
      data-lab-mode={modeLabel.startsWith('3D') ? 'clinical-topic' : 'clinical-case'}
      className="lab-card mx-auto w-full max-w-[1200px] rounded-xl border border-[#D9DDE4] dark:border-[#1D315C] bg-white dark:bg-[#0D1A38] overflow-hidden transition-colors"
    >
      <div className="px-5 py-4 sm:px-6 sm:py-5 border-b border-[#E6E8EC] dark:border-[#1B2E56]">
        <p className="m-0 text-xs font-bold tracking-[0.12em] text-[#C9A24B]">
          {indexLabel.toUpperCase()} • CLINICAL {clinicalTitle.toUpperCase()} EXPLORER
        </p>
        <h3 className="mt-1 text-lg sm:text-xl font-bold tracking-tight text-[#0B1F4D] dark:text-[#F5F3EE]">
          {title}
        </h3>
        <p className="mt-1 text-sm text-[#4A556E] dark:text-[#B8C4DD] leading-relaxed max-w-3xl">
          {subtitle}
        </p>
      </div>

      <div data-lab-card-body className="lab-card-body grid grid-cols-1 items-stretch">
        <div data-lab-stage className="p-4 sm:p-5 bg-[#FAF8F3] dark:bg-[#081228] flex flex-col justify-between min-w-0">
          {stage}
        </div>
        <div data-lab-controls className="p-4 sm:p-5 border-t lg:border-t-0 lg:border-l border-[#E6E8EC] dark:border-[#1B2E56] flex flex-col justify-between gap-4 min-w-0 bg-white dark:bg-[#0D1A38]">
          {controls}
        </div>
      </div>
    </section>
  );
};
