import React, { useRef, useState } from 'react';
import * as THREE from 'three';
import { ThreeSandboxViewport, CameraPreset } from '../../components/three/ThreeSandboxViewport';
import { createBoneTrabecularTexture } from '../../components/three/proceduralTextures';

type AvmStage = 'unrecognized' | 'embolized' | 'resected' | 'emergency';

interface Props {
  isDark: boolean;
}

const STAGE_NOTES: Record<AvmStage, { tag: string; title: string; detail: string }> = {
  unrecognized: {
    tag: 'Intraosseous Mandibular AVM',
    title: 'Unrecognized High-Flow Intraosseous Lesion',
    detail: 'More common in mandible than maxilla; presents as radiolucency with root proximity, tooth mobility, gingival bleeding, and palpable thrill.',
  },
  embolized: {
    tag: 'Preoperative Embolization (IBCA / Coils / PVA)',
    title: '24–72 Hour Surgical Resection Window',
    detail: 'Transcatheter agents occlude feeder arteries and devascularize the nidus. Resection MUST occur within 24–72 h before rapid collateralization.',
  },
  resected: {
    tag: 'Definitive Nidus Ablation',
    title: 'Complete Resection of the Nidus',
    detail: 'Complete nidus removal prevents recurrence; incomplete excision stimulates rapid expansion of residual channels.',
  },
  emergency: {
    tag: 'Post-Extraction Rupture Protocol',
    title: 'Emergency Hemostasis Measures',
    detail: 'Life-threatening hemorrhage after extraction requires immediate manual gauze compression, topical thrombin, suturing, and replanting the extracted tooth.',
  },
};

const PRESETS: CameraPreset[] = [
  { id: 'buccal', label: 'Buccal Mandible', position: [5.2, 2.8, 5.6], target: [0, 0.2, 0] },
  { id: 'occlusal', label: 'Socket & Nidus', position: [0.6, 5.8, 2.8], target: [0, 0.2, 0] },
  { id: 'lingual', label: 'Feeder Vessels', position: [-4.6, 2.5, -4.8], target: [0, 0, 0] },
];

export const Sandbox3D17B: React.FC<Props> = ({ isDark }) => {
  const [stage, setStage] = useState<AvmStage>('unrecognized');
  const [collateralHours, setCollateralHours] = useState(24);
  const [toothReplanted, setToothReplanted] = useState(false);

  const stateRef = useRef({ stage, collateralHours, toothReplanted });
  stateRef.current = { stage, collateralHours, toothReplanted };

  return (
    <ThreeSandboxViewport
      title="17B · Intraosseous Mandibular AVM & Emergency Hemostasis Theater"
      subtitle="Explore intraosseous nidus blood supply, the 24–72 h embolization-to-resection window, and post-extraction hemostasis."
      presets={PRESETS}
      defaultCamera={{ position: [5.2, 2.8, 5.6], target: [0, 0.2, 0] }}
      isDark={isDark}
      continuousAnimation={true}
      activeAnnotation={STAGE_NOTES[stage]}
      onSetup={({ scene }) => {
        const root = new THREE.Group();
        scene.add(root);

        const boneTex = createBoneTrabecularTexture('#E7DBC3', '#C5B495');
        const jawMat = new THREE.MeshStandardMaterial({
          map: boneTex,
          roughness: 0.58,
          metalness: 0.04,
          transparent: true,
          opacity: 0.42,
        });

        // Curved posterior mandible segment via ExtrudeGeometry
        const jawShape = new THREE.Shape();
        jawShape.moveTo(-2.4, -0.8);
        jawShape.lineTo(1.8, -0.8);
        jawShape.quadraticCurveTo(2.4, -0.6, 2.5, 1.5);
        jawShape.lineTo(1.85, 1.6);
        jawShape.quadraticCurveTo(1.7, 0.35, 1.2, 0.35);
        jawShape.lineTo(-2.4, 0.35);
        jawShape.closePath();

        const jawGeo = new THREE.ExtrudeGeometry(jawShape, {
          depth: 1.05,
          bevelEnabled: true,
          bevelThickness: 0.12,
          bevelSize: 0.1,
          bevelSegments: 3,
        });
        jawGeo.translate(0, 0, -0.52);
        const jawMesh = new THREE.Mesh(jawGeo, jawMat);
        jawMesh.castShadow = true;
        jawMesh.receiveShadow = true;
        root.add(jawMesh);

        // Two Molar Teeth (1st Molar fixed, 2nd Molar extractable/replantable over nidus)
        const enamelMat = new THREE.MeshPhysicalMaterial({
          color: 0xf7f4eb,
          roughness: 0.18,
          clearcoat: 0.85,
        });
        const rootMat = new THREE.MeshStandardMaterial({ color: 0xe4d5b7, roughness: 0.48 });

        const makeTooth = (xPos: number) => {
          const tGroup = new THREE.Group();
          const crown = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.52, 0.62), enamelMat);
          crown.position.y = 0.25;
          const r1 = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.68, 12), rootMat);
          r1.rotation.x = Math.PI;
          r1.position.set(-0.15, -0.32, 0);
          const r2 = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.68, 12), rootMat);
          r2.rotation.x = Math.PI;
          r2.position.set(0.15, -0.32, 0);
          tGroup.add(crown, r1, r2);
          tGroup.position.set(xPos, 0.55, 0);
          return tGroup;
        };

        const molar1 = makeTooth(-1.35);
        const molar2 = makeTooth(-0.25);
        root.add(molar1, molar2);

        // Intraosseous Nidus & Feeder/Drainer Vessels
        const nidusGroup = new THREE.Group();
        const artMat = new THREE.MeshPhysicalMaterial({ color: 0xdc2626, roughness: 0.28, clearcoat: 0.55 });
        const coilMat = new THREE.MeshStandardMaterial({ color: 0xc9a24b, metalness: 0.92, roughness: 0.18 });

        const feederCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(-2.6, -0.4, 0.25),
          new THREE.Vector3(-1.4, -0.36, 0.12),
          new THREE.Vector3(-0.3, -0.22, 0.0),
        ]);
        const feederTube = new THREE.Mesh(new THREE.TubeGeometry(feederCurve, 30, 0.1, 14, false), artMat);
        nidusGroup.add(feederTube);

        // Nidus Core
        const nidusCore = new THREE.Mesh(new THREE.SphereGeometry(0.42, 24, 20), artMat);
        nidusCore.position.set(-0.25, -0.18, 0);
        nidusCore.scale.set(1.25, 0.85, 0.9);
        nidusGroup.add(nidusCore);

        // Embolization Coils inside feeder
        const coilGroup = new THREE.Group();
        for (let c = 0; c < 4; c++) {
          const coil = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.032, 10, 24), coilMat);
          coil.position.set(-1.35 + c * 0.16, -0.34 + c * 0.02, 0.12 - c * 0.02);
          coil.rotation.y = Math.PI / 2;
          coilGroup.add(coil);
        }
        nidusGroup.add(coilGroup);

        // Collateral Bypass Vessels (grow after 72h if delayed!)
        const collateralMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.35 });
        const collatCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(-2.4, -0.65, -0.25),
          new THREE.Vector3(-1.2, -0.62, -0.35),
          new THREE.Vector3(-0.3, -0.28, -0.1),
        ]);
        const collateralTube = new THREE.Mesh(new THREE.TubeGeometry(collatCurve, 28, 0.065, 12, false), collateralMat);
        nidusGroup.add(collateralTube);

        // Hemorrhage Jet / Gauze Tamponade Pad
        const bleedGroup = new THREE.Group();
        const bleedCount = 18;
        const bleedGeo = new THREE.SphereGeometry(0.055, 8, 8);
        const bleedMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
        const bleedInst = new THREE.InstancedMesh(bleedGeo, bleedMat, bleedCount);
        bleedInst.frustumCulled = false;
        bleedGroup.add(bleedInst);

        const gauzeMat = new THREE.MeshStandardMaterial({ color: 0xfefefe, roughness: 0.88 });
        const gauzePad = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.28, 0.72), gauzeMat);
        gauzePad.position.set(-0.25, 0.92, 0);
        bleedGroup.add(gauzePad);

        root.add(nidusGroup, bleedGroup);

        const dummy = new THREE.Object3D();
        let toothTargetY = 0.55;

        return {
          onFrame: (elapsed, delta) => {
            const st = stateRef.current;
            const dt = delta || 0.016;

            nidusGroup.visible = st.stage !== 'resected';
            coilGroup.visible = st.stage === 'embolized';
            collateralTube.visible = st.stage === 'embolized' && st.collateralHours > 72;

            if (st.stage === 'embolized') {
              artMat.color.setHex(st.collateralHours > 72 ? 0xdc2626 : 0x64748b);
            } else {
              artMat.color.setHex(0xdc2626);
            }

            if (st.stage === 'unrecognized') {
              const p = 1 + Math.sin(elapsed * 8) * 0.09;
              nidusCore.scale.set(1.25 * p, 0.85 * p, 0.9 * p);
            } else {
              nidusCore.scale.set(1.1, 0.8, 0.85);
            }

            // Tooth extraction vs replantation
            if (st.stage === 'emergency') {
              toothTargetY = st.toothReplanted ? 0.55 : 1.75;
              bleedGroup.visible = true;
              gauzePad.visible = st.toothReplanted;
              for (let i = 0; i < bleedCount; i++) {
                const cycle = ((elapsed * 1.4 + i / bleedCount) % 1);
                const angle = i * 1.9;
                const spread = st.toothReplanted ? 0.04 : 0.32 * cycle;
                dummy.position.set(
                  -0.25 + Math.cos(angle) * spread,
                  0.35 + cycle * (st.toothReplanted ? 0.25 : 1.35),
                  Math.sin(angle) * spread
                );
                dummy.scale.setScalar(st.toothReplanted ? 0.35 : 1.0 - cycle * 0.4);
                dummy.updateMatrix();
                bleedInst.setMatrixAt(i, dummy.matrix);
              }
              bleedInst.instanceMatrix.needsUpdate = true;
            } else {
              toothTargetY = st.stage === 'resected' ? 1.85 : 0.55;
              bleedGroup.visible = false;
            }
            molar2.position.y = THREE.MathUtils.damp(molar2.position.y, toothTargetY, 7, dt);
          },
          dispose: () => {
            boneTex.dispose();
          },
        };
      }}
    >
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              ['unrecognized', '1. Unrecognized Intraosseous AVM'],
              ['embolized', '2. Pre-Op Embolization'],
              ['resected', '3. Complete Nidus Resection'],
              ['emergency', '4. Post-Extraction Hemostasis'],
            ] as [AvmStage, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setStage(id)}
              className={`min-h-[38px] rounded-lg border px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                stage === id
                  ? 'border-[#C9A24B] bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                  : 'border-[#E6E8EC] bg-white text-[#0B1F4D] hover:border-[#C9A24B] dark:border-[#1E356D] dark:bg-[#0B1F4D] dark:text-[#FAF8F3]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {stage === 'embolized' && (
          <div className="flex flex-col gap-2 rounded-lg border border-[#E6E8EC] bg-white p-3 dark:border-[#1E356D] dark:bg-[#0B1F4D]">
            <label className="flex flex-col gap-1 text-xs font-medium text-[#0B1F4D] dark:text-[#FAF8F3]">
              <div className="flex justify-between">
                <span>Time Elapsed Post-Embolization</span>
                <span className="font-mono-tabular font-semibold text-[#1B3A8C] dark:text-[#C9A24B]">
                  {collateralHours} hours{' '}
                  {collateralHours <= 72 ? '(Optimal 24–72 h Window)' : '(Delayed: Collaterals Re-established!)'}
                </span>
              </div>
              <input
                type="range"
                min={6}
                max={120}
                step={6}
                value={collateralHours}
                onChange={(e) => setCollateralHours(Number(e.target.value))}
                className="pd-slider w-full"
              />
            </label>
          </div>
        )}

        {stage === 'emergency' && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#E6E8EC] bg-white p-3 dark:border-[#1E356D] dark:bg-[#0B1F4D]">
            <div className="text-xs text-[#334155] dark:text-[#CBD5E1]">
              Emergency sequence: Manual gauze compression + topical thrombin + suture lesion + replant extracted tooth.
            </div>
            <button
              type="button"
              onClick={() => setToothReplanted((v) => !v)}
              className="min-h-[38px] rounded-lg bg-[#1B3A8C] px-3.5 py-1.5 text-xs font-semibold text-white whitespace-nowrap dark:bg-[#C9A24B] dark:text-[#0B1F4D]"
            >
              {toothReplanted ? 'Reset Ruptured Socket' : 'Apply Gauze & Replant Tooth'}
            </button>
          </div>
        )}
      </div>
    </ThreeSandboxViewport>
  );
};
