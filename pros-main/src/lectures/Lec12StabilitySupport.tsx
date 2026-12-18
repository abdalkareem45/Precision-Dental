import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ThreeViewport, ThreeSceneContext } from '../components/ThreeViewport';
import { SandboxCard } from '../components/SandboxCard';
import { InteractiveQuizDeck } from '../components/InteractiveQuizDeck';
import { LectureLayout } from '../components/LectureLayout';
import { LECTURES_CATALOG } from '../data/lecturesCatalog';
import { LectureModuleProps, QuizQuestion } from '../types/lecture';
import { createArchCurve, createForceArrow, createRidgeMesh, createToothCrown, orientForceArrow } from '../utils/dentalGeometry';

const META = LECTURES_CATALOG[1]; // lec-12

const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'l12-q1',
    prompt: 'Which anatomical structure serves as the PRIMARY stress-bearing (support) area of the edentulous mandible?',
    options: [
      { id: 'a', text: 'Crest of the mandibular residual ridge' },
      { id: 'b', text: 'Buccal shelf area between ridge crest and external oblique line' },
      { id: 'c', text: 'Mylohyoid ridge and genial tubercles' },
      { id: 'd', text: 'Labial frenum vestibule' },
    ],
    correctOptionId: 'b',
    explanation:
      'The buccal shelf is lined by dense cortical bone, oriented roughly parallel to the occlusal plane, and covered by glandular/buccinator tissue rather than muscle insertion tension—making it the primary mandibular support zone.',
    sourceRef: 'pros 12.pdf · Mandibular Anatomical Landmarks',
  },
  {
    id: 'l12-q2',
    prompt: 'In the edentulous maxilla, which zone requires RELIEF rather than heavy primary loading?',
    options: [
      { id: 'a', text: 'Horizontal portion of the hard palate' },
      { id: 'b', text: 'Maxillary tuberosity buccal wall' },
      { id: 'c', text: 'Median palatal suture (raphé) & incisive papilla' },
      { id: 'd', text: 'Hamular notch posterior boundary' },
    ],
    correctOptionId: 'c',
    explanation:
      'The median palatal suture has extremely thin, non-resilient submucosa over cortical bone and acts as a fulcrum unless relieved; the incisive papilla also overlies nasopalatine vessels.',
    sourceRef: 'pros 12.pdf · Maxillary Anatomical Landmarks',
  },
  {
    id: 'l12-q3',
    prompt: 'Why should artificial posterior denture teeth have a narrower buccolingual occlusal table than natural teeth?',
    options: [
      { id: 'a', text: 'To decrease chewing force transmitted per unit area and avoid overhanging ridge leverage' },
      { id: 'b', text: 'To increase horizontal sliding forces during mastication' },
      { id: 'c', text: 'To widen the palate vertically' },
      { id: 'd', text: 'To eliminate the need for bilateral balanced occlusion' },
    ],
    correctOptionId: 'a',
    explanation:
      'A narrowed occlusal table reduces vertical and off-ridge horizontal forces, helping keep occlusal loads centered over the residual ridge for greater stability.',
    sourceRef: 'pros 12.pdf · Factors Affecting Stability (Teeth Arrangement)',
  },
  {
    id: 'l12-q4',
    prompt: 'How does cortical bone compare to cancellous bone in supporting complete dentures?',
    options: [
      { id: 'a', text: 'Cortical bone is harder, stronger, stiffer, and resists resorption better than cancellous bone' },
      { id: 'b', text: 'Cancellous bone is denser and stiffer than cortical bone' },
      { id: 'c', text: 'Both bone types have identical stiffness and vascular remodeling' },
      { id: 'd', text: 'Cancellous bone lines the buccal shelf exclusively' },
    ],
    correctOptionId: 'a',
    explanation:
      'Cortical bone is harder, stronger, and stiffer; cancellous crestal bone in the mandible acts only as a secondary support area.',
    sourceRef: 'pros 12.pdf · Nature of Supporting Tissue',
  },
];

const LANDMARKS_DATA = {
  maxilla: [
    {
      id: 'hard-palate',
      name: 'Horizontal Hard Palate',
      role: 'Primary Support',
      color: '#1B3A8C',
      detail: 'Broad cortical plate perpendicular to vertical masticatory load; resists resorption well.',
    },
    {
      id: 'max-crest',
      name: 'Residual Ridge Crest & Rugae',
      role: 'Secondary Support',
      color: '#C9A24B',
      detail: 'Ridge crest resorbs over time; rugae resist anterior sliding as secondary stress-bearing zone.',
    },
    {
      id: 'median-suture',
      name: 'Median Palatal Suture & Incisive Papilla',
      role: 'Relief Area',
      color: '#D94862',
      detail: 'Extremely thin non-resilient mucosa over suture and nasopalatine neurovascular bundle; must be relieved.',
    },
  ],
  mandible: [
    {
      id: 'buccal-shelf',
      name: 'Buccal Shelf Area',
      role: 'Primary Support',
      color: '#1B3A8C',
      detail: 'Bounded by ridge crest, external oblique line, buccal frenum & retromolar pad. Dense cortical bone parallel to occlusal plane.',
    },
    {
      id: 'mand-crest',
      name: 'Mandibular Ridge Crest',
      role: 'Secondary Support',
      color: '#C9A24B',
      detail: 'Composed mainly of spongy cancellous bone; lacks broad perpendicular cortical support.',
    },
    {
      id: 'mylohyoid-crest',
      name: 'Sharp Mylohyoid / Mental Foramen',
      role: 'Relief Area',
      color: '#D94862',
      detail: 'Thin mucoperiosteum or exposed neurovascular bundle following resorption; requires selective relief.',
    },
  ],
};

export default function Lec12StabilitySupport({ isDark, onCompleteQuiz }: LectureModuleProps) {
  // 3D Sandbox 1: Stability Rig (Ridge Height + Occlusal Plane Tilt + Table Width)
  const [ridgeHeight, setRidgeHeight] = useState(75); // %
  const [occlusalTilt, setOcclusalTilt] = useState(0); // -16 to +16 deg
  const [narrowTable, setNarrowTable] = useState(true);

  const sb1Ref = useRef({ ridgeHeight, occlusalTilt, narrowTable });
  const sb1ReqRef = useRef<(() => void) | null>(null);
  useEffect(() => {
    sb1Ref.current = { ridgeHeight, occlusalTilt, narrowTable };
    sb1ReqRef.current?.();
  }, [ridgeHeight, occlusalTilt, narrowTable]);

  // 3D Sandbox 2: Stress-Bearing Landmarks Arch Atlas
  const [atlasArch, setAtlasArch] = useState<'maxilla' | 'mandible'>('mandible');
  const [selectedZone, setSelectedZone] = useState<'primary' | 'secondary' | 'relief'>('primary');

  const sb2Ref = useRef({ atlasArch, selectedZone });
  const sb2ReqRef = useRef<(() => void) | null>(null);
  useEffect(() => {
    sb2Ref.current = { atlasArch, selectedZone };
    sb2ReqRef.current?.();
  }, [atlasArch, selectedZone]);

  // 2D Sandbox 1: Occlusal Table Lever & Horizontal Force
  const [toothWidthMm, setToothWidthMm] = useState(7.5);
  const [biteOffsetMm, setBiteOffsetMm] = useState(2.0);

  // 2D Sandbox 2: Tissue & Bone Layer Stress Matrix
  const [mucosaState, setMucosaState] = useState<'firm' | 'thin' | 'inflamed'>('firm');
  const [boneType, setBoneType] = useState<'cortical' | 'cancellous'>('cortical');

  // 2D Sandbox 3: Pinboard
  const [pinArch, setPinArch] = useState<'maxilla' | 'mandible'>('maxilla');
  const [activePinId, setActivePinId] = useState<string>('hard-palate');

  // 2D Sandbox 4: R/S/S Diagnostic Triage
  const [triSymptom, setTriSymptom] = useState<'vertical-drop' | 'horizontal-slide' | 'sore-spot'>('vertical-drop');

  // --- 3D SANDBOX 1: Stability Rig ---
  const initSandbox1 = (ctx: ThreeSceneContext) => {
    sb1ReqRef.current = ctx.requestRender;

    const boneMat = new THREE.MeshStandardMaterial({ color: 0xebe0c9, roughness: 0.65 });
    const mucosaMat = new THREE.MeshStandardMaterial({ color: 0xd97d8e, roughness: 0.45 });
    const acrylicMat = new THREE.MeshStandardMaterial({ color: 0xe6889e, roughness: 0.25 });
    const toothMat = new THREE.MeshStandardMaterial({ color: 0xfbf8ee, roughness: 0.22 });

    const ridgeBase = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.28, 2.2), boneMat);
    ridgeBase.position.y = -0.9;

    const ridgeMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.56, 1.5, 22), mucosaMat);
    ridgeMesh.rotation.x = Math.PI / 2;
    ridgeMesh.position.set(0, -0.35, 0);

    const denturePivot = new THREE.Group();
    const baseSaddle = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.34, 1.6), acrylicMat);
    baseSaddle.position.set(0, 0.16, 0);

    const teethGroup = new THREE.Group();
    for (let i = -1; i <= 1; i++) {
      const m = createToothCrown('molar', toothMat, 0.9);
      m.position.set(0, 0.32, i * 0.46);
      teethGroup.add(m);
    }

    denturePivot.add(baseSaddle, teethGroup);

    const occlusalArrow = createForceArrow(0xc9a24b, 0.95, 0.04);
    const slideArrow = createForceArrow(0xd94862, 0.8, 0.036);

    ctx.root.add(ridgeBase, ridgeMesh, denturePivot, occlusalArrow, slideArrow);

    ctx.root.userData = {
      ridgeMesh,
      denturePivot,
      teethGroup,
      occlusalArrow,
      slideArrow,
      curHeight: 0.75,
      curTilt: 0,
      curSlide: 0,
    };
  };

  const frameSandbox1 = (dt: number, _elapsed: number, ctx: ThreeSceneContext) => {
    const ud = ctx.root.userData;
    if (!ud.ridgeMesh) return false;

    const { ridgeHeight: rh, occlusalTilt: tilt, narrowTable: narrow } = sb1Ref.current;
    const hScale = 0.25 + (rh / 100) * 1.05;
    const tiltRad = THREE.MathUtils.degToRad(tilt);
    const tableScale = narrow ? 0.72 : 1.18;

    // Instability grows when occlusal plane tilts away from ridge or ridge is resorbed + wide table
    const instability = (Math.abs(tilt) / 16) * (1.35 - rh / 140) * (narrow ? 0.7 : 1.25);
    const targetSlide = Math.sign(tilt || 0.001) * instability * 0.38;

    ud.curHeight = THREE.MathUtils.damp(ud.curHeight, hScale, 8, dt);
    ud.curTilt = THREE.MathUtils.damp(ud.curTilt, tiltRad, 8, dt);
    ud.curSlide = THREE.MathUtils.damp(ud.curSlide, targetSlide, 7, dt);

    ud.ridgeMesh.scale.y = ud.curHeight;
    ud.ridgeMesh.position.y = -0.82 + ud.curHeight * 0.42;

    ud.teethGroup.scale.x = tableScale;
    ud.denturePivot.position.y = -0.65 + ud.curHeight * 0.78;
    ud.denturePivot.position.x = ud.curSlide;
    ud.denturePivot.rotation.z = ud.curTilt;

    // Vertical bite force hitting tilted plane
    orientForceArrow(ud.occlusalArrow, new THREE.Vector3(ud.curSlide, ud.denturePivot.position.y + 1.35, 0), new THREE.Vector3(0, -1, 0), 0.9);

    // Lateral sliding vector proportional to plane tilt
    const slideDir = new THREE.Vector3(Math.sin(ud.curTilt) * 1.6, -0.15, 0);
    orientForceArrow(
      ud.slideArrow,
      new THREE.Vector3(ud.curSlide, ud.denturePivot.position.y + 0.45, 0.92),
      slideDir.lengthSq() > 0.01 ? slideDir : new THREE.Vector3(1, 0, 0),
      Math.max(0.15, Math.abs(Math.sin(ud.curTilt)) * 2.2)
    );
    ud.slideArrow.visible = Math.abs(tilt) > 1.5;

    return (
      Math.abs(ud.curHeight - hScale) > 0.003 ||
      Math.abs(ud.curTilt - tiltRad) > 0.003 ||
      Math.abs(ud.curSlide - targetSlide) > 0.003
    );
  };

  // --- 3D SANDBOX 2: Stress-Bearing Landmarks Atlas ---
  const initSandbox2 = (ctx: ThreeSceneContext) => {
    sb2ReqRef.current = ctx.requestRender;

    const basePink = new THREE.MeshStandardMaterial({ color: 0xde8292, roughness: 0.52 });
    const primaryMat = new THREE.MeshStandardMaterial({ color: 0x1b3a8c, roughness: 0.3, emissive: 0x1b3a8c, emissiveIntensity: 0.25 });
    const secondaryMat = new THREE.MeshStandardMaterial({ color: 0xc9a24b, roughness: 0.3, emissive: 0xc9a24b, emissiveIntensity: 0.2 });
    const reliefMat = new THREE.MeshStandardMaterial({ color: 0xd94862, roughness: 0.3, emissive: 0xd94862, emissiveIntensity: 0.25 });

    const maxGroup = new THREE.Group();
    const maxCurve = createArchCurve('ovoid', 1.0, 1.0);
    const maxRidge = createRidgeMesh(maxCurve, 0.26, 0.36, secondaryMat);
    const hardPalate = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.55, 0.14, 24, 1, false, -Math.PI * 0.45, Math.PI * 0.9), primaryMat);
    hardPalate.rotation.y = Math.PI;
    hardPalate.position.set(0, -0.05, 0.2);

    const sutureRelief = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.2, 2.3), reliefMat);
    sutureRelief.position.set(0, 0.03, 0.1);
    const papilla = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 14), reliefMat);
    papilla.position.set(0, 0.14, -1.25);

    maxGroup.add(maxRidge, hardPalate, sutureRelief, papilla);

    const mandGroup = new THREE.Group();
    const mandCurve = createArchCurve('ovoid', 1.02, 1.02);
    const mandRidge = createRidgeMesh(mandCurve, 0.22, 0.34, secondaryMat);
    // Buccal shelf pads bilaterally posterior-buccal
    const shelfL = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.18, 1.35), primaryMat);
    shelfL.position.set(-1.95, -0.08, 0.85);
    shelfL.rotation.y = 0.24;
    const shelfR = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.18, 1.35), primaryMat);
    shelfR.position.set(1.95, -0.08, 0.85);
    shelfR.rotation.y = -0.24;
    // Mylohyoid & mental relief spots
    const reliefL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, 0.85), reliefMat);
    reliefL.position.set(-1.35, -0.02, 0.7);
    const reliefR = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, 0.85), reliefMat);
    reliefR.position.set(1.35, -0.02, 0.7);

    const basePedestal = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.5, 0.16, 32), basePink);
    basePedestal.position.set(0, -0.22, 0.1);
    mandGroup.add(basePedestal, mandRidge, shelfL, shelfR, reliefL, reliefR);

    ctx.root.add(maxGroup, mandGroup);

    ctx.root.userData = {
      maxGroup,
      mandGroup,
      primaryMat,
      secondaryMat,
      reliefMat,
    };
  };

  const frameSandbox2 = (_dt: number, elapsed: number, ctx: ThreeSceneContext) => {
    const ud = ctx.root.userData;
    if (!ud.maxGroup) return false;

    const { atlasArch: arch, selectedZone: zone } = sb2Ref.current;
    ud.maxGroup.visible = arch === 'maxilla';
    ud.mandGroup.visible = arch === 'mandible';

    const pulse = 0.25 + Math.sin(elapsed * 3.5) * 0.15;
    ud.primaryMat.emissiveIntensity = zone === 'primary' ? pulse + 0.35 : 0.08;
    ud.secondaryMat.emissiveIntensity = zone === 'secondary' ? pulse + 0.35 : 0.08;
    ud.reliefMat.emissiveIntensity = zone === 'relief' ? pulse + 0.35 : 0.08;

    return true;
  };

  const tippingMoment = (biteOffsetMm * (toothWidthMm / 6.5)).toFixed(2);
  const currentPin = LANDMARKS_DATA[pinArch].find((l) => l.id === activePinId) ?? LANDMARKS_DATA[pinArch][0];

  return (
    <LectureLayout
      meta={META}
      sandboxes3D={
        <>
          {/* 3D Sandbox 1 */}
          <ThreeViewport
            title="1. Occlusal Plane Tilt & Ridge Height Stability Rig"
            subtitle="Vary residual ridge height, occlusal plane tilt, and occlusal table width to inspect lateral sliding vectors."
            isDark={isDark}
            cameraPosition={[0.2, 2.0, 4.4]}
            cameraTarget={[0, -0.1, 0]}
            presets={[
              { id: 'front', label: 'Coronal', position: [0, 1.5, 4.5], target: [0, -0.1, 0] },
              { id: 'iso', label: 'Oblique', position: [2.8, 2.2, 3.8], target: [0, -0.1, 0] },
            ]}
            legend={[
              { label: 'Bite Load', color: '#C9A24B' },
              { label: 'Lateral Slide Force', color: '#D94862' },
            ]}
            onInit={initSandbox1}
            onFrame={frameSandbox1}
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
              <div>
                <label className="flex justify-between text-xs font-semibold text-[#0B1F4D] dark:text-[#FAF8F3] mb-1">
                  <span>Ridge Height</span>
                  <span className="font-mono-tabular">{ridgeHeight}%</span>
                </label>
                <input
                  type="range"
                  min={20}
                  max={100}
                  value={ridgeHeight}
                  onChange={(e) => setRidgeHeight(Number(e.target.value))}
                  className="w-full pd-slider"
                />
              </div>

              <div>
                <label className="flex justify-between text-xs font-semibold text-[#0B1F4D] dark:text-[#FAF8F3] mb-1">
                  <span>Plane Tilt</span>
                  <span className="font-mono-tabular">{occlusalTilt}°</span>
                </label>
                <input
                  type="range"
                  min={-16}
                  max={16}
                  value={occlusalTilt}
                  onChange={(e) => setOcclusalTilt(Number(e.target.value))}
                  className="w-full pd-slider"
                />
              </div>

              <button
                type="button"
                onClick={() => setNarrowTable((v) => !v)}
                className={`min-h-[40px] px-3 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                  narrowTable
                    ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#060F26]'
                    : 'bg-rose-100 text-rose-900 dark:bg-rose-950/60 dark:text-rose-200'
                }`}
              >
                {narrowTable ? 'Occlusal Table: Narrowed (Ideal)' : 'Occlusal Table: Wide (Unstable)'}
              </button>
            </div>
            <p className="text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
              High vertical ridge walls + occlusal plane parallel to the ridge + narrowed posterior teeth minimize horizontal tipping forces.
            </p>
          </ThreeViewport>

          {/* 3D Sandbox 2 */}
          <ThreeViewport
            title="2. Stress-Bearing Landmarks Arch Atlas"
            subtitle="Switch between Maxillary and Mandibular arches and highlight Primary Support, Secondary Support, and Relief Zones."
            isDark={isDark}
            cameraPosition={[0, 4.4, 3.6]}
            cameraTarget={[0, 0, 0.2]}
            presets={[
              { id: 'occlusal', label: 'Occlusal Top', position: [0, 5.2, 1.4], target: [0, 0, 0.1] },
              { id: 'oblique', label: 'Perspective', position: [2.8, 3.8, 3.8], target: [0, 0, 0.1] },
            ]}
            legend={[
              { label: 'Primary Support', color: '#1B3A8C' },
              { label: 'Secondary Support', color: '#C9A24B' },
              { label: 'Relief Area', color: '#D94862' },
            ]}
            onInit={initSandbox2}
            onFrame={frameSandbox2}
          >
            <div className="flex flex-wrap gap-2 items-center justify-between">
              <div className="flex gap-1.5">
                {(['maxilla', 'mandible'] as const).map((a) => (
                  <button
                    key={a}
                    type="button"
                    onClick={() => setAtlasArch(a)}
                    className={`min-h-[38px] px-3.5 rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                      atlasArch === a
                        ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#060F26]'
                        : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132552] dark:text-[#FAF8F3]'
                    }`}
                  >
                    {a}
                  </button>
                ))}
              </div>
              <div className="flex gap-1.5">
                {(
                  [
                    ['primary', 'Primary'],
                    ['secondary', 'Secondary'],
                    ['relief', 'Relief'],
                  ] as const
                ).map(([z, lbl]) => (
                  <button
                    key={z}
                    type="button"
                    onClick={() => setSelectedZone(z)}
                    className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold cursor-pointer ${
                      selectedZone === z
                        ? 'bg-[#C9A24B] text-[#060F26]'
                        : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132552] dark:text-[#FAF8F3]'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>
            <p className="text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
              {atlasArch === 'maxilla'
                ? 'Maxilla: Horizontal hard palate (Primary) · Ridge crest & rugae (Secondary) · Median suture & incisive papilla (Relief).'
                : 'Mandible: Buccal shelf cortical bone (Primary) · Residual ridge crest cancellous bone (Secondary) · Sharp mylohyoid/foramen (Relief).'}
            </p>
          </ThreeViewport>
        </>
      }
      sandboxes2D={
        <>
          {/* 2D Sandbox 1 */}
          <SandboxCard
            title="1. Occlusal Table Width & Lever Tipping Lab"
            subtitle="Slide tooth width and buccal load offset to compare rotational tipping moment over the ridge."
          >
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="flex justify-between text-xs font-semibold mb-1">
                    <span>Occlusal Width</span>
                    <span className="font-mono-tabular">{toothWidthMm.toFixed(1)} mm</span>
                  </label>
                  <input
                    type="range"
                    min={5}
                    max={11}
                    step={0.5}
                    value={toothWidthMm}
                    onChange={(e) => setToothWidthMm(Number(e.target.value))}
                    className="w-full pd-slider"
                  />
                </div>
                <div>
                  <label className="flex justify-between text-xs font-semibold mb-1">
                    <span>Bite Offset</span>
                    <span className="font-mono-tabular">{biteOffsetMm.toFixed(1)} mm</span>
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={5}
                    step={0.5}
                    value={biteOffsetMm}
                    onChange={(e) => setBiteOffsetMm(Number(e.target.value))}
                    className="w-full pd-slider"
                  />
                </div>
              </div>

              <svg viewBox="0 0 360 120" className="w-full h-28 rounded-xl bg-[#FAF8F3] dark:bg-[#060F26] border border-[#E6E8EC] dark:border-[#C9A24B]/20">
                <path d="M 135 110 Q 180 56 225 110 Z" fill="#D97A89" opacity="0.85" />
                <line x1="180" y1="15" x2="180" y2="115" stroke="#9AA5BC" strokeDasharray="4 3" />
                <rect
                  x={180 - toothWidthMm * 6}
                  y={42}
                  width={toothWidthMm * 12}
                  height={22}
                  rx="4"
                  fill="#FBF8EE"
                  stroke="#0B1F4D"
                  strokeWidth="1.5"
                />
                {/* Force arrow at offset */}
                <line
                  x1={180 + biteOffsetMm * 10}
                  y1={14}
                  x2={180 + biteOffsetMm * 10}
                  y2={40}
                  stroke={biteOffsetMm > 2.5 ? '#D94862' : '#1B3A8C'}
                  strokeWidth="3"
                />
                <polygon
                  points={`${180 + biteOffsetMm * 10},44 ${175 + biteOffsetMm * 10},34 ${185 + biteOffsetMm * 10},34`}
                  fill={biteOffsetMm > 2.5 ? '#D94862' : '#1B3A8C'}
                />
                <text x="16" y="24" fontSize="11" fontWeight="700" fill="#C9A24B">
                  Tipping Index: {tippingMoment}
                </text>
              </svg>
            </div>
            <p className="text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
              Narrowing posterior artificial teeth and positioning contacts over the ridge crest eliminates lever-arm tipping.
            </p>
          </SandboxCard>

          {/* 2D Sandbox 2 */}
          <SandboxCard
            title="2. Soft Tissue & Bone Support Matrix"
            subtitle="Combine mucosa resilience with cortical vs cancellous bone to predict support capacity."
          >
            <div className="space-y-3">
              <div className="flex flex-wrap gap-1.5">
                {(['firm', 'thin', 'inflamed'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMucosaState(m)}
                    className={`flex-1 min-h-[38px] px-2 rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                      mucosaState === m
                        ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#060F26]'
                        : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132552] dark:text-[#FAF8F3]'
                    }`}
                  >
                    {m} Mucosa
                  </button>
                ))}
              </div>
              <div className="flex gap-1.5">
                {(['cortical', 'cancellous'] as const).map((b) => (
                  <button
                    key={b}
                    type="button"
                    onClick={() => setBoneType(b)}
                    className={`flex-1 min-h-[38px] px-3 rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                      boneType === b
                        ? 'bg-[#C9A24B] text-[#060F26]'
                        : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132552] dark:text-[#FAF8F3]'
                    }`}
                  >
                    {b} Bone
                  </button>
                ))}
              </div>

              <div className="p-3.5 rounded-xl bg-[#FAF8F3] dark:bg-[#0A1635] border border-[#E6E8EC] dark:border-[#C9A24B]/20 space-y-1.5 text-xs">
                <div className="flex justify-between font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
                  <span>Projected Support Grade:</span>
                  <span className="font-mono-tabular text-[#1B3A8C] dark:text-[#D8B259]">
                    {mucosaState === 'firm' && boneType === 'cortical'
                      ? 'PRIMARY (Optimal)'
                      : mucosaState === 'firm'
                      ? 'SECONDARY'
                      : 'COMPROMISED — Needs Conditioning / Relief'}
                  </span>
                </div>
                <p className="text-[#3C4D70] dark:text-[#B9C4DC]">
                  {mucosaState === 'firm' && 'Keratinized masticatory mucosa over firm submucosa cushions forces cleanly.'}
                  {mucosaState === 'thin' && 'Thin nonresilient mucosa gets traumatized easily against sharp underlying bone.'}
                  {mucosaState === 'inflamed' && 'Loose, edematous mucosa yields unevenly and destabilizes prosthesis fit.'}
                </p>
              </div>
            </div>
            <p className="text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
              Cortical bone is denser, stiffer, and resists resorption far better than cancellous trabecular bone.
            </p>
          </SandboxCard>

          {/* 2D Sandbox 3 */}
          <SandboxCard
            title="3. Anatomical Support Pinboard"
            subtitle="Select an arch landmark to verify whether it belongs to primary support, secondary support, or relief."
          >
            <div className="space-y-3">
              <div className="flex gap-2">
                {(['maxilla', 'mandible'] as const).map((a) => (
                  <button
                    key={a}
                    type="button"
                    onClick={() => {
                      setPinArch(a);
                      setActivePinId(LANDMARKS_DATA[a][0].id);
                    }}
                    className={`flex-1 min-h-[38px] rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                      pinArch === a
                        ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#060F26]'
                        : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132552] dark:text-[#FAF8F3]'
                    }`}
                  >
                    {a}
                  </button>
                ))}
              </div>
              <div className="flex flex-col gap-1.5">
                {LANDMARKS_DATA[pinArch].map((lm) => (
                  <button
                    key={lm.id}
                    type="button"
                    onClick={() => setActivePinId(lm.id)}
                    className={`min-h-[40px] px-3 py-2 rounded-xl border text-left flex items-center justify-between text-xs cursor-pointer ${
                      currentPin.id === lm.id
                        ? 'border-[#1B3A8C] dark:border-[#D8B259] bg-[#1B3A8C]/10 dark:bg-[#C9A24B]/15 font-bold'
                        : 'border-[#E6E8EC] dark:border-[#C9A24B]/15 bg-[#FAF8F3] dark:bg-[#0A1635]'
                    }`}
                  >
                    <span>{lm.name}</span>
                    <span className="font-mono-tabular px-2 py-0.5 rounded bg-white/80 dark:bg-[#0D1B3E] text-[11px]" style={{ color: lm.color }}>
                      {lm.role}
                    </span>
                  </button>
                ))}
              </div>
              <p className="text-xs text-[#3C4D70] dark:text-[#B9C4DC]">{currentPin.detail}</p>
            </div>
            <p className="text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
              Other landmarks in pros 12.pdf: labial/buccal frena, hamular notch, retromolar pad, palatine fovea, vibrating line.
            </p>
          </SandboxCard>

          {/* 2D Sandbox 4 */}
          <SandboxCard
            title="4. Retention vs Stability vs Support Triage"
            subtitle="Match the clinical symptom to the exact biomechanical failure mode and corrective remedy."
          >
            <div className="space-y-3">
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ['vertical-drop', 'Drops on Speaking'],
                    ['horizontal-slide', 'Rocks/Slides on Bite'],
                    ['sore-spot', 'Midline / Crest Soreness'],
                  ] as const
                ).map(([k, lbl]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setTriSymptom(k)}
                    className={`flex-1 min-h-[38px] px-2.5 rounded-lg text-xs font-semibold cursor-pointer ${
                      triSymptom === k
                        ? 'bg-[#C9A24B] text-[#060F26]'
                        : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132552] dark:text-[#FAF8F3]'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>

              <div className="p-3.5 rounded-xl bg-[#FAF8F3] dark:bg-[#0A1635] border border-[#E6E8EC] dark:border-[#C9A24B]/20 text-xs space-y-1.5">
                {triSymptom === 'vertical-drop' && (
                  <>
                    <div className="font-bold text-[#1B3A8C] dark:text-[#D8B259]">Primary Failure: RETENTION (Resistance vertical away from mucosa)</div>
                    <p className="text-[#3C4D70] dark:text-[#B9C4DC]">
                      Check peripheral border seal, Posterior Palatal Seal (PPS), saliva film thickness, and polished-surface buccinator contour.
                    </p>
                  </>
                )}
                {triSymptom === 'horizontal-slide' && (
                  <>
                    <div className="font-bold text-[#1B3A8C] dark:text-[#D8B259]">Primary Failure: STABILITY (Resistance to horizontal/rotational forces)</div>
                    <p className="text-[#3C4D70] dark:text-[#B9C4DC]">
                      Verify occlusal plane parallelism, bilateral balanced occlusion, neutral zone placement, narrowed occlusal table, and relief of rocking fulcrums.
                    </p>
                  </>
                )}
                {triSymptom === 'sore-spot' && (
                  <>
                    <div className="font-bold text-[#1B3A8C] dark:text-[#D8B259]">Primary Failure: SUPPORT (Resistance to vertical tissueward masticatory load)</div>
                    <p className="text-[#3C4D70] dark:text-[#B9C4DC]">
                      Direct load to horizontal hard palate (maxilla) or buccal shelf (mandible); relieve thin mucosa over median palatal suture or sharp crest.
                    </p>
                  </>
                )}
              </div>
            </div>
            <p className="text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
              When conventional ridge support is severely depleted, dental implants or mini-implants markedly improve R/S/S.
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
