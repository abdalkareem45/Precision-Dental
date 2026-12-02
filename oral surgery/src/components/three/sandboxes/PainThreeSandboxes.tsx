import React, { useRef, useState } from 'react';
import * as THREE from 'three';
import { ThreeStage, CameraPreset } from '../ThreeStage';
import { buildMandibleHalves, buildMidfaceSkeleton } from '../anatomyBuilders';

type BranchKey = 'V1' | 'V2' | 'V3' | 'CNIX';

const PAIN_CAMERAS_1A: CameraPreset[] = [
  { id: 'threeq', label: '3/4 Craniofacial', position: [3.2, 1.4, 3.8], target: [0, 0.3, 0.2] },
  { id: 'lateral', label: 'Lateral Nerve Map', position: [4.6, 0.5, 0.2], target: [0.3, 0.3, 0.1] },
  { id: 'root', label: 'Brainstem Vascular Loop', position: [2.2, 1.2, -3.2], target: [0.6, 0.4, -0.8] },
];

export const PainNerve3DSandbox: React.FC = () => {
  const [selectedBranch, setSelectedBranch] = useState<BranchKey>('V2');
  const [triggerActive, setTriggerActive] = useState(true);
  const [anestheticBlock, setAnestheticBlock] = useState(false);
  const [decompressed, setDecompressed] = useState(false);

  const stateRef = useRef({ selectedBranch, triggerActive, anestheticBlock, decompressed });
  stateRef.current = { selectedBranch, triggerActive, anestheticBlock, decompressed };

  const branchMeshesRef = useRef<Record<BranchKey, THREE.Mesh | null>>({
    V1: null,
    V2: null,
    V3: null,
    CNIX: null,
  });
  const triggerZoneRef = useRef<THREE.Mesh | null>(null);
  const loopMeshRef = useRef<THREE.Mesh | null>(null);
  const impulseSphereRef = useRef<THREE.Mesh | null>(null);
  const curveMapRef = useRef<Record<BranchKey, THREE.CatmullRomCurve3> | null>(null);
  const blockRingRef = useRef<THREE.Mesh | null>(null);

  const branchInfo: Record<BranchKey, { title: string; incidence: string; note: string }> = {
    V1: {
      title: 'Ophthalmic Division (CN V1)',
      incidence: 'Rarely affected in TN',
      note: 'Innervates forehead & lateral brow. Rare TN site; herpes zoster ophthalmicus may affect V1.',
    },
    V2: {
      title: 'Maxillary Division (CN V2)',
      incidence: 'Common TN site (ala of nose, cheek, upper lip)',
      note: 'Exits infraorbital foramen. Intraoral trigger zones often mimic maxillary canine/premolar pulpitis.',
    },
    V3: {
      title: 'Mandibular Division (CN V3)',
      incidence: 'Most common TN site (mental area, lower lip, tongue)',
      note: 'Exits mental foramen. Also affected by lower denture flange pressure (two mental nerves neuralgia).',
    },
    CNIX: {
      title: 'Glossopharyngeal Nerve (CN IX)',
      incidence: 'Trigger zone: oropharynx & tongue base',
      note: 'Sharp electric-shock pain provoked by swallowing, radiating to throat/tongue or referred to lower jaw.',
    },
  };

  return (
    <ThreeStage
      title="Trigeminal (V1–V3) & Glossopharyngeal (CN IX) Neuralgia Lab"
      subtitle="Click a nerve branch or trigger zone to inspect paroxysmal impulse firing, vascular loop compression (Janetta), and the local block diagnostic trap."
      cameraPresets={PAIN_CAMERAS_1A}
      animated={triggerActive && !anestheticBlock && !decompressed}
      fallbackDescription="3D neuralgia anatomy showing translucent maxilla/mandible, trigeminal ganglion with V1, V2, V3 divisions, CN IX pharyngeal branch, and superior cerebellar vascular loop compression."
      stateDeps={[selectedBranch, triggerActive, anestheticBlock, decompressed]}
      statusReadout={
        <div>
          <div className="font-semibold text-[#C9A24B]">{branchInfo[selectedBranch].title}</div>
          <div className="text-[11px] text-[#E6E8EC] mt-0.5">{branchInfo[selectedBranch].incidence}</div>
          <div className="text-[11px] text-white/85 mt-1 leading-snug">{branchInfo[selectedBranch].note}</div>
          <div className="mt-1.5 pt-1.5 border-t border-white/15 font-mono-tabular text-[11px]">
            Status:{' '}
            {anestheticBlock
              ? 'BLOCKED (LA arrests TN temporarily)'
              : decompressed
              ? 'DECOMPRESSED (Janetta Teflon cushion)'
              : triggerActive
              ? 'PAROXYSMAL FIRING (Electric shock)'
              : 'REFRACTORY / REMISSION'}
          </div>
        </div>
      }
      onBuildScene={({ scene, materials, clickableObjects }) => {
        const midface = buildMidfaceSkeleton(materials, { translucent: true });
        scene.add(midface);
        const { root: mandible } = buildMandibleHalves(materials, { translucent: true, includeTeeth: true });
        scene.add(mandible);

        // Trigeminal (Gasserian) ganglion
        const ganglionGeo = new THREE.SphereGeometry(0.18, 20, 16);
        ganglionGeo.scale(1.3, 0.85, 1.1);
        const ganglion = new THREE.Mesh(ganglionGeo, materials.nerveGold);
        ganglion.position.set(1.1, 0.72, -1.25);
        scene.add(ganglion);

        // Nerve branches
        const curves: Record<BranchKey, THREE.CatmullRomCurve3> = {
          V1: new THREE.CatmullRomCurve3([
            new THREE.Vector3(1.1, 0.72, -1.25),
            new THREE.Vector3(0.95, 1.15, -0.3),
            new THREE.Vector3(0.75, 1.38, 0.65),
            new THREE.Vector3(0.45, 1.46, 1.18),
          ]),
          V2: new THREE.CatmullRomCurve3([
            new THREE.Vector3(1.1, 0.72, -1.25),
            new THREE.Vector3(0.92, 0.68, -0.2),
            new THREE.Vector3(0.76, 0.66, 0.82),
            new THREE.Vector3(0.32, 0.44, 1.24),
          ]),
          V3: new THREE.CatmullRomCurve3([
            new THREE.Vector3(1.1, 0.72, -1.25),
            new THREE.Vector3(1.35, 0.25, -0.82),
            new THREE.Vector3(1.24, -0.45, -0.1),
            new THREE.Vector3(0.84, -0.46, 0.85),
            new THREE.Vector3(0.35, -0.34, 1.32),
          ]),
          CNIX: new THREE.CatmullRomCurve3([
            new THREE.Vector3(0.85, 0.42, -1.55),
            new THREE.Vector3(0.65, 0.15, -0.95),
            new THREE.Vector3(0.32, 0.08, -0.25),
            new THREE.Vector3(0.12, 0.02, 0.25),
          ]),
        };
        curveMapRef.current = curves;

        (Object.keys(curves) as BranchKey[]).forEach((key) => {
          const tubeGeo = new THREE.TubeGeometry(curves[key], 32, 0.042, 10, false);
          const mat = materials.nerveGold.clone();
          const mesh = new THREE.Mesh(tubeGeo, mat);
          mesh.userData.branch = key;
          scene.add(mesh);
          clickableObjects.push(mesh);
          branchMeshesRef.current[key] = mesh;
        });

        // Trigger zone sphere
        const tzGeo = new THREE.SphereGeometry(0.11, 16, 16);
        const tzMat = new THREE.MeshStandardMaterial({
          color: 0xef4444,
          emissive: 0xb91c1c,
          emissiveIntensity: 0.6,
          roughness: 0.3,
        });
        const tzMesh = new THREE.Mesh(tzGeo, tzMat);
        tzMesh.userData.isTriggerZone = true;
        scene.add(tzMesh);
        clickableObjects.push(tzMesh);
        triggerZoneRef.current = tzMesh;

        // LA Block ring indicator
        const brGeo = new THREE.TorusGeometry(0.14, 0.028, 10, 24);
        const brMat = new THREE.MeshStandardMaterial({
          color: 0x38bdf8,
          emissive: 0x0284c7,
          emissiveIntensity: 0.6,
        });
        const brMesh = new THREE.Mesh(brGeo, brMat);
        scene.add(brMesh);
        blockRingRef.current = brMesh;

        // Vascular loop compressing root entry zone
        const loopCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(0.75, 0.92, -1.55),
          new THREE.Vector3(1.06, 0.78, -1.32),
          new THREE.Vector3(1.22, 0.65, -1.42),
          new THREE.Vector3(0.92, 0.52, -1.68),
        ]);
        const loopGeo = new THREE.TubeGeometry(loopCurve, 24, 0.045, 10, false);
        const loopMesh = new THREE.Mesh(loopGeo, materials.artery);
        scene.add(loopMesh);
        loopMeshRef.current = loopMesh;

        // Action potential impulse traveling along active branch
        const impGeo = new THREE.SphereGeometry(0.068, 12, 12);
        const impMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
        const impMesh = new THREE.Mesh(impGeo, impMat);
        scene.add(impMesh);
        impulseSphereRef.current = impMesh;

        return {
          onObjectClick: (obj) => {
            if (obj.userData.branch) {
              setSelectedBranch(obj.userData.branch as BranchKey);
            } else if (obj.userData.isTriggerZone) {
              setTriggerActive((prev) => !prev);
            }
          },
          onUpdateState: () => {
            const st = stateRef.current;
            (Object.keys(branchMeshesRef.current) as BranchKey[]).forEach((k) => {
              const m = branchMeshesRef.current[k];
              if (!m) return;
              const mat = m.material as THREE.MeshStandardMaterial;
              if (k === st.selectedBranch) {
                mat.color.setHex(st.anestheticBlock ? 0x38bdf8 : 0xffd257);
                mat.emissive.setHex(st.anestheticBlock ? 0x0284c7 : 0xe09f1f);
                mat.emissiveIntensity = st.triggerActive && !st.anestheticBlock ? 0.85 : 0.35;
              } else {
                mat.color.setHex(0xc9a24b);
                mat.emissive.setHex(0x3a2a08);
                mat.emissiveIntensity = 0.12;
              }
            });

            if (triggerZoneRef.current && curveMapRef.current) {
              const endPt = curveMapRef.current[st.selectedBranch].getPoint(0.95);
              triggerZoneRef.current.position.copy(endPt);
              triggerZoneRef.current.visible = st.selectedBranch !== 'V1' || st.triggerActive;
            }
            if (blockRingRef.current && curveMapRef.current) {
              const midPt = curveMapRef.current[st.selectedBranch].getPoint(0.75);
              blockRingRef.current.position.copy(midPt);
              blockRingRef.current.visible = st.anestheticBlock;
            }
            if (loopMeshRef.current) {
              loopMeshRef.current.position.set(st.decompressed ? -0.24 : 0, st.decompressed ? 0.14 : 0, 0);
            }
            if (impulseSphereRef.current) {
              impulseSphereRef.current.visible =
                st.triggerActive && !st.anestheticBlock && !st.decompressed;
            }
          },
          onAnimate: (elapsed) => {
            const st = stateRef.current;
            if (!st.triggerActive || st.anestheticBlock || st.decompressed) return false;
            if (impulseSphereRef.current && curveMapRef.current) {
              const t = 1 - ((elapsed * 0.9) % 1);
              const pt = curveMapRef.current[st.selectedBranch].getPoint(t);
              impulseSphereRef.current.position.copy(pt);
            }
            return true;
          },
        };
      }}
      controlsDock={
        <>
          <div className="flex items-center gap-1.5">
            <span className="text-[#E6E8EC] font-medium">Nerve:</span>
            {(['V1', 'V2', 'V3', 'CNIX'] as BranchKey[]).map((b) => (
              <button
                key={b}
                type="button"
                onClick={() => setSelectedBranch(b)}
                className={`px-2.5 py-1 rounded font-medium whitespace-nowrap ${
                  selectedBranch === b
                    ? 'bg-[#1B3A8C] text-white border border-[#C9A24B]'
                    : 'bg-[#132963] text-[#E6E8EC] hover:bg-[#1B3A8C]'
                }`}
              >
                {b}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setTriggerActive((v) => !v)}
            className={`px-2.5 py-1 rounded font-medium whitespace-nowrap ${
              triggerActive ? 'bg-red-700 text-white' : 'bg-[#132963] text-[#E6E8EC]'
            }`}
          >
            {triggerActive ? 'Trigger Provoked (Active)' : 'Stimulate Trigger Zone'}
          </button>
          <button
            type="button"
            onClick={() => setAnestheticBlock((v) => !v)}
            className={`px-2.5 py-1 rounded font-medium whitespace-nowrap ${
              anestheticBlock ? 'bg-sky-700 text-white' : 'bg-[#132963] text-[#E6E8EC]'
            }`}
          >
            {anestheticBlock ? 'LA Block Active (Pain Arrested)' : 'Apply Local Block'}
          </button>
          <button
            type="button"
            onClick={() => setDecompressed((v) => !v)}
            className={`px-2.5 py-1 rounded font-medium whitespace-nowrap ${
              decompressed ? 'bg-emerald-700 text-white' : 'bg-[#132963] text-[#E6E8EC]'
            }`}
          >
            {decompressed ? 'Janetta MVD Applied' : 'Simulate Janetta MVD'}
          </button>
        </>
      }
    />
  );
};

type TmjMode = 'normal' | 'traumatic' | 'osteoarthritis' | 'mpds' | 'freys';

const PAIN_CAMERAS_1B: CameraPreset[] = [
  { id: 'tmj', label: 'TMJ Lateral', position: [3.4, 1.3, 1.5], target: [1.2, 0.5, -0.6] },
  { id: 'front', label: 'Bilateral Jaw', position: [0.3, 1.2, 4.4], target: [0, 0.1, 0] },
  { id: 'parotid', label: 'Auriculotemporal / Parotid', position: [3.2, 1.1, -1.8], target: [1.3, 0.4, -0.9] },
];

export const PainTMJ3DSandbox: React.FC = () => {
  const [mode, setMode] = useState<TmjMode>('mpds');
  const [jawOpen, setJawOpen] = useState(18);
  const [bruxismSpasm, setBruxismSpasm] = useState(true);

  const stateRef = useRef({ mode, jawOpen, bruxismSpasm });
  stateRef.current = { mode, jawOpen, bruxismSpasm };

  const mandiblePivotRef = useRef<THREE.Group | null>(null);
  const masseterRef = useRef<THREE.Mesh | null>(null);
  const temporalisRef = useRef<THREE.Mesh | null>(null);
  const discRef = useRef<THREE.Mesh | null>(null);
  const capsuleRef = useRef<THREE.Mesh | null>(null);
  const sweatDropsRef = useRef<THREE.Group | null>(null);

  const modeLabels: Record<TmjMode, { label: string; detail: string; tx: string }> = {
    normal: {
      label: 'Normal TMJ & Masticatory Balance',
      detail: 'Smooth condylar translation and painless resting muscle tone.',
      tx: 'Baseline physiological occlusion and meniscus cushioning.',
    },
    traumatic: {
      label: 'Traumatic Arthritis of TMJ',
      detail: 'Direct trauma to mandible damages capsule and meniscus; localized pain.',
      tx: 'X-ray/MRI; conservative therapy, joint rest, analgesics.',
    },
    osteoarthritis: {
      label: 'TMJ Osteoarthritis (Degenerative)',
      detail: 'Localized pain on jaw movement, tenderness, audible crepitus/clicking.',
      tx: 'Occlusal correction, Ibuprofen 400 mg t.i.d., arthrocentesis, 1 mL dexamethasone.',
    },
    mpds: {
      label: 'Facial Arthromyalgia (TMJ MPDS)',
      detail: 'Morning pain + trismus (nocturnal bruxism) or daytime stress; tender muscles.',
      tx: 'Reassurance, occlusal adjustment, muscle relaxants, bite-guard, Nortriptyline 10 mg.',
    },
    freys: {
      label: 'Frey’s Auriculotemporal Syndrome',
      detail: 'Post-parotid surgery: parasympathetic fibers reinnervate sympathetic sweat paths.',
      tx: 'Eating triggers temporal flushing & profuse sweating; hyoscine cream / Poldine.',
    },
  };

  return (
    <ThreeStage
      title="TMJ Pathology, Masticatory Spasm & Frey’s Syndrome Lab"
      subtitle="Adjust mandibular opening and compare traumatic arthritis, osteoarthritis crepitus, bruxism muscle spasm, and auriculotemporal reinnervation."
      cameraPresets={PAIN_CAMERAS_1B}
      animated={mode === 'mpds' && bruxismSpasm}
      fallbackDescription="3D TMJ condyle, articular disc, glenoid fossa, masseter/temporalis muscles, and auriculotemporal nerve around the parotid region."
      stateDeps={[mode, jawOpen, bruxismSpasm]}
      statusReadout={
        <div>
          <div className="font-semibold text-[#C9A24B]">{modeLabels[mode].label}</div>
          <div className="text-[11px] text-[#E6E8EC] mt-0.5">{modeLabels[mode].detail}</div>
          <div className="text-[11px] text-white/90 mt-1 pt-1 border-t border-white/15">
            Tx: {modeLabels[mode].tx}
          </div>
          <div className="font-mono-tabular text-[11px] text-[#C9A24B] mt-1">
            Opening: {jawOpen} mm {jawOpen < 20 && mode === 'mpds' ? '(Trismus range)' : ''}
          </div>
        </div>
      }
      onBuildScene={({ scene, materials }) => {
        const midface = buildMidfaceSkeleton(materials, { translucent: false });
        scene.add(midface);

        // Mandible pivoted around condylar axis (z = -1.14, y = 1.08)
        const pivot = new THREE.Group();
        pivot.position.set(0, 1.08, -1.14);
        const { root: mand } = buildMandibleHalves(materials, { translucent: false, includeTeeth: true });
        mand.position.set(0, -1.08, 1.14);
        pivot.add(mand);
        scene.add(pivot);
        mandiblePivotRef.current = pivot;

        // Articular disc / meniscus (right TMJ highlighted)
        const discGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.05, 18);
        const discMat = new THREE.MeshStandardMaterial({
          color: 0x93c5fd,
          roughness: 0.35,
        });
        const disc = new THREE.Mesh(discGeo, discMat);
        disc.position.set(1.44, 1.24, -1.12);
        scene.add(disc);
        discRef.current = disc;

        // TMJ Capsule ring
        const capGeo = new THREE.SphereGeometry(0.27, 16, 16);
        const capMat = new THREE.MeshPhysicalMaterial({
          color: 0xef4444,
          transparent: true,
          opacity: 0.25,
          depthWrite: false,
        });
        const capsule = new THREE.Mesh(capGeo, capMat);
        capsule.position.set(1.44, 1.12, -1.12);
        scene.add(capsule);
        capsuleRef.current = capsule;

        // Masseter muscle vector (zygomatic arch -> mandibular angle)
        const massGeo = new THREE.CylinderGeometry(0.16, 0.2, 0.96, 14);
        const massMat = materials.muscle.clone();
        const masseter = new THREE.Mesh(massGeo, massMat);
        masseter.position.set(1.48, 0.16, -0.35);
        masseter.rotation.x = 0.32;
        scene.add(masseter);
        masseterRef.current = masseter;

        // Temporalis fan
        const tempGeo = new THREE.ConeGeometry(0.36, 0.72, 12);
        tempGeo.rotateX(Math.PI);
        const tempMat = materials.muscle.clone();
        const temporalis = new THREE.Mesh(tempGeo, tempMat);
        temporalis.position.set(1.4, 1.32, -0.62);
        scene.add(temporalis);
        temporalisRef.current = temporalis;

        // Frey's gustatory sweating droplets over temporal/parotid skin zone
        const drops = new THREE.Group();
        for (let i = 0; i < 9; i++) {
          const dGeo = new THREE.SphereGeometry(0.035, 10, 10);
          const dMat = new THREE.MeshPhysicalMaterial({
            color: 0x38bdf8,
            emissive: 0x0284c7,
            emissiveIntensity: 0.35,
            roughness: 0.1,
          });
          const d = new THREE.Mesh(dGeo, dMat);
          const row = Math.floor(i / 3);
          const col = i % 3;
          d.position.set(1.56, 0.85 + row * 0.16, -0.8 + col * 0.18);
          drops.add(d);
        }
        scene.add(drops);
        sweatDropsRef.current = drops;

        return {
          onUpdateState: () => {
            const st = stateRef.current;
            if (mandiblePivotRef.current) {
              mandiblePivotRef.current.rotation.x = (st.jawOpen / 45) * 0.38;
            }
            if (capsuleRef.current) {
              capsuleRef.current.visible = st.mode === 'traumatic' || st.mode === 'osteoarthritis';
              const cMat = capsuleRef.current.material as THREE.MeshPhysicalMaterial;
              cMat.color.setHex(st.mode === 'traumatic' ? 0xef4444 : 0xf59e0b);
            }
            if (discRef.current) {
              const dMat = discRef.current.material as THREE.MeshStandardMaterial;
              dMat.color.setHex(st.mode === 'osteoarthritis' ? 0xf59e0b : 0x93c5fd);
              discRef.current.position.z = st.mode === 'osteoarthritis' ? -1.04 : -1.12;
            }
            if (masseterRef.current && temporalisRef.current) {
              const mMat = masseterRef.current.material as THREE.MeshStandardMaterial;
              const tMat = temporalisRef.current.material as THREE.MeshStandardMaterial;
              const inflamed = st.mode === 'mpds';
              mMat.emissive.setHex(inflamed ? 0x991b1b : 0x000000);
              mMat.emissiveIntensity = inflamed ? 0.55 : 0;
              tMat.emissive.setHex(inflamed ? 0x991b1b : 0x000000);
              tMat.emissiveIntensity = inflamed ? 0.55 : 0;
            }
            if (sweatDropsRef.current) {
              sweatDropsRef.current.visible = st.mode === 'freys';
            }
          },
          onAnimate: (elapsed) => {
            const st = stateRef.current;
            if (st.mode !== 'mpds' || !st.bruxismSpasm) return false;
            if (masseterRef.current) {
              const pulse = 1 + Math.sin(elapsed * 6) * 0.06;
              masseterRef.current.scale.set(pulse, 1, pulse);
            }
            return true;
          },
        };
      }}
      controlsDock={
        <>
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                ['normal', 'Normal'],
                ['traumatic', 'Traumatic Arthritis'],
                ['osteoarthritis', 'Osteoarthritis'],
                ['mpds', 'MPDS / Bruxism'],
                ['freys', 'Frey’s Syndrome'],
              ] as [TmjMode, string][]
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setMode(k)}
                className={`px-2.5 py-1 rounded font-medium whitespace-nowrap ${
                  mode === k
                    ? 'bg-[#1B3A8C] text-white border border-[#C9A24B]'
                    : 'bg-[#132963] text-[#E6E8EC] hover:bg-[#1B3A8C]'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
          <label className="flex items-center gap-2 whitespace-nowrap">
            <span className="text-[#E6E8EC]">Jaw Opening ({jawOpen} mm):</span>
            <input
              type="range"
              min={0}
              max={42}
              value={jawOpen}
              onChange={(e) => setJawOpen(Number(e.target.value))}
              className="pd-slider w-28"
            />
          </label>
          {mode === 'mpds' && (
            <button
              type="button"
              onClick={() => setBruxismSpasm((v) => !v)}
              className={`px-2.5 py-1 rounded font-medium whitespace-nowrap ${
                bruxismSpasm ? 'bg-amber-600 text-white' : 'bg-[#132963] text-[#E6E8EC]'
              }`}
            >
              {bruxismSpasm ? 'Nocturnal Spasm Active' : 'Simulate Spasm'}
            </button>
          )}
        </>
      }
    />
  );
};
