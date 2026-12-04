import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ThreeSandboxStage, type CameraPreset } from '../../../components/three/ThreeSandboxStage';
import { createDentalSurfaceTexture } from '../../../utils/dentalGeometry';

type LossStrategy = 'composite' | 'onlay' | 'endocrown' | 'full_crown';

interface StrategyDetail {
  id: LossStrategy;
  label: string;
  lossLevel: string;
  keyFact: string;
  conservationNote: string;
}

const STRATEGIES: Record<LossStrategy, StrategyDetail> = {
  composite: {
    id: 'composite',
    label: '1. Direct Composite',
    lossLevel: 'Minimal coronal structure loss',
    keyFact: 'Compressive strength ~280 MPa · Young modulus 10–16 GPa (close to dentin).',
    conservationNote: 'Conserves intact cusps and perimeter walls when access cavity is conservative.',
  },
  onlay: {
    id: 'onlay',
    label: '2A. Ceramic / Hybrid Onlay',
    lossLevel: 'Moderate occlusal / cuspal loss',
    keyFact: 'Covers and protects occlusal surface; lab light/pressure/vacuum cures increase polymer conversion.',
    conservationNote: 'Preserves sound perimeter axial walls without full crown reduction.',
  },
  endocrown: {
    id: 'endocrown',
    label: '2B. Monoblock Endocrown',
    lossLevel: 'Moderate-to-extensive loss with intact pulp chamber',
    keyFact: 'Combines intraradicular/chamber extension, core, and crown in one single component.',
    conservationNote: 'Avoids eliminating remaining perimeter walls compared with a conventional crown.',
  },
  full_crown: {
    id: 'full_crown',
    label: '3. Post-Core & Full Crown',
    lossLevel: 'Significant coronal loss / multiple large restorations',
    keyFact: 'Full crown encases 2–3 mm ferrule; post retains core and protects crown margins from deformation.',
    conservationNote: 'Indicated when great amount of tooth structure is lost.',
  },
};

const CAMERA_PRESETS: CameraPreset[] = [
  { id: 'occlusal', label: 'Occlusal Tilt', position: [3.2, 3.6, 3.4], target: [0, 0.3, 0] },
  { id: 'buccal', label: 'Buccal Profile', position: [0.2, 0.8, 5.2], target: [0, 0.2, 0] },
];

interface ToothLossStrategy3DSandboxProps {
  darkMode: boolean;
}

export const ToothLossStrategy3DSandbox: React.FC<ToothLossStrategy3DSandboxProps> = ({ darkMode }) => {
  const [strategy, setStrategy] = useState<LossStrategy>('onlay');
  const [explode, setExplode] = useState<number>(0.25);
  const [inspectedPart, setInspectedPart] = useState<string>('Click any 3D restoration layer to inspect.');

  const stateRef = useRef({ strategy, explode });
  stateRef.current = { strategy, explode };
  const reqRenderRef = useRef<() => void>(() => {});

  useEffect(() => {
    reqRenderRef.current();
  }, [strategy, explode]);

  const detail = STRATEGIES[strategy];

  return (
    <ThreeSandboxStage
      title="3D Restoration Strategy by Remaining Tooth Structure"
      subtitle="Compare Direct Composite, Lab Onlay, Monoblock Endocrown, and Post-Core Full Crown on a multi-rooted molar."
      badgeText="Treatment Planning"
      darkMode={darkMode}
      cameraPresets={CAMERA_PRESETS}
      defaultCameraPosition={[3.6, 2.8, 4.4]}
      defaultCameraTarget={[0, 0.2, 0]}
      inspectorCard={
        <div className="rounded-lg p-3 bg-[#FAF8F3]/95 dark:bg-[#0B1F4D]/95 border border-[#D4D7DF] dark:border-[#1E3A7A] text-xs space-y-1.5">
          <div className="font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">{detail.label}</div>
          <div className="text-[#1B3A8C] dark:text-[#C9A24B] font-semibold">{detail.lossLevel}</div>
          <p className="text-[#475569] dark:text-[#CBD5E1] leading-snug">{detail.keyFact}</p>
          <div className="pt-1 border-t border-[#E6E8EC] dark:border-[#162D66] text-[11px] font-medium text-[#0B1F4D] dark:text-[#E6E8EC]">
            {inspectedPart}
          </div>
        </div>
      }
      onBuildScene={({ rootGroup, renderer, requestRender }) => {
        reqRenderRef.current = requestRender;
        const maxAniso = renderer.capabilities.getMaxAnisotropy();
        const dentinTex = createDentalSurfaceTexture('#e8dcc0', '#cdb88b', maxAniso, 20);
        const ceramicTex = createDentalSurfaceTexture('#f5f7fb', '#d5dceb', maxAniso, 12);

        // Multi-part Molar Root Trunk + 2 Bifurcated Roots
        const toothBaseGroup = new THREE.Group();
        const rootMat = new THREE.MeshStandardMaterial({
          map: dentinTex,
          color: 0xeeddba,
          roughness: 0.45,
          metalness: 0.02,
        });

        const trunkGeo = new THREE.CylinderGeometry(0.95, 0.85, 0.75, 32);
        const trunk = new THREE.Mesh(trunkGeo, rootMat);
        trunk.position.y = -0.15;
        trunk.userData.label = 'Remaining Tooth Trunk & Dentin Walls';
        toothBaseGroup.add(trunk);

        const rootLeftGeo = new THREE.CylinderGeometry(0.36, 0.14, 1.45, 24);
        const rootLeft = new THREE.Mesh(rootLeftGeo, rootMat);
        rootLeft.position.set(-0.42, -1.15, 0);
        rootLeft.rotation.z = -0.1;
        rootLeft.userData.label = 'Mesial Root (Endodontically Treated)';
        toothBaseGroup.add(rootLeft);

        const rootRightGeo = new THREE.CylinderGeometry(0.36, 0.14, 1.45, 24);
        const rootRight = new THREE.Mesh(rootRightGeo, rootMat);
        rootRight.position.set(0.42, -1.15, 0);
        rootRight.rotation.z = 0.1;
        rootRight.userData.label = 'Distal Root (Endodontically Treated)';
        toothBaseGroup.add(rootRight);

        // Intact Coronal Perimeter Ring (preserved in composite & onlay, reduced in full crown)
        const wallGeo = new THREE.CylinderGeometry(1.02, 0.95, 0.75, 32, 1, true);
        const wallMat = new THREE.MeshStandardMaterial({
          color: 0xf6f2e8,
          roughness: 0.25,
          metalness: 0.04,
          side: THREE.DoubleSide,
        });
        const wallMesh = new THREE.Mesh(wallGeo, wallMat);
        wallMesh.position.y = 0.56;
        wallMesh.userData.label = 'Conserved Enamel & Dentin Perimeter Walls';
        toothBaseGroup.add(wallMesh);
        rootGroup.add(toothBaseGroup);

        // Option 1: Direct Composite Plug
        const compositeGeo = new THREE.CylinderGeometry(0.55, 0.42, 0.72, 24);
        const compositeMat = new THREE.MeshPhysicalMaterial({
          color: 0x3b67d6,
          roughness: 0.24,
          clearcoat: 0.6,
        });
        const compositeMesh = new THREE.Mesh(compositeGeo, compositeMat);
        compositeMesh.position.y = 0.6;
        compositeMesh.userData.label = 'Direct Resin Composite (~280 MPa, Young Modulus 10–16 GPa)';
        rootGroup.add(compositeMesh);

        // Option 2A: Ceramic/Hybrid Onlay Cap
        const onlayGroup = new THREE.Group();
        const onlayTopGeo = new THREE.CylinderGeometry(1.04, 1.0, 0.34, 32);
        const ceramicMat = new THREE.MeshPhysicalMaterial({
          map: ceramicTex,
          color: 0xf6f8fc,
          roughness: 0.18,
          clearcoat: 0.85,
        });
        const onlayTop = new THREE.Mesh(onlayTopGeo, ceramicMat);
        onlayTop.position.y = 0.96;
        onlayTop.userData.label = 'Laboratory Hybrid Composite / Ceramic Onlay (Cuspal Protection)';
        onlayGroup.add(onlayTop);

        const onlayInlayCore = new THREE.Mesh(
          new THREE.CylinderGeometry(0.52, 0.42, 0.45, 24),
          ceramicMat
        );
        onlayInlayCore.position.y = 0.68;
        onlayInlayCore.userData.label = 'Onlay Pulp-Chamber Retention Extension';
        onlayGroup.add(onlayInlayCore);
        rootGroup.add(onlayGroup);

        // Option 2B: Endocrown (Monoblock Post + Core + Crown)
        const endocrownGroup = new THREE.Group();
        const endoCrownCap = new THREE.Mesh(
          new THREE.CylinderGeometry(1.02, 0.98, 0.78, 32),
          new THREE.MeshPhysicalMaterial({
            color: 0xeed99f,
            roughness: 0.22,
            metalness: 0.15,
            clearcoat: 0.8,
          })
        );
        endoCrownCap.position.y = 0.88;
        endoCrownCap.userData.label = 'Monoblock Endocrown (Crown + Core + Chamber Post in 1 Unit)';
        endocrownGroup.add(endoCrownCap);

        const endoChamberAnchor = new THREE.Mesh(
          new THREE.CylinderGeometry(0.45, 0.32, 0.65, 24),
          endoCrownCap.material
        );
        endoChamberAnchor.position.y = 0.3;
        endoChamberAnchor.userData.label = 'Endocrown Intraradicular / Pulp Chamber Retention Anchor';
        endocrownGroup.add(endoChamberAnchor);
        rootGroup.add(endocrownGroup);

        // Option 3: Post + Core + Full Crown
        const fullCrownGroup = new THREE.Group();
        const postPin = new THREE.Mesh(
          new THREE.CylinderGeometry(0.14, 0.08, 1.3, 20),
          new THREE.MeshStandardMaterial({ color: 0xc9a24b, metalness: 0.85, roughness: 0.22 })
        );
        postPin.position.set(0.42, -0.55, 0);
        postPin.rotation.z = 0.1;
        postPin.userData.label = 'Intraradicular Post (Retains Core, Protects Margins)';
        fullCrownGroup.add(postPin);

        const coreBlock = new THREE.Mesh(
          new THREE.CylinderGeometry(0.68, 0.82, 0.7, 28),
          new THREE.MeshStandardMaterial({ color: 0x1b3a8c, roughness: 0.35 })
        );
        coreBlock.position.y = 0.56;
        coreBlock.userData.label = 'Core Buildup Anchored by Post';
        fullCrownGroup.add(coreBlock);

        const outerCrown = new THREE.Mesh(
          new THREE.CylinderGeometry(1.04, 1.0, 0.88, 32),
          new THREE.MeshPhysicalMaterial({
            color: 0xfbfaf6,
            roughness: 0.15,
            clearcoat: 0.9,
            transparent: true,
            opacity: 0.72,
            depthWrite: false,
          })
        );
        outerCrown.position.y = 0.74;
        outerCrown.renderOrder = 2;
        outerCrown.userData.label = 'Full Coverage Crown (Encasing 2–3 mm Ferrule)';
        fullCrownGroup.add(outerCrown);
        rootGroup.add(fullCrownGroup);

        return {
          update: () => {
            const s = stateRef.current;
            const ex = s.explode;

            wallMesh.visible = s.strategy === 'composite' || s.strategy === 'onlay';
            wallMesh.scale.y = s.strategy === 'composite' ? 1.05 : 0.78;

            compositeMesh.visible = s.strategy === 'composite';
            onlayGroup.visible = s.strategy === 'onlay';
            endocrownGroup.visible = s.strategy === 'endocrown';
            fullCrownGroup.visible = s.strategy === 'full_crown';

            compositeMesh.position.y = 0.6 + ex * 0.9;
            onlayGroup.position.y = ex * 0.95;
            endocrownGroup.position.y = ex * 0.95;
            coreBlock.position.y = 0.56 + ex * 0.55;
            outerCrown.position.y = 0.74 + ex * 1.25;
            postPin.position.y = -0.55 + ex * 0.25;
          },
          onClickMesh: (obj) => {
            if (obj.userData?.label) {
              setInspectedPart(String(obj.userData.label));
            }
          },
          dispose: () => {
            dentinTex.dispose();
            ceramicTex.dispose();
          },
        };
      }}
      renderDockControls={() => (
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-1.5">
            {(Object.keys(STRATEGIES) as LossStrategy[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setStrategy(key);
                  setInspectedPart(STRATEGIES[key].conservationNote);
                }}
                className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  strategy === key
                    ? 'bg-[#1B3A8C] text-[#FAF8F3] dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                    : 'bg-[#E6E8EC] text-[#0B1F4D] hover:bg-[#D4D7DF] dark:bg-[#132963] dark:text-[#E6E8EC]'
                }`}
              >
                {STRATEGIES[key].label}
              </button>
            ))}
          </div>

          <label className="w-full sm:w-56 text-xs font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">
            <div className="flex justify-between mb-1">
              <span>Restoration Separation</span>
              <span className="font-mono-tabular text-[#1B3A8C] dark:text-[#C9A24B]">
                {Math.round(explode * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={explode}
              onChange={(e) => setExplode(Number(e.target.value))}
              className="w-full accent-[#1B3A8C] dark:accent-[#C9A24B] cursor-pointer"
            />
          </label>
        </div>
      )}
    />
  );
};
