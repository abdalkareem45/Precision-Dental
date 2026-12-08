import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ThreeViewport, type CameraPreset, type ThreeSceneContext } from '../dental3d/ThreeViewport';
import {
  createDentalMaterials,
  createSculptedCrownGeometry,
  createToothRootGroup,
} from '../dental3d/toothGeometry';
import { SandboxShell } from '../SandboxShell';
import type { ThemeMode } from '../../types/lecture';

const PRESETS: CameraPreset[] = [
  { id: 'iso', label: 'Isometric', position: [2.8, 1.5, 4.4], target: [0, -0.2, 0] },
  { id: 'buccal', label: 'Buccal', position: [0, 0.3, 5.2], target: [0, -0.2, 0] },
  { id: 'apical', label: 'Root Depth', position: [3.2, -1.0, 3.6], target: [0, -0.5, 0] },
];

interface Props {
  theme: ThemeMode;
}

export const CrownRootRatio3DSandbox: React.FC<Props> = ({ theme }) => {
  // Bone loss slider: 0 = optimal 2:3 ratio; 0.45 = 1:1 ratio; 0.85 = unfavorable >1:1
  const [boneDropMm, setBoneDropMm] = useState<number>(0);
  const [reducedOpposingForce, setReducedOpposingForce] = useState<boolean>(false);

  // Total tooth length 25 units (say anatomical crown = 10 mm, anatomical root = 15 mm -> 2:3 at 0 bone loss)
  const clinicalCrownMm = 10 + boneDropMm;
  const embeddedRootMm = Math.max(3, 15 - boneDropMm);
  const ratioVal = clinicalCrownMm / embeddedRootMm;

  const stateRef = useRef({
    boneDropMm,
    currentBoneY: 0,
  });
  stateRef.current.boneDropMm = boneDropMm;

  const refs = useRef<{
    ctx: ThreeSceneContext;
    boneSocket: THREE.Mesh;
    gingivaCollar: THREE.Mesh;
    crestRing: THREE.Mesh;
  } | null>(null);

  useEffect(() => {
    refs.current?.ctx.requestRender();
  }, [boneDropMm, reducedOpposingForce]);

  const handleInitScene = (ctx: ThreeSceneContext) => {
    const mats = createDentalMaterials(ctx.isSoftwareGl);
    const { rootGroup } = ctx;

    // Anatomical tooth: crown top +1.25, cervical line 0, root apex -1.9
    const root = createToothRootGroup('elliptic', mats.rootCementum);
    const crown = new THREE.Mesh(createSculptedCrownGeometry(1.14, 1.25, 1.06), mats.enamel);
    crown.castShadow = true;
    rootGroup.add(root, crown);

    // Adjustable Alveolar Bone & Gingiva Collar
    const boneSocket = new THREE.Mesh(
      new THREE.CylinderGeometry(1.15, 1.08, 2.0, 32),
      mats.alveolarBone
    );
    boneSocket.position.set(0, -1.0, 0);
    boneSocket.renderOrder = 5;

    const gingivaCollar = new THREE.Mesh(
      new THREE.CylinderGeometry(1.18, 1.16, 0.25, 32),
      mats.gingiva
    );
    gingivaCollar.position.set(0, 0.05, 0);

    const crestRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.62, 0.035, 10, 32),
      mats.highlightRoyal
    );
    crestRing.rotation.x = Math.PI / 2;
    crestRing.position.set(0, 0, 0);

    rootGroup.add(boneSocket, gingivaCollar, crestRing);
    refs.current = { ctx, boneSocket, gingivaCollar, crestRing };

    return () => {
      refs.current = null;
    };
  };

  const handleUpdateScene = (ctx: ThreeSceneContext, _elapsed: number, delta: number) => {
    const r = refs.current;
    if (!r) return;
    // Map boneDropMm (0..7) to scene Y drop (0..-0.95)
    const targetDropY = -(stateRef.current.boneDropMm / 7) * 0.95;
    const nextY = THREE.MathUtils.damp(stateRef.current.currentBoneY, targetDropY, 9, delta);
    stateRef.current.currentBoneY = nextY;

    r.boneSocket.position.y = -1.0 + nextY;
    r.gingivaCollar.position.y = 0.05 + nextY;
    r.crestRing.position.y = nextY;

    if (Math.abs(targetDropY - nextY) > 0.002) {
      ctx.requestRender();
    }
  };

  let statusLabel = 'Optimum (≤ 2:3 Ratio)';
  let statusColor = 'text-emerald-700 dark:text-emerald-400';
  let statusDetail =
    'A 2:3 crown-to-root ratio provides ideal periodontal bone anchorage for an FPD abutment.';

  if (ratioVal > 0.72 && ratioVal <= 1.05) {
    if (reducedOpposingForce) {
      statusLabel = 'Minimum Acceptable (≈ 1:1 with Reduced Load)';
      statusColor = 'text-amber-700 dark:text-amber-400';
      statusDetail =
        'A 1:1 ratio is the minimum acceptable threshold and may be adequate because opposing dentition is mobile, periodontally involved, or artificial teeth (reduced occlusal stress).';
    } else {
      statusLabel = 'Borderline (Approaching 1:1 Minimum)';
      statusColor = 'text-amber-700 dark:text-amber-400';
      statusDetail =
        '1:1 is the minimum acceptable ratio; against healthy natural opposing teeth, evaluate multiple abutments to reduce stress.';
    }
  } else if (ratioVal > 1.05) {
    statusLabel = 'Unfavorable (> 1:1 Ratio)';
    statusColor = 'text-rose-700 dark:text-rose-400';
    statusDetail =
      'Clinical crown length exceeds embedded root length in alveolar bone, creating excessive leverage and high abutment failure risk.';
  }

  return (
    <SandboxShell
      indexLabel="Lab 3.2"
      modeLabel="3D Interactive Sandbox"
      title="Crown-to-Root Ratio & Alveolar Bone Crest Simulator"
      subtitle="Adjust alveolar bone height to measure the linear ratio between tooth occlusal to the bone crest (crown) and tooth embedded in bone (root)."
      footerNote="Source: Lecture 3, p. 6 (Crown-Root Ratio: 2:3 Optimum vs. 1:1 Minimum Acceptable)."
      stage={
        <ThreeViewport
          theme={theme}
          presets={PRESETS}
          initialPresetId="iso"
          titleBadge={`Crown:Root Ratio ${ratioVal.toFixed(2)} : 1`}
          onInitScene={handleInitScene}
          onUpdateScene={handleUpdateScene}
          triggerRenderKey={`${boneDropMm}-${reducedOpposingForce}`}
        />
      }
      controls={
        <div className="flex flex-col justify-between h-full gap-4">
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="p-2.5 rounded-lg bg-[#FAF8F3] dark:bg-[#08132B] border border-[#E6E8EC] dark:border-[#1E3361]">
                <div className="text-[11px] text-[#5A6782] dark:text-[#9CB0D9]">Crown</div>
                <div className="text-base font-bold font-mono-tabular text-[#0B1F4D] dark:text-[#F5F3EE]">
                  {clinicalCrownMm.toFixed(1)} mm
                </div>
              </div>
              <div className="p-2.5 rounded-lg bg-[#FAF8F3] dark:bg-[#08132B] border border-[#E6E8EC] dark:border-[#1E3361]">
                <div className="text-[11px] text-[#5A6782] dark:text-[#9CB0D9]">Root in Bone</div>
                <div className="text-base font-bold font-mono-tabular text-[#0B1F4D] dark:text-[#F5F3EE]">
                  {embeddedRootMm.toFixed(1)} mm
                </div>
              </div>
              <div className="p-2.5 rounded-lg bg-[#FAF8F3] dark:bg-[#08132B] border border-[#E6E8EC] dark:border-[#1E3361]">
                <div className="text-[11px] text-[#5A6782] dark:text-[#9CB0D9]">Ratio</div>
                <div className="text-base font-bold font-mono-tabular text-[#1B3A8C] dark:text-[#E6C675]">
                  {ratioVal.toFixed(2)}:1
                </div>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs font-semibold text-[#0B1F4D] dark:text-[#E9EDF5] mb-1">
                <label htmlFor="l3-bone-drop">Alveolar Bone Loss</label>
                <span className="font-mono-tabular text-[#1B3A8C] dark:text-[#E6C675]">
                  {boneDropMm.toFixed(1)} mm
                </span>
              </div>
              <input
                id="l3-bone-drop"
                type="range"
                min={0}
                max={6.5}
                step={0.1}
                value={boneDropMm}
                onChange={(e) => setBoneDropMm(parseFloat(e.target.value))}
                className="pd-slider"
              />
              <div className="flex justify-between text-[11px] text-[#5A6782] dark:text-[#9CB0D9] mt-1">
                <button
                  type="button"
                  onClick={() => setBoneDropMm(0)}
                  className="underline cursor-pointer"
                >
                  2:3 Optimum (0 mm)
                </button>
                <button
                  type="button"
                  onClick={() => setBoneDropMm(2.5)}
                  className="underline cursor-pointer"
                >
                  1:1 Minimum (2.5 mm)
                </button>
                <button
                  type="button"
                  onClick={() => setBoneDropMm(5.0)}
                  className="underline cursor-pointer"
                >
                  Unfavorable (5.0 mm)
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setReducedOpposingForce((v) => !v)}
              className={`w-full min-h-[42px] px-3 py-2 rounded-lg text-xs font-semibold text-left border transition-colors cursor-pointer ${
                reducedOpposingForce
                  ? 'border-[#1B3A8C] bg-[#1B3A8C]/10 text-[#1B3A8C] dark:border-[#C9A24B] dark:bg-[#C9A24B]/15 dark:text-[#E6C675]'
                  : 'border-[#DCE1EA] bg-[#FAF8F3] text-[#0B1F4D] dark:border-[#243B6E] dark:bg-[#132347] dark:text-[#DDE5F7]'
              }`}
            >
              Opposing Arch:{' '}
              {reducedOpposingForce
                ? 'Artificial / Mobile / Periodontally Involved (Reduced Force)'
                : 'Healthy Natural Dentition (Full Force)'}
            </button>
          </div>

          <div className="p-3.5 rounded-lg bg-[#FAF8F3] dark:bg-[#08132B] border border-[#E6E8EC] dark:border-[#1E3361] space-y-1">
            <div className={`text-xs font-bold ${statusColor}`}>{statusLabel}</div>
            <p className="text-xs sm:text-sm text-[#0B1F4D] dark:text-[#E5EAF5] leading-relaxed">
              {statusDetail}
            </p>
          </div>
        </div>
      }
    />
  );
};
