import React, { useRef, useState } from 'react';
import * as THREE from 'three';
import { ThreeStage, CameraPreset } from '../ThreeStage';

type AirwayIntervention =
  | 'jaw_thrust'
  | 'npa_contra'
  | 'needle_crico'
  | 'surgical_crico'
  | 'tracheostomy';

const AIRWAY_CAMS: CameraPreset[] = [
  { id: 'anterior', label: 'Anterior Neck', position: [0.3, 0.5, 4.1], target: [0, 0.1, 0] },
  { id: 'lateral', label: 'Sagittal C-Spine', position: [4.0, 0.4, 0.4], target: [0, 0.1, 0] },
  { id: 'closeup', label: 'Cricothyroid Membrane', position: [1.5, 0.3, 2.3], target: [0, 0.12, 0.45] },
];

export const Trauma1Airway3DSandbox: React.FC = () => {
  const [intervention, setIntervention] = useState<AirwayIntervention>('surgical_crico');
  const [collarOn, setCollarOn] = useState(true);

  const stateRef = useRef({ intervention, collarOn });
  stateRef.current = { intervention, collarOn };

  const jawRef = useRef<THREE.Group | null>(null);
  const collarRef = useRef<THREE.Mesh | null>(null);
  const npaTubeRef = useRef<THREE.Mesh | null>(null);
  const needleRef = useRef<THREE.Group | null>(null);
  const cricoTubeRef = useRef<THREE.Mesh | null>(null);
  const trachTubeRef = useRef<THREE.Mesh | null>(null);

  const details: Record<AirwayIntervention, { title: string; note: string }> = {
    jaw_thrust: {
      title: 'Jaw Thrust + Neutral C-Spine Control',
      note: 'Fingers behind mandibular angles push jaw forward & upward; thumbs depress chin while maintaining C1–T1 alignment.',
    },
    npa_contra: {
      title: 'Nasopharyngeal Airway (CONTRAINDICATED in Anterior Skull Base Fx)',
      note: 'Warning: NPA is contraindicated if anterior skull base fracture is possible; risk of intracranial penetration.',
    },
    needle_crico: {
      title: 'Needle Cricothyroidotomy (~45 min Temporary Oxygenation)',
      note: 'Cannula inserted through superficial palpable cricothyroid membrane while definitive airway is prepared.',
    },
    surgical_crico: {
      title: 'Surgical Cricothyroidotomy (Fastest Surgical Airway)',
      note: 'Scalpel incision through cricothyroid membrane -> insert tube. Convert to tracheostomy within 24h to reduce subglottic stenosis risk.',
    },
    tracheostomy: {
      title: 'Surgical Tracheostomy (2nd–3rd Tracheal Rings)',
      note: 'Incision halfway between cricoid cartilage & suprasternal notch; window excised at 2nd–3rd rings.',
    },
  };

  return (
    <ThreeStage
      title="Cervical Spine Immobilization & Surgical Airway 3D Anatomy"
      subtitle="Inspect thyroid cartilage, cricoid ring, cricothyroid membrane, 2nd–3rd tracheal rings, and C1–T1 alignment across airway interventions."
      cameraPresets={AIRWAY_CAMS}
      fallbackDescription="3D anterior neck and sagittal airway anatomy showing thyroid cartilage, cricoid cartilage, cricothyroid membrane, tracheal rings 1–4, cervical vertebrae, and surgical airway tubes."
      stateDeps={[intervention, collarOn]}
      statusReadout={
        <div>
          <div className="font-semibold text-[#C9A24B]">{details[intervention].title}</div>
          <div className="text-[11px] text-[#E6E8EC] mt-1 leading-snug">
            {details[intervention].note}
          </div>
          <div className="font-mono-tabular text-[11px] text-[#C9A24B] mt-1">
            C-Spine Collar: {collarOn ? 'IMMOBILIZED (Neutral C1–T1)' : 'UNPROTECTED'}
          </div>
        </div>
      }
      onBuildScene={({ scene, materials }) => {
        // Cervical spine C1-C7 + T1 posteriorly
        const spineGroup = new THREE.Group();
        for (let i = 0; i < 8; i++) {
          const vertGeo = new THREE.CylinderGeometry(0.24, 0.25, 0.2, 16);
          const vert = new THREE.Mesh(vertGeo, materials.boneCortical);
          vert.position.set(0, 1.0 - i * 0.26, -0.55);
          spineGroup.add(vert);
        }
        scene.add(spineGroup);

        // Semirigid cervical collar
        const colGeo = new THREE.CylinderGeometry(0.62, 0.68, 0.9, 28, 1, true, -Math.PI * 0.8, Math.PI * 1.6);
        const colMat = new THREE.MeshPhysicalMaterial({
          color: 0x1b3a8c,
          roughness: 0.4,
          transparent: true,
          opacity: 0.42,
          side: THREE.DoubleSide,
          depthWrite: false,
        });
        const collar = new THREE.Mesh(colGeo, colMat);
        collar.position.set(0, 0.25, -0.1);
        scene.add(collar);
        collarRef.current = collar;

        // Tracheal lumen + cartilaginous rings (1..5)
        const lumenGeo = new THREE.CylinderGeometry(0.24, 0.24, 1.85, 20);
        const lumenMat = new THREE.MeshPhysicalMaterial({
          color: 0x38bdf8,
          transparent: true,
          opacity: 0.22,
          depthWrite: false,
        });
        const lumen = new THREE.Mesh(lumenGeo, lumenMat);
        lumen.position.set(0, 0.02, 0.16);
        scene.add(lumen);

        // Thyroid cartilage shield
        const thyGeo = new THREE.CylinderGeometry(0.32, 0.29, 0.36, 16, 1, false, -Math.PI * 0.55, Math.PI * 1.1);
        const thy = new THREE.Mesh(thyGeo, materials.cartilage);
        thy.position.set(0, 0.48, 0.22);
        scene.add(thy);

        // Cricothyroid membrane (amber highlight target)
        const ctmGeo = new THREE.CylinderGeometry(0.26, 0.26, 0.14, 16);
        const ctmMat = new THREE.MeshStandardMaterial({
          color: 0xc9a24b,
          emissive: 0x6b4e10,
          emissiveIntensity: 0.35,
          roughness: 0.45,
        });
        const ctm = new THREE.Mesh(ctmGeo, ctmMat);
        ctm.position.set(0, 0.22, 0.2);
        scene.add(ctm);

        // Cricoid cartilage ring
        const cricGeo = new THREE.TorusGeometry(0.26, 0.055, 10, 24);
        cricGeo.rotateX(Math.PI / 2);
        const cric = new THREE.Mesh(cricGeo, materials.cartilage);
        cric.position.set(0, 0.1, 0.2);
        scene.add(cric);

        // Tracheal rings 1..5
        for (let r = 0; r < 5; r++) {
          const rGeo = new THREE.TorusGeometry(0.24, 0.036, 8, 22);
          rGeo.rotateX(Math.PI / 2);
          const ring = new THREE.Mesh(rGeo, materials.cartilage);
          ring.position.set(0, -0.06 - r * 0.15, 0.18);
          // Highlight 2nd & 3rd rings slightly
          if (r === 1 || r === 2) {
            ring.scale.setScalar(1.04);
          }
          scene.add(ring);
        }

        // Mandible + airway tilt group for jaw thrust
        const jawG = new THREE.Group();
        const mandCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(-0.72, 0.95, 0.05),
          new THREE.Vector3(-0.48, 0.88, 0.65),
          new THREE.Vector3(0, 0.85, 0.92),
          new THREE.Vector3(0.48, 0.88, 0.65),
          new THREE.Vector3(0.72, 0.95, 0.05),
        ]);
        const mandMesh = new THREE.Mesh(
          new THREE.TubeGeometry(mandCurve, 20, 0.1, 10, false),
          materials.boneCortical
        );
        jawG.add(mandMesh);
        scene.add(jawG);
        jawRef.current = jawG;

        // Anterior skull base plate (for NPA contraindication demo)
        const skullBaseGeo = new THREE.BoxGeometry(1.1, 0.06, 0.9);
        const skullBase = new THREE.Mesh(skullBaseGeo, materials.boneCorticalTranslucent);
        skullBase.position.set(0, 1.45, 0.35);
        scene.add(skullBase);

        // NPA tube entering nose & breaching skull base if NPA selected
        const npaCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(0.08, 1.25, 1.05),
          new THREE.Vector3(0.08, 1.38, 0.65),
          new THREE.Vector3(0.08, 1.62, 0.18),
        ]);
        const npaMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0x7f1d1d });
        const npaTube = new THREE.Mesh(new THREE.TubeGeometry(npaCurve, 16, 0.04, 8, false), npaMat);
        scene.add(npaTube);
        npaTubeRef.current = npaTube;

        // Needle cricothyroidotomy cannula
        const nGroup = new THREE.Group();
        const needleMesh = new THREE.Mesh(
          new THREE.CylinderGeometry(0.025, 0.025, 0.72, 10),
          materials.steelWire
        );
        needleMesh.rotation.x = Math.PI / 2.6;
        needleMesh.position.set(0, 0.25, 0.56);
        const hubMesh = new THREE.Mesh(
          new THREE.CylinderGeometry(0.06, 0.045, 0.14, 12),
          new THREE.MeshStandardMaterial({ color: 0xf59e0b })
        );
        hubMesh.rotation.x = Math.PI / 2.6;
        hubMesh.position.set(0, 0.37, 0.86);
        nGroup.add(needleMesh, hubMesh);
        scene.add(nGroup);
        needleRef.current = nGroup;

        // Surgical cricothyroidotomy tube
        const cricoCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(0, 0.23, 0.85),
          new THREE.Vector3(0, 0.22, 0.35),
          new THREE.Vector3(0, 0.02, 0.18),
          new THREE.Vector3(0, -0.35, 0.18),
        ]);
        const cricoTube = new THREE.Mesh(
          new THREE.TubeGeometry(cricoCurve, 20, 0.075, 12, false),
          materials.titanium
        );
        scene.add(cricoTube);
        cricoTubeRef.current = cricoTube;

        // Surgical tracheostomy tube (2nd-3rd tracheal rings)
        const trachCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(0, -0.22, 0.85),
          new THREE.Vector3(0, -0.26, 0.32),
          new THREE.Vector3(0, -0.42, 0.18),
          new THREE.Vector3(0, -0.78, 0.18),
        ]);
        const trachTube = new THREE.Mesh(
          new THREE.TubeGeometry(trachCurve, 20, 0.085, 12, false),
          materials.titanium
        );
        scene.add(trachTube);
        trachTubeRef.current = trachTube;

        return {
          onUpdateState: () => {
            const st = stateRef.current;
            if (collarRef.current) collarRef.current.visible = st.collarOn;
            if (jawRef.current) {
              jawRef.current.position.z = st.intervention === 'jaw_thrust' ? 0.22 : 0;
              jawRef.current.position.y = st.intervention === 'jaw_thrust' ? 0.08 : 0;
            }
            if (npaTubeRef.current) npaTubeRef.current.visible = st.intervention === 'npa_contra';
            if (needleRef.current) needleRef.current.visible = st.intervention === 'needle_crico';
            if (cricoTubeRef.current) cricoTubeRef.current.visible = st.intervention === 'surgical_crico';
            if (trachTubeRef.current) trachTubeRef.current.visible = st.intervention === 'tracheostomy';
          },
        };
      }}
      controlsDock={
        <>
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                ['jaw_thrust', 'Jaw Thrust'],
                ['npa_contra', 'NPA (Skull Base Trap)'],
                ['needle_crico', 'Needle Crico (45m)'],
                ['surgical_crico', 'Surgical Crico'],
                ['tracheostomy', 'Tracheostomy (2nd–3rd)'],
              ] as [AirwayIntervention, string][]
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setIntervention(k)}
                className={`px-2.5 py-1 rounded font-medium whitespace-nowrap ${
                  intervention === k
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
            onClick={() => setCollarOn((v) => !v)}
            className={`px-2.5 py-1 rounded font-medium whitespace-nowrap ${
              collarOn ? 'bg-[#C9A24B] text-[#0B1F4D]' : 'bg-red-700 text-white'
            }`}
          >
            {collarOn ? 'C-Spine Collar: ON' : 'C-Spine Collar: OFF'}
          </button>
        </>
      }
    />
  );
};

type Trauma1BMode = 'pneumothorax' | 'hemothorax' | 'flail' | 'postnasal_pack';

const CHEST_CAMS: CameraPreset[] = [
  { id: 'front', label: 'Anterior View', position: [0, 0.8, 4.4], target: [0, 0.1, 0] },
  { id: 'lateral', label: '4th ICS Midaxillary', position: [4.0, 0.6, 1.2], target: [0.4, 0, 0] },
];

export const Trauma1ThoraxHemorrhage3DSandbox: React.FC = () => {
  const [mode, setMode] = useState<Trauma1BMode>('pneumothorax');
  const [chestTubeInserted, setChestTubeInserted] = useState(false);

  const stateRef = useRef({ mode, chestTubeInserted });
  stateRef.current = { mode, chestTubeInserted };

  const thoraxGroupRef = useRef<THREE.Group | null>(null);
  const rightLungRef = useRef<THREE.Mesh | null>(null);
  const leftLungRef = useRef<THREE.Mesh | null>(null);
  const mediastinumRef = useRef<THREE.Mesh | null>(null);
  const pleuralPocketRef = useRef<THREE.Mesh | null>(null);
  const flailSegmentRef = useRef<THREE.Group | null>(null);
  const chestTubeRef = useRef<THREE.Mesh | null>(null);
  const nasopharynxGroupRef = useRef<THREE.Group | null>(null);
  const balloon1Ref = useRef<THREE.Mesh | null>(null);
  const balloon2Ref = useRef<THREE.Mesh | null>(null);

  const modeReadout: Record<Trauma1BMode, { title: string; tx: string }> = {
    pneumothorax: {
      title: 'Tension Pneumothorax (Loss of Negative Pressure)',
      tx: 'Compresses lung and shifts mediastinum contralaterally. Emergency 4th ICS thoracostomy tube anterior to midaxillary line.',
    },
    hemothorax: {
      title: 'Hemothorax (Pleural Blood Collection)',
      tx: 'Collection of blood in pleural cavity; requires chest tube drainage at 4th ICS anterior to midaxillary line + volume resuscitation.',
    },
    flail: {
      title: 'Flail Chest (>=3 Adjacent Ribs in >=2 Places)',
      tx: 'Paradoxical chest wall movement during respiration impairs ventilation and oxygenation.',
    },
    postnasal_pack: {
      title: 'Profuse Nasopharyngeal Bleeding — Dual Balloon Pack',
      tx: 'Two Foley catheters passed via both nostrils, inflated with saline, gently withdrawn to wedge in post-nasal space for 24–48 hrs.',
    },
  };

  return (
    <ThreeStage
      title="Thoracic Ventilation Emergencies & Postnasal Balloon Packing Lab"
      subtitle="Inspect pleural collapse, mediastinal shift, flail chest paradoxical motion, 4th ICS chest tube decompression, and nasopharyngeal balloon tamponade."
      cameraPresets={CHEST_CAMS}
      animated={true}
      fallbackDescription="3D thorax showing ribcage, lungs, mediastinum, pleural cavity, 4th intercostal space chest tube, and postnasal dual balloon catheter packing."
      stateDeps={[mode, chestTubeInserted]}
      statusReadout={
        <div>
          <div className="font-semibold text-[#C9A24B]">{modeReadout[mode].title}</div>
          <div className="text-[11px] text-[#E6E8EC] mt-1 leading-snug">{modeReadout[mode].tx}</div>
        </div>
      }
      onBuildScene={({ scene, materials }) => {
        // Thorax Group
        const tGroup = new THREE.Group();
        // Left & Right lungs
        const lGeo = new THREE.SphereGeometry(0.58, 20, 18);
        lGeo.scale(0.85, 1.45, 0.8);
        const lMat = new THREE.MeshStandardMaterial({ color: 0xf4a4b4, roughness: 0.45 });
        const rLung = new THREE.Mesh(lGeo, lMat);
        rLung.position.set(-0.68, 0.15, 0);
        const lLung = new THREE.Mesh(lGeo, lMat.clone());
        lLung.position.set(0.68, 0.15, 0);
        tGroup.add(rLung, lLung);
        rightLungRef.current = rLung;
        leftLungRef.current = lLung;

        // Mediastinum / Heart
        const medGeo = new THREE.CapsuleGeometry(0.24, 0.55, 8, 16);
        const med = new THREE.Mesh(medGeo, materials.muscle);
        med.position.set(0.06, 0.08, 0.08);
        tGroup.add(med);
        mediastinumRef.current = med;

        // Pleural air/blood pocket
        const pGeo = new THREE.SphereGeometry(0.7, 18, 16);
        pGeo.scale(0.8, 1.35, 0.85);
        const pMat = new THREE.MeshPhysicalMaterial({
          color: 0x38bdf8,
          transparent: true,
          opacity: 0.38,
          depthWrite: false,
        });
        const pPocket = new THREE.Mesh(pGeo, pMat);
        pPocket.position.set(-0.76, 0.15, 0);
        tGroup.add(pPocket);
        pleuralPocketRef.current = pPocket;

        // Ribcage arcs
        for (let i = 0; i < 6; i++) {
          const ribGeo = new THREE.TorusGeometry(1.25, 0.036, 8, 32, Math.PI * 1.45);
          ribGeo.rotateX(Math.PI / 2);
          ribGeo.rotateZ(-Math.PI * 0.22);
          const rib = new THREE.Mesh(ribGeo, materials.boneCorticalTranslucent);
          rib.position.set(0, 0.72 - i * 0.26, 0);
          tGroup.add(rib);
        }

        // Flail segment (3 ribs double-fractured)
        const flailG = new THREE.Group();
        for (let i = 0; i < 3; i++) {
          const fGeo = new THREE.BoxGeometry(0.55, 0.07, 0.08);
          const fMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.4 });
          const fRib = new THREE.Mesh(fGeo, fMat);
          fRib.position.set(-0.92, 0.35 - i * 0.24, 0.78);
          fRib.rotation.y = 0.65;
          flailG.add(fRib);
        }
        tGroup.add(flailG);
        flailSegmentRef.current = flailG;

        // 4th ICS chest tube
        const ctCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(-1.85, -0.25, 0.15),
          new THREE.Vector3(-1.15, -0.05, 0.1),
          new THREE.Vector3(-0.78, 0.35, 0),
        ]);
        const ct = new THREE.Mesh(new THREE.TubeGeometry(ctCurve, 16, 0.05, 10, false), materials.titanium);
        tGroup.add(ct);
        chestTubeRef.current = ct;

        scene.add(tGroup);
        thoraxGroupRef.current = tGroup;

        // Postnasal Pack Group (mode === 'postnasal_pack')
        const npG = new THREE.Group();
        const midWall = new THREE.Mesh(
          new THREE.BoxGeometry(1.5, 1.3, 1.3),
          materials.boneCorticalTranslucent
        );
        midWall.position.set(0, 0.2, 0);
        npG.add(midWall);

        // Two nostrils -> catheters -> postnasal wedge balloons
        [-0.18, 0.18].forEach((nx, idx) => {
          const cathCurve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(nx, 0.15, 1.45),
            new THREE.Vector3(nx, 0.2, 0.4),
            new THREE.Vector3(nx, 0.12, -0.55),
          ]);
          const cath = new THREE.Mesh(
            new THREE.TubeGeometry(cathCurve, 18, 0.032, 8, false),
            new THREE.MeshStandardMaterial({ color: 0xf59e0b })
          );
          npG.add(cath);

          const bal = new THREE.Mesh(
            new THREE.SphereGeometry(0.24, 16, 16),
            new THREE.MeshPhysicalMaterial({
              color: 0x38bdf8,
              transparent: true,
              opacity: 0.75,
              roughness: 0.15,
            })
          );
          bal.position.set(nx, 0.12, -0.45);
          npG.add(bal);
          if (idx === 0) balloon1Ref.current = bal;
          else balloon2Ref.current = bal;
        });
        scene.add(npG);
        nasopharynxGroupRef.current = npG;

        return {
          onUpdateState: () => {
            const st = stateRef.current;
            const isChest = st.mode !== 'postnasal_pack';
            if (thoraxGroupRef.current) thoraxGroupRef.current.visible = isChest;
            if (nasopharynxGroupRef.current) nasopharynxGroupRef.current.visible = !isChest;

            if (pleuralPocketRef.current) {
              pleuralPocketRef.current.visible =
                (st.mode === 'pneumothorax' || st.mode === 'hemothorax') && !st.chestTubeInserted;
              const mat = pleuralPocketRef.current.material as THREE.MeshPhysicalMaterial;
              mat.color.setHex(st.mode === 'hemothorax' ? 0xb91c1c : 0x38bdf8);
              mat.opacity = st.mode === 'hemothorax' ? 0.55 : 0.35;
            }
            if (flailSegmentRef.current) {
              flailSegmentRef.current.visible = st.mode === 'flail';
            }
            if (chestTubeRef.current) {
              chestTubeRef.current.visible = isChest && st.chestTubeInserted;
            }
            if (mediastinumRef.current) {
              const shifted =
                (st.mode === 'pneumothorax' || st.mode === 'hemothorax') && !st.chestTubeInserted;
              mediastinumRef.current.position.x = shifted ? 0.42 : 0.06;
            }
          },
          onAnimate: (elapsed) => {
            const st = stateRef.current;
            const breath = Math.sin(elapsed * 2.4);
            if (st.mode === 'postnasal_pack') {
              const pulse = 1 + Math.sin(elapsed * 2.5) * 0.04;
              if (balloon1Ref.current) balloon1Ref.current.scale.setScalar(pulse);
              if (balloon2Ref.current) balloon2Ref.current.scale.setScalar(pulse);
              return true;
            }
            const collapsed =
              (st.mode === 'pneumothorax' || st.mode === 'hemothorax') && !st.chestTubeInserted;
            if (rightLungRef.current) {
              const s = collapsed ? 0.42 : 0.85 + breath * 0.05;
              rightLungRef.current.scale.set(s, 1.45, s);
            }
            if (leftLungRef.current) {
              const s = 0.85 + breath * 0.06;
              leftLungRef.current.scale.set(s, 1.45, s);
            }
            if (flailSegmentRef.current && st.mode === 'flail') {
              // Paradoxical inward movement during inspiration (breath > 0)
              flailSegmentRef.current.position.z = -breath * 0.1;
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
                ['pneumothorax', 'Tension Pneumothorax'],
                ['hemothorax', 'Hemothorax'],
                ['flail', 'Flail Chest'],
                ['postnasal_pack', 'Postnasal Balloon Pack'],
              ] as [Trauma1BMode, string][]
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setMode(k)}
                className={`px-2.5 py-1 rounded font-medium whitespace-nowrap ${
                  mode === k
                    ? 'bg-[#1B3A8C] text-white border border-[#C9A24B]'
                    : 'bg-[#132963] text-[#E6E8EC]'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
          {mode !== 'postnasal_pack' && (
            <button
              type="button"
              onClick={() => setChestTubeInserted((v) => !v)}
              className={`px-2.5 py-1 rounded font-medium whitespace-nowrap ${
                chestTubeInserted ? 'bg-emerald-700 text-white' : 'bg-[#C9A24B] text-[#0B1F4D]'
              }`}
            >
              {chestTubeInserted ? '4th ICS Chest Tube: Draining' : 'Insert 4th ICS Chest Tube'}
            </button>
          )}
        </>
      }
    />
  );
};
