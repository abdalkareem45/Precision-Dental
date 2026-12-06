import { useState } from 'react';
import { SandboxFrame, SegmentedBar } from './components/SandboxPrimitives';

interface Props {
  onInteract: (sandboxId: string) => void;
}

export function Lec05Sandboxes({ onInteract }: Props) {
  const [diascopyPressed, setDiascopyPressed] = useState(false);
  const [variant, setVariant] = useState<'varicosity' | 'purpura' | 'fordyce' | 'fissured'>('varicosity');
  const [gingivaWidth, setGingivaWidth] = useState(2.2);
  const [salivaType, setSalivaType] = useState<'serous' | 'frothy' | 'ropy'>('serous');
  const [examZone, setExamZone] = useState<'pericoronitis' | 'buccal' | 'labial'>('pericoronitis');

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      {/* 1. Glass-Slide Diascopy & Normal Variant Lab */}
      <SandboxFrame
        indexLabel="1 of 4"
        title="Glass-Slide Diascopy & Normal Variant Differentiator"
        objectiveHint="Press virtual glass slide onto lesion to test intravascular blanching vs non-blanching or ectopic sebaceous glands"
        onReset={() => {
          setDiascopyPressed(false);
          setVariant('varicosity');
        }}
      >
        <SegmentedBar
          options={[
            { id: 'varicosity', label: 'Sublingual Varicosity' },
            { id: 'purpura', label: 'Extravasated Purpura' },
            { id: 'fordyce', label: 'Fordyce Granules' },
            { id: 'fissured', label: 'Fissured Tongue' },
          ]}
          value={variant}
          onChange={(id) => {
            setVariant(id as typeof variant);
            onInteract('lec5-2d-1');
          }}
        />
        <div className="flex flex-wrap items-center gap-4 rounded-xl bg-[#FAF8F3] dark:bg-[#13254D] p-3.5 border border-[#E6E8EC] dark:border-[#243B6B]">
          <div className="relative w-24 h-20 rounded-xl bg-[#D9737D] flex items-center justify-center overflow-hidden shrink-0">
            <div
              className="w-10 h-6 rounded-full transition-all"
              style={{
                backgroundColor:
                  variant === 'fordyce'
                    ? '#F3E5AB'
                    : variant === 'fissured'
                      ? '#9C3B48'
                      : diascopyPressed && variant === 'varicosity'
                        ? '#E8B3B8'
                        : variant === 'varicosity'
                          ? '#2A56A8'
                          : '#7C1D35',
              }}
            />
            {diascopyPressed && (
              <div className="absolute inset-2 border-2 border-white/80 bg-white/25 rounded-md pointer-events-none" />
            )}
          </div>
          <div className="flex-1 min-w-[180px] space-y-2">
            <button
              type="button"
              onClick={() => {
                setDiascopyPressed((v) => !v);
                onInteract('lec5-2d-1');
              }}
              className="min-h-[36px] px-3 py-1.5 rounded-lg bg-[#1B3A8C] text-white text-xs font-semibold cursor-pointer"
            >
              {diascopyPressed ? 'Release Glass Slide' : 'Press Glass Slide (Diascopy)'}
            </button>
            <p className="text-xs text-[#0B1F4D] dark:text-[#FAF8F3]">
              {variant === 'varicosity' &&
                (diascopyPressed
                  ? 'BLANCHES! Vascular lumen empties under compression — confirms benign varicosity/hemangioma.'
                  : 'Tortuous blue-purple ventral tongue veins; apply glass slide to verify blanching.')}
              {variant === 'purpura' && 'DOES NOT BLANCH: Blood lies outside vessels (petechiae/ecchymosis/hematoma).'}
              {variant === 'fordyce' && '1–3 mm yellow-beige ectopic sebaceous glands on buccal mucosa/upper lip; normal variant.'}
              {variant === 'fissured' && 'Deep dorsal grooves (2–5% population); often coexists with geographic tongue (1–3%).'}
            </p>
          </div>
        </div>
      </SandboxFrame>

      {/* 2. Attached Gingiva (<1 mm) & Hard Palate Inspector */}
      <SandboxFrame
        indexLabel="2 of 4"
        title="Attached Gingiva (<1 mm Referral Gauge) & Palate Lesions"
        objectiveHint="Adjust attached gingiva width around tooth collar to evaluate mucogingival adequacy"
        onReset={() => setGingivaWidth(2.2)}
      >
        <label className="flex flex-col gap-1">
          <div className="flex justify-between text-xs font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">
            <span>Measured Width of Attached Gingiva</span>
            <span className={`font-mono-num ${gingivaWidth < 1 ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-700 dark:text-emerald-400'}`}>
              {gingivaWidth.toFixed(1)} mm
            </span>
          </div>
          <input
            type="range"
            min={0.2}
            max={4.5}
            step={0.1}
            value={gingivaWidth}
            onChange={(e) => {
              setGingivaWidth(Number(e.target.value));
              onInteract('lec5-2d-2');
            }}
            className="w-full accent-[#1B3A8C] dark:accent-[#C9A24B] cursor-pointer"
          />
        </label>
        <div className="rounded-xl bg-[#FAF8F3] dark:bg-[#13254D] p-3.5 border border-[#E6E8EC] dark:border-[#243B6B] text-xs space-y-1.5">
          <div className={`font-bold ${gingivaWidth < 1 ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-700 dark:text-emerald-400'}`}>
            {gingivaWidth < 1
              ? 'ALERT (<1 mm): Inadequate attached gingiva + frenum pull risk — refer to periodontist.'
              : 'Adequate Zone (≥1 mm): Supports gingival margin stability against functional trauma.'}
          </div>
          <p className="text-[#0B1F4D]/80 dark:text-[#E6E8EC]/80">
            Palate Checks: Incisive papilla, midpalatine raphe, rugae, maxillary tuberosities, torus palatinus, thermal burn, lead pencil tattoo & papillary hyperplasia.
          </p>
        </div>
      </SandboxFrame>

      {/* 3. Salivary Consistency & Gauze Flow Test */}
      <SandboxFrame
        indexLabel="3 of 4"
        title="Salivary Consistency & Wharton/Stensen Gauze Test"
        objectiveHint="Dry the floor of mouth with gauze and inspect ductal output quality"
        onReset={() => setSalivaType('serous')}
      >
        <SegmentedBar
          options={[
            { id: 'serous', label: 'Clear Watery (Normal)' },
            { id: 'frothy', label: 'Frothy / Bubbly' },
            { id: 'ropy', label: 'Thick / Ropy (Xerostomia)' },
          ]}
          value={salivaType}
          onChange={(id) => {
            setSalivaType(id as typeof salivaType);
            onInteract('lec5-2d-3');
          }}
        />
        <div className="rounded-xl bg-[#FAF8F3] dark:bg-[#13254D] p-3.5 border border-[#E6E8EC] dark:border-[#243B6B] text-xs text-[#0B1F4D] dark:text-[#FAF8F3]">
          {salivaType === 'serous' && 'Clear watery pooling within seconds after gauze drying & parotid/submandibular milking indicates healthy flow.'}
          {salivaType === 'frothy' && 'Frothy pooling along floor of mouth suggests early salivary hypofunction or altered mucin/serous balance.'}
          {salivaType === 'ropy' && 'Thick, stringy, ropy saliva indicates marked xerostomia (medication, radiation, Sjögren) raising caries & candidiasis risk.'}
        </div>
      </SandboxFrame>

      {/* 4. Pericoronitis & Buccal/Labial Bidigital Workflow */}
      <SandboxFrame
        indexLabel="4 of 4"
        title="Buccal/Labial Bidigital Exam & Retromolar Pericoronitis"
        objectiveHint="Inspect systematic soft-tissue retraction sequences across mucosa, frena, and 3rd molar flaps"
        onReset={() => setExamZone('pericoronitis')}
      >
        <SegmentedBar
          options={[
            { id: 'pericoronitis', label: 'Retromolar Pericoronitis' },
            { id: 'buccal', label: 'Buccal Bidigital' },
            { id: 'labial', label: 'Labial & Frena' },
          ]}
          value={examZone}
          onChange={(id) => {
            setExamZone(id as typeof examZone);
            onInteract('lec5-2d-4');
          }}
        />
        <div className="rounded-xl bg-[#FAF8F3] dark:bg-[#13254D] p-3.5 border border-[#E6E8EC] dark:border-[#243B6B] text-xs text-[#0B1F4D] dark:text-[#FAF8F3]">
          {examZone === 'pericoronitis' && 'Inspect retromolar pad around partially erupted mandibular 3rd molars for inflamed operculum, debris trapping, and opposing cusp trauma.'}
          {examZone === 'buccal' && 'Combine indirect/direct mirror retraction with bidigital thumb–index palpation for linea alba, morsicatio buccarum, leukoedema, and deep nodules.'}
          {examZone === 'labial' && 'Evert upper and lower lips gently to inspect minor salivary glands, labial frena, angular cheilitis, and mucous extravasation mucoceles.'}
        </div>
      </SandboxFrame>
    </div>
  );
}
