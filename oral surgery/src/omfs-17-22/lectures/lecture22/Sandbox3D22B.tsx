import React, { useRef, useState } from 'react';
import * as THREE from 'three';
import { ThreeSandboxViewport, CameraPreset } from '../../components/three/ThreeSandboxViewport';
import { createBoneTrabecularTexture } from '../../components/three/proceduralTextures';

type NonOdontoEntity = 'cgcg_nonagg' | 'cgcg_agg' | 'cherubism' | 'desmoplastic_fibroma';

interface Props {
  isDark: boolean;
}

const ENTITY_NOTES: Record<NonOdontoEntity, { tag: string; title: string; detail: string }> = {
  cgcg_nonagg: {
    tag: 'Nonaggressive CGCG · <30 yrs · ~60% Female · Anterior to 1st Molar',
    title: 'Nonaggressive Central Giant Cell Granuloma (Crosses Midline)',
    detail:
      'Nonneoplastic osteolytic proliferation (Jaffe 1953 rejected "reparative" misnomer). Mixed/multilocular with wispy bone/osteoid septa crossing the midline; managed with enucleation & curettage (low recurrence).',
  },
  cgcg_agg: {
    tag: 'Aggressive CGCG · Pain / Paresthesia / Cortical Perforation',
    title: 'Aggressive CGCG (Requires 1.0 cm Clear Margin Resection)',
    detail:
      'Rapid growth in younger patients with cortical perforation, root resorption, and high recurrence. Treated by resection with 1.0 cm histologically clear margins (+ adjunct bisphosphonates, intralesional steroids, calcitonin, or interferon alfa).',
  },
  cherubism: {
    tag: 'Autosomal Dominant 4p16.3 · Onset ~14 Months · Regresses at Maturity',
    title: 'Cherubism (Symmetric Bilateral Angles + Spares Condyle & Body)',
    detail:
      'Symmetric bilateral jaw expansion at the mandibular angles, maxillary tuberosities, and anterior orbits ("cherubic" look), while classically sparing the mandibular condyle and body.',
  },
  desmoplastic_fibroma: {
    tag: 'Intraosseous Desmoplastic Fibroma · Avg Age ~16 yrs · Ascending Ramus',
    title: 'Desmoplastic Fibroma (70% Curettage vs 20% Resection Recurrence)',
    detail:
      'Locally aggressive intraosseous counterpart of soft-tissue fibromatosis (Jaffe 1958). Mandible accounts for 22% (ascending ramus most common gnathic site); mimics ameloblastoma/myxoma/ABC radiographically.',
  },
};

const PRESETS: CameraPreset[] = [
  { id: 'front', label: 'Bilateral Arch', position: [0.2, 2.2, 6.4], target: [0, 0.1, 0] },
  { id: 'obl', label: 'Mandibular Angle', position: [4.8, 1.9, 5.1], target: [0.4, 0, 0] },
  { id: 'top', label: 'Midline / Axial', position: [0, 6.2, 2.2], target: [0, -0.2, 0] },
];

export const Sandbox3D22B: React.FC<Props> = ({ isDark }) => {
  const [entity, setEntity] = useState<NonOdontoEntity>('cgcg_nonagg');
  const [showMargin, setShowMargin] = useState(true);
  const [xrayBone, setXrayBone] = useState(true);

  const stateRef = useRef({ entity, showMargin, xrayBone });
  stateRef.current = { entity, showMargin, xrayBone };

  return (
    <ThreeSandboxViewport
      title="22B · Giant Cell Lesions (CGCG, Cherubism 4p16.3) & Desmoplastic Fibroma"
      subtitle="Inspect anatomical site signatures across the full mandible: anterior midline-crossing CGCG, bilateral-angle Cherubism sparing condyles, and ascending-ramus Desmoplastic Fibroma."
      presets={PRESETS}
      defaultCamera={{ position: [0.2, 2.2, 6.4], target: [0, 0.1, 0] }}
      isDark={isDark}
      continuousAnimation={true}
      activeAnnotation={ENTITY_NOTES[entity]}
      onSetup={({ scene }) => {
        const root = new THREE.Group();
        scene.add(root);

        const boneTex = createBoneTrabecularTexture('#E8DEC8', '#C6B698');
        const boneMat = new THREE.MeshStandardMaterial({
          map: boneTex,
          roughness: 0.54,
          transparent: true,
          opacity: 0.48,
        });

        // Full U-Shaped Mandible (Symphysis + Bilateral Bodies + Angles + Rami + Condyles)
        const archCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(-1.85, 0.3, -1.2), // Left Ramus base
          new THREE.Vector3(-1.5, -0.45, -0.5),
          new THREE.Vector3(-0.85, -0.52, 0.85),
          new THREE.Vector3(0, -0.54, 1.3), // Anterior symphysis / midline
          new THREE.Vector3(0.85, -0.52, 0.85),
          new THREE.Vector3(1.5, -0.45, -0.5),
          new THREE.Vector3(1.85, 0.3, -1.2), // Right Ramus base
        ]);
        const mandArch = new THREE.Mesh(new THREE.TubeGeometry(archCurve, 44, 0.32, 14, false), boneMat);
        root.add(mandArch);

        // Bilateral Rami + Condyles (to highlight Cherubism condyle sparing!)
        const condyleMat = new THREE.MeshStandardMaterial({ color: 0xe6dec8, roughness: 0.5, transparent: true, opacity: 0.72 });
        [-1, 1].forEach((side) => {
          const ramus = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.25, 0.65), boneMat);
          ramus.position.set(side * 1.9, 0.72, -1.25);
          const condyle = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 14), condyleMat);
          condyle.position.set(side * 1.95, 1.48, -1.35);
          root.add(ramus, condyle);
        });

        // Maxillary Tuberosity & Anterior Orbits reference (visible in Cherubism)
        const orbitPair = new THREE.Group();
        [-0.75, 0.75].forEach((sx) => {
          const orb = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.06, 10, 22), boneMat);
          orb.position.set(sx, 1.65, 0.55);
          const tuberosity = new THREE.Mesh(
            new THREE.SphereGeometry(0.35, 16, 14),
            new THREE.MeshPhysicalMaterial({ color: 0xf59e0b, roughness: 0.4, transparent: true, opacity: 0.75 })
          );
          tuberosity.position.set(sx * 1.6, 0.65, -0.3);
          orbitPair.add(orb, tuberosity);
        });
        root.add(orbitPair);

        // 1. Nonaggressive CGCG (Anterior to 1st molar, crossing midline)
        const cgcgNonAggGroup = new THREE.Group();
        const cgcgNonMat = new THREE.MeshPhysicalMaterial({
          color: 0xb91c1c,
          roughness: 0.4,
          transparent: true,
          opacity: 0.82,
        });
        const nonCore = new THREE.Mesh(new THREE.SphereGeometry(0.42, 22, 18), cgcgNonMat);
        nonCore.scale.set(1.45, 0.85, 0.92);
        nonCore.position.set(0.18, -0.5, 1.26); // crosses midline!
        cgcgNonAggGroup.add(nonCore);
        root.add(cgcgNonAggGroup);

        // 2. Aggressive CGCG (Perforation + 1.0 cm Clear Margin Cage)
        const cgcgAggGroup = new THREE.Group();
        const aggCore = new THREE.Mesh(
          new THREE.SphereGeometry(0.56, 22, 18),
          new THREE.MeshPhysicalMaterial({ color: 0xdc2626, roughness: 0.32, clearcoat: 0.35 })
        );
        aggCore.scale.set(1.65, 1.05, 1.28); // cortical perforation bulge
        aggCore.position.set(0.22, -0.48, 1.28);
        cgcgAggGroup.add(aggCore);
        root.add(cgcgAggGroup);

        const cgcgMarginCage = new THREE.Mesh(
          new THREE.BoxGeometry(1.9, 1.15, 1.25),
          new THREE.MeshBasicMaterial({ color: 0xc9a24b, wireframe: true, transparent: true, opacity: 0.75 })
        );
        cgcgMarginCage.position.set(0.22, -0.48, 1.28);
        root.add(cgcgMarginCage);

        // 3. Cherubism (Symmetric Bilateral Angles + Tuberosities, Sparing Condyle & Body)
        const cherubismGroup = new THREE.Group();
        const cherubMat = new THREE.MeshPhysicalMaterial({
          color: 0xeab308,
          roughness: 0.4,
          transparent: true,
          opacity: 0.82,
        });
        [-1, 1].forEach((side) => {
          const angleLobe = new THREE.Mesh(new THREE.SphereGeometry(0.62, 22, 18), cherubMat);
          angleLobe.scale.set(1.05, 1.12, 1.15);
          angleLobe.position.set(side * 1.72, -0.35, -0.95);
          cherubismGroup.add(angleLobe);
        });
        root.add(cherubismGroup);

        // 4. Desmoplastic Fibroma (Ascending Ramus multilocular lesion)
        const dfGroup = new THREE.Group();
        const dfMat = new THREE.MeshPhysicalMaterial({
          color: 0x0ea5e9,
          roughness: 0.35,
          transparent: true,
          opacity: 0.84,
        });
        [
          [1.88, 0.55, -1.25, 0.38],
          [1.92, 0.92, -1.2, 0.32],
          [1.82, 0.25, -1.15, 0.34],
        ].forEach(([x, y, z, r]) => {
          const lobe = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 16), dfMat);
          lobe.position.set(x, y, z);
          dfGroup.add(lobe);
        });
        const dfMarginCage = new THREE.Mesh(
          new THREE.BoxGeometry(0.95, 1.45, 0.95),
          new THREE.MeshBasicMaterial({ color: 0xc9a24b, wireframe: true, transparent: true, opacity: 0.75 })
        );
        dfMarginCage.position.set(1.88, 0.62, -1.22);
        dfGroup.add(dfMarginCage);
        root.add(dfGroup);

        return {
          onFrame: (elapsed) => {
            const st = stateRef.current;
            boneMat.opacity = st.xrayBone ? 0.45 : 0.96;

            cgcgNonAggGroup.visible = st.entity === 'cgcg_nonagg';
            cgcgAggGroup.visible = st.entity === 'cgcg_agg';
            cgcgMarginCage.visible = st.entity === 'cgcg_agg' && st.showMargin;

            cherubismGroup.visible = st.entity === 'cherubism';
            orbitPair.visible = st.entity === 'cherubism';

            dfGroup.visible = st.entity === 'desmoplastic_fibroma';
            dfMarginCage.visible = st.entity === 'desmoplastic_fibroma' && st.showMargin;

            const pulse = 1 + Math.sin(elapsed * 2.1) * 0.02;
            cgcgAggGroup.scale.setScalar(pulse);
            cherubismGroup.scale.setScalar(pulse);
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
              ['cgcg_nonagg', 'Nonaggressive CGCG'],
              ['cgcg_agg', 'Aggressive CGCG (1.0 cm Margin)'],
              ['cherubism', 'Cherubism (4p16.3 Bilateral Angles)'],
              ['desmoplastic_fibroma', 'Desmoplastic Fibroma (Ramus)'],
            ] as [NonOdontoEntity, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setEntity(id)}
              className={`min-h-[38px] rounded-lg border px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                entity === id
                  ? 'border-[#C9A24B] bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                  : 'border-[#E6E8EC] bg-white text-[#0B1F4D] hover:border-[#C9A24B] dark:border-[#1E356D] dark:bg-[#0B1F4D] dark:text-[#FAF8F3]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => setShowMargin((v) => !v)}
            className={`min-h-[36px] rounded-md border px-3 py-1 text-xs font-semibold whitespace-nowrap ${
              showMargin
                ? 'border-[#C9A24B] bg-[#C9A24B]/20 text-[#0B1F4D] dark:text-[#FAF8F3]'
                : 'border-[#E6E8EC] bg-white text-[#475569] dark:border-[#1E356D] dark:bg-[#0B1F4D] dark:text-[#CBD5E1]'
            }`}
          >
            {showMargin ? 'Resection Margin Cage: On' : 'Resection Margin Cage: Off'}
          </button>
          <button
            type="button"
            onClick={() => setXrayBone((v) => !v)}
            className="min-h-[36px] rounded-md border border-[#E6E8EC] bg-white px-3 py-1 text-xs font-semibold text-[#0B1F4D] whitespace-nowrap dark:border-[#1E356D] dark:bg-[#0B1F4D] dark:text-[#FAF8F3]"
          >
            {xrayBone ? 'X-Ray Cortex: On' : 'X-Ray Cortex: Off'}
          </button>
        </div>
      </div>
    </ThreeSandboxViewport>
  );
};
