import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ThreeViewport } from '../../components/three/ThreeViewport';
import { createDentalMaterials } from '../../components/three/dentalMaterials';
import { createArchRidgeGeometry, createToothCrownGroup } from '../../components/three/dentalGeometry';
import { CameraPreset, ThemeMode } from '../../types/lecture';

type PosteriorMode =
  | 'normal-class1'
  | 'class2-buccal-wax'
  | 'class2-palatal-wax'
  | 'class3-nonanatomical'
  | 'class3-interchange';

interface CrossArchInterchange3DProps {
  theme: ThemeMode;
}

const PRESETS: CameraPreset[] = [
  { id: 'three-quarter', label: '3/4 Occlusal', position: [6.2, 4.2, 6.8], target: [0, 0, -0.4] },
  { id: 'coronal-slice', label: 'Posterior View', position: [0, 1.5, -8.5], target: [0, 0.2, -0.5] },
  { id: 'top-arch', label: 'Top Arch', position: [0, 9.8, 0.4], target: [0, 0, -0.3] },
];

const MODE_INFO: Record<PosteriorMode, { title: string; detail: string }> = {
  'normal-class1': {
    title: 'Class I Posterior Intercuspation',
    detail: 'Upper & lower posterior teeth sit centered over their respective ridge crests with normal buccal overlap.',
  },
  'class2-buccal-wax': {
    title: 'Class II Wider Upper Arch — Option 2(a)',
    detail:
      'Lower posteriors stay on crest; upper posteriors set to occlude with lower, then buccal contours built in tooth-colored acrylic for cheek support.',
  },
  'class2-palatal-wax': {
    title: 'Class II Wider Upper Arch — Option 2(b)',
    detail:
      'Upper posteriors set for esthetics; lower stays on crest; functional occlusal contact built on the palatal aspect of upper teeth in tooth-colored acrylic.',
  },
  'class3-nonanatomical': {
    title: 'Class III Wider Lower Arch — Nonanatomical Teeth',
    detail:
      'Cuspless nonanatomical posterior teeth stay centered on their respective ridge crests, giving buccolingual freedom without cusp interference.',
  },
  'class3-interchange': {
    title: 'Class III Wider Lower Arch — Cross-Arch Interchange',
    detail:
      'Upper teeth placed on lower arch & lower teeth on upper arch crossed left-to-right (UR↔LL, UL↔LR); 1st premolar eliminated (2nd PM, 1st M, 2nd M remain).',
  },
};

export const CrossArchInterchange3D: React.FC<CrossArchInterchange3DProps> = ({ theme }) => {
  const [mode, setMode] = useState<PosteriorMode>('class3-interchange');
  const [excessiveUpperBuccal, setExcessiveUpperBuccal] = useState<boolean>(false);
  const [presetId, setPresetId] = useState<string>('three-quarter');

  const stateRef = useRef({ mode, excessiveUpperBuccal });
  stateRef.current = { mode, excessiveUpperBuccal };
  const requestRenderRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    requestRenderRef.current?.();
  }, [mode, excessiveUpperBuccal]);

  const onMountScene = ({
    scene,
    requestRender,
  }: {
    scene: THREE.Scene;
    requestRender: () => void;
  }) => {
    requestRenderRef.current = requestRender;
    const mats = createDentalMaterials();

    const root = new THREE.Group();
    scene.add(root);

    // Lower Ridge & Denture Base
    const lowerRidge = new THREE.Mesh(
      createArchRidgeGeometry({ width: 2.75, depth: 3.1, ridgeHeight: 0.55, ridgeWidth: 0.65 }),
      mats.acrylicBase
    );
    lowerRidge.position.y = -1.15;
    root.add(lowerRidge);

    // Upper Ridge & Palate
    const upperRidge = new THREE.Mesh(
      createArchRidgeGeometry({ width: 2.45, depth: 2.85, ridgeHeight: 0.55, ridgeWidth: 0.6 }),
      mats.acrylicBaseTranslucent
    );
    upperRidge.rotation.x = Math.PI;
    upperRidge.position.y = 1.45;
    root.add(upperRidge);

    // Midline Fracture Stress Highlight Line on Upper Denture
    const fractureMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    const fractureLine = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.25, 2.8), fractureMat);
    fractureLine.position.set(0, 1.35, -0.2);
    fractureLine.visible = false;
    root.add(fractureLine);

    // Color-coded tooth materials for cross-arch interchange clarity
    const urOriginMat = mats.enamelTooth.clone();
    urOriginMat.color.setHex(0x93c5fd); // Soft sky blue = originally Upper Right
    const ulOriginMat = mats.enamelTooth.clone();
    ulOriginMat.color.setHex(0xfde68a); // Soft gold = originally Upper Left
    const llOriginMat = mats.enamelTooth.clone();
    llOriginMat.color.setHex(0xa7f3d0); // Soft mint = originally Lower Left
    const lrOriginMat = mats.enamelTooth.clone();
    lrOriginMat.color.setHex(0xfecaca); // Soft coral = originally Lower Right

    const teethContainer = new THREE.Group();
    root.add(teethContainer);

    const buildTeethForMode = (m: PosteriorMode, forceBuccal: boolean) => {
      while (teethContainer.children.length > 0) {
        teethContainer.remove(teethContainer.children[0]);
      }

      const zPositions = [0.25, -0.35, -1.0, -1.68]; // 1PM, 2PM, 1M, 2M
      const isInterchange = m === 'class3-interchange';
      const isCuspless = m === 'class3-nonanatomical' || m === 'class2-buccal-wax' || m === 'class2-palatal-wax';

      const upperBaseX =
        m === 'class2-buccal-wax'
          ? 2.25
          : m === 'class2-palatal-wax'
          ? 2.78
          : m === 'class3-interchange' || m === 'class3-nonanatomical'
          ? forceBuccal
            ? 2.85
            : 2.15
          : 2.38;

      const lowerBaseX =
        m === 'class2-buccal-wax' || m === 'class2-palatal-wax'
          ? 2.08
          : m === 'class3-interchange' || m === 'class3-nonanatomical'
          ? 2.68
          : 2.34;

      // Upper Posterior Teeth
      [-1, 1].forEach((side) => {
        zPositions.forEach((z, idx) => {
          // In Cross-Arch Interchange, 1st Premolar (idx === 0) is eliminated from smaller upper arch!
          if (isInterchange && idx === 0) return;

          const tMat = isInterchange
            ? side === 1
              ? llOriginMat // Lower Left placed on Upper Right
              : lrOriginMat // Lower Right placed on Upper Left
            : mats.enamelTooth;

          const tooth = createToothCrownGroup({
            type: idx < 2 ? 'premolar' : 'molar',
            width: idx < 2 ? 0.36 : 0.46,
            height: 0.56,
            depth: idx < 2 ? 0.44 : 0.54,
            material: tMat,
            cuspless: isCuspless,
          });
          tooth.rotation.x = Math.PI;
          tooth.position.set(side * (upperBaseX - (3 - idx) * 0.12), 0.92, z);
          teethContainer.add(tooth);

          // Option 2a Buccal Contour Acrylic Build-up
          if (m === 'class2-buccal-wax') {
            const wax = new THREE.Mesh(
              new THREE.BoxGeometry(0.32, 0.45, idx < 2 ? 0.42 : 0.52),
              mats.enamelTooth
            );
            wax.position.set(side * (upperBaseX + 0.32 - (3 - idx) * 0.12), 0.72, z);
            teethContainer.add(wax);
          }
          // Option 2b Palatal Contact Acrylic Build-up
          if (m === 'class2-palatal-wax') {
            const wax = new THREE.Mesh(
              new THREE.BoxGeometry(0.45, 0.42, idx < 2 ? 0.42 : 0.52),
              mats.precisionGold
            );
            wax.position.set(side * (upperBaseX - 0.36 - (3 - idx) * 0.12), 0.52, z);
            teethContainer.add(wax);
          }
        });
      });

      // Lower Posterior Teeth
      [-1, 1].forEach((side) => {
        zPositions.forEach((z, idx) => {
          const tMat = isInterchange
            ? side === 1
              ? ulOriginMat // Upper Left placed on Lower Right
              : urOriginMat // Upper Right placed on Lower Left
            : mats.enamelTooth;

          const tooth = createToothCrownGroup({
            type: idx < 2 ? 'premolar' : 'molar',
            width: idx < 2 ? 0.36 : 0.46,
            height: 0.56,
            depth: idx < 2 ? 0.44 : 0.54,
            material: tMat,
            cuspless: isCuspless,
          });
          tooth.position.set(side * (lowerBaseX - (3 - idx) * 0.12), -0.62, z);
          teethContainer.add(tooth);
        });
      });

      fractureLine.visible = forceBuccal && (m === 'class3-nonanatomical' || m === 'class3-interchange');
    };

    buildTeethForMode(stateRef.current.mode, stateRef.current.excessiveUpperBuccal);
    let lastMode = stateRef.current.mode;
    let lastForce = stateRef.current.excessiveUpperBuccal;

    return {
      onFrame: () => {
        const s = stateRef.current;
        if (s.mode !== lastMode || s.excessiveUpperBuccal !== lastForce) {
          lastMode = s.mode;
          lastForce = s.excessiveUpperBuccal;
          buildTeethForMode(s.mode, s.excessiveUpperBuccal);
        }
        return false;
      },
      onDispose: () => {
        mats.dispose();
        fractureMat.dispose();
        urOriginMat.dispose();
        ulOriginMat.dispose();
        llOriginMat.dispose();
        lrOriginMat.dispose();
      },
    };
  };

  return (
    <ThreeViewport
      theme={theme}
      presets={PRESETS}
      activePresetId={presetId}
      onSelectPreset={setPresetId}
      onMountScene={onMountScene}
      topLeftOverlay={
        <div className="space-y-1">
          <div className="text-xs font-semibold text-[#1B3A8C] dark:text-[#E2BE68]">
            {MODE_INFO[mode].title}
          </div>
          <p className="text-[11px] leading-snug text-[#4A5A78] dark:text-[#B8C5E0]">
            {MODE_INFO[mode].detail}
          </p>
          {mode === 'class3-interchange' && (
            <p className="text-[10px] font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">
              Color Legend: Blue=UR→LL · Gold=UL→LR · Mint=LL→UR · Coral=LR→UL (1st PM removed)
            </p>
          )}
        </div>
      }
      dockContent={
        <div className="space-y-2.5">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'normal-class1', label: 'Class I Normal' },
                { id: 'class2-buccal-wax', label: 'Class II: Buccal Contour (2a)' },
                { id: 'class2-palatal-wax', label: 'Class II: Palatal Contact (2b)' },
                { id: 'class3-nonanatomical', label: 'Class III: Nonanatomical' },
                { id: 'class3-interchange', label: 'Class III: Cross-Arch Interchange' },
              ] as { id: PosteriorMode; label: string }[]
            ).map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => setMode(btn.id)}
                className={`min-h-[38px] px-3 py-1.5 text-xs font-semibold rounded-md border transition-colors whitespace-nowrap cursor-pointer ${
                  mode === btn.id
                    ? 'bg-[#1B3A8C] text-white border-[#1B3A8C] dark:bg-[#C9A24B] dark:text-[#0B1F4D] dark:border-[#C9A24B]'
                    : 'bg-[#FAF8F3] dark:bg-[#081533] text-[#0B1F4D] dark:text-[#FAF8F3] border-[#D8DCE6] dark:border-[#243E7D]'
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>

          {(mode === 'class3-nonanatomical' || mode === 'class3-interchange') && (
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[#E6E8EC] dark:border-[#1E356B]">
              <span className="text-xs text-[#4A5A78] dark:text-[#B8C5E0]">
                Test clinical pitfall: placing upper posteriors too far buccally risks midline fracture of the upper denture.
              </span>
              <button
                type="button"
                onClick={() => setExcessiveUpperBuccal((v) => !v)}
                className={`min-h-[36px] px-3 py-1 text-xs font-semibold rounded-md border transition-colors cursor-pointer ${
                  excessiveUpperBuccal
                    ? 'bg-rose-700 text-white border-rose-700'
                    : 'bg-[#FAF8F3] dark:bg-[#081533] border-[#D8DCE6] dark:border-[#243E7D]'
                }`}
              >
                {excessiveUpperBuccal ? 'Midline Fracture Risk: Active' : 'Simulate Excessive Buccal Upper'}
              </button>
            </div>
          )}
        </div>
      }
    />
  );
};
