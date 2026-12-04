import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ThreeSandboxStage, type CameraPreset } from '../../../components/three/ThreeSandboxStage';
import { createDentalSurfaceTexture } from '../../../utils/dentalGeometry';
import { ENDO_PERIO_CLASSES, type EndoPerioClassId } from '../data/lecture11Data';

const CAMERA_PRESETS: CameraPreset[] = [
  { id: 'buccal', label: 'Buccal Cutaway', position: [0.3, 1.4, 5.4], target: [0, -0.2, 0] },
  { id: 'furcation', label: 'Furcation Zone', position: [3.2, 0.3, 3.6], target: [0, -0.35, 0] },
  { id: 'apex', label: 'Apical Foramen', position: [3.6, -1.2, 3.4], target: [0, -1.1, 0] },
];

interface EndoPerioLesions3DSandboxProps {
  darkMode: boolean;
}

export const EndoPerioLesions3DSandbox: React.FC<EndoPerioLesions3DSandboxProps> = ({ darkMode }) => {
  const [selectedClass, setSelectedClass] = useState<EndoPerioClassId>('primary-endo');
  const [boneOpacity, setBoneOpacity] = useState<number>(0.36);
  const [showPathways, setShowPathways] = useState<boolean>(true);

  const stateRef = useRef({ selectedClass, boneOpacity, showPathways });
  stateRef.current = { selectedClass, boneOpacity, showPathways };
  const reqRenderRef = useRef<() => void>(() => {});

  useEffect(() => {
    reqRenderRef.current();
  }, [selectedClass, boneOpacity, showPathways]);

  const info = ENDO_PERIO_CLASSES[selectedClass];

  return (
    <ThreeSandboxStage
      title="3D Multi-Rooted Endo-Perio Pathways & 5-Class Lesion Explorer"
      subtitle="Switch across the 5 classifications to observe pulp vitality, apical/lateral canal spread, and crestal vs apical bone defects."
      badgeText="5 Classifications"
      darkMode={darkMode}
      continuous={true}
      cameraPresets={CAMERA_PRESETS}
      defaultCameraPosition={[2.6, 1.5, 5.1]}
      defaultCameraTarget={[0, -0.2, 0]}
      inspectorCard={
        <div className="rounded-lg p-3 bg-[#FAF8F3]/95 dark:bg-[#0B1F4D]/95 border border-[#D4D7DF] dark:border-[#1E3A7A] text-xs space-y-1.5">
          <div className="font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">{info.title}</div>
          <div className="text-[#1B3A8C] dark:text-[#C9A24B] font-semibold">{info.pulpStatus}</div>
          <p className="text-[#475569] dark:text-[#CBD5E1] leading-snug">{info.treatment}</p>
        </div>
      }
      onBuildScene={({ rootGroup, renderer, requestRender }) => {
        reqRenderRef.current = requestRender;
        const maxAniso = renderer.capabilities.getMaxAnisotropy();
        const dentinTex = createDentalSurfaceTexture('#ece0c4', '#cbb789', maxAniso, 20);

        // 1. Alveolar Bone Block (translucent cutaway)
        const boneMat = new THREE.MeshStandardMaterial({
          color: 0xd9c2a3,
          roughness: 0.85,
          transparent: true,
          opacity: 0.36,
          depthWrite: false,
          side: THREE.DoubleSide,
        });
        const boneMesh = new THREE.Mesh(new THREE.BoxGeometry(3.5, 2.2, 1.9), boneMat);
        boneMesh.position.y = -0.95;
        rootGroup.add(boneMesh);

        // 2. Gingival Soft Tissue Collar
        const gingivaMesh = new THREE.Mesh(
          new THREE.BoxGeometry(3.55, 0.38, 1.95),
          new THREE.MeshStandardMaterial({
            color: 0xd97583,
            roughness: 0.55,
            transparent: true,
            opacity: 0.45,
            depthWrite: false,
          })
        );
        gingivaMesh.position.y = 0.25;
        rootGroup.add(gingivaMesh);

        // 3. Molar Crown & Root Trunk + Mesial/Distal Roots (Cutaway translucent dentin so canals show)
        const dentinMat = new THREE.MeshPhysicalMaterial({
          map: dentinTex,
          color: 0xf1e6cc,
          roughness: 0.38,
          transparent: true,
          opacity: 0.68,
          depthWrite: false,
        });

        const crown = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 0.96, 0.98, 28), dentinMat);
        crown.position.y = 0.92;
        rootGroup.add(crown);

        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.88, 0.52, 28), dentinMat);
        trunk.position.y = 0.2;
        rootGroup.add(trunk);

        const rootMesial = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.14, 1.75, 24), dentinMat);
        rootMesial.position.set(-0.5, -0.9, 0);
        rootMesial.rotation.z = -0.09;
        rootGroup.add(rootMesial);

        const rootDistal = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.14, 1.75, 24), dentinMat);
        rootDistal.position.set(0.5, -0.9, 0);
        rootDistal.rotation.z = 0.09;
        rootGroup.add(rootDistal);

        // 4. Pulp Chamber & Root Canals (Color shifts Vital Pink <-> Necrotic Dark Amber)
        const pulpMat = new THREE.MeshStandardMaterial({
          color: 0xef4444,
          roughness: 0.4,
          emissive: 0x3b0d0d,
        });
        const pulpChamber = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.42, 0.42), pulpMat);
        pulpChamber.position.y = 0.65;
        rootGroup.add(pulpChamber);

        const canalMesial = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.035, 1.9, 16), pulpMat);
        canalMesial.position.set(-0.5, -0.82, 0);
        canalMesial.rotation.z = -0.09;
        rootGroup.add(canalMesial);

        const canalDistal = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.035, 1.9, 16), pulpMat);
        canalDistal.position.set(0.5, -0.82, 0);
        canalDistal.rotation.z = 0.09;
        rootGroup.add(canalDistal);

        // 5. Anatomical Pathways: Lateral Canals & Furcation Accessory Canal
        const pathwayGroup = new THREE.Group();
        const pathwayMat = new THREE.MeshStandardMaterial({
          color: 0xc9a24b,
          emissive: 0x4d3a10,
          roughness: 0.3,
        });

        const furcationCanal = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.42, 12), pathwayMat);
        furcationCanal.position.set(0, 0.25, 0);
        pathwayGroup.add(furcationCanal);

        const lateralCanalLeft = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.34, 12), pathwayMat);
        lateralCanalLeft.rotation.z = Math.PI / 2;
        lateralCanalLeft.position.set(-0.68, -0.85, 0);
        pathwayGroup.add(lateralCanalLeft);

        const lateralCanalRight = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.34, 12), pathwayMat);
        lateralCanalRight.rotation.z = Math.PI / 2;
        lateralCanalRight.position.set(0.68, -0.65, 0);
        pathwayGroup.add(lateralCanalRight);

        const apicalForamenGlow = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 16), pathwayMat);
        apicalForamenGlow.position.set(-0.58, -1.78, 0);
        pathwayGroup.add(apicalForamenGlow);
        rootGroup.add(pathwayGroup);

        // 6. Dynamic Lesion Volumes (Apical Endo Lesion, Furcation/Sinus Tract, Crestal Perio Defect)
        const endoLesionMat = new THREE.MeshStandardMaterial({
          color: 0xdc2626,
          transparent: true,
          opacity: 0.55,
          roughness: 0.4,
          depthWrite: false,
        });
        const endoApicalLesion = new THREE.Mesh(new THREE.SphereGeometry(0.55, 24, 24), endoLesionMat);
        endoApicalLesion.position.set(-0.55, -1.8, 0);
        endoApicalLesion.renderOrder = 1;
        rootGroup.add(endoApicalLesion);

        const sinusTract = new THREE.Mesh(
          new THREE.CylinderGeometry(0.12, 0.14, 1.9, 16),
          endoLesionMat
        );
        sinusTract.position.set(-0.82, -0.78, 0);
        sinusTract.rotation.z = -0.09;
        sinusTract.renderOrder = 1;
        rootGroup.add(sinusTract);

        const perioLesionMat = new THREE.MeshStandardMaterial({
          color: 0xf59e0b,
          transparent: true,
          opacity: 0.52,
          roughness: 0.45,
          depthWrite: false,
        });
        const perioCrestalDefect = new THREE.Mesh(
          new THREE.CylinderGeometry(0.68, 0.25, 1.5, 24),
          perioLesionMat
        );
        perioCrestalDefect.position.set(-0.82, -0.55, 0);
        perioCrestalDefect.renderOrder = 1;
        rootGroup.add(perioCrestalDefect);

        const furcationLesion = new THREE.Mesh(
          new THREE.SphereGeometry(0.32, 20, 20),
          new THREE.MeshStandardMaterial({
            color: 0xef4444,
            transparent: true,
            opacity: 0.48,
            depthWrite: false,
          })
        );
        furcationLesion.position.set(0, -0.15, 0);
        furcationLesion.renderOrder = 1;
        rootGroup.add(furcationLesion);

        return {
          update: (elapsed) => {
            const s = stateRef.current;
            boneMat.opacity = s.boneOpacity;
            pathwayGroup.visible = s.showPathways;

            const pulse = 0.94 + 0.08 * Math.sin(elapsed * 3.2);
            const cls = s.selectedClass;

            // Pulp vitality color: vital = healthy pink-red; necrotic = muted brown-amber
            const isVital = cls === 'primary-perio';
            pulpMat.color.setHex(isVital ? 0xf43f5e : 0x78350f);
            pulpMat.emissive.setHex(isVital ? 0x4c0519 : 0x1c0d02);

            const hasEndo = cls !== 'primary-perio';
            const hasPerio = cls !== 'primary-endo';
            const isNarrowTract = cls === 'primary-endo';

            endoApicalLesion.visible = hasEndo;
            endoApicalLesion.scale.setScalar(
              cls === 'true-combined' ? 1.18 * pulse : 0.95 * pulse
            );

            sinusTract.visible = isNarrowTract || cls === 'primary-endo-sec-perio';
            furcationLesion.visible = cls === 'primary-endo' || cls === 'true-combined' || cls === 'primary-endo-sec-perio';
            furcationLesion.scale.setScalar(0.95 * pulse);

            perioCrestalDefect.visible = hasPerio;
            perioCrestalDefect.scale.set(
              cls === 'primary-perio' || cls === 'true-combined' ? 1.12 : 0.78,
              cls === 'primary-perio-sec-endo' || cls === 'true-combined' ? 1.15 : 0.85,
              1.0
            );
          },
          dispose: () => {
            dentinTex.dispose();
          },
        };
      }}
      renderDockControls={() => (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          <div className="lg:col-span-7 flex flex-wrap gap-1.5">
            {(Object.keys(ENDO_PERIO_CLASSES) as EndoPerioClassId[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setSelectedClass(key)}
                className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedClass === key
                    ? 'bg-[#1B3A8C] text-[#FAF8F3] dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                    : 'bg-[#E6E8EC] text-[#0B1F4D] hover:bg-[#D4D7DF] dark:bg-[#132963] dark:text-[#E6E8EC]'
                }`}
              >
                {ENDO_PERIO_CLASSES[key].shortLabel}
              </button>
            ))}
          </div>

          <div className="lg:col-span-5 flex flex-wrap items-center lg:justify-end gap-4">
            <label className="w-full sm:w-48 text-xs font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">
              <div className="flex justify-between mb-1">
                <span>Bone Opacity</span>
                <span className="font-mono-tabular text-[#1B3A8C] dark:text-[#C9A24B]">
                  {Math.round(boneOpacity * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0.1}
                max={0.75}
                step={0.05}
                value={boneOpacity}
                onChange={(e) => setBoneOpacity(Number(e.target.value))}
                className="w-full accent-[#1B3A8C] dark:accent-[#C9A24B] cursor-pointer"
              />
            </label>

            <button
              type="button"
              onClick={() => setShowPathways((v) => !v)}
              className={`px-3 py-2 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                showPathways
                  ? 'border-[#1B3A8C] bg-[#1B3A8C]/10 text-[#1B3A8C] dark:border-[#C9A24B] dark:bg-[#C9A24B]/15 dark:text-[#C9A24B]'
                  : 'border-[#D4D7DF] dark:border-[#1E3A7A] text-[#0B1F4D] dark:text-[#FAF8F3]'
              }`}
            >
              {showPathways ? 'Accessory Canals: ON' : 'Accessory Canals: OFF'}
            </button>
          </div>
        </div>
      )}
    />
  );
};
