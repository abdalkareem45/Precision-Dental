import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ThreeViewport, ThreeSceneContext } from '../components/ThreeViewport';
import { SandboxCard } from '../components/SandboxCard';
import { InteractiveQuizDeck } from '../components/InteractiveQuizDeck';
import { LectureLayout } from '../components/LectureLayout';
import { LECTURES_CATALOG } from '../data/lecturesCatalog';
import { LectureModuleProps, QuizQuestion } from '../types/lecture';
import { createForceArrow, orientForceArrow } from '../utils/dentalGeometry';

const META = LECTURES_CATALOG[2]; // lec-13-14

const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'l13-q1',
    prompt: 'How do the directions of residual ridge resorption differ between the maxilla and mandible?',
    options: [
      { id: 'a', text: 'Maxilla resorbs upward & inward (centripetal); mandible resorbs downward & outward (centrifugal)' },
      { id: 'b', text: 'Both arches resorb purely outward toward the cheeks' },
      { id: 'c', text: 'Maxilla resorbs faster than the anterior mandible by 4:1' },
      { id: 'd', text: 'Mandible shrinks inward while maxilla widens centrifugally' },
    ],
    correctOptionId: 'a',
    explanation:
      'Maxillary resorption proceeds upward and inward (centripetal), making the maxilla narrower, whereas mandibular resorption proceeds downward and outward (centrifugal), widening the posterior arch and producing a Class III appearance.',
    sourceRef: 'pros 13 and 14.pdf · Direction of Resorption',
  },
  {
    id: 'l13-q2',
    prompt: 'According to Woelfel et al., under a 50 lb biting force, what is the approximate stress on the maxilla (4.2 sq in) vs mandible (2.3 sq in)?',
    options: [
      { id: 'a', text: 'Maxilla ~21 lb/sq in; Mandible ~12 lb/sq in' },
      { id: 'b', text: 'Maxilla ~12 lb/sq in; Mandible ~21 lb/sq in' },
      { id: 'c', text: 'Equal 15 lb/sq in across both arches' },
      { id: 'd', text: 'Mandible ~6 lb/sq in because of cortical buccal shelf' },
    ],
    correctOptionId: 'b',
    explanation:
      'Because the mandibular denture-bearing area (2.3 sq in) is roughly 1.8 times smaller than the maxilla (4.2 sq in), a 50 lb load generates ~21 lb/sq in in the mandible vs ~12 lb/sq in in the maxilla.',
    sourceRef: 'pros 13 and 14.pdf · Maxilla vs Mandible Stress',
  },
  {
    id: 'l13-q3',
    prompt: 'What characterizes Atwood Order IV vs Order VI residual ridge morphology?',
    options: [
      { id: 'a', text: 'Order IV is knife-edged; Order VI is depressed below the genial tubercles' },
      { id: 'b', text: 'Order IV is pre-extraction; Order VI is high well-rounded' },
      { id: 'c', text: 'Order IV is depressed; Order VI is immediately post-extraction' },
      { id: 'd', text: 'Order IV and VI represent ACP bone heights above 21 mm' },
    ],
    correctOptionId: 'a',
    explanation:
      'Atwood Orders: I (Pre-extraction), II (Post-extraction), III (High well-rounded), IV (Knife-edged), V (Low well-rounded), VI (Depressed).',
    sourceRef: 'pros 13 and 14.pdf · Atwood 6 Orders',
  },
  {
    id: 'l13-q4',
    prompt: 'How much vertical bone loss was reported in canine overdentures compared to conventional complete dentures?',
    options: [
      { id: 'a', text: '0.6 mm with canine overdenture vs 5 mm with conventional complete denture' },
      { id: 'b', text: '5 mm with canine overdenture vs 0.6 mm with conventional complete denture' },
      { id: 'c', text: '12 mm vs 10 mm' },
      { id: 'd', text: 'Zero difference over 5 years' },
    ],
    correctOptionId: 'a',
    explanation:
      'Retaining canine roots for an overdenture preserves proprioception and alveolar bone, reducing anterior vertical bone loss from ~5 mm in conventional CDs to ~0.6 mm.',
    sourceRef: 'pros 13 and 14.pdf · Treatment & Prevention (Overdenture)',
  },
];

const ATWOOD_LABELS: Record<number, { name: string; desc: string }> = {
  1: { name: 'Order I — Pre-Extraction', desc: 'Tooth intact within full alveolar bone socket.' },
  2: { name: 'Order II — Post-Extraction', desc: 'Open socket remodeling; epithelium heals by week 1, active bone at 2 weeks.' },
  3: { name: 'Order III — High Well-Rounded', desc: 'Ideal healed residual ridge height and cortical contour.' },
  4: { name: 'Order IV — Knife-Edged', desc: 'Labial-lingual thinning produces sharp crest traumatizing mucosa.' },
  5: { name: 'Order V — Low Well-Rounded', desc: 'Advanced vertical loss; mental foramen & muscle attachments near crest.' },
  6: { name: 'Order VI — Depressed', desc: 'Severe negative ridge below genial tubercles; mandibular canal exposure risk.' },
};

export default function Lec13_14RRR({ isDark, onCompleteQuiz }: LectureModuleProps) {
  // 3D Sandbox 1: Atwood Order + Centripetal vs Centrifugal shift
  const [atwoodOrder, setAtwoodOrder] = useState(3);
  const [showPrognathism, setShowPrognathism] = useState(true);

  const sb1Ref = useRef({ atwoodOrder, showPrognathism });
  const sb1ReqRef = useRef<(() => void) | null>(null);
  useEffect(() => {
    sb1Ref.current = { atwoodOrder, showPrognathism };
    sb1ReqRef.current?.();
  }, [atwoodOrder, showPrognathism]);

  // 3D Sandbox 2: Snow Shoe Effect & Cusp Inclination Vector Lab
  const [baseCoverage, setBaseCoverage] = useState(100); // % (55..100)
  const [cuspAngle, setCuspAngle] = useState(20); // 0..33 deg
  const [biteForceLb, setBiteForceLb] = useState(50);

  const sb2Ref = useRef({ baseCoverage, cuspAngle, biteForceLb });
  const sb2ReqRef = useRef<(() => void) | null>(null);
  useEffect(() => {
    sb2Ref.current = { baseCoverage, cuspAngle, biteForceLb };
    sb2ReqRef.current?.();
  }, [baseCoverage, cuspAngle, biteForceLb]);

  // 2D Sandbox 1: Socket Healing Timeline
  const [healingStage, setHealingStage] = useState(0);

  // 2D Sandbox 2: ACP Bone Height Calibrator
  const [mandHeightMm, setMandHeightMm] = useState(18);

  // 2D Sandbox 3: Systemic/Hormonal/Dietary Factor Explorer
  const [factorDomain, setFactorDomain] = useState<'hormonal' | 'dietary' | 'functional'>('hormonal');

  // 2D Sandbox 4: Woelfel Stress & Overdenture Prevention
  const [appliedLb, setAppliedLb] = useState(50);

  // --- 3D SANDBOX 1: Atwood I–VI & Centripetal/Centrifugal ---
  const initSandbox1 = (ctx: ThreeSceneContext) => {
    sb1ReqRef.current = ctx.requestRender;

    const maxMat = new THREE.MeshStandardMaterial({ color: 0xe6dbc4, roughness: 0.55 });
    const mandMat = new THREE.MeshStandardMaterial({ color: 0xdccbb0, roughness: 0.62 });
    const toothMat = new THREE.MeshStandardMaterial({ color: 0xfbf8ee, roughness: 0.2 });
    const nerveMat = new THREE.MeshStandardMaterial({ color: 0xf2b705, roughness: 0.35, emissive: 0x805500, emissiveIntensity: 0.25 });

    // Maxilla upper arch segment (moves upward & inward = centripetal)
    const maxillaGroup = new THREE.Group();
    const maxBody = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.72, 1.35), maxMat);
    maxBody.position.set(0, 0.95, -0.1);
    const maxTooth = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.44, 0.28), toothMat);
    maxTooth.position.set(0, 0.42, 0.42);
    maxillaGroup.add(maxBody, maxTooth);

    // Mandible lower arch segment (moves downward & outward/anterior = centrifugal)
    const mandibleGroup = new THREE.Group();
    const mandBase = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.48, 1.45), mandMat);
    mandBase.position.set(0, -0.95, 0);

    const mandCrest = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.46, 1.4, 20), mandMat);
    mandCrest.rotation.z = Math.PI / 2;
    mandCrest.position.set(0, -0.45, 0.25);

    const mandTooth = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.44, 0.28), toothMat);
    mandTooth.position.set(0, -0.05, 0.35);

    // Mental foramen / mandibular canal marker exposed as ridge resorbs
    const mentalForamen = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 14), nerveMat);
    mentalForamen.position.set(0.6, -0.78, 0.72);
    const canalTube = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.75, 12), nerveMat);
    canalTube.rotation.z = Math.PI / 2;
    canalTube.position.set(0, -0.78, 0.45);

    mandibleGroup.add(mandBase, mandCrest, mandTooth, mentalForamen, canalTube);

    ctx.root.add(maxillaGroup, mandibleGroup);

    ctx.root.userData = {
      maxillaGroup,
      maxBody,
      maxTooth,
      mandibleGroup,
      mandCrest,
      mandTooth,
      curOrder: 3,
      curProg: 1,
    };
  };

  const frameSandbox1 = (dt: number, _elapsed: number, ctx: ThreeSceneContext) => {
    const ud = ctx.root.userData;
    if (!ud.mandCrest) return false;

    const { atwoodOrder: ord, showPrognathism: prog } = sb1Ref.current;
    ud.curOrder = THREE.MathUtils.damp(ud.curOrder, ord, 8, dt);
    ud.curProg = THREE.MathUtils.damp(ud.curProg, prog ? 1 : 0, 8, dt);

    const o = ud.curOrder;
    // Teeth visible only in Order I
    ud.maxTooth.visible = o < 1.45;
    ud.mandTooth.visible = o < 1.45;

    // Height & width morph across Atwood 1..6
    const t = Math.max(0, (o - 2) / 4); // 0 at Order 2, 1 at Order 6
    const crestHeight = Math.max(-0.25, 1.0 - t * 1.15);
    const crestScaleX = o >= 3.5 && o <= 4.5 ? 0.35 : Math.max(0.4, 1 - t * 0.42); // Knife-edge thinness at Order IV!

    ud.mandCrest.scale.set(1, Math.max(0.12, crestHeight), crestScaleX);
    ud.mandCrest.position.y = -0.72 + Math.max(0, crestHeight) * 0.25;

    // Centripetal Maxilla (up & backward) vs Centrifugal Mandible (down & forward)
    const shift = ud.curProg * t;
    ud.maxillaGroup.position.z = -shift * 0.55;
    ud.maxillaGroup.position.y = shift * 0.25;
    ud.mandibleGroup.position.z = shift * 0.45;

    return Math.abs(ud.curOrder - ord) > 0.004 || Math.abs(ud.curProg - (prog ? 1 : 0)) > 0.004;
  };

  // --- 3D SANDBOX 2: Snow Shoe Effect & Cusp Vectors ---
  const initSandbox2 = (ctx: ThreeSceneContext) => {
    sb2ReqRef.current = ctx.requestRender;

    const ridgeMat = new THREE.MeshStandardMaterial({ color: 0xd97a89, roughness: 0.48 });
    const baseMat = new THREE.MeshStandardMaterial({ color: 0x1b3a8c, roughness: 0.28, transparent: true, opacity: 0.85 });
    const cuspMat = new THREE.MeshStandardMaterial({ color: 0xfbf8ee, roughness: 0.2 });

    const ridge = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.62, 2.2, 24), ridgeMat);
    ridge.rotation.x = Math.PI / 2;
    ridge.position.y = -0.45;

    const basePlate = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.18, 2.2), baseMat);
    basePlate.position.y = 0.05;

    // Stylized cusp ramp pair
    const cuspL = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.32, 1.5), cuspMat);
    cuspL.position.set(-0.22, 0.3, 0);
    const cuspR = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.32, 1.5), cuspMat);
    cuspR.position.set(0.22, 0.3, 0);

    const verticalForce = createForceArrow(0xc9a24b, 0.9, 0.04);
    const lateralShear = createForceArrow(0xd94862, 0.8, 0.036);

    ctx.root.add(ridge, basePlate, cuspL, cuspR, verticalForce, lateralShear);
    ctx.root.userData = { basePlate, cuspL, cuspR, verticalForce, lateralShear, curCov: 1, curCusp: 0.35 };
  };

  const frameSandbox2 = (dt: number, _elapsed: number, ctx: ThreeSceneContext) => {
    const ud = ctx.root.userData;
    if (!ud.basePlate) return false;

    const { baseCoverage: cov, cuspAngle: cusp, biteForceLb: lb } = sb2Ref.current;
    const targetCov = cov / 100;
    const targetCusp = THREE.MathUtils.degToRad(cusp);

    ud.curCov = THREE.MathUtils.damp(ud.curCov, targetCov, 8, dt);
    ud.curCusp = THREE.MathUtils.damp(ud.curCusp, targetCusp, 8, dt);

    ud.basePlate.scale.set(ud.curCov, 1, 0.55 + ud.curCov * 0.45);
    ud.cuspL.rotation.z = ud.curCusp;
    ud.cuspR.rotation.z = -ud.curCusp;

    const stressFactor = (lb / 50) / Math.max(0.4, ud.curCov);
    orientForceArrow(ud.verticalForce, new THREE.Vector3(0, 1.45, 0), new THREE.Vector3(0, -1, 0), Math.min(1.5, 0.55 * stressFactor));

    const shearMag = Math.sin(ud.curCusp) * 1.8 * (lb / 50);
    ud.lateralShear.visible = cusp > 2;
    orientForceArrow(ud.lateralShear, new THREE.Vector3(0.2, 0.45, 0.9), new THREE.Vector3(1, -0.15, 0), Math.max(0.2, shearMag));

    return Math.abs(ud.curCov - targetCov) > 0.003 || Math.abs(ud.curCusp - targetCusp) > 0.003;
  };

  const healingMilestones = [
    { label: 'Immediate', detail: 'Blood clot fills the extraction socket; initial hemostatic matrix.' },
    { label: 'Week 1', detail: 'Epithelium proliferates across socket surface.' },
    { label: 'Week 2', detail: 'Active osteoblastic bone formation begins at bottom of the socket.' },
    { label: 'Month 6', detail: 'Socket fills with new trabecular bone while rapid initial crestal RRR slows down.' },
    { label: 'Lifelong', detail: 'Chronic, progressive, irreversible, cumulative remodeling continues beneath prostheses.' },
  ];

  const acpInfo =
    mandHeightMm >= 21
      ? { type: 'Type I', desc: '≥ 21 mm vertical bone height at least vertical height region. Minimal resorption.' }
      : mandHeightMm >= 16
      ? { type: 'Type II', desc: '16–20 mm bone height. Moderate ridge reduction; conventional CD stability still attainable.' }
      : mandHeightMm >= 11
      ? { type: 'Type III', desc: '11–15 mm bone height. Compromised ridge; requires narrow occlusal table / Snow Shoe coverage or implants.' }
      : { type: 'Type IV', desc: '≤ 10 mm bone height. Severely resorbed mandible; consider overdenture, vestibuloplasty, or implant support.' };

  const maxPsi = (appliedLb / 4.2).toFixed(1);
  const mandPsi = (appliedLb / 2.3).toFixed(1);

  return (
    <LectureLayout
      meta={META}
      sandboxes3D={
        <>
          <ThreeViewport
            title="1. Atwood Orders I–VI & Centripetal/Centrifugal Morphing"
            subtitle="Scrub Atwood Orders 1–6 to see knife-edge thinning, mental foramen exposure, and pseudo-Class III divergence."
            isDark={isDark}
            cameraPosition={[3.2, 1.6, 3.6]}
            cameraTarget={[0, -0.15, 0.1]}
            presets={[
              { id: 'lateral', label: 'Sagittal', position: [4.2, 0.6, 0.1], target: [0, -0.2, 0] },
              { id: 'oblique', label: 'Oblique', position: [3.2, 1.8, 3.6], target: [0, -0.15, 0.1] },
            ]}
            legend={[
              { label: 'Bone / Ridge', color: '#E6DBC4' },
              { label: 'Mental Nerve / Canal', color: '#F2B705' },
            ]}
            onInit={initSandbox1}
            onFrame={frameSandbox1}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
              <div>
                <label className="flex justify-between text-xs font-semibold mb-1">
                  <span>Atwood Order</span>
                  <span className="font-mono-tabular">Order {atwoodOrder}</span>
                </label>
                <input
                  type="range"
                  min={1}
                  max={6}
                  step={1}
                  value={atwoodOrder}
                  onChange={(e) => setAtwoodOrder(Number(e.target.value))}
                  className="w-full pd-slider"
                />
              </div>
              <button
                type="button"
                onClick={() => setShowPrognathism((v) => !v)}
                className={`min-h-[40px] px-3 rounded-lg text-xs font-semibold cursor-pointer ${
                  showPrognathism
                    ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#060F26]'
                    : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132552] dark:text-[#FAF8F3]'
                }`}
              >
                {showPrognathism ? 'Directional Shift: Centripetal/Centrifugal ON' : 'Directional Shift: OFF'}
              </button>
            </div>
            <p className="text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
              <strong>{ATWOOD_LABELS[atwoodOrder].name}:</strong> {ATWOOD_LABELS[atwoodOrder].desc}
            </p>
          </ThreeViewport>

          <ThreeViewport
            title="2. Snow Shoe Effect & Cusp Inclination Vector Lab"
            subtitle="Maximize denture base coverage and flatten cusp angles to disperse occlusal pressure and eliminate lateral shear."
            isDark={isDark}
            cameraPosition={[2.6, 2.2, 3.8]}
            cameraTarget={[0, 0, 0]}
            legend={[
              { label: 'Compressive Stress', color: '#C9A24B' },
              { label: 'Destructive Lateral Shear', color: '#D94862' },
            ]}
            onInit={initSandbox2}
            onFrame={frameSandbox2}
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="flex justify-between text-xs font-semibold mb-1">
                  <span>Base Coverage</span>
                  <span className="font-mono-tabular">{baseCoverage}%</span>
                </label>
                <input
                  type="range"
                  min={50}
                  max={100}
                  value={baseCoverage}
                  onChange={(e) => setBaseCoverage(Number(e.target.value))}
                  className="w-full pd-slider"
                />
              </div>
              <div>
                <label className="flex justify-between text-xs font-semibold mb-1">
                  <span>Cusp Angle</span>
                  <span className="font-mono-tabular">{cuspAngle}°</span>
                </label>
                <input
                  type="range"
                  min={0}
                  max={33}
                  value={cuspAngle}
                  onChange={(e) => setCuspAngle(Number(e.target.value))}
                  className="w-full pd-slider"
                />
              </div>
              <div>
                <label className="flex justify-between text-xs font-semibold mb-1">
                  <span>Bite Force</span>
                  <span className="font-mono-tabular">{biteForceLb} lb</span>
                </label>
                <input
                  type="range"
                  min={20}
                  max={80}
                  value={biteForceLb}
                  onChange={(e) => setBiteForceLb(Number(e.target.value))}
                  className="w-full pd-slider"
                />
              </div>
            </div>
            <p className="text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
              Snow Shoe principle: Wider coverage reduces unit pressure (lbs/sq in), while reduced cusp inclines minimize horizontal displacing vectors.
            </p>
          </ThreeViewport>
        </>
      }
      sandboxes2D={
        <>
          <SandboxCard
            title="1. Post-Extraction Socket Healing Timeline"
            subtitle="Step chronologically from extraction day 0 through lifelong chronic alveolar remodeling."
          >
            <div className="space-y-3">
              <div className="flex flex-wrap gap-1.5">
                {healingMilestones.map((m, i) => (
                  <button
                    key={m.label}
                    type="button"
                    onClick={() => setHealingStage(i)}
                    className={`min-h-[36px] px-2.5 rounded-lg text-xs font-semibold cursor-pointer ${
                      healingStage === i
                        ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#060F26]'
                        : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132552] dark:text-[#FAF8F3]'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
              <div className="p-3.5 rounded-xl bg-[#FAF8F3] dark:bg-[#0A1635] border border-[#E6E8EC] dark:border-[#C9A24B]/20 text-xs space-y-1">
                <div className="font-bold text-[#1B3A8C] dark:text-[#D8B259]">{healingMilestones[healingStage].label}</div>
                <p className="text-[#3C4D70] dark:text-[#B9C4DC]">{healingMilestones[healingStage].detail}</p>
              </div>
            </div>
            <p className="text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
              RRR is fastest during the first 6 months post-extraction and proceeds ~4× faster in the anterior mandible than maxilla.
            </p>
          </SandboxCard>

          <SandboxCard
            title="2. ACP Mandibular Bone Height Calibrator"
            subtitle="Slide vertical bone height (mm) at the lowest mandibular site to determine ACP Prosthodontic Class."
          >
            <div className="space-y-3">
              <div>
                <label className="flex justify-between text-xs font-semibold mb-1">
                  <span>Lowest Mandibular Bone Height</span>
                  <span className="font-mono-tabular">{mandHeightMm} mm</span>
                </label>
                <input
                  type="range"
                  min={6}
                  max={28}
                  value={mandHeightMm}
                  onChange={(e) => setMandHeightMm(Number(e.target.value))}
                  className="w-full pd-slider"
                />
              </div>
              <div className="p-3.5 rounded-xl bg-[#FAF8F3] dark:bg-[#0A1635] border border-[#E6E8EC] dark:border-[#C9A24B]/20 flex items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-extrabold text-[#1B3A8C] dark:text-[#D8B259]">{acpInfo.type}</div>
                  <p className="text-xs text-[#3C4D70] dark:text-[#B9C4DC] mt-0.5">{acpInfo.desc}</p>
                </div>
                <div className="w-12 h-20 rounded border border-[#D5DBE6] dark:border-[#C9A24B]/30 flex items-end overflow-hidden bg-white dark:bg-[#060F26] shrink-0">
                  <div
                    className="w-full bg-[#C9A24B] transition-all"
                    style={{ height: `${Math.min(100, (mandHeightMm / 28) * 100)}%` }}
                  />
                </div>
              </div>
            </div>
            <p className="text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
              CBCT offers 1:1 distortion-free 3D height assessment, whereas OPG suffers from magnification distortion.
            </p>
          </SandboxCard>

          <SandboxCard
            title="3. Systemic, Hormonal & Nutritional Etiology Explorer"
            subtitle="Explore osteoblast/osteoclast balance across hormonal, dietary, and functional Wolff’s Law factors."
          >
            <div className="space-y-3">
              <div className="flex gap-1.5">
                {(
                  [
                    ['hormonal', 'Hormonal'],
                    ['dietary', 'Dietary'],
                    ['functional', 'Wolff’s Law'],
                  ] as const
                ).map(([k, lbl]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setFactorDomain(k)}
                    className={`flex-1 min-h-[38px] rounded-lg text-xs font-semibold cursor-pointer ${
                      factorDomain === k
                        ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#060F26]'
                        : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132552] dark:text-[#FAF8F3]'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
              <div className="p-3 rounded-xl bg-[#FAF8F3] dark:bg-[#0A1635] border border-[#E6E8EC] dark:border-[#C9A24B]/20 text-xs space-y-1.5 text-[#3C4D70] dark:text-[#B9C4DC]">
                {factorDomain === 'hormonal' && (
                  <>
                    <p><strong className="text-[#0B1F4D] dark:text-[#FAF8F3]">Anabolic:</strong> Pituitary growth hormone, Thyroid thyroxin, Gonadal estrogen/androgens.</p>
                    <p><strong className="text-[#0B1F4D] dark:text-[#FAF8F3]">Catabolic/Resorptive:</strong> Excess PTH (mobilizes bone Ca), uncontrolled Diabetes Mellitus, exogenous Corticosteroids.</p>
                  </>
                )}
                {factorDomain === 'dietary' && (
                  <>
                    <p><strong className="text-[#0B1F4D] dark:text-[#FAF8F3]">Daily Targets (PDF):</strong> Calcium 0.7 g/day, Phosphorus 1.5–3 g/day, Protein 3 oz/day.</p>
                    <p><strong className="text-[#0B1F4D] dark:text-[#FAF8F3]">Vitamins:</strong> Vit A (bone formation), Vit B-complex (vascular/metabolic), Vit C (collagen matrix), Vit D (Ca absorption).</p>
                  </>
                )}
                {factorDomain === 'functional' && (
                  <>
                    <p><strong className="text-[#0B1F4D] dark:text-[#FAF8F3]">Intermittent vs Constant Force:</strong> Brief chewing stimulates remodeling; continuous pressure from bruxism, gum chewing, or lack of VDO freeway space accelerates resorption.</p>
                  </>
                )}
              </div>
            </div>
            <p className="text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
              Bone homeostasis reflects equilibrium between Osteoblasts (matrix deposition) and Osteoclasts (resorption).
            </p>
          </SandboxCard>

          <SandboxCard
            title="4. Woelfel Stress Calculator & Overdenture Preservation"
            subtitle="Compute arch unit pressure (Maxilla 4.2 sq in vs Mandible 2.3 sq in) and compare canine root retention."
          >
            <div className="space-y-3">
              <div>
                <label className="flex justify-between text-xs font-semibold mb-1">
                  <span>Applied Bite Load</span>
                  <span className="font-mono-tabular">{appliedLb} lbs</span>
                </label>
                <input
                  type="range"
                  min={15}
                  max={80}
                  value={appliedLb}
                  onChange={(e) => setAppliedLb(Number(e.target.value))}
                  className="w-full pd-slider"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-[#FAF8F3] dark:bg-[#0A1635] border border-[#E6E8EC] dark:border-[#C9A24B]/20">
                  <div className="text-[#3C4D70] dark:text-[#B9C4DC]">Maxilla (4.2 sq in)</div>
                  <div className="font-mono-tabular text-base font-extrabold text-[#1B3A8C] dark:text-[#5B8BFF] mt-0.5">
                    {maxPsi} lb/sq in
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-[#FAF8F3] dark:bg-[#0A1635] border border-[#E6E8EC] dark:border-[#C9A24B]/20">
                  <div className="text-[#3C4D70] dark:text-[#B9C4DC]">Mandible (2.3 sq in)</div>
                  <div className="font-mono-tabular text-base font-extrabold text-[#D94862] mt-0.5">
                    {mandPsi} lb/sq in
                  </div>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-500/30 text-xs text-[#0B1F4D] dark:text-emerald-100">
                <strong>Prevention Benchmark:</strong> Canine Overdenture limits anterior vertical bone loss to{' '}
                <span className="font-mono-tabular font-bold">0.6 mm</span> vs{' '}
                <span className="font-mono-tabular font-bold">5.0 mm</span> under a conventional complete denture.
              </div>
            </div>
            <p className="text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
              Mandible bears nearly 1.8× greater pressure per square inch than the maxilla under identical occlusal load.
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
