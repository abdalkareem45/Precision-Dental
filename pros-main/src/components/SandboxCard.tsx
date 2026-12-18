import { Layers } from 'lucide-react';
import { sanitizeStudentFacingCopy } from '../utils/student-facing-copy';

interface SandboxCardProps {
  title: string;
  subtitle?: string;
  badgeText?: string;
  children: React.ReactNode;
}

export function SandboxCard({
  title,
  subtitle,
  badgeText = 'CLINICAL LAB',
  children,
}: SandboxCardProps) {
  return (
    <section className="rounded-2xl border border-[#D5DBE6] dark:border-[#C9A24B]/25 bg-white dark:bg-[#0D1B3E] shadow-sm overflow-hidden flex flex-col">
      <div className="px-4 py-3 border-b border-[#E6E8EC] dark:border-[#C9A24B]/20 bg-[#FAF8F3] dark:bg-[#0A1635]">
        <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#1B3A8C] dark:text-[#D8B259]">
          <Layers className="w-3.5 h-3.5 shrink-0" />
          <span>{sanitizeStudentFacingCopy(badgeText)}</span>
        </div>
        <h3 className="text-base font-bold text-[#0B1F4D] dark:text-[#FAF8F3] mt-0.5 leading-snug">
          {sanitizeStudentFacingCopy(title)}
        </h3>
        {subtitle && (
          <p className="text-xs sm:text-sm text-[#3C4D70] dark:text-[#B9C4DC] mt-0.5">
            {sanitizeStudentFacingCopy(subtitle)}
          </p>
        )}
      </div>
      <div className="p-4 flex-1 flex flex-col justify-between gap-3">{children}</div>
    </section>
  );
}
