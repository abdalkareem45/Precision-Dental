import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ThreeViewport, ThreeSceneContext } from '../components/ThreeViewport';
import { SandboxCard } from '../components/SandboxCard';
import { InteractiveQuizDeck } from '../components/InteractiveQuizDeck';
import { LectureLayout } from '../components/LectureLayout';
import { LECTURES_CATALOG } from '../data/lecturesCatalog';
import { LectureModuleProps, QuizQuestion } from '../types/lecture';

const META = LECTURES_CATALOG[9]; // lec-21

const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'l21-q1',
    prompt: 'When is a non-rigid (resilient) overdenture attachment specifically indicated over a rigid attachment?',
    options: [
      { id: 'a', text: 'When abutment teeth have optimal bone support and a rigid cantilever bar is desired' },
      { id: 'b', text: 'When root dowel length is short or unfavorable abutment geometry requires stress-breaking vertical/rotational relief onto the residual ridge' },
      { id: 'c', text: 'Whenever implants are placed ≥ 10 mm apart with ideal parallelism' },
      { id: 'd', text: 'To prevent any denture movement under mastication' },
    ],
    correctOptionId: 'b',
    explanation:
      'Non-rigid (resilient) attachments permit vertical compression and rotation via a spacer, reducing destructive torque on weak or short-dowel abutments while sharing load with the ridge.',
    sourceRef: 'pros 21.pdf · Rigid vs Non-Rigid Attachments',
  },
  {
    id: 'l21-q2',
    prompt: 'How does the Zest Anchor attachment differ mechanically from extraradicular stud attachments like Ceka or Dalbo?',
    options: [
      { id: 'a', text: 'Zest Anchor is intraradicular (female sleeve cemented inside the root canal, flexible nylon male in the denture), requiring no casting and tolerating non-parallel roots' },
      { id: 'b', text: 'Zest Anchor uses a cast rigid U-shaped Dolder bar' },
      { id: 'c', text: 'Zest Anchor relies strictly on cobalt-samarium magnets' },
      { id: 'd', text: 'Zest Anchor extends 6 mm above the occlusal plane' },
    ],
    correctOptionId: 'a',
    explanation:
      'Zest Anchor places the female housing within the prepared root canal (intraradicular), lowering the leverage fulcrum apically and tolerating root divergence.',
    sourceRef: 'pros 21.pdf · Stud Attachments (Intraradicular)',
  },
  {
    id: 'l21-q3',
    prompt: 'Which bar attachment pair correctly distinguishes a rigid BAR UNIT from a rotational BAR JOINT?',
    options: [
      { id: 'a', text: 'Bar Unit: Dolder parallel-wall (+ Schubiger); Bar Joint: Hader bar, Ackerman clip, or Dolder egg-shaped bar with spacer' },
      { id: 'b', text: 'Bar Unit: Hader plastic bar; Bar Joint: Parallel-wall rigid bar' },
      { id: 'c', text: 'Both Dolder parallel-wall and egg-shaped bars prohibit rotation' },
      { id: 'd', text: 'Schubiger screw is a magnetic keeper system' },
    ],
    correctOptionId: 'a',
    explanation:
      'Rigid bar units (parallel-walled Dolder + Schubiger for divergent posts) distribute load strictly to abutments; rotational bar joints (Hader, Ackerman round bar, egg-shaped Dolder with spacer) allow hinge rotation.',
    sourceRef: 'pros 21.pdf · Bar Units vs Bar Joints',
  },
  {
    id: 'l21-q4',
    prompt: 'What alloy is typically used for the root/implant keeper in an overdenture magnetic attachment?',
    options: [
      { id: 'a', text: 'Pure acrylic PMMA' },
      { id: 'b', text: 'Palladium-Cobalt-Nickel ferromagnetic keeper paired with a Cobalt-Samarium magnet in the denture' },
      { id: 'c', text: 'Pure zinc oxide eugenol cement' },
      { id: 'd', text: 'Soft nylon O-ring polymer' },
    ],
    correctOptionId: 'b',
    explanation:
      'A Cobalt-Samarium magnet embedded in the denture base attracts a ferromagnetic Palladium-Cobalt-Nickel keeper cemented into the root or screwed onto the implant.',
    sourceRef: 'pros 21.pdf · Magnetic Attachments',
  },
];

export default function Lec21Attachments({ isDark, onCompleteQuiz }: LectureModuleProps) {
  // 3D Sandbox 1: Stud / Magnet / O-Ring Lab
  const [studType, setStudType] = useState<'zest' | 'ceka' | 'dalbo' | 'magnet' | 'oring'>('dalbo');
  const [seatingPct, setSeatingPct] = useState(65); // 0 separated .. 100 engaged

  const sb1Ref = useRef({ studType, seatingPct });
  const sb1ReqRef = useRef<(() => void) | null>(null);
  useEffect(() => {
    sb1Ref.current = { studType, seatingPct };
    sb1ReqRef.current?.();
  }, [studType, seatingPct]);

  // 3D Sandbox 2: Bar Unit vs Bar Joint Biomechanics
  const [barType, setBarType] = useState<'dolder-unit' | 'hader-joint' | 'ackerman' | 'dolder-egg'>('hader-joint');
  const [posteriorBite, setPosteriorBite] = useState(40); // 0..100% load

  const sb2Ref = useRef({ barType, posteriorBite });
  const sb2ReqRef = useRef<(() => void) | null>(null);
  useEffect(() => {
    sb2Ref.current = { barType, posteriorBite };
    sb2ReqRef.current?.();
  }, [barType, posteriorBite]);

  // 2D Sandboxes
  const [rigidityMode, setRigidityMode] = useState<'rigid' | 'non-rigid'>('non-rigid');
  const [interocclusalSpace, setInterocclusalSpace] = useState(8); // mm
  const [parallelismOk, setParallelismOk] = useState(false);
  const [retMech, setRetMech] = useState<'spring' | 'friction' | 'magnetic'>('spring');
  const [maintIssue, setMaintIssue] = useState<'clip-wear' | 'magnet-corr' | 'oring-tear'>('clip-wear');

  // --- 3D SANDBOX 1: Stud, Magnet & O-Ring Lab ---
  const initSandbox1 = (ctx: ThreeSceneContext) => {
    sb1ReqRef.current = ctx.requestRender;

    const rootMat = new THREE.MeshStandardMaterial({ color: 0xf0e6ce, roughness: 0.45, transparent: true, opacity: 0.72 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xc9a24b, roughness: 0.22, metalness: 0.85 });
    const tiMat = new THREE.MeshStandardMaterial({ color: 0x9aa6b8, roughness: 0.25, metalness: 0.85 });
    const nylonMat = new THREE.MeshStandardMaterial({ color: 0x1b3a8c, roughness: 0.35 });
    const dentureMat = new THREE.MeshStandardMaterial({ color: 0xe6889e, roughness: 0.25, transparent: true, opacity: 0.72 });

    const rootBody = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.22, 1.15, 22), rootMat);
    rootBody.position.y = -0.68;

    // Lower patrix/keeper component on root
    const lowerPart = new THREE.Group();
    const copingPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.12, 22), goldMat);
    copingPlate.position.y = -0.05;
    const ballHead = new THREE.Mesh(new THREE.SphereGeometry(0.2, 18, 18), goldMat);
    ballHead.position.y = 0.2;
    const flatKeeper = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.14, 20), tiMat);
    flatKeeper.position.y = 0.06;
    const zestWell = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.14, 0.65, 18), goldMat);
    zestWell.position.y = -0.35;
    lowerPart.add(copingPlate, ballHead, flatKeeper, zestWell);

    // Upper matrix/housing component inside denture
    const upperAssembly = new THREE.Group();
    const dentureCap = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.42, 1.2), dentureMat);
    dentureCap.position.y = 0.5;
    const nylonSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.55, 16), nylonMat);
    nylonSleeve.position.y = 0.12;
    const metalHousing = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.3, 20), tiMat);
    metalHousing.position.y = 0.24;
    const oRing = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.055, 12, 24), nylonMat);
    oRing.rotation.x = Math.PI / 2;
    oRing.position.y = 0.18;

    upperAssembly.add(dentureCap, nylonSleeve, metalHousing, oRing);

    ctx.root.add(rootBody, lowerPart, upperAssembly);
    ctx.root.userData = {
      ballHead,
      flatKeeper,
      zestWell,
      upperAssembly,
      nylonSleeve,
      metalHousing,
      oRing,
      curY: 0.4,
    };
  };

  const frameSandbox1 = (dt: number, _elapsed: number, ctx: ThreeSceneContext) => {
    const ud = ctx.root.userData;
    if (!ud.upperAssembly) return false;

    const { studType: st, seatingPct: sp } = sb1Ref.current;
    const targetY = (1 - sp / 100) * 0.9;
    ud.curY = THREE.MathUtils.damp(ud.curY, targetY, 8, dt);
    ud.upperAssembly.position.y = ud.curY;

    ud.zestWell.visible = st === 'zest';
    ud.nylonSleeve.visible = st === 'zest';
    ud.ballHead.visible = st === 'dalbo' || st === 'ceka' || st === 'oring';
    ud.flatKeeper.visible = st === 'magnet';
    ud.oRing.visible = st === 'oring';
    ud.metalHousing.visible = st !== 'zest';

    return Math.abs(ud.curY - targetY) > 0.003;
  };

  // --- 3D SANDBOX 2: Bar Unit vs Bar Joint ---
  const initSandbox2 = (ctx: ThreeSceneContext) => {
    sb2ReqRef.current = ctx.requestRender;

    const metalMat = new THREE.MeshStandardMaterial({ color: 0xc9a24b, roughness: 0.22, metalness: 0.85 });
    const plasticMat = new THREE.MeshStandardMaterial({ color: 0x1b3a8c, roughness: 0.35 });
    const dentureMat = new THREE.MeshStandardMaterial({ color: 0xe6889e, roughness: 0.26, transparent: true, opacity: 0.72 });

    // Two canine/implant pillars
    const pillarL = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 1.0, 18), metalMat);
    pillarL.position.set(-1.1, -0.45, 0);
    const pillarR = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 1.0, 18), metalMat);
    pillarR.position.set(1.1, -0.45, 0);

    // Parallel-wall rigid bar vs round/egg rotational bar
    const rigidBar = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.28, 0.18), metalMat);
    rigidBar.position.set(0, 0.02, 0);

    const roundBar = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 2.2, 18), metalMat);
    roundBar.rotation.z = Math.PI / 2;
    roundBar.position.set(0, 0.02, 0);

    // Denture overbar pivot assembly (rotates around X axis if bar joint!)
    const overPivot = new THREE.Group();
    overPivot.position.set(0, 0.02, 0);

    const clip = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.22, 0.28), plasticMat);
    clip.position.set(0, 0.14, 0);

    const dentureSaddle = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.38, 1.55), dentureMat);
    dentureSaddle.position.set(0, 0.32, 0.45);

    overPivot.add(clip, dentureSaddle);
    ctx.root.add(pillarL, pillarR, rigidBar, roundBar, overPivot);

    ctx.root.userData = { rigidBar, roundBar, overPivot, curPitch: 0 };
  };

  const frameSandbox2 = (dt: number, _elapsed: number, ctx: ThreeSceneContext) => {
    const ud = ctx.root.userData;
    if (!ud.overPivot) return false;

    const { barType: bt, posteriorBite: pb } = sb2Ref.current;
    const isJoint = bt !== 'dolder-unit';

    ud.rigidBar.visible = bt === 'dolder-unit';
    ud.roundBar.visible = isJoint;

    // Bar joints rotate posteriorly around the bar axis; Bar unit stays rigid!
    const targetPitch = isJoint ? (pb / 100) * 0.24 : 0;
    ud.curPitch = THREE.MathUtils.damp(ud.curPitch, targetPitch, 8, dt);
    ud.overPivot.rotation.x = ud.curPitch;

    return Math.abs(ud.curPitch - targetPitch) > 0.002;
  };

  const recommendedAttachment =
    interocclusalSpace < 6
      ? 'Low-profile Zest Anchor or Magnet (minimal vertical height needed)'
      : !parallelismOk
      ? 'Zest Anchor / Magnet / Dolder + Schubiger (tolerates divergent abutments)'
      : 'Dalbo, Ceka, O-Ring, or Hader Bar Joint (excellent retention & controlled resilience)';

  return (
    <LectureLayout
      meta={META}
      sandboxes3D={
        <>
          <ThreeViewport
            title="1. Stud, Magnet & O-Ring Attachment Mechanics Lab"
            subtitle="Switch solitary attachment types and slide seating engagement from separated to snapped-in."
            isDark={isDark}
            cameraPosition={[2.0, 1.1, 3.2]}
            cameraTarget={[0, 0, 0]}
            legend={[
              { label: 'Gold Patrix / Coping', color: '#C9A24B' },
              { label: 'Nylon / O-Ring Matrix', color: '#1B3A8C' },
            ]}
            onInit={initSandbox1}
            onFrame={frameSandbox1}
          >
            <div className="space-y-2.5">
              <div className="flex flex-wrap gap-1">
                {(
                  [
                    ['zest', 'Zest Anchor'],
                    ['ceka', 'Ceka Revax'],
                    ['dalbo', 'Dalbo'],
                    ['magnet', 'Co-Sm Magnet'],
                    ['oring', 'O-Ring'],
                  ] as const
                ).map(([st, lbl]) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStudType(st)}
                    className={`flex-1 min-h-[34px] px-2 rounded-lg text-[11px] font-semibold cursor-pointer ${
                      studType === st ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#060F26]' : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132552] dark:text-[#FAF8F3]'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
              <div>
                <label className="flex justify-between text-xs font-semibold mb-1">
                  <span>Prosthesis Seating Engagement</span>
                  <span className="font-mono-tabular">{seatingPct}%</span>
                </label>
                <input type="range" min={0} max={100} value={seatingPct} onChange={(e) => setSeatingPct(Number(e.target.value))} className="w-full pd-slider" />
              </div>
            </div>
            <p className="text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
              {studType === 'zest' && 'Zest Anchor: Intraradicular female sleeve inside root lowers leverage point and forgives non-parallel roots.'}
              {studType === 'ceka' && 'Ceka Revax: Extraradicular 4-split vertical male patrix provides adjustable spring-friction retention.'}
              {studType === 'dalbo' && 'Dalbo: Available in rigid or resilient spacer configurations with rounded ball-and-socket stress relief.'}
              {studType === 'magnet' && 'Magnet: Cobalt-Samarium magnet attracts Pd-Co-Ni keeper; zero lateral torque transmitted to weak roots.'}
              {studType === 'oring' && 'O-Ring: Replaceable doughnut elastomer hugs grooved post neck for economical shock-absorbing retention.'}
            </p>
          </ThreeViewport>

          <ThreeViewport
            title="2. Rigid Bar Unit vs Rotational Bar Joint Biomechanics Lab"
            subtitle="Apply posterior biting load to see rigid Dolder Bar Unit locking vs rotational Hader/Ackerman/Egg Bar Joint hinge motion."
            isDark={isDark}
            cameraPosition={[2.6, 1.4, 3.6]}
            cameraTarget={[0, 0.1, 0.2]}
            onInit={initSandbox2}
            onFrame={frameSandbox2}
          >
            <div className="space-y-2.5">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1">
                {(
                  [
                    ['dolder-unit', 'Dolder Unit (Rigid)'],
                    ['hader-joint', 'Hader Bar Joint'],
                    ['ackerman', 'Ackerman Clip'],
                    ['dolder-egg', 'Dolder Egg Joint'],
                  ] as const
                ).map(([bt, lbl]) => (
                  <button
                    key={bt}
                    type="button"
                    onClick={() => setBarType(bt)}
                    className={`min-h-[34px] px-1.5 rounded-lg text-[11px] font-semibold cursor-pointer ${
                      barType === bt ? 'bg-[#C9A24B] text-[#060F26]' : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132552] dark:text-[#FAF8F3]'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
              <div>
                <label className="flex justify-between text-xs font-semibold mb-1">
                  <span>Posterior Saddle Bite Load</span>
                  <span className="font-mono-tabular">{posteriorBite}%</span>
                </label>
                <input type="range" min={0} max={100} value={posteriorBite} onChange={(e) => setPosteriorBite(Number(e.target.value))} className="w-full pd-slider" />
              </div>
            </div>
            <p className="text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
              {barType === 'dolder-unit'
                ? 'Parallel-wall Dolder Bar Unit (+ Schubiger screw for divergent roots): Rigid friction fit transfers forces strictly to abutments.'
                : 'Bar Joint (with relief spacer): Permits hinge rotation under posterior mastication, sharing load gently with residual ridge mucosa.'}
            </p>
          </ThreeViewport>
        </>
      }
      sandboxes2D={
        <>
          <SandboxCard
            title="1. Rigid vs Non-Rigid Load Distribution Simulator"
            subtitle="Compare stress transfer between abutment teeth/roots and the edentulous mucosal ridge."
          >
            <div className="space-y-3">
              <div className="flex gap-2">
                {(['rigid', 'non-rigid'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRigidityMode(r)}
                    className={`flex-1 min-h-[38px] rounded-lg text-xs font-semibold uppercase cursor-pointer ${
                      rigidityMode === r ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#060F26]' : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132552] dark:text-[#FAF8F3]'
                    }`}
                  >
                    {r} Attachment
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-[#FAF8F3] dark:bg-[#0A1635] border border-[#E6E8EC] dark:border-[#C9A24B]/20">
                  <div className="text-[#3C4D70] dark:text-[#B9C4DC]">Abutment Torque Stress</div>
                  <div className="font-mono-tabular text-base font-extrabold text-[#1B3A8C] dark:text-[#5B8BFF] mt-0.5">
                    {rigidityMode === 'rigid' ? 'HIGH (85%)' : 'LOW (35%)'}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-[#FAF8F3] dark:bg-[#0A1635] border border-[#E6E8EC] dark:border-[#C9A24B]/20">
                  <div className="text-[#3C4D70] dark:text-[#B9C4DC]">Residual Ridge Stress</div>
                  <div className="font-mono-tabular text-base font-extrabold text-[#C9A24B] mt-0.5">
                    {rigidityMode === 'rigid' ? 'LOW (15%)' : 'MODERATE (65%)'}
                  </div>
                </div>
              </div>
            </div>
            <p className="text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
              Use non-rigid resilient attachments when abutment bone/dowel length is guarded or roots diverge.
            </p>
          </SandboxCard>

          <SandboxCard
            title="2. Attachment Selection Configurator"
            subtitle="Combine vertical interarch clearance and abutment parallelism to select compatible systems."
          >
            <div className="space-y-3">
              <div>
                <label className="flex justify-between text-xs font-semibold mb-1">
                  <span>Available Interarch Space</span>
                  <span className="font-mono-tabular">{interocclusalSpace} mm</span>
                </label>
                <input type="range" min={3} max={14} value={interocclusalSpace} onChange={(e) => setInterocclusalSpace(Number(e.target.value))} className="w-full pd-slider" />
              </div>
              <button
                type="button"
                onClick={() => setParallelismOk((v) => !v)}
                className={`w-full min-h-[38px] rounded-lg text-xs font-semibold cursor-pointer ${
                  parallelismOk ? 'bg-[#C9A24B] text-[#060F26]' : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132552] dark:text-[#FAF8F3]'
                }`}
              >
                {parallelismOk ? 'Abutment Paths: Parallel' : 'Abutment Paths: Divergent / Non-Parallel'}
              </button>
              <div className="p-3 rounded-xl bg-[#FAF8F3] dark:bg-[#0A1635] border border-[#E6E8EC] dark:border-[#C9A24B]/20 text-xs font-semibold text-[#1B3A8C] dark:text-[#D8B259]">
                {recommendedAttachment}
              </div>
            </div>
            <p className="text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
              Other pros 21.pdf factors: bone support, lip support, arch shape, cost, maintenance ease, and patient dexterity.
            </p>
          </SandboxCard>

          <SandboxCard
            title="3. Three Retentive Mechanism Profiles"
            subtitle="Explore Active Spring, Friction Fit, and Magnetic attachment biomechanics."
          >
            <div className="space-y-3">
              <div className="flex gap-1.5">
                {(
                  [
                    ['spring', 'Active Spring'],
                    ['friction', 'Friction Fit'],
                    ['magnetic', 'Magnetic'],
                  ] as const
                ).map(([k, lbl]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setRetMech(k)}
                    className={`flex-1 min-h-[38px] rounded-lg text-xs font-semibold cursor-pointer ${
                      retMech === k ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#060F26]' : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132552] dark:text-[#FAF8F3]'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
              <div className="p-3.5 rounded-xl bg-[#FAF8F3] dark:bg-[#0A1635] border border-[#E6E8EC] dark:border-[#C9A24B]/20 text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
                {retMech === 'spring' && 'Active Spring (e.g., Ceka split-pin / Dalbo lamellae): Slotted metal wings flex into an undercut groove and can be reactivated chairside.'}
                {retMech === 'friction' && 'Friction Fit (e.g., Dolder bar unit / Telescopic coping): Parallel metallic walls create high resistance against axial dislodgement.'}
                {retMech === 'magnetic' && 'Magnetic (Co-Sm + Pd-Co-Ni keeper): Constant attraction force regardless of insertion path; self-seating for arthritic elderly patients.'}
              </div>
            </div>
            <p className="text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
              Each attachment couples a Male (patrix on tooth/implant) with a Female (matrix inside denture base).
            </p>
          </SandboxCard>

          <SandboxCard
            title="4. Maintenance & Wear Troubleshooting"
            subtitle="Diagnose common matrix wear events and recall service actions."
          >
            <div className="space-y-3">
              <div className="flex gap-1.5">
                {(
                  [
                    ['clip-wear', 'Loose Bar Clip'],
                    ['magnet-corr', 'Magnet Tarnish'],
                    ['oring-tear', 'O-Ring Loss'],
                  ] as const
                ).map(([k, lbl]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setMaintIssue(k)}
                    className={`flex-1 min-h-[38px] px-2 rounded-lg text-xs font-semibold cursor-pointer ${
                      maintIssue === k ? 'bg-[#C9A24B] text-[#060F26]' : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132552] dark:text-[#FAF8F3]'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
              <div className="p-3.5 rounded-xl bg-[#FAF8F3] dark:bg-[#0A1635] border border-[#E6E8EC] dark:border-[#C9A24B]/20 text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
                {maintIssue === 'clip-wear' && 'Plastic Hader clips or nylon Zest males lose retention with insertion cycles—snap in fresh replacement inserts without remaking the denture.'}
                {maintIssue === 'magnet-corr' && 'Uncapsulated older magnets suffered oral fluid corrosion; laser-welded stainless/titanium casings and hygiene checks preserve magnetic pull.'}
                {maintIssue === 'oring-tear' && 'Elastomeric O-rings swell or tear over 6–12 months; swap ring inside metal encapsulator housing using a blunt scaler.'}
              </div>
            </div>
            <p className="text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
              Routine 6-month recall checks both abutment periodontal health and attachment housing wear.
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
