import React, { useRef, useState } from 'react';
import * as THREE from 'three';
import { ThreeStage, CameraPreset } from '../ThreeStage';
import { buildAnatomicalTooth } from '../anatomyBuilders';

type CystEntity =
  | 'okc'
  | 'dentigerous'
  | 'radicular'
  | 'nasopalatine'
  | 'solitary'
  | 'stafne';

const CAM_7A: CameraPreset[] = [
  { id: 'threeq', label: '3/4 Posterior Body', position: [2.8, 0.9, 3.2], target: [0.3, -0.1, 0] },
  { id: 'lateral', label: 'IAC Canal Depth', position: [3.8, 0.15, 0.2], target: [0, -0.15, 0] },
  { id: 'anterior', label: 'Anterior / Palatal', position: [0, 0.85, 3.6], target: [0, 0.1, 0.4] },
];

export const CystGrowth3DSandbox: React.FC = () => {
  const [cyst, setCyst] = useState<CystEntity>('okc');
  const [growthStage, setGrowthStage] = useState(70);

  const stateRef = useRef({ cyst, growthStage });
  stateRef.current = { cyst, growthStage };

  const lesionMeshRef = useRef<THREE.Mesh | null>(null);
  const daughterGroupRef = useRef<THREE.Group | null>(null);
  const impactedCrownRef = useRef<THREE.Group | null>(null);
  const cortexExpandRef = useRef<THREE.Mesh | null>(null);

  const details: Record<
    CystEntity,
    { title: string; vitality: string; aspirate: string; hallMark: string }
  > = {
    okc: {
      title: 'Odontogenic Keratocyst (Primordial Cyst)',
      vitality: 'Adjacent teeth VITAL · Missing tooth or AP ramus expansion',
      aspirate: '18G Aspirate: Cheesy white-cream keratin debris',
      hallMark: 'Grows anteroposteriorly through cancellous medullary space; cortical expansion occurs late. Satellite daughter cysts -> 5–60% recurrence.',
    },
    dentigerous: {
      title: 'Dentigerous (Follicular) Cyst',
      vitality: 'Attached at CEJ around crown of impacted mandibular 3rd molar',
      aspirate: '18G Aspirate: Clear straw-yellow fluid + cholesterol crystals',
      hallMark: 'Circumferential, lateral, or coronal relationship; egg-shell crackling on cortical expansion; displaces 3rd molar apically.',
    },
    radicular: {
      title: 'Radicular (Periapical) Inflammatory Cyst',
      vitality: 'Causative tooth NON-VITAL (necrotic pulp) · Lost lamina dura',
      aspirate: '18G Aspirate: Straw fluid + cholesterol shimmer',
      hallMark: 'Most common jaw cyst (~60%). Well-defined round radiolucency attached to necrotic root apex.',
    },
    nasopalatine: {
      title: 'Nasopalatine Duct (Incisive Canal) Cyst',
      vitality: 'Maxillary central incisors VITAL · Diameter > 6 mm',
      aspirate: 'Mucoid / straw fluid; occasional salty taste',
      hallMark: 'Non-odontogenic midline palatal/anterior maxillary heart-shaped radiolucency; roots intact with normal lamina dura.',
    },
    solitary: {
      title: 'Solitary (Traumatic) Bone Cyst',
      vitality: 'Overlying teeth VITAL · Virtually always ABOVE IAC',
      aspirate: 'Empty cavity, gas, or serosanguineous blood only',
      hallMark: 'Non-epithelial pseudocyst scalloping gently between vital molar roots; curettage induces hemorrhage & bone fill.',
    },
    stafne: {
      title: 'Stafne’s Bone Cavity (Idiopathic Cortical Depression)',
      vitality: 'Teeth VITAL · Strictly BELOW Inferior Alveolar Canal',
      aspirate: 'Submandibular salivary tissue / air — NO SURGERY INDICATED',
      hallMark: 'Well-corticated oval radiolucency posterior to first molar below IAC; follow up radiographically only.',
    },
  };

  return (
    <ThreeStage
      title="Intraosseous Cyst Growth, IAC Canal & Tooth Vitality 3D Explorer"
      subtitle="Compare AP medullary expansion (OKC), CEJ crown attachment (Dentigerous), necrotic apex (Radicular), >6 mm heart-shape (Nasopalatine), and IAC relationships."
      cameraPresets={CAM_7A}
      fallbackDescription="3D transparent jaw section showing the inferior alveolar canal, erupted/impacted molars, and cyst volume positioning for OKC, Dentigerous, Radicular, Nasopalatine, Solitary, and Stafne cavities."
      stateDeps={[cyst, growthStage]}
      statusReadout={
        <div>
          <div className="font-semibold text-[#C9A24B]">{details[cyst].title}</div>
          <div className="font-mono-tabular text-[11px] text-[#FAF8F3] mt-0.5">
            {details[cyst].vitality}
          </div>
          <div className="text-[11px] text-amber-200 mt-0.5">{details[cyst].aspirate}</div>
          <div className="text-[11px] text-[#E6E8EC] mt-1 leading-snug">
            {details[cyst].hallMark}
          </div>
        </div>
      }
      onBuildScene={({ scene, materials }) => {
        // Translucent posterior mandibular segment
        const bodyBone = new THREE.Mesh(
          new THREE.BoxGeometry(2.75, 1.25, 0.78),
          materials.boneCorticalTranslucent
        );
        bodyBone.position.set(0, -0.22, 0);
        scene.add(bodyBone);

        // Bulging buccal cortical expansion shell
        const cortexBulge = new THREE.Mesh(
          new THREE.SphereGeometry(0.45, 16, 16),
          materials.boneCorticalTranslucent
        );
        cortexBulge.scale.set(1.2, 0.95, 0.65);
        cortexBulge.position.set(0.3, -0.2, 0.32);
        scene.add(cortexBulge);
        cortexExpandRef.current = cortexBulge;

        // Inferior Alveolar Nerve Canal running horizontally at y = -0.52
        const iacCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(-1.35, -0.52, 0),
          new THREE.Vector3(0, -0.56, 0),
          new THREE.Vector3(1.35, -0.35, 0),
        ]);
        const iac = new THREE.Mesh(
          new THREE.TubeGeometry(iacCurve, 20, 0.048, 10, false),
          materials.nerveGold
        );
        scene.add(iac);

        // Two erupted vital teeth (or anterior centrals for nasopalatine context)
        const premolar = buildAnatomicalTooth(materials, {
          crownScale: [0.18, 0.42, 0.16],
          rootLength: 0.62,
          showPulp: true,
          translucentCrown: true,
        });
        premolar.position.set(-0.68, 0.46, 0);
        scene.add(premolar);

        const firstMolar = buildAnatomicalTooth(materials, {
          crownScale: [0.22, 0.42, 0.2],
          rootLength: 0.65,
          showPulp: true,
          translucentCrown: true,
        });
        firstMolar.position.set(0.05, 0.46, 0);
        scene.add(firstMolar);

        // Impacted 3rd molar inside posterior crypt
        const impacted = buildAnatomicalTooth(materials, {
          crownScale: [0.22, 0.42, 0.2],
          rootLength: 0.55,
        });
        impacted.position.set(0.88, -0.1, 0);
        impacted.rotation.z = 0.65;
        scene.add(impacted);
        impactedCrownRef.current = impacted;

        // Cyst volume mesh
        const lesion = new THREE.Mesh(
          new THREE.SphereGeometry(0.38, 22, 20),
          materials.cystFluid
        );
        scene.add(lesion);
        lesionMeshRef.current = lesion;

        // Satellite / daughter cysts for OKC
        const daughterG = new THREE.Group();
        [
          [0.45, 0.18, 0.12],
          [-0.4, -0.16, -0.1],
          [0.2, -0.28, 0.15],
        ].forEach(([dx, dy, dz]) => {
          const d = new THREE.Mesh(
            new THREE.SphereGeometry(0.11, 12, 12),
            materials.keratinMatter
          );
          d.position.set(dx, dy, dz);
          daughterG.add(d);
        });
        lesion.add(daughterG);
        daughterGroupRef.current = daughterG;

        const update = () => {
          const { cyst: c, growthStage: g } = stateRef.current;
          const sc = 0.55 + (g / 100) * 0.75;
          if (
            !lesionMeshRef.current ||
            !daughterGroupRef.current ||
            !impactedCrownRef.current ||
            !cortexExpandRef.current
          ) {
            return;
          }

          const L = lesionMeshRef.current;
          daughterGroupRef.current.visible = c === 'okc';
          impactedCrownRef.current.visible = c === 'dentigerous' || c === 'okc';
          cortexExpandRef.current.visible = c === 'dentigerous' && g > 55;

          if (c === 'okc') {
            L.material = materials.keratinMatter;
            L.position.set(0.55, -0.12, 0);
            L.scale.set(1.65 * sc, 0.72 * sc, 0.62 * sc); // AP medullary growth!
            impactedCrownRef.current.position.set(0.95, -0.18, 0);
          } else if (c === 'dentigerous') {
            L.material = materials.cystFluid;
            L.position.set(0.75, 0.04, 0);
            L.scale.set(1.05 * sc, 1.05 * sc, 1.05 * sc);
            impactedCrownRef.current.position.set(0.92, -0.25 - (g / 100) * 0.12, 0);
          } else if (c === 'radicular') {
            L.material = materials.cystFluid;
            L.position.set(0.05, -0.22, 0);
            L.scale.set(0.78 * sc, 0.78 * sc, 0.78 * sc);
          } else if (c === 'nasopalatine') {
            L.material = materials.cystFluid;
            L.position.set(-0.32, 0.08, 0.18);
            L.scale.set(0.85 * sc, 0.98 * sc, 0.65 * sc);
          } else if (c === 'solitary') {
            L.material = materials.sinusSpace;
            L.position.set(-0.28, -0.15, 0); // Strictly ABOVE IAC
            L.scale.set(1.25 * sc, 0.68 * sc, 0.65 * sc);
          } else if (c === 'stafne') {
            L.material = materials.sinusSpace;
            L.position.set(0.58, -0.68, -0.08); // Strictly BELOW IAC!
            L.scale.set(0.72, 0.42, 0.55);
          }
        };

        update();
        return { onUpdateState: update };
      }}
      controlsDock={
        <>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ['okc', 'OKC (Medullary AP)'],
                ['dentigerous', 'Dentigerous (CEJ)'],
                ['radicular', 'Radicular (Non-vital)'],
                ['nasopalatine', 'Nasopalatine (>6mm)'],
                ['solitary', 'Solitary (Above IAC)'],
                ['stafne', 'Stafne (Below IAC)'],
              ] as [CystEntity, string][]
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setCyst(k)}
                className={`px-2 py-1 rounded text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                  cyst === k
                    ? 'bg-[#C9A24B] text-[#0B1F4D]'
                    : 'bg-[#132963] text-[#E6E8EC] hover:bg-[#1B3A8C]'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
          <label className="flex items-center gap-2 text-[11px] whitespace-nowrap">
            <span className="text-[#E6E8EC]">Size Growth</span>
            <input
              type="range"
              min={10}
              max={100}
              value={growthStage}
              onChange={(e) => setGrowthStage(Number(e.target.value))}
              className="pd-slider w-24"
            />
          </label>
        </>
      }
    />
  );
};

type CystSurgeryMode = 'marsupialization' | 'enucleation_carnoys' | 'resection_plate';

const CAM_7B: CameraPreset[] = [
  { id: 'threeq', label: '3/4 Operative Window', position: [2.6, 1.15, 3.2], target: [0.1, -0.1, 0] },
  { id: 'buccal', label: 'Buccal Window', position: [0.2, 0.35, 3.8], target: [0.1, -0.1, 0] },
];

export const CystTreatment3DSandbox: React.FC = () => {
  const [procedure, setProcedure] = useState<CystSurgeryMode>('marsupialization');
  const [healingMonths, setHealingMonths] = useState(4); // 0 to 9 mo decompression / fill

  const stateRef = useRef({ procedure, healingMonths });
  stateRef.current = { procedure, healingMonths };

  const cystWallRef = useRef<THREE.Mesh | null>(null);
  const gauzePackRef = useRef<THREE.Mesh | null>(null);
  const curetteRef = useRef<THREE.Group | null>(null);
  const carnoysWashRef = useRef<THREE.Mesh | null>(null);
  const reconPlateRef = useRef<THREE.Mesh | null>(null);
  const eruptingToothRef = useRef<THREE.Group | null>(null);

  const info: Record<CystSurgeryMode, { title: string; rule: string }> = {
    marsupialization: {
      title: 'Marsupialization (Partsch I Decompression)',
      rule: 'Roof window + suture lining to mucosa + pack ribbon gauze (Whitehead’s varnish / tincture benzoin 7–14 days). Preserves developing teeth & IAN; NEVER use for OKC.',
    },
    enucleation_carnoys: {
      title: 'Enucleation + Peripheral Ostectomy + Carnoy’s Solution',
      rule: 'Curette convex side toward cyst lining to strip intact. For OKC/high-recurrence: apply Carnoy’s (60% ethanol, 30% chloroform, 10% glacial acetic acid + 1g FeCl3) or 5-FU.',
    },
    resection_plate: {
      title: 'Marginal / Segmental Resection & Titanium Plate',
      rule: 'Indicated for large multilocular OKCs with cortical perforation (Bramley Tier 3/4). Rigid bicortical titanium reconstruction maintains arch continuity.',
    },
  };

  return (
    <ThreeStage
      title="Marsupialization vs. Enucleation & Carnoy’s Protocol 3D Studio"
      subtitle="Simulate cyst shrinkage & tooth eruption under marsupialization, convex-side curettage + Carnoy’s fixation, or segmental resection with rigid plating."
      cameraPresets={CAM_7B}
      fallbackDescription="3D surgical jaw cutout demonstrating marsupialization ribbon gauze decompression, enucleation curette + Carnoy's solution, and titanium reconstruction plate."
      stateDeps={[procedure, healingMonths]}
      statusReadout={
        <div>
          <div className="font-semibold text-[#C9A24B]">{info[procedure].title}</div>
          <div className="text-[11px] text-[#E6E8EC] mt-1 leading-snug">{info[procedure].rule}</div>
          {procedure === 'marsupialization' && (
            <div className="font-mono-tabular text-[11px] text-[#C9A24B] mt-1">
              Decompression Timeline: {healingMonths} mo · Cyst Shrinkage {Math.round(healingMonths * 9)}%
            </div>
          )}
        </div>
      }
      onBuildScene={({ scene, materials }) => {
        // Mandible frame
        const boneBlock = new THREE.Mesh(
          new THREE.BoxGeometry(2.6, 1.25, 0.72),
          materials.boneCorticalTranslucent
        );
        boneBlock.position.set(0, -0.22, 0);
        scene.add(boneBlock);

        // IAN nerve protected at inferior border
        const ian = new THREE.Mesh(
          new THREE.CylinderGeometry(0.045, 0.045, 2.5, 10),
          materials.nerveGold
        );
        ian.rotation.z = Math.PI / 2;
        ian.position.set(0, -0.62, 0);
        scene.add(ian);

        // Cyst sac that shrinks during marsupialization
        const cystWall = new THREE.Mesh(
          new THREE.SphereGeometry(0.48, 20, 18),
          materials.cystFluid
        );
        cystWall.position.set(0.1, -0.1, 0);
        scene.add(cystWall);
        cystWallRef.current = cystWall;

        // Developing tooth inside dentigerous cyst erupting upward over months
        const eruptTooth = buildAnatomicalTooth(materials, {
          crownScale: [0.22, 0.44, 0.18],
          rootLength: 0.46,
        });
        eruptTooth.position.set(0.1, -0.35, 0);
        scene.add(eruptTooth);
        eruptingToothRef.current = eruptTooth;

        // Ribbon gauze pack protruding out of window
        const gauze = new THREE.Mesh(
          new THREE.CylinderGeometry(0.14, 0.14, 0.55, 14),
          materials.keratinMatter
        );
        gauze.rotation.x = Math.PI / 2;
        gauze.position.set(0.1, -0.05, 0.42);
        scene.add(gauze);
        gauzePackRef.current = gauze;

        // Enucleation Curette (convex side toward bone/lining)
        const curetteG = new THREE.Group();
        const shaft = new THREE.Mesh(
          new THREE.CylinderGeometry(0.025, 0.025, 1.35, 10),
          materials.steelWire
        );
        shaft.rotation.x = Math.PI / 3;
        shaft.position.set(0.35, 0.42, 0.52);
        const spoon = new THREE.Mesh(
          new THREE.SphereGeometry(0.13, 12, 12, 0, Math.PI),
          materials.steelWire
        );
        spoon.position.set(0.35, -0.02, 0.12);
        curetteG.add(shaft, spoon);
        scene.add(curetteG);
        curetteRef.current = curetteG;

        // Carnoy's solution coating lining wall
        const carnoysWash = new THREE.Mesh(
          new THREE.SphereGeometry(0.49, 18, 16),
          new THREE.MeshPhysicalMaterial({
            color: 0xb45309,
            transparent: true,
            opacity: 0.42,
            roughness: 0.25,
          })
        );
        carnoysWash.position.set(0.1, -0.1, 0);
        scene.add(carnoysWash);
        carnoysWashRef.current = carnoysWash;

        // Titanium Reconstruction Plate
        const recon = new THREE.Mesh(
          new THREE.BoxGeometry(2.25, 0.16, 0.06),
          materials.titanium
        );
        recon.position.set(0, -0.45, 0.39);
        scene.add(recon);
        reconPlateRef.current = recon;

        const update = () => {
          const { procedure: p, healingMonths: hm } = stateRef.current;
          const shrink = Math.max(0.28, 1 - hm * 0.08);

          if (
            !cystWallRef.current ||
            !gauzePackRef.current ||
            !curetteRef.current ||
            !carnoysWashRef.current ||
            !reconPlateRef.current ||
            !eruptingToothRef.current
          ) {
            return;
          }

          cystWallRef.current.visible = p === 'marsupialization';
          cystWallRef.current.scale.setScalar(shrink);

          gauzePackRef.current.visible = p === 'marsupialization' && hm <= 1;
          eruptingToothRef.current.visible = p === 'marsupialization';
          eruptingToothRef.current.position.set(0.1, -0.35 + hm * 0.085, 0);

          curetteRef.current.visible = p === 'enucleation_carnoys';
          carnoysWashRef.current.visible = p === 'enucleation_carnoys';
          reconPlateRef.current.visible = p === 'resection_plate';
        };

        update();
        return { onUpdateState: update };
      }}
      controlsDock={
        <>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ['marsupialization', 'Marsupialization'],
                ['enucleation_carnoys', 'Enucleation + Carnoy’s'],
                ['resection_plate', 'Resection + Titanium Plate'],
              ] as [CystSurgeryMode, string][]
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setProcedure(k)}
                className={`px-2.5 py-1 rounded text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                  procedure === k
                    ? 'bg-[#C9A24B] text-[#0B1F4D]'
                    : 'bg-[#132963] text-[#E6E8EC] hover:bg-[#1B3A8C]'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
          {procedure === 'marsupialization' && (
            <label className="flex items-center gap-2 text-[11px] whitespace-nowrap">
              <span className="text-[#E6E8EC]">Decompression Months</span>
              <input
                type="range"
                min={0}
                max={9}
                value={healingMonths}
                onChange={(e) => setHealingMonths(Number(e.target.value))}
                className="pd-slider w-24"
              />
              <span className="font-mono-tabular text-[#C9A24B] w-9">{healingMonths} mo</span>
            </label>
          )}
        </>
      }
    />
  );
};
