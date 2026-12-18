import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ThreeViewport, ThreeSceneContext } from '../components/ThreeViewport';
import { SandboxCard } from '../components/SandboxCard';
import { InteractiveQuizDeck } from '../components/InteractiveQuizDeck';
import { LectureLayout } from '../components/LectureLayout';
import { LECTURES_CATALOG } from '../data/lecturesCatalog';
import { LectureModuleProps, QuizQuestion } from '../types/lecture';

const META = LECTURES_CATALOG[8]; // lec-20

const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'l20-q1',
    prompt: 'Which abutment teeth are typically prioritized as ideal pillars for a mandibular tooth-supported overdenture?',
    options: [
      { id: 'a', text: 'Mandibular central incisors' },
      { id: 'b', text: 'Mandibular canines' },
      { id: 'c', text: 'Mandibular third molars' },
      { id: 'd', text: 'Maxillary lateral incisors exclusively' },
    ],
    correctOptionId: 'b',
    explanation:
      'Mandibular canines are ideal overdenture abutments due to long roots, strong periodontal surface area, strategic arch corner position, and critical preservation of anterior ridge height.',
    sourceRef: 'pros 20.pdf · Abutment Selection & Position',
  },
  {
    id: 'l20-q2',
    prompt: 'In an overdenture abutment receiving a short cast coping after endodontic therapy, what dome height is typical?',
    options: [
      { id: 'a', text: '0.2 mm flush' },
      { id: 'b', text: '2–3 mm dome height above gingiva with a short dowel post' },
      { id: 'c', text: '8–10 mm tall post without coping' },
      { id: 'd', text: '2 mm below alveolar crestal bone' },
    ],
    correctOptionId: 'b',
    explanation:
      'A short cast coping has a 2–3 mm rounded dome plus a short intraradicular post (whereas a long coping on a vital tooth spans 5–8 mm, and submerged vital roots are sectioned 2 mm below bone).',
    sourceRef: 'pros 20.pdf · Abutment Preparation Methods',
  },
  {
    id: 'l20-q3',
    prompt: 'Why is a "facially & proximally open" or "circumdentally open" overdenture base sometimes used around tooth abutments?',
    options: [
      { id: 'a', text: 'Leaving marginal periodontium uncovered lowers gingival sulcus temperature and reduces plaque-induced inflammation' },
      { id: 'b', text: 'To trap food debris tightly against the cementoenamel junction' },
      { id: 'c', text: 'To eliminate the need for fluoride or chlorhexidine hygiene' },
      { id: 'd', text: 'To convert the prosthesis into a fixed bridge' },
    ],
    correctOptionId: 'a',
    explanation:
      'Uncovering the marginal gingiva decreases sulcus temperature, promotes salivary self-cleansing, and lowers periodontal inflammation compared to fully closed coverage.',
    sourceRef: 'pros 20.pdf · Denture Base Designs',
  },
  {
    id: 'l20-q4',
    prompt: 'What is the recommended minimum inter-implant spacing when placing a connecting bar for an implant-supported overdenture?',
    options: [
      { id: 'a', text: '2–3 mm' },
      { id: 'b', text: '8–10 mm' },
      { id: 'c', text: '20–25 mm' },
      { id: 'd', text: 'Zero spacing (touching fixtures)' },
    ],
    correctOptionId: 'b',
    explanation:
      'At least 8–10 mm between implants is needed to accommodate the bar clip length and permit adequate oral hygiene access.',
    sourceRef: 'pros 20.pdf · Implant-Supported Overdenture',
  },
];

const PREP_METHODS = [
  { id: 1, name: '1. Simple Tooth Reduction', detail: 'Reshape vital crown height/contour slightly, polish & apply fluoride; no coping or RCT.' },
  { id: 2, name: '2. Reduction + Cast Coping (Vital)', detail: 'Vital crown reduced and covered by thin cast metal dome coping (requires zero endo).' },
  { id: 3, name: '3. Endo + Amalgam Plug', detail: 'Root reduced 1–2 mm above gingiva after RCT; access sealed with amalgam/composite dome.' },
  { id: 4, name: '4. Endo + Short Cast Coping (2–3 mm)', detail: 'Dome coping 2–3 mm high with short post (long vital coping variant = 5–8 mm).' },
  { id: 5, name: '5. Endo + Cast Coping + Attachment', detail: 'Long intraradicular dowel post with cast coping carrying male stud/bar attachment; 2 attachments sufficient.' },
  { id: 6, name: '6. Endo + Prefabricated Element', detail: 'Direct prefabricated Dalbo-Rotex / screw retentive post cemented into canal (higher caries/root-fracture risk).' },
  { id: 7, name: 'Submerged Vital Root', detail: 'Decoronated 2 mm below crestal bone and covered completely by mucoperiosteal flap for pure bone preservation.' },
  { id: 8, name: 'Telescopic Crown', detail: 'Primary inner metal coping on vital abutment + secondary telescopic crown inside overdenture.' },
];

export default function Lec20Overdentures({ isDark, onCompleteQuiz }: LectureModuleProps) {
  // 3D Sandbox 1: 6 Abutment Prep Gallery + Submerged + Telescopic
  const [prepId, setPrepId] = useState(4);

  const sb1Ref = useRef({ prepId });
  const sb1ReqRef = useRef<(() => void) | null>(null);
  useEffect(() => {
    sb1Ref.current = { prepId };
    sb1ReqRef.current?.();
  }, [prepId]);

  // 3D Sandbox 2: Denture Base Gingival Clearance
  const [baseDesign, setBaseDesign] = useState<'closed' | 'circum' | 'facial-open'>('facial-open');

  const sb2Ref = useRef({ baseDesign });
  const sb2ReqRef = useRef<(() => void) | null>(null);
  useEffect(() => {
    sb2Ref.current = { baseDesign };
    sb2ReqRef.current?.();
  }, [baseDesign]);

  // 2D Sandboxes
  const [implantArch, setImplantArch] = useState<'mandible' | 'maxilla'>('mandible');
  const [supportMode, setSupportMode] = useState<'tissue' | 'implant'>('tissue');
  const [implantGapMm, setImplantGapMm] = useState(11);
  const [boneSupportMm, setBoneSupportMm] = useState(6);
  const [hygieneStep, setHygieneStep] = useState<'chx-soak' | 'fluoride' | 'brush'>('chx-soak');

  // --- 3D SANDBOX 1: Overdenture Abutment Preps ---
  const initSandbox1 = (ctx: ThreeSceneContext) => {
    sb1ReqRef.current = ctx.requestRender;

    const boneMat = new THREE.MeshStandardMaterial({ color: 0xe6dbc4, roughness: 0.65, transparent: true, opacity: 0.7 });
    const gingivaMat = new THREE.MeshStandardMaterial({ color: 0xd97a89, roughness: 0.48, transparent: true, opacity: 0.85 });
    const dentinMat = new THREE.MeshStandardMaterial({ color: 0xf4ecd4, roughness: 0.35 });
    const metalMat = new THREE.MeshStandardMaterial({ color: 0xc9a24b, roughness: 0.22, metalness: 0.85 });
    const amalgamMat = new THREE.MeshStandardMaterial({ color: 0x7e8794, roughness: 0.3, metalness: 0.75 });
    const gpMat = new THREE.MeshStandardMaterial({ color: 0xe06050, roughness: 0.4 });

    const bone = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.0, 1.5), boneMat);
    bone.position.y = -0.75;

    const gingiva = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.3, 1.55), gingivaMat);
    gingiva.position.y = -0.1;

    const root = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.14, 1.15, 22), dentinMat);
    root.position.y = -0.65;

    const gpFill = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.03, 0.9, 14), gpMat);
    gpFill.position.y = -0.7;

    const tallCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.28, 0.68, 22), dentinMat);
    tallCrown.position.y = 0.22;

    const castCoping = new THREE.Mesh(new THREE.SphereGeometry(0.3, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.55), metalMat);
    castCoping.position.y = 0.02;

    const amalgamPlug = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.14, 0.14, 18), amalgamMat);
    amalgamPlug.position.y = 0.12;

    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.05, 0.68, 16), metalMat);
    post.position.y = -0.35;

    const ballAtt = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 16), metalMat);
    ballAtt.position.y = 0.38;

    ctx.root.add(bone, gingiva, root, gpFill, tallCrown, castCoping, amalgamPlug, post, ballAtt);
    ctx.root.userData = { gingiva, tallCrown, castCoping, amalgamPlug, post, ballAtt, gpFill };
  };

  const frameSandbox1 = (_dt: number, _elapsed: number, ctx: ThreeSceneContext) => {
    const ud = ctx.root.userData;
    if (!ud.castCoping) return false;

    const p = sb1Ref.current.prepId;

    ud.tallCrown.visible = p === 1 || p === 2 || p === 8;
    ud.tallCrown.scale.y = p === 1 ? 1.0 : 0.78;
    ud.castCoping.visible = p === 2 || p === 4 || p === 5 || p === 8;
    ud.castCoping.position.y = p === 2 || p === 8 ? 0.38 : 0.04;
    ud.amalgamPlug.visible = p === 3;
    ud.gpFill.visible = p >= 3 && p <= 6;
    ud.post.visible = p >= 4 && p <= 6;
    ud.post.scale.y = p === 5 || p === 6 ? 1.15 : 0.55;
    ud.ballAtt.visible = p === 5 || p === 6;

    // Submerged vital root (p === 7) hides supragingival parts and pulls gingiva smoothly over crest
    ud.gingiva.position.y = p === 7 ? 0.06 : -0.1;
    if (p === 7) {
      ud.tallCrown.visible = false;
      ud.castCoping.visible = false;
    }

    return false;
  };

  // --- 3D SANDBOX 2: Base Design & Gingival Margin ---
  const initSandbox2 = (ctx: ThreeSceneContext) => {
    sb2ReqRef.current = ctx.requestRender;

    const gingivaMat = new THREE.MeshStandardMaterial({ color: 0xd97a89, roughness: 0.45 });
    const abutmentMat = new THREE.MeshStandardMaterial({ color: 0xc9a24b, roughness: 0.25, metalness: 0.8 });
    const acrylicMat = new THREE.MeshStandardMaterial({ color: 0xe6889e, roughness: 0.25, transparent: true, opacity: 0.88 });
    const toothMat = new THREE.MeshStandardMaterial({ color: 0xfbf8ee, roughness: 0.2 });

    const ridge = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.65, 1.3), gingivaMat);
    ridge.position.y = -0.55;

    // Canine abutment dome
    const canineDome = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.4, 18), abutmentMat);
    canineDome.position.set(0, -0.05, 0);

    // Denture saddles left and right of abutment
    const saddleL = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.42, 1.25), acrylicMat);
    saddleL.position.set(-0.92, -0.02, 0);
    const saddleR = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.42, 1.25), acrylicMat);
    saddleR.position.set(0.92, -0.02, 0);

    const centralBridge = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.26, 0.72), acrylicMat);
    centralBridge.position.set(0, 0.16, 0);

    const facialWall = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.36, 0.18), acrylicMat);
    facialWall.position.set(0, -0.05, 0.54);

    const lingualWall = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.36, 0.18), acrylicMat);
    lingualWall.position.set(0, -0.05, -0.54);

    const overTooth = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.45, 0.42), toothMat);
    overTooth.position.set(0, 0.46, 0);

    ctx.root.add(ridge, canineDome, saddleL, saddleR, centralBridge, facialWall, lingualWall, overTooth);
    ctx.root.userData = { facialWall, lingualWall, centralBridge };
  };

  const frameSandbox2 = (_dt: number, _elapsed: number, ctx: ThreeSceneContext) => {
    const ud = ctx.root.userData;
    if (!ud.facialWall) return false;

    const bd = sb2Ref.current.baseDesign;
    ud.facialWall.visible = bd === 'closed';
    ud.lingualWall.visible = bd === 'closed';
    ud.centralBridge.scale.z = bd === 'circum' ? 0.85 : 1.0;

    return false;
  };

  const activePrep = PREP_METHODS.find((m) => m.id === prepId) ?? PREP_METHODS[0];
  const recommendedCount =
    implantArch === 'mandible'
      ? supportMode === 'tissue'
        ? '2–4 implants (Implant-retained, Tissue-borne)'
        : '4 implants (Implant-retained, Implant-borne)'
      : supportMode === 'tissue'
      ? '3–4 implants (Implant-retained, Tissue-borne)'
      : '6–8 implants (Implant-retained, Implant-borne)';

  return (
    <LectureLayout
      meta={META}
      sandboxes3D={
        <>
          <ThreeViewport
            title="1. Overdenture Abutment Preparation Gallery"
            subtitle="Inspect all 6 abutment preparation methods plus Submerged Vital Roots and Telescopic Crowns."
            isDark={isDark}
            cameraPosition={[2.4, 1.2, 3.4]}
            cameraTarget={[0, -0.1, 0]}
            legend={[
              { label: 'Cast Coping / Post', color: '#C9A24B' },
              { label: 'Dentin / Vital Tooth', color: '#F4ECD4' },
              { label: 'Gutta-Percha Fill', color: '#E06050' },
            ]}
            onInit={initSandbox1}
            onFrame={frameSandbox1}
          >
            <div className="grid grid-cols-4 gap-1">
              {PREP_METHODS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setPrepId(m.id)}
                  className={`min-h-[34px] px-1.5 rounded-lg text-[11px] font-semibold cursor-pointer ${
                    prepId === m.id
                      ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#060F26]'
                      : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132552] dark:text-[#FAF8F3]'
                  }`}
                >
                  {m.id <= 6 ? `Type ${m.id}` : m.id === 7 ? 'Submerged' : 'Telescopic'}
                </button>
              ))}
            </div>
            <p className="text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
              <strong>{activePrep.name}:</strong> {activePrep.detail}
            </p>
          </ThreeViewport>

          <ThreeViewport
            title="2. Gingival-Cleared Overdenture Base Design Lab"
            subtitle="Switch between Closed, Circumdentally Open, and Facially & Proximally Open base flanges."
            isDark={isDark}
            cameraPosition={[1.9, 1.5, 3.3]}
            cameraTarget={[0, 0, 0]}
            onInit={initSandbox2}
            onFrame={frameSandbox2}
          >
            <div className="flex gap-1.5">
              {(
                [
                  ['closed', 'Closed Base'],
                  ['circum', 'Circumdentally Open'],
                  ['facial-open', 'Facially & Proximally Open'],
                ] as const
              ).map(([bd, lbl]) => (
                <button
                  key={bd}
                  type="button"
                  onClick={() => setBaseDesign(bd)}
                  className={`flex-1 min-h-[38px] px-2 rounded-lg text-[11px] font-semibold cursor-pointer ${
                    baseDesign === bd
                      ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#060F26]'
                      : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132552] dark:text-[#FAF8F3]'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
            <p className="text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
              Uncovering the marginal gingiva (Circumdentally or Facially/Proximally Open) lowers gingival sulcus temperature and prevents plaque-trap inflammation.
            </p>
          </ThreeViewport>
        </>
      }
      sandboxes2D={
        <>
          <SandboxCard
            title="1. Implant Overdenture Arch & Bar Spacing Planner"
            subtitle="Configure arch, support mode, and inter-implant distance to validate bar/attachment feasibility."
          >
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <div className="flex gap-1">
                  {(['mandible', 'maxilla'] as const).map((a) => (
                    <button
                      key={a}
                      type="button"
                      onClick={() => setImplantArch(a)}
                      className={`flex-1 min-h-[36px] rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                        implantArch === a ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#060F26]' : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132552] dark:text-[#FAF8F3]'
                      }`}
                    >
                      {a}
                    </button>
                  ))}
                </div>
                <div className="flex gap-1">
                  {(['tissue', 'implant'] as const).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSupportMode(s)}
                      className={`flex-1 min-h-[36px] rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                        supportMode === s ? 'bg-[#C9A24B] text-[#060F26]' : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132552] dark:text-[#FAF8F3]'
                      }`}
                    >
                      {s}-Borne
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="flex justify-between text-xs font-semibold mb-1">
                  <span>Inter-Implant Spacing (for Bar)</span>
                  <span className="font-mono-tabular">{implantGapMm} mm</span>
                </label>
                <input type="range" min={4} max={20} value={implantGapMm} onChange={(e) => setImplantGapMm(Number(e.target.value))} className="w-full pd-slider" />
              </div>
              <div className="p-3 rounded-xl bg-[#FAF8F3] dark:bg-[#0A1635] border border-[#E6E8EC] dark:border-[#C9A24B]/20 text-xs space-y-1">
                <div className="font-bold text-[#1B3A8C] dark:text-[#D8B259]">{recommendedCount}</div>
                <p className={implantGapMm >= 8 ? 'text-emerald-700 dark:text-emerald-300 font-semibold' : 'text-rose-700 dark:text-rose-300 font-semibold'}>
                  {implantGapMm >= 8
                    ? `Bar Spacing OK (${implantGapMm} mm ≥ 8–10 mm minimum for clip & hygiene).`
                    : `Insufficient Bar Space (${implantGapMm} mm < 8–10 mm) — use solitary stud/magnet/O-ring attachments instead.`}
                </p>
              </div>
            </div>
            <p className="text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
              Implant overdentures improve retention/stability while using fewer fixtures than fixed full-arch bridges.
            </p>
          </SandboxCard>

          <SandboxCard
            title="2. Periodontal & Canine Abutment Geometry Scorer"
            subtitle="Evaluate residual alveolar bone support (5–7 mm threshold) and arch distribution."
          >
            <div className="space-y-3">
              <div>
                <label className="flex justify-between text-xs font-semibold mb-1">
                  <span>Remaining Alveolar Bone Around Abutment</span>
                  <span className="font-mono-tabular">{boneSupportMm} mm</span>
                </label>
                <input type="range" min={2} max={12} value={boneSupportMm} onChange={(e) => setBoneSupportMm(Number(e.target.value))} className="w-full pd-slider" />
              </div>
              <div className="p-3.5 rounded-xl bg-[#FAF8F3] dark:bg-[#0A1635] border border-[#E6E8EC] dark:border-[#C9A24B]/20 text-xs space-y-1">
                <div className="font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
                  Candidacy:{' '}
                  <span className={boneSupportMm >= 5 ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300'}>
                    {boneSupportMm >= 5 ? 'Favorable (Meets 5–7 mm bone support guideline)' : 'Guarded (< 5 mm support — shorten crown-root ratio)'}
                  </span>
                </div>
                <p className="text-[#3C4D70] dark:text-[#B9C4DC]">
                  <strong>Ideal Distribution:</strong> 1–2 teeth per quadrant forming rectangular (4-point) or tripod geometry; mandibular canines prioritized.
                </p>
              </div>
            </div>
            <p className="text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
              Reducing clinical crown height shifts the fulcrum apically and decreases torque on periodontally compromised roots.
            </p>
          </SandboxCard>

          <SandboxCard
            title="3. Overdenture Base Design vs Gingival Inflammation"
            subtitle="Compare periodontal stress across fully closed vs open gingival-margin designs."
          >
            <div className="space-y-2.5 text-xs">
              {[
                { name: 'Closed Acrylic Base', temp: 'Higher Sulcus Temp', plaque: 'Plaque-retentive unless impeccable hygiene' },
                { name: 'Circumdentally Open', temp: 'Cooler Sulcus', plaque: '360° collar clearance around abutment neck' },
                { name: 'Facially & Proximally Open', temp: 'Optimal Saliva Flow', plaque: 'Lowest inflammation; avoids delicate facial mucosa pressure' },
              ].map((row) => (
                <div key={row.name} className="p-2.5 rounded-xl bg-[#FAF8F3] dark:bg-[#0A1635] border border-[#E6E8EC] dark:border-[#C9A24B]/20 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <strong className="text-[#0B1F4D] dark:text-[#FAF8F3]">{row.name}</strong>
                  <span className="font-mono-tabular text-[#1B3A8C] dark:text-[#D8B259]">{row.temp}</span>
                  <span className="text-[#3C4D70] dark:text-[#B9C4DC]">{row.plaque}</span>
                </div>
              ))}
            </div>
            <p className="text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
              Metal bearing record bases avoid fragile acrylic fractures around copings.
            </p>
          </SandboxCard>

          <SandboxCard
            title="4. Abutment Caries & Chemical Hygiene Protocol"
            subtitle="Inspect the evidence-backed chlorhexidine and fluoride regimen from pros 20.pdf."
          >
            <div className="space-y-3">
              <div className="flex gap-1.5">
                {(
                  [
                    ['chx-soak', '0.2% CHX Soak'],
                    ['fluoride', '0.025% Fluoride'],
                    ['brush', '0.1–0.2% CHX Gel'],
                  ] as const
                ).map(([k, lbl]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setHygieneStep(k)}
                    className={`flex-1 min-h-[38px] px-2 rounded-lg text-xs font-semibold cursor-pointer ${
                      hygieneStep === k ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#060F26]' : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132552] dark:text-[#FAF8F3]'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
              <div className="p-3.5 rounded-xl bg-[#FAF8F3] dark:bg-[#0A1635] border border-[#E6E8EC] dark:border-[#C9A24B]/20 text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
                {hygieneStep === 'chx-soak' && 'Immerse overdenture in 0.2% chlorhexidine solution for 10–15 minutes to disinfect attachment housings and acrylic recesses.'}
                {hygieneStep === 'fluoride' && 'Daily 0.025% fluoride mouthrinse or topical fluoride gel inside denture coping wells prevents recurrent root caries on exposed dentin.'}
                {hygieneStep === 'brush' && 'Apply 0.1–0.2% chlorhexidine rinse/gel around abutments, remove denture nocturnally, and maintain strict recall intervals.'}
              </div>
            </div>
            <p className="text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
              Root caries and periodontal breakdown are the primary long-term failure modes of tooth-supported overdentures.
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
