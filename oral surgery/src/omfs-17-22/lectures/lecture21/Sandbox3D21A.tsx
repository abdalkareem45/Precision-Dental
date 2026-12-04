import React, { useRef, useState } from 'react';
import * as THREE from 'three';
import { ThreeSandboxViewport, CameraPreset } from '../../components/three/ThreeSandboxViewport';
import { createBoneTrabecularTexture } from '../../components/three/proceduralTextures';

type AmeloblastomaSubtype = 'conventional' | 'unicystic_luminal' | 'unicystic_mural' | 'peripheral';

interface Props {
  isDark: boolean;
}

const SUBTYPE_NOTES: Record<AmeloblastomaSubtype, { tag: string; title: string; detail: string }> = {
  conventional: {
    tag: 'Solid / Multicystic · 70% Posterior Mandible / Angle · 4.5:1 Mandible:Maxilla',
    title: 'Conventional Ameloblastoma ("Soap-Bubble" / "Honeycomb")',
    detail:
      'Locally invasive benign epithelial tumor (3rd–4th decade, male predilection). Produces marked buccolingual expansion ("eggshell crackling"), root resorption, and requires resection with a 1.5 cm bone margin.',
  },
  unicystic_luminal: {
    tag: 'Unicystic · Luminal / Intraluminal · Best Prognosis',
    title: 'Unicystic Ameloblastoma (Luminal / Intraluminal)',
    detail:
      'Seen in adolescents & young adults, often pericoronal to an impacted 3rd molar with partial root resorption. Tumor stays inside the epithelial lining/lumen — treated conservatively with enucleation.',
  },
  unicystic_mural: {
    tag: 'Unicystic · Mural Invasion into Connective Tissue Wall',
    title: 'Unicystic Ameloblastoma (Mural Variant)',
    detail:
      'Tumor islands infiltrate the peripheral fibrous connective tissue wall. Behaves aggressively like conventional ameloblastoma — curettage is discouraged; treat with 1.5 cm surgical resection margin.',
  },
  peripheral: {
    tag: 'Extraosseous · Premolar Mandible Gingiva / Maxillary Tuberosity',
    title: 'Peripheral (Extraosseous) Ameloblastoma',
    detail:
      'Presents on attached gingiva/alveolar mucosa, causing at most a shallow superficial cortical saucer depression rather than deep marrow invasion. Treated with conservative soft-tissue excision.',
  },
};

const PRESETS: CameraPreset[] = [
  { id: 'angle', label: 'Posterior Angle', position: [4.8, 1.8, 5.2], target: [0.3, 0.1, 0] },
  { id: 'occl', label: 'Buccolingual Expansion', position: [0.6, 5.4, 2.2], target: [0.3, 0, 0] },
  { id: 'lat', label: 'Lateral OPG', position: [0.2, 0.9, 6.2], target: [0.2, 0.1, 0] },
];

export const Sandbox3D21A: React.FC<Props> = ({ isDark }) => {
  const [subtype, setSubtype] = useState<AmeloblastomaSubtype>('conventional');
  const [showMargin, setShowMargin] = useState(true);
  const [xrayBone, setXrayBone] = useState(true);
  const [brafRegression, setBrafRegression] = useState(0); // 0 to 70%

  const stateRef = useRef({ subtype, showMargin, xrayBone, brafRegression });
  stateRef.current = { subtype, showMargin, xrayBone, brafRegression };

  return (
    <ThreeSandboxViewport
      title="21A · Mandibular Ameloblastoma Subtypes, 1.5 cm Margin & BRAF-V600E Regression"
      subtitle="Compare conventional multilocular expansion, unicystic luminal vs mural wall invasion, peripheral saucerization, and BRAF inhibitor shrinkage."
      presets={PRESETS}
      defaultCamera={{ position: [4.8, 1.8, 5.2], target: [0.3, 0.1, 0] }}
      isDark={isDark}
      continuousAnimation={true}
      activeAnnotation={SUBTYPE_NOTES[subtype]}
      onSetup={({ scene }) => {
        const root = new THREE.Group();
        scene.add(root);

        const boneTex = createBoneTrabecularTexture('#E8DEC8', '#C6B698');
        const boneMat = new THREE.MeshStandardMaterial({
          map: boneTex,
          roughness: 0.56,
          transparent: true,
          opacity: 0.48,
        });

        // Right Hemimandible (Body + Angle + Ramus + Condyle + Coronoid)
        const mandShape = new THREE.Shape();
        mandShape.moveTo(-2.1, -0.55);
        mandShape.lineTo(1.25, -0.68);
        mandShape.quadraticCurveTo(1.92, -0.58, 1.98, 1.38);
        mandShape.lineTo(1.56, 1.44);
        mandShape.quadraticCurveTo(1.36, 0.68, 1.05, 1.15);
        mandShape.lineTo(0.84, 0.45);
        mandShape.quadraticCurveTo(0.65, 0.22, -2.1, 0.22);
        mandShape.closePath();

        const mandGeo = new THREE.ExtrudeGeometry(mandShape, {
          depth: 0.62,
          bevelEnabled: true,
          bevelThickness: 0.06,
          bevelSize: 0.05,
          bevelSegments: 2,
        });
        mandGeo.translate(0, 0, -0.31);
        const mandible = new THREE.Mesh(mandGeo, boneMat);
        mandible.castShadow = true;
        mandible.receiveShadow = true;
        root.add(mandible);

        // Inferior Alveolar Nerve Canal (displaced inferiorly in large lesions)
        const ianCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(1.55, 0.52, 0),
          new THREE.Vector3(1.1, -0.35, 0),
          new THREE.Vector3(0.2, -0.45, 0),
          new THREE.Vector3(-1.3, -0.25, 0),
        ]);
        const ianMesh = new THREE.Mesh(
          new THREE.TubeGeometry(ianCurve, 24, 0.04, 8, false),
          new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35 })
        );
        root.add(ianMesh);

        // Posterior Molar Teeth (1st & 2nd molar + impacted 3rd molar)
        const enamelMat = new THREE.MeshPhysicalMaterial({ color: 0xfaf8f3, roughness: 0.25, clearcoat: 0.6 });
        const rootMat = new THREE.MeshStandardMaterial({ color: 0xdec89e, roughness: 0.55 });

        const toothPositions = [-1.15, -0.35, 0.42];
        const toothRoots: THREE.Mesh[] = [];
        toothPositions.forEach((tx, idx) => {
          const tGroup = new THREE.Group();
          const crown = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.34, 0.38), enamelMat);
          crown.position.y = 0.42;
          const rMesh = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.52, 12), rootMat);
          rMesh.rotation.x = Math.PI;
          rMesh.position.y = 0.08;
          toothRoots.push(rMesh);
          tGroup.add(crown, rMesh);

          if (idx === 2) {
            // Impacted 3rd molar tilted at angle
            tGroup.position.set(0.95, 0.1, 0);
            tGroup.rotation.z = -0.65;
          } else {
            tGroup.position.set(tx, 0, 0);
          }
          root.add(tGroup);
        });

        // Gingival Mucosa collar (visible for peripheral subtype)
        const gingiva = new THREE.Mesh(
          new THREE.BoxGeometry(2.5, 0.18, 0.72),
          new THREE.MeshStandardMaterial({ color: 0xd97383, roughness: 0.55, transparent: true, opacity: 0.78 })
        );
        gingiva.position.set(-0.65, 0.26, 0);
        root.add(gingiva);

        // 1. Conventional Soap-Bubble Multilocular Cluster (Posterior Body / Angle)
        const convGroup = new THREE.Group();
        const convMat = new THREE.MeshPhysicalMaterial({
          color: 0xdc2626,
          roughness: 0.32,
          clearcoat: 0.3,
          transparent: true,
          opacity: 0.82,
        });
        const bubbleOffsets: [number, number, number, number][] = [
          [0.62, -0.05, 0, 0.42],
          [0.2, -0.1, 0.14, 0.34],
          [0.98, 0.15, -0.1, 0.36],
          [0.55, -0.22, -0.16, 0.32],
          [1.22, 0.42, 0.06, 0.28],
          [0.05, 0.06, -0.12, 0.26],
        ];
        for (const [bx, by, bz, br] of bubbleOffsets) {
          const lobe = new THREE.Mesh(new THREE.SphereGeometry(br, 20, 16), convMat);
          lobe.position.set(bx, by, bz);
          lobe.scale.set(1.05, 0.92, 1.38); // marked buccolingual expansion
          convGroup.add(lobe);
        }
        root.add(convGroup);

        // 2. Unicystic Cavity + Mural vs Luminal Wall Indicator
        const unicysticGroup = new THREE.Group();
        const cystOuter = new THREE.Mesh(
          new THREE.SphereGeometry(0.56, 26, 22),
          new THREE.MeshPhysicalMaterial({
            color: 0x0ea5e9,
            roughness: 0.25,
            transparent: true,
            opacity: 0.58,
          })
        );
        cystOuter.position.set(0.68, -0.02, 0);
        cystOuter.scale.set(1.15, 0.9, 1.05);

        const muralNoduleMat = new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.35 });
        const muralRing = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.075, 12, 32), muralNoduleMat);
        muralRing.position.set(0.68, -0.02, 0);

        const luminalMass = new THREE.Mesh(
          new THREE.SphereGeometry(0.24, 18, 16),
          new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.4 })
        );
        luminalMass.position.set(0.56, 0.05, 0);
        unicysticGroup.add(cystOuter, muralRing, luminalMass);
        root.add(unicysticGroup);

        // 3. Peripheral Gingival Nodule (Premolar region)
        const peripheralGroup = new THREE.Group();
        const periphMass = new THREE.Mesh(
          new THREE.SphereGeometry(0.25, 20, 16),
          new THREE.MeshPhysicalMaterial({ color: 0xe11d48, roughness: 0.4, clearcoat: 0.25 })
        );
        periphMass.position.set(-1.35, 0.36, 0.32);
        periphMass.scale.set(1.2, 0.85, 0.95);
        peripheralGroup.add(periphMass);
        root.add(peripheralGroup);

        // 4. 1.5 cm Resection Margin Overlay Cage (Precision Gold)
        const marginCage = new THREE.Mesh(
          new THREE.BoxGeometry(2.15, 1.25, 1.15),
          new THREE.MeshBasicMaterial({
            color: 0xc9a24b,
            wireframe: true,
            transparent: true,
            opacity: 0.72,
          })
        );
        marginCage.position.set(0.64, 0.02, 0);
        root.add(marginCage);

        return {
          onFrame: (elapsed) => {
            const st = stateRef.current;
            boneMat.opacity = st.xrayBone ? 0.44 : 0.96;

            // BRAF-V600E targeted inhibitor regression scale (1.0 -> 0.48)
            const shrinkFactor = 1 - (st.brafRegression / 100) * 0.72;
            const pulse = 1 + Math.sin(elapsed * 2.2) * 0.015;

            convGroup.visible = st.subtype === 'conventional';
            convGroup.scale.setScalar(shrinkFactor * pulse);

            unicysticGroup.visible = st.subtype === 'unicystic_luminal' || st.subtype === 'unicystic_mural';
            unicysticGroup.scale.setScalar(st.subtype === 'unicystic_mural' ? shrinkFactor : 1);
            muralRing.visible = st.subtype === 'unicystic_mural';
            luminalMass.visible = st.subtype === 'unicystic_luminal';

            peripheralGroup.visible = st.subtype === 'peripheral';

            // Margin applies to Conventional & Unicystic Mural
            const needsResection = st.subtype === 'conventional' || st.subtype === 'unicystic_mural';
            marginCage.visible = st.showMargin && needsResection;
            marginCage.scale.setScalar(0.88 + 0.12 * shrinkFactor);

            // Simulate molar root resorption in conventional / unicystic
            const secondMolarRoot = toothRoots[1];
            if (secondMolarRoot) {
              secondMolarRoot.scale.y = st.subtype === 'conventional' ? 0.55 : st.subtype === 'peripheral' ? 1 : 0.76;
            }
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
              ['conventional', 'Conventional (Soap-Bubble)'],
              ['unicystic_luminal', 'Unicystic (Luminal)'],
              ['unicystic_mural', 'Unicystic (Mural Wall)'],
              ['peripheral', 'Peripheral (Extraosseous)'],
            ] as [AmeloblastomaSubtype, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setSubtype(id)}
              className={`min-h-[38px] rounded-lg border px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                subtype === id
                  ? 'border-[#C9A24B] bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                  : 'border-[#E6E8EC] bg-white text-[#0B1F4D] hover:border-[#C9A24B] dark:border-[#1E356D] dark:bg-[#0B1F4D] dark:text-[#FAF8F3]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="grid items-center gap-3 sm:grid-cols-12">
          <label className="flex flex-col gap-1 text-xs font-medium text-[#0B1F4D] dark:text-[#FAF8F3] sm:col-span-6">
            <div className="flex justify-between">
              <span>BRAF-V600E Targeted Regression (&gt;60% Mandibular)</span>
              <span className="font-mono-tabular font-semibold">{brafRegression}% shrinkage</span>
            </div>
            <input
              type="range"
              min={0}
              max={70}
              step={5}
              value={brafRegression}
              onChange={(e) => setBrafRegression(Number(e.target.value))}
              className="pd-slider"
            />
          </label>

          <div className="flex flex-wrap justify-end gap-2 sm:col-span-6">
            <button
              type="button"
              onClick={() => setShowMargin((v) => !v)}
              className={`min-h-[36px] rounded-md border px-3 py-1 text-xs font-semibold whitespace-nowrap ${
                showMargin
                  ? 'border-[#C9A24B] bg-[#C9A24B]/20 text-[#0B1F4D] dark:text-[#FAF8F3]'
                  : 'border-[#E6E8EC] bg-white text-[#475569] dark:border-[#1E356D] dark:bg-[#0B1F4D] dark:text-[#CBD5E1]'
              }`}
            >
              {showMargin ? '1.5 cm Margin Cage: On' : '1.5 cm Margin Cage: Off'}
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
      </div>
    </ThreeSandboxViewport>
  );
};
