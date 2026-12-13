import React, { useRef, useState } from 'react';
import * as THREE from 'three';
import { ThreeSandboxViewport, CameraPreset } from '../../components/three/ThreeSandboxViewport';
import { createBoneTrabecularTexture } from '../../components/three/proceduralTextures';

type TmjCondition = 'normal' | 'addwr' | 'addwor' | 'djd5' | 'dislocation';

interface Props {
  isDark: boolean;
}

const TMJ_NOTES: Record<TmjCondition, { tag: string; title: string; detail: string }> = {
  normal: {
    tag: 'Normal TMJ Kinematics (0–45 mm)',
    title: 'Hinge Rotation + Anterior Translation',
    detail: 'Condyle rotates on a hinge axis then translates anteriorly toward the articular eminence while remaining seated on the thin intermediate zone of the biconcave disk.',
  },
  addwr: {
    tag: 'Wilkes Stage I–II · Internal Derangement',
    title: 'Anterior Disk Displacement with Reduction',
    detail: 'Disk is anteromedial when closed; during opening the condyle snaps over the posterior band (opening click) and slips back during closing (reciprocal click).',
  },
  addwor: {
    tag: 'Wilkes Stage III · Closed Lock',
    title: 'Anterior Disk Displacement without Reduction',
    detail: 'Disk stays displaced/adhered anteriorly; condyle cannot translate over posterior band, causing restricted opening, no click, and deviation to affected side.',
  },
  djd5: {
    tag: 'Wilkes Stage IV–V · Degenerative Joint Disease',
    title: 'Osteoarthritis & Disk Perforation (Stage V)',
    detail: 'Articular flattening, subchondral erosions, anterior osteophytes, crepitus, and perforation of disk/posterior attachment separating Stage IV from Stage V.',
  },
  dislocation: {
    tag: 'Chronic Recurrent Dislocation (Open Lock)',
    title: 'Condyle Locked Anterior to Articular Eminence',
    detail: 'Hypermobility locks condyle in front of eminence with muscle spasm. Reduce with downward posterior tooth pressure + upward chin pressure + posterior glide.',
  },
};

const PRESETS: CameraPreset[] = [
  { id: 'sagittal', label: 'Sagittal Joint', position: [0.3, 0.9, 6.2], target: [0.1, 0.2, 0] },
  { id: 'oblique', label: 'Oblique View', position: [4.6, 2.4, 5.2], target: [0, 0.2, 0] },
  { id: 'medial', label: 'Medial View', position: [-3.8, 1.8, -5.0], target: [0, 0.2, 0] },
];

export const Sandbox3D18A: React.FC<Props> = ({ isDark }) => {
  const [condition, setCondition] = useState<TmjCondition>('normal');
  const [openingMm, setOpeningMm] = useState(18);
  const [reducedDislocation, setReducedDislocation] = useState(false);

  const stateRef = useRef({ condition, openingMm, reducedDislocation });
  stateRef.current = { condition, openingMm, reducedDislocation };

  const clickPhase =
    condition === 'addwr'
      ? openingMm >= 16 && openingMm <= 23
        ? 'Opening Click (Disk Reducing)'
        : openingMm > 23
        ? 'Reduced on Intermediate Zone'
        : 'Anteromedially Displaced'
      : null;

  return (
    <ThreeSandboxViewport
      title="18A · Dynamic TMJ Articulation, Wilkes Staging & Dislocation"
      subtitle="Slide interincisal opening (0–45 mm) to observe condyle-disk-fossa mechanics across Wilkes Stages I–V and manual dislocation reduction."
      presets={PRESETS}
      defaultCamera={{ position: [0.3, 0.9, 6.2], target: [0.1, 0.2, 0] }}
      isDark={isDark}
      continuousAnimation={true}
      activeAnnotation={{
        tag: clickPhase ? `${TMJ_NOTES[condition].tag} · ${clickPhase}` : TMJ_NOTES[condition].tag,
        title: TMJ_NOTES[condition].title,
        detail: TMJ_NOTES[condition].detail,
      }}
      onSetup={({ scene }) => {
        const root = new THREE.Group();
        scene.add(root);

        const boneTex = createBoneTrabecularTexture('#E7DBC4', '#C6B697');
        const boneMat = new THREE.MeshStandardMaterial({ map: boneTex, roughness: 0.55, metalness: 0.04 });

        // Temporal Bone (Glenoid Fossa + Articular Eminence + Zygomatic Root) via ExtrudeGeometry
        const fossaShape = new THREE.Shape();
        fossaShape.moveTo(-2.2, 2.2);
        fossaShape.lineTo(2.4, 2.2);
        fossaShape.lineTo(2.4, 1.3);
        // Articular eminence convex crest & glenoid fossa concavity
        fossaShape.bezierCurveTo(1.5, 1.15, 1.1, 0.68, 0.65, 0.72);
        fossaShape.bezierCurveTo(0.15, 0.76, -0.25, 1.48, -0.85, 1.48);
        fossaShape.bezierCurveTo(-1.35, 1.48, -1.7, 1.0, -2.2, 0.85);
        fossaShape.closePath();

        const fossaGeo = new THREE.ExtrudeGeometry(fossaShape, {
          depth: 1.3,
          bevelEnabled: true,
          bevelThickness: 0.08,
          bevelSize: 0.06,
          bevelSegments: 3,
        });
        fossaGeo.translate(0, 0, -0.65);
        const temporalBone = new THREE.Mesh(fossaGeo, boneMat);
        temporalBone.castShadow = true;
        temporalBone.receiveShadow = true;
        root.add(temporalBone);

        // Mandible Ramus + Condylar Neck + Condylar Head Group
        const condylePivot = new THREE.Group();
        root.add(condylePivot);

        const ramusShape = new THREE.Shape();
        ramusShape.moveTo(-1.1, -1.75);
        ramusShape.lineTo(0.45, -1.75);
        ramusShape.lineTo(0.55, -0.5);
        ramusShape.lineTo(1.15, 0.25); // coronoid process
        ramusShape.lineTo(0.7, 0.35);
        ramusShape.quadraticCurveTo(0.25, -0.15, -0.25, -0.05);
        ramusShape.lineTo(-0.5, 0.52); // condylar neck
        ramusShape.lineTo(-0.92, 0.52);
        ramusShape.lineTo(-1.1, -1.75);

        const ramusGeo = new THREE.ExtrudeGeometry(ramusShape, {
          depth: 0.78,
          bevelEnabled: true,
          bevelThickness: 0.07,
          bevelSize: 0.06,
          bevelSegments: 3,
        });
        ramusGeo.translate(0, 0, -0.39);
        const ramusMesh = new THREE.Mesh(ramusGeo, boneMat);
        ramusMesh.castShadow = true;
        ramusMesh.receiveShadow = true;

        // Smooth Condylar Head
        const condyleHead = new THREE.Mesh(new THREE.SphereGeometry(0.44, 24, 20), boneMat);
        condyleHead.scale.set(0.95, 0.85, 1.28);
        condyleHead.position.set(-0.7, 0.65, 0);
        condyleHead.castShadow = true;

        // Osteophyte spur (visible in DJD Wilkes IV-V)
        const osteophyteMat = new THREE.MeshStandardMaterial({ color: 0xd4a373, roughness: 0.65 });
        const osteophyte = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.38, 12), osteophyteMat);
        osteophyte.rotation.z = -Math.PI / 2.2;
        osteophyte.position.set(-0.35, 0.82, 0);
        condyleHead.add(osteophyte);

        condylePivot.add(ramusMesh, condyleHead);

        // Biconcave Articular Disk (built via curved Tube/Ribbon profile)
        const diskGroup = new THREE.Group();
        const diskMat = new THREE.MeshPhysicalMaterial({
          color: 0xe6ecf5,
          roughness: 0.22,
          clearcoat: 0.6,
          transparent: true,
          opacity: 0.92,
        });
        const antBand = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.85, 16), diskMat);
        antBand.rotation.x = Math.PI / 2;
        antBand.position.set(0.32, 0, 0);
        const interZone = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.09, 0.84), diskMat);
        interZone.position.set(0.02, 0, 0);
        const postBand = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.85, 16), diskMat);
        postBand.rotation.x = Math.PI / 2;
        postBand.position.set(-0.28, 0.02, 0);

        // Retrodiscal vascular/nerve-rich bilaminar tissue
        const retroMat = new THREE.MeshStandardMaterial({ color: 0xc94a58, roughness: 0.48 });
        const retroTissue = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 0.72), retroMat);
        retroTissue.position.set(-0.62, 0.03, 0);

        // Perforation gap indicator (Stage V)
        const perfMat = new THREE.MeshBasicMaterial({ color: 0xdc2626 });
        const perfRing = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.03, 10, 24), perfMat);
        perfRing.rotation.x = Math.PI / 2;
        perfRing.position.set(-0.35, 0.05, 0);

        diskGroup.add(antBand, interZone, postBand, retroTissue, perfRing);
        root.add(diskGroup);

        // Reduction Vector Arrows (visible during Dislocation)
        const vectorGroup = new THREE.Group();
        const arrowMat = new THREE.MeshStandardMaterial({ color: 0xc9a24b, metalness: 0.5, roughness: 0.3 });
        const downArrow = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.4, 12), arrowMat);
        downArrow.rotation.z = Math.PI;
        downArrow.position.set(0.7, -0.7, 0.65);
        const backArrow = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.4, 12), arrowMat);
        backArrow.rotation.z = Math.PI / 2;
        backArrow.position.set(0.2, -1.1, 0.65);
        vectorGroup.add(downArrow, backArrow);
        root.add(vectorGroup);

        let curX = 0;
        let curY = 0;
        let curRot = 0;
        let diskX = -0.7;
        let diskY = 1.08;
        let diskRot = 0.25;

        return {
          onFrame: (_elapsed, delta) => {
            const st = stateRef.current;
            const dt = delta || 0.016;

            // Normalize opening 0-45mm
            const normOpen = THREE.MathUtils.clamp(st.openingMm / 45, 0, 1);

            let targetX = -0.05;
            let targetY = 0.25;
            let targetRot = 0;
            let tDiskX = -0.68;
            let tDiskY = 1.1;
            let tDiskRot = 0.18;

            osteophyte.visible = st.condition === 'djd5';
            perfRing.visible = st.condition === 'djd5';
            interZone.visible = st.condition !== 'djd5';
            vectorGroup.visible = st.condition === 'dislocation' && !st.reducedDislocation;

            if (st.condition === 'normal') {
              // First 20mm hinge rotation, then anterior translation along eminence
              const trans = Math.max(0, (normOpen - 0.35) / 0.65);
              targetX = -0.05 + trans * 1.18;
              targetY = 0.25 - Math.sin(trans * Math.PI * 0.7) * 0.42;
              targetRot = -normOpen * 0.44;
              tDiskX = -0.68 + trans * 1.18;
              tDiskY = 1.1 - Math.sin(trans * Math.PI * 0.7) * 0.42;
              tDiskRot = 0.15 - trans * 0.25;
            } else if (st.condition === 'addwr') {
              const trans = Math.max(0, (normOpen - 0.35) / 0.65);
              targetX = -0.05 + trans * 1.1;
              targetY = 0.25 - Math.sin(trans * Math.PI * 0.7) * 0.4;
              targetRot = -normOpen * 0.42;
              // Snaps back onto condyle once opening >= 18mm
              if (st.openingMm < 18) {
                tDiskX = 0.08;
                tDiskY = 0.72;
                tDiskRot = -0.45;
              } else {
                tDiskX = -0.68 + trans * 1.1;
                tDiskY = 1.1 - Math.sin(trans * Math.PI * 0.7) * 0.4;
                tDiskRot = 0.15 - trans * 0.25;
              }
            } else if (st.condition === 'addwor') {
              // Closed lock: limited translation, disk stuck anterior
              const limited = Math.min(normOpen, 0.48);
              targetX = -0.05 + limited * 0.25;
              targetY = 0.25 - limited * 0.08;
              targetRot = -limited * 0.25;
              tDiskX = 0.28 + limited * 0.18;
              tDiskY = 0.64;
              tDiskRot = -0.58;
            } else if (st.condition === 'djd5') {
              const limited = Math.min(normOpen, 0.62);
              targetX = -0.05 + limited * 0.55;
              targetY = 0.36 - limited * 0.15;
              targetRot = -limited * 0.3;
              tDiskX = 0.12 + limited * 0.4;
              tDiskY = 0.85;
              tDiskRot = -0.3;
              condyleHead.scale.set(0.92, 0.62, 1.28); // flattened articular surface
            } else if (st.condition === 'dislocation') {
              if (!st.reducedDislocation) {
                targetX = 1.55; // anterior to articular eminence!
                targetY = 0.12;
                targetRot = -0.52;
                tDiskX = 0.65;
                tDiskY = 0.75;
                tDiskRot = -0.2;
              } else {
                targetX = -0.05;
                targetY = 0.25;
                targetRot = -0.08;
                tDiskX = -0.68;
                tDiskY = 1.1;
                tDiskRot = 0.18;
              }
            }

            if (st.condition !== 'djd5') {
              condyleHead.scale.set(0.95, 0.85, 1.28);
            }

            curX = THREE.MathUtils.damp(curX, targetX, 9, dt);
            curY = THREE.MathUtils.damp(curY, targetY, 9, dt);
            curRot = THREE.MathUtils.damp(curRot, targetRot, 9, dt);
            diskX = THREE.MathUtils.damp(diskX, tDiskX, 11, dt);
            diskY = THREE.MathUtils.damp(diskY, tDiskY, 11, dt);
            diskRot = THREE.MathUtils.damp(diskRot, tDiskRot, 11, dt);

            condylePivot.position.set(curX, curY, 0);
            condylePivot.rotation.z = curRot;
            diskGroup.position.set(diskX, diskY, 0);
            diskGroup.rotation.z = diskRot;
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
              ['normal', 'Normal TMJ'],
              ['addwr', 'Wilkes I–II (ADDwR)'],
              ['addwor', 'Wilkes III (Closed Lock)'],
              ['djd5', 'Wilkes IV–V (DJD)'],
              ['dislocation', 'Anterior Dislocation'],
            ] as [TmjCondition, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setCondition(id);
                setReducedDislocation(false);
              }}
              className={`min-h-[38px] rounded-lg border px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                condition === id
                  ? 'border-[#C9A24B] bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                  : 'border-[#E6E8EC] bg-white text-[#0B1F4D] hover:border-[#C9A24B] dark:border-[#1E356D] dark:bg-[#0B1F4D] dark:text-[#FAF8F3]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {condition !== 'dislocation' ? (
          <label className="flex flex-col gap-1.5 text-xs font-medium text-[#0B1F4D] dark:text-[#FAF8F3]">
            <div className="flex justify-between">
              <span>Mandibular Opening (Interincisal Distance)</span>
              <span className="font-mono-tabular font-semibold text-[#1B3A8C] dark:text-[#C9A24B]">
                {openingMm} mm {openingMm <= 20 ? '(Hinge Phase)' : '(Translation Phase)'}
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={45}
              step={1}
              value={openingMm}
              onChange={(e) => setOpeningMm(Number(e.target.value))}
              className="pd-slider w-full"
            />
          </label>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#E6E8EC] bg-white p-3 dark:border-[#1E356D] dark:bg-[#0B1F4D]">
            <span className="text-xs text-[#334155] dark:text-[#CBD5E1]">
              Manual reduction: downward pressure on posterior teeth + upward pressure on chin + posterior glide; restrict opening 2–4 weeks.
            </span>
            <button
              type="button"
              onClick={() => setReducedDislocation((v) => !v)}
              className="min-h-[38px] rounded-lg bg-[#1B3A8C] px-3.5 py-1.5 text-xs font-semibold text-white whitespace-nowrap dark:bg-[#C9A24B] dark:text-[#0B1F4D]"
            >
              {reducedDislocation ? 'Re-Simulate Anterior Lock' : 'Perform Manual Reduction'}
            </button>
          </div>
        )}
      </div>
    </ThreeSandboxViewport>
  );
};
