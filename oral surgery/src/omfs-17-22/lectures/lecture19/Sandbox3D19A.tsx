import React, { useRef, useState } from 'react';
import * as THREE from 'three';
import { ThreeSandboxViewport, CameraPreset } from '../../components/three/ThreeSandboxViewport';
import { createSoftTissueTexture } from '../../components/three/proceduralTextures';

type VeauGroup = 'veau1' | 'veau2' | 'veau3' | 'veau4';

interface Props {
  isDark: boolean;
}

const VEAU_NOTES: Record<VeauGroup, { tag: string; title: string; detail: string }> = {
  veau1: {
    tag: 'Victor Veau (1931) · Group 1',
    title: 'Cleft of Soft Palate Only',
    detail: 'Involves only the soft palate and uvula; disorientation of velar muscles impairs feeding seal and speech (velopharyngeal insufficiency).',
  },
  veau2: {
    tag: 'Victor Veau (1931) · Group 2',
    title: 'Cleft of Hard & Soft Palate (Secondary Palate)',
    detail: 'Extends from the uvula anteriorly up to the incisive foramen; primary palate and alveolus remain intact.',
  },
  veau3: {
    tag: 'Victor Veau (1931) · Group 3',
    title: 'Complete Unilateral Cleft (9× More Common, Left > Right)',
    detail: 'Runs from uvula to incisive foramen in midline, then deviates unilaterally through the alveolus at the future lateral incisor position.',
  },
  veau4: {
    tag: 'Victor Veau (1931) · Group 4',
    title: 'Complete Bilateral Cleft & Protruding Premaxilla',
    detail: 'Two clefts extend forward from the incisive foramen through the alveolus; the premaxilla grows independently and protrudes anteriorly.',
  },
};

const PRESETS: CameraPreset[] = [
  { id: 'palatal', label: 'Palatal Occlusal', position: [0.2, 6.2, 2.8], target: [0, 0, 0] },
  { id: 'anterior', label: 'Premaxilla / Alveolus', position: [0, 2.2, 6.2], target: [0, 0, 0] },
  { id: 'oblique', label: 'Oblique View', position: [4.6, 4.2, 4.8], target: [0, 0, 0] },
];

export const Sandbox3D19A: React.FC<Props> = ({ isDark }) => {
  const [veau, setVeau] = useState<VeauGroup>('veau3');
  const [psoMolding, setPsoMolding] = useState(0);

  const stateRef = useRef({ veau, psoMolding });
  stateRef.current = { veau, psoMolding };

  return (
    <ThreeSandboxViewport
      title="19A · Victor Veau Palatal Cleft Classification & Presurgical Orthopedics"
      subtitle="Inspect Veau Groups I–IV from an occlusal/palatal perspective and apply Presurgical Orthopedics (NAM / Lip Taping) to mold displaced segments."
      presets={PRESETS}
      defaultCamera={{ position: [0.2, 6.2, 2.8], target: [0, 0, 0] }}
      isDark={isDark}
      continuousAnimation={true}
      activeAnnotation={VEAU_NOTES[veau]}
      onSetup={({ scene }) => {
        const root = new THREE.Group();
        scene.add(root);

        const mucosaTex = createSoftTissueTexture('#E9959A', '#D36D76');
        const hardPalateMat = new THREE.MeshStandardMaterial({
          map: mucosaTex,
          roughness: 0.52,
          metalness: 0.03,
        });
        const softPalateMat = new THREE.MeshStandardMaterial({
          color: 0xd96b75,
          roughness: 0.48,
        });
        const toothMat = new THREE.MeshPhysicalMaterial({
          color: 0xf8f5eb,
          roughness: 0.18,
          clearcoat: 0.8,
        });

        // Left & Right Maxillary Segments (Hard Palate + Alveolar Ridge)
        const makeSegment = (side: 1 | -1) => {
          const g = new THREE.Group();
          const plate = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.35, 2.2), hardPalateMat);
          plate.position.set(side * 0.92, 0, 0.2);
          plate.castShadow = true;

          // Curved lateral alveolar ridge
          const ridge = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.55, 2.15), hardPalateMat);
          ridge.position.set(side * 1.48, -0.15, 0.25);

          // Posterior molar crowns along ridge
          for (let t = 0; t < 3; t++) {
            const tooth = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.15, 0.32, 12), toothMat);
            tooth.position.set(side * 1.46, -0.52, -0.45 + t * 0.58);
            g.add(tooth);
          }

          // Soft Palate shelf + half uvula
          const soft = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.22, 1.35), softPalateMat);
          soft.position.set(side * 0.85, 0.02, -1.52);
          soft.rotation.x = -0.12;

          g.add(plate, ridge, soft);
          return { g, plate, soft };
        };

        const leftSeg = makeSegment(-1);
        const rightSeg = makeSegment(1);
        root.add(leftSeg.g, rightSeg.g);

        // Premaxilla / Primary Palate Triangle (anterior to incisive foramen)
        const premaxGroup = new THREE.Group();
        const premaxBone = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.58, 0.52, 3), hardPalateMat);
        premaxBone.rotation.y = Math.PI;
        premaxBone.position.set(0, -0.06, 1.55);
        const ci1 = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.34, 0.16), toothMat);
        ci1.position.set(-0.16, -0.42, 1.82);
        const ci2 = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.34, 0.16), toothMat);
        ci2.position.set(0.16, -0.42, 1.82);
        premaxGroup.add(premaxBone, ci1, ci2);
        root.add(premaxGroup);

        // Incisive Foramen Marker (Gold Ring)
        const foramenRing = new THREE.Mesh(
          new THREE.TorusGeometry(0.16, 0.04, 12, 24),
          new THREE.MeshStandardMaterial({ color: 0xc9a24b, metalness: 0.8, roughness: 0.25 })
        );
        foramenRing.rotation.x = Math.PI / 2;
        foramenRing.position.set(0, 0.22, 1.05);
        root.add(foramenRing);

        // Nasal Septum Vomer visible through palatal clefts
        const septum = new THREE.Mesh(
          new THREE.BoxGeometry(0.12, 0.55, 2.3),
          new THREE.MeshStandardMaterial({ color: 0xce7d84, roughness: 0.55 })
        );
        septum.position.set(0, 0.36, -0.1);
        root.add(septum);

        // Presurgical Orthopedic NAM / Lip Strap Band
        const namMat = new THREE.MeshPhysicalMaterial({
          color: 0x1b3a8c,
          roughness: 0.35,
          transparent: true,
          opacity: 0.72,
        });
        const namBand = new THREE.Mesh(new THREE.TorusGeometry(1.65, 0.08, 12, 36, Math.PI * 0.85), namMat);
        namBand.rotation.x = Math.PI / 2;
        namBand.rotation.z = Math.PI * 0.075;
        namBand.position.set(0, -0.25, 0.85);
        root.add(namBand);

        let curSpread = 0.2;
        let curPreZ = 0;

        return {
          onFrame: (_elapsed, delta) => {
            const st = stateRef.current;
            const dt = delta || 0.016;
            const moldFactor = 1 - st.psoMolding * 0.65;

            let targetSpread = 0;
            let targetPreZ = 0;
            let preRotY = 0;

            if (st.veau === 'veau1') {
              // Only soft palate cleft
              leftSeg.plate.scale.x = 1.25;
              rightSeg.plate.scale.x = 1.25;
              leftSeg.soft.position.x = -0.95;
              rightSeg.soft.position.x = 0.95;
              targetSpread = 0.02;
            } else if (st.veau === 'veau2') {
              // Hard + soft palate up to incisive foramen
              leftSeg.plate.scale.x = 0.86;
              rightSeg.plate.scale.x = 0.86;
              leftSeg.soft.position.x = -0.98;
              rightSeg.soft.position.x = 0.98;
              targetSpread = 0.12 * moldFactor;
            } else if (st.veau === 'veau3') {
              // Complete unilateral cleft (left side defect)
              leftSeg.plate.scale.x = 0.84;
              rightSeg.plate.scale.x = 1.15;
              leftSeg.soft.position.x = -0.98;
              rightSeg.soft.position.x = 0.92;
              targetSpread = 0.32 * moldFactor;
              targetPreZ = 0.18 * moldFactor;
              preRotY = -0.22 * moldFactor;
            } else {
              // Veau 4: Bilateral cleft with protruding premaxilla
              leftSeg.plate.scale.x = 0.84;
              rightSeg.plate.scale.x = 0.84;
              leftSeg.soft.position.x = -0.98;
              rightSeg.soft.position.x = 0.98;
              targetSpread = 0.36 * moldFactor;
              targetPreZ = 0.72 * moldFactor;
            }

            curSpread = THREE.MathUtils.damp(curSpread, targetSpread, 8, dt);
            curPreZ = THREE.MathUtils.damp(curPreZ, targetPreZ, 8, dt);

            leftSeg.g.position.x = -curSpread;
            rightSeg.g.position.x = st.veau === 'veau3' ? curSpread * 0.25 : curSpread;
            premaxGroup.position.z = curPreZ;
            premaxGroup.rotation.y = THREE.MathUtils.damp(premaxGroup.rotation.y, preRotY, 8, dt);

            namBand.visible = st.psoMolding > 0.05;
            namBand.position.z = 0.85 + curPreZ * 0.5;
          },
          dispose: () => {
            mucosaTex.dispose();
          },
        };
      }}
    >
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              ['veau1', 'Veau Group 1 (Soft Palate)'],
              ['veau2', 'Veau Group 2 (Hard + Soft)'],
              ['veau3', 'Veau Group 3 (Unilateral Complete)'],
              ['veau4', 'Veau Group 4 (Bilateral Complete)'],
            ] as [VeauGroup, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setVeau(id)}
              className={`min-h-[38px] rounded-lg border px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                veau === id
                  ? 'border-[#C9A24B] bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                  : 'border-[#E6E8EC] bg-white text-[#0B1F4D] hover:border-[#C9A24B] dark:border-[#1E356D] dark:bg-[#0B1F4D] dark:text-[#FAF8F3]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <label className="flex flex-col gap-1 text-xs font-medium text-[#0B1F4D] dark:text-[#FAF8F3]">
          <div className="flex justify-between">
            <span>Presurgical Orthopedics (NAM / Alveolar Molding / Lip Taping)</span>
            <span className="font-mono-tabular text-[#1B3A8C] dark:text-[#C9A24B]">
              {Math.round(psoMolding * 100)}% Segment Approximation
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={1}
            step={0.02}
            value={psoMolding}
            onChange={(e) => setPsoMolding(Number(e.target.value))}
            className="pd-slider w-full"
          />
        </label>
      </div>
    </ThreeSandboxViewport>
  );
};
