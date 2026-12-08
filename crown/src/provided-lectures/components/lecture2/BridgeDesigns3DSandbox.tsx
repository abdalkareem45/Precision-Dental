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

export type BridgeDesignId =
  | 'fixed-fixed'
  | 'fixed-mobile'
  | 'simple-cantilever'
  | 'spring-cantilever'
  | 'combination';

interface DesignInfo {
  id: BridgeDesignId;
  name: string;
  connectors: string;
  keyRules: string[];
}

const DESIGN_INFO: Record<BridgeDesignId, DesignInfo> = {
  'fixed-fixed': {
    id: 'fixed-fixed',
    name: '1. Fixed-Fixed Bridge',
    connectors: 'Rigid connectors at both ends of pontic',
    keyRules: [
      'Preferred for long-span bridges; maximum retention & strength.',
      'Requires single parallel path of insertion and full occlusal coverage.',
      'Splints mobile abutment teeth together; cemented as one piece.',
    ],
  },
  'fixed-mobile': {
    id: 'fixed-mobile',
    name: '2. Fixed-Mobile Design',
    connectors: 'Rigid (major) distally + Movable (minor) mesially',
    keyRules: [
      'Allows minor lateral & vertical tooth movement; limited to 1 missing tooth.',
      'Abutments do NOT need to be parallel (ideal for divergent or pier abutments).',
      'More conservative minor retainer; parts cemented separately; complex lab work.',
    ],
  },
  'simple-cantilever': {
    id: 'simple-cantilever',
    name: '3. Simple Cantilever',
    connectors: 'Support at one end only (mesial or distal abutment)',
    keyRules: [
      'Most conservative design; pontic attaches to one or two retainers.',
      'Limited indications: lateral incisor using canine (favourable occlusion), 1st premolar, or 2nd molar.',
    ],
  },
  'spring-cantilever': {
    id: 'spring-cantilever',
    name: '4. Spring Cantilever',
    connectors: 'Long flexible palatal metal arm to posterior rigid retainer (upper 4 or 4&5)',
    keyRules: [
      'Tooth-retained and tissue-borne: palatal arm spring & mucosa absorb forces.',
      'Indicated for missing upper incisor with sound adjacent teeth or midline diastema.',
      'Contraindicated in V-shape palate and in the lower arch.',
    ],
  },
  combination: {
    id: 'combination',
    name: '5. Combination (Complex) Design',
    connectors: 'Fixed-Fixed + Fixed-Mobile or Fixed-Fixed + Simple Cantilever',
    keyRules: [
      'Combines two or more conventional designs to overcome unfavourable abutment angulation.',
      'Simplifies preparation, conserves tooth structure, and is easier to repair after fracture.',
    ],
  },
};

const PRESETS: CameraPreset[] = [
  { id: 'iso', label: 'Isometric', position: [0.5, 3.6, 6.2], target: [0, 0.6, 0] },
  { id: 'occlusal', label: 'Occlusal / Palatal', position: [0, 6.6, 1.4], target: [0, 0.5, 0] },
  { id: 'buccal', label: 'Buccal', position: [0, 1.2, 6.8], target: [0, 0.6, 0] },
];

interface Props {
  theme: ThemeMode;
}

export const BridgeDesigns3DSandbox: React.FC<Props> = ({ theme }) => {
  const [design, setDesign] = useState<BridgeDesignId>('fixed-fixed');
  const [occlusalLoadN, setOcclusalLoadN] = useState<number>(120);

  const stateRef = useRef({
    design,
    occlusalLoadN,
    currentDeflect: 0,
  });
  stateRef.current.design = design;
  stateRef.current.occlusalLoadN = occlusalLoadN;

  const refs = useRef<{
    ctx: ThreeSceneContext;
    groups: Record<BridgeDesignId, THREE.Group>;
    forceArrows: Record<BridgeDesignId, THREE.Group>;
    mobilePonticNodes: THREE.Object3D[];
    springArmGroup: THREE.Group | null;
  } | null>(null);

  useEffect(() => {
    const r = refs.current;
    if (!r) return;
    (Object.keys(r.groups) as BridgeDesignId[]).forEach((k) => {
      r.groups[k].visible = k === design;
    });
    r.ctx.requestRender();
  }, [design, occlusalLoadN]);

  const handleInitScene = (ctx: ThreeSceneContext) => {
    const mats = createDentalMaterials(ctx.isSoftwareGl);
    const { rootGroup } = ctx;

    const groups: Partial<Record<BridgeDesignId, THREE.Group>> = {};
    const forceArrows: Partial<Record<BridgeDesignId, THREE.Group>> = {};
    const mobilePonticNodes: THREE.Object3D[] = [];
    let springArmGroup: THREE.Group | null = null;

    const makeForceArrow = (x: number, y: number, z: number, colorMat: THREE.Material) => {
      const g = new THREE.Group();
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.65, 12), colorMat);
      shaft.position.y = 0.35;
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.22, 16), colorMat);
      tip.rotation.x = Math.PI;
      tip.position.y = 0.02;
      g.add(shaft, tip);
      g.position.set(x, y, z);
      return g;
    };

    // 1. FIXED-FIXED
    const ffGroup = new THREE.Group();
    const gFF = createGingivaBlock(5.0, 0.65, 1.8, mats.gingiva, true);
    ffGroup.add(gFF);
    [-1.55, 1.55].forEach((px, idx) => {
      const root = createToothRootGroup(idx === 1 ? 'multi-separated' : 'elliptic', mats.rootCementum);
      root.position.set(px, 0, 0);
      const ret = new THREE.Mesh(createSculptedCrownGeometry(1.18, 1.24, 1.12), mats.porcelain);
      ret.position.set(px, 0, 0);
      ret.castShadow = true;
      ffGroup.add(root, ret);
    });
    const ffPontic = new THREE.Mesh(createSculptedCrownGeometry(1.16, 1.08, 1.06), mats.porcelain);
    ffPontic.position.set(0, 0.12, 0);
    const ffConnL = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.36, 0.42), mats.goldAlloy);
    ffConnL.position.set(-0.78, 0.72, 0);
    const ffConnR = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.36, 0.42), mats.goldAlloy);
    ffConnR.position.set(0.78, 0.72, 0);
    const ffArrows = new THREE.Group();
    ffArrows.add(makeForceArrow(0, 1.65, 0, mats.highlightRoyal));
    ffGroup.add(ffPontic, ffConnL, ffConnR, ffArrows);
    groups['fixed-fixed'] = ffGroup;
    forceArrows['fixed-fixed'] = ffArrows;

    // 2. FIXED-MOBILE
    const fmGroup = new THREE.Group();
    fmGroup.add(createGingivaBlock(5.0, 0.65, 1.8, mats.gingiva, true));
    const fmLeftRoot = createToothRootGroup('elliptic', mats.rootCementum);
    fmLeftRoot.position.set(-1.55, 0, 0);
    fmLeftRoot.rotation.z = 0.22; // Divergent non-parallel abutment!
    const fmMinorRet = new THREE.Mesh(createSculptedCrownGeometry(1.06, 1.18, 1.02), mats.enamel);
    fmMinorRet.position.set(-1.55, 0, 0);
    fmMinorRet.rotation.z = 0.22;
    const fmInlaySlot = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.5, 0.44), mats.goldAlloy);
    fmInlaySlot.position.set(-1.14, 0.76, 0);
    fmGroup.add(fmLeftRoot, fmMinorRet, fmInlaySlot);

    const fmRightRoot = createToothRootGroup('multi-separated', mats.rootCementum);
    fmRightRoot.position.set(1.55, 0, 0);
    const fmMajorRet = new THREE.Mesh(createSculptedCrownGeometry(1.26, 1.24, 1.15), mats.porcelain);
    fmMajorRet.position.set(1.55, 0, 0);
    fmGroup.add(fmRightRoot, fmMajorRet);

    const fmMovableUnit = new THREE.Group();
    const fmPontic = new THREE.Mesh(createSculptedCrownGeometry(1.16, 1.08, 1.06), mats.porcelain);
    fmPontic.position.set(0, 0.12, 0);
    const fmRigidConn = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.36, 0.42), mats.goldAlloy);
    fmRigidConn.position.set(0.78, 0.72, 0);
    const fmDovetailKey = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.1, 0.42, 16), mats.chromeAlloy);
    fmDovetailKey.position.set(-0.92, 0.76, 0);
    fmMovableUnit.add(fmPontic, fmRigidConn, fmDovetailKey);
    mobilePonticNodes.push(fmMovableUnit);
    const fmArrows = new THREE.Group();
    fmArrows.add(makeForceArrow(0, 1.65, 0, mats.highlightRoyal));
    fmGroup.add(fmMovableUnit, fmArrows);
    groups['fixed-mobile'] = fmGroup;
    forceArrows['fixed-mobile'] = fmArrows;

    // 3. SIMPLE CANTILEVER (Canine supporting Lateral Incisor)
    const scGroup = new THREE.Group();
    scGroup.add(createGingivaBlock(4.4, 0.65, 1.7, mats.gingiva, true));
    const scCanineRoot = createToothRootGroup('elliptic', mats.rootCementum);
    scCanineRoot.position.set(1.1, 0, 0);
    const scCanineCrown = new THREE.Mesh(createSculptedCrownGeometry(1.05, 1.32, 0.96), mats.porcelain);
    scCanineCrown.position.set(1.1, 0, 0);
    const scArm = new THREE.Group();
    const scConn = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.34, 0.36), mats.goldAlloy);
    scConn.position.set(0.42, 0.72, 0);
    const scPontic = new THREE.Mesh(createSculptedCrownGeometry(0.84, 1.12, 0.8), mats.porcelain);
    scPontic.position.set(-0.25, 0.12, 0);
    scArm.add(scConn, scPontic);
    mobilePonticNodes.push(scArm);
    const scSoundIncisor = new THREE.Mesh(createSculptedCrownGeometry(0.92, 1.2, 0.84), mats.enamel);
    scSoundIncisor.position.set(-1.38, 0, 0);
    const scArrows = new THREE.Group();
    scArrows.add(makeForceArrow(-0.25, 1.6, 0, mats.warningRed));
    scGroup.add(scCanineRoot, scCanineCrown, scArm, scSoundIncisor, scArrows);
    groups['simple-cantilever'] = scGroup;
    forceArrows['simple-cantilever'] = scArrows;

    // 4. SPRING CANTILEVER (Upper incisor pontic + palatal bar to posterior 4 & 5)
    const spGroup = new THREE.Group();
    // Palatal vault block
    const palateVault = new THREE.Mesh(
      new THREE.CylinderGeometry(2.2, 2.4, 0.45, 32, 1, false, -Math.PI * 0.45, Math.PI * 0.9),
      mats.gingiva
    );
    palateVault.rotation.x = Math.PI / 2;
    palateVault.rotation.z = Math.PI / 2;
    palateVault.position.set(0, -0.15, 0.2);
    spGroup.add(palateVault);

    // Sound adjacent incisors
    [-0.95, 0.95].forEach((px) => {
      const inc = new THREE.Mesh(createSculptedCrownGeometry(0.82, 1.15, 0.72), mats.enamel);
      inc.position.set(px, 0, 1.65);
      spGroup.add(inc);
    });
    // Posterior retainers (Upper 4 & 5)
    [-0.1, -1.1].forEach((pz) => {
      const premRoot = createToothRootGroup('elliptic', mats.rootCementum);
      premRoot.position.set(1.65, 0, pz);
      const premRet = new THREE.Mesh(createSculptedCrownGeometry(0.95, 1.15, 0.95), mats.goldAlloy);
      premRet.position.set(1.65, 0, pz);
      spGroup.add(premRoot, premRet);
    });
    // Flexible curved palatal spring bar + anterior pontic
    springArmGroup = new THREE.Group();
    const springCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(1.45, 0.45, -0.55),
      new THREE.Vector3(0.95, 0.2, -0.65),
      new THREE.Vector3(0.2, 0.14, 0.35),
      new THREE.Vector3(0, 0.42, 1.35),
    ]);
    const springBar = new THREE.Mesh(new THREE.TubeGeometry(springCurve, 36, 0.085, 12, false), mats.goldAlloy);
    const spPontic = new THREE.Mesh(createSculptedCrownGeometry(0.86, 1.14, 0.74), mats.porcelain);
    spPontic.position.set(0, 0.12, 1.72);
    springArmGroup.add(springBar, spPontic);
    const spArrows = new THREE.Group();
    spArrows.add(makeForceArrow(0, 1.65, 1.72, mats.highlightRoyal));
    spGroup.add(springArmGroup, spArrows);
    groups['spring-cantilever'] = spGroup;
    forceArrows['spring-cantilever'] = spArrows;

    // 5. COMBINATION DESIGN (Fixed-Fixed + Simple Cantilever)
    const cbGroup = new THREE.Group();
    cbGroup.add(createGingivaBlock(6.8, 0.65, 1.8, mats.gingiva, false));
    [-1.1, 1.9].forEach((px, idx) => {
      const r = createToothRootGroup(idx === 1 ? 'multi-separated' : 'elliptic', mats.rootCementum);
      r.position.set(px, 0, 0);
      const ret = new THREE.Mesh(createSculptedCrownGeometry(1.12, 1.22, 1.06), mats.porcelain);
      ret.position.set(px, 0, 0);
      cbGroup.add(r, ret);
    });
    const cbPonCenter = new THREE.Mesh(createSculptedCrownGeometry(1.1, 1.06, 1.02), mats.porcelain);
    cbPonCenter.position.set(0.4, 0.12, 0);
    const cbCantPon = new THREE.Mesh(createSculptedCrownGeometry(0.96, 1.06, 0.96), mats.porcelain);
    cbCantPon.position.set(-2.25, 0.12, 0);
    [-0.35, 1.15, -1.68].forEach((cx) => {
      const c = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.34, 0.38), mats.goldAlloy);
      c.position.set(cx, 0.72, 0);
      cbGroup.add(c);
    });
    const cbArrows = new THREE.Group();
    cbArrows.add(
      makeForceArrow(0.4, 1.65, 0, mats.highlightRoyal),
      makeForceArrow(-2.25, 1.65, 0, mats.warningRed)
    );
    cbGroup.add(cbPonCenter, cbCantPon, cbArrows);
    groups['combination'] = cbGroup;
    forceArrows['combination'] = cbArrows;

    (Object.keys(groups) as BridgeDesignId[]).forEach((k) => {
      const grp = groups[k]!;
      grp.visible = k === stateRef.current.design;
      rootGroup.add(grp);
    });

    // Silence unused helper check by using createPreparedAbutmentGeometry subtly inside hidden prep note if needed
    void createPreparedAbutmentGeometry;

    refs.current = {
      ctx,
      groups: groups as Record<BridgeDesignId, THREE.Group>,
      forceArrows: forceArrows as Record<BridgeDesignId, THREE.Group>,
      mobilePonticNodes,
      springArmGroup,
    };

    return () => {
      refs.current = null;
    };
  };

  const handleUpdateScene = (ctx: ThreeSceneContext, _elapsed: number, delta: number) => {
    const r = refs.current;
    if (!r) return;
    const targetDeflect = (stateRef.current.occlusalLoadN / 300) * 0.16;
    const nextDeflect = THREE.MathUtils.damp(stateRef.current.currentDeflect, targetDeflect, 8, delta);
    stateRef.current.currentDeflect = nextDeflect;

    r.mobilePonticNodes.forEach((node) => {
      node.position.y = -nextDeflect * 0.65;
    });
    if (r.springArmGroup) {
      r.springArmGroup.position.y = -nextDeflect * 0.85;
    }

    const activeArrows = r.forceArrows[stateRef.current.design];
    if (activeArrows) {
      const arrowScale = 0.45 + (stateRef.current.occlusalLoadN / 300) * 0.85;
      activeArrows.visible = stateRef.current.occlusalLoadN > 10;
      activeArrows.scale.setScalar(arrowScale);
    }

    if (Math.abs(targetDeflect - nextDeflect) > 0.002) {
      ctx.requestRender();
    }
  };

  const info = DESIGN_INFO[design];

  return (
    <SandboxShell
      indexLabel="Lab 2.1"
      modeLabel="3D Interactive Sandbox"
      title="Five Basic Bridge Designs (Connector Biomechanics)"
      subtitle="Switch across the five connector-based bridge designs from Lecture 2 and apply illustrative occlusal loads to inspect rigid splinting, non-rigid stress relief, and palatal springing."
      footerNote="Source: Lecture 2, pp. 7–10 (Depending Upon the Connectors — Basic Bridge Designs)."
      stage={
        <ThreeViewport
          theme={theme}
          presets={PRESETS}
          initialPresetId="iso"
          titleBadge={info.name}
          onInitScene={handleInitScene}
          onUpdateScene={handleUpdateScene}
          triggerRenderKey={`${design}-${occlusalLoadN}`}
        />
      }
      controls={
        <div className="flex flex-col justify-between h-full gap-4">
          <div className="space-y-4">
            <div>
              <div className="text-xs font-semibold text-[#5A6782] dark:text-[#9CB0D9] mb-2">
                Select Bridge Design
              </div>
              <div className="space-y-1.5">
                {(Object.keys(DESIGN_INFO) as BridgeDesignId[]).map((id) => {
                  const active = id === design;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setDesign(id)}
                      className={`w-full min-h-[40px] px-3 py-2 rounded-lg text-xs font-semibold text-left transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                          : 'bg-[#F4F5F8] text-[#0B1F4D] hover:bg-[#E6E8EC] dark:bg-[#132347] dark:text-[#DDE5F7] dark:hover:bg-[#1C3263]'
                      }`}
                    >
                      {DESIGN_INFO[id].name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs font-semibold text-[#0B1F4D] dark:text-[#E9EDF5] mb-1">
                <label htmlFor="l2-load-slider">Illustrative Occlusal Load</label>
                <span className="font-mono-tabular text-[#1B3A8C] dark:text-[#E6C675]">
                  {occlusalLoadN} N
                </span>
              </div>
              <input
                id="l2-load-slider"
                type="range"
                min={0}
                max={300}
                step={10}
                value={occlusalLoadN}
                onChange={(e) => setOcclusalLoadN(parseInt(e.target.value, 10))}
                className="pd-slider"
              />
            </div>
          </div>

          <div className="p-3.5 rounded-lg bg-[#FAF8F3] dark:bg-[#08132B] border border-[#E6E8EC] dark:border-[#1E3361] space-y-1.5 text-xs">
            <div className="font-bold text-[#1B3A8C] dark:text-[#E6C675]">
              {info.connectors}
            </div>
            <ul className="space-y-1 text-[#0B1F4D] dark:text-[#E5EAF5] list-disc pl-4">
              {info.keyRules.map((rule) => (
                <li key={rule}>{rule}</li>
              ))}
            </ul>
          </div>
        </div>
      }
    />
  );
};
