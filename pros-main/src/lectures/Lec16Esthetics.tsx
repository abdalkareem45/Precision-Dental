import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ThreeViewport, ThreeSceneContext } from '../components/ThreeViewport';
import { SandboxCard } from '../components/SandboxCard';
import { InteractiveQuizDeck } from '../components/InteractiveQuizDeck';
import { LectureLayout } from '../components/LectureLayout';
import { LECTURES_CATALOG } from '../data/lecturesCatalog';
import { LectureModuleProps, QuizQuestion } from '../types/lecture';

const META = LECTURES_CATALOG[4]; // lec-16

const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'l16-q1',
    prompt: 'When aligning the maxillary dental midline in complete denture setup, which landmark should NOT be blindly relied upon?',
    options: [
      { id: 'a', text: 'Philtrum of the upper lip and facial midline' },
      { id: 'b', text: 'Maxillary labial frenum (often deviated off-center)' },
      { id: 'c', text: 'Center of the incisive papilla bisected with facial midline' },
      { id: 'd', text: 'Perpendicular to the interpupillary line' },
    ],
    correctOptionId: 'b',
    explanation:
      'The labial frenum is frequently deviated slightly off the true facial midline; use the philtrum, facial midline, and interpupillary perpendicular instead.',
    sourceRef: 'pros 16.pdf · Step 4: Arrangement of Teeth',
  },
  {
    id: 'l16-q2',
    prompt: 'In Frush & Fisher’s Dentogenic (SPA) concept, how do male vs female anterior tooth arrangements typically differ?',
    options: [
      { id: 'a', text: 'Female: soft rounded angles & lower-lip smile curve; Male: angular square edges & lateral incisor step-up' },
      { id: 'b', text: 'Female: flat straight incisal edge with heavy lateral step-up' },
      { id: 'c', text: 'Male: greater canine cervical exposure limited to 1/3 only' },
      { id: 'd', text: 'Sex does not influence incisal edge curvature' },
    ],
    correctOptionId: 'a',
    explanation:
      'Female dentogenic esthetics emphasize softer rounded lines following the lower lip smile arc (displaying ~1/3 of canine distally); male setups feature cuboidal angular lines, lateral step-up, and ~2/3 canine display.',
    sourceRef: 'pros 16.pdf · SPA Factors (Sex)',
  },
  {
    id: 'l16-q3',
    prompt: 'What is the preferred clinical technique for selecting denture tooth shade using a shade guide?',
    options: [
      { id: 'a', text: 'Stare continuously at all 16 tabs together under bright white operatory LEDs' },
      { id: 'b', text: 'Pair-comparison method under natural light with 5-second glances to avoid retinal fatigue' },
      { id: 'c', text: 'Always pick the brightest white bleach shade regardless of complexion' },
      { id: 'd', text: 'Match strictly against the mandibular acrylic trial base' },
    ],
    correctOptionId: 'b',
    explanation:
      'Sequential pair-comparison (comparing two tabs at a time, eliminating the poorer match) with brief glances prevents cone fatigue and adapts harmoniously to skin/lip tone.',
    sourceRef: 'pros 16.pdf · Tooth Selection (Color)',
  },
  {
    id: 'l16-q4',
    prompt: 'Which age-related change naturally occurs in edentulous patients and guides geriatric denture esthetics?',
    options: [
      { id: 'a', text: 'Increased interocclusal visibility of maxillary centrals and brighter translucent enamel' },
      { id: 'b', text: 'Loss of lip/cheek tone (requiring posterior horizontal overlap), reduced IOD showing lower anteriors, incisal attrition, and darker yellow dentin' },
      { id: 'c', text: 'Complete elimination of gingival recession across natural teeth' },
      { id: 'd', text: 'Sharpening of canine cusp tips with advancing age' },
    ],
    correctOptionId: 'b',
    explanation:
      'Aging leads to lower-lip sag exposing mandibular anteriors, abraded flat incisal edges, gingival exposure, darker secondary dentin shade, and reduced cheek tone.',
    sourceRef: 'pros 16.pdf · SPA Factors (Age)',
  },
];

export default function Lec16Esthetics({ isDark, onCompleteQuiz }: LectureModuleProps) {
  // 3D Sandbox 1: Anterior Arrangement & Lip Support
  const [labialTilt, setLabialTilt] = useState(10); // deg
  const [flangeSupport, setFlangeSupport] = useState(75); // %
  const [naturalAsym, setNaturalAsym] = useState(true);

  const sb1Ref = useRef({ labialTilt, flangeSupport, naturalAsym });
  const sb1ReqRef = useRef<(() => void) | null>(null);
  useEffect(() => {
    sb1Ref.current = { labialTilt, flangeSupport, naturalAsym };
    sb1ReqRef.current?.();
  }, [labialTilt, flangeSupport, naturalAsym]);

  // 3D Sandbox 2: Tooth Mold & SPA Dentogenic Explorer
  const [moldShape, setMoldShape] = useState<'square' | 'tapering' | 'ovoid'>('ovoid');
  const [spaSex, setSpaSex] = useState<'female' | 'male'>('female');
  const [spaAge, setSpaAge] = useState<'young' | 'elderly'>('young');

  const sb2Ref = useRef({ moldShape, spaSex, spaAge });
  const sb2ReqRef = useRef<(() => void) | null>(null);
  useEffect(() => {
    sb2Ref.current = { moldShape, spaSex, spaAge };
    sb2ReqRef.current?.();
  }, [moldShape, spaSex, spaAge]);

  // 2D Sandbox 1: Biometric Inter-Alar Sizing
  const [interAlarMm, setInterAlarMm] = useState(38);

  // 2D Sandbox 2: Pair-Comparison Shade Selection
  const [roundIdx, setRoundIdx] = useState(0);
  const [pickedShade, setPickedShade] = useState<string | null>(null);

  // 2D Sandbox 3: SPA Matrix
  const [spaAxis, setSpaAxis] = useState<'sex' | 'personality' | 'age'>('sex');

  // 2D Sandbox 4: Characterization Designer
  const [charMods, setCharMods] = useState({
    overlap: true,
    stippling: true,
    staining: false,
    incisalWear: false,
  });

  // --- 3D SANDBOX 1: Anterior Setup & Labial Lip Support ---
  const initSandbox1 = (ctx: ThreeSceneContext) => {
    sb1ReqRef.current = ctx.requestRender;

    const gingivaMat = new THREE.MeshStandardMaterial({ color: 0xe27e96, roughness: 0.38 });
    const toothMat = new THREE.MeshStandardMaterial({ color: 0xfbf8ee, roughness: 0.18 });
    const lipMat = new THREE.MeshStandardMaterial({
      color: 0xd16b7d,
      roughness: 0.5,
      transparent: true,
      opacity: 0.55,
    });

    const gumBase = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.72, 0.7), gingivaMat);
    gumBase.position.set(0, 0.45, -0.1);

    const teethGroup = new THREE.Group();
    const xOffsets = [-0.96, -0.58, -0.2, 0.2, 0.58, 0.96];
    const teeth: THREE.Mesh[] = [];

    xOffsets.forEach((x, i) => {
      const isCentral = i === 2 || i === 3;
      const isLateral = i === 1 || i === 4;
      const w = isCentral ? 0.34 : isLateral ? 0.26 : 0.3;
      const h = isCentral ? 0.48 : isLateral ? 0.42 : 0.48;
      const t = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.16), toothMat);
      t.position.set(x, -0.02 + (isLateral ? 0.04 : 0), 0.22 - Math.abs(x) * 0.18);
      teethGroup.add(t);
      teeth.push(t);
    });

    const upperLip = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.05, 0.24), lipMat);
    upperLip.position.set(0, 0.28, 0.55);

    ctx.root.add(gumBase, teethGroup, upperLip);
    ctx.root.userData = { gumBase, teethGroup, teeth, upperLip, curTilt: 0.17, curLipZ: 0.55 };
  };

  const frameSandbox1 = (dt: number, _elapsed: number, ctx: ThreeSceneContext) => {
    const ud = ctx.root.userData;
    if (!ud.teethGroup) return false;

    const { labialTilt: tilt, flangeSupport: sup, naturalAsym: asym } = sb1Ref.current;
    const tiltRad = THREE.MathUtils.degToRad(-tilt);
    const lipTargetZ = 0.36 + (sup / 100) * 0.28 + Math.max(0, tilt) * 0.004;

    ud.curTilt = THREE.MathUtils.damp(ud.curTilt, tiltRad, 8, dt);
    ud.curLipZ = THREE.MathUtils.damp(ud.curLipZ, lipTargetZ, 8, dt);

    ud.teethGroup.rotation.x = ud.curTilt;
    ud.upperLip.position.z = ud.curLipZ;
    ud.gumBase.scale.z = 0.65 + (sup / 100) * 0.55;

    // Subtle intentional rotation on laterals (indices 1 & 4) when natural asymmetry is enabled
    ud.teeth[1].rotation.y = asym ? 0.18 : 0;
    ud.teeth[4].rotation.y = asym ? -0.14 : 0;
    ud.teeth[1].position.y = asym ? 0.06 : 0.03;

    return Math.abs(ud.curTilt - tiltRad) > 0.002 || Math.abs(ud.curLipZ - lipTargetZ) > 0.002;
  };

  // --- 3D SANDBOX 2: Mold & Frush/Fisher SPA Explorer ---
  const initSandbox2 = (ctx: ThreeSceneContext) => {
    sb2ReqRef.current = ctx.requestRender;

    const toothMat = new THREE.MeshStandardMaterial({ color: 0xfbf8ee, roughness: 0.2 });
    const gumMat = new THREE.MeshStandardMaterial({ color: 0xde7a90, roughness: 0.4 });

    const gum = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.55, 0.55), gumMat);
    gum.position.set(0, 0.58, -0.05);

    const teeth: THREE.Mesh[] = [];
    const offsets = [-0.92, -0.56, -0.2, 0.2, 0.56, 0.92];
    offsets.forEach((x) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.54, 0.18), toothMat);
      m.position.set(x, 0.05, 0.18 - Math.abs(x) * 0.16);
      teeth.push(m);
      ctx.root.add(m);
    });

    ctx.root.add(gum);
    ctx.root.userData = { teeth, toothMat, gum };
  };

  const frameSandbox2 = (_dt: number, _elapsed: number, ctx: ThreeSceneContext) => {
    const ud = ctx.root.userData;
    if (!ud.teeth) return false;

    const { moldShape: ms, spaSex: sex, spaAge: age } = sb2Ref.current;

    // Update tooth chroma for Age (darker yellow dentin)
    ud.toothMat.color.setHex(age === 'elderly' ? 0xebddb3 : 0xfbf8ee);

    // Mold & SPA proportions
    ud.teeth.forEach((m: THREE.Mesh, idx: number) => {
      const isCentral = idx === 2 || idx === 3;
      const isLateral = idx === 1 || idx === 4;
      const isCanine = idx === 0 || idx === 5;

      const moldFactor = ms === 'square' ? 1.08 : ms === 'tapering' ? 0.92 : 1.0;
      const h = age === 'elderly' ? 0.84 : 1.0;
      m.scale.set(moldFactor, h, 1);

      if (isLateral) {
        // Male step-up vs Female smile curve
        m.position.y = sex === 'male' ? 0.14 : 0.04;
      } else if (isCentral) {
        m.position.y = 0.02;
      } else if (isCanine) {
        m.rotation.y = sex === 'female' ? (idx === 0 ? 0.28 : -0.28) : (idx === 0 ? 0.08 : -0.08);
      }
    });

    ud.gum.position.y = age === 'elderly' ? 0.65 : 0.56;
    return false;
  };

  const shadePairs = [
    { a: 'A1 (Light Warm)', b: 'A3.5 (Medium-Dark Warm)', hint: 'Young/fair complexion' },
    { a: 'A2 (Natural Ivory)', b: 'B3 (Deep Yellow)', hint: 'Balanced midrange tone' },
    { a: 'A2 (Selected Final)', b: 'C4 (Dark Greyish)', hint: 'Final confirmation against lip' },
  ];

  const canineTipToTipEstimate = Math.round(interAlarMm + 4); // Inter-alar corresponds closely to canine cusp tips (+ ~2mm/side distal width)

  return (
    <LectureLayout
      meta={META}
      sandboxes3D={
        <>
          <ThreeViewport
            title="1. Anterior Tooth Setup, Midline & Lip Support Lab"
            subtitle="Adjust labial inclination, flange thickness, and intentional lateral asymmetry to balance lip contour."
            isDark={isDark}
            cameraPosition={[0.4, 0.6, 3.8]}
            cameraTarget={[0, 0.1, 0]}
            presets={[
              { id: 'front', label: 'Frontal Smile', position: [0, 0.3, 4.0], target: [0, 0.1, 0] },
              { id: 'profile', label: 'Lip Profile', position: [3.6, 0.4, 1.2], target: [0, 0.1, 0.2] },
            ]}
            legend={[
              { label: 'Upper Lip Drape', color: '#D16B7D' },
              { label: 'Gingival Flange', color: '#E27E96' },
            ]}
            onInit={initSandbox1}
            onFrame={frameSandbox1}
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
              <div>
                <label className="flex justify-between text-xs font-semibold mb-1">
                  <span>Incisal Labial Tilt</span>
                  <span className="font-mono-tabular">{labialTilt}°</span>
                </label>
                <input type="range" min={-5} max={22} value={labialTilt} onChange={(e) => setLabialTilt(Number(e.target.value))} className="w-full pd-slider" />
              </div>
              <div>
                <label className="flex justify-between text-xs font-semibold mb-1">
                  <span>Flange Lip Support</span>
                  <span className="font-mono-tabular">{flangeSupport}%</span>
                </label>
                <input type="range" min={35} max={100} value={flangeSupport} onChange={(e) => setFlangeSupport(Number(e.target.value))} className="w-full pd-slider" />
              </div>
              <button
                type="button"
                onClick={() => setNaturalAsym((v) => !v)}
                className={`min-h-[40px] px-3 rounded-lg text-xs font-semibold cursor-pointer ${
                  naturalAsym
                    ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#060F26]'
                    : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132552] dark:text-[#FAF8F3]'
                }`}
              >
                {naturalAsym ? 'Intentional Asymmetry: ON' : 'Picket-Fence Symmetry'}
              </button>
            </div>
            <p className="text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
              Necks sit close to the residual ridge while incisal edges angle slightly labially for upper lip support; subtle asymmetry prevents an artificial &ldquo;picket fence&rdquo; look.
            </p>
          </ThreeViewport>

          <ThreeViewport
            title="2. Facial Form Mold & Frush–Fisher SPA Explorer"
            subtitle="Switch tooth mold (Square/Tapering/Ovoid), Sex alignment, and Age attrition/chroma."
            isDark={isDark}
            cameraPosition={[0, 0.4, 3.6]}
            cameraTarget={[0, 0.1, 0]}
            onInit={initSandbox2}
            onFrame={frameSandbox2}
          >
            <div className="flex flex-wrap gap-2 justify-between">
              <div className="flex gap-1">
                {(['square', 'tapering', 'ovoid'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMoldShape(m)}
                    className={`min-h-[36px] px-2.5 rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                      moldShape === m
                        ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#060F26]'
                        : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132552] dark:text-[#FAF8F3]'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
              <div className="flex gap-1">
                {(['female', 'male'] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSpaSex(s)}
                    className={`min-h-[36px] px-2.5 rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                      spaSex === s
                        ? 'bg-[#C9A24B] text-[#060F26]'
                        : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132552] dark:text-[#FAF8F3]'
                    }`}
                  >
                    {s}
                  </button>
                ))}
                {(['young', 'elderly'] as const).map((a) => (
                  <button
                    key={a}
                    type="button"
                    onClick={() => setSpaAge(a)}
                    className={`min-h-[36px] px-2.5 rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                      spaAge === a
                        ? 'bg-[#1B3A8C] text-white dark:bg-[#5B8BFF] dark:text-[#060F26]'
                        : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132552] dark:text-[#FAF8F3]'
                    }`}
                  >
                    {a}
                  </button>
                ))}
              </div>
            </div>
            <p className="text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
              {spaSex === 'female' ? 'Female: Soft smile curve & 1/3 canine display.' : 'Male: Lateral step-up & 2/3 canine display.'}{' '}
              {spaAge === 'elderly' ? 'Elderly: Abraded incisal edges, slight recession, warmer darker dentin chroma.' : 'Young: Translucent incisal edges & lighter enamel.'}
            </p>
          </ThreeViewport>
        </>
      }
      sandboxes2D={
        <>
          <SandboxCard
            title="1. Biometric Inter-Alar & Canine Sizing Calibrator"
            subtitle="Slide nasal inter-alar width to map canine cusp tip landmarks and maxillary 6-anterior width."
          >
            <div className="space-y-3">
              <div>
                <label className="flex justify-between text-xs font-semibold mb-1">
                  <span>Nasal Inter-Alar Width</span>
                  <span className="font-mono-tabular">{interAlarMm} mm</span>
                </label>
                <input type="range" min={30} max={46} value={interAlarMm} onChange={(e) => setInterAlarMm(Number(e.target.value))} className="w-full pd-slider" />
              </div>
              <svg viewBox="0 0 340 112" className="w-full h-28 rounded-xl bg-[#FAF8F3] dark:bg-[#060F26] border border-[#E6E8EC] dark:border-[#C9A24B]/20">
                {/* Nose alae guide lines */}
                <path d="M 145 20 Q 170 42 195 20" fill="none" stroke="#C9A24B" strokeWidth="3" />
                <line x1={170 - interAlarMm * 1.4} y1={16} x2={170 - interAlarMm * 1.4} y2={95} stroke="#1B3A8C" strokeDasharray="4 3" strokeWidth="2" />
                <line x1={170 + interAlarMm * 1.4} y1={16} x2={170 + interAlarMm * 1.4} y2={95} stroke="#1B3A8C" strokeDasharray="4 3" strokeWidth="2" />
                <rect x={170 - interAlarMm * 1.6} y={64} width={interAlarMm * 3.2} height={24} rx="5" fill="#FBF8EE" stroke="#0B1F4D" strokeWidth="1.5" />
                <text x="170" y="80" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0B1F4D">
                  6 Anteriors ≈ {canineTipToTipEstimate} mm curve
                </text>
              </svg>
            </div>
            <p className="text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
              Post-extraction guides: philtrum midline, vermillion lip border, inter-alar width (canine tips), and pupil vertical line (corners/premolars).
            </p>
          </SandboxCard>

          <SandboxCard
            title="2. Pair-Comparison Shade Selection Simulator"
            subtitle="Step through brief two-tab comparisons under natural lighting to prevent retinal cone fatigue."
          >
            <div className="space-y-3">
              <div className="text-xs font-semibold text-[#1B3A8C] dark:text-[#D8B259]">
                Comparison Step {roundIdx + 1} of {shadePairs.length} · Context: {shadePairs[roundIdx].hint}
              </div>
              <div className="grid grid-cols-2 gap-3">
                {[shadePairs[roundIdx].a, shadePairs[roundIdx].b].map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      setPickedShade(opt);
                      if (roundIdx < shadePairs.length - 1) setRoundIdx((r) => r + 1);
                    }}
                    className="min-h-[58px] p-3 rounded-xl border border-[#D5DBE6] dark:border-[#C9A24B]/30 bg-[#FAF8F3] dark:bg-[#0A1635] hover:border-[#1B3A8C] text-xs font-bold text-[#0B1F4D] dark:text-[#FAF8F3] cursor-pointer"
                  >
                    {opt}
                  </button>
                ))}
              </div>
              {pickedShade && (
                <div className="flex items-center justify-between text-xs p-2.5 rounded-lg bg-[#E6E8EC]/60 dark:bg-[#132552]">
                  <span>Last chosen: <strong>{pickedShade}</strong></span>
                  <button
                    type="button"
                    onClick={() => {
                      setRoundIdx(0);
                      setPickedShade(null);
                    }}
                    className="font-semibold text-[#1B3A8C] dark:text-[#D8B259] underline cursor-pointer"
                  >
                    Restart
                  </button>
                </div>
              )}
            </div>
            <p className="text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
              Hold shade tabs beside the nose/upper lip in 5-second glances rather than staring at the entire shade guide at once.
            </p>
          </SandboxCard>

          <SandboxCard
            title="3. Frush & Fisher SPA (Sex / Personality / Age) Matrix"
            subtitle="Inspect the three dentogenic dimensions used to individualize complete denture esthetics."
          >
            <div className="space-y-3">
              <div className="flex gap-1.5">
                {(['sex', 'personality', 'age'] as const).map((a) => (
                  <button
                    key={a}
                    type="button"
                    onClick={() => setSpaAxis(a)}
                    className={`flex-1 min-h-[38px] rounded-lg text-xs font-semibold uppercase cursor-pointer ${
                      spaAxis === a
                        ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#060F26]'
                        : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132552] dark:text-[#FAF8F3]'
                    }`}
                  >
                    {a}
                  </button>
                ))}
              </div>
              <div className="p-3.5 rounded-xl bg-[#FAF8F3] dark:bg-[#0A1635] border border-[#E6E8EC] dark:border-[#C9A24B]/20 text-xs space-y-1.5 text-[#3C4D70] dark:text-[#B9C4DC]">
                {spaAxis === 'sex' && (
                  <>
                    <p><strong className="text-[#0B1F4D] dark:text-[#FAF8F3]">Female:</strong> Rounded incisal/line angles, gentle lower-lip curve, subtle cervical contours, 1/3 canine display.</p>
                    <p><strong className="text-[#0B1F4D] dark:text-[#FAF8F3]">Male:</strong> Cuboidal sharp edges, lateral incisor step-up, prominent canines (2/3 display).</p>
                  </>
                )}
                {spaAxis === 'personality' && (
                  <p>Vigorous, Medium, or Delicate character reflected through canine prominence, labiolingual rotation, and arch vigor matching patient demeanor.</p>
                )}
                {spaAxis === 'age' && (
                  <p>Loss of cheek/lip tone (add posterior horizontal overlap), reduced IOD showing mandibular anteriors, flat abraded incisal edges, gingival recession, and darker yellow dentin chroma.</p>
                )}
              </div>
            </div>
            <p className="text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
              Frush & Fisher’s Dentogenic Concept transforms uniform stock teeth into age- and gender-authentic smiles.
            </p>
          </SandboxCard>

          <SandboxCard
            title="4. Denture Characterization & Gingival Stippling Lab"
            subtitle="Toggle Step 5 characterization modifications to transform an artificial setup into a lifelike prosthesis."
          >
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    ['overlap', 'Subtle Overlapping'],
                    ['stippling', 'Gingival Stippling'],
                    ['staining', 'Interproximal Staining'],
                    ['incisalWear', 'Incisal Depth Grinding'],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setCharMods((prev) => ({ ...prev, [key]: !prev[key] }))}
                    className={`min-h-[40px] px-3 rounded-lg text-xs font-semibold cursor-pointer ${
                      charMods[key]
                        ? 'bg-[#C9A24B] text-[#060F26]'
                        : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132552] dark:text-[#FAF8F3]'
                    }`}
                  >
                    {charMods[key] ? '✓ ' : '+ '}
                    {label}
                  </button>
                ))}
              </div>
              <div className="p-3 rounded-xl bg-[#FAF8F3] dark:bg-[#0A1635] border border-[#E6E8EC] dark:border-[#C9A24B]/20 text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
                Active characterization techniques ({Object.values(charMods).filter(Boolean).length}/4):{' '}
                {Object.entries(charMods)
                  .filter(([, v]) => v)
                  .map(([k]) => k)
                  .join(', ') || 'None (uniform stock finish)'}
                . Acrylic base tinting & root prominence festooning prevent glare under social lighting.
              </div>
            </div>
            <p className="text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
              Step 5 combines tooth modifications (rotation, tilting, depth grinding, staining) with base stippling and multi-tone pink tinting.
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
