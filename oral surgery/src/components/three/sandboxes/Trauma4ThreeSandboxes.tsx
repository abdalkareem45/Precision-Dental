import React, { useRef, useState } from 'react';
import * as THREE from 'three';
import { ThreeStage, CameraPreset } from '../ThreeStage';
import { buildMidfaceSkeleton } from '../anatomyBuilders';

type LeFortLevel = 'none' | 'lefort1' | 'lefort2' | 'lefort3';

const CAM_6A: CameraPreset[] = [
  { id: 'threeq', label: '3/4 Midface', position: [2.8, 1.35, 3.6], target: [0, 0.65, 0.3] },
  { id: 'front', label: 'Buttress Front', position: [0, 1.0, 4.4], target: [0, 0.72, 0.2] },
  { id: 'lateral', label: 'Lateral Profile', position: [4.2, 0.9, 0.2], target: [0, 0.72, 0.3] },
];

export const Trauma4LeFort3DSandbox: React.FC = () => {
  const [level, setLevel] = useState<LeFortLevel>('lefort2');
  const [dishDisplacement, setDishDisplacement] = useState(35);
  const [showOrifPlates, setShowOrifPlates] = useState(true);
  const [showButtresses, setShowButtresses] = useState(true);

  const stateRef = useRef({ level, dishDisplacement, showOrifPlates, showButtresses });
  stateRef.current = { level, dishDisplacement, showOrifPlates, showButtresses };

  const mobileSegmentRef = useRef<THREE.Group | null>(null);
  const lf1LineRef = useRef<THREE.Mesh | null>(null);
  const lf2LineRef = useRef<THREE.Mesh | null>(null);
  const lf3LineRef = useRef<THREE.Mesh | null>(null);
  const buttressGroupRef = useRef<THREE.Group | null>(null);
  const orifGroupRef = useRef<THREE.Group | null>(null);

  const descriptions: Record<LeFortLevel, { label: string; route: string }> = {
    none: {
      label: 'Intact Midfacial Buttress Frame',
      route: '3 Vertical pillars (Nasomaxillary, Zygomaticomaxillary, Pterygomaxillary) & 3 Horizontal bars absorb mastication & impact.',
    },
    lefort1: {
      label: 'Le Fort I (Guerin / Low-Level Horizontal)',
      route: 'Above tooth apices -> piriform margin -> lateral sinus wall -> lower 1/3 pterygoid plates. Floating palate + Guerin palatal ecchymosis.',
    },
    lefort2: {
      label: 'Le Fort II (Pyramidal / Subzygomatic)',
      route: 'Nasofrontal suture -> lacrimal -> infraorbital rim/floor -> zygomaticomaxillary buttress -> halfway pterygoids. Step deformity + circumorbital ecchymosis.',
    },
    lefort3: {
      label: 'Le Fort III (Craniofacial Disjunction)',
      route: 'Frontonasal & frontomaxillary -> lamina papyracea -> IOF -> frontozygomatic suture + root of pterygoids + zygomatic arch. Dish-face + CSF rhinorrhea risk.',
    },
  };

  return (
    <ThreeStage
      title="Midfacial Buttresses & Le Fort I–III Disjunction 3D Studio"
      subtitle="Trace Le Fort I, II, and III osteological fracture trajectories, simulate posterior-inferior dish-face displacement, and place vertical buttress ORIF miniplates."
      cameraPresets={CAM_6A}
      fallbackDescription="3D midfacial skeleton showing vertical/horizontal buttresses, Le Fort I horizontal line, Le Fort II pyramidal line, Le Fort III craniofacial disjunction, and titanium miniplates."
      stateDeps={[level, dishDisplacement, showOrifPlates, showButtresses]}
      statusReadout={
        <div>
          <div className="font-semibold text-[#C9A24B]">{descriptions[level].label}</div>
          <div className="text-[11px] text-[#E6E8EC] mt-1 leading-snug">
            {descriptions[level].route}
          </div>
          <div className="font-mono-tabular text-[11px] text-[#C9A24B] mt-1">
            Posterior-Inferior Slide: {level === 'none' ? 0 : Math.round((dishDisplacement / 100) * 14)} mm
          </div>
        </div>
      }
      onBuildScene={({ scene, materials }) => {
        // Cranial base (immobile frontal + pterygoid root)
        const craniumBase = new THREE.Group();
        const skullCap = new THREE.Mesh(
          new THREE.SphereGeometry(1.18, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.45),
          materials.boneCortical
        );
        skullCap.position.set(0, 1.32, -0.05);
        craniumBase.add(skullCap);
        scene.add(craniumBase);

        // Mobile Midface Segment
        const mobileSeg = buildMidfaceSkeleton(materials, { translucent: false });
        scene.add(mobileSeg);
        mobileSegmentRef.current = mobileSeg;

        // Vertical Buttress Highlights (NM + ZM + PM)
        const buttressG = new THREE.Group();
        [-1, 1].forEach((side) => {
          const nm = new THREE.Mesh(
            new THREE.CylinderGeometry(0.055, 0.055, 1.12, 10),
            materials.nerveGold
          );
          nm.position.set(side * 0.3, 0.62, 1.18);
          buttressG.add(nm);

          const zm = new THREE.Mesh(
            new THREE.CylinderGeometry(0.06, 0.06, 0.88, 10),
            materials.nerveGold
          );
          zm.position.set(side * 0.92, 0.45, 0.72);
          zm.rotation.z = side * -0.18;
          buttressG.add(zm);
        });
        mobileSeg.add(buttressG);
        buttressGroupRef.current = buttressG;

        // Fracture level colored ribbons
        const lf1Line = new THREE.Mesh(
          new THREE.TorusGeometry(1.18, 0.032, 8, 36, Math.PI * 1.1),
          new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
        );
        lf1Line.rotation.x = Math.PI / 2;
        lf1Line.rotation.z = -Math.PI * 0.05;
        lf1Line.position.set(0, 0.25, 0.16);
        mobileSeg.add(lf1Line);
        lf1LineRef.current = lf1Line;

        const lf2Curve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(-1.12, 0.28, 0.22),
          new THREE.Vector3(-0.62, 0.72, 0.95),
          new THREE.Vector3(0, 1.24, 1.18),
          new THREE.Vector3(0.62, 0.72, 0.95),
          new THREE.Vector3(1.12, 0.28, 0.22),
        ]);
        const lf2Line = new THREE.Mesh(
          new THREE.TubeGeometry(lf2Curve, 28, 0.034, 8, false),
          new THREE.MeshBasicMaterial({ color: 0xf59e0b })
        );
        mobileSeg.add(lf2Line);
        lf2LineRef.current = lf2Line;

        const lf3Line = new THREE.Mesh(
          new THREE.TorusGeometry(1.24, 0.036, 8, 36, Math.PI * 1.15),
          new THREE.MeshBasicMaterial({ color: 0xef4444 })
        );
        lf3Line.rotation.x = Math.PI / 2;
        lf3Line.rotation.z = -Math.PI * 0.08;
        lf3Line.position.set(0, 1.24, 0.14);
        mobileSeg.add(lf3Line);
        lf3LineRef.current = lf3Line;

        // Titanium L-plates & FZ plates
        const orifG = new THREE.Group();
        [-1, 1].forEach((side) => {
          const lPlate = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.34, 0.04), materials.titanium);
          lPlate.position.set(side * 0.85, 0.32, 0.85);
          orifG.add(lPlate);

          const fzPlate = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.28, 0.04), materials.titanium);
          fzPlate.position.set(side * 0.94, 1.22, 0.88);
          orifG.add(fzPlate);
        });
        mobileSeg.add(orifG);
        orifGroupRef.current = orifG;

        const update = () => {
          const {
            level: lv,
            dishDisplacement: d,
            showOrifPlates: plates,
            showButtresses: butts,
          } = stateRef.current;

          if (buttressGroupRef.current) buttressGroupRef.current.visible = butts;
          if (orifGroupRef.current) orifGroupRef.current.visible = plates && lv !== 'none';
          if (lf1LineRef.current) lf1LineRef.current.visible = lv === 'lefort1';
          if (lf2LineRef.current) lf2LineRef.current.visible = lv === 'lefort2';
          if (lf3LineRef.current) lf3LineRef.current.visible = lv === 'lefort3';

          if (mobileSegmentRef.current) {
            if (lv === 'none') {
              mobileSegmentRef.current.position.set(0, 0, 0);
              mobileSegmentRef.current.rotation.set(0, 0, 0);
            } else {
              const frac = (plates ? 0.15 : 1) * (d / 100);
              mobileSegmentRef.current.position.set(0, -frac * 0.24, -frac * 0.32);
              mobileSegmentRef.current.rotation.x = frac * 0.14;
            }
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
                ['none', 'Intact'],
                ['lefort1', 'Le Fort I'],
                ['lefort2', 'Le Fort II'],
                ['lefort3', 'Le Fort III'],
              ] as [LeFortLevel, string][]
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setLevel(k)}
                className={`px-2.5 py-1 rounded text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                  level === k
                    ? 'bg-[#C9A24B] text-[#0B1F4D]'
                    : 'bg-[#132963] text-[#E6E8EC] hover:bg-[#1B3A8C]'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
          <label className="flex items-center gap-2 text-[11px] whitespace-nowrap">
            <span className="text-[#E6E8EC]">Dish Displacement</span>
            <input
              type="range"
              min={0}
              max={100}
              value={dishDisplacement}
              onChange={(e) => setDishDisplacement(Number(e.target.value))}
              className="pd-slider w-24"
            />
          </label>
          <label className="inline-flex items-center gap-1.5 text-[11px] cursor-pointer whitespace-nowrap shrink-0">
            <input
              type="checkbox"
              checked={showButtresses}
              onChange={(e) => setShowButtresses(e.target.checked)}
              className="accent-[#C9A24B]"
            />
            <span>Buttresses</span>
          </label>
          <label className="inline-flex items-center gap-1.5 text-[11px] cursor-pointer whitespace-nowrap shrink-0">
            <input
              type="checkbox"
              checked={showOrifPlates}
              onChange={(e) => setShowOrifPlates(e.target.checked)}
              className="accent-[#C9A24B]"
            />
            <span>ORIF Plates</span>
          </label>
        </>
      }
    />
  );
};

type OrbitZygomaScenario = 'normal' | 'zygo_v_arch' | 'blowout' | 'noe_telecanthus';

const CAM_6B: CameraPreset[] = [
  { id: 'threeq', label: '3/4 Orbit', position: [2.2, 1.35, 3.6], target: [0.3, 0.85, 0.5] },
  { id: 'sagittal', label: 'Orbital Floor Cutaway', position: [3.6, 0.9, 1.1], target: [0.55, 0.85, 0.65] },
  { id: 'front', label: 'Intercanthal Front', position: [0, 1.15, 4.1], target: [0, 1.0, 0.6] },
];

export const Trauma4OrbitZygoma3DSandbox: React.FC = () => {
  const [scenario, setScenario] = useState<OrbitZygomaScenario>('blowout');
  const [elevateGillies, setElevateGillies] = useState(false);

  const stateRef = useRef({ scenario, elevateGillies });
  stateRef.current = { scenario, elevateGillies };

  const zygoArchRef = useRef<THREE.Mesh | null>(null);
  const gilliesElevatorRef = useRef<THREE.Mesh | null>(null);
  const globeRef = useRef<THREE.Mesh | null>(null);
  const herniatedFatRef = useRef<THREE.Mesh | null>(null);
  const orbitalFloorRef = useRef<THREE.Mesh | null>(null);
  const canthalTendonRef = useRef<THREE.Mesh | null>(null);
  const canthopexyWireRef = useRef<THREE.Mesh | null>(null);

  const readouts: Record<OrbitZygomaScenario, { title: string; detail: string }> = {
    normal: {
      title: 'Normal Orbital Cone (30 mL) & Zygomatic Arch',
      detail: '6.5 mL globe suspended by Whitnall’s tubercle & Lockwood’s ligament; medial canthal distance <= 35 mm.',
    },
    zygo_v_arch: {
      title: 'Zygomatic Arch V-Type In-Fracture & Coronoid Trismus',
      detail: 'In-fractured arch impinges on coronoid process -> trismus. Elevate via Gillies temporal approach deep to deep temporal fascia, superficial to temporalis.',
    },
    blowout: {
      title: 'Orbital Floor Blow-Out & Hanging Drop Herniation',
      detail: 'Hydraulic / buckling force fractures thin posteromedial floor -> inferior rectus + fat herniate into sinus -> enophthalmos (>2 mm) & diplopia (+ forced duction).',
    },
    noe_telecanthus: {
      title: 'NOE Fracture & Telecanthus (>35 mm)',
      detail: 'Medial canthal central fragment drifts laterally causing blunting/telecanthus; stabilize via transnasal canthopexy wire.',
    },
  };

  return (
    <ThreeStage
      title="Zygomatic Arch, Orbital Blow-Out & NOE Telecanthus 3D Simulator"
      subtitle="Inspect Gillies elevator reduction beneath the V-fractured arch, inferior rectus orbital floor herniation, and transnasal canthopexy."
      cameraPresets={CAM_6B}
      fallbackDescription="3D orbital skeleton and globe illustrating V-type zygomatic arch depression with Gillies elevator, orbital floor blow-out herniation, and NOE medial canthal telecanthus."
      stateDeps={[scenario, elevateGillies]}
      statusReadout={
        <div>
          <div className="font-semibold text-[#C9A24B]">{readouts[scenario].title}</div>
          <div className="text-[11px] text-[#E6E8EC] mt-1 leading-snug">
            {readouts[scenario].detail}
          </div>
          <div className="font-mono-tabular text-[11px] text-[#C9A24B] mt-1">
            {scenario === 'noe_telecanthus'
              ? `Intercanthal Distance: ${elevateGillies ? '31 mm (Restored)' : '41 mm (>35 mm Telecanthus)'}`
              : scenario === 'blowout'
              ? `Enophthalmos: ${elevateGillies ? '0.5 mm (Floor Mesh)' : '3.2 mm (>2 mm Indicated)'}`
              : scenario === 'zygo_v_arch'
              ? `Mouth Opening: ${elevateGillies ? '42 mm (Cleared)' : '18 mm (Coronoid Impinged)'}`
              : 'Globe Projection & Intercanthal Normal'}
          </div>
        </div>
      }
      onBuildScene={({ scene, materials }) => {
        const midface = buildMidfaceSkeleton(materials, { translucent: false });
        scene.add(midface);

        // Right Eye Globe (6.5 mL) + Iris
        const globeGroup = new THREE.Group();
        const globe = new THREE.Mesh(
          new THREE.SphereGeometry(0.24, 20, 20),
          materials.enamel
        );
        const iris = new THREE.Mesh(
          new THREE.CylinderGeometry(0.09, 0.09, 0.03, 16),
          materials.vein
        );
        iris.rotation.x = Math.PI / 2;
        iris.position.set(0, 0, 0.23);
        globeGroup.add(globe, iris);
        globeGroup.position.set(0.58, 1.05, 0.96);
        scene.add(globeGroup);
        globeRef.current = globe;

        // Left Eye static globe for symmetry comparison
        const leftGlobe = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 16), materials.enamel);
        leftGlobe.position.set(-0.58, 1.05, 0.96);
        scene.add(leftGlobe);

        // Right Orbital Floor thin plate + Herniated Fat/Muscle
        const floorPlate = new THREE.Mesh(
          new THREE.BoxGeometry(0.42, 0.04, 0.55),
          materials.titanium
        );
        floorPlate.position.set(0.62, 0.78, 0.65);
        scene.add(floorPlate);
        orbitalFloorRef.current = floorPlate;

        const herniatedFat = new THREE.Mesh(
          new THREE.SphereGeometry(0.18, 14, 14),
          materials.keratinMatter
        );
        herniatedFat.scale.set(1.1, 1.35, 1.2);
        herniatedFat.position.set(0.62, 0.62, 0.65);
        scene.add(herniatedFat);
        herniatedFatRef.current = herniatedFat;

        // Interactive Right Zygomatic Arch V-fragment + Gillies Elevator
        const archFrac = new THREE.Mesh(
          new THREE.BoxGeometry(0.12, 0.14, 0.86),
          materials.boneCortical
        );
        archFrac.position.set(1.42, 0.68, -0.1);
        scene.add(archFrac);
        zygoArchRef.current = archFrac;

        const elevator = new THREE.Mesh(
          new THREE.CylinderGeometry(0.035, 0.025, 1.55, 12),
          materials.steelWire
        );
        elevator.rotation.z = -0.35;
        elevator.position.set(1.26, 1.18, -0.1);
        scene.add(elevator);
        gilliesElevatorRef.current = elevator;

        // Right Medial Canthal Fragment & Transnasal Wire
        const canthalFrag = new THREE.Mesh(
          new THREE.BoxGeometry(0.16, 0.22, 0.14),
          materials.boneCortical
        );
        canthalFrag.position.set(0.28, 1.04, 1.1);
        scene.add(canthalFrag);
        canthalTendonRef.current = canthalFrag;

        const transWire = new THREE.Mesh(
          new THREE.CylinderGeometry(0.015, 0.015, 0.68, 8),
          materials.steelWire
        );
        transWire.rotation.z = Math.PI / 2;
        transWire.position.set(0, 1.04, 1.08);
        scene.add(transWire);
        canthopexyWireRef.current = transWire;

        const update = () => {
          const { scenario: sc, elevateGillies: fixed } = stateRef.current;

          if (
            !zygoArchRef.current ||
            !gilliesElevatorRef.current ||
            !globeRef.current ||
            !herniatedFatRef.current ||
            !orbitalFloorRef.current ||
            !canthalTendonRef.current ||
            !canthopexyWireRef.current
          ) {
            return;
          }

          zygoArchRef.current.position.set(sc === 'zygo_v_arch' && !fixed ? 1.12 : 1.44, 0.68, -0.1);
          gilliesElevatorRef.current.visible = sc === 'zygo_v_arch';

          globeRef.current.parent?.position.set(
            0.58,
            sc === 'blowout' && !fixed ? 0.94 : 1.05,
            sc === 'blowout' && !fixed ? 0.78 : 0.96
          );
          herniatedFatRef.current.visible = sc === 'blowout' && !fixed;
          orbitalFloorRef.current.visible = sc === 'blowout' && fixed;

          canthalTendonRef.current.position.set(
            sc === 'noe_telecanthus' && !fixed ? 0.44 : 0.26,
            1.04,
            1.1
          );
          canthopexyWireRef.current.visible = sc === 'noe_telecanthus' && fixed;
        };

        update();
        return { onUpdateState: update };
      }}
      controlsDock={
        <>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ['normal', 'Normal Orbit'],
                ['zygo_v_arch', 'Zygomatic V-Arch'],
                ['blowout', 'Orbital Blow-Out'],
                ['noe_telecanthus', 'NOE Telecanthus'],
              ] as [OrbitZygomaScenario, string][]
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setScenario(k)}
                className={`px-2.5 py-1 rounded text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                  scenario === k
                    ? 'bg-[#C9A24B] text-[#0B1F4D]'
                    : 'bg-[#132963] text-[#E6E8EC] hover:bg-[#1B3A8C]'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
          {scenario !== 'normal' && (
            <button
              type="button"
              onClick={() => setElevateGillies((v) => !v)}
              className={`px-3 py-1 rounded text-[11px] font-semibold whitespace-nowrap shrink-0 transition-colors ${
                elevateGillies
                  ? 'bg-emerald-500 text-[#0B1F4D]'
                  : 'bg-[#1B3A8C] text-[#FAF8F3] border border-[#C9A24B]/60'
              }`}
            >
              {elevateGillies
                ? 'Surgical Repair Applied (Reset)'
                : scenario === 'zygo_v_arch'
                ? 'Apply Gillies Elevation'
                : scenario === 'blowout'
                ? 'Reconstruct Floor Mesh'
                : 'Apply Transnasal Canthopexy'}
            </button>
          )}
        </>
      }
    />
  );
};
