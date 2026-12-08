import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ThreeViewport, type CameraPreset, type ThreeSceneContext } from '../dental3d/ThreeViewport';
import {
  createDentalMaterials,
  createGingivaBlock,
  createPreparedAbutmentGeometry,
  createSculptedCrownGeometry,
  createToothRootGroup,
} from '../dental3d/toothGeometry';
import { SandboxShell } from '../SandboxShell';
import type { ThemeMode } from '../../types/lecture';

type BridgePartId = 'retainer' | 'pontic' | 'connector' | 'abutment' | 'saddle' | 'span' | 'pier';

interface PartDescription {
  id: BridgePartId;
  name: string;
  definition: string;
}

const PART_DEFINITIONS: Record<BridgePartId, PartDescription> = {
  retainer: {
    id: 'retainer',
    name: 'Retainer (Major / Minor)',
    definition:
      'The part that seats over (on or in) the abutment tooth connecting the pontic to the abutment. Major if attached to a fixed connector; minor if attached to a movable connector.',
  },
  pontic: {
    id: 'pontic',
    name: 'Pontic (Suspended Member)',
    definition:
      'The suspended artificial member of a fixed partial denture that replaces the missing natural tooth and occupies its position.',
  },
  connector: {
    id: 'connector',
    name: 'Connector (Rigid / Movable)',
    definition:
      'Joins individual components of the bridge (retainer and pontics). Can be fixed (rigid) or movable (flexible).',
  },
  abutment: {
    id: 'abutment',
    name: 'Abutment Tooth',
    definition:
      'A natural tooth (or root) to which the fixed bridge is attached and cemented.',
  },
  saddle: {
    id: 'saddle',
    name: 'Saddle (Edentulous Ridge)',
    definition:
      'The area of the edentulous alveolar ridge over which the suspended pontic lies.',
  },
  span: {
    id: 'span',
    name: 'Span',
    definition:
      'The space between natural abutment teeth that is to be filled by one or more pontics.',
  },
  pier: {
    id: 'pier',
    name: 'Pier Abutment',
    definition:
      'An intermediate abutment standing between two end abutments and supporting two pontics, each attached to a further abutment (creating a 5-unit bridge).',
  },
};

const PRESETS: CameraPreset[] = [
  { id: 'iso', label: 'Isometric', position: [0.5, 3.3, 6.2], target: [0, 0.7, 0] },
  { id: 'buccal', label: 'Buccal', position: [0, 1.1, 6.8], target: [0, 0.7, 0] },
  { id: 'occlusal', label: 'Occlusal', position: [0, 6.8, 0.8], target: [0, 0.5, 0] },
];

interface Props {
  theme: ThemeMode;
}

export const BridgeAnatomy3DSandbox: React.FC<Props> = ({ theme }) => {
  const [selectedPart, setSelectedPart] = useState<BridgePartId>('pontic');
  const [seatingProgress, setSeatingProgress] = useState<number>(0.45);
  const [tiltAngleDeg, setTiltAngleDeg] = useState<number>(0);
  const [pierMode, setPierMode] = useState<boolean>(false);

  const clickableRef = useRef<THREE.Object3D[]>([]);
  const stateRef = useRef({
    selectedPart,
    seatingProgress,
    tiltAngleDeg,
    pierMode,
    currentLift: 0.55 * 1.6,
    currentTiltRad: 0,
  });
  stateRef.current.selectedPart = selectedPart;
  stateRef.current.seatingProgress = seatingProgress;
  stateRef.current.tiltAngleDeg = tiltAngleDeg;
  stateRef.current.pierMode = pierMode;

  const refs = useRef<{
    ctx: ThreeSceneContext;
    threeUnitGroup: THREE.Group;
    fiveUnitGroup: THREE.Group;
    bridgeSuperstructure3: THREE.Group;
    bridgeSuperstructure5: THREE.Group;
    tiltingAbutment3: THREE.Group;
    interferenceHalo: THREE.Mesh;
    partMeshes: Array<{ partId: BridgePartId; mesh: THREE.Mesh; defaultMat: THREE.Material }>;
    highlightMat: THREE.MeshStandardMaterial;
    warningMat: THREE.MeshStandardMaterial;
  } | null>(null);

  useEffect(() => {
    const r = refs.current;
    if (!r) return;
    r.threeUnitGroup.visible = !pierMode;
    r.fiveUnitGroup.visible = pierMode;

    for (const entry of r.partMeshes) {
      entry.mesh.material =
        entry.partId === selectedPart ? r.highlightMat : entry.defaultMat;
    }

    r.interferenceHalo.visible = Math.abs(tiltAngleDeg) > 6 && !pierMode && seatingProgress > 0.6;
    r.ctx.requestRender();
  }, [selectedPart, pierMode, tiltAngleDeg, seatingProgress]);

  const handleInitScene = (ctx: ThreeSceneContext) => {
    const mats = createDentalMaterials(ctx.isSoftwareGl);
    const { rootGroup } = ctx;
    const partMeshes: Array<{ partId: BridgePartId; mesh: THREE.Mesh; defaultMat: THREE.Material }> = [];
    clickableRef.current = [];

    const registerPart = (mesh: THREE.Mesh, partId: BridgePartId, defaultMat: THREE.Material) => {
      mesh.userData.partId = partId;
      partMeshes.push({ partId, mesh, defaultMat });
      clickableRef.current.push(mesh);
    };

    // === 3-UNIT BRIDGE ASSEMBLY ===
    const threeUnitGroup = new THREE.Group();
    const gingiva3 = createGingivaBlock(5.2, 0.65, 1.8, mats.gingiva, true);
    gingiva3.position.set(0, -0.05, 0);
    gingiva3.traverse((c) => {
      if (c instanceof THREE.Mesh) registerPart(c, 'saddle', mats.gingiva);
    });
    threeUnitGroup.add(gingiva3);

    // Left Abutment (fixed vertical)
    const leftAbGroup = new THREE.Group();
    leftAbGroup.position.set(-1.55, 0, 0);
    const leftRoot = createToothRootGroup('elliptic', mats.rootCementum);
    const leftPrep = new THREE.Mesh(createPreparedAbutmentGeometry(0.48, 1.05, 0.78), mats.dentin);
    leftPrep.castShadow = true;
    registerPart(leftPrep, 'abutment', mats.dentin);
    leftAbGroup.add(leftRoot, leftPrep);
    threeUnitGroup.add(leftAbGroup);

    // Right Abutment (can tilt to show Path of Insertion interference!)
    const tiltingAbutment3 = new THREE.Group();
    tiltingAbutment3.position.set(1.55, 0, 0);
    const rightRoot = createToothRootGroup('multi-separated', mats.rootCementum);
    const rightPrep = new THREE.Mesh(createPreparedAbutmentGeometry(0.54, 1.08, 0.78), mats.dentin);
    rightPrep.castShadow = true;
    registerPart(rightPrep, 'abutment', mats.dentin);
    tiltingAbutment3.add(rightRoot, rightPrep);
    threeUnitGroup.add(tiltingAbutment3);

    // Interference warning ring around tilted abutment margin
    const interferenceHalo = new THREE.Mesh(
      new THREE.TorusGeometry(0.66, 0.055, 12, 32),
      mats.warningRed
    );
    interferenceHalo.rotation.x = Math.PI / 2;
    interferenceHalo.position.set(1.55, 0.62, 0);
    interferenceHalo.visible = false;
    threeUnitGroup.add(interferenceHalo);

    // Span indicator bar between abutments
    const spanGuide = new THREE.Mesh(
      new THREE.BoxGeometry(1.8, 0.04, 0.14),
      mats.chromeAlloy
    );
    spanGuide.position.set(0, 0.06, 0.72);
    registerPart(spanGuide, 'span', mats.chromeAlloy);
    threeUnitGroup.add(spanGuide);

    // Bridge 3-Unit Superstructure (Retainer - Connector - Pontic - Connector - Retainer)
    const bridgeSuperstructure3 = new THREE.Group();
    const retLeft = new THREE.Mesh(createSculptedCrownGeometry(1.16, 1.24, 1.12), mats.porcelain);
    retLeft.position.set(-1.55, 0, 0);
    retLeft.castShadow = true;
    registerPart(retLeft, 'retainer', mats.porcelain);

    const retRight = new THREE.Mesh(createSculptedCrownGeometry(1.28, 1.24, 1.18), mats.porcelain);
    retRight.position.set(1.55, 0, 0);
    retRight.castShadow = true;
    registerPart(retRight, 'retainer', mats.porcelain);

    const ponticMid = new THREE.Mesh(createSculptedCrownGeometry(1.18, 1.08, 1.08), mats.porcelain);
    ponticMid.position.set(0, 0.12, 0);
    ponticMid.castShadow = true;
    registerPart(ponticMid, 'pontic', mats.porcelain);

    const connL = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.36, 0.42), mats.goldAlloy);
    connL.position.set(-0.78, 0.72, 0);
    registerPart(connL, 'connector', mats.goldAlloy);

    const connR = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.36, 0.42), mats.goldAlloy);
    connR.position.set(0.78, 0.72, 0);
    registerPart(connR, 'connector', mats.goldAlloy);

    bridgeSuperstructure3.add(retLeft, retRight, ponticMid, connL, connR);
    threeUnitGroup.add(bridgeSuperstructure3);
    rootGroup.add(threeUnitGroup);

    // === 5-UNIT PIER BRIDGE ASSEMBLY ===
    const fiveUnitGroup = new THREE.Group();
    fiveUnitGroup.visible = false;
    const gingiva5 = createGingivaBlock(7.6, 0.65, 1.8, mats.gingiva, false);
    gingiva5.position.set(0, -0.05, 0);
    fiveUnitGroup.add(gingiva5);

    const abPositions5 = [-2.7, 0, 2.7];
    abPositions5.forEach((px, idx) => {
      const ab = new THREE.Group();
      ab.position.set(px, 0, 0);
      ab.add(createToothRootGroup(idx === 2 ? 'multi-separated' : 'elliptic', mats.rootCementum));
      const prep = new THREE.Mesh(createPreparedAbutmentGeometry(0.44, 1.02, 0.78), mats.dentin);
      registerPart(prep, idx === 1 ? 'pier' : 'abutment', mats.dentin);
      ab.add(prep);
      fiveUnitGroup.add(ab);
    });

    const bridgeSuperstructure5 = new THREE.Group();
    [-2.7, 0, 2.7].forEach((px, idx) => {
      const ret = new THREE.Mesh(createSculptedCrownGeometry(1.06, 1.18, 1.04), mats.porcelain);
      ret.position.set(px, 0, 0);
      registerPart(ret, idx === 1 ? 'pier' : 'retainer', mats.porcelain);
      bridgeSuperstructure5.add(ret);
    });
    [-1.35, 1.35].forEach((px) => {
      const pon = new THREE.Mesh(createSculptedCrownGeometry(1.06, 1.04, 1.0), mats.porcelain);
      pon.position.set(px, 0.1, 0);
      registerPart(pon, 'pontic', mats.porcelain);
      bridgeSuperstructure5.add(pon);
    });
    [-2.02, -0.68, 0.68, 2.02].forEach((px) => {
      const conn = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.34, 0.38), mats.goldAlloy);
      conn.position.set(px, 0.7, 0);
      registerPart(conn, 'connector', mats.goldAlloy);
      bridgeSuperstructure5.add(conn);
    });
    fiveUnitGroup.add(bridgeSuperstructure5);
    rootGroup.add(fiveUnitGroup);

    refs.current = {
      ctx,
      threeUnitGroup,
      fiveUnitGroup,
      bridgeSuperstructure3,
      bridgeSuperstructure5,
      tiltingAbutment3,
      interferenceHalo,
      partMeshes,
      highlightMat: mats.highlightRoyal,
      warningMat: mats.warningRed,
    };

    return () => {
      refs.current = null;
    };
  };

  const handleUpdateScene = (ctx: ThreeSceneContext, _elapsed: number, delta: number) => {
    const r = refs.current;
    if (!r) return;
    const targetLift = (1 - stateRef.current.seatingProgress) * 1.65;
    const targetTilt = THREE.MathUtils.degToRad(stateRef.current.tiltAngleDeg);

    const nextLift = THREE.MathUtils.damp(stateRef.current.currentLift, targetLift, 9, delta);
    const nextTilt = THREE.MathUtils.damp(stateRef.current.currentTiltRad, targetTilt, 9, delta);

    stateRef.current.currentLift = nextLift;
    stateRef.current.currentTiltRad = nextTilt;

    r.bridgeSuperstructure3.position.y = nextLift;
    r.bridgeSuperstructure5.position.y = nextLift;
    r.tiltingAbutment3.rotation.z = -nextTilt;

    if (Math.abs(targetLift - nextLift) > 0.004 || Math.abs(targetTilt - nextTilt) > 0.002) {
      ctx.requestRender();
    }
  };

  const handlePointerClick = (intersects: THREE.Intersection[]) => {
    const hit = intersects.find((i) => i.object.userData?.partId);
    if (hit) {
      const pid = hit.object.userData.partId as BridgePartId;
      setSelectedPart(pid);
    }
  };

  const partInfo = PART_DEFINITIONS[selectedPart];
  const hasInterference = Math.abs(tiltAngleDeg) > 6 && !pierMode;

  return (
    <SandboxShell
      indexLabel="Lab 1.2"
      modeLabel="3D Interactive Sandbox"
      title="Fixed Partial Denture Anatomy & Path of Insertion"
      subtitle="Tap any 3D bridge part to inspect its terminology, slide the bridge along its path of insertion, and test how abutment tilt creates seating interference."
      footerNote="Source: Lecture 1, pp. 3–4 (Components of the Bridge, Definitions & Path of Insertion)."
      stage={
        <ThreeViewport
          theme={theme}
          presets={PRESETS}
          initialPresetId="iso"
          titleBadge={pierMode ? '5-Unit Pier Bridge' : '3-Unit Posterior Bridge'}
          interactionHint="Tap any tooth/component to inspect · Drag to orbit"
          clickableObjectsRef={clickableRef}
          onPointerClick={handlePointerClick}
          onInitScene={handleInitScene}
          onUpdateScene={handleUpdateScene}
          triggerRenderKey={`${selectedPart}-${seatingProgress}-${tiltAngleDeg}-${pierMode}`}
          dockContent={
            <button
              type="button"
              onClick={() => {
                const next = !pierMode;
                setPierMode(next);
                setSelectedPart(next ? 'pier' : 'pontic');
              }}
              className={`min-h-[34px] px-3 py-1 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                pierMode
                  ? 'bg-[#C9A24B] text-[#0B1F4D]'
                  : 'bg-[#F1F3F7] text-[#28385E] hover:bg-[#E4E8F0] dark:bg-[#14254D] dark:text-[#D5DFF5]'
              }`}
            >
              {pierMode ? 'Switch to 3-Unit Bridge' : 'Show Pier Abutment (5-Unit)'}
            </button>
          }
        />
      }
      controls={
        <div className="flex flex-col justify-between h-full gap-4">
          <div className="space-y-4">
            <div>
              <div className="text-xs font-semibold text-[#5A6782] dark:text-[#9CB0D9] mb-2">
                Select Bridge Term / Component
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(Object.keys(PART_DEFINITIONS) as BridgePartId[]).map((pid) => {
                  if (pid === 'pier' && !pierMode) return null;
                  const active = pid === selectedPart;
                  return (
                    <button
                      key={pid}
                      type="button"
                      onClick={() => setSelectedPart(pid)}
                      className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors capitalize cursor-pointer ${
                        active
                          ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                          : 'bg-[#F4F5F8] text-[#0B1F4D] hover:bg-[#E6E8EC] dark:bg-[#132347] dark:text-[#DDE5F7] dark:hover:bg-[#1C3263]'
                      }`}
                    >
                      {pid}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs font-semibold text-[#0B1F4D] dark:text-[#E9EDF5] mb-1">
                <label htmlFor="l1-seat-slider">Path of Insertion Seating</label>
                <span className="font-mono-tabular text-[#1B3A8C] dark:text-[#E6C675]">
                  {Math.round(seatingProgress * 100)}% seated
                </span>
              </div>
              <input
                id="l1-seat-slider"
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={seatingProgress}
                onChange={(e) => setSeatingProgress(parseFloat(e.target.value))}
                className="pd-slider"
              />
            </div>

            {!pierMode && (
              <div>
                <div className="flex items-center justify-between text-xs font-semibold text-[#0B1F4D] dark:text-[#E9EDF5] mb-1">
                  <label htmlFor="l1-tilt-slider">Distal Abutment Parallelism Error</label>
                  <span className="font-mono-tabular text-[#1B3A8C] dark:text-[#E6C675]">
                    {tiltAngleDeg}°
                  </span>
                </div>
                <input
                  id="l1-tilt-slider"
                  type="range"
                  min={-18}
                  max={18}
                  step={1}
                  value={tiltAngleDeg}
                  onChange={(e) => setTiltAngleDeg(parseInt(e.target.value, 10))}
                  className="pd-slider"
                />
                <div
                  className={`mt-1.5 text-xs font-semibold ${
                    hasInterference
                      ? 'text-rose-700 dark:text-rose-400'
                      : 'text-emerald-700 dark:text-emerald-400'
                  }`}
                >
                  {hasInterference
                    ? 'Warning: Path interference & lateral force on tilted abutment'
                    : 'Clear Path: Parallel walls seat without lateral interference'}
                </div>
              </div>
            )}
          </div>

          <div className="p-3.5 rounded-lg bg-[#FAF8F3] dark:bg-[#08132B] border border-[#E6E8EC] dark:border-[#1E3361] space-y-1">
            <div className="text-xs font-bold text-[#1B3A8C] dark:text-[#E6C675]">
              {partInfo.name}
            </div>
            <p className="text-xs sm:text-sm text-[#0B1F4D] dark:text-[#E5EAF5] leading-relaxed">
              {partInfo.definition}
            </p>
          </div>
        </div>
      }
    />
  );
};
