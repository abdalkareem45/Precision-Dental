import React, { useRef, useState } from 'react';
import * as THREE from 'three';
import { ThreeSandboxViewport, CameraPreset } from '../../components/three/ThreeSandboxViewport';
import { createBoneTrabecularTexture } from '../../components/three/proceduralTextures';

type ViewMode =
  | 'compound_odontoma'
  | 'complex_odontoma'
  | 'osteoma_diff'
  | 'enucleation'
  | 'curettage'
  | 'marsupialization'
  | 'recontouring'
  | 'resection_marginal'
  | 'resection_continuity'
  | 'disarticulation';

interface Props {
  isDark: boolean;
}

const MODE_NOTES: Record<ViewMode, { tag: string; title: string; detail: string }> = {
  compound_odontoma: {
    tag: 'Hamartoma · Anterior Maxilla · Most Common Odontogenic Tumor',
    title: 'Compound Odontoma (Organized Mini-Denticles + Follicle Rim)',
    detail:
      'Multiple small tooth-like structures (enamel, dentin, cementum) in the anterior maxilla surrounded by a narrow radiolucent dental follicle zone.',
  },
  complex_odontoma: {
    tag: 'Hamartoma · Posterior Mandible · 2nd–3rd Decade',
    title: 'Complex Odontoma (Disorganized Calcified Mass + Follicle Rim)',
    detail:
      'Unorganized calcified radiopaque mass of enamel, dentin & cementum with tooth-like radiodensity, bordered by a thin radiolucent dental follicle rim.',
  },
  osteoma_diff: {
    tag: 'Critical Differential Diagnosis',
    title: 'Osteoma (Lacks Peripheral Radiolucent Follicle Rim)',
    detail:
      'Also presents as a dense radiopaque mass, but lacks the thin peripheral radiolucent dental follicle rim and tooth-like enamel/dentin stratification.',
  },
  enucleation: {
    tag: 'Bone Excision Type 1 · Intact Shell Removal',
    title: 'Enucleation (Luminal Unicystic / Odontoma / Small Cysts)',
    detail:
      'Complete removal of the encapsulated lesion intact from its bony crypt without cutting into surrounding normal trabecular bone.',
  },
  curettage: {
    tag: 'Bone Excision Type 2 · 1–2 mm Peripheral Raking',
    title: 'Curettage (Beware "Shotgun Pattern of Recurrence")',
    detail:
      'Raking the bony wall removing 1–2 mm of bone; leaves microscopic islands in aggressive tumors (ameloblastoma), risking a multifocal "shotgun" recurrence.',
  },
  marsupialization: {
    tag: 'Bone Excision Type 3 · Surgical Window Decompression',
    title: 'Marsupialization (Decompression)',
    detail:
      'Creating a surgical window to exteriorize the cystic cavity, relieving hydrostatic pressure so peripheral bone regenerates before secondary enucleation.',
  },
  recontouring: {
    tag: 'Bone Excision Type 4 · Cosmetic Shaving',
    title: 'Recontouring (Osseous Shaving)',
    detail:
      'Selective removal of expanded cortical bone to restore facial symmetry without removing the entire pathologic process.',
  },
  resection_marginal: {
    tag: 'Bone Excision Type 5 · Preserves Inferior Border',
    title: 'Resection Without Continuity Defect (Marginal)',
    detail:
      'En-bloc excision with a tumor-free bony margin while preserving an intact inferior mandibular cortical rim for structural continuity.',
  },
  resection_continuity: {
    tag: 'Bone Excision Type 6 · Segmental Gap + Reconstruction',
    title: 'Resection With Continuity Defect (Segmental)',
    detail:
      'Full-thickness segmental removal of the mandible creating a discontinuity defect requiring rigid reconstruction plate / bone graft.',
  },
  disarticulation: {
    tag: 'Bone Excision Type 7 · Condylar Involvement',
    title: 'Disarticulation Resection',
    detail:
      'Used when tumor extends into the condylar region; removes the lesion together with the mandibular condyle from the glenoid fossa.',
  },
};

const PRESETS: CameraPreset[] = [
  { id: 'front', label: 'Frontal Arch', position: [0.3, 1.5, 6.2], target: [0, 0.1, 0] },
  { id: 'post', label: 'Posterior Mandible', position: [4.6, 1.6, 4.6], target: [0.6, -0.1, 0] },
];

export const Sandbox3D21B: React.FC<Props> = ({ isDark }) => {
  const [mode, setMode] = useState<ViewMode>('compound_odontoma');
  const [xrayBone, setXrayBone] = useState(true);

  const stateRef = useRef({ mode, xrayBone });
  stateRef.current = { mode, xrayBone };

  const isOdontomaMode = mode === 'compound_odontoma' || mode === 'complex_odontoma' || mode === 'osteoma_diff';

  return (
    <ThreeSandboxViewport
      title="21B · Odontoma Morphology vs Osteoma & 7 Surgical Excision Modalities"
      subtitle="Switch between Compound/Complex Odontoma (with radiolucent follicle rim) vs Osteoma, or preview all 7 surgical bone excision types."
      presets={PRESETS}
      defaultCamera={{ position: [0.3, 1.5, 6.2], target: [0, 0.1, 0] }}
      isDark={isDark}
      continuousAnimation={true}
      activeAnnotation={MODE_NOTES[mode]}
      onSetup={({ scene }) => {
        const root = new THREE.Group();
        scene.add(root);

        const boneTex = createBoneTrabecularTexture('#E8DEC8', '#C6B698');
        const boneMat = new THREE.MeshStandardMaterial({
          map: boneTex,
          roughness: 0.56,
          transparent: true,
          opacity: 0.52,
        });

        // Anterior Maxilla Segment (for Compound Odontoma)
        const maxillaMesh = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.85, 0.72), boneMat);
        maxillaMesh.position.set(-0.2, 0.85, 0);
        root.add(maxillaMesh);

        // Right Hemimandible (for Complex Odontoma & 7 Excisions)
        const mandBody = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.85, 0.65), boneMat);
        mandBody.position.set(-0.1, -0.45, 0);

        const ramus = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.75, 0.52), boneMat);
        ramus.position.set(1.55, 0.05, 0);

        const condyle = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 14), boneMat);
        condyle.scale.set(1.1, 0.85, 1.35);
        condyle.position.set(1.75, 1.05, 0);

        const mandGroup = new THREE.Group();
        mandGroup.add(mandBody, ramus, condyle);
        root.add(mandGroup);

        // Compound Odontoma (Anterior Maxilla: multiple tiny tooth-like denticles + follicle rim)
        const compoundGroup = new THREE.Group();
        const denticleMat = new THREE.MeshPhysicalMaterial({ color: 0xfefce8, roughness: 0.22, clearcoat: 0.7 });
        const offsets: [number, number, number, number][] = [
          [-0.25, 0.82, 0.08, 0.14],
          [0.02, 0.88, -0.04, 0.2],
          [0.18, 0.74, 0.1, -0.18],
          [-0.08, 0.65, -0.06, 0.3],
          [0.08, 0.96, 0.12, -0.08],
        ];
        for (const [dx, dy, dz, rot] of offsets) {
          const dCone = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.26, 12), denticleMat);
          dCone.position.set(dx, dy, dz);
          dCone.rotation.z = rot;
          compoundGroup.add(dCone);
        }
        const compRim = new THREE.Mesh(
          new THREE.SphereGeometry(0.42, 22, 18),
          new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true, transparent: true, opacity: 0.55 })
        );
        compRim.position.set(0, 0.82, 0);
        compoundGroup.add(compRim);
        root.add(compoundGroup);

        // Complex Odontoma (Posterior Mandible: amorphous mass + follicle rim)
        const complexGroup = new THREE.Group();
        const complexMass = new THREE.Mesh(
          new THREE.IcosahedronGeometry(0.38, 1),
          new THREE.MeshPhysicalMaterial({ color: 0xfef3c7, roughness: 0.35, clearcoat: 0.45 })
        );
        complexMass.position.set(0.65, -0.35, 0);
        const complexRim = new THREE.Mesh(
          new THREE.SphereGeometry(0.47, 22, 18),
          new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true, transparent: true, opacity: 0.6 })
        );
        complexRim.position.set(0.65, -0.35, 0);
        complexGroup.add(complexMass, complexRim);
        root.add(complexGroup);

        // Osteoma Differential (Dense cortical mass WITHOUT follicle rim)
        const osteomaGroup = new THREE.Group();
        const osteomaMass = new THREE.Mesh(
          new THREE.DodecahedronGeometry(0.42, 1),
          new THREE.MeshStandardMaterial({ color: 0xe7dec8, roughness: 0.42 })
        );
        osteomaMass.position.set(0.65, -0.38, 0.22);
        osteomaGroup.add(osteomaMass);
        root.add(osteomaGroup);

        // Excision Zone Highlight (varies by 7 surgical procedures)
        const excisionZone = new THREE.Mesh(
          new THREE.BoxGeometry(0.85, 0.72, 0.72),
          new THREE.MeshStandardMaterial({
            color: 0xc9a24b,
            transparent: true,
            opacity: 0.45,
            roughness: 0.3,
          })
        );
        root.add(excisionZone);

        const coreLesion = new THREE.Mesh(
          new THREE.SphereGeometry(0.32, 20, 16),
          new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.38 })
        );
        coreLesion.position.set(0.55, -0.38, 0);
        root.add(coreLesion);

        // Reconstruction plate for continuity defect
        const reconPlate = new THREE.Mesh(
          new THREE.BoxGeometry(1.55, 0.14, 0.08),
          new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.25 })
        );
        reconPlate.position.set(0.62, -0.78, 0.36);
        root.add(reconPlate);

        return {
          onFrame: (elapsed) => {
            const st = stateRef.current;
            boneMat.opacity = st.xrayBone ? 0.46 : 0.96;

            maxillaMesh.visible = st.mode === 'compound_odontoma';
            mandGroup.visible = st.mode !== 'compound_odontoma';

            compoundGroup.visible = st.mode === 'compound_odontoma';
            complexGroup.visible = st.mode === 'complex_odontoma';
            osteomaGroup.visible = st.mode === 'osteoma_diff';

            const surgical =
              st.mode !== 'compound_odontoma' &&
              st.mode !== 'complex_odontoma' &&
              st.mode !== 'osteoma_diff';

            coreLesion.visible = surgical;
            excisionZone.visible = surgical;
            reconPlate.visible = st.mode === 'resection_continuity' || st.mode === 'disarticulation';

            // Reset default visibility
            mandBody.visible = true;
            ramus.visible = true;
            condyle.visible = true;

            if (surgical) {
              const bob = Math.sin(elapsed * 2) * 0.03;
              coreLesion.position.set(0.55, -0.38, 0);

              if (st.mode === 'enucleation') {
                excisionZone.scale.set(0.82, 0.82, 0.82);
                excisionZone.position.set(0.55, -0.38 + bob * 3, 0);
              } else if (st.mode === 'curettage') {
                excisionZone.scale.set(1.05, 1.05, 1.05);
                excisionZone.position.set(0.55, -0.38, 0);
              } else if (st.mode === 'marsupialization') {
                excisionZone.scale.set(0.55, 0.55, 1.15);
                excisionZone.position.set(0.55, -0.25, 0.28);
              } else if (st.mode === 'recontouring') {
                excisionZone.scale.set(1.1, 0.65, 0.42);
                excisionZone.position.set(0.55, -0.35, 0.38);
              } else if (st.mode === 'resection_marginal') {
                excisionZone.scale.set(1.45, 0.72, 1.12);
                excisionZone.position.set(0.55, -0.18, 0); // preserves inferior rim!
              } else if (st.mode === 'resection_continuity') {
                excisionZone.scale.set(1.55, 1.35, 1.16);
                excisionZone.position.set(0.55, -0.45, 0);
              } else if (st.mode === 'disarticulation') {
                excisionZone.scale.set(1.4, 2.35, 1.12);
                excisionZone.position.set(1.42, 0.15, 0);
                condyle.material = excisionZone.material;
              }
            }
            if (st.mode !== 'disarticulation') {
              condyle.material = boneMat;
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
              ['compound_odontoma', 'Compound Odontoma'],
              ['complex_odontoma', 'Complex Odontoma'],
              ['osteoma_diff', 'Osteoma (No Follicle Rim)'],
            ] as [ViewMode, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setMode(id)}
              className={`min-h-[36px] rounded-lg border px-3 py-1 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                mode === id
                  ? 'border-[#C9A24B] bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                  : 'border-[#E6E8EC] bg-white text-[#0B1F4D] hover:border-[#C9A24B] dark:border-[#1E356D] dark:bg-[#0B1F4D] dark:text-[#FAF8F3]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 border-t border-[#E6E8EC] pt-2.5 dark:border-[#1E356D]">
          <span className="mr-1 text-[11px] font-bold text-[#1B3A8C] dark:text-[#C9A24B]">7 Excision Types:</span>
          {(
            [
              ['enucleation', '1. Enucleation'],
              ['curettage', '2. Curettage (1–2mm)'],
              ['marsupialization', '3. Marsupialization'],
              ['recontouring', '4. Recontouring'],
              ['resection_marginal', '5. Marginal Resection'],
              ['resection_continuity', '6. Continuity Resection'],
              ['disarticulation', '7. Disarticulation'],
            ] as [ViewMode, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setMode(id)}
              className={`min-h-[34px] rounded-md border px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap shrink-0 transition-colors ${
                mode === id
                  ? 'border-[#C9A24B] bg-[#0B1F4D] text-[#FAF8F3] dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                  : 'border-[#E6E8EC] bg-white text-[#0B1F4D] hover:border-[#C9A24B] dark:border-[#1E356D] dark:bg-[#0B1F4D] dark:text-[#FAF8F3]'
              }`}
            >
              {label}
            </button>
          ))}

          <button
            type="button"
            onClick={() => setXrayBone((v) => !v)}
            className="ml-auto min-h-[34px] rounded-md border border-[#E6E8EC] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#0B1F4D] whitespace-nowrap dark:border-[#1E356D] dark:bg-[#0B1F4D] dark:text-[#FAF8F3]"
          >
            {xrayBone ? 'X-Ray Cortex: On' : 'X-Ray Cortex: Off'}
          </button>
        </div>

        {isOdontomaMode && (
          <p className="text-[11px] text-[#475569] dark:text-[#CBD5E1]">
            Cyan wireframe halo = radiolucent dental follicle rim separating odontoma from host bone (absent in Osteoma).
          </p>
        )}
      </div>
    </ThreeSandboxViewport>
  );
};
