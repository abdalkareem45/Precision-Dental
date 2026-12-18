import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ThreeViewport, ThreeSceneContext } from '../components/ThreeViewport';
import { SandboxCard } from '../components/SandboxCard';
import { InteractiveQuizDeck } from '../components/InteractiveQuizDeck';
import { LectureLayout } from '../components/LectureLayout';
import { LECTURES_CATALOG } from '../data/lecturesCatalog';
import { LectureModuleProps, QuizQuestion } from '../types/lecture';
import { createForceArrow, orientForceArrow } from '../utils/dentalGeometry';

const META = LECTURES_CATALOG[11]; // lec-23

const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'l23-q1',
    prompt: 'What are the four anatomical boundaries of the Potential Denture Space inside which the Neutral Zone lies?',
    options: [
      { id: 'a', text: 'Superiorly: maxilla/soft palate; Inferiorly: mandible/floor of mouth; Medially: tongue; Laterally: cheeks and lips' },
      { id: 'b', text: 'Only the occlusal plane and mandibular canal' },
      { id: 'c', text: 'Anteriorly: masseter; Posteriorly: orbicularis oris' },
      { id: 'd', text: 'Superiorly: mentalis; Inferiorly: buccinator' },
    ],
    correctOptionId: 'a',
    explanation:
      'The potential denture space is bounded superiorly by the maxilla/soft palate, inferiorly by the mandible/floor of mouth, medially by the tongue, and laterally by cheeks/lips.',
    sourceRef: 'pros 23.pdf · Potential Denture Space',
  },
  {
    id: 'l23-q2',
    prompt: 'Why must the mandibular premolar denture region be narrowed and contoured thoughtfully near the modiolus?',
    options: [
      { id: 'a', text: '8 interlacing muscles converge at the modiolus and will unseat the lower denture if the premolar flange bulges buccally' },
      { id: 'b', text: 'The modiolus pushes the upper denture upward exclusively' },
      { id: 'c', text: 'Because the masseter inserts directly into the lower canine' },
      { id: 'd', text: 'To widen the premolar buccal shelf indefinitely' },
    ],
    correctOptionId: 'a',
    explanation:
      'The modiolus (8 interlacing muscles at the corner of the mouth) exerts potent medial force in the premolar zone; narrowing the premolar contour avoids unseating.',
    sourceRef: 'pros 23.pdf · Muscles Involved (Modiolus)',
  },
  {
    id: 'l23-q3',
    prompt: 'Why is arbitrary lingualization of mandibular posterior teeth detrimental when a denture should sit in the neutral zone?',
    options: [
      { id: 'a', text: 'It encroaches on tongue space medially while leaving a buccal void where food traps and buccinator counter-balance is lost' },
      { id: 'b', text: 'It eliminates the need for tongue muscle adaptation' },
      { id: 'c', text: 'It causes immediate maxillary sinus perforation' },
      { id: 'd', text: 'It increases denture base acrylic thickness excessively' },
    ],
    correctOptionId: 'a',
    explanation:
      'Setting teeth arbitrarily too far lingually cramps the tongue (causing lingual displacement) and creates an empty cheek-denture space leading to food trapping and loss of buccinator support.',
    sourceRef: 'pros 23.pdf · Cheek & Tongue Dynamics',
  },
  {
    id: 'l23-q4',
    prompt: 'Compared to a conventional denture, how do Neutral Zone tooth positions and denture volume typically differ?',
    options: [
      { id: 'a', text: 'NZ positions anteriors slightly lingual, premolars slightly lingual, posteriors slightly buccal, with HIGHER surface area and LOWER denture volume' },
      { id: 'b', text: 'NZ uses much thicker, bulkier acrylic flanges with smaller surface area' },
      { id: 'c', text: 'NZ always places anteriors far labially and posteriors far lingually' },
      { id: 'd', text: 'NZ eliminates the plaster index step completely' },
    ],
    correctOptionId: 'a',
    explanation:
      'In pros 23.pdf comparison: NZ typically yields slightly lingual anteriors/premolars, slightly buccal posteriors, larger functional polished-surface contact area, and lower overall denture volume.',
    sourceRef: 'pros 23.pdf · Conventional vs Neutral Zone Comparison',
  },
];

export default function Lec23NeutralZone({ isDark, onCompleteQuiz }: LectureModuleProps) {
  // 3D Sandbox 1: Coronal Potential Denture Space
  const [tongueForce, setTongueForce] = useState(50); // 10..100
  const [cheekForce, setCheekForce] = useState(50); // 10..100
  const [toothOffset, setToothOffset] = useState(0); // -0.5 (lingual) .. 0 (NZ) .. +0.5 (buccal)

  const sb1Ref = useRef({ tongueForce, cheekForce, toothOffset });
  const sb1ReqRef = useRef<(() => void) | null>(null);
  useEffect(() => {
    sb1Ref.current = { tongueForce, cheekForce, toothOffset };
    sb1ReqRef.current?.();
  }, [tongueForce, cheekForce, toothOffset]);

  // 3D Sandbox 2: Modiolus & Arch Contouring
  const [contourMode, setContourMode] = useState<'nz' | 'conventional'>('nz');
  const [showModiolus, setShowModiolus] = useState(true);

  const sb2Ref = useRef({ contourMode, showModiolus });
  const sb2ReqRef = useRef<(() => void) | null>(null);
  useEffect(() => {
    sb2Ref.current = { contourMode, showModiolus };
    sb2ReqRef.current?.();
  }, [contourMode, showModiolus]);

  // 2D Sandboxes
  const [muscleGroup, setMuscleGroup] = useState<'cheek' | 'lips' | 'modiolus' | 'tongue'>('modiolus');
  const [recStage, setRecStage] = useState<1 | 2 | 3 | 4>(2);
  const [indCase, setIndCase] = useState<'atrophic' | 'neuro' | 'limitation'>('atrophic');

  // --- 3D SANDBOX 1: Potential Denture Space Equilibrium ---
  const initSandbox1 = (ctx: ThreeSceneContext) => {
    sb1ReqRef.current = ctx.requestRender;

    const mandMat = new THREE.MeshStandardMaterial({ color: 0xe6dbc4, roughness: 0.62 });
    const tongueMat = new THREE.MeshStandardMaterial({ color: 0xd96b7d, roughness: 0.5, transparent: true, opacity: 0.72 });
    const cheekMat = new THREE.MeshStandardMaterial({ color: 0xc85e70, roughness: 0.52, transparent: true, opacity: 0.65 });
    const dentureMat = new THREE.MeshStandardMaterial({ color: 0xe6889e, roughness: 0.25 });
    const toothMat = new THREE.MeshStandardMaterial({ color: 0xfbf8ee, roughness: 0.2 });

    // Resorbed mandibular ridge base
    const mandFloor = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.32, 1.8), mandMat);
    mandFloor.position.y = -0.92;
    const resorbedCrest = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 1.7, 18), mandMat);
    resorbedCrest.rotation.x = Math.PI / 2;
    resorbedCrest.position.set(0.2, -0.68, 0);

    // Medial Tongue
    const tongue = new THREE.Mesh(new THREE.SphereGeometry(0.85, 20, 16), tongueMat);
    tongue.scale.set(1.0, 0.72, 1.15);
    tongue.position.set(-1.15, -0.15, 0);

    // Lateral Buccinator / Cheek wall
    const cheek = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.45, 1.7), cheekMat);
    cheek.position.set(1.38, -0.15, 0);

    // Denture + tooth assembly inside Potential Denture Space
    const denturePivot = new THREE.Group();
    denturePivot.position.set(0.2, -0.42, 0);
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.36, 1.5), dentureMat);
    const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.45, 1.4), toothMat);
    tooth.position.y = 0.4;
    denturePivot.add(base, tooth);

    const tongueArrow = createForceArrow(0xc9a24b, 0.8, 0.036);
    const cheekArrow = createForceArrow(0x1b3a8c, 0.8, 0.036);

    ctx.root.add(mandFloor, resorbedCrest, tongue, cheek, denturePivot, tongueArrow, cheekArrow);
    ctx.root.userData = { denturePivot, tongueArrow, cheekArrow, curX: 0.2, curTilt: 0, curY: -0.42 };
  };

  const frameSandbox1 = (dt: number, _elapsed: number, ctx: ThreeSceneContext) => {
    const ud = ctx.root.userData;
    if (!ud.denturePivot) return false;

    const { tongueForce: tf, cheekForce: cf, toothOffset: off } = sb1Ref.current;
    // Equilibrium position balances outward tongue push minus inward cheek push
    const netForce = (tf - cf) / 90;
    const targetX = 0.2 + off * 0.65 + netForce * 0.22;
    const imbalance = Math.abs(off) * 0.8 + Math.abs(tf - cf) / 100;
    const targetTilt = (off + netForce * 0.5) * -0.45;
    const targetY = -0.42 + (imbalance > 0.28 ? imbalance * 0.22 : 0);

    ud.curX = THREE.MathUtils.damp(ud.curX, targetX, 8, dt);
    ud.curTilt = THREE.MathUtils.damp(ud.curTilt, targetTilt, 8, dt);
    ud.curY = THREE.MathUtils.damp(ud.curY, targetY, 8, dt);

    ud.denturePivot.position.set(ud.curX, ud.curY, 0);
    ud.denturePivot.rotation.z = ud.curTilt;

    orientForceArrow(ud.tongueArrow, new THREE.Vector3(-0.65, -0.05, 0), new THREE.Vector3(1, 0.1, 0), 0.35 + (tf / 100) * 0.7);
    orientForceArrow(ud.cheekArrow, new THREE.Vector3(1.22, -0.05, 0), new THREE.Vector3(-1, 0.1, 0), 0.35 + (cf / 100) * 0.7);

    return (
      Math.abs(ud.curX - targetX) > 0.003 ||
      Math.abs(ud.curTilt - targetTilt) > 0.003 ||
      Math.abs(ud.curY - targetY) > 0.003
    );
  };

  // --- 3D SANDBOX 2: Modiolus & Arch Contouring ---
  const initSandbox2 = (ctx: ThreeSceneContext) => {
    sb2ReqRef.current = ctx.requestRender;

    const baseMat = new THREE.MeshStandardMaterial({ color: 0xe6889e, roughness: 0.25 });
    const toothMat = new THREE.MeshStandardMaterial({ color: 0xfbf8ee, roughness: 0.2 });
    const modMat = new THREE.MeshStandardMaterial({ color: 0xc9a24b, roughness: 0.3, emissive: 0xc9a24b, emissiveIntensity: 0.3 });

    const dentureBody = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.26, 14, 30, Math.PI * 1.15), baseMat);
    dentureBody.rotation.x = Math.PI / 2;
    dentureBody.rotation.z = -Math.PI * 0.075;
    dentureBody.position.y = -0.15;

    const teethRing = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.16, 12, 28, Math.PI * 1.1), toothMat);
    teethRing.rotation.x = Math.PI / 2;
    teethRing.rotation.z = -Math.PI * 0.075;
    teethRing.position.y = 0.18;

    // Left & Right Modiolus hubs converging at premolar corners
    const modL = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 16), modMat);
    modL.position.set(-1.35, 0.05, -0.45);
    const modR = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 16), modMat);
    modR.position.set(1.35, 0.05, -0.45);

    ctx.root.add(dentureBody, teethRing, modL, modR);
    ctx.root.userData = { dentureBody, teethRing, modL, modR };
  };

  const frameSandbox2 = (_dt: number, _elapsed: number, ctx: ThreeSceneContext) => {
    const ud = ctx.root.userData;
    if (!ud.dentureBody) return false;

    const { contourMode: cm, showModiolus: sm } = sb2Ref.current;
    // NZ reduces bulky flange volume while widening posterior buccal contact slightly and narrowing premolar waist
    ud.dentureBody.scale.set(cm === 'nz' ? 0.88 : 1.05, 1, cm === 'nz' ? 0.92 : 1.04);
    ud.teethRing.scale.set(cm === 'nz' ? 0.94 : 1.02, 1, 1);
    ud.modL.visible = sm;
    ud.modR.visible = sm;

    return false;
  };

  const isBalancedNZ = Math.abs(tongueForce - cheekForce) <= 15 && Math.abs(toothOffset) <= 0.15;

  return (
    <LectureLayout
      meta={META}
      sandboxes3D={
        <>
          <ThreeViewport
            title="1. Potential Denture Space & Tongue-vs-Cheek Equilibrium"
            subtitle="Adjust Tongue outward push, Buccinator/Lip inward push, and tooth offset to locate the stable Neutral Zone."
            isDark={isDark}
            cameraPosition={[0.2, 1.5, 4.1]}
            cameraTarget={[0.1, -0.25, 0]}
            legend={[
              { label: 'Tongue Outward Force', color: '#C9A24B' },
              { label: 'Buccinator/Lip Force', color: '#1B3A8C' },
            ]}
            onInit={initSandbox1}
            onFrame={frameSandbox1}
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div>
                <label className="flex justify-between text-xs font-semibold mb-1">
                  <span>Tongue Push</span>
                  <span className="font-mono-tabular">{tongueForce}%</span>
                </label>
                <input type="range" min={10} max={100} value={tongueForce} onChange={(e) => setTongueForce(Number(e.target.value))} className="w-full pd-slider" />
              </div>
              <div>
                <label className="flex justify-between text-xs font-semibold mb-1">
                  <span>Cheek / Lip Push</span>
                  <span className="font-mono-tabular">{cheekForce}%</span>
                </label>
                <input type="range" min={10} max={100} value={cheekForce} onChange={(e) => setCheekForce(Number(e.target.value))} className="w-full pd-slider" />
              </div>
              <div>
                <label className="flex justify-between text-xs font-semibold mb-1">
                  <span>Tooth Offset</span>
                  <span className="font-mono-tabular">{toothOffset === 0 ? 'NZ' : toothOffset < 0 ? 'Lingual' : 'Buccal'}</span>
                </label>
                <input type="range" min={-0.6} max={0.6} step={0.1} value={toothOffset} onChange={(e) => setToothOffset(Number(e.target.value))} className="w-full pd-slider" />
              </div>
            </div>
            <p className={`text-xs font-semibold ${isBalancedNZ ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300'}`}>
              {isBalancedNZ
                ? 'Balanced in Neutral Zone: Tongue and cheek forces cancel out—lower denture remains seated!'
                : 'Force Imbalance: Denture tilts or unseats due to tongue cramping or cheek/modiolus overload.'}
            </p>
          </ThreeViewport>

          <ThreeViewport
            title="2. Modiolus Dynamics & Neutral Zone Arch Contouring"
            subtitle="Toggle Conventional vs Neutral Zone polished flange volume and visualize the bilateral Modiolus convergence."
            isDark={isDark}
            cameraPosition={[0, 3.6, 3.3]}
            cameraTarget={[0, 0, 0]}
            legend={[{ label: 'Modiolus (8 Muscles)', color: '#C9A24B' }]}
            onInit={initSandbox2}
            onFrame={frameSandbox2}
          >
            <div className="flex flex-wrap gap-2 justify-between">
              <div className="flex gap-1.5">
                {(['nz', 'conventional'] as const).map((cm) => (
                  <button
                    key={cm}
                    type="button"
                    onClick={() => setContourMode(cm)}
                    className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold cursor-pointer ${
                      contourMode === cm ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#060F26]' : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132552] dark:text-[#FAF8F3]'
                    }`}
                  >
                    {cm === 'nz' ? 'Neutral Zone Contour' : 'Conventional Setup'}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setShowModiolus((v) => !v)}
                className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold cursor-pointer ${
                  showModiolus ? 'bg-[#C9A24B] text-[#060F26]' : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132552] dark:text-[#FAF8F3]'
                }`}
              >
                {showModiolus ? 'Modiolus Hubs: ON' : 'Modiolus Hubs: OFF'}
              </button>
            </div>
            <p className="text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
              Narrowing the premolar polished surface prevents the 8-muscle modiolus knot from lifting the mandibular denture during smiling and chewing.
            </p>
          </ThreeViewport>
        </>
      }
      sandboxes2D={
        <>
          <SandboxCard
            title="1. Cheek, Lip, Modiolus & Tongue Muscle Atlas"
            subtitle="Inspect the specific muscles shaping each boundary of the neutral zone."
          >
            <div className="space-y-3">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                {(
                  [
                    ['cheek', 'Cheek'],
                    ['lips', 'Lips'],
                    ['modiolus', 'Modiolus'],
                    ['tongue', 'Tongue'],
                  ] as const
                ).map(([k, lbl]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setMuscleGroup(k)}
                    className={`min-h-[36px] px-2 rounded-lg text-xs font-semibold cursor-pointer ${
                      muscleGroup === k ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#060F26]' : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132552] dark:text-[#FAF8F3]'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
              <div className="p-3.5 rounded-xl bg-[#FAF8F3] dark:bg-[#0A1635] border border-[#E6E8EC] dark:border-[#C9A24B]/20 text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
                {muscleGroup === 'cheek' && 'Cheek: Masseter (compresses distobuccal border during clenching) and Buccinator (continuous band holding food on occlusal table and gripping polished flanges).'}
                {muscleGroup === 'lips' && 'Lips: Orbicularis oris, Levator anguli oris/caninus, Zygomaticus major, Risorius, Mentalis (high mentalis unseats lower anterior flange), and Triangularis.'}
                {muscleGroup === 'modiolus' && 'Modiolus: Fibromuscular decussation of 8 muscles at the mouth corner; demands a constricted lower premolar waist.'}
                {muscleGroup === 'tongue' && 'Tongue: Intrinsic muscles (alter shape) + Extrinsic muscles (Genioglossus, Styloglossus, Hyoglossus, Palatoglossus) exerting outward/medial forces.'}
              </div>
            </div>
            <p className="text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
              4 Boundaries: Superior (maxilla/soft palate), Inferior (mandible/floor), Medial (tongue), Lateral (cheek/lips).
            </p>
          </SandboxCard>

          <SandboxCard
            title="2. Four-Stage Neutral Zone Recording Sequencer"
            subtitle="Step through all 4 clinical stages where neutral zone contours can be captured."
          >
            <div className="space-y-3">
              <div className="flex gap-1.5">
                {([1, 2, 3, 4] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setRecStage(s)}
                    className={`flex-1 min-h-[38px] rounded-lg text-xs font-semibold cursor-pointer ${
                      recStage === s ? 'bg-[#C9A24B] text-[#060F26]' : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132552] dark:text-[#FAF8F3]'
                    }`}
                  >
                    Stage {s}
                  </button>
                ))}
              </div>
              <div className="p-3.5 rounded-xl bg-[#FAF8F3] dark:bg-[#0A1635] border border-[#E6E8EC] dark:border-[#C9A24B]/20 text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
                {recStage === 1 && '1. Final Impression Stage: Wire-loop tray + modeling compound rims molded functionally -> ZOE wash impression -> plaster index.'}
                {recStage === 2 && '2. Jaw Relation Stage: Acrylic record base + wire loops + greenstick compound OVD pillars + tissue conditioner molded by sucking, grinning, whistling, pursing & swallowing -> plaster index.'}
                {recStage === 3 && '3. Try-In Stage: Coat wax teeth with Vaseline, place light-body silicone on polished surfaces, have patient speak/swallow, then carve/trim.'}
                {recStage === 4 && '4. Finished Denture Stage: Apply low-viscosity silicone on polished flanges to refine and re-process troublesome contours.'}
              </div>
            </div>
            <p className="text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
              Functional movements (sucking, swallowing, whistling, grinning) capture authentic dynamic muscle equilibrium.
            </p>
          </SandboxCard>

          <SandboxCard
            title="3. Conventional vs Neutral Zone Comparison Table"
            subtitle="Compare tooth placement, polished surface area, and denture volume."
          >
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#D5DBE6] dark:border-[#C9A24B]/25 text-[#1B3A8C] dark:text-[#D8B259]">
                    <th className="py-1.5 pr-2">Parameter</th>
                    <th className="py-1.5 pr-2">Conventional</th>
                    <th className="py-1.5">Neutral Zone</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6E8EC] dark:divide-[#C9A24B]/15 text-[#3C4D70] dark:text-[#B9C4DC]">
                  <tr><td className="py-1.5 pr-2 font-semibold">Anterior Teeth</td><td className="pr-2">Slightly Labial</td><td>Slightly Lingual</td></tr>
                  <tr><td className="py-1.5 pr-2 font-semibold">Premolar Teeth</td><td className="pr-2">Over Ridge Crest</td><td>Slightly Lingual</td></tr>
                  <tr><td className="py-1.5 pr-2 font-semibold">Posterior Teeth</td><td className="pr-2">More Lingually</td><td>More Buccally</td></tr>
                  <tr><td className="py-1.5 pr-2 font-semibold">Surface Area</td><td className="pr-2">Lower</td><td className="font-bold text-emerald-700 dark:text-emerald-300">Higher</td></tr>
                  <tr><td className="py-1.5 pr-2 font-semibold">Denture Volume</td><td className="pr-2">Higher (Bulkier)</td><td className="font-bold text-emerald-700 dark:text-emerald-300">Lower (Slimmer)</td></tr>
                </tbody>
              </table>
            </div>
            <p className="text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
              Lower volume + higher functional surface area yield superior comfort, speech, and food-bolus control.
            </p>
          </SandboxCard>

          <SandboxCard
            title="4. Neutral Zone Indications & Limitations"
            subtitle="Identify clinical scenarios requiring Neutral Zone recording and key practical constraints."
          >
            <div className="space-y-3">
              <div className="flex gap-1.5">
                {(
                  [
                    ['atrophic', 'Atrophic Mandible'],
                    ['neuro', 'Stroke / Glossectomy'],
                    ['limitation', '5 Limitations'],
                  ] as const
                ).map(([k, lbl]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setIndCase(k)}
                    className={`flex-1 min-h-[38px] px-2 rounded-lg text-xs font-semibold cursor-pointer ${
                      indCase === k ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#060F26]' : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132552] dark:text-[#FAF8F3]'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
              <div className="p-3.5 rounded-xl bg-[#FAF8F3] dark:bg-[#0A1635] border border-[#E6E8EC] dark:border-[#C9A24B]/20 text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
                {indCase === 'atrophic' && 'Indicated for severely atrophic mandibular ridges, high mentalis insertion, and spreading tongue where conventional stability fails; also aids implant positioning.'}
                {indCase === 'neuro' && 'Indicated in stroke/Parkinson’s/facial nerve palsy, scleroderma, and post-mandibulectomy or partial glossectomy defects.'}
                {indCase === 'limitation' && 'Limitations: Extra clinical & lab time, technician skill/plaster indices required, narrow space may complicate tooth setting, possible occlusal/esthetic compromise, and geriatric fatigue during molding.'}
              </div>
            </div>
            <p className="text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
              Disadvantages primarily reflect increased technique sensitivity and chairside duration compared to standard setups.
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
