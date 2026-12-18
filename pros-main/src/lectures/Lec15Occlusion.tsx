import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ThreeViewport, ThreeSceneContext } from '../components/ThreeViewport';
import { SandboxCard } from '../components/SandboxCard';
import { InteractiveQuizDeck } from '../components/InteractiveQuizDeck';
import { LectureLayout } from '../components/LectureLayout';
import { LECTURES_CATALOG } from '../data/lecturesCatalog';
import { LectureModuleProps, QuizQuestion } from '../types/lecture';
import { createToothCrown } from '../utils/dentalGeometry';

const META = LECTURES_CATALOG[3]; // lec-15

const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'l15-q1',
    prompt: 'In Hanau’s Quint, which factor is fixed by the patient’s temporomandibular anatomy and cannot be changed by the prosthodontist?',
    options: [
      { id: 'a', text: 'Incisal guidance (10°–20°)' },
      { id: 'b', text: 'Condylar guidance (~33°)' },
      { id: 'c', text: 'Compensating curve (Curve of Spee)' },
      { id: 'd', text: 'Plane of occlusion orientation' },
    ],
    correctOptionId: 'b',
    explanation:
      'Condylar guidance (~33°) is determined by the patient’s TMJ articular eminence anatomy; the remaining four Hanau Quint factors are controlled by the dentist.',
    sourceRef: 'pros 15.pdf · Hanau Quint',
  },
  {
    id: 'l15-q2',
    prompt: 'How does Lingualized Occlusion achieve stability during mastication?',
    options: [
      { id: 'a', text: 'Large sharp maxillary palatal cusp articulates with a wide shallow mandibular central fossa without buccal cusp contact' },
      { id: 'b', text: 'Only buccal cusps occlude heavily on the balancing side' },
      { id: 'c', text: 'Mandibular palatal cusps lock into deep 33° maxillary sulci' },
      { id: 'd', text: 'Eliminating all centric stops in favor of anterior edge-to-edge contact' },
    ],
    correctOptionId: 'a',
    explanation:
      'Lingualized occlusion pairs an anatomic maxillary palatal cusp (mortar-and-pestle efficiency + esthetics) with a modified shallow mandibular central fossa, avoiding buccal tipping leverage.',
    sourceRef: 'pros 15.pdf · Lingualized Occlusion',
  },
  {
    id: 'l15-q3',
    prompt: 'How does Incisal Guidance vary with vertical overbite and horizontal overjet?',
    options: [
      { id: 'a', text: 'Directly proportional to vertical overbite; inversely proportional to horizontal overjet' },
      { id: 'b', text: 'Inversely proportional to vertical overbite; directly proportional to overjet' },
      { id: 'c', text: 'Independent of anterior tooth overlap' },
      { id: 'd', text: 'Always fixed at 45° regardless of incisor setup' },
    ],
    correctOptionId: 'a',
    explanation:
      'Steeper vertical overlap increases incisal guidance angle, while greater horizontal overjet flattens the incisal guidance angle.',
    sourceRef: 'pros 15.pdf · Factors of Balanced Occlusion',
  },
  {
    id: 'l15-q4',
    prompt: 'Which occlusal scheme uses flat 0° non-anatomic teeth set parallel to the ridge with zero vertical overlap and no Curve of Spee?',
    options: [
      { id: 'a', text: 'Bilateral balanced anatomic occlusion' },
      { id: 'b', text: 'Monoplane (Neutrocentric) occlusion' },
      { id: 'c', text: 'Canine-protected natural occlusion' },
      { id: 'd', text: 'Deep-overbite steep cusp occlusion' },
    ],
    correctOptionId: 'b',
    explanation:
      'Monoplane / Neutrocentric occlusion employs 0° non-anatomic posterior teeth arranged on a flat plane with zero overbite and no compensating curves.',
    sourceRef: 'pros 15.pdf · Monoplane / Neutrocentric Occlusion',
  },
];

export default function Lec15Occlusion({ isDark, onCompleteQuiz }: LectureModuleProps) {
  // 3D Sandbox 1: Articulator excursion
  const [scheme, setScheme] = useState<'balanced' | 'lingualized' | 'monoplane'>('balanced');
  const [excursion, setExcursion] = useState(0); // -100 (left lateral) .. 0 (CR) .. +100 (right lateral)
  const [protrusion, setProtrusion] = useState(0); // 0..100

  const sb1Ref = useRef({ scheme, excursion, protrusion });
  const sb1ReqRef = useRef<(() => void) | null>(null);
  useEffect(() => {
    sb1Ref.current = { scheme, excursion, protrusion };
    sb1ReqRef.current?.();
  }, [scheme, excursion, protrusion]);

  // 3D Sandbox 2: Tooth form & lingualized cross-section
  const [toothForm, setToothForm] = useState<'anatomic' | 'semi' | 'non-anatomic' | 'lingualized'>('lingualized');
  const [compCurve, setCompCurve] = useState(14); // 0..25 deg

  const sb2Ref = useRef({ toothForm, compCurve });
  const sb2ReqRef = useRef<(() => void) | null>(null);
  useEffect(() => {
    sb2Ref.current = { toothForm, compCurve };
    sb2ReqRef.current?.();
  }, [toothForm, compCurve]);

  // 2D Sandbox 1: Hanau Quint & Theilmann formula
  const [condylar, setCondylar] = useState(33);
  const [incisal, setIncisal] = useState(15);
  const [planeAngle, setPlaneAngle] = useState(10);
  const [curveAngle, setCurveAngle] = useState(12);
  const [cuspAng, setCuspAng] = useState(20);

  // 2D Sandbox 2: Overbite & Overjet -> Incisal Guidance
  const [overbiteMm, setOverbiteMm] = useState(2.0);
  const [overjetMm, setOverjetMm] = useState(4.0);

  // 2D Sandbox 3: Working vs Non-Working Contact Checker
  const [jawSlide, setJawSlide] = useState<'right' | 'left' | 'centric'>('right');

  // 2D Sandbox 4: Clinical Scheme Selector
  const [patientType, setPatientType] = useState<'well-formed' | 'resorbed' | 'uncoordinated'>('well-formed');

  // --- 3D SANDBOX 1: Dynamic Articulator & Mandibular Excursion ---
  const initSandbox1 = (ctx: ThreeSceneContext) => {
    sb1ReqRef.current = ctx.requestRender;

    const maxBaseMat = new THREE.MeshStandardMaterial({ color: 0xe6889e, roughness: 0.25 });
    const mandBaseMat = new THREE.MeshStandardMaterial({ color: 0xd9738b, roughness: 0.28 });
    const toothMat = new THREE.MeshStandardMaterial({ color: 0xfbf8ee, roughness: 0.2 });
    const contactMat = new THREE.MeshStandardMaterial({ color: 0x2ec4b6, emissive: 0x168077, emissiveIntensity: 0.45 });

    const upperJaw = new THREE.Group();
    const maxArc = new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.22, 14, 32, Math.PI * 1.15), maxBaseMat);
    maxArc.rotation.x = Math.PI / 2;
    maxArc.rotation.z = -Math.PI * 0.075;
    maxArc.position.y = 0.65;
    upperJaw.add(maxArc);

    const lowerJaw = new THREE.Group();
    const mandArc = new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.22, 14, 32, Math.PI * 1.15), mandBaseMat);
    mandArc.rotation.x = Math.PI / 2;
    mandArc.rotation.z = -Math.PI * 0.075;
    mandArc.position.y = -0.55;
    lowerJaw.add(mandArc);

    // Populate bilateral molar/premolar teeth
    [-1.35, -1.1, 1.1, 1.35].forEach((xPos, idx) => {
      const zPos = idx % 2 === 0 ? 0.5 : -0.15;
      const uTooth = createToothCrown('molar', toothMat, 0.85);
      uTooth.rotation.x = Math.PI;
      uTooth.position.set(xPos, 0.48, zPos);
      upperJaw.add(uTooth);

      const lTooth = createToothCrown('molar', toothMat, 0.85);
      lTooth.position.set(xPos, -0.38, zPos);
      lowerJaw.add(lTooth);
    });

    // Contact indicator spheres (Left, Right, Anterior)
    const contactL = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 12), contactMat);
    contactL.position.set(-1.3, 0.06, 0.2);
    const contactR = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 12), contactMat);
    contactR.position.set(1.3, 0.06, 0.2);
    const contactAnt = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 12), contactMat);
    contactAnt.position.set(0, 0.06, -1.4);

    ctx.root.add(upperJaw, lowerJaw, contactL, contactR, contactAnt);
    ctx.root.userData = { lowerJaw, contactL, contactR, contactAnt, curX: 0, curZ: 0, curY: 0 };
  };

  const frameSandbox1 = (dt: number, _elapsed: number, ctx: ThreeSceneContext) => {
    const ud = ctx.root.userData;
    if (!ud.lowerJaw) return false;

    const { scheme: sc, excursion: exc, protrusion: prot } = sb1Ref.current;
    const tx = (exc / 100) * 0.42;
    const tz = (prot / 100) * 0.42;
    // Christensen phenomenon / disclusion in monoplane protrusion or non-balanced excursion
    const isEccentric = Math.abs(exc) > 10 || prot > 10;
    const ty = sc === 'monoplane' && prot > 15 ? -0.14 * (prot / 100) : 0;

    ud.curX = THREE.MathUtils.damp(ud.curX, tx, 9, dt);
    ud.curZ = THREE.MathUtils.damp(ud.curZ, tz, 9, dt);
    ud.curY = THREE.MathUtils.damp(ud.curY, ty, 9, dt);

    ud.lowerJaw.position.set(ud.curX, ud.curY, ud.curZ);

    // Bilateral balanced & lingualized maintain simultaneous left+right contact!
    const bilateral = sc === 'balanced' || sc === 'lingualized';
    ud.contactL.visible = bilateral || exc <= 10;
    ud.contactR.visible = bilateral || exc >= -10;
    ud.contactAnt.visible = sc === 'balanced' ? isEccentric : prot > 15 && sc === 'monoplane';

    return Math.abs(ud.curX - tx) > 0.002 || Math.abs(ud.curZ - tz) > 0.002 || Math.abs(ud.curY - ty) > 0.002;
  };

  // --- 3D SANDBOX 2: Posterior Tooth Form & Lingualized Cross-Section ---
  const initSandbox2 = (ctx: ThreeSceneContext) => {
    sb2ReqRef.current = ctx.requestRender;

    const toothMat = new THREE.MeshStandardMaterial({ color: 0xfbf8ee, roughness: 0.22 });
    const accentMat = new THREE.MeshStandardMaterial({ color: 0xc9a24b, roughness: 0.28, metalness: 0.25 });
    const buccalWarnMat = new THREE.MeshStandardMaterial({ color: 0xd94862, roughness: 0.35 });

    // Maxillary upper molar coronal cross section
    const maxGroup = new THREE.Group();
    maxGroup.position.y = 0.55;
    const maxBody = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.45, 1.3), toothMat);
    maxBody.position.y = 0.28;
    const maxBuccalCusp = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.45, 14), buccalWarnMat);
    maxBuccalCusp.rotation.x = Math.PI;
    maxBuccalCusp.position.set(0.42, -0.15, 0);
    const maxPalatalCusp = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.55, 16), accentMat);
    maxPalatalCusp.rotation.x = Math.PI;
    maxPalatalCusp.position.set(-0.42, -0.22, 0);
    maxGroup.add(maxBody, maxBuccalCusp, maxPalatalCusp);

    // Mandibular lower molar coronal cross section
    const mandGroup = new THREE.Group();
    mandGroup.position.y = -0.55;
    const mandBody = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.48, 1.3), toothMat);
    mandBody.position.y = -0.25;
    const mandBuccal = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.4, 14), toothMat);
    mandBuccal.position.set(0.42, 0.16, 0);
    const mandLingual = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.4, 14), toothMat);
    mandLingual.position.set(-0.42, 0.16, 0);
    mandGroup.add(mandBody, mandBuccal, mandLingual);

    ctx.root.add(maxGroup, mandGroup);
    ctx.root.userData = {
      maxGroup,
      mandGroup,
      maxBuccalCusp,
      maxPalatalCusp,
      mandBuccal,
      mandLingual,
      curTilt: 0.2,
    };
  };

  const frameSandbox2 = (dt: number, _elapsed: number, ctx: ThreeSceneContext) => {
    const ud = ctx.root.userData;
    if (!ud.maxBuccalCusp) return false;

    const { toothForm: tf, compCurve: cc } = sb2Ref.current;
    const cuspHeight = tf === 'anatomic' ? 1.0 : tf === 'semi' ? 0.65 : tf === 'non-anatomic' ? 0.06 : 1.15;
    const lowerCuspHeight = tf === 'lingualized' ? 0.22 : cuspHeight;

    ud.maxBuccalCusp.scale.y = tf === 'lingualized' ? 0.42 : cuspHeight;
    ud.maxPalatalCusp.scale.y = cuspHeight;
    ud.mandBuccal.scale.y = lowerCuspHeight;
    ud.mandLingual.scale.y = lowerCuspHeight;

    // Curve of Wilson / Spee tilt visualization
    const targetTilt = THREE.MathUtils.degToRad(cc * 0.6);
    ud.curTilt = THREE.MathUtils.damp(ud.curTilt, targetTilt, 8, dt);
    ud.mandGroup.rotation.x = tf === 'non-anatomic' ? 0 : ud.curTilt;
    ud.maxGroup.rotation.x = tf === 'non-anatomic' ? 0 : ud.curTilt;

    return Math.abs(ud.curTilt - targetTilt) > 0.002;
  };

  // Theilmann's Formula: Balanced Occlusion = (Condylar * Incisal) / (Plane * Curve * Cusp)
  const numerator = condylar * incisal;
  const denominator = Math.max(1, planeAngle * curveAngle * Math.max(cuspAng, 1) * 0.25);
  const theilmannRatio = numerator / (planeAngle * Math.max(curveAngle, 1) * Math.max(cuspAng, 1) * 0.2);
  const quintBalanced = theilmannRatio >= 0.78 && theilmannRatio <= 1.28;

  const incisalAngleDeg = Math.round((Math.atan2(overbiteMm, Math.max(overjetMm, 0.5)) * 180) / Math.PI);

  return (
    <LectureLayout
      meta={META}
      sandboxes3D={
        <>
          <ThreeViewport
            title="1. Dynamic Articulator & Mandibular Excursion Simulator"
            subtitle="Slide lateral excursion and protrusion to compare simultaneous contacts across Balanced, Lingualized, and Monoplane schemes."
            isDark={isDark}
            cameraPosition={[0.4, 2.3, 4.4]}
            cameraTarget={[0, 0, 0]}
            legend={[
              { label: 'Occlusal Contact Active', color: '#2EC4B6' },
              { label: 'Acrylic Arch', color: '#E6889E' },
            ]}
            onInit={initSandbox1}
            onFrame={frameSandbox1}
          >
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  ['balanced', 'Bilateral Balanced'],
                  ['lingualized', 'Lingualized'],
                  ['monoplane', 'Monoplane (0°)'],
                ] as const
              ).map(([s, lbl]) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setScheme(s)}
                  className={`flex-1 min-h-[38px] px-2.5 rounded-lg text-xs font-semibold cursor-pointer ${
                    scheme === s
                      ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#060F26]'
                      : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132552] dark:text-[#FAF8F3]'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="flex justify-between text-xs font-semibold mb-1">
                  <span>Lateral Excursion (L ↔ CR ↔ R)</span>
                  <span className="font-mono-tabular">{excursion === 0 ? 'CR' : `${excursion > 0 ? 'R' : 'L'} ${Math.abs(excursion)}%`}</span>
                </label>
                <input
                  type="range"
                  min={-100}
                  max={100}
                  value={excursion}
                  onChange={(e) => setExcursion(Number(e.target.value))}
                  className="w-full pd-slider"
                />
              </div>
              <div>
                <label className="flex justify-between text-xs font-semibold mb-1">
                  <span>Protrusion</span>
                  <span className="font-mono-tabular">{protrusion}%</span>
                </label>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={protrusion}
                  onChange={(e) => setProtrusion(Number(e.target.value))}
                  className="w-full pd-slider"
                />
              </div>
            </div>
            <p className="text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
              {scheme === 'balanced' && 'Bilateral Balanced: Simultaneous working, balancing, and protrusive contacts stabilize dentures during gliding.'}
              {scheme === 'lingualized' && 'Lingualized: Palatal cusp-in-fossa contact maintains bilateral balance without buccal cusp interferences.'}
              {scheme === 'monoplane' && 'Monoplane: Flat 0° teeth in CR with posterior disclusion in protrusion unless a balancing ramp is added.'}
            </p>
          </ThreeViewport>

          <ThreeViewport
            title="2. Posterior Tooth Form & Lingualized Cross-Section Lab"
            subtitle="Compare Anatomic (33°), Semi-anatomic (<33°), Non-anatomic (0°), and Lingualized cusp-fossa relationships."
            isDark={isDark}
            cameraPosition={[0, 1.2, 4.1]}
            cameraTarget={[0, 0, 0]}
            legend={[
              { label: 'Maxillary Palatal Cusp', color: '#C9A24B' },
              { label: 'Maxillary Buccal Cusp', color: '#D94862' },
            ]}
            onInit={initSandbox2}
            onFrame={frameSandbox2}
          >
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  ['anatomic', 'Anatomic (33°)'],
                  ['semi', 'Semi (<33°)'],
                  ['non-anatomic', '0° Flat'],
                  ['lingualized', 'Lingualized'],
                ] as const
              ).map(([tf, lbl]) => (
                <button
                  key={tf}
                  type="button"
                  onClick={() => setToothForm(tf)}
                  className={`flex-1 min-h-[38px] px-2 rounded-lg text-xs font-semibold cursor-pointer ${
                    toothForm === tf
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
                <span>Compensating Curve Pitch</span>
                <span className="font-mono-tabular">{compCurve}°</span>
              </label>
              <input
                type="range"
                min={0}
                max={25}
                value={compCurve}
                onChange={(e) => setCompCurve(Number(e.target.value))}
                className="w-full pd-slider"
              />
            </div>
            <p className="text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
              In Lingualized occlusion, the sharp maxillary palatal cusp (gold) pestle occludes in a shallow lower fossa while the buccal cusp (red) is kept out of contact.
            </p>
          </ThreeViewport>
        </>
      }
      sandboxes2D={
        <>
          <SandboxCard
            title="1. Hanau Quint & Theilmann’s Formula Balancer"
            subtitle="Adjust the 4 dentist-controlled variables to balance the patient’s fixed 33° condylar guidance."
          >
            <div className="space-y-2.5">
              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div>
                  <label className="flex justify-between font-semibold mb-1">
                    <span>Condylar (Fixed)</span>
                    <span className="font-mono-tabular">{condylar}°</span>
                  </label>
                  <input type="range" min={20} max={45} value={condylar} onChange={(e) => setCondylar(Number(e.target.value))} className="w-full pd-slider" />
                </div>
                <div>
                  <label className="flex justify-between font-semibold mb-1">
                    <span>Incisal Guidance</span>
                    <span className="font-mono-tabular">{incisal}°</span>
                  </label>
                  <input type="range" min={0} max={25} value={incisal} onChange={(e) => setIncisal(Number(e.target.value))} className="w-full pd-slider" />
                </div>
                <div>
                  <label className="flex justify-between font-semibold mb-1">
                    <span>Occlusal Plane</span>
                    <span className="font-mono-tabular">{planeAngle}°</span>
                  </label>
                  <input type="range" min={4} max={20} value={planeAngle} onChange={(e) => setPlaneAngle(Number(e.target.value))} className="w-full pd-slider" />
                </div>
                <div>
                  <label className="flex justify-between font-semibold mb-1">
                    <span>Curve × Cusp ({curveAngle}°/{cuspAng}°)</span>
                  </label>
                  <input type="range" min={0} max={33} value={cuspAng} onChange={(e) => setCuspAng(Number(e.target.value))} className="w-full pd-slider" />
                </div>
              </div>

              <div className="p-3 rounded-xl bg-[#FAF8F3] dark:bg-[#0A1635] border border-[#E6E8EC] dark:border-[#C9A24B]/20 text-xs space-y-1">
                <div className="font-mono-tabular text-[#1B3A8C] dark:text-[#D8B259] font-bold">
                  Theilmann: (Condylar × Incisal) / (Plane × Curve × Cusp)
                </div>
                <p className={quintBalanced ? 'text-emerald-700 dark:text-emerald-300 font-semibold' : 'text-amber-700 dark:text-amber-300 font-semibold'}>
                  {quintBalanced
                    ? `Balanced Equilibrium (Ratio ${theilmannRatio.toFixed(2)}): Posterior contacts remain harmonious in excursions.`
                    : `Imbalanced (Ratio ${theilmannRatio.toFixed(2)}): Adjust compensating curve or cusp angle to match condylar + incisal guidance.`}
                </p>
              </div>
              <div className="flex items-center justify-between text-[11px] text-[#3C4D70] dark:text-[#B9C4DC]">
                <span>Compensating Curve: {curveAngle}°</span>
                <input type="range" min={4} max={24} value={curveAngle} onChange={(e) => setCurveAngle(Number(e.target.value))} className="w-40 pd-slider" aria-label="Compensating Curve Angle" />
              </div>
            </div>
            <p className="text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
              Numerator (Condylar × Incisal = {numerator}) must stay proportional to denominator factors ({Math.round(denominator)} scaled).
            </p>
          </SandboxCard>

          <SandboxCard
            title="2. Incisal Guidance Overbite & Overjet Playground"
            subtitle="Observe how vertical overlap (overbite) steepens and horizontal overjet flattens incisal guidance."
          >
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="flex justify-between font-semibold mb-1">
                    <span>Vertical Overbite</span>
                    <span className="font-mono-tabular">{overbiteMm.toFixed(1)} mm</span>
                  </label>
                  <input type="range" min={0} max={5} step={0.5} value={overbiteMm} onChange={(e) => setOverbiteMm(Number(e.target.value))} className="w-full pd-slider" />
                </div>
                <div>
                  <label className="flex justify-between font-semibold mb-1">
                    <span>Horizontal Overjet</span>
                    <span className="font-mono-tabular">{overjetMm.toFixed(1)} mm</span>
                  </label>
                  <input type="range" min={0.5} max={7} step={0.5} value={overjetMm} onChange={(e) => setOverjetMm(Number(e.target.value))} className="w-full pd-slider" />
                </div>
              </div>

              <svg viewBox="0 0 340 120" className="w-full h-28 rounded-xl bg-[#FAF8F3] dark:bg-[#060F26] border border-[#E6E8EC] dark:border-[#C9A24B]/20">
                {/* Upper Incisor */}
                <path d="M 190 12 L 220 12 L 208 74 L 185 74 Z" fill="#FBF8EE" stroke="#0B1F4D" strokeWidth="1.5" />
                {/* Lower Incisor positioned by overbite/overjet */}
                <path
                  d={`M ${185 - overjetMm * 12} ${74 - overbiteMm * 8} L ${160 - overjetMm * 12} ${74 - overbiteMm * 8} L ${152 - overjetMm * 12} 112 L ${180 - overjetMm * 12} 112 Z`}
                  fill="#FBF8EE"
                  stroke="#1B3A8C"
                  strokeWidth="1.5"
                />
                <line
                  x1={185 - overjetMm * 12}
                  y1={74 - overbiteMm * 8}
                  x2={185}
                  y2={74}
                  stroke="#C9A24B"
                  strokeWidth="3"
                />
                <text x="24" y="30" fontSize="12" fontWeight="700" fill="#C9A24B">
                  Incisal Angle: {incisalAngleDeg}°
                </text>
                <text x="24" y="48" fontSize="10" fill="#3C4D70">
                  Ideal CD target: 10°–20°
                </text>
              </svg>
            </div>
            <p className="text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
              For complete dentures, minimize vertical overbite and provide modest horizontal overjet so incisal guidance stays shallow (10°–20°).
            </p>
          </SandboxCard>

          <SandboxCard
            title="3. Working vs Non-Working (Balancing) Matrix"
            subtitle="Select jaw lateral movement direction to trace which side functions as Working vs Balancing."
          >
            <div className="space-y-3">
              <div className="flex gap-1.5">
                {(
                  [
                    ['left', 'Move Jaw Left'],
                    ['centric', 'Centric Relation'],
                    ['right', 'Move Jaw Right'],
                  ] as const
                ).map(([k, lbl]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setJawSlide(k)}
                    className={`flex-1 min-h-[38px] rounded-lg text-xs font-semibold cursor-pointer ${
                      jawSlide === k
                        ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#060F26]'
                        : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132552] dark:text-[#FAF8F3]'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-[#FAF8F3] dark:bg-[#0A1635] border border-[#E6E8EC] dark:border-[#C9A24B]/20">
                  <div className="font-bold text-[#1B3A8C] dark:text-[#5B8BFF]">Left Posterior Side</div>
                  <p className="mt-1 text-[#3C4D70] dark:text-[#B9C4DC]">
                    {jawSlide === 'left' && 'WORKING SIDE: Buccal-to-buccal & lingual-to-lingual cusp alignment.'}
                    {jawSlide === 'right' && 'BALANCING (Non-Working): Maxillary palatal cusp glides along mandibular buccal incline.'}
                    {jawSlide === 'centric' && 'CENTRIC: Uniform bilateral simultaneous cusp-fossa contact.'}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-[#FAF8F3] dark:bg-[#0A1635] border border-[#E6E8EC] dark:border-[#C9A24B]/20">
                  <div className="font-bold text-[#C9A24B]">Right Posterior Side</div>
                  <p className="mt-1 text-[#3C4D70] dark:text-[#B9C4DC]">
                    {jawSlide === 'right' && 'WORKING SIDE: Buccal-to-buccal & lingual-to-lingual cusp alignment.'}
                    {jawSlide === 'left' && 'BALANCING (Non-Working): Maxillary palatal cusp stabilizes denture against tipping.'}
                    {jawSlide === 'centric' && 'CENTRIC: Uniform bilateral simultaneous cusp-fossa contact.'}
                  </p>
                </div>
              </div>
            </div>
            <p className="text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
              In complete dentures, balancing contacts prevent food bolus chewing on the working side from tipping the opposite border.
            </p>
          </SandboxCard>

          <SandboxCard
            title="4. Occlusal Scheme Clinical Selector"
            subtitle="Match patient ridge morphology and neuromuscular coordination to the optimal complete denture scheme."
          >
            <div className="space-y-3">
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ['well-formed', 'Good Ridges & Coordination'],
                    ['resorbed', 'Resorbed Ridge / Class II–III'],
                    ['uncoordinated', 'Poor Neuromuscular / Bruxer'],
                  ] as const
                ).map(([id, lbl]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setPatientType(id)}
                    className={`flex-1 min-h-[38px] px-2.5 rounded-lg text-xs font-semibold cursor-pointer ${
                      patientType === id
                        ? 'bg-[#C9A24B] text-[#060F26]'
                        : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132552] dark:text-[#FAF8F3]'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
              <div className="p-3.5 rounded-xl bg-[#FAF8F3] dark:bg-[#0A1635] border border-[#E6E8EC] dark:border-[#C9A24B]/20 text-xs space-y-1">
                {patientType === 'well-formed' && (
                  <>
                    <div className="font-bold text-[#1B3A8C] dark:text-[#D8B259]">Recommended: Bilateral Balanced Occlusion</div>
                    <p className="text-[#3C4D70] dark:text-[#B9C4DC]">
                      Delivers highest chewing efficiency and anatomic appearance when ridge height and centric relation reproducibility are good.
                    </p>
                  </>
                )}
                {patientType === 'resorbed' && (
                  <>
                    <div className="font-bold text-[#1B3A8C] dark:text-[#D8B259]">Recommended: Lingualized Occlusion</div>
                    <p className="text-[#3C4D70] dark:text-[#B9C4DC]">
                      Eliminates lateral buccal interferences while keeping bilateral balance, food-crushing efficiency, and natural maxillary tooth esthetics.
                    </p>
                  </>
                )}
                {patientType === 'uncoordinated' && (
                  <>
                    <div className="font-bold text-[#1B3A8C] dark:text-[#D8B259]">Recommended: Monoplane (Neutrocentric) 0°</div>
                    <p className="text-[#3C4D70] dark:text-[#B9C4DC]">
                      Gives horizontal freedom in centric, avoids cusp-locked lateral stress, and simplifies jaw-relation records for uncoordinated patients.
                    </p>
                  </>
                )}
              </div>
            </div>
            <p className="text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
              Occlusal plane aligns with the interpupillary line anteriorly, ala-tragus line posteriorly, and canine-to-retromolar pad in the lower arch.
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
