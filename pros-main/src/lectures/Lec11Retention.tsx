import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ThreeViewport, ThreeSceneContext } from '../components/ThreeViewport';
import { SandboxCard } from '../components/SandboxCard';
import { InteractiveQuizDeck } from '../components/InteractiveQuizDeck';
import { LectureLayout } from '../components/LectureLayout';
import { LECTURES_CATALOG } from '../data/lecturesCatalog';
import { LectureModuleProps, QuizQuestion } from '../types/lecture';
import { createForceArrow, orientForceArrow } from '../utils/dentalGeometry';

const META = LECTURES_CATALOG[0]; // lec-11

const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'l11-q1',
    prompt: 'According to Craddock, how should the buccal flange of a maxillary complete denture slope on its polished surface to maximize muscular retention?',
    options: [
      { id: 'a', text: 'Upward and inward toward the palate' },
      { id: 'b', text: 'Upward and outward from the occlusal surface' },
      { id: 'c', text: 'Straight vertically parallel to the ridge crest' },
      { id: 'd', text: 'Downward and inward toward the tongue' },
    ],
    correctOptionId: 'b',
    explanation:
      'Craddock described the buccinator gripping action: on the maxillary denture, the buccal flange slopes upward and outward so cheek pressure pushes the denture upward against the mucosa (mandibular slopes downward and outward).',
    sourceRef: 'pros 11.pdf · Polished Surface & Muscular Factors',
  },
  {
    id: 'l11-q2',
    prompt: 'What are the approximate denture-bearing mucosal surface areas cited for physical adhesion in maxilla vs. mandible?',
    options: [
      { id: 'a', text: 'Maxilla ~14 cm²; Mandible ~24 cm²' },
      { id: 'b', text: 'Maxilla ~24 cm²; Mandible ~14 cm²' },
      { id: 'c', text: 'Maxilla ~32 cm²; Mandible ~18 cm²' },
      { id: 'd', text: 'Equal ~20 cm² in both arches' },
    ],
    correctOptionId: 'b',
    explanation:
      'Maxillary coverage is approximately 24 cm² compared to 14 cm² in the mandible, giving the maxilla significantly greater adhesive and atmospheric retention.',
    sourceRef: 'pros 11.pdf · Physical Factors (Adhesion)',
  },
  {
    id: 'l11-q3',
    prompt: 'In House palatal classification, what Posterior Palatal Seal (PPS) dimension matches a Class I flat/wide palate vs. a Class III deep high vault?',
    options: [
      { id: 'a', text: 'Class I: butterfly 3–4 mm wide, 1.5 mm deep; Class III: bead 1 mm wide, 1.5 mm deep' },
      { id: 'b', text: 'Class I: bead 1 mm wide; Class III: butterfly 4 mm wide' },
      { id: 'c', text: 'Both classes require a flat 0.5 mm scrape' },
      { id: 'd', text: 'Class III uses a central suction chamber instead of PPS' },
    ],
    correctOptionId: 'a',
    explanation:
      'Class I broad/flat soft palate zones accommodate a butterfly PPS (3–4 mm wide, 1.5 mm deep), whereas steep Class III vaults provide a narrow displaceable zone suited for a 1 mm wide, 1.5 mm deep bead.',
    sourceRef: 'pros 11.pdf · Posterior Palatal Seal Area',
  },
  {
    id: 'l11-q4',
    prompt: 'Why should excessive zinc-containing denture adhesives be avoided or strictly monitored?',
    options: [
      { id: 'a', text: 'Zinc dissolves heat-cured acrylic resin instantly' },
      { id: 'b', text: 'Excess zinc absorption can cause nerve damage, paresthesia, anemia, and bone marrow failure' },
      { id: 'c', text: 'Zinc converts serous saliva into ropy mucin' },
      { id: 'd', text: 'Zinc permanently calcifies the submucosa' },
    ],
    correctOptionId: 'b',
    explanation:
      'Overuse of zinc-containing adhesives elevates blood zinc levels and is associated with sensory paresthesia, nerve damage, anemia, and bone marrow failure.',
    sourceRef: 'pros 11.pdf · Denture Adhesive Side Effects',
  },
];

export default function Lec11Retention({ isDark, onCompleteQuiz }: LectureModuleProps) {
  // 3D Sandbox 1 state: Buccinator & Polished Surface Flange Slope
  const [archType, setArchType] = useState<'maxilla' | 'mandible'>('maxilla');
  const [flangeSlope, setFlangeSlope] = useState(28); // -20 (undercut/inward) to +45 (proper outward)
  const [buccinatorForce, setBuccinatorForce] = useState(70); // 10..100%

  const sb1Ref = useRef({ archType, flangeSlope, buccinatorForce });
  const sb1ReqRef = useRef<(() => void) | null>(null);
  useEffect(() => {
    sb1Ref.current = { archType, flangeSlope, buccinatorForce };
    sb1ReqRef.current?.();
  }, [archType, flangeSlope, buccinatorForce]);

  // 3D Sandbox 2 state: House Class I/II/III & PPS Seal + Saliva Film
  const [houseClass, setHouseClass] = useState<'I' | 'II' | 'III'>('I');
  const [filmThickness, setFilmThickness] = useState(18); // microns 5..80
  const [dislodgingPull, setDislodgingPull] = useState(25); // 0..100%

  const sb2Ref = useRef({ houseClass, filmThickness, dislodgingPull });
  const sb2ReqRef = useRef<(() => void) | null>(null);
  useEffect(() => {
    sb2Ref.current = { houseClass, filmThickness, dislodgingPull };
    sb2ReqRef.current?.();
  }, [houseClass, filmThickness, dislodgingPull]);

  // 2D Sandbox 1 state: Physical Retention Force Simulator
  const [selectedArchArea, setSelectedArchArea] = useState<'maxilla' | 'mandible'>('maxilla');
  const [salivaType, setSalivaType] = useState<'serous' | 'mixed' | 'ropy'>('serous');
  const [adaptationPct, setAdaptationPct] = useState(92);
  const [gapMicrons, setGapMicrons] = useState(15);

  // 2D Sandbox 2 state: Wettability & Contact Angle
  const [contactAngle, setContactAngle] = useState(22);

  // 2D Sandbox 3 state: Anatomical Ridge / Vault / Arch Explorer
  const [anatTab, setAnatTab] = useState<'ridge' | 'vault' | 'arch'>('ridge');
  const [ridgeIdx, setRidgeIdx] = useState(0);
  const [vaultForm, setVaultForm] = useState<'U' | 'V' | 'flat'>('U');
  const [archForm, setArchForm] = useState<'square' | 'ovoid' | 'tapered'>('square');

  // 2D Sandbox 4 state: Denture Adhesive Kinetics & Triage
  const [adhesiveForm, setAdhesiveForm] = useState<'cream' | 'powder'>('cream');
  const [wearHours, setWearHours] = useState(4);
  const [clinicalCase, setClinicalCase] = useState<'xerostomia' | 'illfitting' | 'stroke' | 'immediate'>('xerostomia');

  // --- 3D SANDBOX 1: Coronal Cross-Section of Polished Surface & Buccinator Gripping ---
  const initSandbox1Clean = (ctx: ThreeSceneContext) => {
    sb1ReqRef.current = ctx.requestRender;

    const boneMat = new THREE.MeshStandardMaterial({ color: 0xe9dfc8, roughness: 0.68 });
    const mucosaMat = new THREE.MeshStandardMaterial({ color: 0xd97a89, roughness: 0.48 });
    const acrylicMat = new THREE.MeshStandardMaterial({ color: 0xe6849c, roughness: 0.22, metalness: 0.04 });
    const toothMat = new THREE.MeshStandardMaterial({ color: 0xfbf8ef, roughness: 0.2 });
    const cheekMat = new THREE.MeshStandardMaterial({
      color: 0xc45e70,
      roughness: 0.55,
      transparent: true,
      opacity: 0.78,
    });

    const archPivot = new THREE.Group();
    const baseSlab = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.26, 2.0), boneMat);
    baseSlab.position.set(-0.8, -0.9, 0);

    const ridge = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.56, 1.5, 24), mucosaMat);
    ridge.rotation.x = Math.PI / 2;
    ridge.position.set(0.15, -0.35, 0);

    const dentureGroup = new THREE.Group();
    const occlusalBlock = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.45, 1.48), toothMat);
    occlusalBlock.position.set(0.15, 0.55, 0);

    const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.28, 1.5), acrylicMat);
    saddle.position.set(0.15, 0.22, 0);

    const flangePivot = new THREE.Group();
    flangePivot.position.set(0.52, 0.22, 0);
    const buccalFlange = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.85, 1.5), acrylicMat);
    buccalFlange.position.set(0.06, -0.42, 0);
    flangePivot.add(buccalFlange);

    const lingualFlange = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.7, 1.5), acrylicMat);
    lingualFlange.position.set(-0.32, -0.18, 0);
    lingualFlange.rotation.z = 0.22;

    dentureGroup.add(occlusalBlock, saddle, flangePivot, lingualFlange);

    const cheek = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.75, 1.85), cheekMat);
    cheek.position.set(1.38, -0.05, 0);

    const buccinatorArrow = createForceArrow(0x1b3a8c, 0.85, 0.036);
    const resultantArrow = createForceArrow(0xc9a24b, 0.95, 0.044);

    archPivot.add(baseSlab, ridge, dentureGroup, cheek);
    ctx.root.add(archPivot, buccinatorArrow, resultantArrow);

    ctx.root.userData = {
      archPivot,
      dentureGroup,
      flangePivot,
      buccinatorArrow,
      resultantArrow,
      curSlope: sb1Ref.current.flangeSlope,
      curFlip: 0,
      curLift: 0,
    };
  };

  const frameSandbox1 = (dt: number, _elapsed: number, ctx: ThreeSceneContext) => {
    const ud = ctx.root.userData;
    if (!ud.flangePivot) return false;

    const { archType: targetArch, flangeSlope: targetSlope, buccinatorForce: forcePct } = sb1Ref.current;
    const targetFlip = targetArch === 'maxilla' ? Math.PI : 0; // Maxilla slopes UP & OUT; Mandible slopes DOWN & OUT
    const slopeRad = THREE.MathUtils.degToRad(targetSlope);

    // Positive outward slope seats the denture; negative inward slope causes cheek pressure to unseat it!
    const isUnseating = targetSlope < 4;
    const targetLift = isUnseating ? (0.28 * (forcePct / 100)) : (-0.04 * (forcePct / 100));

    ud.curSlope = THREE.MathUtils.damp(ud.curSlope, slopeRad, 8, dt);
    ud.curFlip = THREE.MathUtils.damp(ud.curFlip, targetFlip, 7, dt);
    ud.curLift = THREE.MathUtils.damp(ud.curLift, targetLift, 7, dt);

    ud.archPivot.rotation.z = ud.curFlip;
    ud.flangePivot.rotation.z = ud.curSlope;
    ud.dentureGroup.position.y = ud.curLift;

    // Position Buccinator arrow pushing medially toward the flange
    const fScale = 0.5 + (forcePct / 100) * 0.7;
    orientForceArrow(
      ud.buccinatorArrow,
      new THREE.Vector3(1.75, targetArch === 'maxilla' ? 0.15 : -0.15, 0),
      new THREE.Vector3(-1, 0, 0),
      fScale
    );

    // Resultant vector along normal to sloped surface: seats toward ridge if slope > 4, dislodges occlusally if < 4
    const seatingDir = targetArch === 'maxilla'
      ? new THREE.Vector3(-0.35, isUnseating ? -0.92 : 0.92, 0)
      : new THREE.Vector3(-0.35, isUnseating ? 0.92 : -0.92, 0);

    orientForceArrow(
      ud.resultantArrow,
      new THREE.Vector3(0.15, targetArch === 'maxilla' ? -0.55 : 0.55, 0.85),
      seatingDir,
      fScale
    );

    const settling =
      Math.abs(ud.curSlope - slopeRad) > 0.002 ||
      Math.abs(ud.curFlip - targetFlip) > 0.002 ||
      Math.abs(ud.curLift - targetLift) > 0.002;
    return settling;
  };

  // --- 3D SANDBOX 2: Posterior Palatal Seal (PPS) & House Class I-III ---
  const initSandbox2 = (ctx: ThreeSceneContext) => {
    sb2ReqRef.current = ctx.requestRender;

    const palateMat = new THREE.MeshStandardMaterial({ color: 0xd97d8e, roughness: 0.48 });
    const salivaMat = new THREE.MeshStandardMaterial({
      color: 0x6ab7ff,
      roughness: 0.12,
      metalness: 0.1,
      transparent: true,
      opacity: 0.65,
    });
    const dentureMat = new THREE.MeshStandardMaterial({
      color: 0xea8ca2,
      roughness: 0.22,
      transparent: true,
      opacity: 0.88,
    });
    const ppsMat = new THREE.MeshStandardMaterial({
      color: 0xc9a24b,
      roughness: 0.3,
      metalness: 0.4,
    });

    // Left and right palatal shelves pivoting to depict House Class I (flat), II (medium), III (steep V/high)
    const leftPalate = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.22, 2.2), palateMat);
    leftPalate.position.set(-0.7, -0.3, 0);
    const rightPalate = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.22, 2.2), palateMat);
    rightPalate.position.set(0.7, -0.3, 0);

    // Salivary capillary film
    const salivaFilm = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.06, 2.1), salivaMat);
    salivaFilm.position.set(0, 0.05, 0);

    // Denture palatal base + PPS seal band at posterior border (z = +0.92)
    const dentureAssembly = new THREE.Group();
    const dentureBase = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.18, 2.15), dentureMat);
    dentureBase.position.set(0, 0.32, 0);

    const ppsButterfly = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.14, 0.38), ppsMat);
    ppsButterfly.position.set(0, 0.22, 0.86);

    const ppsBead = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.35, 16), ppsMat);
    ppsBead.rotation.z = Math.PI / 2;
    ppsBead.position.set(0, 0.22, 0.94);

    dentureAssembly.add(dentureBase, ppsButterfly, ppsBead);

    const pullArrow = createForceArrow(0xd94862, 0.85, 0.036);
    const atmArrowL = createForceArrow(0x1b3a8c, 0.75, 0.032);
    const atmArrowR = createForceArrow(0x1b3a8c, 0.75, 0.032);

    ctx.root.add(leftPalate, rightPalate, salivaFilm, dentureAssembly, pullArrow, atmArrowL, atmArrowR);

    ctx.root.userData = {
      leftPalate,
      rightPalate,
      salivaFilm,
      dentureAssembly,
      ppsButterfly,
      ppsBead,
      pullArrow,
      atmArrowL,
      atmArrowR,
      curVaultAngle: 0.12,
      curGap: 0.15,
    };
  };

  const frameSandbox2 = (dt: number, _elapsed: number, ctx: ThreeSceneContext) => {
    const ud = ctx.root.userData;
    if (!ud.leftPalate) return false;

    const { houseClass: hc, filmThickness: film, dislodgingPull: pull } = sb2Ref.current;

    const targetAngle = hc === 'I' ? 0.12 : hc === 'II' ? 0.34 : 0.62;
    // Seal quality degrades if film is too thick OR dislodging force exceeds atmospheric seal
    const sealStrength = Math.max(0.15, 1 - (film - 5) / 110);
    const sealBroken = pull > sealStrength * 78;
    const targetGap = sealBroken ? 0.52 + (pull / 100) * 0.45 : 0.04 + (film / 80) * 0.2;

    ud.curVaultAngle = THREE.MathUtils.damp(ud.curVaultAngle, targetAngle, 7, dt);
    ud.curGap = THREE.MathUtils.damp(ud.curGap, targetGap, 7, dt);

    ud.leftPalate.rotation.z = -ud.curVaultAngle;
    ud.rightPalate.rotation.z = ud.curVaultAngle;
    ud.leftPalate.position.y = -0.35 + Math.sin(ud.curVaultAngle) * 0.42;
    ud.rightPalate.position.y = -0.35 + Math.sin(ud.curVaultAngle) * 0.42;

    ud.salivaFilm.scale.y = 0.5 + (film / 80) * 3.5;
    ud.salivaFilm.position.y = 0.08 + ud.curGap * 0.35;
    ud.dentureAssembly.position.y = 0.15 + ud.curGap;

    // House Class I/II shows butterfly (3-4mm); Class III shows narrow bead (1mm)
    ud.ppsButterfly.visible = hc !== 'III';
    ud.ppsBead.visible = hc === 'III';

    orientForceArrow(
      ud.pullArrow,
      new THREE.Vector3(0, 0.58 + ud.curGap, 0),
      new THREE.Vector3(0, 1, 0),
      0.35 + (pull / 100) * 0.85
    );

    const atmScale = sealBroken ? 0.25 : 0.85 * sealStrength;
    orientForceArrow(ud.atmArrowL, new THREE.Vector3(-1.1, 1.35, 0), new THREE.Vector3(0, -1, 0), atmScale);
    orientForceArrow(ud.atmArrowR, new THREE.Vector3(1.1, 1.35, 0), new THREE.Vector3(0, -1, 0), atmScale);

    return (
      Math.abs(ud.curVaultAngle - targetAngle) > 0.002 ||
      Math.abs(ud.curGap - targetGap) > 0.002
    );
  };

  // --- Computed Metrics for 2D Sandboxes ---
  const baseArea = selectedArchArea === 'maxilla' ? 24 : 14; // cm² from PDF
  const salivaMult = salivaType === 'serous' ? 1.0 : salivaType === 'mixed' ? 0.82 : 0.46;
  const effectiveRetentionIndex = Math.max(
    5,
    Math.round(((baseArea / 24) * salivaMult * (adaptationPct / 100) * (15 / Math.max(gapMicrons, 8))) * 100)
  );

  const wettabilityLabel =
    contactAngle < 30
      ? 'High Wettability (Thin Spreading Film — Optimal Adhesion)'
      : contactAngle < 65
      ? 'Moderate Wettability (Partial Spreading)'
      : 'Low Wettability (Beading — Poor Capillary Attraction)';

  // Powder vs Cream efficacy curve based on pros 11.pdf slide 8 diagram
  const creamEfficacy = Math.max(15, Math.round(92 * Math.exp(-Math.pow((wearHours - 1.5) / 6.5, 2))));
  const powderEfficacy = Math.max(10, Math.round(88 * Math.exp(-wearHours / 3.4)));

  const ridgeProfiles = [
    { name: 'High Flat Crest', rating: 'Favorable', desc: 'Ideal vertical walls resist horizontal/rotational shift and provide firm retention.' },
    { name: 'Flat / Sharp Mylohyoid', rating: 'Guarded', desc: 'Low vertical resistance; relies heavily on buccal shelf and neutral zone contouring.' },
    { name: 'Bilateral Tuberosity Undercuts', rating: 'Surgical / Path of Insertion', desc: 'Unilateral undercuts aid retention; bilateral undercuts prevent seating unless surgically reduced.' },
    { name: 'Knife-Edge Ridge', rating: 'Poor Support / Painful', desc: 'Thin mucoperiosteum traumatized under load; requires selective relief and narrow occlusal table.' },
    { name: 'Flabby (Hypermobile) Ridge', rating: 'Unstable', desc: 'Fibrous displaceable tissue distorts under impression pressure; demands mucostatic window technique.' },
  ];

  const isProperSlope = flangeSlope >= 8;

  return (
    <LectureLayout
      meta={META}
      sandboxes3D={
        <>
          {/* 3D Sandbox 1 */}
          <ThreeViewport
            title="1. Denture Surfaces & Craddock’s Buccinator Grip"
            subtitle="Tilt the buccal flange slope and toggle Maxilla vs Mandible to see how cheek pressure seats or dislodges the base."
            isDark={isDark}
            cameraPosition={[2.9, 2.2, 3.8]}
            cameraTarget={[0.2, 0, 0]}
            presets={[
              { id: 'front', label: 'Coronal View', position: [0.3, 1.3, 4.4], target: [0.2, 0, 0] },
              { id: 'oblique', label: 'Oblique', position: [3.0, 2.2, 3.6], target: [0.2, 0, 0] },
              { id: 'buccal', label: 'Buccal Wall', position: [4.2, 0.8, 0.2], target: [0.2, 0, 0] },
            ]}
            legend={[
              { label: 'Buccinator Force', color: '#1B3A8C' },
              { label: 'Resultant Vector', color: '#C9A24B' },
              { label: 'Polished Acrylic', color: '#E6849C' },
            ]}
            onInit={initSandbox1Clean}
            onFrame={frameSandbox1}
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
              <div className="flex gap-1.5">
                {(['maxilla', 'mandible'] as const).map((a) => (
                  <button
                    key={a}
                    type="button"
                    onClick={() => setArchType(a)}
                    className={`flex-1 min-h-[40px] px-3 rounded-lg text-xs font-semibold capitalize cursor-pointer transition-colors ${
                      archType === a
                        ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#060F26]'
                        : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132552] dark:text-[#FAF8F3]'
                    }`}
                  >
                    {a}
                  </button>
                ))}
              </div>

              <div>
                <label className="flex justify-between text-xs font-semibold text-[#0B1F4D] dark:text-[#FAF8F3] mb-1">
                  <span>Flange Slope</span>
                  <span className="font-mono-tabular">{flangeSlope}°</span>
                </label>
                <input
                  type="range"
                  min={-18}
                  max={42}
                  value={flangeSlope}
                  onChange={(e) => setFlangeSlope(Number(e.target.value))}
                  className="w-full pd-slider"
                />
              </div>

              <div>
                <label className="flex justify-between text-xs font-semibold text-[#0B1F4D] dark:text-[#FAF8F3] mb-1">
                  <span>Buccinator Tone</span>
                  <span className="font-mono-tabular">{buccinatorForce}%</span>
                </label>
                <input
                  type="range"
                  min={15}
                  max={100}
                  value={buccinatorForce}
                  onChange={(e) => setBuccinatorForce(Number(e.target.value))}
                  className="w-full pd-slider"
                />
              </div>
            </div>

            <p className="text-xs font-medium text-[#3C4D70] dark:text-[#B9C4DC]">
              Status:{' '}
              <strong className={isProperSlope ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300'}>
                {isProperSlope
                  ? `Seating vector active (${archType === 'maxilla' ? 'up & out' : 'down & out'} slope directs cheek pressure into mucosa)`
                  : 'Inward/undercut flange slope reverses resultant vector and unseats the denture!'}
              </strong>
            </p>
          </ThreeViewport>

          {/* 3D Sandbox 2 */}
          <ThreeViewport
            title="2. Posterior Palatal Seal (PPS) & Salivary Film"
            subtitle="Switch House Class I–III palatal vaults to compare butterfly vs bead PPS seals under dislodging pull."
            isDark={isDark}
            cameraPosition={[2.5, 2.5, 3.8]}
            cameraTarget={[0, 0.1, 0.2]}
            presets={[
              { id: 'posterior', label: 'Posterior Seal', position: [0.1, 1.5, 4.3], target: [0, 0.1, 0.4] },
              { id: 'iso', label: 'Isometric', position: [2.7, 2.6, 3.8], target: [0, 0.1, 0.2] },
            ]}
            legend={[
              { label: 'PPS Seal (Gold)', color: '#C9A24B' },
              { label: 'Saliva Film', color: '#6AB7FF' },
              { label: 'Atmospheric Pressure', color: '#1B3A8C' },
            ]}
            onInit={initSandbox2}
            onFrame={frameSandbox2}
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
              <div className="flex gap-1">
                {(['I', 'II', 'III'] as const).map((hc) => (
                  <button
                    key={hc}
                    type="button"
                    onClick={() => setHouseClass(hc)}
                    className={`flex-1 min-h-[40px] px-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                      houseClass === hc
                        ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#060F26]'
                        : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132552] dark:text-[#FAF8F3]'
                    }`}
                  >
                    Class {hc}
                  </button>
                ))}
              </div>

              <div>
                <label className="flex justify-between text-xs font-semibold text-[#0B1F4D] dark:text-[#FAF8F3] mb-1">
                  <span>Saliva Film</span>
                  <span className="font-mono-tabular">{filmThickness} µm</span>
                </label>
                <input
                  type="range"
                  min={5}
                  max={80}
                  value={filmThickness}
                  onChange={(e) => setFilmThickness(Number(e.target.value))}
                  className="w-full pd-slider"
                />
              </div>

              <div>
                <label className="flex justify-between text-xs font-semibold text-[#0B1F4D] dark:text-[#FAF8F3] mb-1">
                  <span>Dislodging Pull</span>
                  <span className="font-mono-tabular">{dislodgingPull}%</span>
                </label>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={dislodgingPull}
                  onChange={(e) => setDislodgingPull(Number(e.target.value))}
                  className="w-full pd-slider"
                />
              </div>
            </div>

            <p className="text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
              {houseClass === 'I' && 'Class I (Flat/broad vault): Butterfly PPS (3–4 mm wide, 1.5 mm deep) maximizes peripheral seal.'}
              {houseClass === 'II' && 'Class II (Medium vault): Modified butterfly PPS adapts smoothly across the vibrating line.'}
              {houseClass === 'III' && 'Class III (High V-vault): Narrow bead PPS (1 mm wide, 1.5 mm deep) prevents air ingress.'}
            </p>
          </ThreeViewport>
        </>
      }
      sandboxes2D={
        <>
          {/* 2D Sandbox 1: Physical Retention Simulator */}
          <SandboxCard
            title="1. Physical Retention & Surface Area Lab"
            subtitle="Compare maxillary (24 cm²) vs mandibular (14 cm²) mucosal area, saliva quality, and film gap."
          >
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                {(['maxilla', 'mandible'] as const).map((a) => (
                  <button
                    key={a}
                    type="button"
                    onClick={() => setSelectedArchArea(a)}
                    className={`min-h-[40px] px-3.5 rounded-lg text-xs font-semibold cursor-pointer ${
                      selectedArchArea === a
                        ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#060F26]'
                        : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132552] dark:text-[#FAF8F3]'
                    }`}
                  >
                    {a === 'maxilla' ? 'Maxilla (~24 cm²)' : 'Mandible (~14 cm²)'}
                  </button>
                ))}
                {(['serous', 'mixed', 'ropy'] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSalivaType(s)}
                    className={`min-h-[40px] px-3 rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                      salivaType === s
                        ? 'bg-[#C9A24B] text-[#060F26]'
                        : 'bg-[#E6E8EC]/70 text-[#0B1F4D] dark:bg-[#132552] dark:text-[#FAF8F3]'
                    }`}
                  >
                    {s} saliva
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="flex justify-between text-xs font-semibold mb-1">
                    <span>Base Adaptation</span>
                    <span className="font-mono-tabular">{adaptationPct}%</span>
                  </label>
                  <input
                    type="range"
                    min={40}
                    max={100}
                    value={adaptationPct}
                    onChange={(e) => setAdaptationPct(Number(e.target.value))}
                    className="w-full pd-slider"
                  />
                </div>
                <div>
                  <label className="flex justify-between text-xs font-semibold mb-1">
                    <span>Film Thickness</span>
                    <span className="font-mono-tabular">{gapMicrons} µm</span>
                  </label>
                  <input
                    type="range"
                    min={8}
                    max={80}
                    value={gapMicrons}
                    onChange={(e) => setGapMicrons(Number(e.target.value))}
                    className="w-full pd-slider"
                  />
                </div>
              </div>

              {/* Visual Cross-Section SVG */}
              <svg viewBox="0 0 360 118" className="w-full h-28 rounded-xl bg-[#FAF8F3] dark:bg-[#060F26] border border-[#E6E8EC] dark:border-[#C9A24B]/20">
                <rect x="20" y="76" width="320" height="26" rx="6" fill="#D97A89" opacity="0.88" />
                <text x="180" y="93" textAnchor="middle" fontSize="10" fontWeight="700" fill="#FFFFFF">
                  Mucosa ({baseArea} cm²)
                </text>
                {/* Saliva meniscus */}
                <rect
                  x={24}
                  y={76 - Math.max(4, gapMicrons * 0.38)}
                  width="312"
                  height={Math.max(4, gapMicrons * 0.38)}
                  fill="#6AB7FF"
                  opacity={salivaType === 'ropy' ? 0.55 : 0.85}
                />
                {/* Denture acrylic */}
                <path
                  d={`M 20 ${44 - (gapMicrons - 8) * 0.28} Q 180 ${38 + (100 - adaptationPct) * 0.15} 340 ${44 - (gapMicrons - 8) * 0.28} L 340 ${72 - gapMicrons * 0.38} L 20 ${72 - gapMicrons * 0.38} Z`}
                  fill="#E6849C"
                  stroke="#0B1F4D"
                  strokeWidth="1.2"
                />
                <text x="180" y="22" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1B3A8C">
                  Relative Retention Score: {Math.min(100, effectiveRetentionIndex)} / 100
                </text>
              </svg>
            </div>
            <p className="text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
              Thin, serous saliva + intimate mucosal adaptation maximize interfacial surface tension and capillary attraction; thick ropy mucin forces bases apart.
            </p>
          </SandboxCard>

          {/* 2D Sandbox 2: Wettability & Contact Angle */}
          <SandboxCard
            title="2. Wettability & Contact Angle Drop Lab"
            subtitle="Adjust saliva-to-acrylic contact angle (θ) to see capillary wetting vs beading."
          >
            <div className="space-y-3">
              <div>
                <label className="flex justify-between text-xs font-semibold mb-1">
                  <span>Contact Angle (θ)</span>
                  <span className="font-mono-tabular">{contactAngle}°</span>
                </label>
                <input
                  type="range"
                  min={8}
                  max={120}
                  value={contactAngle}
                  onChange={(e) => setContactAngle(Number(e.target.value))}
                  className="w-full pd-slider"
                />
              </div>

              <svg viewBox="0 0 360 130" className="w-full h-32 rounded-xl bg-[#FAF8F3] dark:bg-[#060F26] border border-[#E6E8EC] dark:border-[#C9A24B]/20">
                <rect x="20" y="96" width="320" height="22" rx="4" fill="#E6849C" />
                <text x="180" y="111" textAnchor="middle" fontSize="10" fontWeight="700" fill="#FFFFFF">
                  Acrylic Denture Base (PMMA)
                </text>
                {(() => {
                  const spread = 125 - (contactAngle / 120) * 85;
                  const apexY = 96 - (12 + (contactAngle / 120) * 62);
                  return (
                    <>
                      <path
                        d={`M ${180 - spread} 96 Q 180 ${apexY} ${180 + spread} 96 Z`}
                        fill="#4DA3FF"
                        fillOpacity="0.65"
                        stroke="#1B3A8C"
                        strokeWidth="2"
                      />
                      <line
                        x1={180 - spread}
                        y1={96}
                        x2={180 - spread + 48 * Math.cos((contactAngle * Math.PI) / 180)}
                        y2={96 - 48 * Math.sin((contactAngle * Math.PI) / 180)}
                        stroke="#C9A24B"
                        strokeWidth="2.5"
                      />
                      <text x="180" y="20" textAnchor="middle" fontSize="11" fontWeight="700" fill="#C9A24B">
                        θ = {contactAngle}°
                      </text>
                    </>
                  );
                })()}
              </svg>

              <p className="text-xs font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">{wettabilityLabel}</p>
            </div>
            <p className="text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
              Low contact angles (near 0°) produce a continuous salivary film across mucosa and PMMA, maximizing capillary attraction.
            </p>
          </SandboxCard>

          {/* 2D Sandbox 3: Anatomical Ridge, Vault & Arch Explorer */}
          <SandboxCard
            title="3. Anatomical Ridge, Vault & Arch Explorer"
            subtitle="Inspect how residual ridge shape, palatal vault, and arch form alter retention vs stability."
          >
            <div className="space-y-3">
              <div className="flex gap-1.5">
                {(
                  [
                    ['ridge', '5 Ridge Forms'],
                    ['vault', 'Palatal Vaults'],
                    ['arch', 'Arch Forms'],
                  ] as const
                ).map(([k, lbl]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setAnatTab(k)}
                    className={`flex-1 min-h-[38px] px-2 rounded-lg text-xs font-semibold cursor-pointer ${
                      anatTab === k
                        ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#060F26]'
                        : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132552] dark:text-[#FAF8F3]'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>

              {anatTab === 'ridge' && (
                <div className="space-y-2.5">
                  <div className="flex flex-wrap gap-1.5">
                    {ridgeProfiles.map((rp, i) => (
                      <button
                        key={rp.name}
                        type="button"
                        onClick={() => setRidgeIdx(i)}
                        className={`min-h-[34px] px-2.5 rounded-lg text-[11px] font-semibold cursor-pointer ${
                          ridgeIdx === i
                            ? 'bg-[#C9A24B] text-[#060F26]'
                            : 'bg-[#FAF8F3] dark:bg-[#132552] text-[#0B1F4D] dark:text-[#FAF8F3] border border-[#D5DBE6] dark:border-[#C9A24B]/20'
                        }`}
                      >
                        {rp.name}
                      </button>
                    ))}
                  </div>
                  <div className="p-3 rounded-xl bg-[#FAF8F3] dark:bg-[#0A1635] border border-[#E6E8EC] dark:border-[#C9A24B]/20">
                    <div className="flex items-center justify-between text-xs font-bold text-[#1B3A8C] dark:text-[#D8B259]">
                      <span>{ridgeProfiles[ridgeIdx].name}</span>
                      <span>{ridgeProfiles[ridgeIdx].rating}</span>
                    </div>
                    <p className="text-xs text-[#3C4D70] dark:text-[#B9C4DC] mt-1">
                      {ridgeProfiles[ridgeIdx].desc}
                    </p>
                  </div>
                </div>
              )}

              {anatTab === 'vault' && (
                <div className="space-y-2.5">
                  <div className="flex gap-2">
                    {(['U', 'V', 'flat'] as const).map((v) => (
                      <button
                        key={v}
                        type="button"
                        onClick={() => setVaultForm(v)}
                        className={`flex-1 min-h-[38px] rounded-lg text-xs font-semibold uppercase cursor-pointer ${
                          vaultForm === v
                            ? 'bg-[#C9A24B] text-[#060F26]'
                            : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132552] dark:text-[#FAF8F3]'
                        }`}
                      >
                        {v}-Shaped
                      </button>
                    ))}
                  </div>
                  <svg viewBox="0 0 300 95" className="w-full h-24 rounded-xl bg-[#FAF8F3] dark:bg-[#060F26] border border-[#E6E8EC] dark:border-[#C9A24B]/20">
                    {vaultForm === 'U' && (
                      <path d="M 35 78 L 65 24 Q 150 12 235 24 L 265 78" fill="none" stroke="#1B3A8C" strokeWidth="5" strokeLinecap="round" />
                    )}
                    {vaultForm === 'V' && (
                      <path d="M 35 78 L 150 16 L 265 78" fill="none" stroke="#C9A24B" strokeWidth="5" strokeLinejoin="round" strokeLinecap="round" />
                    )}
                    {vaultForm === 'flat' && (
                      <path d="M 35 78 L 70 58 Q 150 52 230 58 L 265 78" fill="none" stroke="#D94862" strokeWidth="5" strokeLinecap="round" />
                    )}
                  </svg>
                  <p className="text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
                    {vaultForm === 'U' && 'U-shaped vault: Best combination of retention and lateral stability.'}
                    {vaultForm === 'V' && 'V-shaped vault: Good vertical retention, but lacks lateral stability — even minor movement breaks peripheral seal.'}
                    {vaultForm === 'flat' && 'Flat vault: Minimal vertical resistance against lateral displacement.'}
                  </p>
                </div>
              )}

              {anatTab === 'arch' && (
                <div className="space-y-2.5">
                  <div className="flex gap-2">
                    {(['square', 'ovoid', 'tapered'] as const).map((af) => (
                      <button
                        key={af}
                        type="button"
                        onClick={() => setArchForm(af)}
                        className={`flex-1 min-h-[38px] rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                          archForm === af
                            ? 'bg-[#C9A24B] text-[#060F26]'
                            : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132552] dark:text-[#FAF8F3]'
                        }`}
                      >
                        {af}
                      </button>
                    ))}
                  </div>
                  <p className="text-xs text-[#3C4D70] dark:text-[#B9C4DC] p-3 rounded-xl bg-[#FAF8F3] dark:bg-[#0A1635] border border-[#E6E8EC] dark:border-[#C9A24B]/20">
                    {archForm === 'square' &&
                      'Square arch (Most favorable): Provides 4-point mechanical contact corners resisting rotational and lateral dislodging forces.'}
                    {archForm === 'ovoid' &&
                      'Ovoid arch: Moderate resistance; smooth curved arch lacks sharp corner stops compared to square.'}
                    {archForm === 'tapered' &&
                      'Tapered (V) arch: Narrow anterior reduces contact area and offers least resistance to lateral tipping.'}
                  </p>
                </div>
              )}
            </div>
            <p className="text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
              Also recall Modiolus convergence (zygomaticus major, risorius, buccinator, orbicularis oris, triangularis) at the corner of the mouth.
            </p>
          </SandboxCard>

          {/* 2D Sandbox 4: Denture Adhesive Kinetics & Zinc Safety Triage */}
          <SandboxCard
            title="4. Denture Adhesive Kinetics & Clinical Triage"
            subtitle="Compare Cream vs Powder retention curves over wear time and screen indications vs contraindications."
          >
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2 items-center justify-between">
                <div className="flex gap-1.5">
                  {(['cream', 'powder'] as const).map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setAdhesiveForm(f)}
                      className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                        adhesiveForm === f
                          ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#060F26]'
                          : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132552] dark:text-[#FAF8F3]'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
                <div className="font-mono-tabular text-xs font-bold text-[#1B3A8C] dark:text-[#D8B259]">
                  {wearHours}h wear · {adhesiveForm === 'cream' ? creamEfficacy : powderEfficacy}% retention boost
                </div>
              </div>

              <div>
                <label className="flex justify-between text-xs font-semibold mb-1">
                  <span>Wear Duration (hours)</span>
                  <span className="font-mono-tabular">{wearHours} hr</span>
                </label>
                <input
                  type="range"
                  min={0}
                  max={10}
                  step={0.5}
                  value={wearHours}
                  onChange={(e) => setWearHours(Number(e.target.value))}
                  className="w-full pd-slider"
                />
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                {(
                  [
                    ['xerostomia', 'Xerostomia / Meds'],
                    ['stroke', 'Stroke / Dyskinesia'],
                    ['illfitting', 'Ill-fitting Old Denture'],
                    ['immediate', 'Immediate Post-Op'],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setClinicalCase(id)}
                    className={`min-h-[36px] px-2.5 rounded-lg text-xs font-semibold text-left cursor-pointer ${
                      clinicalCase === id
                        ? 'bg-[#C9A24B] text-[#060F26]'
                        : 'bg-[#FAF8F3] dark:bg-[#132552] text-[#0B1F4D] dark:text-[#FAF8F3] border border-[#D5DBE6] dark:border-[#C9A24B]/20'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="p-3 rounded-xl bg-[#FAF8F3] dark:bg-[#0A1635] border border-[#E6E8EC] dark:border-[#C9A24B]/20 text-xs">
                {(clinicalCase === 'xerostomia' || clinicalCase === 'stroke') ? (
                  <span className="text-emerald-700 dark:text-emerald-300 font-semibold">
                    Indicated: Supplements compromised salivary film or neuromuscular control when denture fit is sound.
                  </span>
                ) : (
                  <span className="text-rose-700 dark:text-rose-300 font-semibold">
                    Contraindicated: Do not use adhesives to mask ill-fitting/worn-out bases, immediate surgical sites, or hygiene inability.
                  </span>
                )}
              </div>
            </div>
            <p className="text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
              Creams sustain viscosity longer than powders. Monitor for zinc toxicity (nerve damage, paresthesia, anemia).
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
