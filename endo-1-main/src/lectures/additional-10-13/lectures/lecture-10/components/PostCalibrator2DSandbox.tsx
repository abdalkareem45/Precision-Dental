import React, { useState } from 'react';
import { CheckCircle2, AlertTriangle } from 'lucide-react';
import { SandboxFrame } from '../../../components/shared/SandboxFrame';

export const PostCalibrator2DSandbox: React.FC = () => {
  const [rootLengthMm, setRootLengthMm] = useState<number>(16);
  const [postDepthMm, setPostDepthMm] = useState<number>(11);
  const [canalCurveDeg, setCanalCurveDeg] = useState<number>(0);
  const [extraWideningMm, setExtraWideningMm] = useState<number>(0);

  const apicalGpMm = Math.max(0, Number((rootLengthMm - postDepthMm).toFixed(1)));
  const postRatioPct = Math.round((postDepthMm / rootLengthMm) * 100);
  const threeQuarterMm = Number((rootLengthMm * 0.75).toFixed(1));

  const ruleApicalSealOk = apicalGpMm >= 5.0;
  const ruleAdequateRetention = postDepthMm >= rootLengthMm * 0.5;
  const ruleLengthOk = ruleApicalSealOk && ruleAdequateRetention;
  const ruleStraightOk = canalCurveDeg <= 10 || postDepthMm <= rootLengthMm * 0.65;
  const ruleWidthOk = extraWideningMm === 0;

  const allSafe = ruleLengthOk && ruleStraightOk && ruleWidthOk;

  // Map mm to SVG coordinates (root from y=60 to y=260 => 200px total)
  const pxPerMm = 200 / rootLengthMm;
  const postEndY = 60 + postDepthMm * pxPerMm;
  const gpHeight = Math.max(0, 260 - postEndY);

  return (
    <SandboxFrame
      indexLabel="Sandbox 10.2"
      title="Clinical Post Dimension & Apical Gutta-Percha Calibrator"
      subtitle="Verify the 3 clinical guidelines: preserve 5 mm apical gutta-percha (or 3/4 root length), stay in the straight canal, and avoid extra widening."
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Live 2D Radiographic Ruler */}
        <div className="lg:col-span-5 flex justify-center bg-[#06112A] rounded-xl p-4 border border-[#1E3A7A]">
          <svg
            viewBox="0 0 320 295"
            className="w-full max-w-[300px] h-auto"
            role="img"
            aria-label="2D Radiographic Post Length and Apical Seal Diagram"
          >
            {/* Alveolar Bone Background */}
            <rect x="16" y="75" width="288" height="205" rx="8" fill="#0B1F4D" opacity="0.65" />
            <line x1="16" y1="75" x2="304" y2="75" stroke="#C9A24B" strokeDasharray="4 4" strokeWidth="1.5" />
            <text x="22" y="69" fill="#C9A24B" fontSize="10" fontWeight="600">Crestal Bone</text>

            {/* Root Outline with optional apical curvature */}
            <path
              d={`M 98 60 L 188 60 L ${163 + canalCurveDeg * 0.6} 260 Q 143 272 ${123 + canalCurveDeg * 0.6} 260 Z`}
              fill="#CBD5E1"
              fillOpacity="0.24"
              stroke="#E6E8EC"
              strokeWidth="2"
            />

            {/* Prepared Canal Space */}
            <path
              d={`M ${135 - extraWideningMm * 5} 60 L ${151 + extraWideningMm * 5} 60 L ${147 + canalCurveDeg * 0.4} 260 L ${139 + canalCurveDeg * 0.4} 260 Z`}
              fill="#06112A"
            />

            {/* Post Body */}
            <rect
              x={136 - extraWideningMm * 4}
              y={24}
              width={14 + extraWideningMm * 8}
              height={Math.max(10, postEndY - 24)}
              rx="3"
              fill={allSafe ? '#C9A24B' : '#EF4444'}
            />

            {/* Remaining Apical Gutta-Percha */}
            <rect
              x={139}
              y={postEndY}
              width={8}
              height={gpHeight}
              rx="2"
              fill="#FB7185"
            />

            {/* Dimension Callouts */}
            <line x1="210" y1="60" x2="210" y2={postEndY} stroke="#38BDF8" strokeWidth="2" />
            <text x="218" y={Math.max(78, (60 + postEndY) / 2 + 4)} fill="#38BDF8" fontSize="11" fontWeight="700">
              Post {postDepthMm}mm
            </text>

            <line x1="210" y1={postEndY} x2="210" y2="260" stroke={ruleApicalSealOk ? '#10B981' : '#EF4444'} strokeWidth="2.5" />
            <text
              x="218"
              y={Math.min(258, Math.max(postEndY + 14, postEndY + gpHeight / 2 + 4))}
              fill={ruleApicalSealOk ? '#10B981' : '#EF4444'}
              fontSize="11"
              fontWeight="700"
            >
              GP {apicalGpMm}mm
            </text>

            {/* 5 mm safe threshold marker */}
            <line
              x1="94"
              y1={260 - 5 * pxPerMm}
              x2="192"
              y2={260 - 5 * pxPerMm}
              stroke="#10B981"
              strokeDasharray="3 3"
              strokeWidth="1.5"
            />
            <text x="22" y={263 - 5 * pxPerMm} fill="#10B981" fontSize="10" fontWeight="600">
              5mm GP limit
            </text>
          </svg>
        </div>

        {/* Sliders & Clinical Rule Verification */}
        <div className="lg:col-span-7 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block text-xs font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">
              <div className="flex justify-between mb-1">
                <span>Root Length</span>
                <span className="font-mono-tabular text-[#1B3A8C] dark:text-[#C9A24B]">{rootLengthMm} mm</span>
              </div>
              <input
                type="range"
                min={12}
                max={20}
                step={1}
                value={rootLengthMm}
                onChange={(e) => {
                  const nextRoot = Number(e.target.value);
                  setRootLengthMm(nextRoot);
                  if (postDepthMm > nextRoot - 1) {
                    setPostDepthMm(Math.max(4, nextRoot - 5));
                  }
                }}
                className="w-full accent-[#1B3A8C] dark:accent-[#C9A24B]"
              />
            </label>

            <label className="block text-xs font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">
              <div className="flex justify-between mb-1">
                <span>Post Insertion Depth</span>
                <span className="font-mono-tabular text-[#1B3A8C] dark:text-[#C9A24B]">
                  {postDepthMm} mm ({postRatioPct}%)
                </span>
              </div>
              <input
                type="range"
                min={4}
                max={rootLengthMm - 1}
                step={0.5}
                value={postDepthMm}
                onChange={(e) => setPostDepthMm(Number(e.target.value))}
                className="w-full accent-[#1B3A8C] dark:accent-[#C9A24B]"
              />
            </label>

            <label className="block text-xs font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">
              <div className="flex justify-between mb-1">
                <span>Apical Canal Curvature</span>
                <span className="font-mono-tabular text-[#1B3A8C] dark:text-[#C9A24B]">{canalCurveDeg}°</span>
              </div>
              <input
                type="range"
                min={0}
                max={30}
                step={5}
                value={canalCurveDeg}
                onChange={(e) => setCanalCurveDeg(Number(e.target.value))}
                className="w-full accent-[#1B3A8C] dark:accent-[#C9A24B]"
              />
            </label>

            <label className="block text-xs font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">
              <div className="flex justify-between mb-1">
                <span>Extra Canal Widening</span>
                <span className="font-mono-tabular text-[#1B3A8C] dark:text-[#C9A24B]">+{extraWideningMm.toFixed(1)} mm</span>
              </div>
              <input
                type="range"
                min={0}
                max={1.5}
                step={0.3}
                value={extraWideningMm}
                onChange={(e) => setExtraWideningMm(Number(e.target.value))}
                className="w-full accent-[#1B3A8C] dark:accent-[#C9A24B]"
              />
            </label>
          </div>

          <div className="space-y-2.5">
            {[
              {
                ok: ruleLengthOk,
                title: 'Rule 1 · Apical Gutta-Percha & 3/4 Root Length',
                desc: !ruleApicalSealOk
                  ? `Only ${apicalGpMm} mm gutta-percha left! Keep at least 5 mm apical seal to prevent leakage.`
                  : !ruleAdequateRetention
                  ? `${apicalGpMm} mm GP preserved, but post (${postRatioPct}%) is shorter than half the root (3/4 target = ${threeQuarterMm} mm) — lengthen post for core retention.`
                  : `${apicalGpMm} mm apical gutta-percha remains (≥ 5 mm seal preserved; 3/4 target = ${threeQuarterMm} mm).`,
              },
              {
                ok: ruleStraightOk,
                title: 'Rule 2 · Confined to Straight Part of Canal',
                desc: ruleStraightOk
                  ? 'Post remains inside the straight coronal/middle canal segment.'
                  : 'Curved root with deep post risks strip perforation—stop post coronal to curvature.',
              },
              {
                ok: ruleWidthOk,
                title: 'Rule 3 · Width Matches Treated Canal (No Extra Widening)',
                desc: ruleWidthOk
                  ? 'Post width matches existing canal preparation, conserving root dentin thickness.'
                  : 'Over-enlarging canal width weakens radicular dentin and predisposes to vertical fracture.',
              },
            ].map((rule) => (
              <div
                key={rule.title}
                className={`p-3 rounded-lg border flex items-start gap-2.5 text-xs ${
                  rule.ok
                    ? 'border-emerald-300 bg-emerald-50/70 text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950/35 dark:text-emerald-100'
                    : 'border-rose-300 bg-rose-50/70 text-rose-950 dark:border-rose-800 dark:bg-rose-950/35 dark:text-rose-100'
                }`}
              >
                {rule.ok ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                ) : (
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" aria-hidden="true" />
                )}
                <div>
                  <div className="font-bold">{rule.title}</div>
                  <div className="mt-0.5 opacity-90">{rule.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </SandboxFrame>
  );
};
