import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ThreeViewport } from '../../components/three/ThreeViewport';
import { createDentalMaterials } from '../../components/three/dentalMaterials';
import { createArchRidgeGeometry } from '../../components/three/dentalGeometry';
import { CameraPreset, ThemeMode } from '../../types/lecture';

type SkeletalClass = 'I' | 'II' | 'III';

interface ResorptionVectors3DProps {
  theme: ThemeMode;
}

const PRESETS: CameraPreset[] = [
  { id: 'three-quarter', label: '3/4 View', position: [5.8, 4.4, 7.6], target: [0, 0.2, 0] },
  { id: 'coronal', label: 'Coronal 80°', position: [0, 1.4, 9.2], target: [0, 0.2, -0.4] },
  { id: 'sagittal', label: 'Sagittal', position: [9.4, 1.4, 0.2], target: [0, 0.2, 0.4] },
  { id: 'occlusal', label: 'Occlusal', position: [0, 10.2, 0.6], target: [0, 0, 0] },
];

export const ResorptionVectors3D: React.FC<ResorptionVectors3DProps> = ({ theme }) => {
  const [resorptionPct, setResorptionPct] = useState<number>(20);
  const [skeletalClass, setSkeletalClass] = useState<SkeletalClass>('I');
  const [showNeutralZone, setShowNeutralZone] = useState<boolean>(true);
  const [presetId, setPresetId] = useState<string>('three-quarter');

  const stateRef = useRef({
    resorptionPct: 20,
    skeletalClass: 'I' as SkeletalClass,
    showNeutralZone: true,
  });
  stateRef.current = { resorptionPct, skeletalClass, showNeutralZone };
  const requestRenderRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    requestRenderRef.current?.();
  }, [resorptionPct, skeletalClass, showNeutralZone]);

  // Interalveolar crest angle shifts from 80° baseline toward steeper/reverse crossbite as mandible widens and maxilla narrows
  const interalveolarAngleDeg = Math.round(80 - (resorptionPct / 100) * 18);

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

    // Horizontal reference plane
    const planeMat = new THREE.MeshBasicMaterial({
      color: 0x1b3a8c,
      transparent: true,
      opacity: 0.14,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const horizPlane = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 6.2), planeMat);
    horizPlane.rotation.x = -Math.PI / 2;
    horizPlane.position.y = 0.05;
    root.add(horizPlane);

    // Maxillary ridge (resorbs upward + inward = centripetal)
    const maxGroup = new THREE.Group();
    const maxGeo = createArchRidgeGeometry({
      width: 2.55,
      depth: 2.95,
      ridgeHeight: 0.65,
      ridgeWidth: 0.6,
    });
    const maxRidge = new THREE.Mesh(maxGeo, mats.corticalBone);
    maxRidge.rotation.x = Math.PI;
    maxRidge.position.y = 1.65;
    maxRidge.castShadow = true;
    maxGroup.add(maxRidge);
    root.add(maxGroup);

    // Mandibular ridge (resorbs downward + outward = centrifugal)
    const mandGroup = new THREE.Group();
    const mandGeo = createArchRidgeGeometry({
      width: 2.68,
      depth: 3.1,
      ridgeHeight: 0.72,
      ridgeWidth: 0.62,
    });
    const mandRidge = new THREE.Mesh(mandGeo, mats.trabecularBone);
    mandRidge.position.y = -1.35;
    mandRidge.castShadow = true;
    mandGroup.add(mandRidge);
    root.add(mandGroup);

    // Left & Right Interalveolar Crest Lines connecting mandibular crest to maxillary crest
    const lineMat = new THREE.LineBasicMaterial({ color: 0xc9a24b });
    const leftLineGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-2.3, -0.65, -0.45),
      new THREE.Vector3(-2.0, 1.0, -0.45),
    ]);
    const rightLineGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(2.3, -0.65, -0.45),
      new THREE.Vector3(2.0, 1.0, -0.45),
    ]);
    const leftLine = new THREE.Line(leftLineGeo, lineMat);
    const rightLine = new THREE.Line(rightLineGeo, lineMat);
    root.add(leftLine, rightLine);

    // Centripetal (Maxilla) and Centrifugal (Mandible) directional arrows
    const maxArrows: THREE.ArrowHelper[] = [];
    const mandArrows: THREE.ArrowHelper[] = [];
    [-1, 1].forEach((side) => {
      const aMax = new THREE.ArrowHelper(
        new THREE.Vector3(-side * 0.65, 0.75, 0).normalize(),
        new THREE.Vector3(side * 2.25, 0.95, -0.45),
        1.1,
        0x1b3a8c,
        0.24,
        0.14
      );
      root.add(aMax);
      maxArrows.push(aMax);

      const aMand = new THREE.ArrowHelper(
        new THREE.Vector3(side * 0.65, -0.75, 0).normalize(),
        new THREE.Vector3(side * 2.25, -0.55, -0.45),
        1.1,
        0xd97706,
        0.24,
        0.14
      );
      root.add(aMand);
      mandArrows.push(aMand);
    });

    // Translucent Neutral Zone Corridor (cheek/lip vs tongue force equilibrium)
    const nzGeo = createArchRidgeGeometry({
      width: 2.6,
      depth: 3.0,
      ridgeHeight: 1.5,
      ridgeWidth: 0.45,
    });
    const nzMat = new THREE.MeshBasicMaterial({
      color: 0x3b82f6,
      transparent: true,
      opacity: 0.2,
      depthWrite: false,
    });
    const nzMesh = new THREE.Mesh(nzGeo, nzMat);
    nzMesh.position.y = -0.55;
    root.add(nzMesh);

    let currT = 0.2;

    return {
      onFrame: (dt: number) => {
        const s = stateRef.current;
        const targetT = s.resorptionPct / 100;
        const prev = currT;
        currT = THREE.MathUtils.damp(currT, targetT, 8, dt);

        // Maxilla shrinks inward (X, Z) and moves upward (+Y) -> centripetal
        const maxScaleXZ = 1.0 - currT * 0.24;
        const maxLiftY = currT * 0.45;
        maxGroup.scale.set(maxScaleXZ, 1 - currT * 0.3, maxScaleXZ);
        maxGroup.position.y = maxLiftY;

        // Mandible widens outward (X, Z) and drops downward (-Y) -> centrifugal
        const mandScaleXZ = 1.0 + currT * 0.16;
        const mandDropY = -currT * 0.42;
        mandGroup.scale.set(mandScaleXZ, 1 - currT * 0.35, mandScaleXZ);
        mandGroup.position.y = mandDropY;

        // Skeletal Class anterior-posterior shift
        const targetMandZ = s.skeletalClass === 'I' ? 0 : s.skeletalClass === 'II' ? -0.55 : 0.62;
        mandGroup.position.z = THREE.MathUtils.damp(mandGroup.position.z, targetMandZ, 8, dt);

        // Update interalveolar crest line endpoints dynamically
        const maxCrestX = 2.08 * maxScaleXZ;
        const maxCrestY = 1.05 + maxLiftY;
        const mandCrestX = 2.25 * mandScaleXZ;
        const mandCrestY = -0.65 + mandDropY;

        const lp = leftLine.geometry.attributes.position as THREE.BufferAttribute;
        lp.setXYZ(0, -mandCrestX, mandCrestY, -0.45 + mandGroup.position.z);
        lp.setXYZ(1, -maxCrestX, maxCrestY, -0.45);
        lp.needsUpdate = true;

        const rp = rightLine.geometry.attributes.position as THREE.BufferAttribute;
        rp.setXYZ(0, mandCrestX, mandCrestY, -0.45 + mandGroup.position.z);
        rp.setXYZ(1, maxCrestX, maxCrestY, -0.45);
        rp.needsUpdate = true;

        nzMesh.visible = s.showNeutralZone;

        return (
          Math.abs(prev - currT) > 0.002 ||
          Math.abs(mandGroup.position.z - targetMandZ) > 0.004
        );
      },
      onDispose: () => {
        mats.dispose();
        planeMat.dispose();
        lineMat.dispose();
        nzMat.dispose();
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
          <div className="flex items-center gap-2 text-xs font-semibold text-[#1B3A8C] dark:text-[#E2BE68]">
            <span>Interalveolar Crest Angle</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-num">{interalveolarAngleDeg}°</span>
          </div>
          <p className="text-[11px] text-[#0B1F4D] dark:text-[#FAF8F3]">
            Maxilla: <strong>Centripetal</strong> (upward &amp; inward)
          </p>
          <p className="text-[11px] text-[#0B1F4D] dark:text-[#FAF8F3]">
            Mandible: <strong>Centrifugal</strong> (downward &amp; outward)
          </p>
        </div>
      }
      dockContent={
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          <div className="md:col-span-5 space-y-1">
            <div className="flex items-center justify-between text-xs font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">
              <label htmlFor="lec2-resorb-slider">Post-Extraction Resorption Timeline</label>
              <span className="font-mono-num text-[#1B3A8C] dark:text-[#E2BE68]">
                {resorptionPct}%
              </span>
            </div>
            <input
              id="lec2-resorb-slider"
              type="range"
              min={0}
              max={100}
              value={resorptionPct}
              onChange={(e) => setResorptionPct(Number(e.target.value))}
              className="pd-slider w-full"
            />
          </div>

          <div className="md:col-span-4 space-y-1">
            <span className="block text-xs font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">
              Skeletal Ridge Classification
            </span>
            <div className="flex items-center gap-1.5">
              {(['I', 'II', 'III'] as SkeletalClass[]).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setSkeletalClass(c)}
                  className={`flex-1 min-h-[38px] text-xs font-semibold rounded-md border transition-colors cursor-pointer ${
                    skeletalClass === c
                      ? 'bg-[#1B3A8C] text-white border-[#1B3A8C] dark:bg-[#C9A24B] dark:text-[#0B1F4D] dark:border-[#C9A24B]'
                      : 'bg-[#FAF8F3] dark:bg-[#081533] text-[#0B1F4D] dark:text-[#FAF8F3] border-[#D8DCE6] dark:border-[#243E7D]'
                  }`}
                >
                  Class {c}
                </button>
              ))}
            </div>
          </div>

          <div className="md:col-span-3 flex justify-end">
            <button
              type="button"
              onClick={() => setShowNeutralZone((v) => !v)}
              className={`w-full min-h-[38px] px-3 py-1.5 text-xs font-semibold rounded-md border transition-colors cursor-pointer ${
                showNeutralZone
                  ? 'bg-[#1B3A8C]/10 border-[#1B3A8C] text-[#1B3A8C] dark:bg-[#C9A24B]/15 dark:border-[#C9A24B] dark:text-[#E2BE68]'
                  : 'border-[#D8DCE6] dark:border-[#243E7D] text-[#4A5A78] dark:text-[#B8C5E0]'
              }`}
            >
              {showNeutralZone ? 'Neutral Zone: On' : 'Neutral Zone: Off'}
            </button>
          </div>
        </div>
      }
    />
  );
};
