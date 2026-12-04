import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ThreeSandboxStage, type CameraPreset } from '../../../components/three/ThreeSandboxStage';
import { createDentalSurfaceTexture } from '../../../utils/dentalGeometry';

type CanalZone = 'coronal' | 'middle' | 'apical';
type InfectionMode = 'primary' | 'post-treatment';

const CAMERA_PRESETS: CameraPreset[] = [
  { id: 'longitudinal', label: 'Full Canal Gradient', position: [3.4, 0.8, 4.8], target: [0, -0.1, 0] },
  { id: 'coronal', label: 'Coronal Zone', position: [2.4, 1.4, 3.0], target: [0, 0.85, 0] },
  { id: 'apical', label: 'Apical Zone', position: [2.4, -1.2, 3.0], target: [0, -1.15, 0] },
];

interface CanalGradient3DSandboxProps {
  darkMode: boolean;
}

export const CanalGradient3DSandbox: React.FC<CanalGradient3DSandboxProps> = ({ darkMode }) => {
  const [daysNecrotic, setDaysNecrotic] = useState<number>(21);
  const [zoneFocus, setZoneFocus] = useState<CanalZone>('apical');
  const [infectionMode, setInfectionMode] = useState<InfectionMode>('primary');

  const stateRef = useRef({ daysNecrotic, zoneFocus, infectionMode });
  stateRef.current = { daysNecrotic, zoneFocus, infectionMode };
  const reqRenderRef = useRef<() => void>(() => {});

  useEffect(() => {
    reqRenderRef.current();
  }, [daysNecrotic, zoneFocus, infectionMode]);

  const obligateRatio = Math.min(92, Math.round(18 + (daysNecrotic / 28) * 74));
  const facultativeRatio = 100 - obligateRatio;

  return (
    <ThreeSandboxStage
      title="3D Root Canal Ecological Gradient & Microbiota Shift"
      subtitle="Scrub necrosis duration (days to weeks) to observe O2 drop, nutrient shift, and transition from facultative to obligate anaerobic bacteria."
      badgeText=">400 Microbial Species"
      darkMode={darkMode}
      continuous={true}
      cameraPresets={CAMERA_PRESETS}
      defaultCameraPosition={[3.4, 0.8, 4.8]}
      defaultCameraTarget={[0, -0.1, 0]}
      inspectorCard={
        <div className="rounded-lg p-3 bg-[#FAF8F3]/95 dark:bg-[#0B1F4D]/95 border border-[#D4D7DF] dark:border-[#1E3A7A] text-xs space-y-1.5">
          <div className="font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
            {zoneFocus === 'coronal'
              ? 'Coronal Region'
              : zoneFocus === 'middle'
              ? 'Middle Third'
              : 'Apical Region'}
          </div>
          <div className="font-mono-tabular text-[#1B3A8C] dark:text-[#C9A24B]">
            Day {daysNecrotic}: {obligateRatio}% Obligate · {facultativeRatio}% Facultative
          </div>
          <p className="text-[#475569] dark:text-[#CBD5E1] leading-snug">
            {zoneFocus === 'coronal'
              ? 'Higher O2 tension, salivary carbohydrates, higher bacterial counts, more accessible to treatment.'
              : zoneFocus === 'middle'
              ? 'Transitional O2 tension; mixed facultative/obligate consortia and microbial metabolic by-products.'
              : 'Lower O2 tension, nutrients from periradicular tissue fluid proteins & glycoproteins, lower counts, less accessible.'}
          </p>
          {infectionMode === 'post-treatment' && (
            <p className="text-amber-700 dark:text-amber-300 font-semibold">
              Post-treatment disease: Fungi (Candida spp.) & persistent species appear more frequently.
            </p>
          )}
        </div>
      }
      onBuildScene={({ rootGroup, renderer, requestRender }) => {
        reqRenderRef.current = requestRender;
        const dummy = new THREE.Object3D();
        const maxAniso = renderer.capabilities.getMaxAnisotropy();
        const dentinTex = createDentalSurfaceTexture('#eadec3', '#c8b387', maxAniso, 24);

        // Longitudinal Cutaway Tooth Shell (half cylinder)
        const dentinMat = new THREE.MeshPhysicalMaterial({
          map: dentinTex,
          color: 0xf1e5cb,
          roughness: 0.4,
          transparent: true,
          opacity: 0.82,
          side: THREE.DoubleSide,
        });
        const outerWall = new THREE.Mesh(
          new THREE.CylinderGeometry(0.95, 0.36, 3.6, 32, 1, false, 0, Math.PI * 1.18),
          dentinMat
        );
        outerWall.rotation.y = Math.PI * 0.41;
        rootGroup.add(outerWall);

        // Zone Highlight Rings (Coronal, Middle, Apical)
        const zoneRingGeo = new THREE.TorusGeometry(0.56, 0.025, 12, 48);
        zoneRingGeo.rotateX(Math.PI / 2);
        const zoneRingMat = new THREE.MeshBasicMaterial({ color: 0xc9a24b });
        const zoneRing = new THREE.Mesh(zoneRingGeo, zoneRingMat);
        rootGroup.add(zoneRing);

        // Oxygen Gradient Inner Glow Column
        const o2ColumnMat = new THREE.MeshBasicMaterial({
          color: 0x38bdf8,
          transparent: true,
          opacity: 0.16,
          depthWrite: false,
        });
        const o2Column = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.08, 3.3, 24), o2ColumnMat);
        rootGroup.add(o2Column);

        // InstancedMesh 1: Facultative Cocci (Blue spheres)
        const facCount = 48;
        const facSeeds = Array.from({ length: facCount }, (_, i) => ({
          yNorm: (i / facCount) * 2 - 1, // -1 (apical) to +1 (coronal)
          angle: i * 2.399,
          radius: 0.06 + (i % 5) * 0.035,
          phase: i * 0.7,
        }));
        const facMesh = new THREE.InstancedMesh(
          new THREE.SphereGeometry(0.048, 12, 12),
          new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.3 }),
          facCount
        );
        facMesh.frustumCulled = false;
        rootGroup.add(facMesh);

        // InstancedMesh 2: Obligate Anaerobes (Amber/Coral rods)
        const obCount = 60;
        const obSeeds = Array.from({ length: obCount }, (_, i) => ({
          yNorm: (i / obCount) * 2 - 1,
          angle: i * 1.9 + 0.5,
          radius: 0.04 + (i % 4) * 0.03,
          phase: i * 0.5,
        }));
        const obMesh = new THREE.InstancedMesh(
          new THREE.CapsuleGeometry(0.028, 0.085, 6, 10),
          new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.35 }),
          obCount
        );
        obMesh.frustumCulled = false;
        rootGroup.add(obMesh);

        // InstancedMesh 3: Fungi / Candida (Gold larger oval cells in post-treatment)
        const fungiCount = 16;
        const fungiMesh = new THREE.InstancedMesh(
          new THREE.SphereGeometry(0.072, 14, 14),
          new THREE.MeshStandardMaterial({ color: 0xc9a24b, roughness: 0.25, metalness: 0.15 }),
          fungiCount
        );
        fungiMesh.frustumCulled = false;
        rootGroup.add(fungiMesh);

        return {
          update: (elapsed) => {
            const s = stateRef.current;
            const tDays = s.daysNecrotic / 28; // 0 -> 1

            zoneRing.position.y =
              s.zoneFocus === 'coronal' ? 1.05 : s.zoneFocus === 'middle' ? 0.0 : -1.15;
            const ringScale = s.zoneFocus === 'coronal' ? 1.45 : s.zoneFocus === 'middle' ? 1.05 : 0.72;
            zoneRing.scale.setScalar(ringScale);

            o2ColumnMat.opacity = 0.07 + (1 - tDays) * 0.18;

            // Update Facultative instances (predominate early / coronally)
            for (let i = 0; i < facCount; i++) {
              const seed = facSeeds[i];
              const visibleThreshold = 1 - tDays * 0.65;
              const isActive = seed.yNorm > -visibleThreshold;
              const y = seed.yNorm * 1.55;
              const r = seed.radius * (1 + seed.yNorm * 0.45);
              const ang = seed.angle + elapsed * 0.45;
              dummy.position.set(Math.cos(ang) * r, y + Math.sin(elapsed * 1.5 + seed.phase) * 0.04, Math.sin(ang) * r);
              dummy.rotation.set(0, 0, 0);
              dummy.scale.setScalar(isActive ? 1 : 0.001);
              dummy.updateMatrix();
              facMesh.setMatrixAt(i, dummy.matrix);
            }
            facMesh.instanceMatrix.needsUpdate = true;

            // Update Obligate instances (predominate as days increase, especially apically)
            for (let i = 0; i < obCount; i++) {
              const seed = obSeeds[i];
              const activeFraction = 0.15 + tDays * 0.85;
              const isActive = i / obCount < activeFraction;
              const y = THREE.MathUtils.lerp(-1.55, 0.95, (seed.yNorm + 1) * 0.5);
              const r = seed.radius * (y > 0 ? 1.3 : 0.65);
              const ang = seed.angle - elapsed * 0.35;
              dummy.position.set(Math.cos(ang) * r, y + Math.cos(elapsed * 1.4 + seed.phase) * 0.03, Math.sin(ang) * r);
              dummy.rotation.set(elapsed * 0.4 + seed.phase, ang, 0.5);
              dummy.scale.setScalar(isActive ? 1 : 0.001);
              dummy.updateMatrix();
              obMesh.setMatrixAt(i, dummy.matrix);
            }
            obMesh.instanceMatrix.needsUpdate = true;

            // Fungi visible in post-treatment persistent disease
            fungiMesh.visible = s.infectionMode === 'post-treatment';
            if (fungiMesh.visible) {
              for (let i = 0; i < fungiCount; i++) {
                const ang = i * 1.4 + elapsed * 0.25;
                const y = -1.2 + (i / fungiCount) * 2.2;
                const r = 0.08 + (i % 3) * 0.04;
                dummy.position.set(Math.cos(ang) * r, y, Math.sin(ang) * r);
                dummy.rotation.set(0, 0, 0);
                dummy.scale.set(1, 1.35, 1);
                dummy.updateMatrix();
                fungiMesh.setMatrixAt(i, dummy.matrix);
              }
              fungiMesh.instanceMatrix.needsUpdate = true;
            }
          },
          dispose: () => {
            dentinTex.dispose();
          },
        };
      }}
      renderDockControls={() => (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          <div className="lg:col-span-4 flex flex-wrap gap-1.5">
            {(['coronal', 'middle', 'apical'] as CanalZone[]).map((z) => (
              <button
                key={z}
                type="button"
                onClick={() => setZoneFocus(z)}
                className={`px-3 py-2 rounded-lg text-xs font-semibold capitalize transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  zoneFocus === z
                    ? 'bg-[#1B3A8C] text-[#FAF8F3] dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                    : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132963] dark:text-[#E6E8EC]'
                }`}
              >
                {z} Zone
              </button>
            ))}
          </div>

          <label className="lg:col-span-4 block text-xs font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">
            <div className="flex justify-between mb-1">
              <span>Necrosis Progression (O2 Depletion)</span>
              <span className="font-mono-tabular text-[#1B3A8C] dark:text-[#C9A24B]">
                Day {daysNecrotic} ({obligateRatio}% Obligate)
              </span>
            </div>
            <input
              type="range"
              min={1}
              max={28}
              step={1}
              value={daysNecrotic}
              onChange={(e) => setDaysNecrotic(Number(e.target.value))}
              className="w-full accent-[#1B3A8C] dark:accent-[#C9A24B] cursor-pointer"
            />
          </label>

          <div className="lg:col-span-4 flex flex-wrap lg:justify-end gap-1.5">
            <button
              type="button"
              onClick={() => setInfectionMode('primary')}
              className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                infectionMode === 'primary'
                  ? 'bg-[#1B3A8C] text-[#FAF8F3] dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                  : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132963] dark:text-[#E6E8EC]'
              }`}
            >
              Primary Infection
            </button>
            <button
              type="button"
              onClick={() => setInfectionMode('post-treatment')}
              className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                infectionMode === 'post-treatment'
                  ? 'bg-[#1B3A8C] text-[#FAF8F3] dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                  : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132963] dark:text-[#E6E8EC]'
              }`}
            >
              Post-Treatment (+Candida)
            </button>
          </div>
        </div>
      )}
    />
  );
};
