import React from 'react';

interface SandboxFrameProps {
  indexLabel: string;
  title: string;
  subtitle: string;
  children: React.ReactNode;
  headerAction?: React.ReactNode;
}

export const SandboxFrame: React.FC<SandboxFrameProps> = ({
  indexLabel,
  title,
  subtitle,
  children,
  headerAction,
}) => {
  return (
    <section className="rounded-xl border border-[#D4D7DF] dark:border-[#1E3A7A] bg-white dark:bg-[#0B1F4D] shadow-sm overflow-hidden">
      <div className="px-5 py-4 border-b border-[#E6E8EC] dark:border-[#162D66] flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#1B3A8C] dark:text-[#C9A24B]">
            <span>{indexLabel}</span>
            <span aria-hidden="true">·</span>
            <span className="text-[#475569] dark:text-[#CBD5E1] font-medium">2D Interactive Lab</span>
          </div>
          <h3 className="text-lg font-bold text-[#0B1F4D] dark:text-[#FAF8F3] mt-0.5 text-balance">
            {title}
          </h3>
          <p className="text-sm text-[#475569] dark:text-[#CBD5E1] mt-0.5">{subtitle}</p>
        </div>
        {headerAction && <div className="shrink-0">{headerAction}</div>}
      </div>
      <div className="p-5">{children}</div>
    </section>
  );
};
