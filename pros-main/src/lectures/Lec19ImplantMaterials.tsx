import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ThreeViewport, ThreeSceneContext } from '../components/ThreeViewport';
import { SandboxCard } from '../components/SandboxCard';
import { InteractiveQuizDeck } from '../components/InteractiveQuizDeck';
import { LectureLayout } from '../components/LectureLayout';
import { LECTURES_CATALOG } from '../data/lecturesCatalog';
import { LectureModuleProps, QuizQuestion } from '../types/lecture';

const META = LECTURES_CATALOG[7]; // lec-19

const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'l19-q1',
    prompt: 'According to Strunt’s classification, what differentiates "Biotolerated" from "Bioactive" implant materials?',
    options: [
      { id: 'a', text: 'Biotolerated (e.g., SS, Co-Cr, PMMA) yields distant osteogenesis with a fibrous capsule; Bioactive (e.g., HA, Bioglass) forms a true chemical bone bond' },
      { id: 'b', text: 'Biotolerated chemically fuses with bone; Bioactive forms a thick fibrous capsule' },
      { id: 'c', text: 'Both form identical direct contact without bone bonding' },
      { id: 'd', text: 'Titanium is strictly biotolerated and cannot osseointegrate' },
    ],
    correctOptionId: 'a',
    explanation:
      'Strunt classifies Biotolerated (distant osteogenesis via fibrous layer), Bioinert (contact osteogenesis — Titanium/Al2O3/Zirconia), and Bioactive (true chemical bone bond — HA/Bioglass).',
    sourceRef: 'pros 19.pdf · Strunt’s Classification',
  },
  {
    id: 'l19-q2',
    prompt: 'What is the elastic modulus of commercially pure Titanium (CPT) compared to steel and compact bone?',
    options: [
      { id: 'a', text: '110 GPa — roughly 1/2 that of steel and 5× that of compact bone' },
      { id: 'b', text: '450 GPa — twice as stiff as stainless steel' },
      { id: 'c', text: '20 GPa — identical to compact cortical bone' },
      { id: 'd', text: '5 GPa — flexible like PMMA polymer' },
    ],
    correctOptionId: 'a',
    explanation:
      'Pure Titanium has an elastic modulus of ~110 GPa (half of steel, 5× compact bone), density 4.51 g/cm³, melting point 1668°C, and a spontaneous protective TiO2 surface layer.',
    sourceRef: 'pros 19.pdf · Properties of Pure Titanium',
  },
  {
    id: 'l19-q3',
    prompt: 'What happens to plasma-sprayed hydroxyapatite (HA) coating crystallinity after hydrothermal post-treatment?',
    options: [
      { id: 'a', text: 'Crystallinity decreases from 96% to 50%' },
      { id: 'b', text: 'Crystallinity increases from ~77% to ~96%, improving resistance to dissolution' },
      { id: 'c', text: 'It converts HA into brittle vitreous carbon' },
      { id: 'd', text: 'It closes the membrane pores to 0.2 µm' },
    ],
    correctOptionId: 'b',
    explanation:
      'Hydrothermal post-treatment raises plasma-sprayed HA crystallinity from 77% to 96%, decreasing rapid amorphous dissolution while retaining osteoconductive bonding.',
    sourceRef: 'pros 19.pdf · Surface Modifications',
  },
  {
    id: 'l19-q4',
    prompt: 'Which bone graft category provides all three biological mechanisms: Osteogenesis, Osteoinduction, and Osteoconduction?',
    options: [
      { id: 'a', text: 'Alloplast (TCP)' },
      { id: 'b', text: 'Autogenous (Autograft) bone' },
      { id: 'c', text: 'Non-resorbable e-PTFE membrane alone' },
      { id: 'd', text: 'Synthetic PMMA' },
    ],
    correctOptionId: 'b',
    explanation:
      'Autogenous bone contains viable osteogenic cells, osteoinductive BMP/growth factors, and an osteoconductive mineralized scaffold.',
    sourceRef: 'pros 19.pdf · Bone Grafts & GBR',
  },
];

export default function Lec19ImplantMaterials({ isDark, onCompleteQuiz }: LectureModuleProps) {
  // 3D Sandbox 1: Bone-Implant Interface & Surface Topography
  const [struntType, setStruntType] = useState<'distant' | 'contact' | 'true-bond' | 'bond'>('contact');
  const [surfaceMod, setSurfaceMod] = useState<'machined' | 'blasted' | 'etched' | 'sintered' | 'ha'>('etched');

  const sb1Ref = useRef({ struntType, surfaceMod });
  const sb1ReqRef = useRef<(() => void) | null>(null);
  useEffect(() => {
    sb1Ref.current = { struntType, surfaceMod };
    sb1ReqRef.current?.();
  }, [struntType, surfaceMod]);

  // 3D Sandbox 2: GBR Defect & Membrane
  const [defectType, setDefectType] = useState<'dehiscence' | 'fenestration' | 'extraction'>('dehiscence');
  const [membraneOn, setMembraneOn] = useState(true);
  const [graftFillPct, setGraftFillPct] = useState(80);

  const sb2Ref = useRef({ defectType, membraneOn, graftFillPct });
  const sb2ReqRef = useRef<(() => void) | null>(null);
  useEffect(() => {
    sb2Ref.current = { defectType, membraneOn, graftFillPct };
    sb2ReqRef.current?.();
  }, [defectType, membraneOn, graftFillPct]);

  // 2D Sandboxes
  const [cptGrade, setCptGrade] = useState<1 | 2 | 3 | 4>(2);
  const [steamSterilized, setSteamSterilized] = useState(true);
  const [graftSource, setGraftSource] = useState<'autograft' | 'allograft' | 'alloplast'>('autograft');
  const [membraneType, setMembraneType] = useState<'eptfe' | 'tefgen' | 'collagen'>('tefgen');

  // --- 3D SANDBOX 1: Interface Microscope ---
  const initSandbox1 = (ctx: ThreeSceneContext) => {
    sb1ReqRef.current = ctx.requestRender;

    const coreMat = new THREE.MeshStandardMaterial({ color: 0x9aa6b8, roughness: 0.35, metalness: 0.85 });
    const coatMat = new THREE.MeshStandardMaterial({ color: 0xd8eef5, roughness: 0.28, metalness: 0.1 });
    const fibrousMat = new THREE.MeshStandardMaterial({ color: 0xd94862, roughness: 0.55, transparent: true, opacity: 0.72 });
    const boneMat = new THREE.MeshStandardMaterial({ color: 0xe6dbc4, roughness: 0.58 });

    const implantCore = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.9, 1.4), coreMat);
    implantCore.position.set(-0.75, 0, 0);

    // Surface roughness beads/micro-pits along interface
    const roughGroup = new THREE.Group();
    for (let y = -0.8; y <= 0.85; y += 0.22) {
      for (let z = -0.55; z <= 0.6; z += 0.24) {
        const bump = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), coatMat);
        bump.position.set(-0.18, y, z);
        roughGroup.add(bump);
      }
    }

    const fibrousLayer = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.9, 1.4), fibrousMat);
    fibrousLayer.position.set(-0.02, 0, 0);

    const boneWall = new THREE.Mesh(new THREE.BoxGeometry(1.25, 1.95, 1.45), boneMat);
    boneWall.position.set(0.75, 0, 0);

    ctx.root.add(implantCore, roughGroup, fibrousLayer, boneWall);
    ctx.root.userData = { coreMat, coatMat, roughGroup, fibrousLayer, boneWall, curBoneX: 0.75 };
  };

  const frameSandbox1 = (dt: number, _elapsed: number, ctx: ThreeSceneContext) => {
    const ud = ctx.root.userData;
    if (!ud.boneWall) return false;

    const { struntType: st, surfaceMod: sm } = sb1Ref.current;

    ud.fibrousLayer.visible = st === 'distant';
    const targetBoneX = st === 'distant' ? 0.82 : 0.48;
    ud.curBoneX = THREE.MathUtils.damp(ud.curBoneX, targetBoneX, 8, dt);
    ud.boneWall.position.x = ud.curBoneX;

    ud.roughGroup.visible = sm !== 'machined';
    const bumpScale = sm === 'sintered' ? 1.55 : sm === 'ha' ? 1.25 : sm === 'etched' ? 0.95 : 0.7;
    ud.roughGroup.scale.set(bumpScale, 1, 1);

    ud.coatMat.color.setHex(sm === 'ha' || st === 'true-bond' ? 0xc2f0e8 : 0x9aa6b8);
    return Math.abs(ud.curBoneX - targetBoneX) > 0.003;
  };

  // --- 3D SANDBOX 2: GBR Defect & Membrane ---
  const initSandbox2 = (ctx: ThreeSceneContext) => {
    sb2ReqRef.current = ctx.requestRender;

    const boneMat = new THREE.MeshStandardMaterial({ color: 0xe6dbc4, roughness: 0.6 });
    const tiMat = new THREE.MeshStandardMaterial({ color: 0x9aa6b8, roughness: 0.25, metalness: 0.85 });
    const graftMat = new THREE.MeshStandardMaterial({ color: 0xc9a24b, roughness: 0.7 });
    const memMat = new THREE.MeshStandardMaterial({
      color: 0xfaf8f3,
      roughness: 0.35,
      transparent: true,
      opacity: 0.82,
      side: THREE.DoubleSide,
    });

    const fixture = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 1.8, 22), tiMat);
    fixture.position.y = -0.15;

    // Alveolar wall with front defect opening
    const backBone = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.5, 0.8), boneMat);
    backBone.position.set(0, -0.3, -0.25);

    const coronalRing = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.45, 0.55), boneMat);
    coronalRing.position.set(0, 0.22, 0.25);

    const graftGroup = new THREE.Group();
    for (let i = 0; i < 18; i++) {
      const granule = new THREE.Mesh(new THREE.DodecahedronGeometry(0.11, 0), graftMat);
      granule.position.set(
        ((i % 3) - 1) * 0.22,
        -0.45 + Math.floor(i / 3) * 0.14,
        0.34 + (i % 2) * 0.12
      );
      graftGroup.add(granule);
    }

    const membrane = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.82, 1.35, 16, 1, true, -Math.PI * 0.4, Math.PI * 0.8), memMat);
    membrane.position.set(0, -0.1, 0.08);

    ctx.root.add(fixture, backBone, coronalRing, graftGroup, membrane);
    ctx.root.userData = { coronalRing, graftGroup, membrane };
  };

  const frameSandbox2 = (_dt: number, _elapsed: number, ctx: ThreeSceneContext) => {
    const ud = ctx.root.userData;
    if (!ud.membrane) return false;

    const { defectType: dt, membraneOn: mo, graftFillPct: gp } = sb2Ref.current;
    // Fenestration keeps upper coronal collar intact while exposing mid-root! Dehiscence opens crest!
    ud.coronalRing.visible = dt === 'fenestration';
    ud.membrane.visible = mo;

    const countVisible = Math.round((gp / 100) * ud.graftGroup.children.length);
    ud.graftGroup.children.forEach((c: THREE.Object3D, idx: number) => {
      c.visible = idx < countVisible;
    });

    return false;
  };

  return (
    <LectureLayout
      meta={META}
      sandboxes3D={
        <>
          <ThreeViewport
            title="1. Bone–Implant Interface & Surface Modification Microscope"
            subtitle="Inspect Strunt osteogenesis interfaces and surface treatments (Machined, Shot-blasted, Acid-etched 2×, Sintered, Plasma HA)."
            isDark={isDark}
            cameraPosition={[0.2, 1.4, 3.8]}
            cameraTarget={[0, 0, 0]}
            legend={[
              { label: 'Fibrous Capsule (Distant)', color: '#D94862' },
              { label: 'Bone Wall', color: '#E6DBC4' },
              { label: 'HA / Bioactive Layer', color: '#C2F0E8' },
            ]}
            onInit={initSandbox1}
            onFrame={frameSandbox1}
          >
            <div className="space-y-2">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1">
                {(
                  [
                    ['distant', 'Distant (Biotolerated)'],
                    ['contact', 'Contact (Bioinert)'],
                    ['true-bond', 'True Bond (HA)'],
                    ['bond', 'Rough + Coat'],
                  ] as const
                ).map(([st, lbl]) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStruntType(st)}
                    className={`min-h-[34px] px-1.5 rounded-lg text-[11px] font-semibold cursor-pointer ${
                      struntType === st
                        ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#060F26]'
                        : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132552] dark:text-[#FAF8F3]'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap gap-1">
                {(
                  [
                    ['machined', 'Machined'],
                    ['blasted', 'Shot-Blasted'],
                    ['etched', 'Acid-Etched (2× Area)'],
                    ['sintered', 'Porous Sintered'],
                    ['ha', 'Plasma HA'],
                  ] as const
                ).map(([sm, lbl]) => (
                  <button
                    key={sm}
                    type="button"
                    onClick={() => setSurfaceMod(sm)}
                    className={`flex-1 min-h-[32px] px-2 rounded-lg text-[11px] font-semibold cursor-pointer ${
                      surfaceMod === sm
                        ? 'bg-[#C9A24B] text-[#060F26]'
                        : 'bg-white dark:bg-[#132552] text-[#0B1F4D] dark:text-[#FAF8F3] border border-[#D5DBE6] dark:border-[#C9A24B]/20'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>
            <p className="text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
              Moderate roughness (~1.5 µm) and optimal thread pitch enhance mechanical bone interlock; HA post-treatment boosts crystallinity from 77% to 96%.
            </p>
          </ThreeViewport>

          <ThreeViewport
            title="2. Guided Bone Regeneration (GBR) Defect & Membrane Lab"
            subtitle="Toggle dehiscence, fenestration, or extraction defects, fill graft granules, and cover with a barrier membrane."
            isDark={isDark}
            cameraPosition={[1.8, 1.5, 3.6]}
            cameraTarget={[0, -0.1, 0.1]}
            legend={[
              { label: 'Bone Graft Granules', color: '#C9A24B' },
              { label: 'Barrier Membrane', color: '#FAF8F3' },
            ]}
            onInit={initSandbox2}
            onFrame={frameSandbox2}
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 items-center">
              <div className="flex gap-1">
                {(
                  [
                    ['dehiscence', 'Dehiscence'],
                    ['fenestration', 'Fenestration'],
                    ['extraction', 'Socket'],
                  ] as const
                ).map(([d, lbl]) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDefectType(d)}
                    className={`flex-1 min-h-[36px] px-1.5 rounded-lg text-[11px] font-semibold cursor-pointer ${
                      defectType === d
                        ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#060F26]'
                        : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132552] dark:text-[#FAF8F3]'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
              <div>
                <label className="flex justify-between text-xs font-semibold mb-1">
                  <span>Graft Fill</span>
                  <span className="font-mono-tabular">{graftFillPct}%</span>
                </label>
                <input type="range" min={0} max={100} value={graftFillPct} onChange={(e) => setGraftFillPct(Number(e.target.value))} className="w-full pd-slider" />
              </div>
              <button
                type="button"
                onClick={() => setMembraneOn((v) => !v)}
                className={`min-h-[38px] px-2.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  membraneOn
                    ? 'bg-[#C9A24B] text-[#060F26]'
                    : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132552] dark:text-[#FAF8F3]'
                }`}
              >
                {membraneOn ? 'Barrier Membrane: ON' : 'Membrane: OFF'}
              </button>
            </div>
            <p className="text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
              GBR membranes exclude fast-migrating epithelial/fibroblast cells so slower osteogenic progenitors regenerate bone inside the defect space.
            </p>
          </ThreeViewport>
        </>
      }
      sandboxes2D={
        <>
          <SandboxCard
            title="1. Combe Material & Elastic Modulus (110 GPa) Comparator"
            subtitle="Compare elastic stiffness across Compact Bone, Pure Titanium, Stainless Steel, and PMMA."
          >
            <div className="space-y-2.5 text-xs">
              {[
                { name: 'Compact Bone', gpa: 20, color: '#C9A24B', pct: 10 },
                { name: 'Pure Titanium (CPT)', gpa: 110, color: '#1B3A8C', pct: 52 },
                { name: 'Stainless Steel / Co-Cr', gpa: 210, color: '#D94862', pct: 100 },
              ].map((m) => (
                <div key={m.name} className="space-y-1">
                  <div className="flex justify-between font-semibold">
                    <span>{m.name}</span>
                    <span className="font-mono-tabular">~{m.gpa} GPa</span>
                  </div>
                  <div className="h-3 rounded-full bg-[#E6E8EC] dark:bg-[#132552] overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${m.pct}%`, backgroundColor: m.color }} />
                  </div>
                </div>
              ))}
              <div className="p-3 rounded-xl bg-[#FAF8F3] dark:bg-[#0A1635] border border-[#E6E8EC] dark:border-[#C9A24B]/20 text-[#3C4D70] dark:text-[#B9C4DC]">
                <strong>Pure Titanium specs:</strong> Density <span className="font-mono-tabular">4.51 g/cm³</span> · Melting Point{' '}
                <span className="font-mono-tabular">1668°C</span> · Modulus <span className="font-mono-tabular">110 GPa</span> (1/2 steel, 5× compact bone).
              </div>
            </div>
            <p className="text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
              Non-metallic ceramics (Al2O3, Zirconia) and PEEK are bioinert; Bioglass (CaO-Na2O-P2O5-SiO2) and HA are bioactive but brittle in bulk.
            </p>
          </SandboxCard>

          <SandboxCard
            title="2. CPT Grades 1–4 & Spontaneous TiO2 Passivation"
            subtitle="Inspect Commercially Pure Titanium grades and oxide film thickening during steam sterilization."
          >
            <div className="space-y-3">
              <div className="flex gap-1.5">
                {([1, 2, 3, 4] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setCptGrade(g)}
                    className={`flex-1 min-h-[38px] rounded-lg text-xs font-semibold cursor-pointer ${
                      cptGrade === g
                        ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#060F26]'
                        : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132552] dark:text-[#FAF8F3]'
                    }`}
                  >
                    Grade {g}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setSteamSterilized((v) => !v)}
                className={`w-full min-h-[38px] px-3 rounded-lg text-xs font-semibold cursor-pointer ${
                  steamSterilized
                    ? 'bg-[#C9A24B] text-[#060F26]'
                    : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132552] dark:text-[#FAF8F3]'
                }`}
              >
                {steamSterilized ? 'Steam Autoclave: Thickened TiO2 Passive Layer Active' : 'Simulate Ambient Air Oxide Only'}
              </button>
              <div className="p-3 rounded-xl bg-[#FAF8F3] dark:bg-[#0A1635] border border-[#E6E8EC] dark:border-[#C9A24B]/20 text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
                {cptGrade === 1 && 'CPT Grade 1: Softest & most ductile (lowest O2/Fe); often used as thin Ti GBR barrier foil.'}
                {cptGrade === 2 && 'CPT Grade 2: Widely used for endosteal fixtures & prosthetic abutments; ideal strength/ductility balance.'}
                {cptGrade === 3 && 'CPT Grade 3: Higher oxygen interstitial content (~0.18% O2 max, 0.2% Fe max) yielding increased tensile strength.'}
                {cptGrade === 4 && 'CPT Grade 4: Highest strength pure titanium grade used in narrow-diameter high-load fixtures.'}
              </div>
            </div>
            <p className="text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
              Ti-6Al-4V alloy offers high strength but shows more adverse tissue reactions compared to unalloyed CPT.
            </p>
          </SandboxCard>

          <SandboxCard
            title="3. Bone Graft Mechanisms Comparator"
            subtitle="Compare Osteogenesis, Osteoinduction, and Osteoconduction across clinical graft classes."
          >
            <div className="space-y-3">
              <div className="flex gap-1.5">
                {(
                  [
                    ['autograft', 'Autogenous'],
                    ['allograft', 'Allograft'],
                    ['alloplast', 'Alloplast (TCP)'],
                  ] as const
                ).map(([k, lbl]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setGraftSource(k)}
                    className={`flex-1 min-h-[38px] rounded-lg text-xs font-semibold cursor-pointer ${
                      graftSource === k
                        ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#060F26]'
                        : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132552] dark:text-[#FAF8F3]'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                {[
                  { name: 'Osteogenesis', active: graftSource === 'autograft' },
                  { name: 'Osteoinduction', active: graftSource === 'autograft' || graftSource === 'allograft' },
                  { name: 'Osteoconduction', active: true },
                ].map((mech) => (
                  <div
                    key={mech.name}
                    className={`p-2.5 rounded-xl border font-semibold ${
                      mech.active
                        ? 'border-emerald-500/50 bg-emerald-50 dark:bg-emerald-950/35 text-emerald-900 dark:text-emerald-200'
                        : 'border-[#E6E8EC] dark:border-[#C9A24B]/15 bg-[#FAF8F3] dark:bg-[#0A1635] text-[#3C4D70] dark:text-[#B9C4DC] opacity-60'
                    }`}
                  >
                    {mech.active ? '✓ ' : '— '}
                    {mech.name}
                  </div>
                ))}
              </div>
            </div>
            <p className="text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
              Osteogenesis = living osteoblasts; Osteoinduction = BMP differentiation; Osteoconduction = 3D physical scaffold for new vessels/bone.
            </p>
          </SandboxCard>

          <SandboxCard
            title="4. GBR Membrane Permeability & Pore Selector"
            subtitle="Compare non-resorbable e-PTFE, dense PTFE (TEFGEN-FD 0.2 µm), and resorbable collagen."
          >
            <div className="space-y-3">
              <div className="flex gap-1.5">
                {(
                  [
                    ['eptfe', 'e-PTFE'],
                    ['tefgen', 'TEFGEN-FD (0.2 µm)'],
                    ['collagen', 'Resorbable Collagen'],
                  ] as const
                ).map(([k, lbl]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setMembraneType(k)}
                    className={`flex-1 min-h-[38px] px-2 rounded-lg text-xs font-semibold cursor-pointer ${
                      membraneType === k
                        ? 'bg-[#C9A24B] text-[#060F26]'
                        : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132552] dark:text-[#FAF8F3]'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
              <div className="p-3.5 rounded-xl bg-[#FAF8F3] dark:bg-[#0A1635] border border-[#E6E8EC] dark:border-[#C9A24B]/20 text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
                {membraneType === 'eptfe' && 'Expanded PTFE: Gold-standard non-resorbable space maintainer; requires 2nd surgical removal and primary closure to prevent bacterial wicking.'}
                {membraneType === 'tefgen' && 'TEFGEN-FD (0.2 µm pores): Ultra-small pores block bacterial penetration even if slightly exposed; still requires retrieval.'}
                {membraneType === 'collagen' && 'Collagen / PLA resorbable membranes: Eliminates 2nd surgery; degrades enzymatically/hydrolytically while guiding early healing.'}
              </div>
            </div>
            <p className="text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
              All 4 defect indications in pros 19.pdf: Dehiscence, Fenestration, Residual Osseous Defect, and Extraction Socket.
            </p>
          </SandboxCard>
        </>
      }
      quiz={
        <InteractiveQuizDeck
          lectureTitle={META.title}
          lectureNumber={META.number}
          questions={QUIZ_QUESTIONS}
          onCompleted={(s, t) => onCompleteQuiz?.(META.id, s, t)}
        />
      }
    />
  );
}
