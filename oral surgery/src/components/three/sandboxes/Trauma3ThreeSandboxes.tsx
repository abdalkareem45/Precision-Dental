import React, { useRef, useState } from 'react';
import * as THREE from 'three';
import { ThreeStage, CameraPreset } from '../ThreeStage';
import { buildAnatomicalTooth } from '../anatomyBuilders';

type DentalTraumaMode =
  | 'intact'
  | 'crown_complicated'
  | 'root_mid'
  | 'subluxation'
  | 'intrusive'
  | 'extrusive'
  | 'lateral'
  | 'avulsion';

const CAM_5A: CameraPreset[] = [
  { id: 'front', label: 'Labial View', position: [0, 0.55, 3.6], target: [0, 0.15, 0] },
  { id: 'sagittal', label: 'Sagittal Socket', position: [3.2, 0.45, 1.4], target: [0, 0.15, 0] },
  { id: 'occlusal', label: 'Incisal View', position: [0.3, 3.2, 1.6], target: [0, 0.25, 0] },
];

export const Trauma3ToothSocket3DSandbox: React.FC = () => {
  const [mode, setMode] = useState<DentalTraumaMode>('lateral');
  const [cutawayBone, setCutawayBone] = useState(true);

  const stateRef = useRef({ mode, cutawayBone });
  stateRef.current = { mode, cutawayBone };

  const centralGroupRef = useRef<THREE.Group | null>(null);
  const crownTopRef = useRef<THREE.Group | null>(null);
  const rootApexRef = useRef<THREE.Mesh | null>(null);
  const pulpDotRef = useRef<THREE.Mesh | null>(null);
  const labialPlateRef = useRef<THREE.Mesh | null>(null);
  const solidSocketRef = useRef<THREE.Mesh | null>(null);
  const transSocketRef = useRef<THREE.Mesh | null>(null);
  const pdlHemorrhageRef = useRef<THREE.Mesh | null>(null);

  const clinicalReadout: Record<
    DentalTraumaMode,
    { label: string; sound: string; management: string }
  > = {
    intact: {
      label: 'Intact Maxillary Incisor & PDL',
      sound: 'Percussion: Normal physiologic resonance',
      management: 'Baseline anatomy: enamel, dentin, vital pulp, intact lamina dura & labial cortical plate.',
    },
    crown_complicated: {
      label: 'Complicated Crown Fracture',
      sound: 'Percussion: Normal unless concurrent luxation',
      management: 'Pulp exposed: direct pulp cap / pulpotomy w/ Ca(OH)2 or MTA within 24h if small & immature; RCT if mature/delayed.',
    },
    root_mid: {
      label: 'Middle-Third Root Fracture',
      sound: 'Percussion: Tender; coronal fragment mobile',
      management: 'Reduce coronal segment and splint 4 wks (longer if cervical). Better prognosis than coronal third; heals via calcified bridge in 2–3 mo.',
    },
    subluxation: {
      label: 'Subluxation (PDL Injury)',
      sound: 'Percussion: DULL sound · Gingival sulcus bleeding',
      management: 'Tooth loosened in socket without displacement. Soft diet +/- non-rigid splint 7–10 days for comfort.',
    },
    intrusive: {
      label: 'Intrusive Luxation',
      sound: 'Percussion: HARD METALLIC RING (locked in bone)',
      management: 'Primary: extract if impinging permanent bud. Permanent: spontaneous eruption (open apex), ortho extrusion 3–4 wks, or surgical repositioning.',
    },
    extrusive: {
      label: 'Extrusive Luxation',
      sound: 'Percussion: DULL sound · Tooth elongated',
      management: 'Gentle axial repositioning under LA + non-rigid splint for 1–2 weeks.',
    },
    lateral: {
      label: 'Lateral Luxation + Alveolar Wall Fx',
      sound: 'Percussion: METALLIC RING if apex locked in plate',
      management: 'Disengage apex digitally from labial bone fracture, reposition into socket, stabilize 2–8 weeks depending on alveolar plate fracture.',
    },
    avulsion: {
      label: 'Complete Avulsion (Empty Socket)',
      sound: 'Extra-alveolar dry time < 30 min critical',
      management: 'Store in HBSS or Milk (3h PDL viability)—never water (hypotonic lysis). Replant gently & semi-rigid splint 7–10 days.',
    },
  };

  return (
    <ThreeStage
      title="Tooth & Alveolar Socket Trauma Physics 3D Lab"
      subtitle="Switch hard-tissue fractures and periodontal luxation vectors to inspect apex displacement, cortical plate fracture, and percussion acoustics."
      cameraPresets={CAM_5A}
      fallbackDescription="3D sagittal and labial view of the maxillary central incisor inside its alveolar socket showing crown fracture, mid-root fracture, intrusion, extrusion, lateral luxation, and avulsion."
      stateDeps={[mode, cutawayBone]}
      statusReadout={
        <div>
          <div className="font-semibold text-[#C9A24B]">{clinicalReadout[mode].label}</div>
          <div className="font-mono-tabular text-[11px] text-[#FAF8F3] mt-0.5">
            {clinicalReadout[mode].sound}
          </div>
          <div className="text-[11px] text-[#E6E8EC] mt-1 leading-snug">
            {clinicalReadout[mode].management}
          </div>
        </div>
      }
      onBuildScene={({ scene, materials }) => {
        // Adjacent lateral incisors for reference (left & right)
        [-0.78, 0.78].forEach((x) => {
          const adj = buildAnatomicalTooth(materials, {
            crownScale: [0.16, 0.44, 0.14],
            rootLength: 0.72,
          });
          adj.position.set(x, 0.16, 0);
          scene.add(adj);
        });

        // Alveolar bone block (solid vs translucent cutaway)
        const socketGeo = new THREE.BoxGeometry(2.35, 1.32, 0.88);
        const solidSocket = new THREE.Mesh(socketGeo, materials.boneCortical);
        solidSocket.position.set(0, -0.58, -0.02);
        scene.add(solidSocket);
        solidSocketRef.current = solidSocket;

        const transSocket = new THREE.Mesh(socketGeo, materials.boneCorticalTranslucent);
        transSocket.position.set(0, -0.58, -0.02);
        scene.add(transSocket);
        transSocketRef.current = transSocket;

        // Gingival collar
        const gingGeo = new THREE.BoxGeometry(2.42, 0.18, 0.94);
        const ging = new THREE.Mesh(gingGeo, materials.mucosa);
        ging.position.set(0, 0.06, -0.02);
        scene.add(ging);

        // Labial cortical plate fragment (fractures anteriorly in lateral luxation)
        const labialPlate = new THREE.Mesh(
          new THREE.BoxGeometry(0.46, 0.72, 0.1),
          materials.boneCortical
        );
        labialPlate.position.set(0, -0.45, 0.44);
        scene.add(labialPlate);
        labialPlateRef.current = labialPlate;

        // Blood/PDL clot inside socket
        const pdlHemorrhage = new THREE.Mesh(
          new THREE.CylinderGeometry(0.18, 0.1, 0.65, 14),
          materials.artery
        );
        pdlHemorrhage.position.set(0, -0.45, 0);
        scene.add(pdlHemorrhage);
        pdlHemorrhageRef.current = pdlHemorrhage;

        // Injured Central Incisor Assembly
        const centralGroup = new THREE.Group();
        scene.add(centralGroup);
        centralGroupRef.current = centralGroup;

        // Apical root segment (always stays in socket during mid-root fracture)
        const apexGeo = new THREE.ConeGeometry(0.13, 0.42, 16);
        apexGeo.rotateX(Math.PI);
        const rootApex = new THREE.Mesh(apexGeo, materials.dentin);
        rootApex.position.set(0, -0.64, 0);
        centralGroup.add(rootApex);
        rootApexRef.current = rootApex;

        // Coronal root + crown subgroup
        const crownTop = new THREE.Group();
        const midRootGeo = new THREE.CylinderGeometry(0.16, 0.13, 0.42, 16);
        const midRoot = new THREE.Mesh(midRootGeo, materials.dentin);
        midRoot.position.set(0, -0.22, 0);
        crownTop.add(midRoot);

        const crownTooth = buildAnatomicalTooth(materials, {
          crownScale: [0.22, 0.56, 0.16],
          rootLength: 0.05,
          showPulp: true,
          translucentCrown: false,
        });
        crownTooth.position.set(0, 0.02, 0);
        crownTop.add(crownTooth);

        // Exposed pinpoint red pulp horn for complicated crown fracture
        const pulpDot = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 12), materials.pulp);
        pulpDot.position.set(0.08, 0.48, 0.04);
        crownTop.add(pulpDot);
        pulpDotRef.current = pulpDot;

        centralGroup.add(crownTop);
        crownTopRef.current = crownTop;

        const update = () => {
          const { mode: m, cutawayBone: cut } = stateRef.current;
          if (solidSocketRef.current && transSocketRef.current) {
            solidSocketRef.current.visible = !cut;
            transSocketRef.current.visible = cut;
          }
          if (
            !centralGroupRef.current ||
            !crownTopRef.current ||
            !rootApexRef.current ||
            !pulpDotRef.current ||
            !labialPlateRef.current ||
            !pdlHemorrhageRef.current
          ) {
            return;
          }

          // Reset transforms
          centralGroupRef.current.visible = m !== 'avulsion';
          centralGroupRef.current.position.set(0, 0.16, 0);
          centralGroupRef.current.rotation.set(0, 0, 0);
          crownTopRef.current.position.set(0, 0, 0);
          crownTopRef.current.rotation.set(0, 0, 0);
          pulpDotRef.current.visible = m === 'crown_complicated';
          labialPlateRef.current.position.set(0, -0.45, 0.44);
          labialPlateRef.current.rotation.set(0, 0, 0);
          pdlHemorrhageRef.current.visible =
            m === 'avulsion' || m === 'subluxation' || m === 'extrusive' || m === 'lateral';

          if (m === 'crown_complicated') {
            crownTopRef.current.rotation.z = -0.05;
          } else if (m === 'root_mid') {
            crownTopRef.current.position.set(0, 0.1, 0.16);
            crownTopRef.current.rotation.x = 0.28;
          } else if (m === 'subluxation') {
            centralGroupRef.current.position.set(0, 0.22, 0.05);
            centralGroupRef.current.rotation.x = 0.08;
          } else if (m === 'intrusive') {
            centralGroupRef.current.position.set(0, -0.26, 0);
          } else if (m === 'extrusive') {
            centralGroupRef.current.position.set(0, 0.56, 0.06);
          } else if (m === 'lateral') {
            centralGroupRef.current.position.set(0, 0.22, 0.12);
            centralGroupRef.current.rotation.x = -0.34; // Crown palatal, apex labial!
            labialPlateRef.current.position.set(0, -0.46, 0.58);
            labialPlateRef.current.rotation.x = 0.28;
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
                ['intact', 'Intact'],
                ['crown_complicated', 'Crown + Pulp'],
                ['root_mid', 'Mid-Root Fx'],
                ['subluxation', 'Subluxation'],
                ['intrusive', 'Intrusive'],
                ['extrusive', 'Extrusive'],
                ['lateral', 'Lateral + Plate Fx'],
                ['avulsion', 'Avulsion'],
              ] as [DentalTraumaMode, string][]
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setMode(k)}
                className={`px-2 py-1 rounded text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                  mode === k
                    ? 'bg-[#C9A24B] text-[#0B1F4D]'
                    : 'bg-[#132963] text-[#E6E8EC] hover:bg-[#1B3A8C]'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
          <label className="inline-flex items-center gap-1.5 text-[11px] cursor-pointer whitespace-nowrap shrink-0">
            <input
              type="checkbox"
              checked={cutawayBone}
              onChange={(e) => setCutawayBone(e.target.checked)}
              className="accent-[#C9A24B]"
            />
            <span>Translucent Alveolar Bone</span>
          </label>
        </>
      }
    />
  );
};

type SplintClosureMode =
  | 'splint_composite'
  | 'splint_vacuum'
  | 'splint_archbar'
  | 'laceration_layers';

const CAM_5B: CameraPreset[] = [
  { id: 'front', label: 'Labial / Anterior', position: [0.4, 0.6, 3.8], target: [0, 0.1, 0] },
  { id: 'side', label: 'Cross-Section', position: [3.3, 0.5, 1.5], target: [0, 0.1, 0] },
];

export const Trauma3SplintClosure3DSandbox: React.FC = () => {
  const [mode, setMode] = useState<SplintClosureMode>('splint_composite');
  const [layerProgress, setLayerProgress] = useState(2); // 1=muscle, 2=mucosa, 3=skin

  const stateRef = useRef({ mode, layerProgress });
  stateRef.current = { mode, layerProgress };

  const teethSplintGroupRef = useRef<THREE.Group | null>(null);
  const compWireRef = useRef<THREE.Group | null>(null);
  const vacuumSplintRef = useRef<THREE.Mesh | null>(null);
  const archBarRef = useRef<THREE.Group | null>(null);
  const lacerationGroupRef = useRef<THREE.Group | null>(null);
  const sutureMuscleRef = useRef<THREE.Group | null>(null);
  const sutureMucosaRef = useRef<THREE.Group | null>(null);
  const sutureSkinRef = useRef<THREE.Group | null>(null);

  const descriptions: Record<SplintClosureMode, { title: string; text: string }> = {
    splint_composite: {
      title: 'Acid-Etch Wire & Composite Semi-Rigid Splint',
      text: 'Permits physiological mobility (prevents ankylosis); ideal 7–10 days for avulsion/subluxation without gingival impingement.',
    },
    splint_vacuum: {
      title: 'Vacuum-Formed Occlusal Splint',
      text: 'Covers occlusal/incisal surfaces when enamel bonding is limited (mixed dentition); also opens bite slightly.',
    },
    splint_archbar: {
      title: 'Erich Arch Bar (Rigid Caution)',
      text: 'Lecture pitfall: arch bars wire around cervical necks and tend to EXTRUDE lower anterior teeth when tightened.',
    },
    laceration_layers: {
      title: '5-Step Inside-Out Soft Tissue Closure',
      text: '1) Irrigate -> 2) Minimal debridement -> 3) Hemostasis -> 4) Close muscle (resorbable) then mucosa & skin -> 5) Remove sutures 4–6 days.',
    },
  };

  return (
    <ThreeStage
      title="Dentoalveolar Splints & Inside-Out Laceration Closure 3D Studio"
      subtitle="Compare semi-rigid acid-etch wire, vacuum splints, arch-bar extrusion risk, and stepwise deep-to-superficial lip laceration repair."
      cameraPresets={CAM_5B}
      fallbackDescription="3D comparison of semi-rigid composite wire splint, vacuum-formed occlusal splint, rigid arch bar, and 3-layer inside-out lip laceration suturing."
      stateDeps={[mode, layerProgress]}
      statusReadout={
        <div>
          <div className="font-semibold text-[#C9A24B]">{descriptions[mode].title}</div>
          <div className="text-[11px] text-[#E6E8EC] mt-1 leading-snug">
            {descriptions[mode].text}
          </div>
          {mode === 'laceration_layers' && (
            <div className="font-mono-tabular text-[11px] text-[#C9A24B] mt-1">
              Active Layer Closed: {layerProgress === 1 ? 'Deep Muscle (Resorbable)' : layerProgress === 2 ? 'Muscle + Oral Mucosa' : 'All 3 Layers (Muscle + Mucosa + Skin)'}
            </div>
          )}
        </div>
      }
      onBuildScene={({ scene, materials }) => {
        // Mode Group 1: Anterior Arch Splints
        const teethSplintGroup = new THREE.Group();
        const ging = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.6, 0.72), materials.mucosa);
        ging.position.set(0, -0.35, 0);
        teethSplintGroup.add(ging);

        const toothXs = [-1.1, -0.58, 0, 0.58, 1.1];
        toothXs.forEach((tx, idx) => {
          const t = buildAnatomicalTooth(materials, {
            crownScale: [0.19, 0.5, 0.15],
            rootLength: 0.42,
          });
          t.position.set(tx, idx === 2 ? 0.1 : 0.08, 0);
          teethSplintGroup.add(t);
        });

        // Etch-wire + composite pads
        const compWire = new THREE.Group();
        const wire = new THREE.Mesh(
          new THREE.CylinderGeometry(0.025, 0.025, 2.5, 10),
          materials.steelWire
        );
        wire.rotation.z = Math.PI / 2;
        wire.position.set(0, 0.34, 0.16);
        compWire.add(wire);
        toothXs.forEach((tx) => {
          const pad = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 12), materials.enamel);
          pad.scale.set(1.2, 0.85, 0.6);
          pad.position.set(tx, 0.34, 0.15);
          compWire.add(pad);
        });
        teethSplintGroup.add(compWire);
        compWireRef.current = compWire;

        // Vacuum-formed clear splint shell
        const vacGeo = new THREE.BoxGeometry(2.75, 0.62, 0.44);
        const vac = new THREE.Mesh(vacGeo, materials.acrylicSplint);
        vac.position.set(0, 0.34, 0);
        teethSplintGroup.add(vac);
        vacuumSplintRef.current = vac;

        // Erich Arch bar + cervical wires (note extrusive lower risk)
        const archBar = new THREE.Group();
        const bar = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.07, 0.04), materials.titanium);
        bar.position.set(0, 0.14, 0.18);
        archBar.add(bar);
        toothXs.forEach((tx) => {
          const lig = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.015, 8, 16), materials.steelWire);
          lig.rotation.x = Math.PI / 2;
          lig.position.set(tx, 0.08, 0.02);
          archBar.add(lig);
        });
        teethSplintGroup.add(archBar);
        archBarRef.current = archBar;

        scene.add(teethSplintGroup);
        teethSplintGroupRef.current = teethSplintGroup;

        // Mode Group 2: Layered Soft Tissue Laceration (Skin outer -> Muscle middle -> Mucosa inner)
        const lacGroup = new THREE.Group();
        const skinMat = new THREE.MeshStandardMaterial({ color: 0xe8b498, roughness: 0.65 });

        // Left & Right wound flaps separated cleanly along X=0
        [-1, 1].forEach((side) => {
          const mucosaBlock = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.35, 0.18), materials.mucosa);
          mucosaBlock.position.set(side * 0.62, 0.1, -0.26);
          lacGroup.add(mucosaBlock);

          const muscleBlock = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.35, 0.28), materials.muscle);
          muscleBlock.position.set(side * 0.62, 0.1, 0);
          lacGroup.add(muscleBlock);

          const skinBlock = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.35, 0.14), skinMat);
          skinBlock.position.set(side * 0.62, 0.1, 0.24);
          lacGroup.add(skinBlock);
        });

        const buildSutureRow = (zPos: number, mat: THREE.Material) => {
          const row = new THREE.Group();
          [-0.35, 0.05, 0.45].forEach((yPos) => {
            const loop = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.018, 8, 18), mat);
            loop.rotation.y = Math.PI / 2;
            loop.position.set(0, yPos, zPos);
            row.add(loop);
          });
          return row;
        };

        const sutMuscle = buildSutureRow(0, materials.nerveGold); // absorbable gold-dyed gut/vicryl
        const sutMucosa = buildSutureRow(-0.32, materials.vein); // mucosal silk/vicryl
        const sutSkin = buildSutureRow(0.32, materials.titanium); // fine monofilament skin
        lacGroup.add(sutMuscle, sutMucosa, sutSkin);
        sutureMuscleRef.current = sutMuscle;
        sutureMucosaRef.current = sutMucosa;
        sutureSkinRef.current = sutSkin;

        scene.add(lacGroup);
        lacerationGroupRef.current = lacGroup;

        const update = () => {
          const { mode: m, layerProgress: lp } = stateRef.current;
          const isLac = m === 'laceration_layers';
          if (teethSplintGroupRef.current) teethSplintGroupRef.current.visible = !isLac;
          if (lacerationGroupRef.current) lacerationGroupRef.current.visible = isLac;

          if (compWireRef.current) compWireRef.current.visible = m === 'splint_composite';
          if (vacuumSplintRef.current) vacuumSplintRef.current.visible = m === 'splint_vacuum';
          if (archBarRef.current) archBarRef.current.visible = m === 'splint_archbar';

          if (sutureMuscleRef.current && sutureMucosaRef.current && sutureSkinRef.current) {
            sutureMuscleRef.current.visible = lp >= 1;
            sutureMucosaRef.current.visible = lp >= 2;
            sutureSkinRef.current.visible = lp >= 3;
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
                ['splint_composite', 'Acid-Etch Wire'],
                ['splint_vacuum', 'Vacuum Splint'],
                ['splint_archbar', 'Arch Bar (Caution)'],
                ['laceration_layers', '5-Step Laceration'],
              ] as [SplintClosureMode, string][]
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setMode(k)}
                className={`px-2.5 py-1 rounded text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                  mode === k
                    ? 'bg-[#C9A24B] text-[#0B1F4D]'
                    : 'bg-[#132963] text-[#E6E8EC] hover:bg-[#1B3A8C]'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
          {mode === 'laceration_layers' && (
            <div className="flex items-center gap-2 ml-1">
              <span className="text-[11px] text-[#E6E8EC] whitespace-nowrap">Closure Step:</span>
              {[1, 2, 3].map((step) => (
                <button
                  key={step}
                  type="button"
                  onClick={() => setLayerProgress(step)}
                  className={`px-2 py-0.5 rounded text-[11px] font-mono-tabular whitespace-nowrap shrink-0 ${
                    layerProgress === step
                      ? 'bg-[#C9A24B] text-[#0B1F4D]'
                      : 'bg-[#132963] text-[#E6E8EC]'
                  }`}
                >
                  {step === 1 ? '1. Muscle' : step === 2 ? '2. +Mucosa' : '3. +Skin'}
                </button>
              ))}
            </div>
          )}
        </>
      }
    />
  );
};
