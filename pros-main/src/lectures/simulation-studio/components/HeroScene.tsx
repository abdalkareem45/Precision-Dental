import { ArrowRight, Layers } from 'lucide-react';
import { useEffect, useState } from 'react';
import { LectureModule, SceneId } from '../types/prosthodontics';
import { PrecisionLogo } from './PrecisionLogo';
import { sanitizeStudentFacingCopy } from '../../../utils/student-facing-copy';

interface HeroSceneProps {
  lecture: LectureModule;
  activeScene: SceneId;
  onSelectScene: (scene: SceneId) => void;
  onOpenProgress: () => void;
}

export function HeroScene({ lecture, activeScene, onSelectScene, onOpenProgress }: HeroSceneProps) {
  const [focusedLayerId, setFocusedLayerId] = useState<string>(
    lecture.hero.animatedLayers[0]?.id ?? ''
  );

  useEffect(() => {
    setFocusedLayerId(lecture.hero.animatedLayers[0]?.id ?? '');
  }, [lecture.id, lecture.hero.animatedLayers]);

  return (
    <section className="space-y-6" data-active-scene={activeScene}>
      {/* Main Hero Grid */}
      <div className="bg-white in-[.prostho-studio[data-theme=dark]]:bg-[#0B1F4D] border border-[#E6E8EC] in-[.prostho-studio[data-theme=dark]]:border-[#1B3A8C]/50 rounded-xl p-6 sm:p-8 lg:p-10 transition-colors">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left 7 columns: Editorial Headline & Learning Objectives */}
          <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[#0B1F4D] in-[.prostho-studio[data-theme=dark]]:text-[#FAF8F3] leading-tight">
                {sanitizeStudentFacingCopy(lecture.hero.headline)}
              </h2>

              <p className="text-sm sm:text-base text-[#0B1F4D]/80 in-[.prostho-studio[data-theme=dark]]:text-[#E6E8EC]/85 leading-relaxed max-w-2xl">
                {sanitizeStudentFacingCopy(lecture.hero.subheadline)}
              </p>
            </div>

            {/* Key Clinical Metrics Row (Tabular Numerals) */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-[#E6E8EC] in-[.prostho-studio[data-theme=dark]]:border-[#1B3A8C]/40">
              {lecture.hero.keyMetrics.map((metric) => (
                <div key={metric.label} className="pt-3">
                  <div className="text-xs font-medium text-[#0B1F4D]/65 in-[.prostho-studio[data-theme=dark]]:text-[#E6E8EC]/70">
                    {sanitizeStudentFacingCopy(metric.label)}
                  </div>
                  <div className="mt-1 text-lg font-bold text-[#1B3A8C] in-[.prostho-studio[data-theme=dark]]:text-[#C9A24B] font-mono tabular-nums">
                    {sanitizeStudentFacingCopy(metric.value)}
                  </div>
                  {metric.unit && (
                    <div className="text-xs text-[#0B1F4D]/60 in-[.prostho-studio[data-theme=dark]]:text-[#E6E8EC]/65">
                      {sanitizeStudentFacingCopy(metric.unit)}
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => onSelectScene('scene-3')}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white in-[.prostho-studio[data-theme=dark]]:text-[#0B1F4D] bg-[#1B3A8C] in-[.prostho-studio[data-theme=dark]]:bg-[#C9A24B] hover:bg-[#0B1F4D] in-[.prostho-studio[data-theme=dark]]:hover:bg-[#E0BC64] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A24B]"
              >
                <span>Explore clinical models</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onSelectScene('scene-4')}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#0B1F4D] in-[.prostho-studio[data-theme=dark]]:text-[#FAF8F3] bg-[#FAF8F3] in-[.prostho-studio[data-theme=dark]]:bg-[#06112B] hover:bg-[#E6E8EC]/70 in-[.prostho-studio[data-theme=dark]]:hover:bg-[#1B3A8C]/40 border border-[#E6E8EC] in-[.prostho-studio[data-theme=dark]]:border-[#1B3A8C]/50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A24B]"
              >
                <span>Review clinical cases</span>
              </button>
              <button
                type="button"
                onClick={onOpenProgress}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#FAF8F3] border border-[#C9A24B]/45 rounded-lg hover:border-[#C9A24B] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A24B]"
              >
                Study progress
              </button>
            </div>
          </div>

          {/* Right 5 columns: Animated Interactive Brand & Layer Visualization */}
          <div className="lg:col-span-5 bg-[#0B1F4D] in-[.prostho-studio[data-theme=dark]]:bg-[#06112B] text-[#FAF8F3] rounded-xl p-6 border border-[#1B3A8C]/40 flex flex-col justify-between space-y-6">
            <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-4">
              <div className="flex items-center gap-3">
                <PrecisionLogo className="w-11 h-11 shrink-0" />
                <div>
                  <div className="text-sm font-bold tracking-wide text-[#FAF8F3]">
                    PRECISION DENTAL
                  </div>
                  <div className="font-arabic text-base text-[#C9A24B]" lang="ar" dir="rtl">
                    دقة الأسنان
                  </div>
                </div>
              </div>
              <div className="text-right text-xs text-[#E6E8EC]/80 tabular-nums">
                <div>{lecture.estimatedMinutes} min lab</div>
                <div>Clinical Models · Diagnostic Labs</div>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#C9A24B]">
                <Layers className="w-4 h-4" aria-hidden="true" />
                <span>Clinical Anatomy &amp; Pathology</span>
              </div>
              <div className="space-y-2">
                {lecture.hero.animatedLayers.map((layer, idx) => {
                  const isFocused = focusedLayerId === layer.id || (!focusedLayerId && idx === 0);
                  return (
                    <button
                      key={layer.id}
                      type="button"
                      aria-pressed={isFocused}
                      onClick={() => setFocusedLayerId(layer.id)}
                      className={`w-full text-left p-3 rounded-lg border transition-all duration-150 hover:translate-x-[3px] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A24B] ${
                        isFocused
                          ? 'bg-[#1B3A8C] border-[#C9A24B] text-white'
                          : 'bg-white/5 border-white/10 text-[#E6E8EC] hover:bg-white/10'
                      }`}
                    >
                      <div className="text-xs font-semibold">
                        {String(idx + 1).padStart(2, '0')}. {sanitizeStudentFacingCopy(layer.label)}
                      </div>
                      <div className="text-xs text-[#E6E8EC]/80 mt-0.5">{sanitizeStudentFacingCopy(layer.detail)}</div>
                    </button>
                  );
                })}
              </div>
            </div>

          </div>
        </div>
      </div>

      <details className="rounded-xl border border-[#C9A24B]/25 bg-[#071433] p-5 sm:p-6">
        <summary className="cursor-pointer text-sm font-semibold text-[#FAF8F3] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C9A24B]">
          Learning Objectives
        </summary>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-5">
          <div className="space-y-4">
            <h2 className="text-base font-bold text-[#FAF8F3]">Lecture {String(lecture.number).padStart(2, '0')} objectives</h2>
            <ul className="space-y-2.5 text-sm text-[#E6E8EC]">
            {lecture.journeyMap.objectives.map((obj, idx) => (
              <li key={obj} className="flex items-start gap-3">
                <span className="font-mono text-xs font-semibold text-[#1B3A8C] in-[.prostho-studio[data-theme=dark]]:text-[#C9A24B] mt-0.5 tabular-nums">
                  {String(idx + 1).padStart(2, '0')}.
                </span>
                <span>{obj}</span>
              </li>
            ))}
          </ul>
        </div>

          <div className="space-y-4">
          <h2 className="text-base font-bold text-[#FAF8F3]">
            Clinical Competencies
          </h2>
          <ul className="space-y-2 text-sm text-[#E6E8EC]">
            {lecture.journeyMap.competencies.map((comp) => (
              <li
                key={comp}
                className="pb-2 border-b border-[#E6E8EC]/15 last:border-b-0 last:pb-0"
              >
                {comp}
              </li>
            ))}
          </ul>
          <div className="pt-2">
            <div className="text-xs font-semibold text-[#C9A24B]">
              Prerequisites
            </div>
            <div className="mt-1 text-xs text-[#E6E8EC]">
              {lecture.journeyMap.prerequisites.join(' · ')}
            </div>
          </div>
          </div>
        </div>
      </details>
    </section>
  );
}
