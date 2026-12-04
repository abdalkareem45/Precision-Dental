import React, { useRef, useState } from 'react';
import * as THREE from 'three';
import { ThreeSandboxViewport, CameraPreset } from '../../components/three/ThreeSandboxViewport';
import { createBoneTrabecularTexture } from '../../components/three/proceduralTextures';

type GlandFocus = 'all' | 'parotid' | 'submandibular' | 'sublingual' | 'nerve_safety';

interface Props {
  isDark: boolean;
}

const GLAND_NOTES: Record<GlandFocus, { tag: string; title: string; detail: string }> = {
  all: {
    tag: 'Major Salivary Glands · Embryonic Weeks 6, 7, 9',
    title: 'Parotid, Submandibular & Sublingual Relationships',
    detail: 'Submandibular (wk 6) & Parotid (wk 7) have fibrous capsules; Sublingual (wk 9) lacks a capsule. Parotid is serous; Submandibular mixed (serous-predominant); Sublingual mucous-predominant.',
  },
  parotid: {
    tag: 'Stenson Duct · Opposite Maxillary 2nd Molar',
    title: 'Parotid Gland & Stenson Duct 90° Buccinator Turn',
    detail: 'Pyramidal gland encircled by tense fibrous capsule (hard painful swelling); Stenson duct widens before papilla and turns 90° through buccinator, predisposing to stasis.',
  },
  submandibular: {
    tag: '90% of Sialoliths · Wharton Duct',
    title: 'Submandibular Gland & Sharp Mylohyoid Bend',
    detail: 'Wharton duct turns sharply around posterior border of mylohyoid, runs uphill against gravity, widens before papilla, and carries thick high-calcium saliva—causing 90% of salivary stones.',
  },
  sublingual: {
    tag: 'Sublingual Space · Short Ducts',
    title: 'Sublingual Gland & Bartholin Duct',
    detail: 'Lies beneath sublingual folds; short ducts minimize stone stasis, while trauma/duct rupture causes superficial or plunging ranula.',
  },
  nerve_safety: {
    tag: 'Surgical Nerve Preservation',
    title: 'Facial Nerve (Lathrop / Byars / State) & Lingual Nerve',
    detail: 'Lower zygomatic branch lies directly on Stenson duct; submandibular excision (incision 2 cm below border) protects marginal mandibular, facial artery (ligated twice), and lingual nerve at duct emergence.',
  },
};

const PRESETS: CameraPreset[] = [
  { id: 'lat', label: 'Lateral Face', position: [5.5, 1.8, 5.2], target: [0, 0, 0] },
  { id: 'inf', label: 'Submandibular', position: [2.8, -1.6, 5.5], target: [0.2, -0.5, 0] },
  { id: 'ant', label: 'Anterior Oral', position: [0.2, 1.2, 6.8], target: [0, 0, 0] },
];

export const Sandbox3D20A: React.FC<Props> = ({ isDark }) => {
  const [focus, setFocus] = useState<GlandFocus>('all');
  const [xrayBone, setXrayBone] = useState(true);

  const stateRef = useRef({ focus, xrayBone });
  stateRef.current = { focus, xrayBone };

  return (
    <ThreeSandboxViewport
      title="20A · Salivary Gland Anatomy, Duct Tortuosity & Nerve Map"
      subtitle="Isolate the Parotid (Stenson duct), Submandibular (Wharton duct), Sublingual glands, and Facial/Lingual surgical nerve landmarks."
      presets={PRESETS}
      defaultCamera={{ position: [5.5, 1.8, 5.2], target: [0, 0, 0] }}
      isDark={isDark}
      continuousAnimation={true}
      activeAnnotation={GLAND_NOTES[focus]}
      onSetup={({ scene }) => {
        const root = new THREE.Group();
        scene.add(root);

        const boneTex = createBoneTrabecularTexture('#E8DEC8', '#C6B698');
        const boneMat = new THREE.MeshStandardMaterial({
          map: boneTex,
          roughness: 0.56,
          transparent: true,
          opacity: 0.45,
        });

        // Right Hemimandible Silhouette (Extruded)
        const mandShape = new THREE.Shape();
        mandShape.moveTo(-1.8, -0.55);
        mandShape.lineTo(1.2, -0.65);
        mandShape.quadraticCurveTo(1.85, -0.55, 1.9, 1.35);
        mandShape.lineTo(1.38, 1.4);
        mandShape.quadraticCurveTo(1.2, 0.25, 0.65, 0.2);
        mandShape.lineTo(-1.8, 0.2);
        mandShape.closePath();

        const mandGeo = new THREE.ExtrudeGeometry(mandShape, {
          depth: 0.45,
          bevelEnabled: true,
          bevelThickness: 0.06,
          bevelSize: 0.05,
          bevelSegments: 2,
        });
        mandGeo.translate(0, 0, -0.22);
        const mandible = new THREE.Mesh(mandGeo, boneMat);
        root.add(mandible);

        // Mylohyoid Muscle Sling (medial shelf)
        const myloMat = new THREE.MeshStandardMaterial({
          color: 0xb9535c,
          roughness: 0.68,
          transparent: true,
          opacity: 0.62,
        });
        const mylohyoid = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.14, 1.25), myloMat);
        mylohyoid.position.set(-0.2, -0.35, -0.55);
        mylohyoid.rotation.z = -0.1;
        root.add(mylohyoid);

        // 1. Parotid Gland + Stenson's Duct
        const parotidGroup = new THREE.Group();
        const parotidMat = new THREE.MeshPhysicalMaterial({
          color: 0xe6b85c,
          roughness: 0.42,
          clearcoat: 0.35,
          transparent: true,
          opacity: 0.9,
        });
        const parotidBody = new THREE.Mesh(new THREE.SphereGeometry(0.78, 24, 20), parotidMat);
        parotidBody.scale.set(0.82, 1.28, 0.65);
        parotidBody.position.set(1.65, 0.55, 0.45);

        const stensonCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(1.25, 0.72, 0.48),
          new THREE.Vector3(0.35, 0.72, 0.54),
          new THREE.Vector3(-0.35, 0.72, 0.48),
          new THREE.Vector3(-0.55, 0.72, 0.05), // 90-degree turn through buccinator!
        ]);
        const stensonDuct = new THREE.Mesh(
          new THREE.TubeGeometry(stensonCurve, 28, 0.055, 12, false),
          new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.25 })
        );
        parotidGroup.add(parotidBody, stensonDuct);
        root.add(parotidGroup);

        // 2. Submandibular Gland + Wharton's Duct + Calculus Stone
        const submandGroup = new THREE.Group();
        const submandMat = new THREE.MeshPhysicalMaterial({
          color: 0xd99b38,
          roughness: 0.4,
          clearcoat: 0.35,
          transparent: true,
          opacity: 0.92,
        });
        const submandBody = new THREE.Mesh(new THREE.SphereGeometry(0.54, 22, 18), submandMat);
        submandBody.scale.set(1.2, 0.78, 0.85);
        submandBody.position.set(0.45, -0.82, -0.35);

        // Wharton's duct hooking sharply around posterior border of mylohyoid!
        const whartonCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(0.55, -0.68, -0.45),
          new THREE.Vector3(0.95, -0.42, -0.62), // sharp bend at posterior mylohyoid
          new THREE.Vector3(0.15, -0.15, -0.78),
          new THREE.Vector3(-1.35, 0.05, -0.82), // uphill to sublingual papilla
        ]);
        const whartonDuct = new THREE.Mesh(
          new THREE.TubeGeometry(whartonCurve, 32, 0.052, 12, false),
          new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.25 })
        );
        // Example sialolith inside Wharton's duct
        const sialolith = new THREE.Mesh(
          new THREE.SphereGeometry(0.095, 16, 14),
          new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.3 })
        );
        sialolith.position.set(0.32, -0.22, -0.74);
        submandGroup.add(submandBody, whartonDuct, sialolith);
        root.add(submandGroup);

        // 3. Sublingual Gland (uncapsulated)
        const sublingGroup = new THREE.Group();
        const sublingBody = new THREE.Mesh(
          new THREE.SphereGeometry(0.36, 20, 16),
          new THREE.MeshPhysicalMaterial({ color: 0xf0c96e, roughness: 0.45, transparent: true, opacity: 0.92 })
        );
        sublingBody.scale.set(1.65, 0.55, 0.65);
        sublingBody.position.set(-0.95, -0.05, -0.65);
        sublingGroup.add(sublingBody);
        root.add(sublingGroup);

        // 4. Facial Nerve (5 branches) + Lingual Nerve looping under Wharton's duct
        const nerveGroup = new THREE.Group();
        const nerveMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.28 });

        const branchTargets: [number, number, number][] = [
          [0.45, 1.55, 0.52], // Temporal
          [-0.25, 1.05, 0.55], // Zygomatic (runs over Stenson's duct!)
          [-0.75, 0.55, 0.54], // Buccal
          [-0.55, -0.58, 0.42], // Marginal Mandibular (at risk 2cm below mandible)
          [0.65, -1.25, 0.35], // Cervical
        ];
        for (const [tx, ty, tz] of branchTargets) {
          const nCurve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(2.1, 0.72, 0.35),
            new THREE.Vector3(1.3, (0.72 + ty) * 0.5, 0.56),
            new THREE.Vector3(tx, ty, tz),
          ]);
          nerveGroup.add(new THREE.Mesh(new THREE.TubeGeometry(nCurve, 22, 0.032, 8, false), nerveMat));
        }

        // Lingual Nerve crossing Wharton's duct
        const lingualCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(1.15, 0.45, -0.52),
          new THREE.Vector3(0.45, -0.25, -0.68),
          new THREE.Vector3(-0.7, 0.12, -0.82),
        ]);
        nerveGroup.add(new THREE.Mesh(new THREE.TubeGeometry(lingualCurve, 24, 0.036, 8, false), nerveMat));
        root.add(nerveGroup);

        return {
          onFrame: () => {
            const st = stateRef.current;
            boneMat.opacity = st.xrayBone ? 0.42 : 0.96;

            parotidMat.opacity = st.focus === 'all' || st.focus === 'parotid' || st.focus === 'nerve_safety' ? 0.92 : 0.2;
            submandMat.opacity = st.focus === 'all' || st.focus === 'submandibular' || st.focus === 'nerve_safety' ? 0.94 : 0.2;
            (sublingBody.material as THREE.MeshPhysicalMaterial).opacity =
              st.focus === 'all' || st.focus === 'sublingual' ? 0.94 : 0.2;

            nerveGroup.visible = st.focus === 'all' || st.focus === 'parotid' || st.focus === 'submandibular' || st.focus === 'nerve_safety';
            sialolith.visible = st.focus === 'submandibular' || st.focus === 'all';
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
              ['all', 'All Major Glands'],
              ['parotid', 'Parotid + Stenson Duct'],
              ['submandibular', 'Submandibular + Wharton Duct'],
              ['sublingual', 'Sublingual Gland'],
              ['nerve_safety', 'Facial & Lingual Nerve Landmarks'],
            ] as [GlandFocus, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setFocus(id)}
              className={`min-h-[38px] rounded-lg border px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                focus === id
                  ? 'border-[#C9A24B] bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                  : 'border-[#E6E8EC] bg-white text-[#0B1F4D] hover:border-[#C9A24B] dark:border-[#1E356D] dark:bg-[#0B1F4D] dark:text-[#FAF8F3]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="text-xs text-[#475569] dark:text-[#CBD5E1]">
            Yellow stone in Wharton duct demonstrates why 90% of sialoliths form in the submandibular system.
          </span>
          <button
            type="button"
            onClick={() => setXrayBone((v) => !v)}
            className="min-h-[36px] rounded-md border border-[#E6E8EC] bg-white px-3 py-1 text-xs font-semibold text-[#0B1F4D] whitespace-nowrap dark:border-[#1E356D] dark:bg-[#0B1F4D] dark:text-[#FAF8F3]"
          >
            {xrayBone ? 'Translucent Mandible: On' : 'Translucent Mandible: Off'}
          </button>
        </div>
      </div>
    </ThreeSandboxViewport>
  );
};
