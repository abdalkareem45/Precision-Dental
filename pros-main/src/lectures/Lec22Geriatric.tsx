import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ThreeViewport, ThreeSceneContext } from '../components/ThreeViewport';
import { SandboxCard } from '../components/SandboxCard';
import { InteractiveQuizDeck } from '../components/InteractiveQuizDeck';
import { LectureLayout } from '../components/LectureLayout';
import { LECTURES_CATALOG } from '../data/lecturesCatalog';
import { LectureModuleProps, QuizQuestion } from '../types/lecture';

const META = LECTURES_CATALOG[10]; // lec-22

const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'l22-q1',
    prompt: 'What salivary gland histologic change occurs between young adulthood and old age, and does healthy resting flow automatically collapse?',
    options: [
      { id: 'a', text: '25–30% linear loss of acinar cells replaced by fat & connective tissue, while functional flow remains stable unless meds/disease intervene' },
      { id: 'b', text: '100% loss of parotid acini by age 65 with universal physiologic xerostomia' },
      { id: 'c', text: 'Salivary acinar cells double in size and triple flow rate after age 75' },
      { id: 'd', text: 'Fatty replacement happens only in the tongue, never salivary glands' },
    ],
    correctOptionId: 'a',
    explanation:
      'Aging brings a linear 25–30% replacement of salivary acinar cells by fat and connective tissue, yet overall saliva flow stays functionally adequate unless polypharmacy (≥5 meds) or systemic disease induces xerostomia (~20% prevalence).',
    sourceRef: 'pros 22.pdf · Age-Related Changes in Saliva',
  },
  {
    id: 'l22-q2',
    prompt: 'Which periodontal pathogen has been identified directly inside carotid/coronary atherosclerotic plaques?',
    options: [
      { id: 'a', text: 'Porphyromonas gingivalis' },
      { id: 'b', text: 'Lactobacillus acidophilus' },
      { id: 'c', text: 'Candida albicans' },
      { id: 'd', text: 'Streptococcus mutans exclusively' },
    ],
    correctOptionId: 'a',
    explanation:
      'Porphyromonas gingivalis is implicated in cardiovascular atheroma formation; viridans streptococci, A.a., E. corrodens, F. nucleatum, and B. forsythus are linked with infective endocarditis.',
    sourceRef: 'pros 22.pdf · Systemic & Oral Health Links',
  },
  {
    id: 'l22-q3',
    prompt: 'In Sharry’s psychological classification of geriatric denture patients, what does "TOLBUDS" stand for?',
    options: [
      { id: 'a', text: 'Those Overcome by Life Because of Underlying Dental Stress' },
      { id: 'b', text: 'Those Older Looking But Under-Developed Dentally' },
      { id: 'c', text: 'Those Old Long Before Useful Denture Service' },
      { id: 'd', text: 'Those Old Long Before Usual Dental Standard' },
    ],
    correctOptionId: 'd',
    explanation:
      'Sharry’s three groups: TOLBUDS (Those Old Long Before Usual Dental Standard — physically/emotionally frail prematurely), TOLAD (Those Old at Later Age in Development), and TOLN (Those Old at Later Normalcy).',
    sourceRef: 'pros 22.pdf · Sharry Psychological Classification',
  },
  {
    id: 'l22-q4',
    prompt: 'Which age bracket defines the "Oldest-Old" geriatric cohort in pros 22.pdf?',
    options: [
      { id: 'a', text: '55–64 years' },
      { id: 'b', text: '65–74 years (Young-Old)' },
      { id: 'c', text: '75–84 years (Mid-Old)' },
      { id: 'd', text: '≥ 85 years (Oldest-Old)' },
    ],
    correctOptionId: 'd',
    explanation:
      'Age stratification: 65–74 = Young-old, 75–84 = Mid-old, ≥ 85 = Oldest-old.',
    sourceRef: 'pros 22.pdf · Age Classification',
  },
];

export default function Lec22Geriatric({ isDark, onCompleteQuiz }: LectureModuleProps) {
  // 3D Sandbox 1: Age-Related Oral Changes
  const [lifeStage, setLifeStage] = useState<'young' | 'aged'>('aged');
  const [focusTissue, setFocusTissue] = useState<'tooth' | 'gland' | 'mucosa'>('tooth');

  const sb1Ref = useRef({ lifeStage, focusTissue });
  const sb1ReqRef = useRef<(() => void) | null>(null);
  useEffect(() => {
    sb1Ref.current = { lifeStage, focusTissue };
    sb1ReqRef.current?.();
  }, [lifeStage, focusTissue]);

  // 3D Sandbox 2: Elderly Neuromuscular & Prosthetic Support
  const [prosthesisType, setProsthesisType] = useState<'cd' | 'tooth-od' | 'implant-od'>('implant-od');

  const sb2Ref = useRef({ prosthesisType });
  const sb2ReqRef = useRef<(() => void) | null>(null);
  useEffect(() => {
    sb2Ref.current = { prosthesisType };
    sb2ReqRef.current?.();
  }, [prosthesisType]);

  // 2D Sandboxes
  const [ageCohort, setAgeCohort] = useState<'young-old' | 'mid-old' | 'oldest-old'>('mid-old');
  const [systemicLink, setSystemicLink] = useState<'cvd' | 'ie' | 'dm' | 'pneumonia'>('cvd');
  const [medCount, setMedCount] = useState(6);
  const [sharryGroup, setSharryGroup] = useState<'TOLBUDS' | 'TOLAD' | 'TOLN'>('TOLAD');
  const [tsdStep, setTsdStep] = useState<'tell' | 'show' | 'do'>('tell');

  // --- 3D SANDBOX 1: Aging Oral Anatomy Cutaway ---
  const initSandbox1 = (ctx: ThreeSceneContext) => {
    sb1ReqRef.current = ctx.requestRender;

    const enamelMat = new THREE.MeshStandardMaterial({ color: 0xfbf8ee, roughness: 0.2 });
    const dentinMat = new THREE.MeshStandardMaterial({ color: 0xebd79b, roughness: 0.35 });
    const pulpMat = new THREE.MeshStandardMaterial({ color: 0xd94862, roughness: 0.4 });
    const mucosaMat = new THREE.MeshStandardMaterial({ color: 0xd97a89, roughness: 0.48 });
    const acinarMat = new THREE.MeshStandardMaterial({ color: 0x6ab7ff, roughness: 0.35 });
    const fatMat = new THREE.MeshStandardMaterial({ color: 0xf4cf67, roughness: 0.5 });

    // Tooth sagittal slice (left)
    const toothGroup = new THREE.Group();
    toothGroup.position.set(-1.1, 0.1, 0);
    const enamel = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.95, 0.5), enamelMat);
    enamel.position.y = 0.45;
    const dentin = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.35, 0.54), dentinMat);
    dentin.position.y = -0.15;
    const pulp = new THREE.Mesh(new THREE.BoxGeometry(0.26, 1.0, 0.58), pulpMat);
    pulp.position.y = -0.2;
    toothGroup.add(enamel, dentin, pulp);

    // Mucosa pad (center)
    const mucosaLayer = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.36, 0.9), mucosaMat);
    mucosaLayer.position.set(0.15, -0.45, 0);

    // Salivary Gland cluster (right): healthy acini vs fatty replacement
    const glandGroup = new THREE.Group();
    glandGroup.position.set(1.35, 0.1, 0);
    const acini: THREE.Mesh[] = [];
    for (let i = 0; i < 12; i++) {
      const ac = new THREE.Mesh(
        new THREE.SphereGeometry(0.18, 14, 14),
        i < 4 ? fatMat : acinarMat
      );
      ac.position.set(((i % 3) - 1) * 0.34, Math.floor(i / 3) * 0.34 - 0.45, (i % 2) * 0.25);
      acini.push(ac);
      glandGroup.add(ac);
    }

    ctx.root.add(toothGroup, mucosaLayer, glandGroup);
    ctx.root.userData = { enamel, enamelMat, pulp, mucosaLayer, acini, acinarMat, fatMat };
  };

  const frameSandbox1 = (_dt: number, _elapsed: number, ctx: ThreeSceneContext) => {
    const ud = ctx.root.userData;
    if (!ud.enamel) return false;

    const { lifeStage: ls } = sb1Ref.current;
    const aged = ls === 'aged';

    // Aged tooth: attrition shortens crown, secondary dentin narrows pulp, darker hue
    ud.enamel.scale.y = aged ? 0.72 : 1.0;
    ud.enamelMat.color.setHex(aged ? 0xebddb3 : 0xfbf8ee);
    ud.pulp.scale.set(aged ? 0.45 : 1.0, aged ? 0.65 : 1.0, 1);

    // Aged mucosa thins
    ud.mucosaLayer.scale.y = aged ? 0.48 : 1.0;

    // Salivary gland: 25-30% acinar replacement by adipose/fibrous tissue (~4 of 12 lobules in aged vs 0 in young)
    ud.acini.forEach((ac: THREE.Mesh, idx: number) => {
      ac.material = aged && idx < 4 ? ud.fatMat : ud.acinarMat;
    });

    return false;
  };

  // --- 3D SANDBOX 2: Neuromuscular & Prosthetic Support ---
  const initSandbox2 = (ctx: ThreeSceneContext) => {
    sb2ReqRef.current = ctx.requestRender;

    const boneMat = new THREE.MeshStandardMaterial({ color: 0xe6dbc4, roughness: 0.6 });
    const rootMat = new THREE.MeshStandardMaterial({ color: 0xfbf8ee, roughness: 0.25 });
    const tiMat = new THREE.MeshStandardMaterial({ color: 0x9aa6b8, roughness: 0.25, metalness: 0.85 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xc9a24b, roughness: 0.22, metalness: 0.82 });
    const dentureMat = new THREE.MeshStandardMaterial({ color: 0xe6889e, roughness: 0.26, transparent: true, opacity: 0.78 });

    const ridge = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.72, 1.25), boneMat);
    ridge.position.y = -0.65;

    const denture = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.36, 1.2), dentureMat);
    denture.position.y = 0.05;

    const canineL = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.78, 16), rootMat);
    canineL.position.set(-0.85, -0.45, 0);
    const canineR = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.78, 16), rootMat);
    canineR.position.set(0.85, -0.45, 0);

    const impL = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.16, 0.88, 16), tiMat);
    impL.position.set(-0.85, -0.5, 0);
    const impR = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.16, 0.88, 16), tiMat);
    impR.position.set(0.85, -0.5, 0);

    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.7, 14), goldMat);
    bar.rotation.z = Math.PI / 2;
    bar.position.set(0, -0.02, 0);

    ctx.root.add(ridge, denture, canineL, canineR, impL, impR, bar);
    ctx.root.userData = { ridge, denture, canineL, canineR, impL, impR, bar };
  };

  const frameSandbox2 = (_dt: number, elapsed: number, ctx: ThreeSceneContext) => {
    const ud = ctx.root.userData;
    if (!ud.ridge) return false;

    const pt = sb2Ref.current.prosthesisType;
    ud.canineL.visible = pt === 'tooth-od';
    ud.canineR.visible = pt === 'tooth-od';
    ud.impL.visible = pt === 'implant-od';
    ud.impR.visible = pt === 'implant-od';
    ud.bar.visible = pt === 'implant-od';

    // Conventional CD loses bone height and wobbles slightly under lateral tongue/cheek forces
    ud.ridge.scale.y = pt === 'cd' ? 0.55 : 1.0;
    ud.denture.rotation.z = pt === 'cd' ? Math.sin(elapsed * 2.5) * 0.05 : 0;
    return pt === 'cd';
  };

  return (
    <LectureLayout
      meta={META}
      sandboxes3D={
        <>
          <ThreeViewport
            title="1. Age-Related Oral, Dental & Salivary Changes Explorer"
            subtitle="Toggle Young Baseline vs Geriatric State across tooth/pulp sclerosis, thinned mucosa, and 25–30% salivary acinar fat replacement."
            isDark={isDark}
            cameraPosition={[0.4, 1.1, 4.1]}
            cameraTarget={[0.1, -0.1, 0]}
            legend={[
              { label: 'Functional Acini', color: '#6AB7FF' },
              { label: 'Fat / CT Replacement', color: '#F4CF67' },
              { label: 'Pulp / Mucosa', color: '#D94862' },
            ]}
            onInit={initSandbox1}
            onFrame={frameSandbox1}
          >
            <div className="flex flex-wrap gap-2 justify-between">
              <div className="flex gap-1.5">
                {(['young', 'aged'] as const).map((ls) => (
                  <button
                    key={ls}
                    type="button"
                    onClick={() => setLifeStage(ls)}
                    className={`min-h-[38px] px-3.5 rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                      lifeStage === ls ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#060F26]' : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132552] dark:text-[#FAF8F3]'
                    }`}
                  >
                    {ls === 'young' ? 'Young Baseline' : 'Aged Tissue'}
                  </button>
                ))}
              </div>
              <div className="flex gap-1">
                {(
                  [
                    ['tooth', 'Tooth & Pulp'],
                    ['mucosa', 'Mucosa'],
                    ['gland', 'Salivary Gland'],
                  ] as const
                ).map(([ft, lbl]) => (
                  <button
                    key={ft}
                    type="button"
                    onClick={() => setFocusTissue(ft)}
                    className={`min-h-[38px] px-2.5 rounded-lg text-xs font-semibold cursor-pointer ${
                      focusTissue === ft ? 'bg-[#C9A24B] text-[#060F26]' : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132552] dark:text-[#FAF8F3]'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>
            <p className="text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
              {focusTissue === 'tooth' && 'Tooth aging: Incisal attrition/erosion, secondary dentin & tubular sclerosis narrowing pulp chamber, slowed cementum -> root caries.'}
              {focusTissue === 'mucosa' && 'Mucosa aging: Epithelial thinning, reduced keratinization, collagen/elastin loss, and slower wound healing.'}
              {focusTissue === 'gland' && 'Saliva aging: 25–30% linear acinar cell loss replaced by fat/CT, yet functional flow persists unless compromised by medications/disease.'}
            </p>
          </ThreeViewport>

          <ThreeViewport
            title="2. Elderly Neuromuscular & Prosthetic Support Lab"
            subtitle="Compare stability, bone preservation, and adaptation across Conventional CD, Tooth Overdenture, and Implant Overdenture."
            isDark={isDark}
            cameraPosition={[2.4, 1.4, 3.6]}
            cameraTarget={[0, -0.1, 0]}
            onInit={initSandbox2}
            onFrame={frameSandbox2}
          >
            <div className="flex gap-1.5">
              {(
                [
                  ['cd', 'Conventional CD'],
                  ['tooth-od', 'Tooth Overdenture'],
                  ['implant-od', 'Implant Overdenture'],
                ] as const
              ).map(([pt, lbl]) => (
                <button
                  key={pt}
                  type="button"
                  onClick={() => setProsthesisType(pt)}
                  className={`flex-1 min-h-[38px] px-2 rounded-lg text-xs font-semibold cursor-pointer ${
                    prosthesisType === pt ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#060F26]' : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132552] dark:text-[#FAF8F3]'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
            <p className="text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
              {prosthesisType === 'cd' && 'Conventional CD: Relies solely on weakened geriatric oral musculature and resorbing mucosa.'}
              {prosthesisType === 'tooth-od' && 'Tooth Overdenture: Retains PDL mechanoreceptor proprioception and preserves anterior alveolar bone.'}
              {prosthesisType === 'implant-od' && 'Implant Overdenture: Eliminates denture wobble and dramatically elevates chewing efficiency for frail patients.'}
            </p>
          </ThreeViewport>
        </>
      }
      sandboxes2D={
        <>
          <SandboxCard
            title="1. Age Cohorts & Systemic–Oral Pathobiology Network"
            subtitle="Stratify geriatric age cohorts and trace how oral biofilms impact 5 major systemic conditions."
          >
            <div className="space-y-3">
              <div className="flex gap-1.5">
                {(
                  [
                    ['young-old', '65–74 Young-Old'],
                    ['mid-old', '75–84 Mid-Old'],
                    ['oldest-old', '≥85 Oldest-Old'],
                  ] as const
                ).map(([k, lbl]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setAgeCohort(k)}
                    className={`flex-1 min-h-[36px] px-2 rounded-lg text-[11px] font-semibold cursor-pointer ${
                      ageCohort === k ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#060F26]' : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132552] dark:text-[#FAF8F3]'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ['cvd', 'CVD / Atheroma'],
                    ['ie', 'Infective Endocarditis'],
                    ['dm', 'Diabetes Mellitus'],
                    ['pneumonia', 'Aspiration Pneumonia'],
                  ] as const
                ).map(([k, lbl]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setSystemicLink(k)}
                    className={`flex-1 min-h-[36px] px-2 rounded-lg text-[11px] font-semibold cursor-pointer ${
                      systemicLink === k ? 'bg-[#C9A24B] text-[#060F26]' : 'bg-[#FAF8F3] dark:bg-[#132552] text-[#0B1F4D] dark:text-[#FAF8F3] border border-[#D5DBE6] dark:border-[#C9A24B]/20'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
              <div className="p-3 rounded-xl bg-[#FAF8F3] dark:bg-[#0A1635] border border-[#E6E8EC] dark:border-[#C9A24B]/20 text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
                {systemicLink === 'cvd' && 'Cardiovascular Disease: Periodontal pathogen Porphyromonas gingivalis detected inside atherosclerotic plaques.'}
                {systemicLink === 'ie' && 'Infective Endocarditis: Viridans streptococci, A.a., Eikenella corrodens, Fusobacterium nucleatum, & B. forsythus seed bacteremias.'}
                {systemicLink === 'dm' && 'Diabetes Mellitus: Bidirectional link exacerbating periodontal destruction, xerostomia, and candidiasis.'}
                {systemicLink === 'pneumonia' && 'Respiratory / Aspiration Pneumonia: Oral/denture plaque pathogens aspirated in frail elderly (plus Rheumatoid Arthritis inflammation link).'}
              </div>
            </div>
            <p className="text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
              86% of older adults present with at least one chronic systemic disorder; genetic disorders like Progeria, Cockayne’s, and Werner’s accelerate aging.
            </p>
          </SandboxCard>

          <SandboxCard
            title="2. Polypharmacy (≥5 Meds) & Xerostomia Screener"
            subtitle="Slide daily medication count to check polypharmacy threshold, xerostomia risk (~20%), and taste disturbance."
          >
            <div className="space-y-3">
              <div>
                <label className="flex justify-between text-xs font-semibold mb-1">
                  <span>Daily Concurrent Medications</span>
                  <span className="font-mono-tabular">{medCount} medications</span>
                </label>
                <input type="range" min={0} max={12} value={medCount} onChange={(e) => setMedCount(Number(e.target.value))} className="w-full pd-slider" />
              </div>
              <div className={`p-3 rounded-xl text-xs font-semibold ${medCount >= 5 ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 border border-amber-400/40' : 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 border border-emerald-400/40'}`}>
                {medCount >= 5
                  ? `Polypharmacy Alert (≥5 meds): Elevated drug-induced xerostomia risk (~20% older adult prevalence), undermining denture adhesion.`
                  : `Below polypharmacy threshold (<5 meds): Screen antihypertensives, anticholinergics, and antidepressants for dry mouth.`}
              </div>
              <p className="text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
                <strong>Taste Loss:</strong> Driven by tongue depapillation/fissuring, olfactory decline, denture palatal coverage, and drugs (antibiotics, griseofulvin, anticonvulsants).
              </p>
            </div>
            <p className="text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
              Edentulous patients often exhibit apparent tongue enlargement spreading into empty occlusal space.
            </p>
          </SandboxCard>

          <SandboxCard
            title="3. Sharry Psychological Classification Lab"
            subtitle="Explore TOLBUDS, TOLAD, and TOLN personality profiles plus 4 geriatric psychological challenges."
          >
            <div className="space-y-3">
              <div className="flex gap-2">
                {(['TOLBUDS', 'TOLAD', 'TOLN'] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setSharryGroup(g)}
                    className={`flex-1 min-h-[38px] rounded-lg text-xs font-bold cursor-pointer ${
                      sharryGroup === g ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#060F26]' : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132552] dark:text-[#FAF8F3]'
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
              <div className="p-3.5 rounded-xl bg-[#FAF8F3] dark:bg-[#0A1635] border border-[#E6E8EC] dark:border-[#C9A24B]/20 text-xs text-[#3C4D70] dark:text-[#B9C4DC] space-y-1">
                {sharryGroup === 'TOLBUDS' && <p><strong className="text-[#0B1F4D] dark:text-[#FAF8F3]">Those Old Long Before Usual Dental Standard:</strong> Chronologically younger but medically/emotionally frail; need gentle empathy and realistic prognosis.</p>}
                {sharryGroup === 'TOLAD' && <p><strong className="text-[#0B1F4D] dark:text-[#FAF8F3]">Those Old at Later Age in Development:</strong> Transitional elderly adapting slowly to new prostheses; copy dentures preserve learned muscle patterns.</p>}
                {sharryGroup === 'TOLN' && <p><strong className="text-[#0B1F4D] dark:text-[#FAF8F3]">Those Old at Later Normalcy:</strong> Well-adjusted, vigorous older adults who cooperate well and tolerate standard prosthodontic care.</p>}
              </div>
              <p className="text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
                <strong>4 Disorders to Screen:</strong> Anxiety · Depression · Conversion hysteria · Body image disturbance.
              </p>
            </div>
            <p className="text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
              7 dentist traits: empathy, patience, clear communication, gentleness, unhurried pace, respect, and realism.
            </p>
          </SandboxCard>

          <SandboxCard
            title="4. Tell–Show–Do & Caregiver Guidance Sequencer"
            subtitle="Step through the behavioral communication model for cognitively or sensory-impaired patients."
          >
            <div className="space-y-3">
              <div className="flex gap-2">
                {(
                  [
                    ['tell', '1. TELL'],
                    ['show', '2. SHOW'],
                    ['do', '3. DO'],
                  ] as const
                ).map(([k, lbl]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setTsdStep(k)}
                    className={`flex-1 min-h-[38px] rounded-lg text-xs font-bold cursor-pointer ${
                      tsdStep === k ? 'bg-[#C9A24B] text-[#060F26]' : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#132552] dark:text-[#FAF8F3]'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
              <div className="p-3.5 rounded-xl bg-[#FAF8F3] dark:bg-[#0A1635] border border-[#E6E8EC] dark:border-[#C9A24B]/20 text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
                {tsdStep === 'tell' && 'TELL: Speak clearly face-to-face (helpful for presbycusis/hearing loss) explaining denture insertion and brushing in simple phrases.'}
                {tsdStep === 'show' && 'SHOW: Demonstrate visually using a large model, soft denture brush, and soak container with patient and caregiver.'}
                {tsdStep === 'do' && 'DO: Guide the patient’s or caregiver’s hands directly to seat, remove, and clean over a water-filled basin to prevent fracture.'}
              </div>
            </div>
            <p className="text-xs text-[#3C4D70] dark:text-[#B9C4DC]">
              Always soak prostheses nightly out of the mouth to avoid denture stomatitis and aspiration risk.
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
