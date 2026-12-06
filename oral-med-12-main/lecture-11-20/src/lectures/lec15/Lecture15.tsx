import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ThreeViewport, type ThreeSceneContext, type ThreeSceneController } from '../../components/ThreeViewport';
import { SandboxShell } from '../../components/SandboxShell';
import { LECTURES_META } from '../../data/lecturesMeta';
import { LectureScaffold } from '../../components/LectureScaffold';

interface LectureProps {
  isDark: boolean;
  onQuizCompleted: (lectureId: string) => void;
}

type CellLineage = 'rbc' | 'neutrophil' | 'lymphocyte' | 'monocyte' | 'eosinophil' | 'platelet';

const CELL_INFO: Record<CellLineage, { title: string; role: string; alterations: string }> = {
  rbc: {
    title: 'Erythrocyte (RBC) & Hemoglobin',
    role: 'Biconcave oxygen carrier quantified via RBC count, Hemoglobin, Hematocrit, MCV/RDW, and immature Reticulocytes.',
    alterations: 'Decreased in blood loss, iron/B12/folate deficiency, thalassemia, hemolysis, marrow failure; elevated in polycythemia or dehydration.',
  },
  neutrophil: {
    title: 'Neutrophil (Granulocyte)',
    role: 'Multilobed first-responder phagocyte against bacterial infection and acute inflammation.',
    alterations: 'Elevated in acute bacterial infection, stress, Cushing syndrome; decreased in severe marrow suppression/chemotherapy.',
  },
  lymphocyte: {
    title: 'Lymphocyte (Adaptive Immunity)',
    role: 'Round dense nucleus cell mediating viral defense, B-cell antibody production, and T-cell immunity.',
    alterations: 'Elevated in viral infections (EBV/CMV/hepatitis/measles/pertussis), TB, or lymphocytic leukemia.',
  },
  monocyte: {
    title: 'Monocyte (Tissue Macrophage Precursor)',
    role: 'Kidney-bean shaped phagocyte active in chronic inflammation, intracellular pathogens, and tissue debris clearance.',
    alterations: 'Elevated in chronic infections, TB, fungal infection, autoimmune vasculitis, and recovery phases.',
  },
  eosinophil: {
    title: 'Eosinophil (Bilobed Granulocyte)',
    role: 'Orange-red granule leukocyte responding to IgE allergic hypersensitivity and parasitic pathogens.',
    alterations: 'Elevated in allergies, asthma, parasitic infection, celiac/Addison disease, and certain drug reactions.',
  },
  platelet: {
    title: 'Platelet (Thrombocyte)',
    role: 'Anucleate discoid fragment derived from marrow megakaryocytes essential for primary hemostatic plug formation.',
    alterations: 'Thrombocytopenia causes petechiae/mucosal bleeding; dysfunctional in vWD/aspirin despite normal counts.',
  },
};

type ClotStage = 'injury' | 'primary' | 'secondary';
type ClotDefect = 'none' | 'vwd' | 'hemophilia' | 'warfarin';

export default function Lecture15({ isDark, onQuizCompleted }: LectureProps) {
  const meta = LECTURES_META[3];

  // 3D Sandbox 1: Blood Cell Vessel
  const [selectedCell, setSelectedCell] = useState<CellLineage>('rbc');
  const [anemiaMorph, setAnemiaMorph] = useState<'normal' | 'microcytic' | 'macrocytic'>('normal');
  const cellRef = useRef(selectedCell);
  const morphRef = useRef(anemiaMorph);
  const req1Ref = useRef<() => void>(() => {});
  useEffect(() => {
    cellRef.current = selectedCell;
    morphRef.current = anemiaMorph;
    req1Ref.current();
  }, [selectedCell, anemiaMorph]);

  // 3D Sandbox 2: Hemostasis Clot Simulator
  const [clotStage, setClotStage] = useState<ClotStage>('secondary');
  const [clotDefect, setClotDefect] = useState<ClotDefect>('none');
  const stageRef = useRef(clotStage);
  const defectRef = useRef(clotDefect);
  const req2Ref = useRef<() => void>(() => {});
  useEffect(() => {
    stageRef.current = clotStage;
    defectRef.current = clotDefect;
    req2Ref.current();
  }, [clotStage, clotDefect]);

  // 2D Sandbox 1: WBC Differential Pattern
  const [wbcScenario, setWbcScenario] = useState<'bacterial' | 'viral' | 'allergy' | 'chronic' | 'marrow'>('bacterial');

  // 2D Sandbox 2: Anemia Mechanism Classifier
  const [anemiaDriver, setAnemiaDriver] = useState<'loss' | 'nutritional' | 'hemolysis' | 'thalassemia' | 'polycythemia'>('nutritional');

  // 2D Sandbox 3: Coagulation Cascade & Dental Safety
  const [coagTest, setCoagTest] = useState<'platelet-vwf' | 'aptt' | 'pt-inr'>('pt-inr');

  // 2D Sandbox 4: Biopsy & FNA / CGH Selector
  const [lesionType, setLesionType] = useState<'pleomorphic' | 'ulcer' | 'small-papilloma' | 'cytogenetic'>('pleomorphic');

  const setupBloodVessel3D = (ctx: ThreeSceneContext): ThreeSceneController => {
    req1Ref.current = ctx.requestRender;
    ctx.camera.position.set(0, 1.8, 5.4);
    ctx.controls.target.set(0, 0, 0);

    const root = new THREE.Group();
    ctx.scene.add(root);

    // Translucent capillary lumen backdrop
    const vessel = new THREE.Mesh(
      new THREE.CylinderGeometry(1.75, 1.75, 5.8, 28, 1, true),
      new THREE.MeshStandardMaterial({
        color: 0xfca5a5,
        transparent: true,
        opacity: 0.16,
        depthWrite: false,
        roughness: 0.28,
        side: THREE.DoubleSide,
      })
    );
    vessel.rotation.z = Math.PI / 2;
    root.add(vessel);

    const pickables: THREE.Object3D[] = [];

    // Active gold selection ring around focused lineage
    const selRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.68, 0.036, 10, 28),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xc9a24b, emissiveIntensity: 1.0 })
    );
    root.add(selRing);

    // 1. RBC group (3 biconcave discs)
    const rbcGroup = new THREE.Group();
    const rbcMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.35 });
    for (let i = 0; i < 3; i++) {
      const torus = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.16, 14, 24), rbcMat);
      const center = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.12, 18), rbcMat);
      center.rotation.x = Math.PI / 2;
      const single = new THREE.Group();
      single.add(torus, center);
      single.position.set(-1.6 + i * 0.7, i === 1 ? 0.55 : -0.35, i === 2 ? 0.4 : -0.3);
      single.rotation.set(0.4 + i * 0.5, i * 0.6, 0.2);
      torus.userData.lineage = 'rbc';
      center.userData.lineage = 'rbc';
      pickables.push(torus, center);
      rbcGroup.add(single);
    }
    root.add(rbcGroup);

    // 2. Neutrophil (white sphere + 3-lobed purple nucleus)
    const neutGroup = new THREE.Group();
    const wbcShellMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      transparent: true,
      opacity: 0.46,
      depthWrite: false,
      roughness: 0.25,
    });
    const neutBody = new THREE.Mesh(new THREE.SphereGeometry(0.56, 22, 18), wbcShellMat);
    neutBody.userData.lineage = 'neutrophil';
    const nucMat = new THREE.MeshStandardMaterial({ color: 0x4c1d95, roughness: 0.4 });
    for (let l = -1; l <= 1; l++) {
      const lobe = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 12), nucMat);
      lobe.position.set(l * 0.19, l === 0 ? 0.12 : -0.05, 0);
      lobe.userData.lineage = 'neutrophil';
      neutGroup.add(lobe);
      pickables.push(lobe);
    }
    neutGroup.add(neutBody);
    neutGroup.position.set(0.1, 0.3, 0.4);
    pickables.push(neutBody);
    root.add(neutGroup);

    // 3. Lymphocyte (large round nucleus)
    const lymphGroup = new THREE.Group();
    const lymphBody = new THREE.Mesh(new THREE.SphereGeometry(0.46, 20, 16), wbcShellMat);
    const lymphNuc = new THREE.Mesh(new THREE.SphereGeometry(0.35, 16, 14), nucMat);
    lymphBody.userData.lineage = 'lymphocyte';
    lymphNuc.userData.lineage = 'lymphocyte';
    lymphGroup.add(lymphBody, lymphNuc);
    lymphGroup.position.set(1.05, -0.45, -0.2);
    pickables.push(lymphBody, lymphNuc);
    root.add(lymphGroup);

    // 4. Monocyte (largest + bean nucleus)
    const monoGroup = new THREE.Group();
    const monoBody = new THREE.Mesh(new THREE.SphereGeometry(0.64, 20, 16), wbcShellMat);
    const monoNuc = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.11, 10, 18, Math.PI * 1.3), nucMat);
    monoBody.userData.lineage = 'monocyte';
    monoNuc.userData.lineage = 'monocyte';
    monoGroup.add(monoBody, monoNuc);
    monoGroup.position.set(1.75, 0.4, 0.25);
    pickables.push(monoBody, monoNuc);
    root.add(monoGroup);

    // 5. Eosinophil (bilobed + orange-gold granules)
    const eosGroup = new THREE.Group();
    const eosBody = new THREE.Mesh(new THREE.SphereGeometry(0.52, 20, 16), wbcShellMat);
    eosBody.userData.lineage = 'eosinophil';
    const eosMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.3 });
    for (let g = 0; g < 6; g++) {
      const gr = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), eosMat);
      gr.position.set(Math.cos(g) * 0.24, Math.sin(g * 1.7) * 0.24, Math.sin(g) * 0.22);
      gr.userData.lineage = 'eosinophil';
      eosGroup.add(gr);
      pickables.push(gr);
    }
    eosGroup.add(eosBody);
    eosGroup.position.set(-0.65, -0.65, 0.55);
    pickables.push(eosBody);
    root.add(eosGroup);

    // 6. Platelets (small gold-purple fragments)
    const pltGroup = new THREE.Group();
    const pltMat = new THREE.MeshStandardMaterial({ color: 0xc9a24b, roughness: 0.35 });
    for (let p = 0; p < 4; p++) {
      const pl = new THREE.Mesh(new THREE.DodecahedronGeometry(0.14, 0), pltMat);
      pl.position.set(p * 0.32 - 0.5, (p % 2) * 0.22, -0.5);
      pl.userData.lineage = 'platelet';
      pickables.push(pl);
      pltGroup.add(pl);
    }
    pltGroup.position.set(0.3, -0.1, -0.35);
    root.add(pltGroup);

    ctx.setPickables(pickables);

    return {
      onSelect: (obj) => {
        const lin = obj.userData.lineage as CellLineage | undefined;
        if (lin) setSelectedCell(lin);
      },
      update: (_dt, elapsed) => {
        const m = morphRef.current;
        const rbcScale = m === 'microcytic' ? 0.72 : m === 'macrocytic' ? 1.32 : 1.0;
        rbcMat.color.setHex(m === 'microcytic' ? 0xf87171 : 0xdc2626);
        rbcGroup.children.forEach((c, idx) => {
          c.scale.setScalar(rbcScale);
          c.rotation.y = elapsed * 0.5 + idx;
        });

        const sel = cellRef.current;
        neutGroup.scale.setScalar(sel === 'neutrophil' ? 1.18 : 1);
        lymphGroup.scale.setScalar(sel === 'lymphocyte' ? 1.18 : 1);
        monoGroup.scale.setScalar(sel === 'monocyte' ? 1.18 : 1);
        eosGroup.scale.setScalar(sel === 'eosinophil' ? 1.18 : 1);
        pltGroup.scale.setScalar(sel === 'platelet' ? 1.25 : 1);

        const targetPos =
          sel === 'rbc'
            ? rbcGroup.children[1].position
            : sel === 'neutrophil'
            ? neutGroup.position
            : sel === 'lymphocyte'
            ? lymphGroup.position
            : sel === 'monocyte'
            ? monoGroup.position
            : sel === 'eosinophil'
            ? eosGroup.position
            : new THREE.Vector3(0.3, -0.05, -0.85);
        selRing.position.copy(targetPos);
        selRing.rotation.y = elapsed * 0.8;
        selRing.rotation.x = Math.sin(elapsed * 1.4) * 0.3;
      },
    };
  };

  const setupHemostasis3D = (ctx: ThreeSceneContext): ThreeSceneController => {
    req2Ref.current = ctx.requestRender;
    ctx.camera.position.set(0.2, 2.2, 5.0);
    ctx.controls.target.set(0, 0.1, 0);

    const root = new THREE.Group();
    ctx.scene.add(root);

    // Endothelial wall bed with central breach gap
    const wallMat = new THREE.MeshStandardMaterial({ color: 0xbe123c, roughness: 0.55 });
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.45, 2.2), wallMat);
    leftWall.position.set(-1.55, -0.5, 0);
    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.45, 2.2), wallMat);
    rightWall.position.set(1.55, -0.5, 0);
    const collagenBed = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 0.2, 2.2),
      new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.7 })
    );
    collagenBed.position.set(0, -0.62, 0);
    root.add(leftWall, rightWall, collagenBed);

    // vWF tether bridges linking collagen to platelet plug
    const vwfGroup = new THREE.Group();
    const vwfMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 0.6 });
    for (let x = -0.35; x <= 0.35; x += 0.35) {
      const bridge = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.38, 8), vwfMat);
      bridge.position.set(x, -0.42, 0);
      vwfGroup.add(bridge);
    }
    root.add(vwfGroup);

    // Platelet Plug
    const plugGroup = new THREE.Group();
    const pltMat = new THREE.MeshStandardMaterial({ color: 0xc9a24b, roughness: 0.35 });
    for (let i = 0; i < 14; i++) {
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), pltMat);
      p.scale.set(1.2, 0.65, 1.0);
      p.position.set(((i % 5) - 2) * 0.22, -0.26 + Math.floor(i / 5) * 0.18, ((i * 3) % 3 - 1) * 0.25);
      plugGroup.add(p);
    }
    root.add(plugGroup);

    // Fibrin Mesh Strands (Secondary Hemostasis) - transparent: true so opacity changes work cleanly
    const fibrinGroup = new THREE.Group();
    const fibMat = new THREE.MeshStandardMaterial({
      color: 0xfaf8f3,
      transparent: true,
      opacity: 1.0,
      roughness: 0.3,
      emissive: 0x60a5fa,
      emissiveIntensity: 0.3,
    });
    for (let i = -3; i <= 3; i++) {
      const s1 = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.65, 8), fibMat);
      s1.rotation.z = Math.PI / 2.6;
      s1.position.set(0, 0.08 + (i % 2) * 0.15, i * 0.22);
      const s2 = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.65, 8), fibMat);
      s2.rotation.z = -Math.PI / 2.6;
      s2.position.set(0, 0.08 + (i % 2) * 0.15, i * 0.22);
      fibrinGroup.add(s1, s2);
    }
    root.add(fibrinGroup);

    // Escaping RBC droplets if plug/fibrin compromised
    const bleedDrops: THREE.Mesh[] = [];
    const dropMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.3 });
    for (let i = 0; i < 5; i++) {
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10), dropMat);
      root.add(b);
      bleedDrops.push(b);
    }

    return {
      update: (_dt, elapsed) => {
        const st = stageRef.current;
        const df = defectRef.current;

        vwfGroup.visible = st !== 'injury' && df !== 'vwd';
        plugGroup.visible = st !== 'injury';
        plugGroup.scale.setScalar(df === 'vwd' ? 0.45 : 1.0);

        fibrinGroup.visible = st === 'secondary';
        fibrinGroup.scale.setScalar(df === 'hemophilia' || df === 'warfarin' ? 0.42 : 1.0);
        fibMat.opacity = df === 'hemophilia' || df === 'warfarin' ? 0.32 : 1.0;

        const leaking = st === 'injury' || df !== 'none';
        bleedDrops.forEach((b, idx) => {
          b.visible = leaking;
          const t = ((elapsed * 0.9 + idx * 0.2) % 1 + 1) % 1;
          b.position.set((idx - 2) * 0.16, -0.35 + t * 1.8, 0.1 * Math.sin(idx));
        });
      },
    };
  };

  const cellInfo = CELL_INFO[selectedCell];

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
            subtitle="Click 3D blood cells to inspect lineages & anemia morphology"
            pearl="The Complete Blood Count pairs RBC count, Hemoglobin, Hematocrit, and Reticulocyte production with the 5-part WBC differential and Platelet count."
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <div className="lg:col-span-8">
                <ThreeViewport
                  title="3D Capillary Blood Smear"
                  isDark={isDark}
                  hasAnimation={true}
                  legendText="Tap any cell"
                  fallbackSummary="3D blood vessel lumen with interactive biconcave RBCs, neutrophil, lymphocyte, monocyte, eosinophil, and platelets."
                  dockControls={
                    <div className="space-y-2">
                      <div className="flex flex-wrap gap-1.5">
                        {(Object.keys(CELL_INFO) as CellLineage[]).map((k) => (
                          <button
                            key={k}
                            type="button"
                            onClick={() => setSelectedCell(k)}
                            className={`min-h-[36px] px-2.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                              selectedCell === k
                                ? 'bg-[#1B3A8C] text-[#FAF8F3] border-[#C9A24B]'
                                : 'bg-white dark:bg-[#071330] border-[#E6E8EC] dark:border-[#1E3A7A]'
                            }`}
                          >
                            {k.toUpperCase()}
                          </button>
                        ))}
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {(['normal', 'microcytic', 'macrocytic'] as const).map((m) => (
                          <button
                            key={m}
                            type="button"
                            onClick={() => setAnemiaMorph(m)}
                            className={`min-h-[34px] px-2.5 rounded-lg text-[11px] font-semibold border cursor-pointer ${
                              anemiaMorph === m
                                ? 'bg-[#C9A24B] text-[#0B1F4D] border-[#C9A24B]'
                                : 'bg-white dark:bg-[#071330] border-[#E6E8EC] dark:border-[#1E3A7A]'
                            }`}
                          >
                            RBC: {m}
                          </button>
                        ))}
                      </div>
                    </div>
                  }
                  onSetup={setupBloodVessel3D}
                />
              </div>
              <div className="lg:col-span-4 rounded-xl border border-[#E6E8EC] dark:border-[#1E3A7A] bg-[#FAF8F3] dark:bg-[#071330] p-4 space-y-2.5 text-xs">
                <div className="text-sm font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">{cellInfo.title}</div>
                <p className="text-[#4B5873] dark:text-[#CBD5E1]">{cellInfo.role}</p>
                <p className="text-[#4B5873] dark:text-[#CBD5E1]">
                  <strong className="text-[#1B3A8C] dark:text-[#DFB85E]">Clinical Shifts: </strong>
                  {cellInfo.alterations}
                </p>
              </div>
            </div>
          </SandboxShell>

          <SandboxShell
            kind="3D"
            indexNumber={2}
            title={meta.sandbox3dTitles[1]}
            subtitle="Visualize vWF-platelet plug vs Factor VIII/XI/XII fibrin mesh"
            pearl="Primary hemostasis disorders (thrombocytopenia, von Willebrand disease) impair the immediate platelet plug, whereas Hemophilia A/B and warfarin weaken secondary fibrin stabilization."
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <div className="lg:col-span-8">
                <ThreeViewport
                  title="3D Hemostasis & Coagulation Clot"
                  isDark={isDark}
                  hasAnimation={true}
                  fallbackSummary="3D endothelial breach showing primary platelet plug formation and secondary fibrin cross-linking."
                  dockControls={
                    <div className="space-y-2">
                      <div className="flex flex-wrap gap-1.5">
                        {(
                          [
                            ['injury', '1. Vascular Breach'],
                            ['primary', '2. Primary Plug (vWF+Plt)'],
                            ['secondary', '3. Fibrin Mesh Stabilized'],
                          ] as const
                        ).map(([k, lbl]) => (
                          <button
                            key={k}
                            type="button"
                            onClick={() => setClotStage(k)}
                            className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold border cursor-pointer ${
                              clotStage === k
                                ? 'bg-[#1B3A8C] text-[#FAF8F3] border-[#C9A24B]'
                                : 'bg-white dark:bg-[#071330] border-[#E6E8EC] dark:border-[#1E3A7A]'
                            }`}
                          >
                            {lbl}
                          </button>
                        ))}
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {(
                          [
                            ['none', 'Intact Hemostasis'],
                            ['vwd', 'vWD / Platelet Defect'],
                            ['hemophilia', 'Hemophilia (VIII/XI)'],
                            ['warfarin', 'Warfarin (↑PT/INR)'],
                          ] as const
                        ).map(([k, lbl]) => (
                          <button
                            key={k}
                            type="button"
                            onClick={() => setClotDefect(k)}
                            className={`min-h-[34px] px-2.5 rounded-lg text-[11px] font-semibold border cursor-pointer ${
                              clotDefect === k
                                ? 'bg-[#C9A24B] text-[#0B1F4D] border-[#C9A24B]'
                                : 'bg-white dark:bg-[#071330] border-[#E6E8EC] dark:border-[#1E3A7A]'
                            }`}
                          >
                            {lbl}
                          </button>
                        ))}
                      </div>
                    </div>
                  }
                  onSetup={setupHemostasis3D}
                />
              </div>
              <div className="lg:col-span-4 rounded-xl border border-[#E6E8EC] dark:border-[#1E3A7A] bg-[#FAF8F3] dark:bg-[#071330] p-4 space-y-2.5 text-xs leading-relaxed">
                <div className="text-sm font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">Clot Integrity Status</div>
                <p>
                  {clotDefect === 'none'
                    ? 'Intact primary plug + Factor VIII/XI/XII and fibrinogen cross-linked fibrin achieves durable oral surgical hemostasis.'
                    : clotDefect === 'vwd'
                    ? 'von Willebrand Factor bridges collagen and platelets; deficiency impairs primary platelet adhesion causing immediate mucosal/gingival oozing.'
                    : clotDefect === 'hemophilia'
                    ? 'Factor VIII (Hemophilia A) or IX/XI defect weakens secondary fibrin polymerization, predisposing to delayed post-extraction re-bleeding.'
                    : 'Warfarin inhibits vitamin K–dependent factors, prolonging Prothrombin Time (PT/INR). Coordinate medical clearance before dental extractions.'}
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
            subtitle="Match WBC differential shifts to systemic pathology"
            pearl="Lecture 15 links differential counts across acute bacterial infection, viral surges (EBV/CMV/chickenpox), allergic/parasitic states, and bone marrow myeloproliferation."
          >
            <div className="space-y-4">
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ['bacterial', 'Bacterial / Sepsis'],
                    ['viral', 'Viral (EBV/CMV)'],
                    ['allergy', 'Allergy / Parasite'],
                    ['chronic', 'Chronic / TB / Lupus'],
                    ['marrow', 'Leukemia / Marrow'],
                  ] as const
                ).map(([k, lbl]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setWbcScenario(k)}
                    className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold border cursor-pointer ${
                      wbcScenario === k
                        ? 'bg-[#1B3A8C] text-[#FAF8F3] border-[#C9A24B]'
                        : 'bg-[#FAF8F3] dark:bg-[#071330] border-[#E6E8EC] dark:border-[#1E3A7A]'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
              <div className="rounded-xl p-3 bg-[#FAF8F3] dark:bg-[#071330] border border-[#E6E8EC] dark:border-[#1E3A7A] space-y-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#1B3A8C] dark:text-[#DFB85E]">
                  Simulated 5-Part Differential Distribution
                </div>
                {(
                  [
                    {
                      label: 'Neutrophils',
                      pct: wbcScenario === 'bacterial' ? 84 : wbcScenario === 'marrow' ? 25 : 52,
                      color: 'bg-blue-600',
                    },
                    {
                      label: 'Lymphocytes',
                      pct: wbcScenario === 'viral' ? 68 : wbcScenario === 'marrow' ? 45 : 28,
                      color: 'bg-emerald-500',
                    },
                    {
                      label: 'Monocytes',
                      pct: wbcScenario === 'chronic' ? 24 : 6,
                      color: 'bg-purple-500',
                    },
                    {
                      label: 'Eosinophils',
                      pct: wbcScenario === 'allergy' ? 18 : 2,
                      color: 'bg-amber-500',
                    },
                  ] as const
                ).map((bar) => (
                  <div key={bar.label} className="text-[11px]">
                    <div className="flex justify-between font-semibold mb-0.5">
                      <span>{bar.label}</span>
                      <span className="font-mono-tabular">{bar.pct}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-[#E6E8EC] dark:bg-[#1A2C54] overflow-hidden">
                      <div className={`h-full rounded-full transition-all duration-300 ${bar.color}`} style={{ width: `${bar.pct}%` }} />
                    </div>
                  </div>
                ))}
              </div>
              <div className="rounded-xl p-3.5 bg-[#FAF8F3] dark:bg-[#071330] border border-[#E6E8EC] dark:border-[#1E3A7A] text-xs space-y-1.5">
                {wbcScenario === 'bacterial' && <p><strong>Neutrophilia:</strong> Predominant neutrophil elevation during acute bacterial abscess, inflammation, or stress/Cushing states.</p>}
                {wbcScenario === 'viral' && <p><strong>Lymphocytosis:</strong> Lymphocyte expansion driven by EBV, CMV, influenza, herpesviruses, chickenpox, measles, or pertussis.</p>}
                {wbcScenario === 'allergy' && <p><strong>Eosinophilia / Basophilia:</strong> Eosinophils rise in allergic reactions, parasitic infection, or celiac/Addison states.</p>}
                {wbcScenario === 'chronic' && <p><strong>Monocytosis:</strong> Elevated monocytes in tuberculosis, fungal infections, SLE, scleroderma, or vasculitis.</p>}
                {wbcScenario === 'marrow' && <p><strong>Myeloproliferative / Leukemic Shift:</strong> Marked leukocytosis with blasts or pancytopenia/marrow dysplasia (check oral gingival hyperplasia or spontaneous bleeding).</p>}
              </div>
            </div>
          </SandboxShell>

          <SandboxShell
            kind="2D"
            indexNumber={2}
            title={meta.sandbox2dTitles[1]}
            subtitle="Blood loss, nutritional deficiency, thalassemia, hemolysis & marrow"
            pearl="Lecture 15 p.9 emphasizes that infants and young children are especially vulnerable to iron-deficiency anemia alongside chronic digestive/menstrual blood loss."
          >
            <div className="space-y-4">
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ['loss', 'Blood Loss'],
                    ['nutritional', 'Iron / B12 / Folate'],
                    ['thalassemia', 'Thalassemia / Sickle'],
                    ['hemolysis', 'Hemolysis + Retics'],
                    ['polycythemia', 'Polycythemia / Dehydration'],
                  ] as const
                ).map(([k, lbl]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setAnemiaDriver(k)}
                    className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold border cursor-pointer ${
                      anemiaDriver === k
                        ? 'bg-[#1B3A8C] text-[#FAF8F3] border-[#C9A24B]'
                        : 'bg-[#FAF8F3] dark:bg-[#071330] border-[#E6E8EC] dark:border-[#1E3A7A]'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
              <svg viewBox="0 0 380 86" className="w-full h-24 rounded-xl bg-[#FAF8F3] dark:bg-[#071330] border border-[#E6E8EC] dark:border-[#1E3A7A]">
                <circle cx="52" cy="43" r="20" fill="#dc2626" opacity="0.35" stroke="#dc2626" strokeWidth="2" />
                <text x="52" y="76" textAnchor="middle" fontSize="9" className="fill-[#4B5873] dark:fill-[#CBD5E1]">Normal RBC</text>
                <circle
                  cx="145"
                  cy="43"
                  r={anemiaDriver === 'nutritional' ? 14 : anemiaDriver === 'thalassemia' ? 12 : anemiaDriver === 'polycythemia' ? 22 : 19}
                  fill={anemiaDriver === 'thalassemia' ? '#991b1b' : '#ef4444'}
                  opacity="0.65"
                />
                <text x="145" y="76" textAnchor="middle" fontSize="9" className="fill-[#0B1F4D] dark:fill-[#FAF8F3] font-bold">MCV Shift</text>
                <rect x="215" y="22" width="145" height="12" rx="6" fill="#334155" opacity="0.2" />
                <rect
                  x="215"
                  y="22"
                  width={anemiaDriver === 'hemolysis' || anemiaDriver === 'loss' ? 130 : anemiaDriver === 'polycythemia' ? 110 : 45}
                  height="12"
                  rx="6"
                  fill="#C9A24B"
                />
                <text x="215" y="16" fontSize="9" className="fill-[#0B1F4D] dark:fill-[#FAF8F3] font-bold">
                  Marrow Reticulocyte Response: {anemiaDriver === 'hemolysis' || anemiaDriver === 'loss' ? 'HIGH ▲' : 'Low / Normal'}
                </text>
                <text x="215" y="62" fontSize="9" className="fill-[#4B5873] dark:fill-[#CBD5E1]">
                  {anemiaDriver === 'nutritional' ? 'RDW Elevated (Anisocytosis)' : anemiaDriver === 'polycythemia' ? 'Hb & Hematocrit Elevated' : 'Correlate CBC + Iron/B12 Panel'}
                </text>
              </svg>
              <div className="rounded-xl p-3.5 bg-[#FAF8F3] dark:bg-[#071330] border border-[#E6E8EC] dark:border-[#1E3A7A] text-xs leading-relaxed">
                {anemiaDriver === 'loss' && 'Trauma or chronic GI/menstrual bleeding depletes circulating RBCs and iron stores; reticulocytes surge if marrow iron remains available.'}
                {anemiaDriver === 'nutritional' && 'Iron deficiency yields microcytic anemia with high RDW (anisocytosis); Vitamin B12 or folate deficiency causes megaloblastic macrocytic anemia and glossitis.'}
                {anemiaDriver === 'thalassemia' && 'Inherited globin synthesis defects (thalassemia, sickle cell) reduce functional hemoglobin and shorten RBC survival.'}
                {anemiaDriver === 'hemolysis' && 'Premature RBC destruction elevates reticulocyte count as bone marrow accelerates new RBC output.'}
                {anemiaDriver === 'polycythemia' && 'Elevated RBC/hemoglobin/hematocrit occurs in chronic lung disease/hypoxia, primary polycythemia, or hemoconcentration from dehydration.'}
              </div>
            </div>
          </SandboxShell>

          <SandboxShell
            kind="2D"
            indexNumber={3}
            title={meta.sandbox2dTitles[2]}
            subtitle="Coagulation pathways, vWF, Factor VIII/XI/XII & Warfarin PT/INR"
            pearl="Always review antiplatelet and anticoagulant medications (aspirin, warfarin, DOACs) alongside INR prior to surgical dental extractions."
          >
            <div className="space-y-4">
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ['platelet-vwf', 'Platelets & vWF'],
                    ['aptt', 'Intrinsic (VIII, XI, XII)'],
                    ['pt-inr', 'Extrinsic PT / INR (Warfarin)'],
                  ] as const
                ).map(([k, lbl]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setCoagTest(k)}
                    className={`min-h-[40px] px-3 rounded-lg text-xs font-semibold border cursor-pointer ${
                      coagTest === k
                        ? 'bg-[#1B3A8C] text-[#FAF8F3] border-[#C9A24B]'
                        : 'bg-[#FAF8F3] dark:bg-[#071330] border-[#E6E8EC] dark:border-[#1E3A7A]'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
              <svg viewBox="0 0 380 96" className="w-full h-24 rounded-xl bg-[#FAF8F3] dark:bg-[#071330] border border-[#E6E8EC] dark:border-[#1E3A7A]">
                <rect x="14" y="14" width="102" height="32" rx="8" fill={coagTest === 'platelet-vwf' ? '#1B3A8C' : '#94a3b8'} opacity={coagTest === 'platelet-vwf' ? 1 : 0.25} />
                <text x="65" y="34" textAnchor="middle" fontSize="9.5" fill={coagTest === 'platelet-vwf' ? '#FAF8F3' : 'currentColor'} className="font-bold">Platelet + vWF</text>
                <rect x="136" y="14" width="108" height="32" rx="8" fill={coagTest === 'aptt' ? '#1B3A8C' : '#94a3b8'} opacity={coagTest === 'aptt' ? 1 : 0.25} />
                <text x="190" y="34" textAnchor="middle" fontSize="9.5" fill={coagTest === 'aptt' ? '#FAF8F3' : 'currentColor'} className="font-bold">XII → XI → VIII (aPTT)</text>
                <rect x="262" y="14" width="104" height="32" rx="8" fill={coagTest === 'pt-inr' ? '#1B3A8C' : '#94a3b8'} opacity={coagTest === 'pt-inr' ? 1 : 0.25} />
                <text x="314" y="34" textAnchor="middle" fontSize="9.5" fill={coagTest === 'pt-inr' ? '#FAF8F3' : 'currentColor'} className="font-bold">TF → VII (PT / INR)</text>
                <path d="M190,48 L190,62 M314,48 L314,62 L190,62" stroke="#C9A24B" strokeWidth="2.5" fill="none" />
                <rect x="95" y="64" width="190" height="22" rx="7" fill="#C9A24B" opacity="0.22" stroke="#C9A24B" />
                <text x="190" y="79" textAnchor="middle" fontSize="9.5" className="fill-[#0B1F4D] dark:fill-[#FAF8F3] font-bold">
                  Fibrinogen → Stable Fibrin Cross-Link
                </text>
              </svg>
              <div className="rounded-xl p-3.5 bg-[#FAF8F3] dark:bg-[#071330] border border-[#E6E8EC] dark:border-[#1E3A7A] text-xs leading-relaxed">
                {coagTest === 'platelet-vwf' && 'Platelet count and von Willebrand factor mediate primary vascular plug adhesion. Petechiae, purpura, and gingival oozing point here.'}
                {coagTest === 'aptt' && 'Intrinsic pathway involves Factors XII, XI, and VIII (Hemophilia A). Prolonged aPTT warrants hematology factor replacement planning before surgery.'}
                {coagTest === 'pt-inr' && 'Prothrombin Time (PT) standardized as INR monitors warfarin therapy and hepatic synthetic function (plus hypofibrinogenemia).'}
              </div>
            </div>
          </SandboxShell>

          <SandboxShell
            kind="2D"
            indexNumber={4}
            title={meta.sandbox2dTitles[3]}
            subtitle="FNA cytology vs excisional/incisional biopsy & chromosome CGH"
            pearl="Lecture 15 p.21 notes that FNA draws fluid/cells for smear analysis without breaching capsule integrity—unlike incisional biopsy which is contraindicated in pleomorphic adenoma."
          >
            <div className="space-y-4">
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ['pleomorphic', 'Suspected Pleomorphic Adenoma'],
                    ['ulcer', 'Persistent Suspicious Ulcer'],
                    ['small-papilloma', 'Small Benign Pedunculated Lesion'],
                    ['cytogenetic', 'Chromosome / CGH Analysis'],
                  ] as const
                ).map(([k, lbl]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setLesionType(k)}
                    className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold border cursor-pointer ${
                      lesionType === k
                        ? 'bg-[#1B3A8C] text-[#FAF8F3] border-[#C9A24B]'
                        : 'bg-[#FAF8F3] dark:bg-[#071330] border-[#E6E8EC] dark:border-[#1E3A7A]'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
              <svg viewBox="0 0 380 94" className="w-full h-24 rounded-xl bg-[#FAF8F3] dark:bg-[#071330] border border-[#E6E8EC] dark:border-[#1E3A7A]">
                {lesionType === 'pleomorphic' && (
                  <>
                    <circle cx="110" cy="48" r="28" fill="#3b82f6" opacity="0.25" stroke="#1B3A8C" strokeWidth="3" />
                    <line x1="36" y1="22" x2="108" y2="47" stroke="#10b981" strokeWidth="3" />
                    <text x="165" y="40" fontSize="10" className="fill-emerald-700 dark:fill-emerald-300 font-bold">✓ FNA Preserves Capsule</text>
                    <text x="165" y="56" fontSize="9.5" className="fill-rose-600 dark:fill-rose-400 font-semibold">✕ Incisional Wedge Risks Tumor Seeding</text>
                  </>
                )}
                {lesionType === 'ulcer' && (
                  <>
                    <rect x="40" y="34" width="120" height="32" rx="4" fill="#e5989b" opacity="0.6" />
                    <path d="M88,34 Q105,52 122,34" fill="#facc15" />
                    <rect x="70" y="28" width="28" height="42" rx="4" fill="none" stroke="#10b981" strokeWidth="2.5" strokeDasharray="4 2" />
                    <text x="180" y="42" fontSize="10" className="fill-emerald-700 dark:fill-emerald-300 font-bold">✓ Incisional Margin Biopsy</text>
                    <text x="180" y="58" fontSize="9.5" className="fill-[#4B5873] dark:fill-[#CBD5E1]">Includes lesion edge + adjacent normal tissue</text>
                  </>
                )}
                {lesionType === 'small-papilloma' && (
                  <>
                    <ellipse cx="95" cy="45" rx="26" ry="20" fill="#f59e0b" opacity="0.45" />
                    <circle cx="95" cy="45" r="32" fill="none" stroke="#10b981" strokeWidth="2.5" strokeDasharray="4 2" />
                    <text x="155" y="42" fontSize="10" className="fill-emerald-700 dark:fill-emerald-300 font-bold">✓ Excisional Biopsy + Normal Cuff</text>
                    <text x="155" y="58" fontSize="9.5" className="fill-[#4B5873] dark:fill-[#CBD5E1]">Diagnostic &amp; definitive treatment together</text>
                  </>
                )}
                {lesionType === 'cytogenetic' && (
                  <>
                    <rect x="52" y="20" width="18" height="54" rx="8" fill="#1B3A8C" />
                    <rect x="84" y="20" width="18" height="54" rx="8" fill="#C9A24B" />
                    <rect x="52" y="34" width="18" height="10" fill="#10b981" />
                    <rect x="84" y="50" width="18" height="10" fill="#ef4444" />
                    <text x="135" y="42" fontSize="10" className="fill-[#0B1F4D] dark:fill-[#FAF8F3] font-bold">CGH Copy-Number Gains / Losses</text>
                    <text x="135" y="58" fontSize="9.5" className="fill-[#4B5873] dark:fill-[#CBD5E1]">Detects chromosomal imbalances &amp; neoplasia</text>
                  </>
                )}
              </svg>
              <div className="rounded-xl p-3.5 bg-[#FAF8F3] dark:bg-[#071330] border border-[#E6E8EC] dark:border-[#1E3A7A] text-xs leading-relaxed">
                {lesionType === 'pleomorphic' && 'Choose Fine Needle Aspiration (FNA) + imaging. Incisional biopsy is contraindicated because cutting through the tumor capsule risks multifocal seeding and recurrence.'}
                {lesionType === 'ulcer' && 'Perform Incisional Biopsy spanning the advancing margin and adjacent normal mucosa to diagnose malignancy or vesiculobullous lesions.'}
                {lesionType === 'small-papilloma' && 'Perform Excisional Biopsy removing the entire small lesion with a conservative cuff of normal tissue.'}
                {lesionType === 'cytogenetic' && 'Chromosome studies and Comparative Genomic Hybridization (CGH) detect DNA copy-number gains/losses in hematologic malignancies and neoplastic progression.'}
              </div>
            </div>
          </SandboxShell>
        </>
      }
    />
  );
}
