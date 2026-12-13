import React, { useRef, useState } from 'react';
import * as THREE from 'three';
import { ThreeSandboxViewport, CameraPreset } from '../../components/three/ThreeSandboxViewport';

type RanulaState = 'normal' | 'superficial' | 'plunging' | 'excised';

interface Props {
  isDark: boolean;
}

const RANULA_NOTES: Record<RanulaState, { tag: string; title: string; detail: string }> = {
  normal: {
    tag: 'Floor of Mouth Anatomy',
    title: 'Sublingual Gland Above Mylohyoid Muscle',
    detail: 'Sublingual gland rests in the sublingual space superior to the mylohyoid diaphragm beneath the tongue.',
  },
  superficial: {
    tag: 'Oral Cavity · Mucous Extravasation',
    title: 'Superficial Ranula ("Frog Belly" Swelling)',
    detail: 'Extravasated mucus from sublingual duct trauma pools laterally beneath the tongue, raising/displacing it and potentially crossing midline.',
  },
  plunging: {
    tag: 'Cervical Extension · Submandibular Space',
    title: 'Plunging Ranula Herniating Past Mylohyoid',
    detail: 'Extravasated mucus dissects through or around the mylohyoid muscle into the submandibular space, creating a fluctuant extraoral neck swelling.',
  },
  excised: {
    tag: 'Definitive Treatment · Zero Recurrence',
    title: 'Intraoral Excision of Sublingual Gland',
    detail: 'Marsupialization leads to recurrence. Intraoral removal of the sublingual gland eliminates the mucus-secreting source for both superficial & plunging types.',
  },
};

const PRESETS: CameraPreset[] = [
  { id: 'coronal', label: 'Coronal Floor Cutaway', position: [0.2, 1.4, 6.2], target: [0, 0, 0] },
  { id: 'oblique', label: 'Oblique View', position: [4.6, 2.8, 4.8], target: [0, 0, 0] },
  { id: 'submand', label: 'Submandibular Neck', position: [2.2, -2.0, 5.2], target: [0, -0.4, 0] },
];

export const Sandbox3D20B: React.FC<Props> = ({ isDark }) => {
  const [ranula, setRanula] = useState<RanulaState>('plunging');
  const [volumePct, setVolumePct] = useState(0.75);

  const stateRef = useRef({ ranula, volumePct });
  stateRef.current = { ranula, volumePct };

  return (
    <ThreeSandboxViewport
      title="20B · Superficial vs Plunging Ranula & Sublingual Gland Excision"
      subtitle="Watch sublingual mucous extravasation elevate the tongue or herniate across the mylohyoid diaphragm into the submandibular space."
      presets={PRESETS}
      defaultCamera={{ position: [0.2, 1.4, 6.2], target: [0, 0, 0] }}
      isDark={isDark}
      continuousAnimation={true}
      activeAnnotation={RANULA_NOTES[ranula]}
      onSetup={({ scene }) => {
        const root = new THREE.Group();
        scene.add(root);

        // Mandibular U-arch cross section (left & right cortical bodies)
        const boneMat = new THREE.MeshStandardMaterial({ color: 0xeadfc8, roughness: 0.56 });
        const leftBody = new THREE.Mesh(new THREE.BoxGeometry(0.65, 1.45, 2.2), boneMat);
        leftBody.position.set(-1.95, -0.15, 0);
        const rightBody = new THREE.Mesh(new THREE.BoxGeometry(0.65, 1.45, 2.2), boneMat);
        rightBody.position.set(1.95, -0.15, 0);
        root.add(leftBody, rightBody);

        // Mylohyoid Muscle Diaphragm (separates Sublingual Space above from Submandibular Space below)
        const myloMat = new THREE.MeshStandardMaterial({ color: 0xb8525d, roughness: 0.65 });
        const myloLeft = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.16, 2.1), myloMat);
        myloLeft.position.set(-0.85, -0.25, 0);
        myloLeft.rotation.z = -0.12;
        const myloRight = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.16, 2.1), myloMat);
        myloRight.position.set(0.85, -0.25, 0);
        myloRight.rotation.z = 0.12;
        root.add(myloLeft, myloRight);

        // Tongue Body
        const tongueMat = new THREE.MeshStandardMaterial({ color: 0xd9737d, roughness: 0.5 });
        const tongue = new THREE.Mesh(new THREE.SphereGeometry(0.92, 26, 20), tongueMat);
        tongue.scale.set(1.05, 0.65, 1.65);
        tongue.position.set(0, 0.85, 0);
        root.add(tongue);

        // Left & Right Sublingual Glands
        const glandMat = new THREE.MeshPhysicalMaterial({ color: 0xe6b85c, roughness: 0.42, clearcoat: 0.3 });
        const leftGland = new THREE.Mesh(new THREE.SphereGeometry(0.32, 18, 16), glandMat);
        leftGland.scale.set(0.85, 0.65, 1.6);
        leftGland.position.set(-1.1, 0.12, 0.1);
        const rightGland = new THREE.Mesh(new THREE.SphereGeometry(0.32, 18, 16), glandMat);
        rightGland.scale.set(0.85, 0.65, 1.6);
        rightGland.position.set(1.1, 0.12, 0.1);
        root.add(leftGland, rightGland);

        // Mucous Extravasation Cyst (Bluish translucent dome + plunging neck extension)
        const mucusMat = new THREE.MeshPhysicalMaterial({
          color: 0x3b82f6,
          roughness: 0.15,
          clearcoat: 0.9,
          transparent: true,
          opacity: 0.72,
        });
        const oralDome = new THREE.Mesh(new THREE.SphereGeometry(0.55, 24, 20), mucusMat);
        oralDome.position.set(0.85, 0.35, 0.25);

        const isthmus = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.65, 14), mucusMat);
        isthmus.position.set(0.95, -0.25, 0.2);

        const neckSac = new THREE.Mesh(new THREE.SphereGeometry(0.68, 24, 20), mucusMat);
        neckSac.scale.set(1.15, 0.82, 1.25);
        neckSac.position.set(1.05, -0.92, 0.2);

        root.add(oralDome, isthmus, neckSac);

        let curTongueX = 0;
        let curTongueY = 0.85;

        return {
          onFrame: (_elapsed, delta) => {
            const st = stateRef.current;
            const dt = delta || 0.016;
            const s = 0.55 + st.volumePct * 0.65;

            rightGland.visible = st.ranula !== 'excised';
            oralDome.visible = st.ranula === 'superficial' || st.ranula === 'plunging';
            isthmus.visible = st.ranula === 'plunging';
            neckSac.visible = st.ranula === 'plunging';

            if (st.ranula === 'superficial') {
              oralDome.scale.set(1.1 * s, 0.75 * s, 1.25 * s);
              curTongueX = THREE.MathUtils.damp(curTongueX, -0.35 * st.volumePct, 8, dt);
              curTongueY = THREE.MathUtils.damp(curTongueY, 0.85 + 0.32 * st.volumePct, 8, dt);
            } else if (st.ranula === 'plunging') {
              oralDome.scale.set(0.85 * s, 0.6 * s, 1.0 * s);
              neckSac.scale.set(1.15 * s, 0.82 * s, 1.25 * s);
              curTongueX = THREE.MathUtils.damp(curTongueX, -0.18 * st.volumePct, 8, dt);
              curTongueY = THREE.MathUtils.damp(curTongueY, 0.85 + 0.16 * st.volumePct, 8, dt);
            } else {
              curTongueX = THREE.MathUtils.damp(curTongueX, 0, 8, dt);
              curTongueY = THREE.MathUtils.damp(curTongueY, 0.85, 8, dt);
            }

            tongue.position.set(curTongueX, curTongueY, 0);
          },
        };
      }}
    >
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              ['normal', 'Normal Floor'],
              ['superficial', 'Superficial Ranula'],
              ['plunging', 'Plunging Ranula (Through Mylohyoid)'],
              ['excised', 'Sublingual Gland Excised'],
            ] as [RanulaState, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setRanula(id)}
              className={`min-h-[38px] rounded-lg border px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                ranula === id
                  ? 'border-[#C9A24B] bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                  : 'border-[#E6E8EC] bg-white text-[#0B1F4D] hover:border-[#C9A24B] dark:border-[#1E356D] dark:bg-[#0B1F4D] dark:text-[#FAF8F3]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {(ranula === 'superficial' || ranula === 'plunging') && (
          <label className="flex flex-col gap-1 text-xs font-medium text-[#0B1F4D] dark:text-[#FAF8F3]">
            <div className="flex justify-between">
              <span>Mucous Extravasation Volume</span>
              <span className="font-mono-tabular text-[#1B3A8C] dark:text-[#C9A24B]">
                {Math.round(volumePct * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0.2}
              max={1}
              step={0.02}
              value={volumePct}
              onChange={(e) => setVolumePct(Number(e.target.value))}
              className="pd-slider w-full"
            />
          </label>
        )}
      </div>
    </ThreeSandboxViewport>
  );
};
