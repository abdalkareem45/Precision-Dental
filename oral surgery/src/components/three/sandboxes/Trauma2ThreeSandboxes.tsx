import React, { useRef, useState } from 'react';
import * as THREE from 'three';
import { ThreeStage, CameraPreset } from '../ThreeStage';
import { buildMandibleHalves } from '../anatomyBuilders';

type MandVectorScenario =
  | 'guardsman'
  | 'angle_horiz_fav'
  | 'angle_horiz_unfav'
  | 'angle_vert_unfav';

const MAND_CAM_4A: CameraPreset[] = [
  { id: 'threeq', label: '3/4 Mandible', position: [3.2, 1.3, 3.4], target: [0, -0.1, 0.2] },
  { id: 'lateral', label: 'Horizontal Favorableness', position: [4.2, 0.2, 0], target: [0.8, 0, -0.4] },
  { id: 'superior', label: 'Vertical Favorableness (Top)', position: [0, 4.2, 0.4], target: [0.4, -0.2, 0] },
];

export const Trauma2Biomechanics3DSandbox: React.FC = () => {
  const [scenario, setScenario] = useState<MandVectorScenario>('angle_horiz_unfav');
  const [musclePull, setMusclePull] = useState(65);

  const stateRef = useRef({ scenario, musclePull });
  stateRef.current = { scenario, musclePull };

  const leftSegRef = useRef<THREE.Group | null>(null);
  const rightSegRef = useRef<THREE.Group | null>(null);
  const fracturePlaneRef = useRef<THREE.Mesh | null>(null);
  const indirectFractureRef = useRef<THREE.Group | null>(null);
  const pullArrowRef = useRef<THREE.Mesh | null>(null);

  const info: Record<MandVectorScenario, { title: string; mech: string }> = {
    guardsman: {
      title: 'Direct Symphyseal + Indirect Bilateral Subcondylar (Guardsman’s)',
      mech: 'Direct blow to chin compresses buccal symphysis; force travels posteriorly causing indirect bilateral subcondylar fractures -> posterior contact & anterior open bite.',
    },
    angle_horiz_fav: {
      title: 'Horizontally Favorable Angle Fracture',
      mech: 'Fracture runs downward and forward (inferiorly-anteriorly). Upward pull of masseter & temporalis locks proximal fragment against distal fragment.',
    },
    angle_horiz_unfav: {
      title: 'Horizontally Unfavorable Angle Fracture',
      mech: 'Fracture runs downward and backward. Masseter & temporalis pull proximal fragment superiorly & out of reduction.',
    },
    angle_vert_unfav: {
      title: 'Vertically Unfavorable Angle Fracture',
      mech: 'Beveled from lingual anterior to buccal posterior: medial pterygoid pulls proximal segment medially toward midline.',
    },
  };

  return (
    <ThreeStage
      title="Mandibular Direct/Indirect Vectors & Angle Favorableness 3D Lab"
      subtitle="Inspect cortical compression/tension, Guardsman’s indirect subcondylar pattern, and horizontal vs. vertical muscle-pull displacement."
      cameraPresets={MAND_CAM_4A}
      fallbackDescription="3D mandible showing symphyseal/angle fracture lines, inferior alveolar nerve, masseter/temporalis upward vectors, and medial pterygoid inward displacement."
      stateDeps={[scenario, musclePull]}
      statusReadout={
        <div>
          <div className="font-semibold text-[#C9A24B]">{info[scenario].title}</div>
          <div className="text-[11px] text-[#E6E8EC] mt-1 leading-snug">{info[scenario].mech}</div>
          <div className="font-mono-tabular text-[11px] text-[#C9A24B] mt-1">
            Muscle Pull Force: {musclePull}%
          </div>
        </div>
      }
      onBuildScene={({ scene, materials }) => {
        const { root, leftSegment, rightSegment } = buildMandibleHalves(materials, {
          translucent: false,
          includeTeeth: true,
        });
        scene.add(root);
        leftSegRef.current = leftSegment;
        rightSegRef.current = rightSegment;

        // Angle fracture plane indicator (right side)
        const fracGeo = new THREE.BoxGeometry(0.55, 0.72, 0.04);
        const fracMat = new THREE.MeshBasicMaterial({
          color: 0xef4444,
          transparent: true,
          opacity: 0.72,
        });
        const fracPlane = new THREE.Mesh(fracGeo, fracMat);
        fracPlane.position.set(1.36, -0.3, -0.68);
        scene.add(fracPlane);
        fracturePlaneRef.current = fracPlane;

        // Indirect bilateral subcondylar markers
        const indG = new THREE.Group();
        [-1.44, 1.44].forEach((sx) => {
          const ring = new THREE.Mesh(
            new THREE.TorusGeometry(0.16, 0.032, 8, 20),
            new THREE.MeshBasicMaterial({ color: 0xf59e0b })
          );
          ring.rotation.x = Math.PI / 2;
          ring.position.set(sx, 0.84, -1.08);
          indG.add(ring);
        });
        // Symphysis midline red marker
        const symphMarker = new THREE.Mesh(
          new THREE.BoxGeometry(0.05, 0.56, 0.42),
          new THREE.MeshBasicMaterial({ color: 0xef4444 })
        );
        symphMarker.position.set(0, -0.46, 1.38);
        indG.add(symphMarker);
        scene.add(indG);
        indirectFractureRef.current = indG;

        // Muscle vector indicator cone
        const arrowGeo = new THREE.ConeGeometry(0.12, 0.48, 12);
        const arrowMat = new THREE.MeshStandardMaterial({
          color: 0xef4444,
          emissive: 0x7f1d1d,
          emissiveIntensity: 0.4,
        });
        const arrow = new THREE.Mesh(arrowGeo, arrowMat);
        arrow.position.set(1.58, 0.35, -0.82);
        scene.add(arrow);
        pullArrowRef.current = arrow;

        return {
          onUpdateState: () => {
            const st = stateRef.current;
            const p = st.musclePull / 100;

            if (leftSegRef.current && rightSegRef.current) {
              leftSegRef.current.position.set(0, 0, 0);
              leftSegRef.current.rotation.set(0, 0, 0);
              rightSegRef.current.position.set(0, 0, 0);
              rightSegRef.current.rotation.set(0, 0, 0);

              if (st.scenario === 'guardsman') {
                leftSegRef.current.rotation.x = -p * 0.14;
                rightSegRef.current.rotation.x = -p * 0.14;
                leftSegRef.current.position.x = -p * 0.06;
                rightSegRef.current.position.x = p * 0.06;
              } else if (st.scenario === 'angle_horiz_fav') {
                // Favorable resists upward pull
                rightSegRef.current.position.y = p * 0.03;
              } else if (st.scenario === 'angle_horiz_unfav') {
                rightSegRef.current.position.y = p * 0.32;
                rightSegRef.current.rotation.x = p * 0.18;
              } else if (st.scenario === 'angle_vert_unfav') {
                rightSegRef.current.position.x = -p * 0.28;
                rightSegRef.current.rotation.y = p * 0.18;
              }
            }

            if (fracturePlaneRef.current) {
              fracturePlaneRef.current.visible = st.scenario !== 'guardsman';
              if (st.scenario === 'angle_horiz_fav') {
                fracturePlaneRef.current.rotation.set(0.45, 0, 0);
              } else if (st.scenario === 'angle_horiz_unfav') {
                fracturePlaneRef.current.rotation.set(-0.48, 0, 0);
              } else if (st.scenario === 'angle_vert_unfav') {
                fracturePlaneRef.current.rotation.set(0, 0.55, 0);
              }
            }
            if (indirectFractureRef.current) {
              indirectFractureRef.current.visible = st.scenario === 'guardsman';
            }
            if (pullArrowRef.current) {
              pullArrowRef.current.visible = st.scenario !== 'guardsman';
              if (st.scenario === 'angle_vert_unfav') {
                pullArrowRef.current.rotation.z = Math.PI / 2;
                pullArrowRef.current.position.set(0.92, -0.35, -0.82);
              } else {
                pullArrowRef.current.rotation.z = 0;
                pullArrowRef.current.position.set(1.58, 0.35, -0.82);
              }
            }
          },
        };
      }}
      controlsDock={
        <>
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                ['guardsman', 'Guardsman’s (Sym + Condyle)'],
                ['angle_horiz_fav', 'Horiz. Favorable'],
                ['angle_horiz_unfav', 'Horiz. Unfavorable'],
                ['angle_vert_unfav', 'Vert. Unfavorable'],
              ] as [MandVectorScenario, string][]
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setScenario(k)}
                className={`px-2.5 py-1 rounded font-medium whitespace-nowrap ${
                  scenario === k
                    ? 'bg-[#1B3A8C] text-white border border-[#C9A24B]'
                    : 'bg-[#132963] text-[#E6E8EC]'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
          <label className="flex items-center gap-2 whitespace-nowrap">
            <span className="text-[#E6E8EC]">Muscle Pull ({musclePull}%):</span>
            <input
              type="range"
              min={0}
              max={100}
              value={musclePull}
              onChange={(e) => setMusclePull(Number(e.target.value))}
              className="pd-slider w-28"
            />
          </label>
        </>
      }
    />
  );
};

type FixationMethod = 'champy_mini' | '3d_plate' | 'recon_bicortical' | 'lag_screw' | 'arch_bar';

const MAND_CAM_4B: CameraPreset[] = [
  { id: 'front', label: 'Symphysis / Body', position: [2.2, 0.6, 3.6], target: [0.3, -0.3, 0.7] },
  { id: 'condyle', label: 'Condylar Line A', position: [3.6, 0.9, -0.9], target: [1.3, 0.4, -1.0] },
];

export const Trauma2Osteosynthesis3DSandbox: React.FC = () => {
  const [method, setMethod] = useState<FixationMethod>('champy_mini');
  const [showLineA, setShowLineA] = useState(true);

  const stateRef = useRef({ method, showLineA });
  stateRef.current = { method, showLineA };

  const champyRef = useRef<THREE.Group | null>(null);
  const plate3dRef = useRef<THREE.Group | null>(null);
  const reconRef = useRef<THREE.Group | null>(null);
  const lagRef = useRef<THREE.Group | null>(null);
  const archBarRef = useRef<THREE.Group | null>(null);
  const lineAGroupRef = useRef<THREE.Group | null>(null);

  const methodInfo: Record<FixationMethod, { title: string; spec: string }> = {
    champy_mini: {
      title: 'Champy Miniplates (2 mm Monocortical Screws)',
      spec: 'Load-sharing semi-rigid fixation along superior tension/torsion lines; avoids inferior alveolar nerve & root apices.',
    },
    '3d_plate': {
      title: 'Three-Dimensional Quadrangle Titanium Miniplate',
      spec: 'Geometrically stable quadrangle configuration fixed with monocortical self-cutting screws.',
    },
    recon_bicortical: {
      title: 'Non-Compression Rigid Plate (Bicortical Load-Bearing)',
      spec: 'Placed at inferior border via extraoral approach for infected, severely comminuted, or continuity-defect fractures.',
    },
    lag_screw: {
      title: 'Compression Lag Screws (Oblique Symphyseal / Parasymphyseal)',
      spec: 'Placed perpendicular to oblique fracture; oversized proximal glide hole engages only distal cortex.',
    },
    arch_bar: {
      title: 'Closed IMF — Erich Arch Bar & Tie Wires',
      spec: 'Tooth-borne indirect fixation placing standing teeth into normal occlusion (3 weeks base healing).',
    },
  };

  return (
    <ThreeStage
      title="Mandibular Osteosynthesis (ORIF), Closed IMF & Condylar Line A Studio"
      subtitle="Compare load-sharing monocortical miniplates, bicortical load-bearing plates, lag screws, arch bars, and Line A condylar fracture levels."
      cameraPresets={MAND_CAM_4B}
      fallbackDescription="3D mandible displaying Champy miniplate, 3D quadrangle plate, inferior border reconstruction plate, symphyseal lag screws, arch bar, and condylar Line A."
      stateDeps={[method, showLineA]}
      statusReadout={
        <div>
          <div className="font-semibold text-[#C9A24B]">{methodInfo[method].title}</div>
          <div className="text-[11px] text-[#E6E8EC] mt-1 leading-snug">{methodInfo[method].spec}</div>
          {showLineA && (
            <div className="text-[11px] text-sky-300 mt-1 pt-1 border-t border-white/15">
              Line A: Perpendicular through sigmoid notch to ramus tangent (Neck &gt;50% above; Base &gt;50% below).
            </div>
          )}
        </div>
      }
      onBuildScene={({ scene, materials }) => {
        const { root } = buildMandibleHalves(materials, { translucent: true, includeTeeth: true });
        scene.add(root);

        // 1. Champy miniplate on body/angle tension zone
        const cG = new THREE.Group();
        const bar = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 0.72), materials.titanium);
        bar.position.set(1.26, -0.3, 0.25);
        bar.rotation.y = 0.24;
        cG.add(bar);
        [-0.26, -0.1, 0.1, 0.26].forEach((dz) => {
          const scr = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.02, 0.12, 10), materials.steelWire);
          scr.rotation.z = Math.PI / 2;
          scr.position.set(1.22, -0.3, 0.25 + dz);
          cG.add(scr);
        });
        scene.add(cG);
        champyRef.current = cG;

        // 2. 3D Quadrangle Plate
        const qG = new THREE.Group();
        const qFrame = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.025, 8, 4), materials.titanium);
        qFrame.rotation.y = Math.PI / 2;
        qFrame.rotation.x = Math.PI / 4;
        qFrame.position.set(1.18, -0.42, 0.52);
        qG.add(qFrame);
        scene.add(qG);
        plate3dRef.current = qG;

        // 3. Load-bearing bicortical reconstruction plate at inferior border
        const rG = new THREE.Group();
        const rCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(0.45, -0.76, 1.24),
          new THREE.Vector3(1.06, -0.74, 0.65),
          new THREE.Vector3(1.4, -0.66, -0.25),
        ]);
        const rPlate = new THREE.Mesh(new THREE.TubeGeometry(rCurve, 20, 0.048, 8, false), materials.titanium);
        rG.add(rPlate);
        [0.15, 0.35, 0.65, 0.85].forEach((t) => {
          const p = rCurve.getPoint(t);
          const biScrew = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.024, 0.42, 10), materials.steelWire);
          biScrew.rotation.z = Math.PI / 2;
          biScrew.position.set(p.x - 0.12, p.y, p.z);
          rG.add(biScrew);
        });
        scene.add(rG);
        reconRef.current = rG;

        // 4. Compression Lag Screws across oblique symphysis
        const lG = new THREE.Group();
        [-0.38, -0.56].forEach((ly) => {
          const ls = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.02, 0.68, 12), materials.steelWire);
          ls.rotation.z = Math.PI / 2;
          ls.rotation.y = 0.25;
          ls.position.set(0.05, ly, 1.36);
          lG.add(ls);
        });
        scene.add(lG);
        lagRef.current = lG;

        // 5. Arch bar along facial dentition
        const aG = new THREE.Group();
        const archCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(-1.25, -0.18, 0.2),
          new THREE.Vector3(-0.78, -0.18, 1.15),
          new THREE.Vector3(0, -0.18, 1.54),
          new THREE.Vector3(0.78, -0.18, 1.15),
          new THREE.Vector3(1.25, -0.18, 0.2),
        ]);
        const archMesh = new THREE.Mesh(new THREE.TubeGeometry(archCurve, 24, 0.026, 8, false), materials.steelWire);
        aG.add(archMesh);
        scene.add(aG);
        archBarRef.current = aG;

        // Condylar Line A + Ramus Tangent overlay (right side)
        const laG = new THREE.Group();
        const tangentPts = [
          new THREE.Vector3(1.48, -0.35, -0.92),
          new THREE.Vector3(1.48, 1.15, -1.2),
        ];
        const tanLine = new THREE.Line(
          new THREE.BufferGeometry().setFromPoints(tangentPts),
          new THREE.LineBasicMaterial({ color: 0x38bdf8 })
        );
        const lineAPts = [
          new THREE.Vector3(1.48, 0.72, -0.62),
          new THREE.Vector3(1.48, 0.62, -1.25),
        ];
        const lineA = new THREE.Line(
          new THREE.BufferGeometry().setFromPoints(lineAPts),
          new THREE.LineBasicMaterial({ color: 0xc9a24b })
        );
        laG.add(tanLine, lineA);
        scene.add(laG);
        lineAGroupRef.current = laG;

        return {
          onUpdateState: () => {
            const st = stateRef.current;
            if (champyRef.current) champyRef.current.visible = st.method === 'champy_mini';
            if (plate3dRef.current) plate3dRef.current.visible = st.method === '3d_plate';
            if (reconRef.current) reconRef.current.visible = st.method === 'recon_bicortical';
            if (lagRef.current) lagRef.current.visible = st.method === 'lag_screw';
            if (archBarRef.current) archBarRef.current.visible = st.method === 'arch_bar';
            if (lineAGroupRef.current) lineAGroupRef.current.visible = st.showLineA;
          },
        };
      }}
      controlsDock={
        <>
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                ['champy_mini', 'Champy Miniplate'],
                ['3d_plate', '3D Quadrangle'],
                ['recon_bicortical', 'Load-Bearing Recon'],
                ['lag_screw', 'Lag Screws'],
                ['arch_bar', 'Arch Bar (IMF)'],
              ] as [FixationMethod, string][]
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setMethod(k)}
                className={`px-2.5 py-1 rounded font-medium whitespace-nowrap ${
                  method === k
                    ? 'bg-[#1B3A8C] text-white border border-[#C9A24B]'
                    : 'bg-[#132963] text-[#E6E8EC]'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setShowLineA((v) => !v)}
            className={`px-2.5 py-1 rounded font-medium whitespace-nowrap ${
              showLineA ? 'bg-[#C9A24B] text-[#0B1F4D]' : 'bg-[#132963] text-[#E6E8EC]'
            }`}
          >
            {showLineA ? 'Condylar Line A: Shown' : 'Show Condylar Line A'}
          </button>
        </>
      }
    />
  );
};
