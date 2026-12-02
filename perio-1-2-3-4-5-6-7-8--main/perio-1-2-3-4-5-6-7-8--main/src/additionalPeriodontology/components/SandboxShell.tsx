import type { ReactNode } from 'react';
import { Box, Layers } from 'lucide-react';

interface SandboxShellProps {
  id: string;
  kind: '3D Sandbox' | '2D Sandbox';
  indexLabel: string;
  title: string;
  subtitle: string;
  learningPoint: string;
  children: ReactNode;
}

export function SandboxShell({
  id,
  kind,
  indexLabel,
  title,
  subtitle,
  learningPoint,
  children,
}: SandboxShellProps) {
  const is3D = kind === '3D Sandbox';

  return (
    <section
      id={id}
      className="bg-white border border-[#D8DDE6] rounded-xl overflow-hidden shadow-[0_1px_2px_rgba(11,31,77,0.04)]"
    >
      <div className="px-5 py-4 sm:px-6 border-b border-[#E6E8EC] bg-[#FAF8F3]/70 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs font-medium text-[#1B3A8C]">
            <span className="inline-flex items-center gap-1.5 font-semibold">
              {is3D ? <Box className="w-3.5 h-3.5 text-[#C9A24B]" /> : <Layers className="w-3.5 h-3.5 text-[#1B3A8C]" />}
              {kind}
            </span>
            <span aria-hidden="true" className="text-[#94A0B8]">·</span>
            <span className="font-mono tabular-nums text-[#52607A]">{indexLabel}</span>
          </div>
          <h3 className="mt-1 text-lg sm:text-xl font-bold text-[#0B1F4D] tracking-tight text-balance">
            {title}
          </h3>
          <p className="mt-0.5 text-sm text-[#4A5568] leading-relaxed max-w-3xl">
            {subtitle}
          </p>
        </div>

        <div className="sm:max-w-xs shrink-0 text-xs text-[#374151] bg-white border border-[#E6E8EC] rounded-lg px-3.5 py-2.5">
          <span className="block font-semibold text-[#0B1F4D] mb-0.5">Clinical Focus</span>
          <span className="leading-snug block text-[#4A5568]">{learningPoint}</span>
        </div>
      </div>

      <div className="p-4 sm:p-6">{children}</div>
    </section>
  );
}
