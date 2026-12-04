import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ThreeSandboxStage, type CameraPreset } from '../../../components/three/ThreeSandboxStage';
import { createDentalSurfaceTexture } from '../../../utils/dentalGeometry';

type BiofilmState = 'planktonic' | 'biofilm';
type AgentChallenge = 'none' | 'abx-1x' | 'abx-1000x' | 'pad-ros';

const CAMERA_PRESETS: CameraPreset[] = [
  { id: 'iso', label: 'Biofilm Architecture', position: [3.6, 2.2, 4.2], target: [0, 0, 0] },
  { id: 'top', label: 'Water Channels', position: [0.1, 4.6, 1.4], target: [0, 0, 0] },
];

interface BiofilmMatrix3DSandboxProps {
  darkMode: boolean;
}

export const BiofilmMatrix3DSandbox: React.FC<BiofilmMatrix3DSandboxProps> = ({ darkMode }) => {
  const [stateMode, setStateMode] = useState<BiofilmState>('biofilm');
  const [agent, setAgent] = useState<AgentChallenge>('none');
  const [showEps, setShowEps] = useState<boolean>(true);

  const stateRef = useRef({ stateMode, agent, showEps });
  stateRef.current = { stateMode, agent, showEps };
  const reqRenderRef = useRef<() => void>(() => {});

  useEffect(() => {
    reqRenderRef.current();
  }, [stateMode, agent, showEps]);

  const statusText =
    stateMode === 'planktonic'
      ? agent === 'none'
        ? 'Planktonic (unattached) cells floating above dentin—no protective EPS scaffold.'
        : 'Planktonic cells are killed at 1× standard antimicrobial/antibiotic concentration.'
      : agent === 'none'
      ? 'Sessile Biofilm: ~15% bacterial microcolonies embedded in ~85% EPS matrix with water channels (up to 300+ layers).'
      : agent === 'abx-1x'
      ? '1× Antibiotic fails: EPS matrix restricts penetration, starved stationary-phase cells resist, and persisters survive.'
      : agent === 'abx-1000x'
      ? '100–1000× MIC overcomes surface biofilm layers, yet deep specialized persister cells can still survive.'
      : 'PAD (¹O₂ / ROS) + mechanical debridement disrupts EPS matrix and oxidizes deep microcolonies.';

  return (
    <ThreeSandboxStage
      title="3D Endodontic Biofilm Architecture & Antimicrobial Resistance"
      subtitle="Compare planktonic cells vs 15% microcolonies in 85% EPS matrix with water channels, stationary-phase bacteria, and persisters."
      badgeText="100–1000× Resistance"
      darkMode={darkMode}
      continuous={true}
      cameraPresets={CAMERA_PRESETS}
      defaultCameraPosition={[3.6, 2.2, 4.2]}
      defaultCameraTarget={[0, 0, 0]}
      inspectorCard={
        <div className="rounded-lg p-3 bg-[#FAF8F3]/95 dark:bg-[#0B1F4D]/95 border border-[#D4D7DF] dark:border-[#1E3A7A] text-xs space-y-1.5">
          <div className="font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
            {stateMode === 'biofilm' ? 'Mature Biofilm (15% Cells / 85% EPS)' : 'Planktonic State'}
          </div>
          <p className="text-[#475569] dark:text-[#CBD5E1] leading-snug">{statusText}</p>
        </div>
      }
      onBuildScene={({ rootGroup, renderer, requestRender }) => {
        reqRenderRef.current = requestRender;
        const dummy = new THREE.Object3D();
        const maxAniso = renderer.capabilities.getMaxAnisotropy();
        const dentinTex = createDentalSurfaceTexture('#e8dcc0', '#cbb88b', maxAniso, 18);

        // Dentin Substrate Slab with Dentinal Tubule Openings
        const dentinSlab = new THREE.Mesh(
          new THREE.BoxGeometry(3.6, 0.45, 2.6),
          new THREE.MeshStandardMaterial({ map: dentinTex, color: 0xeeddba, roughness: 0.55 })
        );
        dentinSlab.position.y = -0.9;
        dentinSlab.receiveShadow = true;
        rootGroup.add(dentinSlab);

        const tubuleGeo = new THREE.CylinderGeometry(0.09, 0.09, 0.46, 16);
        const tubuleMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.9 });
        const tubuleMesh = new THREE.InstancedMesh(tubuleGeo, tubuleMat, 24);
        tubuleMesh.frustumCulled = false;
        let tIdx = 0;
        for (let x = -1.3; x <= 1.35; x += 0.52) {
          for (let z = -0.8; z <= 0.85; z += 0.55) {
            if (tIdx < 24) {
              dummy.position.set(x, -0.89, z);
              dummy.scale.setScalar(1);
              dummy.updateMatrix();
              tubuleMesh.setMatrixAt(tIdx++, dummy.matrix);
            }
          }
        }
        tubuleMesh.instanceMatrix.needsUpdate = true;
        rootGroup.add(tubuleMesh);

        // 85% EPS Matrix Towers separated by Water Channels
        const epsGroup = new THREE.Group();
        const epsMat = new THREE.MeshPhysicalMaterial({
          color: 0x38bdf8,
          roughness: 0.25,
          transparent: true,
          opacity: 0.34,
          depthWrite: false,
          clearcoat: 0.5,
        });
        const moundPositions: [number, number, number, number][] = [
          [-0.95, 0.0, -0.55, 0.72],
          [0.05, 0.12, -0.45, 0.85],
          [1.0, -0.05, -0.45, 0.68],
          [-0.7, 0.05, 0.55, 0.78],
          [0.45, 0.08, 0.58, 0.8],
        ];
        moundPositions.forEach(([x, y, z, r]) => {
          const mound = new THREE.Mesh(
            new THREE.CylinderGeometry(r * 0.65, r, 1.15 + y * 2, 24),
            epsMat
          );
          mound.position.set(x, -0.1, z);
          epsGroup.add(mound);
        });
        rootGroup.add(epsGroup);

        // 15% Bacterial Microcolonies (Outer active vs Deep stationary + Gold Persisters)
        const cellCount = 90;
        const cellSeeds = Array.from({ length: cellCount }, (_, i) => {
          const mound = moundPositions[i % moundPositions.length];
          const layer = (i % 6) / 5; // 0 = deep base, 1 = surface
          const ang = i * 2.1;
          const rad = (1 - layer * 0.4) * mound[3] * 0.55;
          return {
            bx: mound[0] + Math.cos(ang) * rad,
            by: -0.58 + layer * 0.92,
            bz: mound[2] + Math.sin(ang) * rad,
            layer,
            isPersister: i % 11 === 0,
            phase: i * 0.4,
          };
        });

        const cellGeo = new THREE.SphereGeometry(0.068, 12, 12);
        const cellMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 });
        const cellMesh = new THREE.InstancedMesh(cellGeo, cellMat, cellCount);
        cellMesh.frustumCulled = false;
        const _cBlue = new THREE.Color(0x1b3a8c);
        const _cGold = new THREE.Color(0xc9a24b);
        const _cDead = new THREE.Color(0x64748b);
        rootGroup.add(cellMesh);

        // Incoming Antimicrobial Particles (dropping from top)
        const agentCount = 45;
        const agentMesh = new THREE.InstancedMesh(
          new THREE.OctahedronGeometry(0.055, 0),
          new THREE.MeshBasicMaterial({ color: 0xef4444 }),
          agentCount
        );
        agentMesh.frustumCulled = false;
        rootGroup.add(agentMesh);

        return {
          update: (elapsed) => {
            const s = stateRef.current;
            epsGroup.visible = s.stateMode === 'biofilm' && s.showEps;

            for (let i = 0; i < cellCount; i++) {
              const c = cellSeeds[i];
              let alive = true;
              if (s.stateMode === 'planktonic') {
                const floatY = 0.05 + Math.sin(elapsed * 1.4 + c.phase) * 0.35 + (c.layer - 0.5) * 0.7;
                const floatX = c.bx + Math.cos(elapsed * 0.8 + c.phase) * 0.25;
                if (s.agent !== 'none') alive = false;
                dummy.position.set(floatX, floatY, c.bz);
                dummy.scale.setScalar(alive ? 1 : 0.22);
                cellMesh.setColorAt(i, alive ? _cBlue : _cDead);
              } else {
                if (s.agent === 'abx-1x') {
                  alive = c.layer < 0.85 || c.isPersister; // only superficial cells affected
                } else if (s.agent === 'abx-1000x') {
                  alive = c.layer < 0.3 || c.isPersister; // persisters & deepest cells survive
                } else if (s.agent === 'pad-ros') {
                  alive = c.isPersister && c.layer < 0.15; // PAD + singlet O2 penetrates deeply
                }
                dummy.position.set(c.bx, c.by, c.bz);
                dummy.scale.setScalar(alive ? (c.isPersister ? 1.2 : 0.95) : 0.25);
                cellMesh.setColorAt(
                  i,
                  !alive ? _cDead : c.isPersister ? _cGold : _cBlue
                );
              }
              dummy.updateMatrix();
              cellMesh.setMatrixAt(i, dummy.matrix);
            }
            cellMesh.instanceMatrix.needsUpdate = true;
            if (cellMesh.instanceColor) cellMesh.instanceColor.needsUpdate = true;

            // Antimicrobial agent wave
            agentMesh.visible = s.agent !== 'none';
            if (agentMesh.visible) {
              const countVisible = s.agent === 'abx-1x' ? 14 : agentCount;
              for (let i = 0; i < agentCount; i++) {
                if (i >= countVisible) {
                  dummy.scale.setScalar(0.001);
                } else {
                  const cycle = ((elapsed * 0.7 + i * 0.13) % 1);
                  const maxDepth =
                    s.stateMode === 'planktonic' || s.agent === 'pad-ros'
                      ? -0.65
                      : s.agent === 'abx-1000x'
                      ? -0.25
                      : 0.38;
                  const y = THREE.MathUtils.lerp(1.4, maxDepth, cycle);
                  dummy.position.set(
                    ((i % 7) - 3) * 0.45,
                    y,
                    (Math.floor(i / 7) - 3) * 0.32
                  );
                  dummy.scale.setScalar(1);
                }
                dummy.updateMatrix();
                agentMesh.setMatrixAt(i, dummy.matrix);
              }
              agentMesh.instanceMatrix.needsUpdate = true;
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
            <button
              type="button"
              onClick={() => setStateMode('planktonic')}
              className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                stateMode === 'planktonic'
                  ? 'bg-[#1B3A8C] text-[#FAF8F3] dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                  : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132963] dark:text-[#E6E8EC]'
              }`}
            >
              Planktonic State
            </button>
            <button
              type="button"
              onClick={() => setStateMode('biofilm')}
              className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                stateMode === 'biofilm'
                  ? 'bg-[#1B3A8C] text-[#FAF8F3] dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                  : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132963] dark:text-[#E6E8EC]'
              }`}
            >
              Mature Biofilm (85% EPS)
            </button>
          </div>

          <div className="lg:col-span-6 flex flex-wrap gap-1.5">
            {[
              { id: 'none' as AgentChallenge, label: 'No Agent' },
              { id: 'abx-1x' as AgentChallenge, label: 'Apply 1× MIC' },
              { id: 'abx-1000x' as AgentChallenge, label: 'Apply 100–1000× MIC' },
              { id: 'pad-ros' as AgentChallenge, label: 'PAD Singlet O2' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setAgent(item.id)}
                className={`px-3 py-2 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  agent === item.id
                    ? 'border-[#1B3A8C] bg-[#1B3A8C]/10 text-[#1B3A8C] dark:border-[#C9A24B] dark:bg-[#C9A24B]/15 dark:text-[#C9A24B]'
                    : 'border-[#D4D7DF] dark:border-[#1E3A7A] text-[#0B1F4D] dark:text-[#FAF8F3]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="lg:col-span-2 flex lg:justify-end">
            <button
              type="button"
              onClick={() => setShowEps((v) => !v)}
              className="px-3 py-2 rounded-lg text-xs font-semibold border border-[#D4D7DF] dark:border-[#1E3A7A] text-[#0B1F4D] dark:text-[#FAF8F3] whitespace-nowrap shrink-0 cursor-pointer"
            >
              {showEps ? 'EPS Matrix: ON' : 'EPS Matrix: OFF'}
            </button>
          </div>
        </div>
      )}
    />
  );
};
