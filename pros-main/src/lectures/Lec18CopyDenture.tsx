import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ThreeViewport, ThreeSceneContext } from '../components/ThreeViewport';
import { SandboxCard } from '../components/SandboxCard';
import { InteractiveQuizDeck } from '../components/InteractiveQuizDeck';
import { LectureLayout } from '../components/LectureLayout';
import { LECTURES_CATALOG } from '../data/lecturesCatalog';
import { LectureModuleProps, QuizQuestion } from '../types/lecture';

const META = LECTURES_CATALOG[6]; // lec-18

const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'l18-q1',
    prompt: 'Why is a copy (duplicate) denture especially valuable for elderly or neuromuscularly compromised patients?',
    options: [
      { id: 'a', text: 'It replicates the familiar polished surface contours, tooth positions, and jaw relations already mastered by the patient' },
      { id: 'b', text: 'It eliminates the need for any clinical visit or reline impression' },
      { id: 'c', text: 'It converts an unretentive overextended border into a short under-extended border without remounting' },
      { id: 'd', text: 'It requires no vertical dimension verification' },
    ],
    correctOptionId: 'a',
    explanation:
      'Elderly patients struggle to adapt to new polished contours; copying preserves beneficial muscular conditioning while updating the fitting surface and teeth.',
    sourceRef: 'pros 18.pdf · Indications & Advantages',
  },
  {
    id: 'l18-q2',
    prompt: 'In the soap-container duplication method, what pressure-pot curing settings are used for the self-cure acrylic resin?',
    options: [
      { id: 'a', text: '70°F at 5 psi for 5 minutes' },
      { id: 'b', text: '110°F at 15–30 psi for 30 minutes' },
      { id: 'c', text: '212°F boiling water at 60 psi for 2 hours' },
      { id: 'd', text: 'Room air bench cure with zero pressure' },
    ],
    correctOptionId: 'b',
    explanation:
      'Self-cure acrylic poured into the alginate mold with pencil-width sprues is polymerized in a pressure pot at 110°F and 15–30 psi for 30 minutes to minimize porosity.',
    sourceRef: 'pros 18.pdf · Soap Container Technique',
  },
  {
    id: 'l18-q3',
    prompt: 'Why must wax used to block out undercuts or form sprues NOT be overly soft when pressing into alginate?',
    options: [
      { id: 'a', text: 'Soft wax melts the alginate into acrylic' },
      { id: 'b', text: 'Very soft wax indents and distorts the alginate over the edentulous ridge' },
      { id: 'c', text: 'Soft wax increases pressure-pot psi beyond 30 psi' },
      { id: 'd', text: 'Soft wax prevents petroleum jelly from separating putty' },
    ],
    correctOptionId: 'b',
    explanation:
      'If wax is too soft, seating pressure indents the alginate mold and distorts the replica ridge surface.',
    sourceRef: 'pros 18.pdf · Problems & Solutions',
  },
  {
    id: 'l18-q4',
    prompt: 'In the silicone putty duplication technique, what separating medium is applied before pouring the second putty layer?',
    options: [
      { id: 'a', text: 'Hydrofluoric acid' },
      { id: 'b', text: 'Petroleum jelly or baby oil' },
      { id: 'c', text: 'Zinc oxide eugenol paste' },
      { id: 'd', text: 'Agar-agar gel' },
    ],
    correctOptionId: 'b',
    explanation:
      'V-notches are carved in the first putty half for re-assembly keying, then coated with petroleum jelly or baby oil so the two silicone putty halves separate cleanly.',
    sourceRef: 'pros 18.pdf · Silicone Putty Technique',
  },
];

export default function Lec18CopyDenture({ isDark, onCompleteQuiz }: LectureModuleProps) {
  // 3D Sandbox 1: Split-Mold Duplication Flask Stepper
  const [flaskStage, setFlaskStage] = useState(1); // 1..4

  const sb1Ref = useRef({ flaskStage });
  const sb1ReqRef = useRef<(() => void) | null>(null);
  useEffect(() => {
    sb1Ref.current = { flaskStage };
    sb1ReqRef.current?.();
  }, [flaskStage]);

  // 3D Sandbox 2: Template Modifications Lab
  const [addLabialFlange, setAddLabialFlange] = useState(false);
  const [ovdIncreaseMm, setOvdIncreaseMm] = useState(1.5);
  const [relineWash, setRelineWash] = useState(true);

  const sb2Ref = useRef({ addLabialFlange, ovdIncreaseMm, relineWash });
  const sb2ReqRef = useRef<(() => void) | null>(null);
  useEffect(() => {
    sb2Ref.current = { addLabialFlange, ovdIncreaseMm, relineWash };
    sb2ReqRef.current?.();
  }, [addLabialFlange, ovdIncreaseMm, relineWash]);

  // 2D Sandboxes
  const [techTab, setTechTab] = useState<'flask' | 'soap' | 'putty' | 'agar'>('soap');
  const [visitNum, setVisitNum] = useState<1 | 2 | 3>(1);
  const [triageCase, setTriageCase] = useState<'parkinsons' | 'ovd-drop' | 'gross-error'>('parkinsons');
  const [defectId, setDefectId] = useState<'box' | 'wax' | 'silicone' | 'tooth-pos'>('box');

  // --- 3D SANDBOX 1: Split-Mold Duplication Flask ---
  const initSandbox1 = (ctx: ThreeSceneContext) => {
    sb1ReqRef.current = ctx.requestRender;

    const lowerMoldMat = new THREE.MeshStandardMaterial({ color: 0x6ec3c9, roughness: 0.55 });
    const upperMoldMat = new THREE.MeshStandardMaterial({ color: 0x4ca6ad, roughness: 0.52, transparent: true, opacity: 0.78 });
    const resinMat = new THREE.MeshStandardMaterial({ color: 0xebe0d2, roughness: 0.25 });
    const waxTeethMat = new THREE.MeshStandardMaterial({ color: 0xf6c959, roughness: 0.3 });
    const sprueMat = new THREE.MeshStandardMaterial({ color: 0xc9a24b, roughness: 0.3, metalness: 0.3 });

    const lowerHalf = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.75, 2.1), lowerMoldMat);
    lowerHalf.position.y = -0.55;

    // V-notches keys on lower mold corners
    const keyL = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.24, 4), sprueMat);
    keyL.position.set(-1.0, -0.06, 0.8);
    const keyR = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.24, 4), sprueMat);
    keyR.position.set(1.0, -0.06, 0.8);

    const upperHalf = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.75, 2.1), upperMoldMat);
    upperHalf.position.y = 0.25;

    // Replica denture inside mold
    const replicaGroup = new THREE.Group();
    const replicaBase = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.18, 14, 28, Math.PI * 1.15), resinMat);
    replicaBase.rotation.x = Math.PI / 2;
    replicaBase.rotation.z = -Math.PI * 0.075;
    replicaBase.position.y = -0.1;

    const waxHorseshoe = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.12, 10, 24, Math.PI * 1.1), waxTeethMat);
    waxHorseshoe.rotation.x = Math.PI / 2;
    waxHorseshoe.rotation.z = -Math.PI * 0.075;
    waxHorseshoe.position.y = 0.08;

    replicaGroup.add(replicaBase, waxHorseshoe);

    // Two posterior sprues rising from tuberosity regions
    const sprueL = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.9, 14), sprueMat);
    sprueL.position.set(-0.82, 0.35, 0.45);
    const sprueR = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.9, 14), sprueMat);
    sprueR.position.set(0.82, 0.35, 0.45);

    ctx.root.add(lowerHalf, keyL, keyR, upperHalf, replicaGroup, sprueL, sprueR);
    ctx.root.userData = { upperHalf, replicaGroup, sprueL, sprueR, curUpperY: 0.25, curRepY: -0.1 };
  };

  const frameSandbox1 = (dt: number, _elapsed: number, ctx: ThreeSceneContext) => {
    const ud = ctx.root.userData;
    if (!ud.upperHalf) return false;

    const st = sb1Ref.current.flaskStage;
    const targetUpperY = st === 1 ? 1.25 : st === 2 ? 0.28 : st === 3 ? 0.95 : 1.55;
    const targetRepY = st === 4 ? 0.45 : -0.05;

    ud.curUpperY = THREE.MathUtils.damp(ud.curUpperY, targetUpperY, 7, dt);
    ud.curRepY = THREE.MathUtils.damp(ud.curRepY, targetRepY, 7, dt);

    ud.upperHalf.position.y = ud.curUpperY;
    ud.upperHalf.visible = st !== 4;
    ud.replicaGroup.position.y = ud.curRepY;
    ud.sprueL.visible = st >= 2 && st <= 3;
    ud.sprueR.visible = st >= 2 && st <= 3;

    return Math.abs(ud.curUpperY - targetUpperY) > 0.004 || Math.abs(ud.curRepY - targetRepY) > 0.004;
  };

  // --- 3D SANDBOX 2: Template Modifications ---
  const initSandbox2 = (ctx: ThreeSceneContext) => {
    sb2ReqRef.current = ctx.requestRender;

    const templateMat = new THREE.MeshStandardMaterial({ color: 0xe6889e, roughness: 0.26 });
    const teethMat = new THREE.MeshStandardMaterial({ color: 0xfbf8ee, roughness: 0.2 });
    const relineMat = new THREE.MeshStandardMaterial({ color: 0x4da3ff, roughness: 0.32 });
    const flangeAddMat = new THREE.MeshStandardMaterial({ color: 0xc9a24b, roughness: 0.28 });

    const base = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.2, 14, 30, Math.PI * 1.15), templateMat);
    base.rotation.x = Math.PI / 2;
    base.rotation.z = -Math.PI * 0.075;
    base.position.y = -0.1;

    const teethArc = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.14, 12, 28, Math.PI * 1.1), teethMat);
    teethArc.rotation.x = Math.PI / 2;
    teethArc.rotation.z = -Math.PI * 0.075;
    teethArc.position.y = 0.22;

    const labialFlangeAdd = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.44, 0.14), flangeAddMat);
    labialFlangeAdd.position.set(0, -0.22, -1.06);

    const relineLayer = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.17, 12, 28, Math.PI * 1.15), relineMat);
    relineLayer.rotation.x = Math.PI / 2;
    relineLayer.rotation.z = -Math.PI * 0.075;
    relineLayer.position.y = -0.25;

    ctx.root.add(base, teethArc, labialFlangeAdd, relineLayer);
    ctx.root.userData = { teethArc, labialFlangeAdd, relineLayer, curTeethY: 0.22 };
  };

  const frameSandbox2 = (dt: number, _elapsed: number, ctx: ThreeSceneContext) => {
    const ud = ctx.root.userData;
    if (!ud.teethArc) return false;

    const { addLabialFlange: alf, ovdIncreaseMm: ovd, relineWash: rw } = sb2Ref.current;
    const targetY = 0.15 + ovd * 0.12;
    ud.curTeethY = THREE.MathUtils.damp(ud.curTeethY, targetY, 8, dt);

    ud.teethArc.position.y = ud.curTeethY;
    ud.labialFlangeAdd.visible = alf;
    ud.relineLayer.visible = rw;

    return Math.abs(ud.curTeethY - targetY) > 0.003;
  };

  const flaskCaptions = [
    'Step 1: Seat old denture in lower alginate/putty half and carve V-notches for mold alignment.',
    'Step 2: Close upper mold half, cut two pencil-width sprues posteriorly, and prepare pouring channels.',
    'Step 3: Pour molten wax horseshoe into teeth + self-cure acrylic base resin via sprues (cure 110°F, 15–30 psi, 30 min).',
    'Step 4: Recover monochrome replica template ready for intraoral ZOE/silicone reline wash and jaw records.',
  ];

  return (
    <LectureLayout
      meta={META}
      sandboxes3D={
        <>
          <ThreeViewport
            title="1. Split-Mold Duplication Flask & Sprue Pour Simulator"
            subtitle="Step through denture investing, V-keying, sprue cutting, resin pouring, and replica template recovery."
            isDark={isDark}
            cameraPosition={[2.8, 2.3, 3.8]}
            cameraTarget={[0, 0.1, 0]}
            legend={[
              { label: 'Alginate / Putty Mold', color: '#4CA6AD' },
              { label: 'Sprues & V-Keys', color: '#C9A24B' },
              { label: 'Wax Teeth Horseshoe', color: '#F6C959' },
            ]}
            onInit={initSandbox1}
            onFrame={frameSandbox1}
          >
            <div className="flex gap-1.5">
              {[1, 2, 3, 4].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setFlaskStage(s)}
                  className={`flex-1 min-h-[38px] rounded-lg text-xs font-semibold cursor-pointer ${
                    flaskStage === s
                      ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#060F26]'
                      : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132552] dark:text-[#FAF8F3]'
                  }`}
                >
                  Stage {s}
                </button>
              ))}
            </div>
            <p className="text-xs text-[#3C4D70] dark:text-[#B9C4DC]">{flaskCaptions[flaskStage - 1]}</p>
          </ThreeViewport>

          <ThreeViewport
            title="2. Copy Template Modifications & Open-Face Flange Lab"
            subtitle="Test adding a missing labial flange, progressive OVD recovery, and reline wash impression on the template."
            isDark={isDark}
            cameraPosition={[2.6, 2.0, 3.6]}
            cameraTarget={[0, 0, -0.1]}
            legend={[
              { label: 'Added Labial Flange', color: '#C9A24B' },
              { label: 'Reline Wash Layer', color: '#4DA3FF' },
            ]}
            onInit={initSandbox2}
            onFrame={frameSandbox2}
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 items-center">
              <button
                type="button"
                onClick={() => setAddLabialFlange((v) => !v)}
                className={`min-h-[38px] px-2.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  addLabialFlange
                    ? 'bg-[#C9A24B] text-[#060F26]'
                    : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132552] dark:text-[#FAF8F3]'
                }`}
              >
                {addLabialFlange ? 'Labial Flange: Added' : '+ Add Labial Flange'}
              </button>
              <div>
                <label className="flex justify-between text-xs font-semibold mb-1">
                  <span>OVD Addition</span>
                  <span className="font-mono-tabular">+{ovdIncreaseMm.toFixed(1)} mm</span>
                </label>
                <input type="range" min={0} max={4} step={0.5} value={ovdIncreaseMm} onChange={(e) => setOvdIncreaseMm(Number(e.target.value))} className="w-full pd-slider" />
              </div>
              <button
                type="button"
                onClick={() => setRelineWash((v) => !v)}
                className={`min-h-[38px] px-2.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  relineWash
                    ? 'bg-[#1B3A8C] text-white dark:bg-[#5B8BFF] dark:text-[#060F26]'
                    : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132552] dark:text-[#FAF8F3]'
                }`}
              >
                {relineWash ? 'Reline Wash: ON' : 'Reline Wash: OFF'}
              </button>
            </div>
            <p className="text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
              Temporary duplicate dentures allow gradual occlusal vertical dimension (OVD) increase or conversion from an open-face denture before definitive processing.
            </p>
          </ThreeViewport>
        </>
      }
      sandboxes2D={
        <>
          <SandboxCard
            title="1. Four Duplication Techniques Workbench"
            subtitle="Compare Duplicating Flask, Soap Container, Silicone Putty, and Agar-Agar workflows."
          >
            <div className="space-y-3">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                {(
                  [
                    ['flask', 'Duplicating Flask'],
                    ['soap', 'Soap Container'],
                    ['putty', 'Silicone Putty'],
                    ['agar', 'Agar-Agar'],
                  ] as const
                ).map(([k, lbl]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setTechTab(k)}
                    className={`min-h-[38px] px-2 rounded-lg text-xs font-semibold cursor-pointer ${
                      techTab === k
                        ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#060F26]'
                        : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132552] dark:text-[#FAF8F3]'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
              <div className="p-3.5 rounded-xl bg-[#FAF8F3] dark:bg-[#0A1635] border border-[#E6E8EC] dark:border-[#C9A24B]/20 text-xs text-[#3C4D70] dark:text-[#B9C4DC] space-y-1">
                {techTab === 'flask' && (
                  <p><strong className="text-[#0B1F4D] dark:text-[#FAF8F3]">Duplicating Flask (3 Visits):</strong> Alginate halves in purpose-built flask, cut posterior sprues, pour auto-polymerizing resin, reline impression, clinical remount.</p>
                )}
                {techTab === 'soap' && (
                  <p><strong className="text-[#0B1F4D] dark:text-[#FAF8F3]">Soap Container Method:</strong> Two-pour alginate in perforated soap box, pencil-width sprues, molten wax horseshoe in tooth indents, pour self-cure resin with vibration and cure at <strong>110°F, 15–30 psi for 30 min</strong>.</p>
                )}
                {techTab === 'putty' && (
                  <p><strong className="text-[#0B1F4D] dark:text-[#FAF8F3]">Silicone Putty Technique:</strong> Seat base in impression tray putty, carve V-notches, coat with <strong>petroleum jelly / baby oil</strong>, pack second putty half, then pour acrylic.</p>
                )}
                {techTab === 'agar' && (
                  <p><strong className="text-[#0B1F4D] dark:text-[#FAF8F3]">Agar-Agar Method:</strong> Attach sticky wax sprues, suspend denture via metal rod in molten agar container; once cooled, split along sprues and pour auto-polymerizing resin.</p>
                )}
              </div>
            </div>
            <p className="text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
              Dual tooth-colored & pink auto-polymerizing acrylic can also be poured sequentially for realistic try-in esthetics.
            </p>
          </SandboxCard>

          <SandboxCard
            title="2. Three-Visit Clinical Workflow Sequencer"
            subtitle="Step across the standard 3 clinical appointments for fabricating a copy denture."
          >
            <div className="space-y-3">
              <div className="flex gap-2">
                {([1, 2, 3] as const).map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setVisitNum(v)}
                    className={`flex-1 min-h-[38px] rounded-lg text-xs font-semibold cursor-pointer ${
                      visitNum === v
                        ? 'bg-[#C9A24B] text-[#060F26]'
                        : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132552] dark:text-[#FAF8F3]'
                    }`}
                  >
                    Visit {v}
                  </button>
                ))}
              </div>
              <div className="p-3.5 rounded-xl bg-[#FAF8F3] dark:bg-[#0A1635] border border-[#E6E8EC] dark:border-[#C9A24B]/20 text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
                {visitNum === 1 && 'Visit 1: Evaluate existing denture, duplicate into acrylic template, border-mold & take closed-mouth reline impression, record CR/OVD, choose tooth shade.'}
                {visitNum === 2 && 'Visit 2: Wax try-in of new stock teeth mounted opposite cast, verify esthetics, phonetics, and balanced occlusion.'}
                {visitNum === 3 && 'Visit 3: Deliver finished copy denture, perform clinical remount occlusal equilibration, and reinforce home care.'}
              </div>
            </div>
            <p className="text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
              Patient leaves Visit 1 with their original denture intact while the copy template goes to the laboratory.
            </p>
          </SandboxCard>

          <SandboxCard
            title="3. Copy Denture Candidate Triage"
            subtitle="Identify when duplication is strongly indicated vs contraindicated."
          >
            <div className="space-y-3">
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ['parkinsons', 'Geriatric / Parkinson’s'],
                    ['ovd-drop', 'Progressive OVD Loss'],
                    ['gross-error', 'Grossly Poor Old Prosthesis'],
                  ] as const
                ).map(([k, lbl]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setTriageCase(k)}
                    className={`flex-1 min-h-[38px] px-2 rounded-lg text-xs font-semibold cursor-pointer ${
                      triageCase === k
                        ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#060F26]'
                        : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132552] dark:text-[#FAF8F3]'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
              <div className="p-3 rounded-xl bg-[#FAF8F3] dark:bg-[#0A1635] border border-[#E6E8EC] dark:border-[#C9A24B]/20 text-xs">
                {triageCase === 'gross-error' ? (
                  <span className="text-rose-700 dark:text-rose-300 font-semibold">
                    Contraindicated: Copying gross occlusal errors, severe border mistakes, or unwearable dentures only perpetuates failure—fabricate conventional new CDs instead.
                  </span>
                ) : (
                  <span className="text-emerald-700 dark:text-emerald-300 font-semibold">
                    Indicated: Preserves muscular familiarity for elderly/neurological patients (&ldquo;denture collector&rdquo;) or allows staged OVD restoration.
                  </span>
                )}
              </div>
            </div>
            <p className="text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
              Copy dentures also serve patients wanting a spare backup prosthesis before travel or surgery.
            </p>
          </SandboxCard>

          <SandboxCard
            title="4. Laboratory Distortion & Defect Troubleshooter"
            subtitle="Diagnose the 4 classic copy-denture laboratory errors and their preventive fixes."
          >
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-1.5">
                {(
                  [
                    ['box', 'Flexible Box Distortion'],
                    ['wax', 'Soft Wax Indentation'],
                    ['silicone', 'Excess Silicone Pressure'],
                    ['tooth-pos', 'Teeth Position Shift'],
                  ] as const
                ).map(([k, lbl]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setDefectId(k)}
                    className={`min-h-[36px] px-2.5 rounded-lg text-xs font-semibold cursor-pointer ${
                      defectId === k
                        ? 'bg-[#C9A24B] text-[#060F26]'
                        : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132552] dark:text-[#FAF8F3]'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
              <div className="p-3 rounded-xl bg-[#FAF8F3] dark:bg-[#0A1635] border border-[#E6E8EC] dark:border-[#C9A24B]/20 text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
                {defectId === 'box' && 'Problem: Flimsy plastic container walls flex during alginate setting. Fix: Use rigid flasks or reinforce walls uniformly.'}
                {defectId === 'wax' && 'Problem: Overly soft wax indents the alginate ridge impression. Fix: Use harder modeling wax / careful non-excessive seating force.'}
                {defectId === 'silicone' && 'Problem: Over-pressurizing light-body silicone reline wash displaces soft tissue. Fix: Drill escape vents or use minimal passive finger pressure.'}
                {defectId === 'tooth-pos' && 'Problem: New stock teeth drift from original spatial arch. Fix: Index one tooth/segment at a time using plaster/silicone labial putty matrix.'}
              </div>
            </div>
            <p className="text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
              Careful spatial indexing preserves the patient’s habitual neutral zone and phonetic sibilant path.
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
