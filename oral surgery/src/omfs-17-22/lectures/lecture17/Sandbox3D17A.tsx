import React, { useRef, useState } from 'react';
import * as THREE from 'three';
import { ThreeSandboxViewport, CameraPreset } from '../../components/three/ThreeSandboxViewport';
import { createBoneTrabecularTexture, createSoftTissueTexture } from '../../components/three/proceduralTextures';

type AnomalyMode = 'superficial' | 'deep' | 'compound' | 'capillary' | 'venous' | 'avm';

interface Props {
  isDark: boolean;
}

const ANOMALY_INFO: Record<AnomalyMode, { title: string; detail: string; tag: string }> = {
  superficial: {
    tag: 'Hemangioma · Papillary Dermis',
    title: 'Superficial Infantile Hemangioma',
    detail: 'Originates in the papillary dermis as bright-red macular/papular lobules with proliferating endothelial cells.',
  },
  deep: {
    tag: 'Hemangioma · Reticular Dermis / Subcutis',
    title: 'Deep Hemangioma',
    detail: 'Arises in reticular dermis or subcutaneous tissue; appears clinically as a bluish or relatively colorless mass.',
  },
  compound: {
    tag: 'Hemangioma · Combined Depth',
    title: 'Compound Hemangioma',
    detail: 'Combines both superficial papillary dermis bright-red component and deep subcutaneous bluish component.',
  },
  capillary: {
    tag: 'Low-Flow Malformation · Postcapillary Venules',
    title: 'Capillary (Venular) Malformation',
    detail: 'Stable mature endothelium in papillary/superficial reticular dermis; flat pink macules darken into cobblestone thickening with age.',
  },
  venous: {
    tag: 'Low-Flow Malformation · Phleboliths + Intraosseous',
    title: 'Venous Malformation',
    detail: 'Soft, compressible veins lacking uniform smooth muscle; enlarges with Valsalva/venous pressure and contains pathognomonic phleboliths.',
  },
  avm: {
    tag: 'High-Flow Malformation · Hypertrophied Nidus',
    title: 'Arteriovenous Malformation (AVM)',
    detail: 'Hypertrophied feeder arteries shunting rapidly across a dilated capillary nidus into enlarged draining veins; produces palpable thrill.',
  },
};

const PRESETS: CameraPreset[] = [
  { id: 'iso', label: 'Oblique View', position: [5.4, 3.6, 5.8], target: [0, 0.2, 0] },
  { id: 'cross', label: 'Tissue Depth', position: [0.2, 1.4, 7.2], target: [0, 0.2, 0] },
  { id: 'top', label: 'Surface View', position: [0, 7.2, 0.8], target: [0, 0.3, 0] },
];

export const Sandbox3D17A: React.FC<Props> = ({ isDark }) => {
  const [mode, setMode] = useState<AnomalyMode>('superficial');
  const [explode, setExplode] = useState(0);
  const [valsalva, setValsalva] = useState(0.25);
  const [xrayBone, setXrayBone] = useState(false);

  const stateRef = useRef({ mode, explode, valsalva, xrayBone });
  stateRef.current = { mode, explode, valsalva, xrayBone };

  const requestRenderRef = useRef<(() => void) | null>(null);

  const updateMode = (m: AnomalyMode) => {
    setMode(m);
    requestRenderRef.current?.();
  };

  return (
    <ThreeSandboxViewport
      title="17A · Vascular Anomaly Depth & Hemodynamic Architecture"
      subtitle="Compare endothelial depth, phleboliths, Valsalva venous engorgement, and high-flow AVM shunting across tissue planes."
      presets={PRESETS}
      defaultCamera={{ position: [5.4, 3.6, 5.8], target: [0, 0.2, 0] }}
      isDark={isDark}
      continuousAnimation={true}
      activeAnnotation={ANOMALY_INFO[mode]}
      onSetup={({ scene, requestRender }) => {
        requestRenderRef.current = requestRender;

        const root = new THREE.Group();
        scene.add(root);

        const skinTex = createSoftTissueTexture('#F1B8A8', '#DF8E82');
        const dermisTex = createSoftTissueTexture('#DE8388', '#BA5863');
        const boneTex = createBoneTrabecularTexture('#EADFC8', '#CBBBA0');

        // 4 Tissue Layers (Epidermis, Papillary Dermis, Reticular/Subcutis, Mandibular Bone)
        const epidermisMat = new THREE.MeshPhysicalMaterial({
          map: skinTex,
          roughness: 0.55,
          metalness: 0.02,
          clearcoat: 0.15,
          transparent: true,
          opacity: 0.9,
        });
        const epidermis = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.28, 3.0), epidermisMat);
        epidermis.castShadow = true;
        epidermis.receiveShadow = true;

        const papillaryMat = new THREE.MeshStandardMaterial({
          map: dermisTex,
          color: 0xea9aa0,
          roughness: 0.65,
          transparent: true,
          opacity: 0.88,
        });
        const papillary = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.45, 3.0), papillaryMat);
        papillary.castShadow = true;
        papillary.receiveShadow = true;

        const reticularMat = new THREE.MeshStandardMaterial({
          color: 0xd99b5e,
          roughness: 0.72,
          transparent: true,
          opacity: 0.82,
        });
        const reticular = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.72, 3.0), reticularMat);
        reticular.castShadow = true;
        reticular.receiveShadow = true;

        const boneMat = new THREE.MeshStandardMaterial({
          map: boneTex,
          roughness: 0.62,
          metalness: 0.05,
          transparent: true,
          opacity: 1,
        });
        const bone = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.9, 3.0), boneMat);
        bone.castShadow = true;
        bone.receiveShadow = true;

        root.add(epidermis, papillary, reticular, bone);

        // Superficial Hemangioma Lobules (Papillary Dermis)
        const supGroup = new THREE.Group();
        const supMat = new THREE.MeshPhysicalMaterial({
          color: 0xd61f2c,
          roughness: 0.28,
          clearcoat: 0.75,
          clearcoatRoughness: 0.2,
        });
        for (let i = 0; i < 9; i++) {
          const r = 0.22 + (i % 3) * 0.06;
          const lob = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 20), supMat);
          const angle = (i / 9) * Math.PI * 2;
          const rad = i === 0 ? 0 : 0.42 + (i % 2) * 0.16;
          lob.position.set(Math.cos(angle) * rad, 0.12, Math.sin(angle) * rad * 0.7);
          lob.scale.y = 0.72;
          supGroup.add(lob);
        }
        papillary.add(supGroup);

        // Deep Hemangioma Mass (Subcutis / Reticular Dermis)
        const deepGroup = new THREE.Group();
        const deepMat = new THREE.MeshPhysicalMaterial({
          color: 0x3b6cb8,
          roughness: 0.35,
          clearcoat: 0.5,
        });
        for (let i = 0; i < 5; i++) {
          const lobe = new THREE.Mesh(new THREE.SphereGeometry(0.36 - i * 0.03, 24, 20), deepMat);
          lobe.position.set((i - 2) * 0.3, 0, (i % 2 === 0 ? 1 : -1) * 0.2);
          lobe.scale.set(1.15, 0.78, 0.95);
          deepGroup.add(lobe);
        }
        reticular.add(deepGroup);

        // Capillary Malformation Ectatic Postcapillary Venules
        const capGroup = new THREE.Group();
        const capMat = new THREE.MeshStandardMaterial({
          color: 0x9e1b3b,
          roughness: 0.35,
          metalness: 0.05,
        });
        for (let i = 0; i < 7; i++) {
          const curve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(-1.3, 0.18, (i - 3) * 0.32),
            new THREE.Vector3(-0.4, 0.24 + (i % 2) * 0.05, (i - 3) * 0.28 + 0.12),
            new THREE.Vector3(0.5, 0.2, (i - 3) * 0.32 - 0.1),
            new THREE.Vector3(1.3, 0.19, (i - 3) * 0.3),
          ]);
          const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 28, 0.055, 10, false), capMat);
          capGroup.add(tube);
        }
        papillary.add(capGroup);

        // Venous Malformation + Phleboliths (extends into Bone)
        const venGroup = new THREE.Group();
        const venMat = new THREE.MeshPhysicalMaterial({
          color: 0x204788,
          roughness: 0.28,
          clearcoat: 0.65,
          transparent: true,
          opacity: 0.88,
        });
        const phlebMat = new THREE.MeshStandardMaterial({
          color: 0xf8f6f0,
          roughness: 0.25,
          metalness: 0.1,
        });
        const venSacs: THREE.Mesh[] = [];
        for (let i = 0; i < 6; i++) {
          const sac = new THREE.Mesh(new THREE.SphereGeometry(0.28, 22, 18), venMat);
          sac.position.set((i - 2.5) * 0.45, i % 2 === 0 ? -0.15 : 0.1, (i % 3 - 1) * 0.35);
          sac.scale.set(1.2, 0.85, 1.0);
          venGroup.add(sac);
          venSacs.push(sac);
        }
        // Calcified Phleboliths (pathognomonic!)
        for (let p = 0; p < 4; p++) {
          const phleb = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 14), phlebMat);
          phleb.position.set(-0.7 + p * 0.48, -0.1 + (p % 2) * 0.14, (p % 2 === 0 ? 0.18 : -0.18));
          venGroup.add(phleb);
        }
        reticular.add(venGroup);

        // High-Flow AVM (Feeder Artery -> Nidus -> Draining Vein + Flow Particles)
        const avmGroup = new THREE.Group();
        const artMat = new THREE.MeshPhysicalMaterial({ color: 0xe02424, roughness: 0.25, clearcoat: 0.6 });
        const veinDrMat = new THREE.MeshPhysicalMaterial({ color: 0x1e40af, roughness: 0.3, clearcoat: 0.6 });
        const arteryCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(-1.95, -0.3, 0.4),
          new THREE.Vector3(-1.1, 0.0, 0.25),
          new THREE.Vector3(-0.35, 0.12, 0.0),
        ]);
        const veinCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(0.35, 0.12, 0.0),
          new THREE.Vector3(1.1, 0.05, -0.25),
          new THREE.Vector3(1.95, -0.25, -0.4),
        ]);
        const feederMesh = new THREE.Mesh(new THREE.TubeGeometry(arteryCurve, 32, 0.11, 14, false), artMat);
        const drainerMesh = new THREE.Mesh(new THREE.TubeGeometry(veinCurve, 32, 0.14, 14, false), veinDrMat);
        avmGroup.add(feederMesh, drainerMesh);

        // Tortuous Capillary Nidus
        const nidusMat = new THREE.MeshStandardMaterial({ color: 0xb91c48, roughness: 0.35 });
        for (let n = 0; n < 5; n++) {
          const nCurve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(-0.4, 0.1, 0),
            new THREE.Vector3(-0.1, 0.22 + (n - 2) * 0.1, (n - 2) * 0.16),
            new THREE.Vector3(0.15, 0.02 + (n - 2) * 0.08, -(n - 2) * 0.14),
            new THREE.Vector3(0.4, 0.12, 0),
          ]);
          avmGroup.add(new THREE.Mesh(new THREE.TubeGeometry(nCurve, 24, 0.045, 10, false), nidusMat));
        }

        // Animated Shunt Flow Particles (InstancedMesh, zero GC)
        const particleCount = 24;
        const partGeo = new THREE.SphereGeometry(0.055, 10, 10);
        const partMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
        const particles = new THREE.InstancedMesh(partGeo, partMat, particleCount);
        particles.frustumCulled = false;
        avmGroup.add(particles);
        reticular.add(avmGroup);

        const dummy = new THREE.Object3D();
        const pt = new THREE.Vector3();
        const fullFlowCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(-1.95, -0.3, 0.4),
          new THREE.Vector3(-1.1, 0.0, 0.25),
          new THREE.Vector3(-0.35, 0.12, 0.0),
          new THREE.Vector3(0.0, 0.18, 0.06),
          new THREE.Vector3(0.35, 0.12, 0.0),
          new THREE.Vector3(1.1, 0.05, -0.25),
          new THREE.Vector3(1.95, -0.25, -0.4),
        ]);

        let currentExplode = 0;
        let currentValsalva = 0.25;

        return {
          onFrame: (elapsed, delta) => {
            const st = stateRef.current;
            const dt = delta || 0.016;
            currentExplode = THREE.MathUtils.damp(currentExplode, st.explode, 8, dt);
            currentValsalva = THREE.MathUtils.damp(currentValsalva, st.valsalva, 8, dt);

            const gap = currentExplode * 0.72;
            epidermis.position.y = 0.95 + gap * 1.5;
            papillary.position.y = 0.55 + gap * 0.65;
            reticular.position.y = -0.05 - gap * 0.2;
            bone.position.y = -0.92 - gap * 1.05;

            boneMat.opacity = st.xrayBone ? 0.35 : 1.0;
            epidermisMat.opacity = st.xrayBone ? 0.5 : 0.88;
            papillaryMat.opacity = st.xrayBone ? 0.55 : 0.88;
            reticularMat.opacity = st.xrayBone ? 0.45 : 0.82;

            supGroup.visible = st.mode === 'superficial' || st.mode === 'compound';
            deepGroup.visible = st.mode === 'deep' || st.mode === 'compound';
            capGroup.visible = st.mode === 'capillary';
            venGroup.visible = st.mode === 'venous';
            avmGroup.visible = st.mode === 'avm';

            if (st.mode === 'venous') {
              const vScale = 0.85 + currentValsalva * 0.75;
              for (let i = 0; i < venSacs.length; i++) {
                venSacs[i].scale.set(1.15 * vScale, 0.85 * vScale, vScale);
              }
            }

            if (st.mode === 'avm') {
              const pulse = 1 + Math.sin(elapsed * 7.5) * 0.08;
              feederMesh.scale.set(1, pulse, pulse);
              for (let i = 0; i < particleCount; i++) {
                const t = (elapsed * 0.65 + i / particleCount) % 1;
                fullFlowCurve.getPointAt(t, pt);
                dummy.position.copy(pt);
                dummy.scale.setScalar(0.85 + Math.sin(elapsed * 8 + i) * 0.15);
                dummy.updateMatrix();
                particles.setMatrixAt(i, dummy.matrix);
              }
              particles.instanceMatrix.needsUpdate = true;
            }
          },
          dispose: () => {
            skinTex.dispose();
            dermisTex.dispose();
            boneTex.dispose();
          },
        };
      }}
    >
      {/* Bottom Dock Controls */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              ['superficial', 'Superficial Hemangioma'],
              ['deep', 'Deep Hemangioma'],
              ['compound', 'Compound Hemangioma'],
              ['capillary', 'Capillary Malformation'],
              ['venous', 'Venous + Phleboliths'],
              ['avm', 'High-Flow AVM'],
            ] as [AnomalyMode, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => updateMode(id)}
              className={`min-h-[38px] rounded-lg border px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                mode === id
                  ? 'border-[#C9A24B] bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                  : 'border-[#E6E8EC] bg-white text-[#0B1F4D] hover:border-[#C9A24B] dark:border-[#1E356D] dark:bg-[#0B1F4D] dark:text-[#FAF8F3]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="grid gap-4 sm:grid-cols-3 sm:items-center">
          <label className="flex flex-col gap-1.5 text-xs font-medium text-[#0B1F4D] dark:text-[#FAF8F3]">
            <div className="flex justify-between">
              <span>Exploded Tissue Layers</span>
              <span className="font-mono-tabular text-[#1B3A8C] dark:text-[#C9A24B]">
                {Math.round(explode * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={explode}
              onChange={(e) => setExplode(parseFloat(e.target.value))}
              className="pd-slider w-full"
            />
          </label>

          <label
            className={`flex flex-col gap-1.5 text-xs font-medium ${
              mode === 'venous'
                ? 'text-[#0B1F4D] dark:text-[#FAF8F3]'
                : 'text-[#94A3B8] dark:text-[#64748B]'
            }`}
          >
            <div className="flex justify-between">
              <span>Valsalva / Venous Pressure</span>
              <span className="font-mono-tabular">
                {Math.round(valsalva * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              disabled={mode !== 'venous'}
              value={valsalva}
              onChange={(e) => setValsalva(parseFloat(e.target.value))}
              className="pd-slider w-full disabled:opacity-45"
            />
          </label>

          <div className="flex items-center justify-start sm:justify-end">
            <button
              type="button"
              onClick={() => setXrayBone((v) => !v)}
              className={`min-h-[38px] rounded-lg border px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                xrayBone
                  ? 'border-[#C9A24B] bg-[#0B1F4D] text-[#C9A24B]'
                  : 'border-[#E6E8EC] bg-white text-[#0B1F4D] hover:border-[#C9A24B] dark:border-[#1E356D] dark:bg-[#0B1F4D] dark:text-[#FAF8F3]'
              }`}
            >
              {xrayBone ? 'Translucent X-Ray Mode: On' : 'Translucent X-Ray Mode: Off'}
            </button>
          </div>
        </div>
      </div>
    </ThreeSandboxViewport>
  );
};
