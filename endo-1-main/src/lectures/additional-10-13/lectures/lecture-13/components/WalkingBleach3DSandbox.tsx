import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ThreeSandboxStage, type CameraPreset } from '../../../components/three/ThreeSandboxStage';
import { createDentalSurfaceTexture } from '../../../utils/dentalGeometry';

type BleachMethod = 'walking' | 'thermocatalytic';

const CAMERA_PRESETS: CameraPreset[] = [
  { id: 'cutaway', label: 'Pulp Chamber Cutaway', position: [3.2, 1.5, 4.6], target: [0, 0.25, 0] },
  { id: 'cervical', label: 'Cervical Barrier', position: [2.5, 0.4, 2.8], target: [0, 0.1, 0] },
];

interface WalkingBleach3DSandboxProps {
  darkMode: boolean;
}

export const WalkingBleach3DSandbox: React.FC<WalkingBleach3DSandboxProps> = ({ darkMode }) => {
  const [method, setMethod] = useState<BleachMethod>('walking');
  const [hasBarrier, setHasBarrier] = useState<boolean>(true);
  const [weeksElapsed, setWeeksElapsed] = useState<number>(2);
  const [explode, setExplode] = useState<number>(0.15);

  const stateRef = useRef({ method, hasBarrier, weeksElapsed, explode });
  stateRef.current = { method, hasBarrier, weeksElapsed, explode };
  const reqRenderRef = useRef<() => void>(() => {});

  useEffect(() => {
    reqRenderRef.current();
  }, [method, hasBarrier, weeksElapsed, explode]);

  const cervicalRiskHigh = !hasBarrier || method === 'thermocatalytic';

  return (
    <ThreeSandboxStage
      title="3D Walking Bleach & 2 mm GIC Cervical Barrier Assembly"
      subtitle="Inspect the 2 mm glass ionomer barrier sealing dentinal tubules at the orifice vs external cervical resorption risk with >30% H2O2 + heat."
      badgeText="Intracoronal Bleaching"
      darkMode={darkMode}
      continuous={cervicalRiskHigh}
      cameraPresets={CAMERA_PRESETS}
      defaultCameraPosition={[3.2, 1.5, 4.6]}
      defaultCameraTarget={[0, 0.25, 0]}
      inspectorCard={
        <div className="rounded-lg p-3 bg-[#FAF8F3]/95 dark:bg-[#0B1F4D]/95 border border-[#D4D7DF] dark:border-[#1E3A7A] text-xs space-y-1.5">
          <div className="font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
            {method === 'walking' ? 'Walking Bleach (Sodium Perborate + H2O)' : 'Thermocatalytic (>30% H2O2 + Heat)'}
          </div>
          <div className="font-mono-tabular text-[#1B3A8C] dark:text-[#C9A24B]">
            2 mm GIC Barrier: {hasBarrier ? 'PRESENT (Safe)' : 'MISSING (High Risk)'}
          </div>
          <p className="text-[#475569] dark:text-[#CBD5E1] leading-snug">
            {cervicalRiskHigh
              ? 'Warning: Missing cervical barrier or >30% H2O2 + heat allows peroxide leakage through dentinal tubules -> External Cervical Resorption risk.'
              : 'Safe Protocol: 2 mm GIC seals the orifice tubules while sodium perborate lightens dentin over 1–2 week recall.'}
          </p>
        </div>
      }
      onBuildScene={({ rootGroup, renderer, requestRender }) => {
        reqRenderRef.current = requestRender;
        const maxAniso = renderer.capabilities.getMaxAnisotropy();
        const dentinTex = createDentalSurfaceTexture('#dcc89d', '#b89f6d', maxAniso, 22);

        // 1. Gingival / Cervical PDL Ring
        const gingivaRing = new THREE.Mesh(
          new THREE.TorusGeometry(0.68, 0.14, 16, 40, Math.PI * 1.3),
          new THREE.MeshStandardMaterial({ color: 0xd97583, roughness: 0.55 })
        );
        gingivaRing.rotation.x = Math.PI / 2;
        gingivaRing.rotation.z = -Math.PI * 0.15;
        gingivaRing.position.y = 0.05;
        rootGroup.add(gingivaRing);

        // 2. Incisor Root + Crown Cutaway (Dentin color lightens as weeksElapsed increases!)
        const toothMat = new THREE.MeshPhysicalMaterial({
          map: dentinTex,
          color: 0xa88f6c,
          roughness: 0.35,
          clearcoat: 0.5,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.88,
        });

        const rootGeo = new THREE.CylinderGeometry(0.58, 0.16, 2.0, 32, 1, false, 0, Math.PI * 1.25);
        const rootMesh = new THREE.Mesh(rootGeo, toothMat);
        rootMesh.position.y = -0.95;
        rootMesh.rotation.y = Math.PI * 0.38;
        rootGroup.add(rootMesh);

        const crownGeo = new THREE.CylinderGeometry(0.45, 0.62, 1.55, 32, 1, false, 0, Math.PI * 1.25);
        const crownMesh = new THREE.Mesh(crownGeo, toothMat);
        crownMesh.position.y = 0.82;
        crownMesh.rotation.y = Math.PI * 0.38;
        rootGroup.add(crownMesh);

        // 3. Gutta-Percha Root Filling (below cervical orifice)
        const gpMesh = new THREE.Mesh(
          new THREE.CylinderGeometry(0.14, 0.05, 1.85, 20),
          new THREE.MeshStandardMaterial({ color: 0xe66b7a, roughness: 0.45 })
        );
        gpMesh.position.y = -0.95;
        rootGroup.add(gpMesh);

        // 4. 2 mm Glass Ionomer Cement (GIC) Cervical Barrier
        const gicBarrier = new THREE.Mesh(
          new THREE.CylinderGeometry(0.26, 0.2, 0.24, 24),
          new THREE.MeshStandardMaterial({
            color: 0x38bdf8,
            roughness: 0.3,
            emissive: 0x0c4a6e,
          })
        );
        gicBarrier.position.y = 0.08;
        rootGroup.add(gicBarrier);

        // 5. Intracoronal Bleaching Paste (Sodium Perborate or H2O2)
        const pasteMat = new THREE.MeshStandardMaterial({
          color: 0xfef3c7,
          roughness: 0.45,
          emissive: 0x451a03,
        });
        const pasteMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.72, 24), pasteMat);
        pasteMesh.position.y = 0.62;
        rootGroup.add(pasteMesh);

        // 6. Temporary / Composite Coronal Seal
        const sealMesh = new THREE.Mesh(
          new THREE.CylinderGeometry(0.32, 0.28, 0.28, 24),
          new THREE.MeshStandardMaterial({ color: 0x1b3a8c, roughness: 0.3 })
        );
        sealMesh.position.y = 1.22;
        rootGroup.add(sealMesh);

        // 7. Cervical Resorption Alert Halo (flashes when barrier missing or H2O2 + heat)
        const resorptionRing = new THREE.Mesh(
          new THREE.TorusGeometry(0.62, 0.06, 16, 40),
          new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.7 })
        );
        resorptionRing.rotation.x = Math.PI / 2;
        resorptionRing.position.y = 0.05;
        rootGroup.add(resorptionRing);

        const _darkTooth = new THREE.Color(0x8c7254);
        const _brightTooth = new THREE.Color(0xf5f2e8);

        return {
          update: (elapsed) => {
            const s = stateRef.current;
            const ex = s.explode;

            // Tooth shade brightens from necrotic dark brown -> ivory over 0..2 weeks
            const shadeT = s.weeksElapsed / 2;
            toothMat.color.copy(_darkTooth).lerp(_brightTooth, shadeT);

            gicBarrier.visible = s.hasBarrier;
            gicBarrier.position.y = 0.08 + ex * 0.35;
            pasteMesh.position.y = 0.62 + ex * 0.8;
            sealMesh.position.y = 1.22 + ex * 1.3;

            pasteMat.color.setHex(s.method === 'walking' ? 0xfef3c7 : 0xfca5a5);
            pasteMat.emissive.setHex(s.method === 'walking' ? 0x1e293b : 0x7f1d1d);

            const showRisk = !s.hasBarrier || s.method === 'thermocatalytic';
            resorptionRing.visible = showRisk;
            if (showRisk) {
              const pulse = 0.5 + 0.5 * Math.sin(elapsed * 4.5);
              (resorptionRing.material as THREE.MeshBasicMaterial).opacity = 0.35 + pulse * 0.55;
              resorptionRing.scale.setScalar(0.98 + pulse * 0.08);
            }
          },
          dispose: () => {
            dentinTex.dispose();
          },
        };
      }}
      renderDockControls={() => (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          <div className="lg:col-span-5 flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setMethod('walking')}
              className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                method === 'walking'
                  ? 'bg-[#1B3A8C] text-[#FAF8F3] dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                  : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132963] dark:text-[#E6E8EC]'
              }`}
            >
              Walking Bleach (Sodium Perborate)
            </button>
            <button
              type="button"
              onClick={() => setMethod('thermocatalytic')}
              className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                method === 'thermocatalytic'
                  ? 'bg-[#1B3A8C] text-[#FAF8F3] dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                  : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132963] dark:text-[#E6E8EC]'
              }`}
            >
              Thermocatalytic (&gt;30% H2O2 + Heat)
            </button>
          </div>

          <div className="lg:col-span-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block text-xs font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">
              <div className="flex justify-between mb-1">
                <span>Recall Time</span>
                <span className="font-mono-tabular text-[#1B3A8C] dark:text-[#C9A24B]">
                  Week {weeksElapsed}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={2}
                step={0.5}
                value={weeksElapsed}
                onChange={(e) => setWeeksElapsed(Number(e.target.value))}
                className="w-full accent-[#1B3A8C] dark:accent-[#C9A24B] cursor-pointer"
              />
            </label>

            <label className="block text-xs font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">
              <div className="flex justify-between mb-1">
                <span>Exploded Seal</span>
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

          <div className="lg:col-span-3 flex lg:justify-end">
            <button
              type="button"
              onClick={() => setHasBarrier((v) => !v)}
              className={`px-3 py-2 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                hasBarrier
                  ? 'border-emerald-600 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200'
                  : 'border-rose-600 bg-rose-50 text-rose-900 dark:bg-rose-950/40 dark:text-rose-200'
              }`}
            >
              {hasBarrier ? '2 mm GIC Barrier: ON' : '2 mm GIC Barrier: OFF'}
            </button>
          </div>
        </div>
      )}
    />
  );
};
