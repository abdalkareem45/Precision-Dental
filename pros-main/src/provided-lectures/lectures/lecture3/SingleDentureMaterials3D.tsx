import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ThreeViewport } from '../../components/three/ThreeViewport';
import { createDentalMaterials } from '../../components/three/dentalMaterials';
import { createArchRidgeGeometry, createToothCrownGroup } from '../../components/three/dentalGeometry';
import { CameraPreset, ThemeMode } from '../../types/lecture';

type ToothMaterialChoice = 'porcelain' | 'acrylic' | 'gold-occlusal' | 'amalgam-stops';
type BaseChoice = 'acrylic' | 'cast-metal';

interface SingleDentureMaterials3DProps {
  theme: ThemeMode;
}

const PRESETS: CameraPreset[] = [
  { id: 'three-quarter', label: '3/4 Occlusal', position: [5.6, 3.8, 6.8], target: [0, 0, 0] },
  { id: 'frenal-notch', label: 'Labial Notch', position: [0, 1.4, 7.8], target: [0, 0.4, 1.4] },
  { id: 'palatal-occlusal', label: 'Occlusal Surface', position: [0, -6.2, 4.2], target: [0, 0.5, -0.2] },
];

const TOOTH_INFO: Record<ToothMaterialChoice, { title: string; summary: string }> = {
  porcelain: {
    title: 'Porcelain Denture Teeth',
    summary: 'Maintains occlusal vertical dimension, BUT causes severe rapid abrasion of opposing natural teeth.',
  },
  acrylic: {
    title: 'Acrylic Resin Denture Teeth',
    summary: 'Causes no wear of opposing natural teeth (teeth of choice), BUT resin wears over time → loss of VDO.',
  },
  'gold-occlusal': {
    title: 'Acrylic with Gold Occlusal Surfaces',
    summary: 'Best material to oppose natural teeth: minimizes wear & protects VDO, but expensive and time-consuming.',
  },
  'amalgam-stops': {
    title: 'Acrylic with Amalgam Stops',
    summary: 'Amalgam inserted into cusp tips reduces occlusal wear; simpler, faster, and less expensive than gold.',
  },
};

export const SingleDentureMaterials3D: React.FC<SingleDentureMaterials3DProps> = ({ theme }) => {
  const [toothMaterial, setToothMaterial] = useState<ToothMaterialChoice>('amalgam-stops');
  const [baseType, setBaseType] = useState<BaseChoice>('acrylic');
  const [deepNotch, setDeepNotch] = useState<boolean>(false);
  const [yearsOfUse, setYearsOfUse] = useState<number>(4);
  const [presetId, setPresetId] = useState<string>('three-quarter');

  const stateRef = useRef({ toothMaterial, baseType, deepNotch, yearsOfUse });
  stateRef.current = { toothMaterial, baseType, deepNotch, yearsOfUse };
  const requestRenderRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    requestRenderRef.current?.();
  }, [toothMaterial, baseType, deepNotch, yearsOfUse]);

  const fractureRisk =
    baseType === 'cast-metal'
      ? 'Low (Reinforced Cast Metal Base)'
      : deepNotch
      ? 'High — Deep Labial Frenal Notch Concentrates Midline Stress'
      : 'Moderate — Maintain Adequate Acrylic Base Thickness';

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

    // Upper Palatal Vault & Base
    const palate = new THREE.Mesh(
      new THREE.SphereGeometry(2.35, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.44),
      mats.acrylicBase
    );
    palate.scale.set(1.02, 0.48, 1.18);
    palate.position.set(0, 1.38, -0.15);
    root.add(palate);

    const upperBase = new THREE.Mesh(
      createArchRidgeGeometry({ width: 2.5, depth: 2.9, ridgeHeight: 0.55, ridgeWidth: 0.72 }),
      mats.acrylicBase
    );
    upperBase.rotation.x = Math.PI;
    upperBase.position.y = 1.38;
    root.add(upperBase);

    // Labial Frenal Notch visual & Midline Fracture Crack Line
    const notchCutout = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.42, 8), mats.flabbyTissue);
    notchCutout.position.set(0, 1.34, 1.72);
    root.add(notchCutout);

    const crackMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    const crackLine = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.24, 2.5), crackMat);
    crackLine.position.set(0, 1.48, 0.1);
    root.add(crackLine);

    // Dynamic Upper & Lower Dentition Groups
    const upperTeethGroup = new THREE.Group();
    const lowerNaturalGroup = new THREE.Group();
    root.add(upperTeethGroup, lowerNaturalGroup);

    const lowerBaseRidge = new THREE.Mesh(
      createArchRidgeGeometry({ width: 2.52, depth: 2.9, ridgeHeight: 0.52, ridgeWidth: 0.6 }),
      mats.attachedMucosa
    );
    lowerBaseRidge.position.y = -1.35;
    root.add(lowerBaseRidge);

    const rebuildTeeth = (tm: ToothMaterialChoice, yrs: number) => {
      while (upperTeethGroup.children.length > 0) upperTeethGroup.remove(upperTeethGroup.children[0]);
      while (lowerNaturalGroup.children.length > 0) lowerNaturalGroup.remove(lowerNaturalGroup.children[0]);

      const wearFrac = yrs / 10;
      const upperAttrition = tm === 'acrylic' ? wearFrac * 0.85 : tm === 'porcelain' ? 0 : wearFrac * 0.12;
      const lowerAttrition = tm === 'porcelain' ? wearFrac * 0.95 : 0.05;

      const uMat = tm === 'porcelain' ? mats.porcelainTooth : mats.enamelTooth;
      const insertMat =
        tm === 'gold-occlusal'
          ? mats.precisionGold
          : tm === 'amalgam-stops'
          ? mats.amalgamStop
          : undefined;

      for (let i = -5; i <= 5; i++) {
        const t = i / 5.5;
        const x = t * 2.38;
        const z = 2.85 * (1 - t * t) - 1.3;
        const type =
          Math.abs(i) <= 1 ? 'incisor' : Math.abs(i) === 2 ? 'canine' : Math.abs(i) <= 4 ? 'premolar' : 'molar';

        const uTooth = createToothCrownGroup({
          type,
          width: Math.abs(i) <= 2 ? 0.34 : 0.44,
          height: 0.55,
          depth: Math.abs(i) <= 2 ? 0.28 : 0.48,
          material: uMat,
          occlusalInsertMaterial: insertMat,
          cuspless: tm === 'gold-occlusal',
          attritionFactor: upperAttrition,
        });
        uTooth.rotation.x = Math.PI;
        uTooth.position.set(x, 0.85 + upperAttrition * 0.18, z);
        upperTeethGroup.add(uTooth);

        const lTooth = createToothCrownGroup({
          type,
          width: Math.abs(i) <= 2 ? 0.32 : 0.44,
          height: 0.56,
          depth: Math.abs(i) <= 2 ? 0.26 : 0.46,
          material: lowerAttrition > 0.4 ? mats.attritedDentin : mats.enamelTooth,
          attritionFactor: lowerAttrition,
        });
        lTooth.position.set(x, -0.88, z);
        lowerNaturalGroup.add(lTooth);
      }
    };

    rebuildTeeth(stateRef.current.toothMaterial, stateRef.current.yearsOfUse);
    let lastTm = stateRef.current.toothMaterial;
    let lastYrs = stateRef.current.yearsOfUse;

    return {
      onFrame: () => {
        const s = stateRef.current;
        if (s.toothMaterial !== lastTm || s.yearsOfUse !== lastYrs) {
          lastTm = s.toothMaterial;
          lastYrs = s.yearsOfUse;
          rebuildTeeth(s.toothMaterial, s.yearsOfUse);
        }
        palate.material = s.baseType === 'cast-metal' ? mats.castMetalBase : mats.acrylicBase;
        notchCutout.scale.setScalar(s.deepNotch ? 1.45 : 0.65);
        crackLine.visible = s.deepNotch && s.baseType === 'acrylic';
        return false;
      },
      onDispose: () => {
        mats.dispose();
        crackMat.dispose();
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
            {TOOTH_INFO[toothMaterial].title}
          </div>
          <p className="text-[11px] leading-snug text-[#4A5A78] dark:text-[#B8C5E0]">
            {TOOTH_INFO[toothMaterial].summary}
          </p>
          <p className="text-[10px] font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">
            Fracture Risk: {fractureRisk}
          </p>
        </div>
      }
      dockContent={
        <div className="space-y-2.5">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'porcelain', label: 'Porcelain Teeth' },
                { id: 'acrylic', label: 'Acrylic Resin' },
                { id: 'gold-occlusal', label: 'Acrylic + Gold Occlusal' },
                { id: 'amalgam-stops', label: 'Acrylic + Amalgam Stops' },
              ] as { id: ToothMaterialChoice; label: string }[]
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setToothMaterial(opt.id)}
                className={`min-h-[38px] px-3 py-1.5 text-xs font-semibold rounded-md border transition-colors whitespace-nowrap cursor-pointer ${
                  toothMaterial === opt.id
                    ? 'bg-[#1B3A8C] text-white border-[#1B3A8C] dark:bg-[#C9A24B] dark:text-[#0B1F4D] dark:border-[#C9A24B]'
                    : 'bg-[#FAF8F3] dark:bg-[#081533] text-[#0B1F4D] dark:text-[#FAF8F3] border-[#D8DCE6] dark:border-[#243E7D]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center pt-1 border-t border-[#E6E8EC] dark:border-[#1E356B]">
            <div className="md:col-span-5 space-y-1">
              <div className="flex items-center justify-between text-xs font-semibold">
                <label htmlFor="wear-years-slider">Simulated Mastication Wear</label>
                <span className="font-mono-num text-[#1B3A8C] dark:text-[#E2BE68]">{yearsOfUse} yrs</span>
              </div>
              <input
                id="wear-years-slider"
                type="range"
                min={0}
                max={10}
                value={yearsOfUse}
                onChange={(e) => setYearsOfUse(Number(e.target.value))}
                className="pd-slider w-full"
              />
            </div>

            <div className="md:col-span-7 flex flex-wrap items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setBaseType((b) => (b === 'acrylic' ? 'cast-metal' : 'acrylic'))}
                className={`min-h-[36px] px-3 py-1.5 text-xs font-semibold rounded-md border cursor-pointer ${
                  baseType === 'cast-metal'
                    ? 'bg-[#C9A24B] border-[#C9A24B] text-[#0B1F4D]'
                    : 'bg-[#FAF8F3] dark:bg-[#081533] border-[#D8DCE6] dark:border-[#243E7D]'
                }`}
              >
                Base: {baseType === 'cast-metal' ? 'Cast Metal Base' : 'Acrylic Base'}
              </button>
              <button
                type="button"
                onClick={() => setDeepNotch((d) => !d)}
                className={`min-h-[36px] px-3 py-1.5 text-xs font-semibold rounded-md border cursor-pointer ${
                  deepNotch
                    ? 'bg-rose-700 border-rose-700 text-white'
                    : 'bg-[#FAF8F3] dark:bg-[#081533] border-[#D8DCE6] dark:border-[#243E7D]'
                }`}
              >
                Labial Notch: {deepNotch ? 'Deep (High Fracture Risk)' : 'Conservative (Safe)'}
              </button>
            </div>
          </div>
        </div>
      }
    />
  );
};
