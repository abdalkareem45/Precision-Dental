import type { ReactNode } from 'react';

interface SandboxShellProps {
  kind: '3D' | '2D';
  indexNumber: number;
  title: string;
  subtitle: string;
  children: ReactNode;
  pearl?: string;
}

export function SandboxShell({
  kind,
  indexNumber,
  title,
  subtitle,
  children,
  pearl,
}: SandboxShellProps) {
  return (
    <section className="rounded-2xl border border-[#E6E8EC] dark:border-[#1E3A7A] bg-white dark:bg-[#0B1F4D] shadow-sm overflow-hidden">
      <div className="px-4 sm:px-6 py-4 border-b border-[#E6E8EC] dark:border-[#1E3A7A] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider">
            <span
              className={
                kind === '3D'
                  ? 'text-[#1B3A8C] dark:text-[#DFB85E]'
                  : 'text-[#C9A24B]'
              }
            >
              {kind} Interactive Sandbox {indexNumber}
            </span>
            <span aria-hidden="true" className="text-[#C9A24B]">·</span>
            <span className="text-[#4B5873] dark:text-[#A9B8D8] font-medium normal-case tracking-normal">
              {subtitle}
            </span>
          </div>
          <h3 className="text-base sm:text-lg font-bold text-[#0B1F4D] dark:text-[#FAF8F3] mt-0.5">
            {title}
          </h3>
        </div>
      </div>

      <div className="p-4 sm:p-6">{children}</div>

      {pearl && (
        <div className="px-4 sm:px-6 py-3 bg-[#FAF8F3] dark:bg-[#071330] border-t border-[#E6E8EC] dark:border-[#1E3A7A] text-xs sm:text-[13px] text-[#0F1B33] dark:text-[#E2E8F0] leading-relaxed">
          <span className="font-bold text-[#1B3A8C] dark:text-[#DFB85E] mr-1.5">
            Clinical Pearl:
          </span>
          {pearl}
        </div>
      )}
    </section>
  );
}
