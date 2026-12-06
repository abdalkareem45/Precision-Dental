import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ThreeViewport, type ThreeSceneContext } from '../../components/ThreeViewport';
import { SandboxShell } from '../../components/SandboxShell';
import { LECTURES_META } from '../../data/lecturesMeta';
import { LectureScaffold } from '../../components/LectureScaffold';

interface LectureProps {
  isDark: boolean;
  onQuizCompleted: (lectureId: string) => void;
}

type TmjMode = 'normal' | 'ddwr' | 'ddwor' | 'hypermobility';

const TMJ_MODE_INFO: Record<
  TmjMode,
  { name: string; discPos: string; maxOpen: string; acoustic: string; mechanics: string }
> = {
  normal: {
    name: 'Normal TMJ Kinematics',
    discPos: '12 o’clock superior to condyle in closed position',
    maxOpen: '40–55 mm interincisal',
    acoustic: 'Silent smooth gliding',
    mechanics: '0–20 mm: lower compartment hinge rotation; 20–50 mm: upper compartment condyle-disc translation along eminence.',
  },
  ddwr: {
    name: 'Disc Displacement with Reduction (DDwR)',
    discPos: 'Anteriorly displaced (~11:30 or earlier) at rest',
    maxOpen: '42–50 mm after click reduction',
    acoustic: 'Reciprocal opening & closing click/pop',
    mechanics: 'Condyle snaps onto biconcave disc during opening (opening click), then disc slips anteriorly again near closing (closing click).',
  },
  ddwor: {
    name: 'Disc Displacement without Reduction (DDwoR)',
    discPos: 'Permanently anterior to condyle ("Closed Lock")',
    maxOpen: '<40 mm (restricted, deflects to affected side)',
    acoustic: 'Prior clicking stops abruptly',
    mechanics: 'Bunched anterior disc physically blocks condylar translation; retrodiscal tissue absorbs painful load.',
  },
  hypermobility: {
    name: 'Subluxation / Open Lock (Hypermobility)',
    discPos: 'Condyle translates anterior to articular eminence crest',
    maxOpen: '>55 mm locked wide open',
    acoustic: 'Loud thud past eminence crest',
    mechanics: 'Spasm of elevator muscles traps condyle anterior to the eminence apex requiring manual downward/posterior reduction.',
  },
};

type OcclusalTrigger = 'none' | 'open-bite' | 'overjet' | 'slide' | 'missing-post';

export default function Lecture12({ isDark, onQuizCompleted }: LectureProps) {
  const meta = LECTURES_META[1];

  // 3D Sandbox 1: TMJ Kinematics
  const [openingMm, setOpeningMm] = useState<number>(28);
  const [tmjMode, setTmjMode] = useState<TmjMode>('normal');
  const openingRef = useRef(openingMm);
  const tmjModeRef = useRef(tmjMode);
  const req1Ref = useRef<() => void>(() => {});
  useEffect(() => {
    openingRef.current = openingMm;
    tmjModeRef.current = tmjMode;
    req1Ref.current();
  }, [openingMm, tmjMode]);

  // 3D Sandbox 2: Bilateral Occlusal Instability
  const [occTrigger, setOccTrigger] = useState<OcclusalTrigger>('slide');
  const occTriggerRef = useRef(occTrigger);
  const req2Ref = useRef<() => void>(() => {});
  useEffect(() => {
    occTriggerRef.current = occTrigger;
    req2Ref.current();
  }, [occTrigger]);

  // 2D Sandbox 1: RDC/TMD Opening Path & Acoustic Analyzer
  const [rdcMode, setRdcMode] = useState<'normal' | 'ddwr' | 'ddwor' | 'oa'>('ddwr');

  // 2D Sandbox 2: Clinical Triage Tree
  const [painOrigin, setPainOrigin] = useState<'muscle' | 'joint'>('joint');
  const [jointLock, setJointLock] = useState<'click' | 'closed-lock' | 'crepitus'>('click');

  // 2D Sandbox 3: Imaging Modality Comparator
  const [imagingModality, setImagingModality] = useState<'mri' | 'cbct' | 'opg' | 'us'>('mri');

  // 2D Sandbox 4: Splint & Arthrocentesis
  const [txStage, setTxStage] = useState<'conservative' | 'stabilization-splint' | 'soft-splint' | 'arthrocentesis'>('arthrocentesis');
  const [lavageFlow, setLavageFlow] = useState<number>(50);

  const setupTmj3D = (ctx: ThreeSceneContext) => {
    req1Ref.current = ctx.requestRender;
    ctx.camera.position.set(0.4, 0.8, 5.4);
    ctx.controls.target.set(0.2, 0.0, 0);

    const root = new THREE.Group();
    ctx.scene.add(root);

    // 1. Temporal Bone: Glenoid Fossa + Articular Eminence (sculpted curve extruded)
    const boneMat = new THREE.MeshStandardMaterial({ color: 0xebe3cf, roughness: 0.65, metalness: 0.04 });
    const fossaShape = new THREE.Shape();
    fossaShape.moveTo(-2.1, 1.55);
    fossaShape.lineTo(2.1, 1.55);
    fossaShape.lineTo(2.1, 0.55);
    // Articular eminence convex downward at x=+0.85, glenoid fossa concave upward at x=-0.35
    fossaShape.bezierCurveTo(1.4, 0.45, 1.15, 0.12, 0.8, 0.12);
    fossaShape.bezierCurveTo(0.4, 0.12, 0.1, 0.82, -0.45, 0.85);
    fossaShape.bezierCurveTo(-1.05, 0.85, -1.4, 0.4, -2.1, 0.38);
    fossaShape.closePath();

    const fossaGeo = new THREE.ExtrudeGeometry(fossaShape, {
      depth: 1.1,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.05,
      bevelSegments: 2,
    });
    fossaGeo.translate(0, 0, -0.55);
    const temporalBone = new THREE.Mesh(fossaGeo, boneMat);
    temporalBone.castShadow = true;
    root.add(temporalBone);

    // 2. Mandibular Condyle + Ramus Group (rotates + translates)
    const mandibleGroup = new THREE.Group();
    root.add(mandibleGroup);

    const condyleHead = new THREE.Mesh(new THREE.SphereGeometry(0.44, 24, 18), boneMat);
    condyleHead.scale.set(0.82, 0.72, 1.25);
    condyleHead.castShadow = true;
    mandibleGroup.add(condyleHead);

    const ramus = new THREE.Mesh(new THREE.BoxGeometry(0.68, 1.75, 0.65), boneMat);
    ramus.position.set(-0.08, -0.95, 0);
    ramus.rotation.z = -0.18;
    mandibleGroup.add(ramus);

    const bodyArm = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.52, 0.5), boneMat);
    bodyArm.position.set(1.05, -1.62, 0);
    bodyArm.rotation.z = -0.14;
    mandibleGroup.add(bodyArm);

    // 3. Biconcave Fibrocartilage Articular Disc
    const discMat = new THREE.MeshStandardMaterial({
      color: 0x3b82f6,
      roughness: 0.38,
      metalness: 0.05,
    });
    const discGroup = new THREE.Group();
    const antBand = new THREE.Mesh(new THREE.SphereGeometry(0.19, 16, 14), discMat);
    antBand.scale.set(1.1, 0.55, 2.2);
    antBand.position.set(0.32, 0.02, 0);
    const interZone = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.07, 0.75), discMat);
    const postBand = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 14), discMat);
    postBand.scale.set(1.15, 0.65, 2.2);
    postBand.position.set(-0.32, 0.05, 0);
    discGroup.add(antBand, interZone, postBand);
    root.add(discGroup);

    // 4. Retrodiscal Bilaminar Tissue (vascular red)
    const retroMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.55 });
    const retroZone = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.75, 12), retroMat);
    retroZone.rotation.z = Math.PI / 2;
    root.add(retroZone);

    // 5. Superior Lateral Pterygoid muscle pulling disc anteriorly
    const slpMat = new THREE.MeshStandardMaterial({ color: 0xbe123c, roughness: 0.62 });
    const slp = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 1.15, 12), slpMat);
    slp.rotation.z = Math.PI / 2.2;
    slp.position.set(1.1, 0.35, 0);
    root.add(slp);

    // Visual biomechanical indicators: Reduction click ring, Closed-Lock block, Eminence crest marker
    const reductionRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.42, 0.04, 10, 24),
      new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x059669, emissiveIntensity: 1.1 })
    );
    reductionRing.rotation.x = Math.PI / 2;
    root.add(reductionRing);

    const eminenceApex = new THREE.Mesh(
      new THREE.SphereGeometry(0.08, 12, 12),
      new THREE.MeshStandardMaterial({ color: 0xc9a24b, emissive: 0xc9a24b, emissiveIntensity: 0.8 })
    );
    eminenceApex.position.set(0.8, 0.12, 0.56);
    root.add(eminenceApex);

    return {
      update: () => {
        const mode = tmjModeRef.current;
        const mm = openingRef.current;
        const effMm = mode === 'ddwor' ? Math.min(mm, 32) : mm;

        // Phase 1: 0..20mm rotation; Phase 2: 20..50mm translation down/forward along eminence
        const rotT = Math.min(effMm / 22, 1);
        const transT = Math.max((effMm - 18) / 34, 0);
        const extraSublux = mode === 'hypermobility' && mm > 46 ? (mm - 46) * 0.035 : 0;

        const condX = -0.38 + transT * 1.18 + extraSublux;
        const condY = 0.28 - Math.sin(transT * Math.PI * 0.65) * 0.42;

        mandibleGroup.position.set(condX, condY, 0);
        mandibleGroup.rotation.z = -(rotT * 0.26 + transT * 0.24);

        discMat.color.setHex(mode === 'ddwor' ? 0xf97316 : 0x3b82f6);
        reductionRing.visible = mode === 'ddwr' && mm >= 24;
        eminenceApex.visible = mode === 'hypermobility';

        // Disc placement per pathology
        if (mode === 'normal') {
          discGroup.position.set(condX + 0.04, condY + 0.35, 0);
          discGroup.rotation.z = -transT * 0.22;
        } else if (mode === 'ddwr') {
          const reduced = mm >= 24;
          const antOffset = reduced ? 0.05 : 0.48;
          discGroup.position.set(condX + antOffset, condY + (reduced ? 0.35 : 0.18), 0);
          discGroup.rotation.z = reduced ? -transT * 0.2 : -0.45;
          reductionRing.position.set(condX + 0.04, condY + 0.32, 0);
        } else if (mode === 'ddwor') {
          discGroup.position.set(condX + 0.52, condY + 0.15, 0);
          discGroup.rotation.z = -0.58;
        } else {
          discGroup.position.set(condX + 0.02, condY + 0.34, 0);
          discGroup.rotation.z = -0.15;
        }

        retroZone.position.set(discGroup.position.x - 0.62, discGroup.position.y + 0.05, 0);
      },
    };
  };

  const setupBilateral3D = (ctx: ThreeSceneContext) => {
    req2Ref.current = ctx.requestRender;
    ctx.camera.position.set(0, 3.0, 5.4);
    ctx.controls.target.set(0, 0, 0);

    const root = new THREE.Group();
    ctx.scene.add(root);

    // Translucent upper occlusal plane reference so open-bite / overjet / slide read clearly
    const upperRef = new THREE.Mesh(
      new THREE.TorusGeometry(1.18, 0.08, 10, 28, Math.PI),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.45, depthWrite: false })
    );
    upperRef.rotation.x = Math.PI / 2;
    upperRef.position.set(0, 0.28, 0.18);
    root.add(upperRef);

    const jawGroup = new THREE.Group();
    root.add(jawGroup);

    const boneMat = new THREE.MeshStandardMaterial({ color: 0xebe3cf, roughness: 0.6 });
    const archCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.55, 0.7, -1.35),
      new THREE.Vector3(-1.35, -0.3, -0.7),
      new THREE.Vector3(-0.95, -0.5, 0.6),
      new THREE.Vector3(0, -0.52, 1.35),
      new THREE.Vector3(0.95, -0.5, 0.6),
      new THREE.Vector3(1.35, -0.3, -0.7),
      new THREE.Vector3(1.55, 0.7, -1.35),
    ]);
    const jawTube = new THREE.Mesh(new THREE.TubeGeometry(archCurve, 42, 0.22, 12, false), boneMat);
    jawGroup.add(jawTube);

    // Left and Right Condyles with glowing load rings
    const leftStressMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x16a34a, emissiveIntensity: 0.3, roughness: 0.35 });
    const rightStressMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x16a34a, emissiveIntensity: 0.3, roughness: 0.35 });
    const leftCondyle = new THREE.Mesh(new THREE.SphereGeometry(0.32, 20, 16), leftStressMat);
    leftCondyle.position.set(-1.55, 0.85, -1.35);
    const rightCondyle = new THREE.Mesh(new THREE.SphereGeometry(0.32, 20, 16), rightStressMat);
    rightCondyle.position.set(1.55, 0.85, -1.35);
    jawGroup.add(leftCondyle, rightCondyle);

    // Posterior teeth blocks (left & right)
    const toothMat = new THREE.MeshStandardMaterial({ color: 0xfaf8f3, roughness: 0.2 });
    const leftMolars = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.34, 1.0), toothMat);
    leftMolars.position.set(-1.1, -0.18, -0.05);
    const rightMolars = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.34, 1.0), toothMat);
    rightMolars.position.set(1.1, -0.18, -0.05);
    const antTeeth = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.34, 0.28), toothMat);
    antTeeth.position.set(0, -0.2, 1.32);
    jawGroup.add(leftMolars, rightMolars, antTeeth);

    // Discomalleolar ligament line to ear zone
    const dmlMat = new THREE.MeshStandardMaterial({ color: 0xc9a24b, emissive: 0xc9a24b, emissiveIntensity: 0.35 });
    const dml = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.95, 10), dmlMat);
    dml.position.set(1.75, 1.05, -1.75);
    dml.rotation.z = -0.6;
    jawGroup.add(dml);

    return {
      update: () => {
        const t = occTriggerRef.current;
        leftMolars.visible = t !== 'missing-post';
        rightMolars.visible = t !== 'missing-post';
        antTeeth.position.z = t === 'overjet' ? 1.65 : 1.32;
        antTeeth.position.y = t === 'open-bite' ? -0.45 : -0.2;

        jawGroup.rotation.set(
          t === 'open-bite' ? 0.14 : t === 'missing-post' ? -0.14 : 0,
          t === 'slide' ? 0.15 : 0,
          0
        );
        jawGroup.position.set(
          t === 'slide' ? 0.18 : 0,
          0,
          t === 'overjet' ? 0.24 : 0
        );

        if (t === 'none') {
          leftStressMat.color.setHex(0x22c55e);
          leftStressMat.emissive.setHex(0x16a34a);
          rightStressMat.color.setHex(0x22c55e);
          rightStressMat.emissive.setHex(0x16a34a);
          dmlMat.emissiveIntensity = 0.2;
        } else if (t === 'slide') {
          leftStressMat.color.setHex(0xf59e0b);
          leftStressMat.emissive.setHex(0xd97706);
          rightStressMat.color.setHex(0xef4444);
          rightStressMat.emissive.setHex(0xdc2626);
          dmlMat.emissiveIntensity = 1.3;
        } else {
          leftStressMat.color.setHex(0xef4444);
          leftStressMat.emissive.setHex(0xdc2626);
          rightStressMat.color.setHex(0xef4444);
          rightStressMat.emissive.setHex(0xdc2626);
          dmlMat.emissiveIntensity = 1.1;
        }
      },
    };
  };

  const modeInfo = TMJ_MODE_INFO[tmjMode];

  return (
    <LectureScaffold
      meta={meta}
      onQuizCompleted={onQuizCompleted}
      sandboxes3d={
        <>
          <SandboxShell
            kind="3D"
            indexNumber={1}
            title={meta.sandbox3dTitles[0]}
            subtitle="Interactive rotation vs translation and disc position"
            pearl="In normal opening, the first ~20 mm occurs by hinge rotation in the lower compartment; further opening requires anterior translation of the condyle–disc assembly in the upper compartment."
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <div className="lg:col-span-8">
                <ThreeViewport
                  title="3D TMJ Biomechanics"
                  isDark={isDark}
                  hasAnimation={false}
                  fallbackSummary="3D sagittal TMJ assembly showing glenoid fossa, eminence, biconcave disc, condyle, retrodiscal zone, and superior lateral pterygoid."
                  dockControls={
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap gap-1.5">
                        {(Object.keys(TMJ_MODE_INFO) as TmjMode[]).map((k) => (
                          <button
                            key={k}
                            type="button"
                            onClick={() => setTmjMode(k)}
                            className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold border cursor-pointer touch-manipulation ${
                              tmjMode === k
                                ? 'bg-[#1B3A8C] text-[#FAF8F3] border-[#C9A24B]'
                                : 'bg-white dark:bg-[#071330] text-[#0F1B33] dark:text-[#E2E8F0] border-[#E6E8EC] dark:border-[#1E3A7A]'
                            }`}
                          >
                            {k === 'normal'
                              ? 'Normal'
                              : k === 'ddwr'
                              ? 'DDwR (Click)'
                              : k === 'ddwor'
                              ? 'DDwoR (Closed Lock)'
                              : 'Hypermobility (Open Lock)'}
                          </button>
                        ))}
                      </div>
                      <label className="block text-xs font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">
                        Interincisal Opening:{' '}
                        <span className="font-mono-tabular text-[#C9A24B]">
                          {tmjMode === 'ddwor' ? Math.min(openingMm, 32) : openingMm} mm
                        </span>{' '}
                        <span className="text-[#4B5873] dark:text-[#A9B8D8] font-normal">
                          ({openingMm <= 20 ? 'Phase 1: Lower Rotation' : 'Phase 2: Upper Translation'})
                        </span>
                        <input
                          type="range"
                          min={0}
                          max={56}
                          value={openingMm}
                          onChange={(e) => setOpeningMm(Number(e.target.value))}
                          className="pd-slider mt-1"
                        />
                      </label>
                      <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-[#4B5873] dark:text-[#CBD5E1]">
                        <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-blue-500" />Articular Disc</span>
                        <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-red-600" />Retrodiscal / Pterygoid</span>
                        <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />Click Reduction</span>
                      </div>
                    </div>
                  }
                  onSetup={setupTmj3D}
                />
              </div>
              <div className="lg:col-span-4 rounded-xl border border-[#E6E8EC] dark:border-[#1E3A7A] bg-[#FAF8F3] dark:bg-[#071330] p-4 space-y-3 text-xs">
                <div className="text-sm font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">{modeInfo.name}</div>
                <div>
                  <span className="font-bold text-[#1B3A8C] dark:text-[#DFB85E]">Disc Position: </span>
                  <span className="text-[#4B5873] dark:text-[#CBD5E1]">{modeInfo.discPos}</span>
                </div>
                <div>
                  <span className="font-bold text-[#1B3A8C] dark:text-[#DFB85E]">Opening Range: </span>
                  <span className="font-mono-tabular text-[#4B5873] dark:text-[#CBD5E1]">{modeInfo.maxOpen}</span>
                </div>
                <div>
                  <span className="font-bold text-[#1B3A8C] dark:text-[#DFB85E]">Joint Sound: </span>
                  <span className="text-[#4B5873] dark:text-[#CBD5E1]">{modeInfo.acoustic}</span>
                </div>
                <div>
                  <span className="font-bold text-[#1B3A8C] dark:text-[#DFB85E]">Biomechanics: </span>
                  <span className="text-[#4B5873] dark:text-[#CBD5E1]">{modeInfo.mechanics}</span>
                </div>
              </div>
            </div>
          </SandboxShell>

          <SandboxShell
            kind="3D"
            indexNumber={2}
            title={meta.sandbox3dTitles[1]}
            subtitle="Occlusal predisposing triggers & Discomalleolar ligament link"
            pearl="Oto-mandibular ligaments (discomalleolar and anterior malleolar) connect TMJ capsule structures toward the middle ear malleus, explaining why TMD can produce otalgia or tinnitus."
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <div className="lg:col-span-8">
                <ThreeViewport
                  title="3D Bilateral Condyle & Occlusion"
                  isDark={isDark}
                  hasAnimation={false}
                  fallbackSummary="3D bilateral mandible showing left/right condylar load and discomalleolar ligament extension during occlusal discrepancies."
                  dockControls={
                    <div className="flex flex-wrap gap-1.5">
                      {(
                        [
                          ['none', 'Balanced Occlusion'],
                          ['slide', 'RCP–ICP Slide >4 mm'],
                          ['overjet', 'Overjet >6–7 mm'],
                          ['open-bite', 'Anterior Open Bite'],
                          ['missing-post', '≥5 Missing Post. Teeth'],
                        ] as const
                      ).map(([k, lbl]) => (
                        <button
                          key={k}
                          type="button"
                          onClick={() => setOccTrigger(k)}
                          className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold border cursor-pointer touch-manipulation ${
                            occTrigger === k
                              ? 'bg-[#1B3A8C] text-[#FAF8F3] border-[#C9A24B]'
                              : 'bg-white dark:bg-[#071330] text-[#0F1B33] dark:text-[#E2E8F0] border-[#E6E8EC] dark:border-[#1E3A7A]'
                          }`}
                        >
                          {lbl}
                        </button>
                      ))}
                    </div>
                  }
                  onSetup={setupBilateral3D}
                />
              </div>
              <div className="lg:col-span-4 rounded-xl border border-[#E6E8EC] dark:border-[#1E3A7A] bg-[#FAF8F3] dark:bg-[#071330] p-4 space-y-2.5 text-xs leading-relaxed">
                <div className="text-sm font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
                  Etiologic Role of Occlusion
                </div>
                <p className="text-[#4B5873] dark:text-[#CBD5E1]">
                  {occTrigger === 'none' &&
                    'Symmetric posterior dental support distributes functional loads evenly across both condyle–disc complexes.'}
                  {occTrigger === 'slide' &&
                    'An RCP–ICP slide >4 mm or unilateral lingual crossbite torques the mandible asymmetrically during intercuspation, overloading one condyle and stretching the discomalleolar ligament.'}
                  {occTrigger === 'overjet' &&
                    'Severe overjet (>6–7 mm) encourages chronic anterior posturing and hyperactivity of the lateral pterygoid.'}
                  {occTrigger === 'open-bite' &&
                    'Skeletal or dental anterior open bite shifts occlusal contacts entirely to terminal molars, increasing joint compressive forces.'}
                  {occTrigger === 'missing-post' &&
                    'Loss of ≥5 posterior teeth collapses vertical support and transfers heavy masticatory force directly onto the retrodiscal tissues.'}
                </p>
              </div>
            </div>
          </SandboxShell>
        </>
      }
      sandboxes2d={
        <>
          <SandboxShell
            kind="2D"
            indexNumber={1}
            title={meta.sandbox2dTitles[0]}
            subtitle="Deviation vs deflection & reciprocal click vs crepitus"
            pearl="Deviation (S-curve) returns to midline once the disc reduces; deflection (C-curve) shifts persistently toward the hypomobile or locked joint."
          >
            <div className="space-y-4">
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ['normal', 'Normal Path'],
                    ['ddwr', 'DDwR (S-Deviation)'],
                    ['ddwor', 'DDwoR (C-Deflection)'],
                    ['oa', 'Osteoarthritis (Crepitus)'],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setRdcMode(id)}
                    className={`min-h-[40px] px-3 rounded-lg text-xs font-semibold border cursor-pointer touch-manipulation ${
                      rdcMode === id
                        ? 'bg-[#1B3A8C] text-[#FAF8F3] border-[#C9A24B]'
                        : 'bg-[#FAF8F3] dark:bg-[#071330] text-[#0F1B33] dark:text-[#E2E8F0] border-[#E6E8EC] dark:border-[#1E3A7A]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <svg viewBox="0 0 380 140" className="w-full h-36 rounded-xl bg-[#FAF8F3] dark:bg-[#071330] border border-[#E6E8EC] dark:border-[#1E3A7A]">
                <line x1="95" y1="15" x2="95" y2="125" stroke="#94a3b8" strokeDasharray="4 4" />
                <text x="95" y="135" textAnchor="middle" fontSize="9" className="fill-[#4B5873] dark:fill-[#CBD5E1]">Midline Opening Trace</text>
                {rdcMode === 'normal' && <path d="M95,20 L95,115" stroke="#10b981" strokeWidth="4" fill="none" />}
                {rdcMode === 'ddwr' && <path d="M95,20 Q135,58 95,88 L95,115" stroke="#f59e0b" strokeWidth="4" fill="none" />}
                {rdcMode === 'ddwor' && <path d="M95,20 Q122,55 138,85" stroke="#ef4444" strokeWidth="4" fill="none" />}
                {rdcMode === 'oa' && <path d="M95,20 L103,45 L110,70 L118,95" stroke="#a855f7" strokeWidth="4" fill="none" />}
                {/* Acoustic signal preview */}
                <text x="275" y="25" textAnchor="middle" fontSize="10" className="fill-[#0B1F4D] dark:fill-[#FAF8F3] font-bold">Acoustic Waveform</text>
                <line x1="185" y1="75" x2="365" y2="75" stroke="#64748b" strokeWidth="1.5" />
                {rdcMode === 'ddwr' && (
                  <>
                    <path d="M225,75 L230,38 L235,108 L240,75" stroke="#C9A24B" strokeWidth="2.5" fill="none" />
                    <path d="M320,75 L324,52 L328,96 L332,75" stroke="#C9A24B" strokeWidth="2.5" fill="none" />
                  </>
                )}
                {rdcMode === 'oa' && (
                  <path d="M195,75 L205,62 L215,86 L225,58 L235,90 L245,63 L255,84 L265,60 L275,88 L285,65 L295,82 L305,62 L315,85 L325,67 L335,75" stroke="#a855f7" strokeWidth="2" fill="none" />
                )}
              </svg>
              <div className="text-xs text-[#4B5873] dark:text-[#CBD5E1]">
                {rdcMode === 'normal' && 'Straight midline opening (40–55 mm) without joint noises.'}
                {rdcMode === 'ddwr' && 'S-curve deviation corrects to midline after the sharp opening click spike; soft reciprocal click occurs on closing.'}
                {rdcMode === 'ddwor' && 'Restricted (<40 mm) persistent C-curve deflection toward the locked side; clicking has ceased.'}
                {rdcMode === 'oa' && 'Grating crepitus waveform from roughened, flattened osteophytic articular bone.'}
              </div>
            </div>
          </SandboxShell>

          <SandboxShell
            kind="2D"
            indexNumber={2}
            title={meta.sandbox2dTitles[1]}
            subtitle="Step-by-step clinical differentiation from Lecture 12"
            pearl="Myofascial Pain Dysfunction Syndrome (MPDS) typically causes diffuse morning muscular aching, whereas arthrogenous pain localizes tightly to the preauricular joint capsule and increases with loading."
          >
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setPainOrigin('muscle')}
                  className={`min-h-[42px] px-3 rounded-lg text-xs font-bold border cursor-pointer ${
                    painOrigin === 'muscle'
                      ? 'bg-[#1B3A8C] text-[#FAF8F3] border-[#C9A24B]'
                      : 'bg-[#FAF8F3] dark:bg-[#071330] border-[#E6E8EC] dark:border-[#1E3A7A]'
                  }`}
                >
                  Diffuse Morning Muscle Ache (MPDS)
                </button>
                <button
                  type="button"
                  onClick={() => setPainOrigin('joint')}
                  className={`min-h-[42px] px-3 rounded-lg text-xs font-bold border cursor-pointer ${
                    painOrigin === 'joint'
                      ? 'bg-[#1B3A8C] text-[#FAF8F3] border-[#C9A24B]'
                      : 'bg-[#FAF8F3] dark:bg-[#071330] border-[#E6E8EC] dark:border-[#1E3A7A]'
                  }`}
                >
                  Focal Preauricular Joint Pain
                </button>
              </div>
              {painOrigin === 'joint' ? (
                <div className="space-y-3">
                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        ['click', 'Clicking + Normal ROM'],
                        ['closed-lock', 'No Click + ROM <40 mm'],
                        ['crepitus', 'Coarse Crepitus + Bone Pain'],
                      ] as const
                    ).map(([k, lbl]) => (
                      <button
                        key={k}
                        type="button"
                        onClick={() => setJointLock(k)}
                        className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold border cursor-pointer ${
                          jointLock === k
                            ? 'bg-[#C9A24B] text-[#0B1F4D] border-[#C9A24B]'
                            : 'bg-[#FAF8F3] dark:bg-[#071330] border-[#E6E8EC] dark:border-[#1E3A7A]'
                        }`}
                      >
                        {lbl}
                      </button>
                    ))}
                  </div>
                  <div className="rounded-xl p-3 bg-[#FAF8F3] dark:bg-[#071330] border border-[#E6E8EC] dark:border-[#1E3A7A] text-xs leading-relaxed">
                    {jointLock === 'click' && 'Impression: Disc Displacement with Reduction (DDwR). Confirm clinically; conservative self-care & stabilization splint if symptomatic.'}
                    {jointLock === 'closed-lock' && 'Impression: Disc Displacement without Reduction (DDwoR). Consider MRI; physical therapy, NSAIDs, or arthrocentesis if refractory.'}
                    {jointLock === 'crepitus' && 'Impression: Degenerative Joint Disease (OA) or Rheumatoid Arthritis (symmetric). Order CBCT/CT for condylar flattening/osteophytes.'}
                  </div>
                </div>
              ) : (
                <div className="rounded-xl p-3 bg-[#FAF8F3] dark:bg-[#071330] border border-[#E6E8EC] dark:border-[#1E3A7A] text-xs leading-relaxed">
                  Impression: Extracapsular Myogenous TMD / MPDS. Look for masseter/temporalis trigger points, nocturnal bruxism, and stress perpetuating factors; avoid irreversible occlusal grinding.
                </div>
              )}
            </div>
          </SandboxShell>

          <SandboxShell
            kind="2D"
            indexNumber={3}
            title={meta.sandbox2dTitles[2]}
            subtitle="Match tissue target to radiographic modality"
            pearl="CBCT provides early cortical bone erosion sensitivity for RA/OA, while MRI uniquely visualizes the fibrocartilaginous disc and joint effusion without ionizing radiation."
          >
            <div className="space-y-4">
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ['mri', 'MRI (Gold Standard Soft)'],
                    ['cbct', 'CBCT / CT (Bone)'],
                    ['opg', 'OPG / Plain Films'],
                    ['us', 'Ultrasound (US)'],
                  ] as const
                ).map(([k, lbl]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setImagingModality(k)}
                    className={`min-h-[40px] px-3 rounded-lg text-xs font-semibold border cursor-pointer touch-manipulation ${
                      imagingModality === k
                        ? 'bg-[#1B3A8C] text-[#FAF8F3] border-[#C9A24B]'
                        : 'bg-[#FAF8F3] dark:bg-[#071330] border-[#E6E8EC] dark:border-[#1E3A7A]'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
              <div className="rounded-xl p-3.5 bg-[#FAF8F3] dark:bg-[#071330] border border-[#E6E8EC] dark:border-[#1E3A7A] text-xs space-y-1.5">
                {imagingModality === 'mri' && (
                  <>
                    <div className="font-bold text-[#1B3A8C] dark:text-[#DFB85E]">MRI (Open &amp; Closed Views)</div>
                    <p>Best for disc position, bilaminar tears, joint effusion, and marrow edema. Zero ionizing radiation.</p>
                  </>
                )}
                {imagingModality === 'cbct' && (
                  <>
                    <div className="font-bold text-[#1B3A8C] dark:text-[#DFB85E]">CBCT / Multidetector CT</div>
                    <p>Best for osseous pathology: condylar flattening, subchondral cysts, osteophytes, ankylosis (true bony vs false fibrous), and early RA erosions.</p>
                  </>
                )}
                {imagingModality === 'opg' && (
                  <>
                    <div className="font-bold text-[#1B3A8C] dark:text-[#DFB85E]">OPG / Transcranial / Transmaxillary</div>
                    <p>Rapid screening for gross asymmetry, fractures, or dental causes of pain; superimposition limits fine cortical detail.</p>
                  </>
                )}
                {imagingModality === 'us' && (
                  <>
                    <div className="font-bold text-[#1B3A8C] dark:text-[#DFB85E]">High-Resolution Ultrasound</div>
                    <p>Dynamic chairside assessment of lateral joint effusion and superficial disc movement, operator-dependent.</p>
                  </>
                )}
              </div>
            </div>
          </SandboxShell>

          <SandboxShell
            kind="2D"
            indexNumber={4}
            title={meta.sandbox2dTitles[3]}
            subtitle="Splint types and 2-needle superior compartment lavage"
            pearl="Never immobilize the TMJ long-term during conservative management; gentle physiotherapy + soft diet + warm compresses prevent fibrous ankylosis."
          >
            <div className="space-y-4">
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ['conservative', '1. Self-Care & Rx'],
                    ['stabilization-splint', '2. Hard Stabilization'],
                    ['soft-splint', '3. Soft Non-Occluding'],
                    ['arthrocentesis', '4. 2-Needle Lavage'],
                  ] as const
                ).map(([k, lbl]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setTxStage(k)}
                    className={`min-h-[40px] px-3 rounded-lg text-xs font-semibold border cursor-pointer touch-manipulation ${
                      txStage === k
                        ? 'bg-[#1B3A8C] text-[#FAF8F3] border-[#C9A24B]'
                        : 'bg-[#FAF8F3] dark:bg-[#071330] border-[#E6E8EC] dark:border-[#1E3A7A]'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
              {txStage === 'arthrocentesis' && (
                <label className="block text-xs font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">
                  Hydraulic Lavage Pressure / Washout: <span className="font-mono-tabular text-[#C9A24B]">{lavageFlow} mL Ringer’s</span>
                  <input
                    type="range"
                    min={10}
                    max={200}
                    value={lavageFlow}
                    onChange={(e) => setLavageFlow(Number(e.target.value))}
                    className="pd-slider mt-1"
                  />
                </label>
              )}
              <div className="rounded-xl p-3.5 bg-[#FAF8F3] dark:bg-[#071330] border border-[#E6E8EC] dark:border-[#1E3A7A] text-xs leading-relaxed">
                {txStage === 'conservative' &&
                  'Patient education, soft diet, warm moist heat, controlled opening exercises, NSAIDs (e.g., naproxen), short-term muscle relaxants/benzodiazepines, or TCAs/gabapentin for chronic pain.'}
                {txStage === 'stabilization-splint' &&
                  'Full-arch hard acrylic stabilization splint redistributes occlusal loads evenly, reduces masticatory EMG activity, and unloads inflamed retrodiscal tissues.'}
                {txStage === 'soft-splint' &&
                  'Soft resilient appliance cushions bruxism forces short-term; monitor closely as prolonged soft wear can sometimes stimulate clenching in select patients.'}
                {txStage === 'arthrocentesis' &&
                  `Two 19–21G needles enter the superior joint space: Ringers lactate (${lavageFlow} mL) breaks negative-pressure suction-cup adhesions and flushes inflammatory cytokines (IL-1/TNF-α) to mobilize a closed lock.`}
              </div>
            </div>
          </SandboxShell>
        </>
      }
    />
  );
}
