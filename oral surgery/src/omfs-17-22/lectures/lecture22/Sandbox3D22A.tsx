import React, { useRef, useState } from 'react';
import * as THREE from 'three';
import { ThreeSandboxViewport, CameraPreset } from '../../components/three/ThreeSandboxViewport';
import {
  createBoneTrabecularTexture,
  createGroundGlassTexture,
} from '../../components/three/proceduralTextures';

type FolVariant = 'monostotic_fd' | 'polyostotic_fd' | 'ossifying_fibroma' | 'osseous_dysplasia';

interface Props {
  isDark: boolean;
}

const FOL_NOTES: Record<FolVariant, { tag: string; title: string; detail: string }> = {
  monostotic_fd: {
    tag: '80% of FD · Maxilla > Mandible · GNAS1 Mutation',
    title: 'Monostotic Fibrous Dysplasia ("Ground-Glass" + IAN Displacement)',
    detail:
      'Ill-defined radiographic borders blending imperceptibly into adjacent normal bone, cortical expansion, ill-defined lamina dura, and displacement of the inferior alveolar canal. Stabilizes at skeletal maturity.',
  },
  polyostotic_fd: {
    tag: '≥2 Bones · Jaffe-Lichtenstein / McCune-Albright / Mazabraud · FGF23',
    title: 'Polyostotic Fibrous Dysplasia & Craniofacial Involvement',
    detail:
      'Affects ≥2 bones with risk of renal phosphate wasting (FGF23). McCune-Albright adds "coast of Maine" café-au-lait macules & endocrinopathies. IV pamidronate / alendronate ease pain; radiotherapy is CONTRAINDICATED (osteosarcoma risk).',
  },
  ossifying_fibroma: {
    tag: 'True Neoplasm · Mandible > Maxilla · Female > Male',
    title: 'Ossifying Fibroma (Well-Demarcated With Sclerotic Rim)',
    detail:
      'Unlike ill-defined FD, ossifying fibroma is a sharply demarcated unilocular lesion with a sclerotic rim and root divergence/resorption. Subtypes: Trabecular (TOF, 8–12 yrs maxilla) & Psammomatoid (POF, 16–33 yrs orbit/sinus).',
  },
  osseous_dysplasia: {
    tag: 'Focal / Periapical (Cementoma) / Florid · Dentition-Associated',
    title: 'Osseous (Cemento-Osseous) Dysplasia',
    detail:
      'Mixed radiolucent-radiopaque lesions with well-defined irregular borders strictly associated with tooth apices/dentition. Uncommon in pediatric populations; monitor vs surgical excision only if symptomatic/infected.',
  },
};

const PRESETS: CameraPreset[] = [
  { id: 'obl', label: 'Craniofacial View', position: [4.8, 1.8, 5.4], target: [0.1, 0.2, 0] },
  { id: 'lat', label: 'Lateral Profile', position: [0.2, 0.8, 6.2], target: [0, 0.1, 0] },
  { id: 'ant', label: 'Frontal Maxilla', position: [-1.4, 1.5, 5.8], target: [-0.2, 0.4, 0] },
];

export const Sandbox3D22A: React.FC<Props> = ({ isDark }) => {
  const [variant, setVariant] = useState<FolVariant>('monostotic_fd');
  const [xrayBone, setXrayBone] = useState(true);
  const [earlySurgery, setEarlySurgery] = useState(false);

  const stateRef = useRef({ variant, xrayBone, earlySurgery });
  stateRef.current = { variant, xrayBone, earlySurgery };

  return (
    <ThreeSandboxViewport
      title="22A · Fibro-Osseous Lesions (FD Ground-Glass vs Ossifying Fibroma Sclerotic Rim)"
      subtitle="Compare ill-defined Ground-Glass Fibrous Dysplasia (with IAN canal displacement) against well-demarcated Ossifying Fibroma and Osseous Dysplasia."
      presets={PRESETS}
      defaultCamera={{ position: [4.8, 1.8, 5.4], target: [0.1, 0.2, 0] }}
      isDark={isDark}
      continuousAnimation={true}
      activeAnnotation={FOL_NOTES[variant]}
      onSetup={({ scene }) => {
        const root = new THREE.Group();
        scene.add(root);

        const boneTex = createBoneTrabecularTexture('#E8DEC8', '#C6B698');
        const groundGlassTex = createGroundGlassTexture();

        const boneMat = new THREE.MeshStandardMaterial({
          map: boneTex,
          roughness: 0.55,
          transparent: true,
          opacity: 0.46,
        });

        // Maxilla / Zygoma / Infraorbital Block
        const maxilla = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.05, 0.9), boneMat);
        maxilla.position.set(-0.25, 0.95, 0);
        const orbitRim = new THREE.Mesh(
          new THREE.TorusGeometry(0.45, 0.1, 12, 24),
          boneMat
        );
        orbitRim.position.set(0.35, 1.65, 0.35);
        root.add(maxilla, orbitRim);

        // Right Hemimandible
        const mandBody = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.85, 0.62), boneMat);
        mandBody.position.set(0, -0.55, 0);
        const ramus = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.45, 0.5), boneMat);
        ramus.position.set(1.38, -0.1, 0);
        root.add(mandBody, ramus);

        // Inferior Alveolar Nerve Canal (displaced inferiorly in FD)
        const normalIanPoints = [
          new THREE.Vector3(1.35, 0.35, 0),
          new THREE.Vector3(0.6, -0.55, 0),
          new THREE.Vector3(-0.4, -0.6, 0),
          new THREE.Vector3(-1.2, -0.45, 0),
        ];
        const displacedIanPoints = [
          new THREE.Vector3(1.35, 0.35, 0),
          new THREE.Vector3(0.6, -0.88, 0),
          new THREE.Vector3(-0.35, -0.92, 0),
          new THREE.Vector3(-1.2, -0.48, 0),
        ];
        const normalIan = new THREE.Mesh(
          new THREE.TubeGeometry(new THREE.CatmullRomCurve3(normalIanPoints), 22, 0.04, 8, false),
          new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35 })
        );
        const displacedIan = new THREE.Mesh(
          new THREE.TubeGeometry(new THREE.CatmullRomCurve3(displacedIanPoints), 22, 0.04, 8, false),
          new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.35 })
        );
        root.add(normalIan, displacedIan);

        // Premolar/Molar Teeth
        const enamelMat = new THREE.MeshPhysicalMaterial({ color: 0xfaf8f3, roughness: 0.25, clearcoat: 0.5 });
        const rootMat = new THREE.MeshStandardMaterial({ color: 0xdec89e, roughness: 0.55 });
        const teeth: THREE.Group[] = [];
        [-0.75, -0.15, 0.45].forEach((tx) => {
          const tg = new THREE.Group();
          const c = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.28, 0.32), enamelMat);
          c.position.y = 0.35;
          const r = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.44, 10), rootMat);
          r.rotation.x = Math.PI;
          r.position.y = 0.06;
          tg.add(c, r);
          tg.position.set(tx, -0.2, 0);
          teeth.push(tg);
          root.add(tg);
        });

        // 1. Fibrous Dysplasia Ground-Glass Expansion (Ill-defined blending)
        const fdGroup = new THREE.Group();
        const fdMat = new THREE.MeshStandardMaterial({
          map: groundGlassTex,
          color: 0xd9c8a9,
          roughness: 0.65,
          transparent: true,
          opacity: 0.85,
        });
        const fdMaxillaMass = new THREE.Mesh(new THREE.SphereGeometry(0.68, 24, 20), fdMat);
        fdMaxillaMass.scale.set(1.35, 0.92, 1.18);
        fdMaxillaMass.position.set(-0.15, 0.95, 0.14);

        const fdZygomaFoci = new THREE.Mesh(new THREE.SphereGeometry(0.45, 20, 16), fdMat);
        fdZygomaFoci.position.set(0.58, 1.48, 0.22);

        const fdMandibleFoci = new THREE.Mesh(new THREE.SphereGeometry(0.52, 20, 16), fdMat);
        fdMandibleFoci.scale.set(1.4, 0.85, 1.15);
        fdMandibleFoci.position.set(0.15, -0.52, 0.08);
        fdGroup.add(fdMaxillaMass, fdZygomaFoci, fdMandibleFoci);
        root.add(fdGroup);

        // 2. Ossifying Fibroma (Well-demarcated unilocular + sclerotic rim)
        const ofGroup = new THREE.Group();
        const ofCore = new THREE.Mesh(
          new THREE.SphereGeometry(0.46, 24, 20),
          new THREE.MeshPhysicalMaterial({ color: 0xeab308, roughness: 0.35, transparent: true, opacity: 0.78 })
        );
        ofCore.position.set(0.15, -0.52, 0);
        const scleroticRim = new THREE.Mesh(
          new THREE.TorusGeometry(0.49, 0.055, 12, 32),
          new THREE.MeshStandardMaterial({ color: 0xfefce8, roughness: 0.28 })
        );
        scleroticRim.position.set(0.15, -0.52, 0);
        const psammomatoidOrbitFoci = new THREE.Mesh(
          new THREE.SphereGeometry(0.28, 18, 16),
          new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.35, transparent: true, opacity: 0.75 })
        );
        psammomatoidOrbitFoci.position.set(0.35, 1.55, 0.35);
        ofGroup.add(ofCore, scleroticRim, psammomatoidOrbitFoci);
        root.add(ofGroup);

        // 3. Osseous Dysplasia (Periapical mixed foci at root tips)
        const odGroup = new THREE.Group();
        [-0.75, -0.15, 0.45].forEach((tx) => {
          const apexMass = new THREE.Mesh(
            new THREE.SphereGeometry(0.2, 16, 14),
            new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.4 })
          );
          apexMass.position.set(tx, -0.46, 0);
          const halo = new THREE.Mesh(
            new THREE.SphereGeometry(0.26, 16, 14),
            new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true, transparent: true, opacity: 0.5 })
          );
          halo.position.set(tx, -0.46, 0);
          odGroup.add(apexMass, halo);
        });
        root.add(odGroup);

        return {
          onFrame: (elapsed) => {
            const st = stateRef.current;
            boneMat.opacity = st.xrayBone ? 0.44 : 0.96;

            const isFD = st.variant === 'monostotic_fd' || st.variant === 'polyostotic_fd';
            fdGroup.visible = isFD;
            fdZygomaFoci.visible = st.variant === 'polyostotic_fd';
            fdMandibleFoci.visible = st.variant === 'polyostotic_fd';

            // Early recontouring regrowth oscillation (25-50% regrowth before skeletal maturity)
            const regrowthPulse = st.earlySurgery ? 1.18 + Math.sin(elapsed * 3) * 0.06 : 1.0;
            fdMaxillaMass.scale.set(1.35 * regrowthPulse, 0.92 * regrowthPulse, 1.18 * regrowthPulse);

            ofGroup.visible = st.variant === 'ossifying_fibroma';
            odGroup.visible = st.variant === 'osseous_dysplasia';

            normalIan.visible = !isFD;
            displacedIan.visible = isFD;

            // Root divergence in Ossifying Fibroma
            if (teeth[0] && teeth[2]) {
              teeth[0].rotation.z = st.variant === 'ossifying_fibroma' ? 0.22 : 0;
              teeth[2].rotation.z = st.variant === 'ossifying_fibroma' ? -0.22 : 0;
            }
          },
          dispose: () => {
            boneTex.dispose();
            groundGlassTex.dispose();
          },
        };
      }}
    >
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              ['monostotic_fd', 'Monostotic FD (Ground-Glass)'],
              ['polyostotic_fd', 'Polyostotic FD (≥2 Bones)'],
              ['ossifying_fibroma', 'Ossifying Fibroma (Sclerotic Rim)'],
              ['osseous_dysplasia', 'Osseous Dysplasia (Periapical)'],
            ] as [FolVariant, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setVariant(id)}
              className={`min-h-[38px] rounded-lg border px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                variant === id
                  ? 'border-[#C9A24B] bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                  : 'border-[#E6E8EC] bg-white text-[#0B1F4D] hover:border-[#C9A24B] dark:border-[#1E356D] dark:bg-[#0B1F4D] dark:text-[#FAF8F3]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setEarlySurgery((v) => !v)}
            className={`min-h-[36px] rounded-md border px-3 py-1 text-xs font-semibold whitespace-nowrap ${
              earlySurgery
                ? 'border-rose-500 bg-rose-600 text-white'
                : 'border-[#E6E8EC] bg-white text-[#0B1F4D] dark:border-[#1E356D] dark:bg-[#0B1F4D] dark:text-[#FAF8F3]'
            }`}
          >
            {earlySurgery ? 'Immature Recontouring: 25–50% Regrowth Active' : 'Skeletal Maturity: Stabilized'}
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
