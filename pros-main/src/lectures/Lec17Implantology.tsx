import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ThreeViewport, ThreeSceneContext } from '../components/ThreeViewport';
import { SandboxCard } from '../components/SandboxCard';
import { InteractiveQuizDeck } from '../components/InteractiveQuizDeck';
import { LectureLayout } from '../components/LectureLayout';
import { LECTURES_CATALOG } from '../data/lecturesCatalog';
import { LectureModuleProps, QuizQuestion } from '../types/lecture';
import { createForceArrow, orientForceArrow } from '../utils/dentalGeometry';

const META = LECTURES_CATALOG[5]; // lec-17

const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'l17-q1',
    prompt: 'What bone temperature threshold sustained for 1 minute impairs osteogenesis and risks osseointegration failure?',
    options: [
      { id: 'a', text: '38°C–40°C' },
      { id: 'b', text: '44°C–47°C' },
      { id: 'c', text: '60°C–65°C' },
      { id: 'd', text: '80°C' },
    ],
    correctOptionId: 'b',
    explanation:
      'Heating alveolar bone to 44°C–47°C for 1 minute causes thermal necrosis and impairs bone regeneration; copious sterile irrigation and sharp low-speed drills prevent overheating.',
    sourceRef: 'pros 17.pdf · Factors Affecting Osseointegration',
  },
  {
    id: 'l17-q2',
    prompt: 'In Misch’s implant prosthetic classification, how does FP-3 differ from FP-1 and RP-4?',
    options: [
      { id: 'a', text: 'FP-3 replaces the anatomic crown plus pink gingival acrylic/porcelain for lost soft tissue & bone height' },
      { id: 'b', text: 'FP-3 is a removable soft-tissue-supported overdenture on 2 implants' },
      { id: 'c', text: 'FP-3 replaces only the anatomic crown in ideal alveolar bone height' },
      { id: 'd', text: 'FP-3 uses magnets instead of abutment screws' },
    ],
    correctOptionId: 'a',
    explanation:
      'FP-1 replaces only crown; FP-2 replaces crown + elongated root portion; FP-3 adds pink gingival replacement to restore vertical tissue loss; RP-4/RP-5 are removable overdentures.',
    sourceRef: 'pros 17.pdf · Prosthetic Options (Misch)',
  },
  {
    id: 'l17-q3',
    prompt: 'Why must an implant crown adjacent to natural teeth barely contact under light tapping on <25 µm articulating paper, then equalize under heavy centric biting?',
    options: [
      { id: 'a', text: 'Natural teeth have ~28 µm vertical PDL intrusion & 68–108 µm lateral movement, whereas osseointegrated implants are rigid' },
      { id: 'b', text: 'Implant titanium expands 30 µm when warm' },
      { id: 'c', text: 'Natural teeth intrude 0 µm while implants intrude 100 µm' },
      { id: 'd', text: 'To deliberately create a heavy cantilever contact on the marginal ridge' },
    ],
    correctOptionId: 'a',
    explanation:
      'Natural teeth depress ~28 µm into the periodontal ligament under heavy load. Leaving ~25–30 µm clearance on light closure prevents the rigid implant from absorbing premature overload.',
    sourceRef: 'pros 17.pdf · Implant-Protective Occlusion (IPO)',
  },
  {
    id: 'l17-q4',
    prompt: 'Which implant impression technique uses square copings and an open custom tray to allow unscrewing before tray removal?',
    options: [
      { id: 'a', text: 'Closed-tray transfer technique' },
      { id: 'b', text: 'Open-tray pick-up technique' },
      { id: 'c', text: 'Direct intraoral abutment preparation' },
      { id: 'd', text: 'Mucostatic plaster wash only' },
    ],
    correctOptionId: 'b',
    explanation:
      'The open-tray pick-up technique uses square copings with long guide pins accessible through tray windows so the coping stays locked inside the impression upon removal.',
    sourceRef: 'pros 17.pdf · Impression Techniques',
  },
];

const COMPONENTS_10 = [
  { id: 1, name: '1. Implant Fixture', desc: 'Endosteal threaded titanium root cylinder osseointegrated in bone.' },
  { id: 2, name: '2. Cover Screw', desc: 'Flushed cap placed during 2-stage submerged healing.' },
  { id: 3, name: '3. Healing Abutment (Gingival Former)', desc: 'Transmucosal collar shaping peri-implant soft-tissue emergence.' },
  { id: 4, name: '4. Implant Abutment', desc: 'Connects fixture to prosthesis (screw, cement, or attachment; straight or angled).' },
  { id: 5, name: '5. Abutment Screw', desc: 'Torques the abutment firmly into the fixture internal connection.' },
  { id: 6, name: '6. Hygiene Screw', desc: 'Protects internal threads of screw-retained abutments during provisionalization.' },
  { id: 7, name: '7. Transfer Coping', desc: 'Captures 3D implant position (tapered = closed tray; square = open-tray pick-up).' },
  { id: 8, name: '8. Implant Analog', desc: 'Lab replica embedded in stone cast mirroring intraoral fixture position.' },
  { id: 9, name: '9. Coping (Gold Cylinder)', desc: 'Precision machined sleeve incorporated into screw-retained framework.' },
  { id: 10, name: '10. Coping Screw', desc: 'Secures definitive prosthesis/gold coping onto the abutment.' },
];

export default function Lec17Implantology({ isDark, onCompleteQuiz }: LectureModuleProps) {
  // 3D Sandbox 1: Exploded Stack & Misch FP-1..RP-5
  const [explodeFactor, setExplodeFactor] = useState(55); // 0..100
  const [mischClass, setMischClass] = useState<'FP-1' | 'FP-2' | 'FP-3' | 'RP-4' | 'RP-5'>('FP-1');
  const [selectedCompIdx, setSelectedCompIdx] = useState(0);

  const sb1Ref = useRef({ explodeFactor, mischClass });
  const sb1ReqRef = useRef<(() => void) | null>(null);
  useEffect(() => {
    sb1Ref.current = { explodeFactor, mischClass };
    sb1ReqRef.current?.();
  }, [explodeFactor, mischClass]);

  // 3D Sandbox 2: Implant-Protective Occlusion (IPO)
  const [biteForce, setBiteForce] = useState<'light' | 'heavy'>('light');
  const [contactZone, setContactZone] = useState<'central' | 'cantilever'>('central');

  const sb2Ref = useRef({ biteForce, contactZone });
  const sb2ReqRef = useRef<(() => void) | null>(null);
  useEffect(() => {
    sb2Ref.current = { biteForce, contactZone };
    sb2ReqRef.current?.();
  }, [biteForce, contactZone]);

  // 2D Sandboxes
  const [loadingArch, setLoadingArch] = useState<'maxilla' | 'mandible'>('mandible');
  const [drillTempC, setDrillTempC] = useState(40);
  const [impMethod, setImpMethod] = useState<'pickup' | 'transfer' | 'abutment'>('pickup');
  const [paperForce, setPaperForce] = useState<'tapping' | 'clench'>('tapping');

  // --- 3D SANDBOX 1: Exploded Implant Prosthetic Stack ---
  const initSandbox1 = (ctx: ThreeSceneContext) => {
    sb1ReqRef.current = ctx.requestRender;

    const boneMat = new THREE.MeshStandardMaterial({ color: 0xe6dbc4, roughness: 0.65, transparent: true, opacity: 0.72 });
    const tiMat = new THREE.MeshStandardMaterial({ color: 0x9aa6b8, roughness: 0.25, metalness: 0.85 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xc9a24b, roughness: 0.22, metalness: 0.82 });
    const gingivaMat = new THREE.MeshStandardMaterial({ color: 0xe27d93, roughness: 0.4 });
    const crownMat = new THREE.MeshStandardMaterial({ color: 0xfbf8ee, roughness: 0.16 });

    const boneBlock = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.3, 1.4), boneMat);
    boneBlock.position.y = -0.85;

    // 1. Fixture + helical rings
    const fixture = new THREE.Group();
    const fixBody = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.2, 1.1, 20), tiMat);
    fixture.add(fixBody);
    for (let i = 0; i < 6; i++) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.25 - i * 0.008, 0.03, 8, 20), tiMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.35 - i * 0.15;
      fixture.add(ring);
    }

    // 2. Abutment
    const abutment = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.25, 0.55, 20), goldMat);

    // 3. Abutment / Coping Screw
    const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.05, 0.45, 14), tiMat);

    // 4. Pink gingival collar (visible in FP-3, RP-4, RP-5)
    const pinkCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.42, 0.34, 24), gingivaMat);

    // 5. Crown / Prosthesis
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.34, 0.68, 22), crownMat);

    ctx.root.add(boneBlock, fixture, abutment, screw, pinkCollar, crown);
    ctx.root.userData = { fixture, abutment, screw, pinkCollar, crown, curExp: 0.55 };
  };

  const frameSandbox1 = (dt: number, _elapsed: number, ctx: ThreeSceneContext) => {
    const ud = ctx.root.userData;
    if (!ud.fixture) return false;

    const { explodeFactor: exp, mischClass: mc } = sb1Ref.current;
    const targetExp = exp / 100;
    ud.curExp = THREE.MathUtils.damp(ud.curExp, targetExp, 8, dt);

    const e = ud.curExp;
    ud.fixture.position.y = -0.78;
    ud.abutment.position.y = 0.05 + e * 0.55;
    ud.screw.position.y = 0.42 + e * 0.95;
    ud.pinkCollar.position.y = 0.5 + e * 1.2;
    ud.crown.position.y = 0.72 + e * 1.55;

    // Misch classes adjust crown elongation & pink gingiva visibility
    ud.pinkCollar.visible = mc === 'FP-3' || mc === 'RP-4' || mc === 'RP-5';
    ud.crown.scale.y = mc === 'FP-2' ? 1.38 : 1.0;

    return Math.abs(ud.curExp - targetExp) > 0.003;
  };

  // --- 3D SANDBOX 2: Implant-Protective Occlusion (IPO) ---
  const initSandbox2 = (ctx: ThreeSceneContext) => {
    sb2ReqRef.current = ctx.requestRender;

    const boneMat = new THREE.MeshStandardMaterial({ color: 0xe6dbc4, roughness: 0.65 });
    const pdlMat = new THREE.MeshStandardMaterial({ color: 0x2ec4b6, roughness: 0.4 });
    const toothMat = new THREE.MeshStandardMaterial({ color: 0xfbf8ee, roughness: 0.18 });
    const tiMat = new THREE.MeshStandardMaterial({ color: 0x9aa6b8, roughness: 0.25, metalness: 0.85 });

    const bone = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.9, 1.4), boneMat);
    bone.position.y = -0.75;

    // Left: Natural Tooth with compressible PDL sleeve (intrudes ~28 µm)
    const natGroup = new THREE.Group();
    natGroup.position.set(-0.95, 0, 0);
    const pdlSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.9, 18), pdlMat);
    pdlSleeve.position.y = -0.6;
    const natRoot = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.15, 0.9, 18), toothMat);
    natRoot.position.y = -0.58;
    const natCrown = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.65, 0.72), toothMat);
    natCrown.position.y = 0.22;
    natGroup.add(pdlSleeve, natRoot, natCrown);

    // Right: Osseointegrated Rigid Implant (zero PDL intrusion!)
    const impGroup = new THREE.Group();
    impGroup.position.set(0.95, 0, 0);
    const impFix = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 0.95, 20), tiMat);
    impFix.position.y = -0.62;
    const impCrown = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.65, 0.72), toothMat);
    impCrown.position.y = 0.22;
    impGroup.add(impFix, impCrown);

    const natArrow = createForceArrow(0x1b3a8c, 0.85, 0.036);
    const impArrow = createForceArrow(0xc9a24b, 0.85, 0.036);

    ctx.root.add(bone, natGroup, impGroup, natArrow, impArrow);
    ctx.root.userData = { natGroup, impGroup, natArrow, impArrow, curNatY: 0, curImpTilt: 0 };
  };

  const frameSandbox2 = (dt: number, _elapsed: number, ctx: ThreeSceneContext) => {
    const ud = ctx.root.userData;
    if (!ud.natGroup) return false;

    const { biteForce: bf, contactZone: cz } = sb2Ref.current;
    const targetNatY = bf === 'heavy' ? -0.18 : -0.04; // exaggerated visualization of 28 µm PDL depression
    const targetTilt = cz === 'cantilever' ? (bf === 'heavy' ? -0.16 : -0.06) : 0;

    ud.curNatY = THREE.MathUtils.damp(ud.curNatY, targetNatY, 8, dt);
    ud.curImpTilt = THREE.MathUtils.damp(ud.curImpTilt, targetTilt, 8, dt);

    ud.natGroup.position.y = ud.curNatY;
    ud.impGroup.rotation.z = ud.curImpTilt;

    const fLen = bf === 'heavy' ? 1.15 : 0.45;
    orientForceArrow(ud.natArrow, new THREE.Vector3(-0.95, 1.35, 0), new THREE.Vector3(0, -1, 0), fLen);
    orientForceArrow(
      ud.impArrow,
      new THREE.Vector3(cz === 'cantilever' ? 1.32 : 0.95, 1.35, 0),
      new THREE.Vector3(0, -1, 0),
      cz === 'cantilever' ? fLen * 1.25 : fLen * (bf === 'light' ? 0.35 : 1.0)
    );

    return Math.abs(ud.curNatY - targetNatY) > 0.002 || Math.abs(ud.curImpTilt - targetTilt) > 0.002;
  };

  const thermalRisk =
    drillTempC >= 44
      ? 'CRITICAL: 44°C–47°C for 1 min impairs bone regeneration and threatens osseointegration!'
      : 'Safe range: Maintain copious sterile irrigation and intermittent drilling.';

  return (
    <LectureLayout
      meta={META}
      sandboxes3D={
        <>
          <ThreeViewport
            title="1. Exploded Implant Components & Misch FP-1..RP-5 Lab"
            subtitle="Explode the implant assembly and switch Misch prosthetic classes (FP-1 to RP-5) to compare gingival & crown design."
            isDark={isDark}
            cameraPosition={[2.6, 1.4, 3.8]}
            cameraTarget={[0, 0.2, 0]}
            legend={[
              { label: 'Titanium Fixture', color: '#9AA6B8' },
              { label: 'Abutment (Gold)', color: '#C9A24B' },
              { label: 'Pink Gingiva (FP-3/RP)', color: '#E27D93' },
            ]}
            onInit={initSandbox1}
            onFrame={frameSandbox1}
          >
            <div className="space-y-2.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
                <div>
                  <label className="flex justify-between text-xs font-semibold mb-1">
                    <span>Explode Assembly</span>
                    <span className="font-mono-tabular">{explodeFactor}%</span>
                  </label>
                  <input type="range" min={0} max={100} value={explodeFactor} onChange={(e) => setExplodeFactor(Number(e.target.value))} className="w-full pd-slider" />
                </div>
                <div className="flex gap-1">
                  {(['FP-1', 'FP-2', 'FP-3', 'RP-4', 'RP-5'] as const).map((mc) => (
                    <button
                      key={mc}
                      type="button"
                      onClick={() => setMischClass(mc)}
                      className={`flex-1 min-h-[36px] rounded-lg text-[11px] font-bold cursor-pointer ${
                        mischClass === mc
                          ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#060F26]'
                          : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132552] dark:text-[#FAF8F3]'
                      }`}
                    >
                      {mc}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex flex-wrap gap-1">
                {COMPONENTS_10.map((c, i) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setSelectedCompIdx(i)}
                    className={`px-2 py-1 rounded text-[11px] font-semibold cursor-pointer ${
                      selectedCompIdx === i
                        ? 'bg-[#C9A24B] text-[#060F26]'
                        : 'bg-white dark:bg-[#132552] text-[#0B1F4D] dark:text-[#FAF8F3] border border-[#D5DBE6] dark:border-[#C9A24B]/20'
                    }`}
                  >
                    #{c.id}
                  </button>
                ))}
              </div>
              <p className="text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
                <strong>{COMPONENTS_10[selectedCompIdx].name}:</strong> {COMPONENTS_10[selectedCompIdx].desc}
              </p>
            </div>
          </ThreeViewport>

          <ThreeViewport
            title="2. Implant-Protective Occlusion (IPO) & Micromotion Comparator"
            subtitle="Compare natural tooth PDL intrusion (~28 µm) vs rigid osseointegrated implant under central vs cantilever force."
            isDark={isDark}
            cameraPosition={[0, 1.3, 4.3]}
            cameraTarget={[0, -0.1, 0]}
            legend={[
              { label: 'Natural Tooth PDL (28 µm)', color: '#2EC4B6' },
              { label: 'Implant Load', color: '#C9A24B' },
            ]}
            onInit={initSandbox2}
            onFrame={frameSandbox2}
          >
            <div className="grid grid-cols-2 gap-2">
              <div className="flex gap-1.5">
                {(['light', 'heavy'] as const).map((bf) => (
                  <button
                    key={bf}
                    type="button"
                    onClick={() => setBiteForce(bf)}
                    className={`flex-1 min-h-[38px] rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                      biteForce === bf
                        ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#060F26]'
                        : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132552] dark:text-[#FAF8F3]'
                    }`}
                  >
                    {bf} Bite
                  </button>
                ))}
              </div>
              <div className="flex gap-1.5">
                {(['central', 'cantilever'] as const).map((cz) => (
                  <button
                    key={cz}
                    type="button"
                    onClick={() => setContactZone(cz)}
                    className={`flex-1 min-h-[38px] rounded-lg text-xs font-semibold cursor-pointer ${
                      contactZone === cz
                        ? 'bg-[#C9A24B] text-[#060F26]'
                        : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132552] dark:text-[#FAF8F3]'
                    }`}
                  >
                    {cz === 'central' ? 'Central Fossa' : 'Marginal Cantilever'}
                  </button>
                ))}
              </div>
            </div>
            <p className="text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
              Natural teeth move 68–108 µm laterally and intrude ~28 µm vertically; implants move only 10–50 µm. Primary contacts must sit within implant diameter (secondary ≤ 1 mm), avoiding marginal ridge cantilevers.
            </p>
          </ThreeViewport>
        </>
      }
      sandboxes2D={
        <>
          <SandboxCard
            title="1. Classification & Delayed Loading Timeline"
            subtitle="Compare maxillary vs mandibular osseointegration waiting windows and placement timing."
          >
            <div className="space-y-3">
              <div className="flex gap-2">
                {(['maxilla', 'mandible'] as const).map((a) => (
                  <button
                    key={a}
                    type="button"
                    onClick={() => setLoadingArch(a)}
                    className={`flex-1 min-h-[38px] rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                      loadingArch === a
                        ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#060F26]'
                        : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132552] dark:text-[#FAF8F3]'
                    }`}
                  >
                    {a}
                  </button>
                ))}
              </div>
              <div className="p-3.5 rounded-xl bg-[#FAF8F3] dark:bg-[#0A1635] border border-[#E6E8EC] dark:border-[#C9A24B]/20 text-xs space-y-1.5">
                <div className="font-bold text-[#1B3A8C] dark:text-[#D8B259]">
                  Delayed Conventional Loading: {loadingArch === 'maxilla' ? '4–6 Months' : '3–4 Months'}
                </div>
                <p className="text-[#3C4D70] dark:text-[#B9C4DC]">
                  <strong>Placement Timing:</strong> Immediate (at extraction), Early (4–8 weeks), Delayed (3–6 months).
                </p>
                <p className="text-[#3C4D70] dark:text-[#B9C4DC]">
                  <strong>Tissue Location:</strong> Endosteal (within bone), Subperiosteal (framework atop bone), Transosteal (through inferior border).
                </p>
              </div>
            </div>
            <p className="text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
              Immediate loading places provisional restoration within 48 hours strictly out of occlusal contact.
            </p>
          </SandboxCard>

          <SandboxCard
            title="2. Osteotomy Thermal Risk (44–47°C) & Bone Solutions"
            subtitle="Monitor bone temperature threshold during drilling and review 5 surgical adaptations for deficient bone."
          >
            <div className="space-y-3">
              <div>
                <label className="flex justify-between text-xs font-semibold mb-1">
                  <span>Osteotomy Bone Temperature</span>
                  <span className="font-mono-tabular">{drillTempC}°C</span>
                </label>
                <input type="range" min={36} max={52} value={drillTempC} onChange={(e) => setDrillTempC(Number(e.target.value))} className="w-full pd-slider" />
              </div>
              <div
                className={`p-3 rounded-xl text-xs font-semibold ${
                  drillTempC >= 44
                    ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-200 border border-rose-400/40'
                    : 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200 border border-emerald-400/40'
                }`}
              >
                {thermalRisk}
              </div>
              <div className="text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
                <strong>5 Solutions for Inadequate Bone:</strong> Short implants · Angled implants · Ridge augmentation · Nerve transposition · Sinus lift.
              </div>
            </div>
            <p className="text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
              Premature micromotion or thermal injury during the 2–8 month healing phase creates fibrous encapsulation instead of osseointegration.
            </p>
          </SandboxCard>

          <SandboxCard
            title="3. Implant Impression Technique Stepper"
            subtitle="Compare Open-Tray Pick-up, Closed-Tray Transfer, and Abutment-Level Direct/Indirect workflows."
          >
            <div className="space-y-3">
              <div className="flex gap-1.5">
                {(
                  [
                    ['pickup', 'Open-Tray Pick-up'],
                    ['transfer', 'Closed-Tray Transfer'],
                    ['abutment', 'Abutment Level'],
                  ] as const
                ).map(([k, lbl]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setImpMethod(k)}
                    className={`flex-1 min-h-[38px] px-2 rounded-lg text-xs font-semibold cursor-pointer ${
                      impMethod === k
                        ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#060F26]'
                        : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132552] dark:text-[#FAF8F3]'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
              <div className="p-3.5 rounded-xl bg-[#FAF8F3] dark:bg-[#0A1635] border border-[#E6E8EC] dark:border-[#C9A24B]/20 text-xs text-[#3C4D70] dark:text-[#B9C4DC] space-y-1">
                {impMethod === 'pickup' && (
                  <p><strong className="text-[#0B1F4D] dark:text-[#FAF8F3]">Implant-Level Open Tray:</strong> Square non-tapered coping + long guide screw through tray window. Unscrew before removing impression — preferred for multiple non-parallel implants.</p>
                )}
                {impMethod === 'transfer' && (
                  <p><strong className="text-[#0B1F4D] dark:text-[#FAF8F3]">Implant-Level Closed Tray:</strong> Tapered coping stays in mouth when tray lifts, then is unscrewed and re-inserted into elastomer index with analog.</p>
                )}
                {impMethod === 'abutment' && (
                  <p><strong className="text-[#0B1F4D] dark:text-[#FAF8F3]">Abutment-Level (Direct / Indirect):</strong> Conventional crown/bridge impression after intraoral abutment prep (Direct) or plastic snap transfer coping onto stock abutment (Indirect).</p>
                )}
              </div>
            </div>
            <p className="text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
              Screw-retained crowns ensure retrievability; cement-retained crowns improve esthetics/passivity but carry submucosal residual cement peri-implantitis risk.
            </p>
          </SandboxCard>

          <SandboxCard
            title="4. Dual-Force Articulating Paper (<25 µm) Trainer"
            subtitle="Toggle light tapping vs heavy clench to verify Implant-Protective Occlusion equilibration."
          >
            <div className="space-y-3">
              <div className="flex gap-2">
                {(
                  [
                    ['tapping', 'Light Tapping (<25 µm paper)'],
                    ['clench', 'Heavier Centric Clench'],
                  ] as const
                ).map(([k, lbl]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setPaperForce(k)}
                    className={`flex-1 min-h-[40px] px-2.5 rounded-lg text-xs font-semibold cursor-pointer ${
                      paperForce === k
                        ? 'bg-[#C9A24B] text-[#060F26]'
                        : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132552] dark:text-[#FAF8F3]'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-[#FAF8F3] dark:bg-[#0A1635] border border-[#E6E8EC] dark:border-[#C9A24B]/20">
                  <div className="font-bold text-[#1B3A8C] dark:text-[#5B8BFF]">Adjacent Natural Teeth</div>
                  <p className="mt-1 text-[#3C4D70] dark:text-[#B9C4DC]">
                    {paperForce === 'tapping'
                      ? 'Hold shimstock / <25 µm paper firmly on light contact.'
                      : 'Depress ~28 µm vertically into PDL cushion.'}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-[#FAF8F3] dark:bg-[#0A1635] border border-[#E6E8EC] dark:border-[#C9A24B]/20">
                  <div className="font-bold text-[#C9A24B]">Implant Crown</div>
                  <p className="mt-1 text-[#3C4D70] dark:text-[#B9C4DC]">
                    {paperForce === 'tapping'
                      ? 'Barely touches or allows shimstock slip (no premature shock).'
                      : 'Equal simultaneous centric marks once teeth depress ~28 µm.'}
                  </p>
                </div>
              </div>
            </div>
            <p className="text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
              Shallow cusp angles, wide central fossa, and reduced occlusal table width protect crestal peri-implant bone.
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
