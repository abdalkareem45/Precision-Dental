import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ThreeSandboxStage, type CameraPreset } from '../../../components/three/ThreeSandboxStage';
import { createDentalSurfaceTexture } from '../../../utils/dentalGeometry';

type SurgeryMode = 'perforation' | 'hemisection' | 'resection';
type PerfZone = 'coronal' | 'middle' | 'apical';

const CAMERA_PRESETS: CameraPreset[] = [
  { id: 'front', label: 'Surgical View', position: [2.8, 1.4, 4.8], target: [0, 0.1, 0] },
  { id: 'furcation', label: 'Furcation / Crown', position: [3.6, 2.2, 3.6], target: [0, 0.35, 0] },
];

interface PerforationResection3DSandboxProps {
  darkMode: boolean;
}

export const PerforationResection3DSandbox: React.FC<PerforationResection3DSandboxProps> = ({
  darkMode,
}) => {
  const [mode, setMode] = useState<SurgeryMode>('perforation');
  const [perfZone, setPerfZone] = useState<PerfZone>('coronal');
  const [separateAmount, setSeparateAmount] = useState<number>(0.6);

  const stateRef = useRef({ mode, perfZone, separateAmount });
  stateRef.current = { mode, perfZone, separateAmount };
  const reqRenderRef = useRef<() => void>(() => {});

  useEffect(() => {
    reqRenderRef.current();
  }, [mode, perfZone, separateAmount]);

  const modeSummary =
    mode === 'perforation'
      ? perfZone === 'coronal'
        ? 'Coronal / Furcation Perforation: Closest to gingival sulcus -> high risk of epithelial downgrowth & periodontal pocket.'
        : perfZone === 'middle'
        ? 'Middle Third Perforation: Favorable healing prognosis if sealed promptly and remaining canals are accessible.'
        : 'Apical Third Perforation: Greatest chance of healing; distant from gingival sulcus epithelial migration.'
      : mode === 'hemisection'
      ? 'Mandibular Molar Hemisection: Complete RCT first, then remove untreatable half (e.g. mesial root) or separate & crown roots individually.'
      : 'Maxillary Molar Root Resection: Complete RCT first, then amputate one root without removing the coronal tooth structure.';

  return (
    <ThreeSandboxStage
      title="3D Perforation Prognosis, Hemisection & Root Resection Planner"
      subtitle="Compare perforation healing zones (coronal/furcation vs middle/apical) and surgical root removal after completed RCT."
      badgeText="Surgical Management"
      darkMode={darkMode}
      cameraPresets={CAMERA_PRESETS}
      defaultCameraPosition={[2.8, 1.4, 4.8]}
      defaultCameraTarget={[0, 0.1, 0]}
      inspectorCard={
        <div className="rounded-lg p-3 bg-[#FAF8F3]/95 dark:bg-[#0B1F4D]/95 border border-[#D4D7DF] dark:border-[#1E3A7A] text-xs space-y-1.5">
          <div className="font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
            {mode === 'perforation'
              ? `Root Perforation (${perfZone.toUpperCase()})`
              : mode === 'hemisection'
              ? 'Mandibular Molar Hemisection'
              : 'Maxillary Molar Root Resection'}
          </div>
          <p className="text-[#475569] dark:text-[#CBD5E1] leading-snug">{modeSummary}</p>
        </div>
      }
      onBuildScene={({ rootGroup, renderer, requestRender }) => {
        reqRenderRef.current = requestRender;
        const maxAniso = renderer.capabilities.getMaxAnisotropy();
        const dentinTex = createDentalSurfaceTexture('#ede2c5', '#cdb98c', maxAniso, 20);

        const toothMat = new THREE.MeshPhysicalMaterial({
          map: dentinTex,
          color: 0xf4ebd2,
          roughness: 0.35,
          clearcoat: 0.35,
        });
        const removedMat = new THREE.MeshStandardMaterial({
          color: 0xef4444,
          roughness: 0.45,
          transparent: true,
          opacity: 0.58,
        });
        const rctFillMat = new THREE.MeshStandardMaterial({
          color: 0xe66b7a,
          roughness: 0.4,
        });

        // Group A: Perforation Tooth
        const perfGroup = new THREE.Group();
        const perfCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.85, 0.9, 28), toothMat);
        perfCrown.position.y = 0.88;
        perfGroup.add(perfCrown);

        const perfRootL = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.14, 1.75, 24), toothMat);
        perfRootL.position.set(-0.46, -0.45, 0);
        perfRootL.rotation.z = -0.08;
        perfGroup.add(perfRootL);

        const perfRootR = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.14, 1.75, 24), toothMat);
        perfRootR.position.set(0.46, -0.45, 0);
        perfRootR.rotation.z = 0.08;
        perfGroup.add(perfRootR);

        // Gingival sulcus plane
        const sulcusPlane = new THREE.Mesh(
          new THREE.RingGeometry(0.7, 1.45, 32),
          new THREE.MeshStandardMaterial({
            color: 0xd97583,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.55,
          })
        );
        sulcusPlane.rotation.x = Math.PI / 2;
        sulcusPlane.position.y = 0.32;
        perfGroup.add(sulcusPlane);

        // Perforation indicator marker
        const perfMarkerMat = new THREE.MeshStandardMaterial({
          color: 0xef4444,
          emissive: 0x550000,
          roughness: 0.25,
        });
        const perfMarker = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 20), perfMarkerMat);
        perfGroup.add(perfMarker);
        rootGroup.add(perfGroup);

        // Group B: Hemisection (Mandibular Molar split in half: Mesial removed vs Distal kept + RCT)
        const hemiGroup = new THREE.Group();
        const hemiDistalHalf = new THREE.Group();
        const distalCrown = new THREE.Mesh(
          new THREE.CylinderGeometry(0.95, 0.85, 0.9, 24, 1, false, 0, Math.PI),
          toothMat
        );
        distalCrown.position.y = 0.88;
        hemiDistalHalf.add(distalCrown);
        const distalRootMat = new THREE.MeshPhysicalMaterial({
          map: dentinTex,
          color: 0xf4ebd2,
          roughness: 0.35,
          clearcoat: 0.35,
          transparent: true,
          opacity: 0.68,
          depthWrite: false,
        });
        const distalRoot = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.15, 1.75, 24), distalRootMat);
        distalRoot.position.set(0.45, -0.45, 0);
        distalRoot.renderOrder = 1;
        hemiDistalHalf.add(distalRoot);
        const distalGP = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.04, 1.65, 12), rctFillMat);
        distalGP.position.set(0.45, -0.42, 0);
        hemiDistalHalf.add(distalGP);
        hemiGroup.add(hemiDistalHalf);

        const hemiMesialHalf = new THREE.Group();
        const mesialCrown = new THREE.Mesh(
          new THREE.CylinderGeometry(0.95, 0.85, 0.9, 24, 1, false, Math.PI, Math.PI),
          removedMat
        );
        mesialCrown.position.y = 0.88;
        hemiMesialHalf.add(mesialCrown);
        const mesialRoot = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.15, 1.75, 24), removedMat);
        mesialRoot.position.set(-0.45, -0.45, 0);
        hemiMesialHalf.add(mesialRoot);
        hemiGroup.add(hemiMesialHalf);
        rootGroup.add(hemiGroup);

        // Group C: Root Resection (Maxillary 3-rooted molar: crown intact, 1 root amputated)
        const resectGroup = new THREE.Group();
        const maxCrown = new THREE.Mesh(new THREE.CylinderGeometry(1.08, 0.96, 0.95, 32), toothMat);
        maxCrown.position.y = 0.9;
        resectGroup.add(maxCrown);

        const maxRoot1 = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.12, 1.7, 20), toothMat);
        maxRoot1.position.set(0.48, -0.42, 0.32);
        resectGroup.add(maxRoot1);

        const maxRoot2 = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.13, 1.75, 20), toothMat);
        maxRoot2.position.set(0, -0.44, -0.48);
        resectGroup.add(maxRoot2);

        const amputatedRoot = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.12, 1.7, 20), removedMat);
        amputatedRoot.position.set(-0.48, -0.42, 0.32);
        resectGroup.add(amputatedRoot);
        rootGroup.add(resectGroup);

        return {
          update: () => {
            const s = stateRef.current;
            perfGroup.visible = s.mode === 'perforation';
            hemiGroup.visible = s.mode === 'hemisection';
            resectGroup.visible = s.mode === 'resection';

            if (s.mode === 'perforation') {
              if (s.perfZone === 'coronal') {
                perfMarker.position.set(-0.34, 0.22, 0.25);
                perfMarkerMat.color.setHex(0xef4444);
                perfMarkerMat.emissive.setHex(0x660000);
              } else if (s.perfZone === 'middle') {
                perfMarker.position.set(-0.5, -0.45, 0.26);
                perfMarkerMat.color.setHex(0xf59e0b);
                perfMarkerMat.emissive.setHex(0x553300);
              } else {
                perfMarker.position.set(-0.56, -1.1, 0.18);
                perfMarkerMat.color.setHex(0x10b981);
                perfMarkerMat.emissive.setHex(0x064e3b);
              }
            }

            if (s.mode === 'hemisection') {
              hemiMesialHalf.position.x = -s.separateAmount * 0.9;
              hemiMesialHalf.position.y = -s.separateAmount * 0.25;
            }

            if (s.mode === 'resection') {
              amputatedRoot.position.set(
                -0.48 - s.separateAmount * 0.65,
                -0.42 - s.separateAmount * 0.55,
                0.32 + s.separateAmount * 0.3
              );
            }
          },
          dispose: () => {
            dentinTex.dispose();
          },
        };
      }}
      renderDockControls={() => (
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'perforation' as SurgeryMode, label: 'Root Perforation Zones' },
              { id: 'hemisection' as SurgeryMode, label: 'Hemisection (Mandibular)' },
              { id: 'resection' as SurgeryMode, label: 'Root Resection (Maxillary)' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setMode(item.id)}
                className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  mode === item.id
                    ? 'bg-[#1B3A8C] text-[#FAF8F3] dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                    : 'bg-[#E6E8EC] text-[#0B1F4D] hover:bg-[#D4D7DF] dark:bg-[#132963] dark:text-[#E6E8EC]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {mode === 'perforation' ? (
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'coronal' as PerfZone, label: 'Coronal / Furcation (Poor)' },
                { id: 'middle' as PerfZone, label: 'Middle Third (Good)' },
                { id: 'apical' as PerfZone, label: 'Apical Third (Best)' },
              ].map((z) => (
                <button
                  key={z.id}
                  type="button"
                  onClick={() => setPerfZone(z.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    perfZone === z.id
                      ? 'border-[#1B3A8C] bg-[#1B3A8C]/10 text-[#1B3A8C] dark:border-[#C9A24B] dark:bg-[#C9A24B]/15 dark:text-[#C9A24B]'
                      : 'border-[#D4D7DF] dark:border-[#1E3A7A] text-[#0B1F4D] dark:text-[#FAF8F3]'
                  }`}
                >
                  {z.label}
                </button>
              ))}
            </div>
          ) : (
            <label className="w-full sm:w-56 text-xs font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">
              <div className="flex justify-between mb-1">
                <span>Surgical Removal Separation</span>
                <span className="font-mono-tabular text-[#1B3A8C] dark:text-[#C9A24B]">
                  {Math.round(separateAmount * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={separateAmount}
                onChange={(e) => setSeparateAmount(Number(e.target.value))}
                className="w-full accent-[#1B3A8C] dark:accent-[#C9A24B] cursor-pointer"
              />
            </label>
          )}
        </div>
      )}
    />
  );
};
