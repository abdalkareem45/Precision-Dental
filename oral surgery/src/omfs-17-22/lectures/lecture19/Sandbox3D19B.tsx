import React, { useRef, useState } from 'react';
import * as THREE from 'three';
import { ThreeSandboxViewport, CameraPreset } from '../../components/three/ThreeSandboxViewport';
import { createBoneTrabecularTexture, createSoftTissueTexture } from '../../components/three/proceduralTextures';

interface Props {
  isDark: boolean;
}

const STEP_DETAILS = [
  {
    tag: 'Pre-Op Assessment (Age 8–12 yrs)',
    title: 'Alveolar Cleft Defect & Canine Root 1/2–2/3 Developed',
    detail: 'Oronasal communication causes fluid/food nasal leakage and lateral incisor anomalies; CBCT evaluates defect volume.',
  },
  {
    tag: 'Step 1 · Mucoperiosteal Reflection',
    title: 'Reflect Full-Thickness Buccal & Palatal Flaps',
    detail: 'Wide exposure of the alveolar cleft bony margins from buccal and palatal aspects.',
  },
  {
    tag: 'Step 2 · Nasal Floor Reconstruction',
    title: 'Reflect & Suture Nasal Mucosa',
    detail: 'Watertight nasal lining separates nasal cavity from graft bed, closing the nasal floor.',
  },
  {
    tag: 'Step 3 · Palatal Pocket Closure',
    title: 'Close Palatal Flaps + Pack Autologous Cancellous Bone',
    detail: 'Palatal flaps convert cleft into a single pocket; fresh cancellous bone (iliac crest ideal) is packed for osteoinduction/osteoconduction.',
  },
  {
    tag: 'Step 4 · Tension-Free Closure & Canine Eruption',
    title: 'Advance Labial Flap (Periosteal Scoring) & Tooth Eruption',
    detail: 'Resorbable monofilament sutures close labial-to-palatal crest without tension; permanent canine erupts into grafted bone.',
  },
];

const PRESETS: CameraPreset[] = [
  { id: 'labial', label: 'Labial Alveolus', position: [0.4, 1.5, 5.8], target: [0, 0.2, 0] },
  { id: 'occlusal', label: 'Palatal Pocket', position: [0.2, 5.4, 2.2], target: [0, 0.2, 0] },
  { id: 'oblique', label: 'Oblique View', position: [4.2, 2.8, 4.6], target: [0, 0.2, 0] },
];

export const Sandbox3D19B: React.FC<Props> = ({ isDark }) => {
  const [step, setStep] = useState(0);

  const stateRef = useRef({ step });
  stateRef.current = { step };

  return (
    <ThreeSandboxViewport
      title="19B · Secondary Alveolar Bone Grafting (SABG) Layered Surgery"
      subtitle="Step through the 5 surgical stages of alveolar cleft reconstruction (age 8–12 yrs) from flap reflection to cancellous bone packing and canine eruption."
      presets={PRESETS}
      defaultCamera={{ position: [0.4, 1.5, 5.8], target: [0, 0.2, 0] }}
      isDark={isDark}
      continuousAnimation={true}
      activeAnnotation={STEP_DETAILS[step]}
      onSetup={({ scene }) => {
        const root = new THREE.Group();
        scene.add(root);

        const boneTex = createBoneTrabecularTexture('#ECE1CC', '#C7B697');
        const mucosaTex = createSoftTissueTexture('#E78E93', '#CE6871');

        const boneMat = new THREE.MeshStandardMaterial({ map: boneTex, roughness: 0.58 });
        const mucosaMat = new THREE.MeshStandardMaterial({ map: mucosaTex, roughness: 0.45, side: THREE.DoubleSide });
        const toothMat = new THREE.MeshPhysicalMaterial({ color: 0xfbf8f0, roughness: 0.16, clearcoat: 0.85 });

        // Left & Right Maxillary Bone Blocks bordering the alveolar cleft
        const leftBone = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.55, 1.45), boneMat);
        leftBone.position.set(-1.35, 0.1, 0);
        const rightBone = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.55, 1.45), boneMat);
        rightBone.position.set(1.35, 0.1, 0);
        root.add(leftBone, rightBone);

        // Teeth adjacent to cleft (Central Incisor on right, Canine developing on left)
        const centralIncisor = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.9, 0.28), toothMat);
        centralIncisor.position.set(0.75, -0.75, 0.48);
        const premolar = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.18, 0.85, 14), toothMat);
        premolar.position.set(-1.65, -0.75, 0.4);
        root.add(centralIncisor, premolar);

        // Unerupted Maxillary Canine (1/2 to 2/3 root developed) erupting into graft in Step 4!
        const canine = new THREE.Group();
        const canineCrown = new THREE.Mesh(new THREE.ConeGeometry(0.21, 0.55, 14), toothMat);
        canineCrown.rotation.x = Math.PI;
        canineCrown.position.y = -0.25;
        const canineRoot = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.08, 0.55, 12), new THREE.MeshStandardMaterial({ color: 0xe6d6b8 }));
        canineRoot.position.y = 0.22;
        canine.add(canineCrown, canineRoot);
        canine.position.set(-0.62, 0.65, 0.35);
        root.add(canine);

        // Nasal Floor Mucosa Flaps (close in Step 2)
        const nasalLeft = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.1, 1.25), mucosaMat);
        const nasalRight = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.1, 1.25), mucosaMat);
        root.add(nasalLeft, nasalRight);

        // Palatal Mucosa Flaps (close in Step 3)
        const palatalFlap = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.12, 0.95), mucosaMat);
        root.add(palatalFlap);

        // Fresh Autologous Cancellous Bone Graft (Iliac Crest granules) packed in Step 3+
        const graftGroup = new THREE.Group();
        const graftMat = new THREE.MeshStandardMaterial({ color: 0xd97742, roughness: 0.78 });
        for (let i = 0; i < 18; i++) {
          const gran = new THREE.Mesh(new THREE.DodecahedronGeometry(0.16 + (i % 3) * 0.03, 0), graftMat);
          gran.position.set(
            ((i % 3) - 1) * 0.24,
            -0.28 + Math.floor(i / 6) * 0.28,
            ((Math.floor(i / 3) % 2) - 0.5) * 0.36
          );
          graftGroup.add(gran);
        }
        root.add(graftGroup);

        // Buccal / Labial Advancement Flap (reflected Step 1-3, closed tension-free Step 4)
        const labialFlap = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.95, 0.14), mucosaMat);
        root.add(labialFlap);

        let curNasalGap = 0.45;
        let curPalatalZ = -0.95;
        let curLabialZ = 1.25;
        let curLabialRotX = -0.8;
        let curCanineY = 0.65;
        let curCanineX = -0.62;

        return {
          onFrame: (_elapsed, delta) => {
            const s = stateRef.current.step;
            const dt = delta || 0.016;

            const tNasalGap = s >= 2 ? 0.22 : 0.52;
            const tPalatalZ = s >= 3 ? -0.2 : -1.05;
            const tLabialZ = s >= 4 ? 0.68 : s >= 1 ? 1.35 : 0.78;
            const tLabialRotX = s >= 4 ? 0 : s >= 1 ? -0.95 : 0;
            const tCanineY = s === 4 ? -0.58 : 0.65;
            const tCanineX = s === 4 ? -0.15 : -0.62;

            curNasalGap = THREE.MathUtils.damp(curNasalGap, tNasalGap, 8, dt);
            curPalatalZ = THREE.MathUtils.damp(curPalatalZ, tPalatalZ, 8, dt);
            curLabialZ = THREE.MathUtils.damp(curLabialZ, tLabialZ, 8, dt);
            curLabialRotX = THREE.MathUtils.damp(curLabialRotX, tLabialRotX, 8, dt);
            curCanineY = THREE.MathUtils.damp(curCanineY, tCanineY, 5, dt);
            curCanineX = THREE.MathUtils.damp(curCanineX, tCanineX, 5, dt);

            nasalLeft.position.set(-curNasalGap, 0.68, 0);
            nasalRight.position.set(curNasalGap, 0.68, 0);
            palatalFlap.position.set(0, -0.35, curPalatalZ);
            palatalFlap.visible = s >= 1;

            graftGroup.visible = s >= 3;
            labialFlap.visible = s >= 1;
            labialFlap.position.set(0, -0.05, curLabialZ);
            labialFlap.rotation.x = curLabialRotX;

            canine.position.set(curCanineX, curCanineY, 0.35);
          },
          dispose: () => {
            boneTex.dispose();
            mucosaTex.dispose();
          },
        };
      }}
    >
      <div className="flex flex-wrap items-center gap-1.5">
        {[
          '0. Cleft Defect (8–12 yrs)',
          '1. Flap Reflection',
          '2. Nasal Floor Closure',
          '3. Palatal + Cancellous Graft',
          '4. Labial Closure & Canine Eruption',
        ].map((label, idx) => (
          <button
            key={label}
            type="button"
            onClick={() => setStep(idx)}
            className={`min-h-[38px] rounded-lg border px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
              step === idx
                ? 'border-[#C9A24B] bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                : 'border-[#E6E8EC] bg-white text-[#0B1F4D] hover:border-[#C9A24B] dark:border-[#1E356D] dark:bg-[#0B1F4D] dark:text-[#FAF8F3]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>
    </ThreeSandboxViewport>
  );
};
