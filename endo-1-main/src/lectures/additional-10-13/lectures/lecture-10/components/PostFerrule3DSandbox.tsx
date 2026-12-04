import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ThreeSandboxStage, type CameraPreset } from '../../../components/three/ThreeSandboxStage';
import { createDentalSurfaceTexture, createPostTexture, createRootLatheGeometry, createCrownLatheGeometry } from '../../../utils/dentalGeometry';

type PostKind = 'fiber' | 'metal' | 'threaded' | 'custom';

interface PostSpec {
  id: PostKind;
  label: string;
  modulusLabel: string;
  retentionLabel: string;
  stressBehavior: string;
}

const POST_SPECS: Record<PostKind, PostSpec> = {
  fiber: {
    id: 'fiber',
    label: 'Glass Fiber Post',
    modulusLabel: 'Close to Dentin (~18–40 GPa)',
    retentionLabel: 'Adhesive luting + good retrievability',
    stressBehavior: 'Dissipates cyclic forces across coronal & root dentin; cushions impact.',
  },
  metal: {
    id: 'metal',
    label: 'Prefabricated Metal',
    modulusLabel: 'High Stiffness (Ti / Stainless Steel)',
    retentionLabel: 'Moderate (parallel) / Low (tapered)',
    stressBehavior: 'Higher modulus concentrates stress adjacent to the apex of the post.',
  },
  threaded: {
    id: 'threaded',
    label: 'Threaded Active Post',
    modulusLabel: 'Very High + Thread Notches',
    retentionLabel: 'Highest mechanical retention',
    stressBehavior: 'Threads create severe localized stress edges -> highest root fracture risk.',
  },
  custom: {
    id: 'custom',
    label: 'Custom Cast Gold/Alloy',
    modulusLabel: 'High Alloy Stiffness (Post+Core 1 unit)',
    retentionLabel: 'Custom canal fit',
    stressBehavior: 'Transfers lateral forces toward root apex unless a 2–3 mm ferrule is present.',
  },
};

const CAMERA_PRESETS: CameraPreset[] = [
  { id: 'overview', label: 'Overview', position: [4.2, 2.2, 5.2], target: [0, 0.2, 0] },
  { id: 'ferrule', label: 'Ferrule Margin', position: [2.6, 1.35, 3.0], target: [0, 0.48, 0] },
  { id: 'apex', label: 'Post Apex', position: [2.8, -0.9, 3.2], target: [0, -0.85, 0] },
];

interface PostFerrule3DSandboxProps {
  darkMode: boolean;
}

export const PostFerrule3DSandbox: React.FC<PostFerrule3DSandboxProps> = ({ darkMode }) => {
  const [postKind, setPostKind] = useState<PostKind>('fiber');
  const [ferruleMm, setFerruleMm] = useState<number>(2.5);
  const [explode, setExplode] = useState<number>(0);
  const [cutaway, setCutaway] = useState<boolean>(true);
  const [applyLoad, setApplyLoad] = useState<boolean>(true);

  const stateRef = useRef({ postKind, ferruleMm, explode, cutaway, applyLoad });
  stateRef.current = { postKind, ferruleMm, explode, cutaway, applyLoad };

  const reqRenderRef = useRef<() => void>(() => {});

  useEffect(() => {
    reqRenderRef.current();
  }, [postKind, ferruleMm, explode, cutaway, applyLoad]);

  const spec = POST_SPECS[postKind];
  const ferruleOk = ferruleMm >= 2.0;

  return (
    <ThreeSandboxStage
      title="3D Post-Core-Crown & Ferrule Biomechanics"
      subtitle="Inspect 5 mm apical gutta-percha seal, 2–3 mm ferrule collar, and post-apex stress concentration under occlusal load."
      badgeText="Biomechanics"
      darkMode={darkMode}
      continuous={applyLoad}
      cameraPresets={CAMERA_PRESETS}
      defaultCameraPosition={[4.2, 2.2, 5.2]}
      defaultCameraTarget={[0, 0.2, 0]}
      inspectorCard={
        <div className="rounded-lg p-3 bg-[#FAF8F3]/95 dark:bg-[#0B1F4D]/95 border border-[#D4D7DF] dark:border-[#1E3A7A] text-xs space-y-1.5">
          <div className="font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">{spec.label}</div>
          <div className="text-[#475569] dark:text-[#CBD5E1] font-mono-tabular">
            Ferrule: {ferruleMm.toFixed(1)} mm ({ferruleOk ? 'Adequate 2–3 mm' : 'Insufficient < 2 mm'})
          </div>
          <p className="text-[#475569] dark:text-[#CBD5E1] leading-snug">{spec.stressBehavior}</p>
        </div>
      }
      onBuildScene={({ rootGroup, renderer, requestRender }) => {
        reqRenderRef.current = requestRender;
        const maxAniso = renderer.capabilities.getMaxAnisotropy();

        const dentinTex = createDentalSurfaceTexture('#e8dcc0', '#cdb88b', maxAniso, 28);
        const enamelTex = createDentalSurfaceTexture('#f7f4ec', '#dfe4ed', maxAniso, 16);
        const fiberTex = createPostTexture('fiber', maxAniso);
        const metalTex = createPostTexture('metal', maxAniso);
        const threadedTex = createPostTexture('threaded', maxAniso);

        // 1. Alveolar Bone Socket (Cutaway half-cup)
        const boneMat = new THREE.MeshStandardMaterial({
          color: 0xd9c2a3,
          roughness: 0.85,
          metalness: 0.02,
          transparent: true,
          opacity: 0.42,
          side: THREE.DoubleSide,
          depthWrite: false,
        });
        const boneGeo = new THREE.CylinderGeometry(1.15, 0.72, 2.35, 36, 1, true, 0, Math.PI * 1.25);
        const boneMesh = new THREE.Mesh(boneGeo, boneMat);
        boneMesh.position.y = -0.95;
        boneMesh.rotation.y = Math.PI * 0.35;
        rootGroup.add(boneMesh);

        // 2. Gingival Collar
        const gingivaGeo = new THREE.TorusGeometry(0.68, 0.14, 16, 40, Math.PI * 1.35);
        gingivaGeo.rotateX(Math.PI / 2);
        gingivaGeo.rotateZ(-Math.PI * 0.18);
        const gingivaMat = new THREE.MeshStandardMaterial({
          color: 0xd97d87,
          roughness: 0.55,
          metalness: 0.02,
        });
        const gingivaMesh = new THREE.Mesh(gingivaGeo, gingivaMat);
        gingivaMesh.position.y = 0.22;
        rootGroup.add(gingivaMesh);

        // 3. Root Dentin (full & cutaway variants)
        const rootMat = new THREE.MeshPhysicalMaterial({
          map: dentinTex,
          color: 0xf0e4c8,
          roughness: 0.42,
          metalness: 0.02,
          clearcoat: 0.25,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.92,
        });
        const rootFullGeo = createRootLatheGeometry(Math.PI * 2);
        const rootCutGeo = createRootLatheGeometry(Math.PI * 1.25);
        const rootMesh = new THREE.Mesh(rootCutGeo, rootMat);
        rootMesh.rotation.y = Math.PI * 0.35;
        rootMesh.castShadow = true;
        rootMesh.receiveShadow = true;
        rootGroup.add(rootMesh);

        // 4. Apical Gutta-Percha Seal (5 mm apical plug)
        const gpGeo = new THREE.CylinderGeometry(0.11, 0.045, 0.68, 24);
        const gpMat = new THREE.MeshStandardMaterial({
          color: 0xe66b7a,
          roughness: 0.48,
          metalness: 0.04,
        });
        const gpMesh = new THREE.Mesh(gpGeo, gpMat);
        gpMesh.position.y = -1.62;
        rootGroup.add(gpMesh);

        // 5. Ferrule Collar (Sound Coronal Dentin above gingiva, dynamically scaled 0-4mm)
        const ferruleFullGeo = new THREE.CylinderGeometry(0.54, 0.58, 0.45, 36, 1, false, 0, Math.PI * 2);
        const ferruleCutGeo = new THREE.CylinderGeometry(0.54, 0.58, 0.45, 36, 1, false, 0, Math.PI * 1.35);
        const ferruleMat = new THREE.MeshStandardMaterial({
          color: 0xe8d8aa,
          roughness: 0.38,
          metalness: 0.04,
          side: THREE.DoubleSide,
        });
        const ferruleMesh = new THREE.Mesh(ferruleCutGeo, ferruleMat);
        ferruleMesh.rotation.y = Math.PI * 0.35;
        ferruleMesh.position.y = 0.5;
        rootGroup.add(ferruleMesh);

        // 6. Intraradicular Post (multi-part: shank + head + optional threads)
        const postGroup = new THREE.Group();
        const postShankGeo = new THREE.CylinderGeometry(0.145, 0.095, 1.85, 28);
        const postMat = new THREE.MeshPhysicalMaterial({
          map: fiberTex,
          color: 0xf4f1e6,
          roughness: 0.3,
          metalness: 0.08,
          clearcoat: 0.45,
        });
        const postShank = new THREE.Mesh(postShankGeo, postMat);
        postShank.position.y = -0.32;
        postShank.castShadow = true;
        postGroup.add(postShank);

        const postHeadGeo = new THREE.CylinderGeometry(0.17, 0.145, 0.42, 24);
        const postHead = new THREE.Mesh(postHeadGeo, postMat);
        postHead.position.y = 0.8;
        postGroup.add(postHead);
        rootGroup.add(postGroup);

        // 7. Core Buildup (Composite / Amalgam / Cast)
        const coreGeo = new THREE.CylinderGeometry(0.38, 0.5, 0.68, 32);
        const coreMat = new THREE.MeshStandardMaterial({
          color: 0x3b67d6,
          roughness: 0.35,
          metalness: 0.12,
          transparent: true,
          opacity: 0.86,
        });
        const coreMesh = new THREE.Mesh(coreGeo, coreMat);
        coreMesh.position.y = 0.82;
        rootGroup.add(coreMesh);

        // 8. Full Coverage Crown (Translucent ceramic shell)
        const crownFullGeo = createCrownLatheGeometry(Math.PI * 2);
        const crownCutGeo = createCrownLatheGeometry(Math.PI * 1.25);
        const crownMat = new THREE.MeshPhysicalMaterial({
          map: enamelTex,
          color: 0xfdfcf7,
          roughness: 0.16,
          metalness: 0.02,
          clearcoat: 0.9,
          clearcoatRoughness: 0.12,
          transparent: true,
          opacity: 0.55,
          side: THREE.DoubleSide,
          depthWrite: false,
        });
        const crownMesh = new THREE.Mesh(crownCutGeo, crownMat);
        crownMesh.rotation.y = Math.PI * 0.35;
        crownMesh.renderOrder = 2;
        rootGroup.add(crownMesh);

        // 9. Stress Concentration Halo Rings (Apex vs Cervical Dissipation)
        const apexStressGeo = new THREE.TorusGeometry(0.24, 0.045, 16, 40);
        apexStressGeo.rotateX(Math.PI / 2);
        const apexStressMat = new THREE.MeshBasicMaterial({
          color: 0xef4444,
          transparent: true,
          opacity: 0.7,
        });
        const apexStressRing = new THREE.Mesh(apexStressGeo, apexStressMat);
        apexStressRing.position.y = -1.24;
        rootGroup.add(apexStressRing);

        const coronalStressGeo = new THREE.TorusGeometry(0.56, 0.032, 16, 48);
        coronalStressGeo.rotateX(Math.PI / 2);
        const coronalStressMat = new THREE.MeshBasicMaterial({
          color: 0x10b981,
          transparent: true,
          opacity: 0.5,
        });
        const coronalStressRing = new THREE.Mesh(coronalStressGeo, coronalStressMat);
        coronalStressRing.position.y = 0.48;
        rootGroup.add(coronalStressRing);

        let lastCutaway = true;
        let lastPostKind: PostKind = 'fiber';

        return {
          update: (elapsed) => {
            const s = stateRef.current;

            if (s.cutaway !== lastCutaway) {
              lastCutaway = s.cutaway;
              rootMesh.geometry = s.cutaway ? rootCutGeo : rootFullGeo;
              crownMesh.geometry = s.cutaway ? crownCutGeo : crownFullGeo;
              ferruleMesh.geometry = s.cutaway ? ferruleCutGeo : ferruleFullGeo;
              boneMesh.visible = s.cutaway;
              gingivaMesh.visible = s.cutaway;
            }

            if (s.postKind !== lastPostKind) {
              lastPostKind = s.postKind;
              if (s.postKind === 'fiber') {
                postMat.map = fiberTex;
                postMat.color.setHex(0xf4f1e6);
                postMat.metalness = 0.08;
                postMat.roughness = 0.3;
                coreMat.color.setHex(0x3b67d6);
              } else if (s.postKind === 'metal') {
                postMat.map = metalTex;
                postMat.color.setHex(0xd4dae3);
                postMat.metalness = 0.9;
                postMat.roughness = 0.2;
                coreMat.color.setHex(0x64748b);
              } else if (s.postKind === 'threaded') {
                postMat.map = threadedTex;
                postMat.color.setHex(0xd4b254);
                postMat.metalness = 0.88;
                postMat.roughness = 0.25;
                coreMat.color.setHex(0x64748b);
              } else {
                postMat.map = metalTex;
                postMat.color.setHex(0xd9b65b);
                postMat.metalness = 0.92;
                postMat.roughness = 0.16;
                coreMat.color.setHex(0xc9a24b);
              }
              postMat.needsUpdate = true;
            }

            // Ferrule height visual scaling (0-4 mm -> 0.05 to 0.7)
            const ferruleScale = Math.max(0.05, s.ferruleMm / 2.5);
            ferruleMesh.scale.y = ferruleScale;
            ferruleMesh.position.y = 0.32 + ferruleScale * 0.22;
            ferruleMat.color.setHex(s.ferruleMm >= 2.0 ? 0xe8d8aa : 0xe09f87);

            // Exploded offsets
            const ex = s.explode;
            crownMesh.position.y = ex * 1.55;
            coreMesh.position.y = 0.82 + ex * 0.95;
            postGroup.position.y = ex * 0.45;
            gpMesh.position.y = -1.62 - ex * 0.25;

            // Stress distribution indicators (pulse when cyclic load active; steady when paused)
            const pulse = s.applyLoad ? 0.5 + 0.5 * Math.sin(elapsed * 4.2) : 0.45;
            const ferrulePenalty = s.ferruleMm < 2.0 ? 0.35 : 0;

            apexStressRing.visible = true;
            coronalStressRing.visible = true;

            if (s.postKind === 'fiber') {
              apexStressMat.color.setHex(ferrulePenalty > 0 ? 0xf59e0b : 0x38bdf8);
              apexStressMat.opacity = 0.25 + pulse * 0.25 + ferrulePenalty * 0.3;
              apexStressRing.scale.setScalar(0.95 + pulse * 0.15);

              coronalStressMat.color.setHex(0x10b981);
              coronalStressMat.opacity = 0.45 + pulse * 0.35;
              coronalStressRing.scale.setScalar(1.0 + pulse * 0.08);
            } else {
              apexStressMat.color.setHex(0xef4444);
              apexStressMat.opacity = 0.5 + pulse * 0.45;
              apexStressRing.scale.setScalar(1.05 + pulse * (s.postKind === 'threaded' ? 0.42 : 0.26));

              coronalStressMat.color.setHex(ferrulePenalty > 0 ? 0xef4444 : 0xf59e0b);
              coronalStressMat.opacity = 0.3 + pulse * 0.3;
              coronalStressRing.scale.setScalar(1.0);
            }
          },
          dispose: () => {
            dentinTex.dispose();
            enamelTex.dispose();
            fiberTex.dispose();
            metalTex.dispose();
            threadedTex.dispose();
            rootFullGeo.dispose();
            rootCutGeo.dispose();
            ferruleFullGeo.dispose();
            ferruleCutGeo.dispose();
            crownFullGeo.dispose();
            crownCutGeo.dispose();
          },
        };
      }}
      renderDockControls={() => (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          <div className="lg:col-span-5 flex flex-wrap gap-1.5">
            {(Object.keys(POST_SPECS) as PostKind[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setPostKind(key)}
                className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  postKind === key
                    ? 'bg-[#1B3A8C] text-[#FAF8F3] dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                    : 'bg-[#E6E8EC] text-[#0B1F4D] hover:bg-[#D4D7DF] dark:bg-[#132963] dark:text-[#E6E8EC] dark:hover:bg-[#1B3A8C]'
                }`}
              >
                {POST_SPECS[key].label}
              </button>
            ))}
          </div>

          <div className="lg:col-span-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block text-xs font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">
              <div className="flex justify-between mb-1">
                <span>Ferrule Height</span>
                <span className="font-mono-tabular text-[#1B3A8C] dark:text-[#C9A24B]">
                  {ferruleMm.toFixed(1)} mm {ferruleOk ? '· Safe' : '· Low'}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={4}
                step={0.5}
                value={ferruleMm}
                onChange={(e) => setFerruleMm(Number(e.target.value))}
                className="w-full accent-[#1B3A8C] dark:accent-[#C9A24B] cursor-pointer"
              />
            </label>

            <label className="block text-xs font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">
              <div className="flex justify-between mb-1">
                <span>Exploded Assembly</span>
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

          <div className="lg:col-span-3 flex flex-wrap lg:justify-end gap-2">
            <button
              type="button"
              onClick={() => setCutaway((v) => !v)}
              className={`px-3 py-2 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                cutaway
                  ? 'border-[#1B3A8C] bg-[#1B3A8C]/10 text-[#1B3A8C] dark:border-[#C9A24B] dark:bg-[#C9A24B]/15 dark:text-[#C9A24B]'
                  : 'border-[#D4D7DF] dark:border-[#1E3A7A] text-[#0B1F4D] dark:text-[#FAF8F3]'
              }`}
            >
              {cutaway ? 'Cutaway: ON' : 'Cutaway: OFF'}
            </button>
            <button
              type="button"
              onClick={() => setApplyLoad((v) => !v)}
              className={`px-3 py-2 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                applyLoad
                  ? 'border-[#1B3A8C] bg-[#1B3A8C]/10 text-[#1B3A8C] dark:border-[#C9A24B] dark:bg-[#C9A24B]/15 dark:text-[#C9A24B]'
                  : 'border-[#D4D7DF] dark:border-[#1E3A7A] text-[#0B1F4D] dark:text-[#FAF8F3]'
              }`}
            >
              {applyLoad ? 'Cyclic Load: ON' : 'Cyclic Load: OFF'}
            </button>
          </div>
        </div>
      )}
    />
  );
};
