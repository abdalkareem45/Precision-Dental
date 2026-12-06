import React from 'react';
import { ShieldAlert } from 'lucide-react';

interface ClinicalDisclaimerProps {
  sourceRef: string;
}

export const ClinicalDisclaimer: React.FC<ClinicalDisclaimerProps> = ({ sourceRef }) => {
  return (
    <aside
      aria-label="Educational use disclaimer and source reference"
      className="rounded-2xl border border-[#E6E8EC] dark:border-[#1E3A7A] bg-[#FAF8F3]/90 dark:bg-[#09183D]/80 px-4 py-3 text-xs text-[#0B1F4D]/80 dark:text-[#E6E8EC]/80 flex items-start gap-3"
    >
      <ShieldAlert className="w-4 h-4 text-[#C9A24B] shrink-0 mt-0.5" />
      <div className="space-y-1">
        <p>
          <strong className="text-[#0B1F4D] dark:text-[#FAF8F3]">Educational Model Notice:</strong>{' '}
          Interactive 3D anatomical views, healing curves, and biomechanical sandboxes are
          simplified instructional models based solely on the supplied lecture materials. Quiz
          scores verify recall only and do not establish clinical competence or replace qualified
          clinical supervision.
        </p>
        <p className="text-[11px] text-[#1B3A8C] dark:text-[#C9A24B] font-medium">
          Primary Lecture Source: {sourceRef}
        </p>
      </div>
    </aside>
  );
};
