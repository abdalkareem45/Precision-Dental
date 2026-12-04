import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ThreeSandboxStage, type CameraPreset } from '../../../components/three/ThreeSandboxStage';
import { createDentalSurfaceTexture } from '../../../utils/dentalGeometry';

type StainCondition =
  | 'necrosis'
  | 'hemorrhage'
  | 'pink-spot'
  | 'calcific'
  | 'tetracycline'
  | 'fluorosis'
  | 'erythroblastosis';

interface StainVisualSpec {
  id: StainCondition;
  label: string;
  enamelHex: number;
  dentinHex: number;
  enamelOpacity: number;
  detail: string;
}

const STAIN_SPECS: Record<StainCondition, StainVisualSpec> = {
  necrosis: {
    id: 'necrosis',
    label: 'Pulp Necrosis',
    enamelHex: 0xddd4c2,
    dentinHex: 0x7c6146,
    enamelOpacity: 0.42,
    detail: 'Disintegration by-products penetrate dentinal tubules; intracoronal bleaching is indicated.',
  },
  hemorrhage: {
    id: 'hemorrhage',
    label: 'Intrapulpal Hemorrhage',
    enamelHex: 0xd9c9bd,
    dentinHex: 0x6b433b,
    enamelOpacity: 0.42,
    detail: 'Trauma -> erythrocyte lysis -> iron sulphides discolor dentinal tubules (difficult to bleach).',
  },
  'pink-spot': {
    id: 'pink-spot',
    label: 'Cervical Resorption (Pink Spot)',
    enamelHex: 0xf4efe2,
    dentinHex: 0xe2d4b7,
    enamelOpacity: 0.48,
    detail: 'Granulation tissue of cervical resorptive defect shows through thin enamel as a "pink spot".',
  },
  calcific: {
    id: 'calcific',
    label: 'Calcific Metamorphosis',
    enamelHex: 0xe6d49e,
    dentinHex: 0xc2983b,
    enamelOpacity: 0.55,
    detail: 'Pulp obliterated by rapid reparative dentin -> yellow-brown translucency shift; bleaching ineffective.',
  },
  tetracycline: {
    id: 'tetracycline',
    label: 'Tetracycline Banding',
    enamelHex: 0xc8c0ae,
    dentinHex: 0x6e6a63,
    enamelOpacity: 0.5,
    detail: 'Binds calcium in hydroxyapatite during development; horizontal yellow to dark gray-brown bands.',
  },
  fluorosis: {
    id: 'fluorosis',
    label: 'Endemic Fluorosis',
    enamelHex: 0xf4f6f8,
    dentinHex: 0xdccbb0,
    enamelOpacity: 0.65,
    detail: 'Excess fluoride during enamel formation causes chalky white-to-brown porous enamel spots.',
  },
  erythroblastosis: {
    id: 'erythroblastosis',
    label: 'Erythroblastosis Fetalis',
    enamelHex: 0xb9c7bf,
    dentinHex: 0x5c7369,
    enamelOpacity: 0.45,
    detail: 'Rh incompatibility releases hemosiderin pigment into dentin (green, brown, or blue stain).',
  },
};

const CAMERA_PRESETS: CameraPreset[] = [
  { id: 'labial', label: 'Labial Surface', position: [0.3, 0.8, 4.6], target: [0, 0.2, 0] },
  { id: 'cervical', label: 'Cervical Enamel', position: [2.2, 0.25, 3.0], target: [0, 0.1, 0] },
];

interface Discoloration3DSandboxProps {
  darkMode: boolean;
}

export const Discoloration3DSandbox: React.FC<Discoloration3DSandboxProps> = ({ darkMode }) => {
  const [condition, setCondition] = useState<StainCondition>('pink-spot');
  const [enamelLayerOpacity, setEnamelLayerOpacity] = useState<number>(0.48);

  const stateRef = useRef({ condition, enamelLayerOpacity });
  stateRef.current = { condition, enamelLayerOpacity };
  const reqRenderRef = useRef<() => void>(() => {});

  useEffect(() => {
    reqRenderRef.current();
  }, [condition, enamelLayerOpacity]);

  const spec = STAIN_SPECS[condition];

  return (
    <ThreeSandboxStage
      title="3D Intrinsic & Extrinsic Tooth Discoloration Explorer"
      subtitle="Switch discoloration pathologies to inspect subsurface dentin pigmentation, pulp obliteration, tetracycline bands, fluorosis spots, and cervical pink spots."
      badgeText="Pathology & Optics"
      darkMode={darkMode}
      cameraPresets={CAMERA_PRESETS}
      defaultCameraPosition={[2.0, 0.9, 4.4]}
      defaultCameraTarget={[0, 0.2, 0]}
      inspectorCard={
        <div className="rounded-lg p-3 bg-[#FAF8F3]/95 dark:bg-[#0B1F4D]/95 border border-[#D4D7DF] dark:border-[#1E3A7A] text-xs space-y-1.5">
          <div className="font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">{spec.label}</div>
          <p className="text-[#475569] dark:text-[#CBD5E1] leading-snug">{spec.detail}</p>
        </div>
      }
      onBuildScene={({ rootGroup, renderer, requestRender }) => {
        reqRenderRef.current = requestRender;
        const maxAniso = renderer.capabilities.getMaxAnisotropy();
        const enamelTex = createDentalSurfaceTexture('#f7f4ec', '#dce2ec', maxAniso, 16);
        const dentinTex = createDentalSurfaceTexture('#e4d5b4', '#bfa878', maxAniso, 22);

        // 1. Root
        const rootMesh = new THREE.Mesh(
          new THREE.CylinderGeometry(0.56, 0.16, 1.9, 32),
          new THREE.MeshStandardMaterial({ map: dentinTex, color: 0xe2d3b3, roughness: 0.48 })
        );
        rootMesh.position.y = -0.95;
        rootGroup.add(rootMesh);

        // 2. Inner Dentin Core of Crown (Carries deep intrinsic stain)
        const dentinCoreMat = new THREE.MeshStandardMaterial({
          map: dentinTex,
          color: spec.dentinHex,
          roughness: 0.45,
        });
        const dentinCore = new THREE.Mesh(
          new THREE.CylinderGeometry(0.42, 0.54, 1.48, 32),
          dentinCoreMat
        );
        dentinCore.position.y = 0.72;
        rootGroup.add(dentinCore);

        // 3. Pulp Chamber (Obliterated in calcific metamorphosis)
        const pulpMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.35 });
        const pulpMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.06, 1.3, 20), pulpMat);
        pulpMesh.position.y = 0.2;
        rootGroup.add(pulpMesh);

        // 4. Translucent Outer Enamel Shell
        const enamelMat = new THREE.MeshPhysicalMaterial({
          map: enamelTex,
          color: spec.enamelHex,
          roughness: 0.14,
          clearcoat: 0.95,
          transparent: true,
          opacity: enamelLayerOpacity,
          depthWrite: false,
        });
        const enamelShell = new THREE.Mesh(
          new THREE.CylinderGeometry(0.56, 0.64, 1.62, 36),
          enamelMat
        );
        enamelShell.position.y = 0.76;
        enamelShell.renderOrder = 2;
        rootGroup.add(enamelShell);

        // 5. Cervical "Pink Spot" Granulation Defect
        const pinkSpot = new THREE.Mesh(
          new THREE.SphereGeometry(0.24, 24, 24),
          new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.38, emissive: 0x4c0519 })
        );
        pinkSpot.position.set(0.12, 0.18, 0.44);
        rootGroup.add(pinkSpot);

        // 6. Tetracycline Banding Rings
        const bandGroup = new THREE.Group();
        const bandMat = new THREE.MeshStandardMaterial({
          color: 0x57534e,
          transparent: true,
          opacity: 0.65,
        });
        [0.25, 0.55, 0.85].forEach((yPos, idx) => {
          const ring = new THREE.Mesh(
            new THREE.CylinderGeometry(0.55 - idx * 0.03, 0.57 - idx * 0.03, 0.12, 32),
            bandMat
          );
          ring.position.y = yPos;
          bandGroup.add(ring);
        });
        rootGroup.add(bandGroup);

        // 7. Endemic Fluorosis Chalky / Brown Enamel Spots
        const fluorosisGroup = new THREE.Group();
        [
          [-0.22, 0.95, 0.56, 0xf8fafc],
          [0.2, 0.72, 0.6, 0x9c6b3b],
          [-0.08, 0.48, 0.63, 0xf8fafc],
        ].forEach(([x, y, z, col]) => {
          const spot = new THREE.Mesh(
            new THREE.SphereGeometry(0.14, 16, 16),
            new THREE.MeshStandardMaterial({ color: col, roughness: 0.85 })
          );
          spot.scale.set(1.2, 0.8, 0.4);
          spot.position.set(x, y, z);
          fluorosisGroup.add(spot);
        });
        rootGroup.add(fluorosisGroup);

        return {
          update: () => {
            const s = stateRef.current;
            const activeSpec = STAIN_SPECS[s.condition];
            dentinCoreMat.color.setHex(activeSpec.dentinHex);
            enamelMat.color.setHex(activeSpec.enamelHex);
            enamelMat.opacity = s.enamelLayerOpacity;

            pinkSpot.visible = s.condition === 'pink-spot';
            bandGroup.visible = s.condition === 'tetracycline';
            fluorosisGroup.visible = s.condition === 'fluorosis';

            // Calcific metamorphosis obliterates pulp chamber
            pulpMesh.scale.set(
              s.condition === 'calcific' ? 0.25 : 1,
              1,
              s.condition === 'calcific' ? 0.25 : 1
            );
            pulpMat.color.setHex(s.condition === 'necrosis' || s.condition === 'hemorrhage' ? 0x57534e : 0xdc2626);
          },
          dispose: () => {
            enamelTex.dispose();
            dentinTex.dispose();
          },
        };
      }}
      renderDockControls={() => (
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-1.5">
            {(Object.keys(STAIN_SPECS) as StainCondition[]).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => {
                  setCondition(k);
                  setEnamelLayerOpacity(STAIN_SPECS[k].enamelOpacity);
                }}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  condition === k
                    ? 'bg-[#1B3A8C] text-[#FAF8F3] dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                    : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132963] dark:text-[#E6E8EC]'
                }`}
              >
                {STAIN_SPECS[k].label}
              </button>
            ))}
          </div>

          <label className="w-full sm:w-52 text-xs font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">
            <div className="flex justify-between mb-1">
              <span>Enamel Translucency</span>
              <span className="font-mono-tabular text-[#1B3A8C] dark:text-[#C9A24B]">
                {Math.round(enamelLayerOpacity * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0.15}
              max={0.9}
              step={0.05}
              value={enamelLayerOpacity}
              onChange={(e) => setEnamelLayerOpacity(Number(e.target.value))}
              className="w-full accent-[#1B3A8C] dark:accent-[#C9A24B] cursor-pointer"
            />
          </label>
        </div>
      )}
    />
  );
};
