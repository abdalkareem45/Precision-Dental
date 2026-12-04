import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ThreeViewport } from '../../components/ThreeViewport';
import { createContactShadow, createTrabecularBoneTexture } from '../../utils/threeHelpers';

interface Props {
  isDark: boolean;
  section?: 'all' | '3d' | '2d';
}

type BrownVertical = 'I' | 'II' | 'III' | 'IV' | 'V' | 'VI';
type BrownHorizontal = 'a' | 'b' | 'c' | 'd';
type MaxillaRecon = 'defect' | 'obturator' | 'freeflap';
type FlapId = 'palatal' | 'tongue' | 'bfp' | 'famm' | 'temporalis' | 'submental' | 'iliac';
type VspStep = 'acquire' | 'encapsulate' | 'virtual' | 'execute';

const BROWN_VERTICAL_INFO: Record<BrownVertical, { title: string; desc: string }> = {
  I: {
    title: 'Class I · Maxillectomy without Oro-Antral Communication',
    desc: 'Alveolar / palatal bone involvement only; sinus floor & nasal partition remain intact.',
  },
  II: {
    title: 'Class II · Not Involving Orbit (Low Maxillectomy)',
    desc: 'Creates oro-antral / oro-nasal communication while preserving the orbital floor and rim.',
  },
  III: {
    title: 'Class III · Involving Orbital Adnexa (Preserve Globe)',
    desc: 'Includes inferior orbital rim and floor; vertical buttress restoration is critical to prevent enophthalmos/diplopia.',
  },
  IV: {
    title: 'Class IV · With Orbital Enucleation / Exenteration',
    desc: 'Massive vertical defect extending across skull base and orbit; requires bulky vascularized free tissue transfer.',
  },
  V: {
    title: 'Class V · Orbitomaxillary Defect',
    desc: 'Primary orbital/upper midface resection with intact palate and alveolar arch.',
  },
  VI: {
    title: 'Class VI · Nasomaxillary Defect',
    desc: 'Resection centered on nasal pyramid and anterior medial buttress without palatal defect.',
  },
};

const BROWN_HORIZONTAL_INFO: Record<BrownHorizontal, string> = {
  a: 'Palatal defect only, not involving dental alveolus',
  b: '≤ 1/2 unilateral alveolar/palatal arch',
  c: 'Less than or equal to bilateral anterior / transverse arch',
  d: '> 1/2 of palate and dental alveolus (bilateral posterior involvement)',
};

const FLAP_DATA: Record<
  FlapId,
  {
    name: string;
    classification: string;
    artery: string;
    indications: string;
    limitations: string;
  }
> = {
  palatal: {
    name: 'Palatal Rotation-Advancement Flap',
    classification: 'Axial (Local) · Full-thickness mucoperiosteum',
    artery: 'Greater palatine artery',
    indications: 'Oroantral/oronasal fistulas (>10 mm) & palatal defects; preserves buccal vestibule.',
    limitations: 'Secondary epithelialization of bare donor bone; limited anterior reach.',
  },
  tongue: {
    name: 'Tongue Flap (Anteriorly/Posteriorly Based)',
    classification: 'Axial-rich Musculomucosal (Local)',
    artery: 'Lingual & dorsal lingual branches',
    indications: 'Large/recalcitrant palatal & lip/commissure defects where local tissue failed.',
    limitations: 'Two-stage procedure (~2–3 weeks pedicle division); airway/speech discomfort.',
  },
  bfp: {
    name: 'Buccal Fat Pad (BFP) Flap',
    classification: 'Pedicled Vascularized Adipose (Local)',
    artery: 'Branches of maxillary, superficial temporal & facial arteries',
    indications: 'Posterior OAF, buccal mucosa defects, soft tissue coverage; fast epithelialization.',
    limitations: 'Minimal volume for bone continuity; risk of over-traction or cheek hollowing.',
  },
  famm: {
    name: 'Facial Artery Musculomucosal (FAMM) Flap',
    classification: 'Axial Musculomucosal (Superiorly vs. Inferiorly based)',
    artery: 'Facial artery',
    indications: 'Superiorly based (retrograde) reaches palate/alveolus; inferiorly based (antegrade) reaches floor of mouth/lip.',
    limitations: 'Requires careful protection of Stensen duct & marginal mandibular branch.',
  },
  temporalis: {
    name: 'Temporalis Muscle Flap',
    classification: 'Axial Regional Muscle Flap',
    artery: 'Anterior & posterior deep temporal arteries (2nd part internal maxillary A.)',
    indications: 'Maxillary/palatal defects, TMJ ankylosis interposition, and facial reanimation.',
    limitations: 'Temporal hollowing donor defect; limited arc across midline.',
  },
  submental: {
    name: 'Submental Island Flap',
    classification: 'Axial Regional Fasciocutaneous',
    artery: 'Submental branch of facial artery',
    indications: 'Floor of mouth, tongue, buccal & lower-midface oral cavity reconstruction.',
    limitations: 'Must verify Level I neck nodes are negative; beard hair transfer in males.',
  },
  iliac: {
    name: 'Vascularized Iliac Crest Free Flap',
    classification: 'Vascularized Free Tissue Transfer',
    artery: 'Deep circumflex iliac artery (DCIA) and vein',
    indications: 'Brown Class II/III/IV composite maxillary & HCL mandibular defects needing implants.',
    limitations: 'Microsurgical anastomosis required; iliac donor site morbidity.',
  },
};

export const Lecture16View: React.FC<Props> = ({ isDark, section = 'all' }) => {
  // 3D Sandbox 1: Brown & Shaw Maxillary Classification
  const [vert, setVert] = useState<BrownVertical>('III');
  const [horiz, setHoriz] = useState<BrownHorizontal>('b');
  const [maxRecon, setMaxRecon] = useState<MaxillaRecon>('obturator');

  const brownRef = useRef({ vert, horiz, maxRecon });
  brownRef.current = { vert, horiz, maxRecon };
  const brownSyncRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    brownSyncRef.current?.();
  }, [vert, horiz, maxRecon]);

  // 3D Sandbox 2: 7 Axial/Pedicled/Free Flaps Vascular Atlas
  const [flapId, setFlapId] = useState<FlapId>('temporalis');
  const flapRef = useRef({ flapId });
  flapRef.current = { flapId };
  const flapSyncRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    flapSyncRef.current?.();
  }, [flapId]);

  // 2D Sandbox 1: VSP Pipeline
  const [vspStep, setVspStep] = useState<VspStep>('encapsulate');

  // 2D Sandbox 2: 5 Surgical Principles of Grafting
  const [hasPlate, setHasPlate] = useState<boolean>(true);
  const [softCoverage, setSoftCoverage] = useState<boolean>(true);
  const [immobWeeks, setImmobWeeks] = useState<number>(10);
  const [incision, setIncision] = useState<'extraoral' | 'transoral'>('extraoral');
  const [antibiotics, setAntibiotics] = useState<boolean>(true);

  // 2D Sandbox 3: Flap Blood Supply & Obturator vs Free Flap
  const [supplyTab, setSupplyTab] = useState<'random' | 'axial' | 'perforator' | 'free'>('axial');

  const principlesMet =
    (hasPlate ? 1 : 0) +
    (softCoverage ? 1 : 0) +
    (immobWeeks >= 8 && immobWeeks <= 12 ? 1 : 0) +
    (incision === 'extraoral' ? 1 : 0) +
    (antibiotics ? 1 : 0);

  return (
    <div className="space-y-8">
      {(section === 'all' || section === '3d') && (
        <section aria-label="Interactive 3D Sandboxes" className="space-y-6">
          <div className="flex items-baseline justify-between gap-4 border-b border-[#D4D8E2] dark:border-[#1E3368] pb-2">
            <h2 className="font-display text-lg sm:text-xl font-bold text-[#0B1F4D] dark:text-white">
              01. Interactive 3D Anatomical & Surgical Sandboxes
            </h2>
            <span className="text-xs text-[#475569] dark:text-[#94A3B8] font-mono-tabular">
              2 Real-Time WebGL Labs
            </span>
          </div>
          {/* 3D SANDBOX 1: Brown & Shaw (2010) Maxillary Defect Classification */}
      <ThreeViewport
        title="3D Brown & Shaw (2010) Maxillary Buttress & Obturator vs. Free Flap Sandbox"
        subtitle="Explore Vertical Classes I–VI, Horizontal Subclasses a–d, orbital support & prosthetic obturation"
        isDark={isDark}
        animated={false}
        presets={[
          { id: 'anterior', label: 'Anterior Buttress', position: [3.2, 2.2, 6.2], target: [0, 0.2, 0] },
          { id: 'palatal', label: 'Inferior Palate View', position: [0.5, -4.2, 4.6], target: [0, 0, 0] },
          { id: 'lateral', label: 'Orbital & Sinus Profile', position: [6.0, 2.0, 2.0], target: [0, 0.3, 0] },
        ]}
        legendItems={[
          { color: '#E9DEC8', label: 'Intact Maxilla, Zygomatic & Nasomaxillary Buttresses' },
          { color: '#DC2626', label: 'Resected Defect Zone (Class I–VI / a–d)' },
          { color: '#60A5FA', label: 'Globe / Orbital Contents' },
          { color: '#F4A2A8', label: 'Prosthetic Obturator Bulb (or Vascularized Flap)' },
          { color: '#C9A24B', label: 'Titanium Mesh / Zygomatic Support' },
        ]}
        statusReadout={
          <div>
            <div className="font-semibold text-[#1B3A8C] dark:text-[#DFB860]">
              Brown Class {vert}
              {horiz} · {BROWN_VERTICAL_INFO[vert].title}
            </div>
            <div className="mt-0.5 text-[11px]">
              Horizontal ({horiz}): {BROWN_HORIZONTAL_INFO[horiz]} ·{' '}
              {maxRecon === 'obturator' && 'Obturator: allows tumor inspection; pain/ulceration risk in RT'}
              {maxRecon === 'freeflap' && 'Vascularized Free Flap: permanent seal + buttress support'}
              {maxRecon === 'defect' && 'Open Defect: oroantral/nasal communication & loss of cheek/globe support'}
            </div>
          </div>
        }
        fallbackDescription="3D midface and maxillary buttress model illustrating Brown and Shaw (2010) vertical classes I-VI, horizontal subclasses a-d, globe preservation vs exenteration, prosthetic obturator bulb, and vascularized free flap closure."
        onBuildScene={({ scene, requestRender }) => {
          const root = new THREE.Group();
          scene.add(root);
          root.add(createContactShadow(4.2, 0.24));

          const boneMat = new THREE.MeshStandardMaterial({
            map: createTrabecularBoneTexture('#E9DEC8', '#B89F7D'),
            roughness: 0.7,
          });
          const defectMat = new THREE.MeshPhysicalMaterial({
            color: 0xdc2626,
            transparent: true,
            opacity: 0.35,
            wireframe: false,
          });
          const obtMat = new THREE.MeshPhysicalMaterial({
            color: 0xf4a2a8,
            roughness: 0.28,
            clearcoat: 0.65,
          });
          const flapMat = new THREE.MeshStandardMaterial({
            color: 0xc9a24b,
            roughness: 0.55,
          });

          // Intact Right Maxilla (viewer left) + Left Maxilla components (viewer right)
          const rightMaxilla = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.0, 1.8), boneMat);
          rightMaxilla.position.set(-0.95, 0, 0);
          root.add(rightMaxilla);

          const rightOrbFloor = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.22, 1.6), boneMat);
          rightOrbFloor.position.set(-0.95, 1.1, 0);
          root.add(rightOrbFloor);

          const nasalBridge = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.6, 1.4), boneMat);
          nasalBridge.position.set(0, 1.15, 0.2);
          root.add(nasalBridge);

          // Eyes / Globes
          const globeMat = new THREE.MeshPhysicalMaterial({ color: 0x60a5fa, roughness: 0.15, clearcoat: 0.8 });
          const rightGlobe = new THREE.Mesh(new THREE.SphereGeometry(0.46, 20, 16), globeMat);
          rightGlobe.position.set(-0.95, 1.72, 0.25);
          root.add(rightGlobe);

          const leftGlobe = new THREE.Mesh(new THREE.SphereGeometry(0.46, 20, 16), globeMat);
          leftGlobe.position.set(0.95, 1.72, 0.25);
          root.add(leftGlobe);

          // Left segmented components so vertical I-VI toggle cleanly
          const leftAlveolus = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.65, 1.8), boneMat);
          leftAlveolus.position.set(0.95, -0.68, 0);
          root.add(leftAlveolus);

          const leftSinusWall = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.35, 1.8), boneMat);
          leftSinusWall.position.set(0.95, 0.32, 0);
          root.add(leftSinusWall);

          const leftOrbFloor = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.22, 1.6), boneMat);
          leftOrbFloor.position.set(0.95, 1.1, 0);
          root.add(leftOrbFloor);

          // Red defect volume indicator
          const defectZone = new THREE.Mesh(new THREE.BoxGeometry(1.55, 2.0, 1.82), defectMat);
          defectZone.position.set(0.95, 0.05, 0);
          root.add(defectZone);

          // Obturator vs Free Flap
          const obturatorGroup = new THREE.Group();
          const plate = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.45, 0.16, 24), obtMat);
          plate.position.set(0.15, -1.08, 0);
          obturatorGroup.add(plate);
          const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.68, 20, 16), obtMat);
          bulb.position.set(0.95, -0.25, 0);
          obturatorGroup.add(bulb);
          root.add(obturatorGroup);

          const flapGroup = new THREE.Group();
          const boneFlap = new THREE.Mesh(new THREE.BoxGeometry(1.55, 1.8, 1.7), flapMat);
          boneFlap.position.set(0.95, 0.15, 0);
          flapGroup.add(boneFlap);
          const pedicle = new THREE.Mesh(
            new THREE.CylinderGeometry(0.08, 0.08, 2.1, 10),
            new THREE.MeshStandardMaterial({ color: 0xdc2626 })
          );
          pedicle.position.set(1.85, -0.5, -0.4);
          pedicle.rotation.z = -0.35;
          flapGroup.add(pedicle);
          root.add(flapGroup);

          const syncVisuals = () => {
            const { vert: v, horiz: h, maxRecon: r } = brownRef.current;

            const isV = v === 'V';
            const isVI = v === 'VI';
            leftAlveolus.visible = isV || isVI || h === 'a';
            leftSinusWall.visible = v === 'I' || isV || isVI;
            leftOrbFloor.visible = v === 'I' || v === 'II' || isVI;
            leftGlobe.visible = v !== 'IV';
            nasalBridge.visible = !isVI;

            defectZone.visible = r === 'defect';
            defectZone.position.y = v === 'I' ? -0.68 : v === 'II' ? 0 : isV ? 1.5 : isVI ? 1.15 : 0.45;
            defectZone.position.x = isVI ? 0 : h === 'd' ? 0.35 : 0.95;
            defectZone.scale.set(h === 'd' ? 1.55 : 1, v === 'I' ? 0.38 : v === 'IV' ? 1.45 : 1, 1);

            obturatorGroup.visible = r === 'obturator' && v !== 'V' && v !== 'VI';
            flapGroup.visible = r === 'freeflap';

            requestRender();
          };

          brownSyncRef.current = syncVisuals;
          syncVisuals();

          return {
            onDispose: () => {
              brownSyncRef.current = null;
            },
          };
        }}
        renderControls={() => (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <div className="text-xs font-semibold mb-1.5">Vertical Defect Class (Brown & Shaw 2010)</div>
                <div className="flex flex-wrap gap-1.5">
                  {(['I', 'II', 'III', 'IV', 'V', 'VI'] as BrownVertical[]).map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setVert(v)}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                        vert === v
                          ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#061029]'
                          : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#14295E] dark:text-[#CBD5E1]'
                      }`}
                    >
                      Class {v}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-xs font-semibold mb-1.5">Horizontal Subclass (a–d)</div>
                <div className="flex flex-wrap gap-1.5">
                  {(['a', 'b', 'c', 'd'] as BrownHorizontal[]).map((h) => (
                    <button
                      key={h}
                      type="button"
                      onClick={() => setHoriz(h)}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                        horiz === h
                          ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#061029]'
                          : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#14295E] dark:text-[#CBD5E1]'
                      }`}
                    >
                      Subclass {h}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-[#E6E8EC] dark:border-[#1B3166] flex flex-wrap gap-1.5">
              {[
                { id: 'defect', label: 'Open Defect Anatomy' },
                { id: 'obturator', label: 'Prosthetic Obturator Bulb' },
                { id: 'freeflap', label: 'Vascularized Free Flap + Buttress' },
              ].map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setMaxRecon(r.id as MaxillaRecon)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                    maxRecon === r.id
                      ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#061029]'
                      : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#14295E] dark:text-[#CBD5E1]'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>
        )}
      />

      {/* 3D SANDBOX 2: Axial, Pedicled & Free Oral Flaps Vascular Atlas */}
      <ThreeViewport
        title="3D Reconstructive Flaps & Arterial Pedicle Atlas (7 Lecture Flaps)"
        subtitle="Inspect vascular pedicles and arc of rotation for Palatal, Tongue, BFP, FAMM, Temporalis, Submental & DCIA Flaps"
        isDark={isDark}
        animated={false}
        presets={[
          { id: 'lateral', label: 'Lateral Craniofacial', position: [5.2, 2.4, 5.2], target: [0, 0.2, 0] },
          { id: 'oral', label: 'Intraoral Recipient', position: [1.5, 0.8, 6.2], target: [0, 0.1, 0] },
          { id: 'submental', label: 'Submandibular Neck', position: [2.2, -2.8, 5.4], target: [0, -0.4, 0] },
        ]}
        legendItems={[
          { color: '#E9DEC8', label: 'Craniofacial Skeletal Reference' },
          { color: '#F4A2A8', label: 'Oral Recipient Soft Tissue Zone' },
          { color: '#C9A24B', label: 'Harvested Flap Tissue Arc' },
          { color: '#DC2626', label: 'Nutrient Arterial Pedicle' },
        ]}
        statusReadout={
          <div>
            <div className="font-semibold text-[#1B3A8C] dark:text-[#DFB860]">
              {FLAP_DATA[flapId].name} · {FLAP_DATA[flapId].artery}
            </div>
            <div className="mt-0.5 text-[11px]">{FLAP_DATA[flapId].classification}</div>
          </div>
        }
        fallbackDescription="3D craniofacial and oral vascular atlas highlighting the donor tissue bed, axial arterial pedicle, and recipient site transposition path for Palatal, Tongue, Buccal Fat Pad, FAMM, Temporalis, Submental, and Vascularized Iliac Crest DCIA flaps."
        onBuildScene={({ scene, requestRender }) => {
          const root = new THREE.Group();
          scene.add(root);
          root.add(createContactShadow(4.2, 0.24));

          const boneMat = new THREE.MeshStandardMaterial({ color: 0xe9dec8, roughness: 0.72, transparent: true, opacity: 0.65 });
          const flapMat = new THREE.MeshPhysicalMaterial({ color: 0xc9a24b, roughness: 0.45 });
          const arteryMat = new THREE.MeshPhysicalMaterial({ color: 0xdc2626, roughness: 0.25 });

          // Craniofacial reference frame (Palate / Maxilla / Zygoma / Mandible / Temporal fossa)
          const maxillaRef = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.1, 2.0), boneMat);
          maxillaRef.position.set(0, 0.45, 0.2);
          root.add(maxillaRef);

          const mandCurve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(-1.6, 0.4, -1.2),
            new THREE.Vector3(-1.3, -0.8, 0.3),
            new THREE.Vector3(0, -0.95, 1.3),
            new THREE.Vector3(1.3, -0.8, 0.3),
            new THREE.Vector3(1.6, 0.4, -1.2),
          ]);
          root.add(new THREE.Mesh(new THREE.TubeGeometry(mandCurve, 32, 0.2, 10, false), boneMat));

          const temporalBox = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.8, 1.5), boneMat);
          temporalBox.position.set(1.65, 1.65, -0.2);
          root.add(temporalBox);

          // Flap paddles + arteries
          const flapPaddle = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.25, 0.9), flapMat);
          root.add(flapPaddle);

          const pedicles: Record<FlapId, THREE.Mesh> = {
            palatal: new THREE.Mesh(
              new THREE.TubeGeometry(
                new THREE.CatmullRomCurve3([new THREE.Vector3(-0.6, 0.0, -0.6), new THREE.Vector3(-0.4, -0.05, 0.5)]),
                16,
                0.06,
                8,
                false
              ),
              arteryMat
            ),
            tongue: new THREE.Mesh(
              new THREE.TubeGeometry(
                new THREE.CatmullRomCurve3([new THREE.Vector3(0, -0.9, -0.6), new THREE.Vector3(0, -0.3, 0.6)]),
                16,
                0.07,
                8,
                false
              ),
              arteryMat
            ),
            bfp: new THREE.Mesh(
              new THREE.TubeGeometry(
                new THREE.CatmullRomCurve3([new THREE.Vector3(1.4, 0.6, -0.4), new THREE.Vector3(1.0, 0.1, 0.3)]),
                16,
                0.07,
                8,
                false
              ),
              arteryMat
            ),
            famm: new THREE.Mesh(
              new THREE.TubeGeometry(
                new THREE.CatmullRomCurve3([new THREE.Vector3(1.3, -1.1, 0.4), new THREE.Vector3(1.15, 0.15, 0.85)]),
                16,
                0.065,
                8,
                false
              ),
              arteryMat
            ),
            temporalis: new THREE.Mesh(
              new THREE.TubeGeometry(
                new THREE.CatmullRomCurve3([new THREE.Vector3(1.65, 2.2, -0.2), new THREE.Vector3(1.5, 0.9, 0.0), new THREE.Vector3(0.6, 0.05, 0.2)]),
                24,
                0.08,
                10,
                false
              ),
              arteryMat
            ),
            submental: new THREE.Mesh(
              new THREE.TubeGeometry(
                new THREE.CatmullRomCurve3([new THREE.Vector3(1.1, -1.3, 0.2), new THREE.Vector3(0.2, -1.35, 0.9), new THREE.Vector3(0, -0.7, 0.6)]),
                20,
                0.065,
                8,
                false
              ),
              arteryMat
            ),
            iliac: new THREE.Mesh(
              new THREE.TubeGeometry(
                new THREE.CatmullRomCurve3([new THREE.Vector3(1.3, -1.6, -0.8), new THREE.Vector3(1.15, -0.6, 0.2), new THREE.Vector3(0.95, 0.2, 0.3)]),
                20,
                0.08,
                8,
                false
              ),
              arteryMat
            ),
          };

          (Object.keys(pedicles) as FlapId[]).forEach((k) => root.add(pedicles[k]));

          const syncVisuals = () => {
            const current = flapRef.current.flapId;
            (Object.keys(pedicles) as FlapId[]).forEach((k) => {
              pedicles[k].visible = k === current;
            });

            if (current === 'palatal') {
              flapPaddle.position.set(0.15, -0.05, 0.45);
              flapPaddle.rotation.set(0, 0.2, 0);
              flapPaddle.scale.set(0.9, 0.8, 1.0);
            } else if (current === 'tongue') {
              flapPaddle.position.set(0, -0.28, 0.55);
              flapPaddle.rotation.set(-0.25, 0, 0);
              flapPaddle.scale.set(0.9, 1.2, 1.0);
            } else if (current === 'bfp') {
              flapPaddle.position.set(0.95, 0.05, 0.35);
              flapPaddle.rotation.set(0, 0, 0.5);
              flapPaddle.scale.set(0.8, 1.5, 0.8);
            } else if (current === 'famm') {
              flapPaddle.position.set(1.1, 0.12, 0.85);
              flapPaddle.rotation.set(0, 0.4, 1.2);
              flapPaddle.scale.set(0.85, 0.7, 1.15);
            } else if (current === 'temporalis') {
              flapPaddle.position.set(0.7, 0.05, 0.25);
              flapPaddle.rotation.set(0, 0, -0.35);
              flapPaddle.scale.set(1.35, 1.1, 1.15);
            } else if (current === 'submental') {
              flapPaddle.position.set(0, -0.7, 0.6);
              flapPaddle.rotation.set(0.25, 0, 0);
              flapPaddle.scale.set(1.2, 0.9, 1.0);
            } else {
              flapPaddle.position.set(0.95, 0.2, 0.25);
              flapPaddle.rotation.set(0, 0, 0);
              flapPaddle.scale.set(1.15, 2.2, 1.2);
            }
            requestRender();
          };

          flapSyncRef.current = syncVisuals;
          syncVisuals();

          return {
            onDispose: () => {
              flapSyncRef.current = null;
            },
          };
        }}
        renderControls={() => (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {(Object.keys(FLAP_DATA) as FlapId[]).map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setFlapId(id)}
                  className={`px-2.5 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                    flapId === id
                      ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#061029]'
                      : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#14295E] dark:text-[#CBD5E1]'
                  }`}
                >
                  {FLAP_DATA[id].name.replace(' Flap', '')}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs rounded-lg border border-[#E6E8EC] dark:border-[#1B3166] bg-[#FAF8F3] dark:bg-[#081536] p-3">
              <div>
                <div className="font-semibold text-[#1B3A8C] dark:text-[#DFB860]">Primary Indications</div>
                <p className="text-[#334155] dark:text-[#CBD5E1] mt-0.5">{FLAP_DATA[flapId].indications}</p>
              </div>
              <div>
                <div className="font-semibold text-[#1B3A8C] dark:text-[#DFB860]">Key Limitations & Pitfalls</div>
                <p className="text-[#334155] dark:text-[#CBD5E1] mt-0.5">{FLAP_DATA[flapId].limitations}</p>
              </div>
            </div>
          </div>
        )}
      />
        </section>
      )}

      {(section === 'all' || section === '2d') && (
        <section aria-label="Interactive 2D Labs" className="space-y-6">
          <div className="flex items-baseline justify-between gap-4 border-b border-[#D4D8E2] dark:border-[#1E3368] pb-2">
            <h2 className="font-display text-lg sm:text-xl font-bold text-[#0B1F4D] dark:text-white">
              02. Interactive 2D Visualizers, Timelines & Clinical Decision Labs
            </h2>
            <span className="text-xs text-[#475569] dark:text-[#94A3B8] font-mono-tabular">
              3 Interactive 2D Modules
            </span>
          </div>
          {/* 2D SANDBOX 1: Virtual Surgical Planning (VSP) Digital Pipeline */}
      <div className="rounded-xl border border-[#D4D8E2] dark:border-[#1E3368] bg-white dark:bg-[#0B1B42] p-5 space-y-4">
        <div>
          <div className="text-xs font-medium text-[#1B3A8C] dark:text-[#DFB860]">
            2D Interactive Sandbox 01 · Virtual Surgical Planning (VSP)
          </div>
          <h3 className="font-display text-lg font-bold text-[#0B1F4D] dark:text-white">
            VSP Digital Workflow: Imaging Modalities, STL → DICOM Encapsulation & Printed Guides
          </h3>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'acquire', label: '1. Imaging Modalities (CT/CBCT/MRI/IOS)' },
            { id: 'encapsulate', label: '2. STL → DICOM Encapsulation' },
            { id: 'virtual', label: '3. Virtual Osteotomy & Mirroring' },
            { id: 'execute', label: '4. 3D Cutting Guides & Patient-Specific Implants' },
          ].map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setVspStep(s.id as VspStep)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                vspStep === s.id
                  ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#061029]'
                  : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#14295E] dark:text-[#CBD5E1]'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        <div className="rounded-lg border border-[#E6E8EC] dark:border-[#1B3166] bg-[#FAF8F3] dark:bg-[#071330] p-4 text-xs text-[#334155] dark:text-[#CBD5E1] space-y-2">
          {vspStep === 'acquire' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="p-2.5 rounded bg-white dark:bg-[#0B1B42] border border-[#D4D8E2] dark:border-[#243E7E]">
                <div className="font-bold text-[#1B3A8C] dark:text-[#DFB860]">CT Scan</div>
                <p className="mt-1">Ideal for hard-tissue maxillofacial structures; captures bone contours across full craniofacial skeleton.</p>
              </div>
              <div className="p-2.5 rounded bg-white dark:bg-[#0B1B42] border border-[#D4D8E2] dark:border-[#243E7E]">
                <div className="font-bold text-[#1B3A8C] dark:text-[#DFB860]">CBCT</div>
                <p className="mt-1">High spatial resolution & lower radiation dose, but poor soft-tissue contrast resolution.</p>
              </div>
              <div className="p-2.5 rounded bg-white dark:bg-[#0B1B42] border border-[#D4D8E2] dark:border-[#243E7E]">
                <div className="font-bold text-[#1B3A8C] dark:text-[#DFB860]">MRI</div>
                <p className="mt-1">Superior soft-tissue contrast resolution for nerves, tumor margins, and TMJ/muscular structures.</p>
              </div>
              <div className="p-2.5 rounded bg-white dark:bg-[#0B1B42] border border-[#D4D8E2] dark:border-[#243E7E]">
                <div className="font-bold text-[#1B3A8C] dark:text-[#DFB860]">3D Intraoral Scanner</div>
                <p className="mt-1">Directly captures micron-accurate dentition & gingiva surfaces without streak metal artifact.</p>
              </div>
            </div>
          )}
          {vspStep === 'encapsulate' && (
            <p className="leading-relaxed">
              <strong>Data Fusion Step:</strong> 3D Intraoral Scanner output (<strong>STL</strong> file) undergoes{' '}
              <strong>DICOM encapsulation</strong> so it can be superimposed cleanly onto the patient&apos;s{' '}
              <strong>CT/CBCT DICOM volume</strong>. This combines distortion-free occlusal dentition/gingiva with skeletal bone and fibula donor CT geometry into one unified 3D printable workspace.
            </p>
          )}
          {vspStep === 'virtual' && (
            <p className="leading-relaxed">
              <strong>Pre-Operative Virtual Rehearsal:</strong> Surgeons virtually define oncologic resection planes, mirror the intact contralateral zygoma/mandible onto the defect side, segment the donor fibula/iliac crest at exact wedge angles, and position dental implants prosthetically before touching the patient.
            </p>
          )}
          {vspStep === 'execute' && (
            <p className="leading-relaxed">
              <strong>Surgical Execution:</strong> Approved STL models are 3D-printed as sterilizable resection/fibula cutting guides and custom pre-bent or 3D-printed Titanium <strong>Patient-Specific Implants (PSIs)</strong>, markedly reducing ischemia time and improving facial symmetry.
            </p>
          )}
        </div>
      </div>

      {/* 2D SANDBOX 2: 5 Surgical Principles of Maxillofacial Bone Grafting */}
      <div className="rounded-xl border border-[#D4D8E2] dark:border-[#1E3368] bg-white dark:bg-[#0B1B42] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-medium text-[#1B3A8C] dark:text-[#DFB860]">
              2D Interactive Sandbox 02 · Bone Grafting Protocol Checklist
            </div>
            <h3 className="font-display text-lg font-bold text-[#0B1F4D] dark:text-white">
              5 Surgical Principles of Maxillofacial Bone Grafting
            </h3>
          </div>
          <span className="font-mono-tabular text-xs font-bold text-[#1B3A8C] dark:text-[#DFB860]">
            Principles Satisfied: {principlesMet} / 5
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          <button
            type="button"
            onClick={() => setHasPlate((v) => !v)}
            className={`p-3 rounded-lg border text-left cursor-pointer ${
              hasPlate
                ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-400 dark:border-emerald-700'
                : 'bg-rose-50 dark:bg-rose-950/30 border-rose-400 dark:border-rose-800'
            }`}
          >
            <div className="font-bold">1. Control Residual Segments</div>
            <p className="mt-1 text-[#475569] dark:text-[#CBD5E1]">
              {hasPlate
                ? 'Recon plate maintains mandibular symmetry & active movement without IMF against muscle distraction.'
                : 'Uncontrolled: muscles distract segments inward/upward causing severe malocclusion.'}
            </p>
          </button>

          <button
            type="button"
            onClick={() => setSoftCoverage((v) => !v)}
            className={`p-3 rounded-lg border text-left cursor-pointer ${
              softCoverage
                ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-400 dark:border-emerald-700'
                : 'bg-rose-50 dark:bg-rose-950/30 border-rose-400 dark:border-rose-800'
            }`}
          >
            <div className="font-bold">2. Vascular Soft Tissue Bed</div>
            <p className="mt-1 text-[#475569] dark:text-[#CBD5E1]">
              {softCoverage
                ? 'Well-vascularized soft tissue envelops graft on all sides.'
                : 'Scarred/avascular bed starves Phase I nutrient diffusion & Phase II angiogenesis.'}
            </p>
          </button>

          <button
            type="button"
            onClick={() => setIncision((i) => (i === 'extraoral' ? 'transoral' : 'extraoral'))}
            className={`p-3 rounded-lg border text-left cursor-pointer ${
              incision === 'extraoral'
                ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-400 dark:border-emerald-700'
                : 'bg-amber-50 dark:bg-amber-950/30 border-amber-400 dark:border-amber-700'
            }`}
          >
            <div className="font-bold">3. Asepsis ({incision === 'extraoral' ? 'Extraoral Skin' : 'Transoral'})</div>
            <p className="mt-1 text-[#475569] dark:text-[#CBD5E1]">
              {incision === 'extraoral'
                ? 'Extraoral incision superior for non-vascularized grafts: skin is easier to disinfect & avoids oral flora dehiscence.'
                : 'Transoral route exposes non-vascularized graft to oral flora & higher dehiscence risk.'}
            </p>
          </button>

          <div className="p-3 rounded-lg border border-[#E6E8EC] dark:border-[#1B3166] bg-[#FAF8F3] dark:bg-[#071330]">
            <div className="flex justify-between font-bold mb-1">
              <span>4. Rigid Immobilization</span>
              <span className="font-mono-tabular">{immobWeeks} wks</span>
            </div>
            <input
              type="range"
              min={2}
              max={16}
              step={1}
              value={immobWeeks}
              onChange={(e) => setImmobWeeks(Number(e.target.value))}
              className="pd-slider w-full"
              aria-label="Rigid immobilization duration in weeks"
            />
            <p className="mt-1 text-[11px] text-[#475569] dark:text-[#94A3B8]">
              Target 8–12 weeks (IMF or plates) for vascular incorporation.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setAntibiotics((v) => !v)}
            className={`p-3 rounded-lg border text-left cursor-pointer ${
              antibiotics
                ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-400 dark:border-emerald-700'
                : 'bg-rose-50 dark:bg-rose-950/30 border-rose-400 dark:border-rose-800'
            }`}
          >
            <div className="font-bold">5. Systemic Prophylactic Antibiotics</div>
            <p className="mt-1 text-[#475569] dark:text-[#CBD5E1]">
              {antibiotics
                ? 'Active peri-operative prophylaxis protects avascular graft matrix.'
                : 'Omitted: elevated risk of early graft sepsis & sequestration.'}
            </p>
          </button>
        </div>
      </div>

      {/* 2D SANDBOX 3: Flap Blood Supply & Obturator vs. Free Flap */}
      <div className="rounded-xl border border-[#D4D8E2] dark:border-[#1E3368] bg-white dark:bg-[#0B1B42] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-medium text-[#1B3A8C] dark:text-[#DFB860]">
              2D Interactive Sandbox 03 · Flap Vascular Architecture & Obturation Trade-Offs
            </div>
            <h3 className="font-display text-lg font-bold text-[#0B1F4D] dark:text-white">
              Flap Blood Supply Classification & Prosthetic Obturator vs. Free Flap
            </h3>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'random', label: 'Random Flap' },
              { id: 'axial', label: 'Axial Flap' },
              { id: 'perforator', label: 'Pedicled Perforator' },
              { id: 'free', label: 'Free Tissue Transfer' },
            ].map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSupplyTab(s.id as typeof supplyTab)}
                className={`px-2.5 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                  supplyTab === s.id
                    ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#061029]'
                    : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#14295E] dark:text-[#CBD5E1]'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="rounded-lg border border-[#E6E8EC] dark:border-[#1B3166] bg-[#FAF8F3] dark:bg-[#071330] p-4 space-y-1.5">
            <div className="font-bold text-[#1B3A8C] dark:text-[#DFB860]">
              Vascular Supply Mechanism ({supplyTab.toUpperCase()})
            </div>
            <p className="text-[#334155] dark:text-[#CBD5E1] leading-relaxed">
              {supplyTab === 'random' &&
                'Supplied by random subdermal/mucosal capillary plexus rather than a named vessel (e.g., buccal advancement flap). Strictly governed by length-to-width ratio.'}
              {supplyTab === 'axial' &&
                'Incorporates a named longitudinal nutrient artery and vein along its axis (e.g., Palatal transpositional flap on greater palatine artery), allowing longer safe length.'}
              {supplyTab === 'perforator' &&
                'Skin/mucosal paddle fed by discrete musculocutaneous perforating vessels passing through underlying muscle.'}
              {supplyTab === 'free' &&
                'Composite bone/muscle/skin unit completely detached from donor site and re-vascularized via microvascular arterial and venous anastomosis (e.g., DCIA iliac crest, fibula, radial forearm).'}
            </p>
          </div>

          <div className="rounded-lg border border-[#E6E8EC] dark:border-[#1B3166] bg-[#FAF8F3] dark:bg-[#071330] p-4 space-y-1.5">
            <div className="font-bold text-[#1B3A8C] dark:text-[#DFB860]">
              Prosthetic Obturator Clinical Trade-Offs (Maxillary Defects)
            </div>
            <p className="text-[#334155] dark:text-[#CBD5E1] leading-relaxed">
              <strong>Advantages:</strong> Non-surgical separation of oral/sinus cavities, immediate speech & swallowing restoration, and removable for direct oncologic inspection of tumor recurrence.
              <br />
              <strong>Drawbacks:</strong> Psychosocial stigma of removable prosthesis, painful mucosal ulceration (especially during radiotherapy), foul odor/taste, and demanding daily hygiene.
            </p>
          </div>
        </div>
      </div>
        </section>
      )}
    </div>
  );
};
