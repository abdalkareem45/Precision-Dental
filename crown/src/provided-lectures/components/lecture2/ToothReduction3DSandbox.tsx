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

type ReductionCategory =
  | 'conventional'
  | 'resin-bonded'
  | 'hybrid'
  | 'implant-fpd'
  | 'andrews-removable';

interface CategorySpec {
  id: ReductionCategory;
  name: string;
  prepDegree: string;
  description: string;
}

const CATEGORIES: CategorySpec[] = [
  {
    id: 'conventional',
    name: '1. Conventional Bridge',
    prepDegree: 'Substantial tooth reduction',
    description:
      'Both abutment teeth undergo substantial full-crown reduction to house major retainers with maximum mechanical retention.',
  },
  {
    id: 'resin-bonded',
    name: '2. Minimally-Prepared (Resin-Bonded)',
    prepDegree: 'Unprepared / minimal lingual enamel prep',
    description:
      'Adhesive / acid-etched bridge luted to minimally prepared lingual/palatal surfaces of abutments with resin adhesives, preserving facial enamel.',
  },
  {
    id: 'hybrid',
    name: '3. Hybrid Bridge',
    prepDegree: 'Conventional + Minimally Prepared',
    description:
      'Combines a conventional major retainer on one abutment with a minimally prepared minor retainer carrying a movable connector on the other.',
  },
  {
    id: 'implant-fpd',
    name: '4. Implant-Supported FPD',
    prepDegree: 'Zero natural tooth reduction',
    description:
      'Totally supported by titanium implant fixtures in bone rather than adjoining natural teeth; may be dentist-retrievable or patient-removable.',
  },
  {
    id: 'andrews-removable',
    name: '5. Andrew’s Removable Bridge',
    prepDegree: 'Fixed tooth-supported bar + removable flange',
    description:
      'Tooth-supported bridge combining a fixed bar over an edentulous ridge with a severe vertical defect and a removable aesthetic/flange component.',
  },
];

const PRESETS: CameraPreset[] = [
  { id: 'iso', label: 'Isometric', position: [0.6, 3.2, 6.0], target: [0, 0.7, 0] },
  { id: 'lingual', label: 'Lingual / Palatal', position: [0, 2.2, -5.8], target: [0, 0.6, 0] },
  { id: 'buccal', label: 'Buccal', position: [0, 1.0, 6.2], target: [0, 0.6, 0] },
];

interface Props {
  theme: ThemeMode;
}

export const ToothReduction3DSandbox: React.FC<Props> = ({ theme }) => {
  const [category, setCategory] = useState<ReductionCategory>('resin-bonded');
  const [liftRatio, setLiftRatio] = useState<number>(0.45);

  const stateRef = useRef({
    category,
    liftRatio,
    currentLift: 0.45 * 1.4,
  });
  stateRef.current.category = category;
  stateRef.current.liftRatio = liftRatio;

  const refs = useRef<{
    ctx: ThreeSceneContext;
    assemblies: Record<ReductionCategory, { base: THREE.Group; removable: THREE.Group }>;
  } | null>(null);

  useEffect(() => {
    const r = refs.current;
    if (!r) return;
    (Object.keys(r.assemblies) as ReductionCategory[]).forEach((k) => {
      const visible = k === category;
      r.assemblies[k].base.visible = visible;
      r.assemblies[k].removable.visible = visible;
    });
    r.ctx.requestRender();
  }, [category, liftRatio]);

  const handleInitScene = (ctx: ThreeSceneContext) => {
    const mats = createDentalMaterials(ctx.isSoftwareGl);
    const { rootGroup } = ctx;

    const assemblies = {} as Record<ReductionCategory, { base: THREE.Group; removable: THREE.Group }>;

    // 1. Conventional
    const convBase = new THREE.Group();
    convBase.add(createGingivaBlock(5.0, 0.65, 1.8, mats.gingiva, true));
    [-1.5, 1.5].forEach((px, idx) => {
      const r = createToothRootGroup(idx === 1 ? 'multi-separated' : 'elliptic', mats.rootCementum);
      r.position.set(px, 0, 0);
      const p = new THREE.Mesh(createPreparedAbutmentGeometry(0.5, 1.08, 0.74), mats.dentin);
      p.position.set(px, 0, 0);
      convBase.add(r, p);
    });
    const convRem = new THREE.Group();
    [-1.5, 1.5].forEach((px) => {
      const c = new THREE.Mesh(createSculptedCrownGeometry(1.22, 1.24, 1.12), mats.porcelain);
      c.position.set(px, 0, 0);
      convRem.add(c);
    });
    const convPon = new THREE.Mesh(createSculptedCrownGeometry(1.16, 1.08, 1.06), mats.porcelain);
    convPon.position.set(0, 0.12, 0);
    const convBar = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.3, 0.34), mats.chromeAlloy);
    convBar.position.set(0, 0.72, 0);
    convRem.add(convPon, convBar);
    assemblies.conventional = { base: convBase, removable: convRem };

    // 2. Resin-bonded (Maryland wings)
    const rbBase = new THREE.Group();
    rbBase.add(createGingivaBlock(4.8, 0.65, 1.7, mats.gingiva, true));
    [-1.45, 1.45].forEach((px) => {
      const r = createToothRootGroup('elliptic', mats.rootCementum);
      r.position.set(px, 0, 0);
      const nat = new THREE.Mesh(createSculptedCrownGeometry(1.06, 1.22, 0.94), mats.enamel);
      nat.position.set(px, 0, 0);
      rbBase.add(r, nat);
    });
    const rbRem = new THREE.Group();
    const rbPontic = new THREE.Mesh(createSculptedCrownGeometry(1.08, 1.14, 0.96), mats.porcelain);
    rbPontic.position.set(0, 0.1, 0);
    const rbWingL = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.65, 0.14), mats.chromeAlloy);
    rbWingL.position.set(-1.38, 0.62, -0.52);
    const rbWingR = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.65, 0.14), mats.chromeAlloy);
    rbWingR.position.set(1.38, 0.62, -0.52);
    const rbLink = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.28, 0.16), mats.chromeAlloy);
    rbLink.position.set(0, 0.62, -0.44);
    rbRem.add(rbPontic, rbWingL, rbWingR, rbLink);
    assemblies['resin-bonded'] = { base: rbBase, removable: rbRem };

    // 3. Hybrid
    const hyBase = new THREE.Group();
    hyBase.add(createGingivaBlock(5.0, 0.65, 1.8, mats.gingiva, true));
    const hyLeftRoot = createToothRootGroup('elliptic', mats.rootCementum);
    hyLeftRoot.position.set(-1.5, 0, 0);
    const hyMinEnamel = new THREE.Mesh(createSculptedCrownGeometry(1.08, 1.22, 0.96), mats.enamel);
    hyMinEnamel.position.set(-1.5, 0, 0);
    const hyRightRoot = createToothRootGroup('multi-separated', mats.rootCementum);
    hyRightRoot.position.set(1.5, 0, 0);
    const hyConvPrep = new THREE.Mesh(createPreparedAbutmentGeometry(0.52, 1.08, 0.74), mats.dentin);
    hyConvPrep.position.set(1.5, 0, 0);
    hyBase.add(hyLeftRoot, hyMinEnamel, hyRightRoot, hyConvPrep);

    const hyRem = new THREE.Group();
    const hyWing = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.62, 0.16), mats.chromeAlloy);
    hyWing.position.set(-1.42, 0.62, -0.52);
    const hyPon = new THREE.Mesh(createSculptedCrownGeometry(1.14, 1.08, 1.04), mats.porcelain);
    hyPon.position.set(0, 0.12, 0);
    const hyMajor = new THREE.Mesh(createSculptedCrownGeometry(1.24, 1.24, 1.14), mats.porcelain);
    hyMajor.position.set(1.5, 0, 0);
    const hyMovableConn = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.42, 14), mats.goldAlloy);
    hyMovableConn.position.set(-0.92, 0.68, -0.35);
    hyRem.add(hyWing, hyPon, hyMajor, hyMovableConn);
    assemblies.hybrid = { base: hyBase, removable: hyRem };

    // 4. Implant-Supported FPD
    const impBase = new THREE.Group();
    impBase.add(createGingivaBlock(5.0, 0.65, 1.8, mats.gingiva, false));
    [-1.4, 1.4].forEach((px) => {
      const fixture = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 1.75, 24), mats.chromeAlloy);
      fixture.position.set(px, -0.82, 0);
      const abutment = new THREE.Mesh(createPreparedAbutmentGeometry(0.28, 0.78, 0.8), mats.goldAlloy);
      abutment.position.set(px, 0.02, 0);
      impBase.add(fixture, abutment);
    });
    const impRem = new THREE.Group();
    [-1.4, 0, 1.4].forEach((px) => {
      const cr = new THREE.Mesh(createSculptedCrownGeometry(1.14, 1.18, 1.06), mats.porcelain);
      cr.position.set(px, 0.08, 0);
      impRem.add(cr);
    });
    assemblies['implant-fpd'] = { base: impBase, removable: impRem };

    // 5. Andrew's Bridge (Fixed bar over severe vertical ridge defect + removable flange)
    const andBase = new THREE.Group();
    // Deep vertical defect gingiva
    const defectShape = new THREE.Shape();
    defectShape.moveTo(-2.7, -0.75);
    defectShape.lineTo(2.7, -0.75);
    defectShape.lineTo(2.7, 0);
    defectShape.lineTo(1.0, 0);
    defectShape.quadraticCurveTo(0, -0.58, -1.0, 0);
    defectShape.lineTo(-2.7, 0);
    defectShape.closePath();
    const defectGeo = new THREE.ExtrudeGeometry(defectShape, {
      depth: 1.7,
      bevelEnabled: true,
      bevelThickness: 0.1,
      bevelSize: 0.1,
      bevelSegments: 3,
    });
    defectGeo.translate(0, 0, -0.85);
    andBase.add(new THREE.Mesh(defectGeo, mats.gingiva));
    [-1.65, 1.65].forEach((px) => {
      const r = createToothRootGroup('elliptic', mats.rootCementum);
      r.position.set(px, 0, 0);
      const cr = new THREE.Mesh(createSculptedCrownGeometry(1.12, 1.24, 1.04), mats.porcelain);
      cr.position.set(px, 0, 0);
      andBase.add(r, cr);
    });
    const fixedBar = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.24, 0.24), mats.chromeAlloy);
    fixedBar.position.set(0, 0.45, 0);
    andBase.add(fixedBar);

    const andRem = new THREE.Group();
    const acrylicFlange = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.72, 0.92), mats.gingiva);
    acrylicFlange.position.set(0, 0.15, 0.04);
    const t1 = new THREE.Mesh(createSculptedCrownGeometry(0.92, 1.05, 0.85), mats.acrylicResin);
    t1.position.set(-0.48, 0.46, 0);
    const t2 = new THREE.Mesh(createSculptedCrownGeometry(0.92, 1.05, 0.85), mats.acrylicResin);
    t2.position.set(0.48, 0.46, 0);
    andRem.add(acrylicFlange, t1, t2);
    assemblies['andrews-removable'] = { base: andBase, removable: andRem };

    (Object.keys(assemblies) as ReductionCategory[]).forEach((k) => {
      const vis = k === stateRef.current.category;
      assemblies[k].base.visible = vis;
      assemblies[k].removable.visible = vis;
      rootGroup.add(assemblies[k].base, assemblies[k].removable);
    });

    refs.current = { ctx, assemblies };

    return () => {
      refs.current = null;
    };
  };

  const handleUpdateScene = (ctx: ThreeSceneContext, _elapsed: number, delta: number) => {
    const r = refs.current;
    if (!r) return;
    const targetLift = stateRef.current.liftRatio * 1.45;
    const nextLift = THREE.MathUtils.damp(stateRef.current.currentLift, targetLift, 9, delta);
    stateRef.current.currentLift = nextLift;
    (Object.values(r.assemblies) as Array<{ removable: THREE.Group }>).forEach((a) => {
      a.removable.position.y = nextLift;
    });
    if (Math.abs(targetLift - nextLift) > 0.004) {
      ctx.requestRender();
    }
  };

  const spec = CATEGORIES.find((c) => c.id === category) || CATEGORIES[0];

  return (
    <SandboxShell
      indexLabel="Lab 2.2"
      modeLabel="3D Interactive Sandbox"
      title="Bridge Classification by Tooth Reduction & Support"
      subtitle="Compare conventional substantial preparations against minimally prepared resin-bonded wings, hybrid bridges, implant-supported FPDs, and Andrew’s removable bridge for vertical ridge defects."
      footerNote="Source: Lecture 2, pp. 5–7 (Depending Upon the Tooth Reduction, Implant-Supported & Andrew’s Bridge)."
      stage={
        <ThreeViewport
          theme={theme}
          presets={PRESETS}
          initialPresetId="iso"
          titleBadge={spec.name}
          onInitScene={handleInitScene}
          onUpdateScene={handleUpdateScene}
          triggerRenderKey={`${category}-${liftRatio}`}
        />
      }
      controls={
        <div className="flex flex-col justify-between h-full gap-4">
          <div className="space-y-4">
            <div className="space-y-1.5">
              {CATEGORIES.map((item) => {
                const active = item.id === category;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setCategory(item.id)}
                    className={`w-full min-h-[40px] px-3 py-2 rounded-lg text-xs font-semibold text-left transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                        : 'bg-[#F4F5F8] text-[#0B1F4D] hover:bg-[#E6E8EC] dark:bg-[#132347] dark:text-[#DDE5F7]'
                    }`}
                  >
                    {item.name}
                  </button>
                );
              })}
            </div>

            <div>
              <div className="flex items-center justify-between text-xs font-semibold text-[#0B1F4D] dark:text-[#E9EDF5] mb-1">
                <label htmlFor="l2-reduction-lift">Separate Prosthesis / Inspect Prep</label>
                <span className="font-mono-tabular text-[#1B3A8C] dark:text-[#E6C675]">
                  {Math.round(liftRatio * 100)}%
                </span>
              </div>
              <input
                id="l2-reduction-lift"
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={liftRatio}
                onChange={(e) => setLiftRatio(parseFloat(e.target.value))}
                className="pd-slider"
              />
            </div>
          </div>

          <div className="p-3.5 rounded-lg bg-[#FAF8F3] dark:bg-[#08132B] border border-[#E6E8EC] dark:border-[#1E3361] space-y-1">
            <div className="text-xs font-bold text-[#1B3A8C] dark:text-[#E6C675]">
              Preparation Profile: {spec.prepDegree}
            </div>
            <p className="text-xs sm:text-sm text-[#0B1F4D] dark:text-[#E5EAF5] leading-relaxed">
              {spec.description}
            </p>
          </div>
        </div>
      }
    />
  );
};
