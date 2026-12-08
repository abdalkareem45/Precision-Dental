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

export type RestorationKind =
  | 'full-metal'
  | 'pfm'
  | 'all-ceramic'
  | 'partial-3-4'
  | 'partial-7-8'
  | 'post-crown'
  | 'inlay'
  | 'onlay'
  | 'pinlage';

interface RestorationSpec {
  id: RestorationKind;
  name: string;
  category: 'Extracoronal' | 'Intracoronal';
  coverage: string;
  material: string;
  summary: string;
}

const RESTORATION_SPECS: RestorationSpec[] = [
  {
    id: 'full-metal',
    name: 'Full Metal Crown',
    category: 'Extracoronal',
    coverage: 'Complete Crown',
    material: 'Gold alloy / metal alternative',
    summary:
      'Covers the entire coronal portion of the prepared tooth. Maximum strength and retention in non-aesthetic posterior zones.',
  },
  {
    id: 'pfm',
    name: 'PFM Crown',
    category: 'Extracoronal',
    coverage: 'Complete Crown',
    material: 'Combination (Metal coping + Porcelain)',
    summary:
      'Combines an internal cast metal substructure for strength with a tooth-colored porcelain outer layer for aesthetics.',
  },
  {
    id: 'all-ceramic',
    name: 'All-Ceramic Crown',
    category: 'Extracoronal',
    coverage: 'Complete Crown',
    material: 'Non-Metal (Zirconium / Porcelain)',
    summary:
      'Metal-free complete coverage restoration mimicking natural enamel translucency while protecting remaining tooth structure.',
  },
  {
    id: 'partial-3-4',
    name: '3/4 Partial Crown',
    category: 'Extracoronal',
    coverage: 'Partial Crown',
    material: 'Cast Metal Alloy',
    summary:
      'Covers lingual, mesial, distal, and occlusal surfaces while leaving the intact facial/buccal surface uncovered for conservation & aesthetics.',
  },
  {
    id: 'partial-7-8',
    name: '7/8 Partial Crown',
    category: 'Extracoronal',
    coverage: 'Partial Crown',
    material: 'Cast Metal Alloy',
    summary:
      'Covers 7/8 of the coronal surfaces, preserving only the mesiobuccal cusp wall intact for aesthetic concealment in premolars/molars.',
  },
  {
    id: 'post-crown',
    name: 'Post Crown',
    category: 'Extracoronal',
    coverage: 'Complete Replacement',
    material: 'Ceramic/Acrylic Crown + Metal Post',
    summary:
      'Replaces the natural crown entirely when coronal structure is lost, retaining itself via a metal post extending inside the root canal.',
  },
  {
    id: 'inlay',
    name: 'Inlay',
    category: 'Intracoronal',
    coverage: 'Intracoronal',
    material: 'Cast Gold / Ceramic',
    summary:
      'Seats strictly inside the prepared occlusal-proximal cavity walls without covering the occlusal cusps.',
  },
  {
    id: 'onlay',
    name: 'Onlay',
    category: 'Intracoronal',
    coverage: 'Intracoronal (Cusp Capping)',
    material: 'Cast Gold / Ceramic',
    summary:
      'Seats inside the cavity preparation while extending to cap and protect weakened occlusal cusps.',
  },
  {
    id: 'pinlage',
    name: 'Pinlage',
    category: 'Intracoronal',
    coverage: 'Intracoronal (Pin-Retained)',
    material: 'Cast Gold Alloy',
    summary:
      'Lingual/palatal cast veneer retained inside the tooth via parallel pins seated into prepared dentin pinholes.',
  },
];

const PRESETS: CameraPreset[] = [
  { id: 'iso', label: 'Isometric', position: [3.2, 2.5, 4.1], target: [0, 0.75, 0] },
  { id: 'buccal', label: 'Buccal', position: [0, 1.0, 4.6], target: [0, 0.7, 0] },
  { id: 'occlusal', label: 'Occlusal', position: [0, 4.8, 0.6], target: [0, 0.8, 0] },
  { id: 'lingual', label: 'Lingual', position: [0, 1.3, -4.6], target: [0, 0.7, 0] },
];

interface Props {
  theme: ThemeMode;
}

export const CrownTypes3DSandbox: React.FC<Props> = ({ theme }) => {
  const [selectedKind, setSelectedKind] = useState<RestorationKind>('pfm');
  const [explodeRatio, setExplodeRatio] = useState<number>(0.42);
  const [xrayMode, setXrayMode] = useState<boolean>(false);

  const spec = RESTORATION_SPECS.find((s) => s.id === selectedKind) || RESTORATION_SPECS[0];

  const stateRef = useRef({
    selectedKind,
    explodeRatio,
    xrayMode,
    currentLift: 0.42 * 1.4,
  });
  stateRef.current.selectedKind = selectedKind;
  stateRef.current.explodeRatio = explodeRatio;
  stateRef.current.xrayMode = xrayMode;

  const sceneRefs = useRef<{
    ctx: ThreeSceneContext;
    restorationGroups: Record<RestorationKind, THREE.Group>;
    fullPrepTooth: THREE.Group;
    naturalBuccalWall: THREE.Mesh;
    naturalMesiobuccalWall: THREE.Mesh;
    intracoronalHostTooth: THREE.Group;
    pulpCore: THREE.Mesh;
    rootCanalPostSocket: THREE.Mesh;
    enamelMat: THREE.MeshPhysicalMaterial;
    dentinMat: THREE.MeshStandardMaterial;
    restorationHolder: THREE.Group;
  } | null>(null);

  useEffect(() => {
    const refs = sceneRefs.current;
    if (!refs) return;

    const kind = selectedKind;
    (Object.keys(refs.restorationGroups) as RestorationKind[]).forEach((k) => {
      refs.restorationGroups[k].visible = k === kind;
    });

    const isIntracoronal = kind === 'inlay' || kind === 'onlay' || kind === 'pinlage';
    const isPost = kind === 'post-crown';
    refs.fullPrepTooth.visible = !isIntracoronal && !isPost;
    refs.intracoronalHostTooth.visible = isIntracoronal;
    refs.naturalBuccalWall.visible = kind === 'partial-3-4';
    refs.naturalMesiobuccalWall.visible = kind === 'partial-7-8';
    refs.rootCanalPostSocket.visible = isPost;

    if (xrayMode) {
      refs.enamelMat.transparent = true;
      refs.enamelMat.opacity = 0.28;
      refs.enamelMat.depthWrite = false;
      refs.dentinMat.transparent = true;
      refs.dentinMat.opacity = 0.35;
      refs.dentinMat.depthWrite = false;
      refs.pulpCore.visible = true;
    } else {
      refs.enamelMat.transparent = false;
      refs.enamelMat.opacity = 1;
      refs.enamelMat.depthWrite = true;
      refs.dentinMat.transparent = false;
      refs.dentinMat.opacity = 1;
      refs.dentinMat.depthWrite = true;
      refs.pulpCore.visible = true;
    }
    refs.enamelMat.needsUpdate = true;
    refs.dentinMat.needsUpdate = true;
    refs.ctx.requestRender();
  }, [selectedKind, xrayMode, explodeRatio]);

  const handleInitScene = (ctx: ThreeSceneContext) => {
    const mats = createDentalMaterials(ctx.isSoftwareGl);
    const { rootGroup } = ctx;

    // Grounded gingival pedestal
    const gingiva = createGingivaBlock(2.8, 0.55, 2.2, mats.gingiva, false);
    gingiva.position.set(0, -0.1, 0);
    rootGroup.add(gingiva);

    // Anatomical Root embedded beneath gingiva
    const rootModel = createToothRootGroup('multi-separated', mats.rootCementum);
    rootModel.position.set(0, 0.02, 0);
    rootGroup.add(rootModel);

    // Pulp chamber + root canals inside
    const pulpGeo = new THREE.CylinderGeometry(0.16, 0.08, 1.35, 16);
    const pulpCore = new THREE.Mesh(pulpGeo, mats.pulp);
    pulpCore.position.set(0, 0.15, 0);
    rootGroup.add(pulpCore);

    const rootCanalPostSocket = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.06, 1.25, 16),
      mats.dentin
    );
    rootCanalPostSocket.position.set(0, 0.05, 0);
    rootCanalPostSocket.visible = false;
    rootGroup.add(rootCanalPostSocket);

    // Prepared abutment stump (for extracoronal crowns)
    const fullPrepTooth = new THREE.Group();
    const prepStump = new THREE.Mesh(createPreparedAbutmentGeometry(0.56, 1.15, 0.78), mats.dentin);
    prepStump.castShadow = true;
    prepStump.receiveShadow = true;
    fullPrepTooth.add(prepStump);

    // Intact enamel collar for 3/4 and 7/8 partial crowns
    const buccalSliceGeo = new THREE.CylinderGeometry(0.62, 0.56, 1.16, 20, 1, false, -0.65, 1.3);
    const naturalBuccalWall = new THREE.Mesh(buccalSliceGeo, mats.enamel);
    naturalBuccalWall.position.set(0, 0.58, 0.03);
    naturalBuccalWall.visible = false;
    fullPrepTooth.add(naturalBuccalWall);

    const mbSliceGeo = new THREE.CylinderGeometry(0.62, 0.56, 1.16, 20, 1, false, -0.2, 0.75);
    const naturalMesiobuccalWall = new THREE.Mesh(mbSliceGeo, mats.enamel);
    naturalMesiobuccalWall.position.set(0.05, 0.58, 0.03);
    naturalMesiobuccalWall.visible = false;
    fullPrepTooth.add(naturalMesiobuccalWall);

    rootGroup.add(fullPrepTooth);

    // Intracoronal host tooth (unprepared natural enamel walls with occlusal box space)
    const intracoronalHostTooth = new THREE.Group();
    const hostBody = new THREE.Mesh(createSculptedCrownGeometry(1.32, 1.3, 1.22, 36), mats.enamel);
    hostBody.castShadow = true;
    hostBody.receiveShadow = true;
    intracoronalHostTooth.add(hostBody);
    intracoronalHostTooth.visible = false;
    rootGroup.add(intracoronalHostTooth);

    // Restorations holder (lifts vertically along Path of Insertion)
    const restorationHolder = new THREE.Group();
    rootGroup.add(restorationHolder);

    const buildCompleteCrown = (outerMat: THREE.Material, hasInnerCoping = false) => {
      const g = new THREE.Group();
      const shell = new THREE.Mesh(createSculptedCrownGeometry(1.34, 1.34, 1.24, 36), outerMat);
      shell.castShadow = true;
      shell.receiveShadow = true;
      g.add(shell);

      const collar = new THREE.Mesh(
        new THREE.TorusGeometry(0.58, 0.045, 12, 36),
        hasInnerCoping ? mats.chromeAlloy : outerMat
      );
      collar.rotation.x = Math.PI / 2;
      collar.position.y = 0.05;
      g.add(collar);

      if (hasInnerCoping) {
        const innerCoping = new THREE.Mesh(
          createPreparedAbutmentGeometry(0.58, 1.17, 0.8),
          mats.chromeAlloy
        );
        innerCoping.scale.set(1.03, 1.01, 1.03);
        g.add(innerCoping);
      }
      return g;
    };

    const fullMetalGroup = buildCompleteCrown(mats.goldAlloy, false);
    const pfmGroup = buildCompleteCrown(mats.porcelain, true);
    const allCeramicGroup = buildCompleteCrown(mats.porcelain, false);

    // 3/4 Partial Crown (leaves buccal arc open)
    const partial34Group = new THREE.Group();
    const arc34 = new THREE.Mesh(
      new THREE.CylinderGeometry(0.65, 0.61, 1.24, 32, 1, false, 0.65, Math.PI * 2 - 1.3),
      mats.goldAlloy
    );
    arc34.position.y = 0.63;
    arc34.castShadow = true;
    const occCap34 = new THREE.Mesh(
      new THREE.CylinderGeometry(0.61, 0.64, 0.22, 32, 1, false, 0.65, Math.PI * 2 - 1.3),
      mats.goldAlloy
    );
    occCap34.position.y = 1.22;
    partial34Group.add(arc34, occCap34);

    // 7/8 Partial Crown (leaves mesiobuccal arc open)
    const partial78Group = new THREE.Group();
    const arc78 = new THREE.Mesh(
      new THREE.CylinderGeometry(0.65, 0.61, 1.24, 32, 1, false, 0.55, Math.PI * 2 - 0.78),
      mats.goldAlloy
    );
    arc78.position.y = 0.63;
    arc78.castShadow = true;
    const occCap78 = new THREE.Mesh(
      new THREE.CylinderGeometry(0.61, 0.64, 0.22, 32, 1, false, 0.55, Math.PI * 2 - 0.78),
      mats.goldAlloy
    );
    occCap78.position.y = 1.22;
    partial78Group.add(arc78, occCap78);

    // Post Crown (replaces crown + post extending down into root canal)
    const postCrownGroup = buildCompleteCrown(mats.porcelain, false);
    const coreBuild = new THREE.Mesh(createPreparedAbutmentGeometry(0.45, 0.85, 0.75), mats.goldAlloy);
    coreBuild.position.y = 0.02;
    const dowelPost = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.055, 1.22, 20), mats.goldAlloy);
    dowelPost.position.y = -0.58;
    dowelPost.castShadow = true;
    postCrownGroup.add(coreBuild, dowelPost);

    // Inlay (MOD intracoronal occlusal-proximal restoration)
    const inlayGroup = new THREE.Group();
    const inlayIsthmus = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.34, 0.42), mats.goldAlloy);
    inlayIsthmus.position.set(0, 1.08, 0);
    inlayIsthmus.castShadow = true;
    const mesialBox = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.68, 0.64), mats.goldAlloy);
    mesialBox.position.set(-0.46, 0.88, 0);
    const distalBox = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.68, 0.64), mats.goldAlloy);
    distalBox.position.set(0.46, 0.88, 0);
    inlayGroup.add(inlayIsthmus, mesialBox, distalBox);

    // Onlay (intracoronal box + full cusp-capping occlusal shoe)
    const onlayGroup = new THREE.Group();
    const onlayShoe = new THREE.Mesh(
      createSculptedCrownGeometry(1.36, 0.42, 1.26, 32),
      mats.goldAlloy
    );
    onlayShoe.position.y = 0.96;
    onlayShoe.castShadow = true;
    const onlayBox = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.5, 0.48), mats.goldAlloy);
    onlayBox.position.y = 0.88;
    onlayGroup.add(onlayShoe, onlayBox);

    // Pinlage (palatal plate + 3 retention pins)
    const pinlageGroup = new THREE.Group();
    const palatalPlate = new THREE.Mesh(
      new THREE.CylinderGeometry(0.65, 0.6, 0.95, 24, 1, false, Math.PI * 0.65, Math.PI * 0.7),
      mats.goldAlloy
    );
    palatalPlate.position.set(0, 0.72, -0.04);
    palatalPlate.castShadow = true;
    pinlageGroup.add(palatalPlate);
    const pinOffsets: [number, number, number][] = [
      [-0.24, 0.85, -0.25],
      [0.24, 0.85, -0.25],
      [0, 0.55, -0.32],
    ];
    for (const [px, py, pz] of pinOffsets) {
      const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.03, 0.36, 12), mats.goldAlloy);
      pin.rotation.x = Math.PI / 2;
      pin.position.set(px, py, pz + 0.14);
      pinlageGroup.add(pin);
    }

    const restorationGroups: Record<RestorationKind, THREE.Group> = {
      'full-metal': fullMetalGroup,
      pfm: pfmGroup,
      'all-ceramic': allCeramicGroup,
      'partial-3-4': partial34Group,
      'partial-7-8': partial78Group,
      'post-crown': postCrownGroup,
      inlay: inlayGroup,
      onlay: onlayGroup,
      pinlage: pinlageGroup,
    };

    Object.values(restorationGroups).forEach((grp) => {
      grp.visible = false;
      restorationHolder.add(grp);
    });
    restorationGroups[stateRef.current.selectedKind].visible = true;

    sceneRefs.current = {
      ctx,
      restorationGroups,
      fullPrepTooth,
      naturalBuccalWall,
      naturalMesiobuccalWall,
      intracoronalHostTooth,
      pulpCore,
      rootCanalPostSocket,
      enamelMat: mats.enamel,
      dentinMat: mats.dentin,
      restorationHolder,
    };

    return () => {
      sceneRefs.current = null;
    };
  };

  const handleUpdateScene = (ctx: ThreeSceneContext, _elapsed: number, delta: number) => {
    const refs = sceneRefs.current;
    if (!refs) return;
    const targetLift = stateRef.current.explodeRatio * 1.45;
    const nextLift = THREE.MathUtils.damp(stateRef.current.currentLift, targetLift, 9, delta);
    stateRef.current.currentLift = nextLift;
    refs.restorationHolder.position.y = nextLift;
    if (Math.abs(targetLift - nextLift) > 0.004) {
      ctx.requestRender();
    }
  };

  const triggerExplodeChange = (val: number) => {
    setExplodeRatio(val);
    sceneRefs.current?.ctx.requestRender();
  };

  return (
    <SandboxShell
      indexLabel="Lab 1.1"
      modeLabel="3D Interactive Sandbox"
      title="Extracoronal vs. Intracoronal Restorations Explorer"
      subtitle="Inspect crown coverage classifications, materials, post-retained complete replacements, and intracoronal inlays, onlays, and pinlages in 3D."
      footerNote="Source: Lecture 1, pp. 1–2 (Types of Fixed Prostheses & Classifications of Crowns)."
      stage={
        <ThreeViewport
          theme={theme}
          presets={PRESETS}
          initialPresetId="iso"
          titleBadge={`${spec.name} · ${spec.category}`}
          onInitScene={handleInitScene}
          onUpdateScene={handleUpdateScene}
          triggerRenderKey={`${selectedKind}-${explodeRatio}-${xrayMode}`}
          dockContent={
            <button
              type="button"
              onClick={() => setXrayMode((v) => !v)}
              aria-pressed={xrayMode}
              className={`min-h-[34px] px-3 py-1 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                xrayMode
                  ? 'bg-[#C9A24B] text-[#0B1F4D]'
                  : 'bg-[#F1F3F7] text-[#28385E] hover:bg-[#E4E8F0] dark:bg-[#14254D] dark:text-[#D5DFF5]'
              }`}
            >
              {xrayMode ? 'Pulp X-Ray: ON' : 'Pulp X-Ray: OFF'}
            </button>
          }
        />
      }
      controls={
        <div className="flex flex-col justify-between h-full gap-4">
          <div className="space-y-4">
            <div>
              <div className="text-xs font-semibold text-[#5A6782] dark:text-[#9CB0D9] mb-2">
                Extracoronal Restorations (Seat Over Tooth)
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {RESTORATION_SPECS.filter((r) => r.category === 'Extracoronal').map((item) => {
                  const active = item.id === selectedKind;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedKind(item.id)}
                      className={`min-h-[40px] px-2.5 py-1.5 rounded-lg text-xs font-semibold text-left transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                          : 'bg-[#F4F5F8] text-[#0B1F4D] hover:bg-[#E6E8EC] dark:bg-[#132347] dark:text-[#DDE5F7] dark:hover:bg-[#1C3263]'
                      }`}
                    >
                      {item.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="text-xs font-semibold text-[#5A6782] dark:text-[#9CB0D9] mb-2">
                Intracoronal Restorations (Seat Inside Tooth)
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {RESTORATION_SPECS.filter((r) => r.category === 'Intracoronal').map((item) => {
                  const active = item.id === selectedKind;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedKind(item.id)}
                      className={`min-h-[40px] px-2.5 py-1.5 rounded-lg text-xs font-semibold text-center transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                          : 'bg-[#F4F5F8] text-[#0B1F4D] hover:bg-[#E6E8EC] dark:bg-[#132347] dark:text-[#DDE5F7] dark:hover:bg-[#1C3263]'
                      }`}
                    >
                      {item.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs font-semibold text-[#0B1F4D] dark:text-[#E9EDF5] mb-1">
                <label htmlFor="l1-explode-slider">Restoration Lift (Path of Insertion)</label>
                <span className="font-mono-tabular text-[#1B3A8C] dark:text-[#E6C675]">
                  {Math.round(explodeRatio * 100)}%
                </span>
              </div>
              <input
                id="l1-explode-slider"
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={explodeRatio}
                onChange={(e) => triggerExplodeChange(parseFloat(e.target.value))}
                className="pd-slider"
              />
            </div>
          </div>

          <div className="p-3.5 rounded-lg bg-[#FAF8F3] dark:bg-[#08132B] border border-[#E6E8EC] dark:border-[#1E3361] space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium text-[#5A6782] dark:text-[#9CB0D9]">
              <span>{spec.category}</span>
              <span aria-hidden="true">·</span>
              <span>{spec.coverage}</span>
              <span aria-hidden="true">·</span>
              <span>{spec.material}</span>
            </div>
            <p className="text-xs sm:text-sm text-[#0B1F4D] dark:text-[#E5EAF5] leading-relaxed">
              {spec.summary}
            </p>
          </div>
        </div>
      }
    />
  );
};
