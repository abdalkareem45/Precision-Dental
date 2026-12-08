import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ThreeViewport } from '../../components/three/ThreeViewport';
import { createDentalMaterials } from '../../components/three/dentalMaterials';
import { createArchRidgeGeometry } from '../../components/three/dentalGeometry';
import { CameraPreset, ThemeMode } from '../../types/lecture';

type MuscleType = 'A' | 'B' | 'C' | 'D' | 'E';

interface MandibleResorption3DProps {
  theme: ThemeMode;
}

const PRESETS: CameraPreset[] = [
  { id: 'three-quarter', label: '3/4 View', position: [5.5, 4.8, 7.6], target: [0, 0.1, 0.2] },
  { id: 'anterior', label: 'Anterior', position: [0, 2.2, 8.8], target: [0, 0, 0.6] },
  { id: 'lingual', label: 'Lingual', position: [0, 4.4, -7.2], target: [0, 0, 0] },
  { id: 'occlusal', label: 'Top', position: [0, 9.2, 0.8], target: [0, 0, 0] },
];

const MUSCLE_DESCRIPTIONS: Record<
  MuscleType,
  { label: string; acpClass: string; detail: string }
> = {
  A: {
    label: 'Type A — Most Favorable',
    acpClass: 'Class I / II',
    detail: 'Attached mucosal base in all regions without undue muscular impingement during function.',
  },
  B: {
    label: 'Type B — Anterior Labial Loss',
    acpClass: 'Class I / II',
    detail: 'Attached mucosa everywhere except labial canine-to-canine (22–27); mentalis near ridge crest.',
  },
  C: {
    label: 'Type C — Anterior Labial & Lingual Loss',
    acpClass: 'Class III',
    detail: 'No anterior buccal/lingual attached mucosa (canine-to-canine); genioglossus & mentalis near crest.',
  },
  D: {
    label: 'Type D — Posterior Lingual Only',
    acpClass: 'Class IV',
    detail: 'Attached mucosal base only in posterior lingual region; detached mucosal base elsewhere.',
  },
  E: {
    label: 'Type E — No Attached Mucosa',
    acpClass: 'Class IV',
    detail: 'Zero attached mucosa in any region; cheek and lip movement directly displaces tongue and prosthesis.',
  },
};

export const MandibleResorption3D: React.FC<MandibleResorption3DProps> = ({ theme }) => {
  const [boneHeightMm, setBoneHeightMm] = useState<number>(22);
  const [muscleType, setMuscleType] = useState<MuscleType>('A');
  const [showDenture, setShowDenture] = useState<boolean>(true);
  const [testFunction, setTestFunction] = useState<boolean>(false);
  const [presetId, setPresetId] = useState<string>('three-quarter');

  const stateRef = useRef({
    boneHeightMm: 22,
    muscleType: 'A' as MuscleType,
    showDenture: true,
    testFunction: false,
  });
  stateRef.current = { boneHeightMm, muscleType, showDenture, testFunction };

  const requestRenderRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    requestRenderRef.current?.();
  }, [boneHeightMm, muscleType, showDenture, testFunction]);

  const boneType =
    boneHeightMm >= 21
      ? { code: 'Type I', cls: 'Class I', status: 'Favorable (≥ 21 mm)' }
      : boneHeightMm >= 16
      ? { code: 'Type II', cls: 'Class II', status: 'Moderate Loss (16–20 mm)' }
      : boneHeightMm >= 11
      ? { code: 'Type III', cls: 'Class III', status: 'Substantial Loss (11–15 mm)' }
      : { code: 'Type IV', cls: 'Class IV', status: 'Severe Loss (≤ 10 mm)' };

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
    root.position.y = -0.7;
    scene.add(root);

    // 1. Basal Mandibular Body (constant cortical base)
    const basalGeo = createArchRidgeGeometry({
      width: 2.85,
      depth: 3.3,
      ridgeHeight: 0.72,
      ridgeWidth: 0.85,
    });
    const basalMesh = new THREE.Mesh(basalGeo, mats.corticalBone);
    basalMesh.position.y = -0.95;
    basalMesh.castShadow = true;
    basalMesh.receiveShadow = true;
    root.add(basalMesh);

    // Left & Right Ascending Rami + Condyles
    [-1, 1].forEach((side) => {
      const ramusGroup = new THREE.Group();
      const ramusGeo = new THREE.BoxGeometry(0.42, 2.2, 1.15);
      const ramus = new THREE.Mesh(ramusGeo, mats.corticalBone);
      ramus.position.set(side * 2.95, 0.25, -2.05);
      ramus.rotation.x = -0.22;
      ramus.rotation.z = side * -0.08;
      ramus.castShadow = true;
      ramusGroup.add(ramus);

      const condyle = new THREE.Mesh(
        new THREE.SphereGeometry(0.32, 14, 12),
        mats.corticalBone
      );
      condyle.scale.set(1.25, 0.85, 0.85);
      condyle.position.set(side * 3.05, 1.38, -2.35);
      ramusGroup.add(condyle);

      const coronoid = new THREE.Mesh(
        new THREE.ConeGeometry(0.24, 0.65, 10),
        mats.corticalBone
      );
      coronoid.position.set(side * 2.85, 1.4, -1.45);
      coronoid.rotation.x = 0.2;
      ramusGroup.add(coronoid);

      root.add(ramusGroup);
    });

    // 2. Resorbable Alveolar Crest Ridge (scales dynamically in Y based on mm)
    const alveolarGeo = createArchRidgeGeometry({
      width: 2.7,
      depth: 3.15,
      ridgeHeight: 1.0,
      ridgeWidth: 0.62,
    });
    const alveolarMesh = new THREE.Mesh(alveolarGeo, mats.trabecularBone);
    alveolarMesh.position.y = -0.26;
    alveolarMesh.castShadow = true;
    alveolarMesh.receiveShadow = true;
    root.add(alveolarMesh);

    // 3. Mucosa Zone Segments (Anterior labial, Anterior lingual, Posterior buccal, Posterior lingual)
    const antLabialGeo = new THREE.TorusGeometry(1.15, 0.12, 10, 24, Math.PI * 0.48);
    const antLabialMat = mats.attachedMucosa.clone();
    const antLabialMesh = new THREE.Mesh(antLabialGeo, antLabialMat);
    antLabialMesh.rotation.x = Math.PI / 2;
    antLabialMesh.rotation.z = Math.PI * 0.26;
    antLabialMesh.position.set(0, -0.05, 0.82);
    root.add(antLabialMesh);

    const antLingualGeo = new THREE.TorusGeometry(0.9, 0.11, 10, 22, Math.PI * 0.44);
    const antLingualMat = mats.attachedMucosa.clone();
    const antLingualMesh = new THREE.Mesh(antLingualGeo, antLingualMat);
    antLingualMesh.rotation.x = Math.PI / 2;
    antLingualMesh.rotation.z = Math.PI * 0.28;
    antLingualMesh.position.set(0, -0.05, 0.65);
    root.add(antLingualMesh);

    const postBuccalMat = mats.attachedMucosa.clone();
    const postLingualMat = mats.attachedMucosa.clone();
    const postSegments: THREE.Mesh[] = [];
    [-1, 1].forEach((side) => {
      const pBuc = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.13, 1.55, 6, 12),
        postBuccalMat
      );
      pBuc.rotation.x = Math.PI / 2;
      pBuc.rotation.z = side * -0.25;
      pBuc.position.set(side * 2.25, -0.05, -0.35);
      root.add(pBuc);
      postSegments.push(pBuc);

      const pLin = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.12, 1.45, 6, 12),
        postLingualMat
      );
      pLin.rotation.x = Math.PI / 2;
      pLin.rotation.z = side * -0.25;
      pLin.position.set(side * 1.85, -0.08, -0.35);
      root.add(pLin);
      postSegments.push(pLin);
    });

    // 4. Mentalis (anterior labial) & Genioglossus (anterior lingual) muscle bands
    const mentalisGroup = new THREE.Group();
    [-0.45, 0.45].forEach((mx) => {
      const mStrap = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.13, 0.65, 6, 10),
        mats.muscleFiber
      );
      mStrap.position.set(mx, -0.55, 2.02);
      mStrap.rotation.x = -0.42;
      mentalisGroup.add(mStrap);
    });
    root.add(mentalisGroup);

    const genioglossus = new THREE.Mesh(
      new THREE.ConeGeometry(0.32, 0.9, 12),
      mats.muscleFiber
    );
    genioglossus.rotation.x = Math.PI / 2 - 0.35;
    genioglossus.position.set(0, -0.45, 0.85);
    root.add(genioglossus);

    // 5. Mandibular Complete Denture Overlay (Translucent acrylic base + arch teeth)
    const dentureGroup = new THREE.Group();
    const dBaseGeo = createArchRidgeGeometry({
      width: 2.75,
      depth: 3.18,
      ridgeHeight: 0.45,
      ridgeWidth: 0.82,
    });
    const dBase = new THREE.Mesh(dBaseGeo, mats.acrylicBaseTranslucent);
    dentureGroup.add(dBase);

    for (let i = -5; i <= 5; i++) {
      const t = i / 5.6;
      const x = t * 2.55;
      const z = 3.1 * (1 - t * t) - 1.42;
      const isAnt = Math.abs(i) <= 2;
      const tooth = new THREE.Mesh(
        new THREE.BoxGeometry(isAnt ? 0.3 : 0.42, isAnt ? 0.45 : 0.38, isAnt ? 0.24 : 0.42),
        mats.enamelTooth
      );
      tooth.position.set(x, 0.55, z);
      tooth.rotation.y = Math.atan2(-2 * 3.1 * t, 2.55) + Math.PI / 2;
      dentureGroup.add(tooth);
    }
    root.add(dentureGroup);

    let currentScaleY = 1.0;
    let currentDentureLift = 0;

    return {
      onFrame: (dt: number, elapsed: number) => {
        const s = stateRef.current;
        // Map 6mm..26mm to ridge scale 0.15..1.25
        const targetScaleY = THREE.MathUtils.clamp((s.boneHeightMm - 4) / 18, 0.12, 1.3);
        const lambda = 9;
        const prevY = currentScaleY;
        currentScaleY = THREE.MathUtils.damp(currentScaleY, targetScaleY, lambda, dt);
        alveolarMesh.scale.y = currentScaleY;

        const crestTopY = -0.26 + currentScaleY * 1.02;

        // Color-code attached (coral pink) vs detached (deep crimson) mucosa by Type A..E
        const attachedHex = 0xe38a96;
        const detachedHex = 0xa92a3d;
        antLabialMat.color.setHex(s.muscleType === 'A' ? attachedHex : detachedHex);
        antLingualMat.color.setHex(
          s.muscleType === 'A' || s.muscleType === 'B' ? attachedHex : detachedHex
        );
        postBuccalMat.color.setHex(
          s.muscleType === 'D' || s.muscleType === 'E' ? detachedHex : attachedHex
        );
        postLingualMat.color.setHex(s.muscleType === 'E' ? detachedHex : attachedHex);

        // Elevate muscle attachments toward crest as Type worsens or bone resorbs
        const muscleHeightFactor =
          s.muscleType === 'A'
            ? 0
            : s.muscleType === 'B'
            ? 0.35
            : s.muscleType === 'C'
            ? 0.65
            : s.muscleType === 'D'
            ? 0.85
            : 1.0;
        const resorbFactor = THREE.MathUtils.clamp((21 - s.boneHeightMm) / 15, 0, 1);
        const combinedImpingement = Math.max(muscleHeightFactor, resorbFactor * 0.85);

        mentalisGroup.position.y = combinedImpingement * 0.45;
        genioglossus.position.y = -0.45 + (s.muscleType === 'C' || s.muscleType === 'D' || s.muscleType === 'E' ? 0.35 : 0);

        antLabialMesh.position.y = crestTopY - 0.12;
        antLingualMesh.position.y = crestTopY - 0.12;
        postSegments.forEach((p) => {
          p.position.y = crestTopY - 0.14;
        });

        // Denture seating & functional dislodgement simulation
        dentureGroup.visible = s.showDenture;
        let targetLift = 0;
        if (s.testFunction) {
          const instability =
            (s.muscleType === 'A' ? 0.04 : s.muscleType === 'B' ? 0.14 : s.muscleType === 'C' ? 0.3 : s.muscleType === 'D' ? 0.48 : 0.68) +
            resorbFactor * 0.25;
          targetLift = Math.abs(Math.sin(elapsed * 3.2)) * instability;
        }
        currentDentureLift = THREE.MathUtils.damp(currentDentureLift, targetLift, 8, dt);
        dentureGroup.position.y = crestTopY - 0.14 + currentDentureLift;
        dentureGroup.rotation.x = currentDentureLift * 0.22;

        return Math.abs(prevY - currentScaleY) > 0.002 || s.testFunction;
      },
      onDispose: () => {
        mats.dispose();
      },
    };
  };

  return (
    <ThreeViewport
      theme={theme}
      presets={PRESETS}
      activePresetId={presetId}
      onSelectPreset={setPresetId}
      continuous={testFunction}
      onMountScene={onMountScene}
      topLeftOverlay={
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#1B3A8C] dark:text-[#E2BE68]">
            <span>{boneType.code}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-num">{boneHeightMm} mm</span>
            <span aria-hidden="true">·</span>
            <span>{boneType.cls}</span>
          </div>
          <p className="text-xs font-medium text-[#0B1F4D] dark:text-[#FAF8F3]">
            {MUSCLE_DESCRIPTIONS[muscleType].label}
          </p>
          <p className="text-[11px] leading-snug text-[#4A5A78] dark:text-[#B8C5E0]">
            {MUSCLE_DESCRIPTIONS[muscleType].detail}
          </p>
        </div>
      }
      dockContent={
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          <div className="md:col-span-5 space-y-1">
            <div className="flex items-center justify-between text-xs font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">
              <label htmlFor="lec1-bone-slider">Mandibular Least Vertical Height</label>
              <span className="font-mono-num text-[#1B3A8C] dark:text-[#E2BE68]">
                {boneHeightMm} mm ({boneType.code})
              </span>
            </div>
            <input
              id="lec1-bone-slider"
              type="range"
              min={6}
              max={26}
              step={1}
              value={boneHeightMm}
              onChange={(e) => setBoneHeightMm(Number(e.target.value))}
              className="pd-slider w-full"
            />
            <div className="flex justify-between text-[10px] font-mono-num text-[#556585] dark:text-[#A5B4D4]">
              <span>6 mm (IV)</span>
              <span>11–15 (III)</span>
              <span>16–20 (II)</span>
              <span>≥21 (I)</span>
            </div>
          </div>

          <div className="md:col-span-4 space-y-1">
            <span className="block text-xs font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">
              Muscle Attachment Type
            </span>
            <div className="flex items-center gap-1">
              {(['A', 'B', 'C', 'D', 'E'] as MuscleType[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setMuscleType(t)}
                  className={`flex-1 min-h-[38px] text-xs font-semibold rounded-md border transition-colors cursor-pointer ${
                    muscleType === t
                      ? 'bg-[#1B3A8C] text-white border-[#1B3A8C] dark:bg-[#C9A24B] dark:text-[#0B1F4D] dark:border-[#C9A24B]'
                      : 'bg-[#FAF8F3] dark:bg-[#081533] text-[#0B1F4D] dark:text-[#FAF8F3] border-[#D8DCE6] dark:border-[#243E7D]'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="md:col-span-3 flex flex-wrap md:flex-nowrap items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowDenture((v) => !v)}
              className={`min-h-[38px] px-3 py-1.5 text-xs font-semibold rounded-md border transition-colors whitespace-nowrap cursor-pointer ${
                showDenture
                  ? 'bg-[#1B3A8C]/10 border-[#1B3A8C] text-[#1B3A8C] dark:bg-[#C9A24B]/15 dark:border-[#C9A24B] dark:text-[#E2BE68]'
                  : 'border-[#D8DCE6] dark:border-[#243E7D] text-[#4A5A78] dark:text-[#B8C5E0]'
              }`}
            >
              {showDenture ? 'Denture: On' : 'Denture: Off'}
            </button>
            <button
              type="button"
              onClick={() => setTestFunction((v) => !v)}
              className={`min-h-[38px] px-3 py-1.5 text-xs font-semibold rounded-md border transition-colors whitespace-nowrap cursor-pointer ${
                testFunction
                  ? 'bg-[#C9A24B] border-[#C9A24B] text-[#0B1F4D]'
                  : 'bg-[#1B3A8C] border-[#1B3A8C] text-white dark:bg-[#2B54C3] dark:border-[#2B54C3]'
              }`}
            >
              {testFunction ? 'Stop Function' : 'Test Function'}
            </button>
          </div>
        </div>
      }
    />
  );
};
