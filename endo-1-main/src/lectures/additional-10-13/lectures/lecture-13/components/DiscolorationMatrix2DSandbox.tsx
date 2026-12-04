import React, { useState } from 'react';
import { SandboxFrame } from '../../../components/shared/SandboxFrame';
import { DISCOLORATION_ENTRIES, type DiscolorationCategory } from '../data/lecture13Data';

const CATEGORY_TABS: { id: 'all' | DiscolorationCategory; label: string }[] = [
  { id: 'all', label: 'All 4 Causes' },
  { id: 'patient', label: '1. Patient Related' },
  { id: 'tooth', label: '2. Tooth / Systemic' },
  { id: 'drug', label: '3. Drug Related' },
  { id: 'dentist', label: '4. Dentist Related' },
];

export const DiscolorationMatrix2DSandbox: React.FC = () => {
  const [cat, setCat] = useState<'all' | DiscolorationCategory>('all');
  const [selectedId, setSelectedId] = useState<string>(DISCOLORATION_ENTRIES[0].id);

  const filtered =
    cat === 'all' ? DISCOLORATION_ENTRIES : DISCOLORATION_ENTRIES.filter((e) => e.category === cat);
  const selected = DISCOLORATION_ENTRIES.find((e) => e.id === selectedId) ?? filtered[0];

  return (
    <SandboxFrame
      indexLabel="Sandbox 13.2"
      title="Tooth Discoloration Etiology Swatch & Prognosis Matrix"
      subtitle="Filter across the 4 discoloration classifications and inspect optical tooth appearance, mechanism, and whether bleaching or restorative therapy is indicated."
    >
      <div className="space-y-4">
        <div className="flex flex-wrap gap-1.5">
          {CATEGORY_TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setCat(t.id);
                const firstMatch =
                  t.id === 'all'
                    ? DISCOLORATION_ENTRIES[0]
                    : DISCOLORATION_ENTRIES.find((e) => e.category === t.id);
                if (firstMatch) setSelectedId(firstMatch.id);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                cat === t.id
                  ? 'bg-[#1B3A8C] text-[#FAF8F3] dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                  : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132963] dark:text-[#E6E8EC]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Interactive Swatch Grid */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {filtered.map((entry) => {
              const active = entry.id === selected.id;
              return (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => setSelectedId(entry.id)}
                  className={`text-left p-3 rounded-lg border transition-colors flex items-center gap-3 cursor-pointer ${
                    active
                      ? 'border-[#1B3A8C] bg-[#1B3A8C]/8 dark:border-[#C9A24B] dark:bg-[#C9A24B]/15'
                      : 'border-[#D4D7DF] dark:border-[#1E3A7A] bg-[#FAF8F3] dark:bg-[#08173A] hover:border-[#1B3A8C]'
                  }`}
                >
                  <div
                    className="w-10 h-10 rounded-md border border-black/15 shrink-0"
                    style={{
                      background: entry.secondaryHex
                        ? `linear-gradient(135deg, ${entry.swatchHex} 55%, ${entry.secondaryHex} 100%)`
                        : entry.swatchHex,
                    }}
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#0B1F4D] dark:text-[#FAF8F3] truncate">
                      {entry.name}
                    </div>
                    <div className="text-[11px] text-[#475569] dark:text-[#CBD5E1]">
                      Prognosis: {entry.bleachPrognosis}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Detailed Inspector */}
          <div className="lg:col-span-5 rounded-xl border border-[#E6E8EC] dark:border-[#162D66] bg-[#FAF8F3] dark:bg-[#08173A] p-4 space-y-3 text-xs">
            <div className="flex items-center gap-3">
              <div
                className="w-12 h-12 rounded-lg border border-black/20 shrink-0"
                style={{
                  background: selected.secondaryHex
                    ? `linear-gradient(135deg, ${selected.swatchHex} 55%, ${selected.secondaryHex} 100%)`
                    : selected.swatchHex,
                }}
                aria-hidden="true"
              />
              <div>
                <h4 className="text-sm font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
                  {selected.name}
                </h4>
                <span className="font-semibold text-[#1B3A8C] dark:text-[#C9A24B]">
                  Bleaching Response: {selected.bleachPrognosis}
                </span>
              </div>
            </div>

            <div>
              <strong className="text-[#0B1F4D] dark:text-[#FAF8F3] block mb-0.5">Pathophysiology</strong>
              <p className="text-[#475569] dark:text-[#CBD5E1] leading-relaxed">{selected.mechanism}</p>
            </div>

            <div>
              <strong className="text-[#0B1F4D] dark:text-[#FAF8F3] block mb-0.5">Recommended Management</strong>
              <p className="text-[#475569] dark:text-[#CBD5E1] leading-relaxed">{selected.treatmentNote}</p>
            </div>
          </div>
        </div>
      </div>
    </SandboxFrame>
  );
};
