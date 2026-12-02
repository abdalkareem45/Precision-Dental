import React, { useRef, useState } from 'react';
import * as THREE from 'three';
import { ThreeStage, CameraPreset } from '../ThreeStage';
import { buildAnatomicalTooth, buildMandibleHalves } from '../anatomyBuilders';

const PREPROSTH_CAM_2A: CameraPreset[] = [
  { id: 'front', label: 'Anterior Maxilla', position: [0, 0.9, 3.8], target: [0, 0.15, 0.8] },
  { id: 'occlusal', label: 'Occlusal Compression', position: [0, 3.6, 1.5], target: [0, 0.1, 0.8] },
  { id: 'lateral', label: 'Overjet Profile', position: [3.4, 0.7, 1.6], target: [0, 0.15, 0.8] },
];

type AlveoloplastyMode = 'deans' | 'obwegeser';

export const PreprostheticAlveoloplasty3DSandbox: React.FC = () => {
  const [technique, setTechnique] = useState<AlveoloplastyMode>('deans');
  const [compressionPct, setCompressionPct] = useState(0);
  const [resorptionYears, setResorptionYears] = useState(1);

  const stateRef = useRef({ technique, compressionPct, resorptionYears });
  stateRef.current = { technique, compressionPct, resorptionYears };

  const labialPlateRef = useRef<THREE.Mesh | null>(null);
  const palatalPlateRef = useRef<THREE.Mesh | null>(null);
  const cancellousCoreRef = useRef<THREE.Mesh | null>(null);
  const cutLinesRef = useRef<THREE.Group | null>(null);
  const palatalCutRef = useRef<THREE.Mesh | null>(null);

  return (
    <ThreeStage
      title="Interseptal Alveoloplasty (Dean’s vs. Obwegeser’s) & Ridge Resorption"
      subtitle="Compare greenstick labial cortex compression (Dean’s) with bilateral labial + palatal repositioning (Obwegeser’s) after anterior extractions."
      cameraPresets={PREPROSTH_CAM_2A}
      fallbackDescription="3D anterior maxillary ridge cross-section showing labial cortical plate, palatal cortical plate, removed interseptal cancellous bone, and distal canine vertical osteotomy cuts."
      stateDeps={[technique, compressionPct, resorptionYears]}
      statusReadout={
        <div>
          <div className="font-semibold text-[#C9A24B]">
            {technique === 'deans'
              ? 'Dean’s Interseptal Alveoloplasty'
              : 'Obwegeser’s Modification'}
          </div>
          <div className="text-[11px] text-[#E6E8EC] mt-0.5 leading-snug">
            {technique === 'deans'
              ? 'Labial periosteum kept intact; greenstick fracture at canine sockets compresses labial plate palatally.'
              : 'Used for gross overjet: horizontal & vertical cuts made in BOTH labial and palatal cortices.'}
          </div>
          <div className="font-mono-tabular text-[11px] text-[#C9A24B] mt-1">
            Compression: {compressionPct}% · Post-Ex Years: {resorptionYears} yr
          </div>
        </div>
      }
      onBuildScene={({ scene, materials }) => {
        // Base alveolar arch segment (canine-to-canine anterior maxilla)
        const baseGroup = new THREE.Group();
        scene.add(baseGroup);

        // Labial cortical plate (greenstick hinged at top)
        const labialGeo = new THREE.BoxGeometry(1.7, 0.72, 0.14);
        const labialMesh = new THREE.Mesh(labialGeo, materials.boneCortical);
        labialMesh.position.set(0, 0.25, 1.05);
        labialMesh.castShadow = true;
        baseGroup.add(labialMesh);
        labialPlateRef.current = labialMesh;

        // Palatal cortical plate
        const palatalGeo = new THREE.BoxGeometry(1.7, 0.72, 0.14);
        const palatalMesh = new THREE.Mesh(palatalGeo, materials.boneCortical);
        palatalMesh.position.set(0, 0.25, 0.42);
        palatalMesh.castShadow = true;
        baseGroup.add(palatalMesh);
        palatalPlateRef.current = palatalMesh;

        // Cancellous interseptal bone bed (resected)
        const cancGeo = new THREE.BoxGeometry(1.56, 0.56, 0.44);
        const cancMesh = new THREE.Mesh(cancGeo, materials.boneCancellous);
        cancMesh.position.set(0, 0.22, 0.73);
        baseGroup.add(cancMesh);
        cancellousCoreRef.current = cancMesh;

        // Vertical osteotomy cut indicators distal to canines
        const cuts = new THREE.Group();
        [-0.86, 0.86].forEach((x) => {
          const cutGeo = new THREE.BoxGeometry(0.04, 0.74, 0.18);
          const cutMat = new THREE.MeshBasicMaterial({ color: 0xc9a24b });
          const cut = new THREE.Mesh(cutGeo, cutMat);
          cut.position.set(x, 0.25, 1.05);
          cuts.add(cut);
        });
        baseGroup.add(cuts);
        cutLinesRef.current = cuts;

        // Palatal horizontal disc bur cut (Obwegeser only)
        const palCutGeo = new THREE.BoxGeometry(1.72, 0.045, 0.18);
        const palCutMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
        const palCut = new THREE.Mesh(palCutGeo, palCutMat);
        palCut.position.set(0, 0.58, 0.42);
        baseGroup.add(palCut);
        palatalCutRef.current = palCut;

        // Flanking posterior premolar teeth for anatomical orientation
        [-1.12, 1.12].forEach((tx) => {
          const tooth = buildAnatomicalTooth(materials, { crownScale: [0.16, 0.24, 0.16], rootLength: 0.35 });
          tooth.position.set(tx, -0.05, 0.74);
          tooth.rotation.x = Math.PI;
          baseGroup.add(tooth);
        });

        return {
          onUpdateState: () => {
            const st = stateRef.current;
            const cNorm = st.compressionPct / 100;
            const resScale = Math.max(0.52, 1 - st.resorptionYears * 0.045);

            if (labialPlateRef.current) {
              labialPlateRef.current.position.z = 1.05 - cNorm * (st.technique === 'deans' ? 0.38 : 0.24);
              labialPlateRef.current.rotation.x = cNorm * 0.22;
              labialPlateRef.current.scale.y = resScale;
            }
            if (palatalPlateRef.current) {
              palatalPlateRef.current.position.z =
                st.technique === 'obwegeser' ? 0.42 + cNorm * 0.22 : 0.42;
              palatalPlateRef.current.rotation.x =
                st.technique === 'obwegeser' ? -cNorm * 0.18 : 0;
              palatalPlateRef.current.scale.y = resScale;
            }
            if (cancellousCoreRef.current) {
              cancellousCoreRef.current.scale.z = Math.max(0.25, 1 - cNorm * 0.65);
              cancellousCoreRef.current.scale.y = resScale * 0.85;
            }
            if (palatalCutRef.current) {
              palatalCutRef.current.visible = st.technique === 'obwegeser';
            }
          },
        };
      }}
      controlsDock={
        <>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setTechnique('deans')}
              className={`px-2.5 py-1 rounded font-medium whitespace-nowrap ${
                technique === 'deans'
                  ? 'bg-[#1B3A8C] text-white border border-[#C9A24B]'
                  : 'bg-[#132963] text-[#E6E8EC]'
              }`}
            >
              Dean’s Technique
            </button>
            <button
              type="button"
              onClick={() => setTechnique('obwegeser')}
              className={`px-2.5 py-1 rounded font-medium whitespace-nowrap ${
                technique === 'obwegeser'
                  ? 'bg-[#1B3A8C] text-white border border-[#C9A24B]'
                  : 'bg-[#132963] text-[#E6E8EC]'
              }`}
            >
              Obwegeser’s Mod.
            </button>
          </div>
          <label className="flex items-center gap-2 whitespace-nowrap">
            <span className="text-[#E6E8EC]">Digital Compression ({compressionPct}%):</span>
            <input
              type="range"
              min={0}
              max={100}
              value={compressionPct}
              onChange={(e) => setCompressionPct(Number(e.target.value))}
              className="pd-slider w-28"
            />
          </label>
          <label className="flex items-center gap-2 whitespace-nowrap">
            <span className="text-[#E6E8EC]">Edentulous Years ({resorptionYears}y):</span>
            <input
              type="range"
              min={0}
              max={10}
              value={resorptionYears}
              onChange={(e) => setResorptionYears(Number(e.target.value))}
              className="pd-slider w-24"
            />
          </label>
        </>
      }
    />
  );
};

type PreproProc = 'tori_mand' | 'mental_trans' | 'sandwich' | 'sinus_lift';

const PREPROSTH_CAM_2B: CameraPreset[] = [
  { id: 'threeq', label: '3/4 Surgical View', position: [3.2, 1.5, 3.6], target: [0, 0, 0.2] },
  { id: 'lingual', label: 'Lingual / Palatal', position: [0.3, 2.2, 2.8], target: [0, -0.2, 0.3] },
  { id: 'lateral', label: 'Lateral Sinus / Nerve', position: [3.8, 0.5, 0.3], target: [0.8, 0, 0.2] },
];

export const PreprostheticAugment3DSandbox: React.FC = () => {
  const [proc, setProc] = useState<PreproProc>('tori_mand');
  const [stepProgress, setStepProgress] = useState(50);

  const stateRef = useRef({ proc, stepProgress });
  stateRef.current = { proc, stepProgress };

  const toriGroupRef = useRef<THREE.Group | null>(null);
  const torusLeftRef = useRef<THREE.Mesh | null>(null);
  const torusRightRef = useRef<THREE.Mesh | null>(null);
  const mentalGroupRef = useRef<THREE.Group | null>(null);
  const mentalNerveRef = useRef<THREE.Mesh | null>(null);
  const mentalGrooveRef = useRef<THREE.Mesh | null>(null);
  const sandwichGroupRef = useRef<THREE.Group | null>(null);
  const sandwichCapRef = useRef<THREE.Mesh | null>(null);
  const sandwichGraftRef = useRef<THREE.Mesh | null>(null);
  const sinusGroupRef = useRef<THREE.Group | null>(null);
  const trapDoorRef = useRef<THREE.Mesh | null>(null);
  const sinusGraftRef = useRef<THREE.Mesh | null>(null);

  const procDetails: Record<PreproProc, { title: string; summary: string }> = {
    tori_mand: {
      title: 'Bilateral Mandibular Lingual Tori Excision',
      summary: 'Bur groove parallel to medial surface -> gentle osteotome tap -> protect sublingual artery & Wharton’s duct.',
    },
    mental_trans: {
      title: 'Mental Nerve Transposition (Atrophic Mandible)',
      summary: 'Mental foramen sits near crest; cut buccal cortical groove inferiorly and secure repositioned nerve with gelfoam.',
    },
    sandwich: {
      title: 'Interpositional (Sandwich) Osteotomy Grafting',
      summary: 'Horizontal osteotomy between mental foramina; superior segment elevated and autogenous/HA graft interposed (98% implant success).',
    },
    sinus_lift: {
      title: 'Lateral Window Sinus Lift (Tatum)',
      summary: 'Trap-door osteotomy 3 mm above sinus floor -> elevate Schneiderian membrane -> pack graft between floor and membrane.',
    },
  };

  return (
    <ThreeStage
      title="Preprosthetic Tori, Nerve Transposition & Ridge Augmentation Lab"
      subtitle="Switch between surgical interventions and scrub the surgical step slider to inspect osteotomies, nerve repositioning, and graft placement."
      cameraPresets={PREPROSTH_CAM_2B}
      fallbackDescription="3D surgical workbench demonstrating mandibular tori excision, mental nerve inferior transposition, sandwich osteotomy grafting, and lateral sinus lift."
      stateDeps={[proc, stepProgress]}
      statusReadout={
        <div>
          <div className="font-semibold text-[#C9A24B]">{procDetails[proc].title}</div>
          <div className="text-[11px] text-[#E6E8EC] mt-1 leading-snug">{procDetails[proc].summary}</div>
          <div className="font-mono-tabular text-[11px] text-[#C9A24B] mt-1">
            Surgical Progress: {stepProgress}%
          </div>
        </div>
      }
      onBuildScene={({ scene, materials }) => {
        const { root: atrophicMand } = buildMandibleHalves(materials, {
          atrophic: true,
          translucent: false,
          includeTeeth: false,
        });
        scene.add(atrophicMand);

        // 1. Mandibular Lingual Tori (bilateral premolar)
        const toriG = new THREE.Group();
        const tGeo = new THREE.SphereGeometry(0.24, 16, 14);
        tGeo.scale(0.85, 0.72, 1.4);
        const tL = new THREE.Mesh(tGeo, materials.boneCortical);
        tL.position.set(-0.74, -0.34, 0.62);
        const tR = new THREE.Mesh(tGeo, materials.boneCortical);
        tR.position.set(0.74, -0.34, 0.62);
        toriG.add(tL, tR);
        scene.add(toriG);
        toriGroupRef.current = toriG;
        torusLeftRef.current = tL;
        torusRightRef.current = tR;

        // 2. Mental Nerve Transposition
        const mentalG = new THREE.Group();
        const grooveGeo = new THREE.BoxGeometry(0.14, 0.34, 0.12);
        const grooveMat = new THREE.MeshStandardMaterial({ color: 0xc9a24b, roughness: 0.4 });
        const groove = new THREE.Mesh(grooveGeo, grooveMat);
        groove.position.set(0.95, -0.52, 0.76);
        mentalG.add(groove);
        mentalGrooveRef.current = groove;

        const mnGeo = new THREE.SphereGeometry(0.085, 14, 14);
        const mn = new THREE.Mesh(mnGeo, materials.nerveActive);
        mn.position.set(0.95, -0.35, 0.78);
        mentalG.add(mn);
        mentalNerveRef.current = mn;
        scene.add(mentalG);
        mentalGroupRef.current = mentalG;

        // 3. Interpositional Sandwich Graft (anterior mandible between mental foramina)
        const sandG = new THREE.Group();
        const capGeo = new THREE.BoxGeometry(1.1, 0.22, 0.34);
        const cap = new THREE.Mesh(capGeo, materials.boneCortical);
        cap.position.set(0, -0.26, 1.24);
        const graftGeo = new THREE.BoxGeometry(1.06, 0.24, 0.3);
        const graft = new THREE.Mesh(graftGeo, materials.boneCancellous);
        graft.position.set(0, -0.34, 1.24);
        sandG.add(graft, cap);
        scene.add(sandG);
        sandwichGroupRef.current = sandG;
        sandwichCapRef.current = cap;
        sandwichGraftRef.current = graft;

        // 4. Lateral Sinus Lift
        const sinG = new THREE.Group();
        const wallGeo = new THREE.BoxGeometry(0.32, 0.75, 1.15);
        const wall = new THREE.Mesh(wallGeo, materials.boneCorticalTranslucent);
        wall.position.set(0.92, 0.55, 0.25);
        sinG.add(wall);

        const doorGeo = new THREE.BoxGeometry(0.06, 0.35, 0.58);
        const door = new THREE.Mesh(doorGeo, materials.boneCortical);
        door.position.set(1.09, 0.45, 0.25);
        sinG.add(door);
        trapDoorRef.current = door;

        const sgGeo = new THREE.SphereGeometry(0.28, 16, 14);
        sgGeo.scale(0.9, 0.65, 1.45);
        const sg = new THREE.Mesh(sgGeo, materials.boneCancellous);
        sg.position.set(0.88, 0.34, 0.25);
        sinG.add(sg);
        sinusGraftRef.current = sg;
        scene.add(sinG);
        sinusGroupRef.current = sinG;

        return {
          onUpdateState: () => {
            const st = stateRef.current;
            const t = st.stepProgress / 100;
            if (toriGroupRef.current) toriGroupRef.current.visible = st.proc === 'tori_mand';
            if (mentalGroupRef.current) mentalGroupRef.current.visible = st.proc === 'mental_trans';
            if (sandwichGroupRef.current) sandwichGroupRef.current.visible = st.proc === 'sandwich';
            if (sinusGroupRef.current) sinusGroupRef.current.visible = st.proc === 'sinus_lift';

            if (st.proc === 'tori_mand' && torusLeftRef.current && torusRightRef.current) {
              torusLeftRef.current.position.set(-0.74 + t * 0.42, -0.34 + t * 0.32, 0.62);
              torusRightRef.current.position.set(0.74 - t * 0.42, -0.34 + t * 0.32, 0.62);
              torusLeftRef.current.scale.setScalar(1 - t * 0.55);
              torusRightRef.current.scale.setScalar(1 - t * 0.55);
            }
            if (st.proc === 'mental_trans' && mentalNerveRef.current && mentalGrooveRef.current) {
              mentalGrooveRef.current.scale.y = 0.2 + t * 0.9;
              mentalNerveRef.current.position.y = -0.35 - t * 0.26;
            }
            if (st.proc === 'sandwich' && sandwichCapRef.current && sandwichGraftRef.current) {
              sandwichCapRef.current.position.y = -0.26 + t * 0.32;
              sandwichGraftRef.current.scale.y = Math.max(0.08, t * 1.15);
              sandwichGraftRef.current.position.y = -0.36 + t * 0.16;
            }
            if (st.proc === 'sinus_lift' && trapDoorRef.current && sinusGraftRef.current) {
              trapDoorRef.current.rotation.z = t * 1.15;
              trapDoorRef.current.position.set(1.09 - t * 0.16, 0.45 + t * 0.15, 0.25);
              sinusGraftRef.current.scale.y = Math.max(0.1, t);
            }
          },
        };
      }}
      controlsDock={
        <>
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                ['tori_mand', 'Mandibular Tori'],
                ['mental_trans', 'Mental Nerve'],
                ['sandwich', 'Sandwich Graft'],
                ['sinus_lift', 'Sinus Lift'],
              ] as [PreproProc, string][]
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setProc(k)}
                className={`px-2.5 py-1 rounded font-medium whitespace-nowrap ${
                  proc === k
                    ? 'bg-[#1B3A8C] text-white border border-[#C9A24B]'
                    : 'bg-[#132963] text-[#E6E8EC]'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
          <label className="flex items-center gap-2 whitespace-nowrap">
            <span className="text-[#E6E8EC]">Procedure Step ({stepProgress}%):</span>
            <input
              type="range"
              min={0}
              max={100}
              value={stepProgress}
              onChange={(e) => setStepProgress(Number(e.target.value))}
              className="pd-slider w-32"
            />
          </label>
        </>
      }
    />
  );
};
