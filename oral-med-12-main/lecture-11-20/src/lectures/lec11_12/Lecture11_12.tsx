import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ThreeViewport, type ThreeSceneContext, type ThreeSceneController } from '../../components/ThreeViewport';
import { SandboxShell } from '../../components/SandboxShell';
import { LECTURES_META } from '../../data/lecturesMeta';
import { LectureScaffold } from '../../components/LectureScaffold';

interface LectureProps {
  isDark: boolean;
  onQuizCompleted: (lectureId: string) => void;
}

type CleavageDisease = 'normal' | 'pemphigus' | 'bp' | 'mmp' | 'eba';

const CLEAVAGE_DATA: Record<
  CleavageDisease,
  {
    label: string;
    target: string;
    plane: string;
    dif: string;
    nikolsky: string;
    oralPct: string;
    color: string;
  }
> = {
  normal: {
    label: 'Normal Mucosa',
    target: 'Intact DSG3/DSG1 desmosomes + BP180/Type VII hemidesmosomes',
    plane: 'No tissue cleavage',
    dif: 'Negative immunofluorescence',
    nikolsky: 'Negative',
    oralPct: 'Healthy stratified squamous barrier',
    color: '#10b981',
  },
  pemphigus: {
    label: 'Pemphigus Vulgaris',
    target: 'IgG anti-Desmoglein 3 (mucosal) & DSG1 (mucocutaneous)',
    plane: 'Intraepithelial suprabasilar acantholysis ("tombstone" basal row)',
    dif: 'Intercellular "chicken-wire" IgG in epithelium',
    nikolsky: 'Strongly Positive (fragile, easily ruptured bullae)',
    oralPct: '80–90% oral involvement; ~60% first sign',
    color: '#ef4444',
  },
  bp: {
    label: 'Bullous Pemphigoid',
    target: 'IgG anti-BP180 / BP230 hemidesmosomal antigens + complement',
    plane: 'Subepithelial split at Lamina Lucida; eosinophil-rich infiltrate',
    dif: 'Linear IgG & C3 along basement membrane zone',
    nikolsky: 'Usually Negative (tense blisters, rarely extend peripherally)',
    oralPct: '10–20% oral involvement (desquamative gingivitis)',
    color: '#f59e0b',
  },
  mmp: {
    label: 'Mucous Membrane Pemphigoid',
    target: 'Lamina lucida / lamina densa autoantigens + C3',
    plane: 'Subepithelial BMZ cleavage with scarring tendency (ocular risk)',
    dif: 'Linear IgG/C3 at Basement Membrane Zone',
    nikolsky: 'Variable positive on inflamed gingiva',
    oralPct: '>90% oral involvement (desquamative gingivitis)',
    color: '#3b82f6',
  },
  eba: {
    label: 'Epidermolysis Bullosa Acquisita',
    target: 'IgG anti-Type VII Collagen anchoring fibrils',
    plane: 'Deep sub-lamina densa cleavage below basement membrane',
    dif: 'Thick linear IgG along sub-lamina densa floor',
    nikolsky: 'Positive in trauma-prone mechanobullous sites',
    oralPct: 'Classic mechanobullous or inflammatory neutrophil-rich subtype',
    color: '#a855f7',
  },
};

type OralSiteKey = 'ras-minor' | 'ras-major' | 'mmp-gingiva' | 'nec-palate' | 'riga-tongue';

const ORAL_SITE_INFO: Record<
  OralSiteKey,
  { title: string; site: string; morphology: string; action: string }
> = {
  'ras-minor': {
    title: 'RAS Minor (80% of RAS)',
    site: 'Labial / Buccal Mucosa (non-keratinized)',
    morphology: '<10 mm ovoid ulcer, yellow-grey pseudomembrane, erythematous halo',
    action: 'Heals in 10–14 days without scarring; rule out B12/iron/folate/celiac if frequent.',
  },
  'ras-major': {
    title: 'RAS Major (Sutton Disease)',
    site: 'Soft Palate / Tonsillar Fauces / Posterior Mucosa',
    morphology: '>10 mm deep crateriform ulcer lasting 2–6+ weeks',
    action: 'Heals with scarring; exclude HIV/Crohn/Behçet; often requires systemic therapy.',
  },
  'mmp-gingiva': {
    title: 'Desquamative Gingivitis (MMP / PV)',
    site: 'Attached & Marginal Gingiva',
    morphology: 'Fiery red, sloughing painful gingiva with intact/ruptured vesicles',
    action: 'Perilesional biopsy + DIF; soft custom occlusal tray + topical potent steroid.',
  },
  'nec-palate': {
    title: 'Necrotizing Sialometaplasia',
    site: 'Posterior Hard Palate (unilateral/bilateral)',
    morphology: '1–3 cm deep punched-out ischemic ulcer mimicking SCC / MEC',
    action: 'Biopsy to exclude carcinoma; self-resolves spontaneously over 3–12 weeks.',
  },
  'riga-tongue': {
    title: 'Riga-Fede / Traumatic Ulcerative Granuloma',
    site: 'Ventral / Lateral Tongue',
    morphology: 'Chronic indurated solitary ulcer with eosinophil-rich infiltrate',
    action: 'Smooth sharp tooth/natal tooth; biopsy persistent >2 wk ulcers to rule out CD30+ lymphoma/SCC.',
  },
};

export default function Lecture11_12({ isDark, onQuizCompleted }: LectureProps) {
  const meta = LECTURES_META[0];

  // 3D Sandbox 1 state
  const [disease, setDisease] = useState<CleavageDisease>('pemphigus');
  const [shear, setShear] = useState<number>(60);
  const [showDif, setShowDif] = useState<boolean>(true);
  const diseaseRef = useRef(disease);
  const shearRef = useRef(shear);
  const showDifRef = useRef(showDif);
  const reqRender1Ref = useRef<() => void>(() => {});

  useEffect(() => {
    diseaseRef.current = disease;
    shearRef.current = shear;
    showDifRef.current = showDif;
    reqRender1Ref.current();
  }, [disease, shear, showDif]);

  // 3D Sandbox 2 state
  const [selectedSite, setSelectedSite] = useState<OralSiteKey>('ras-minor');
  const selectedSiteRef = useRef(selectedSite);
  const reqRender2Ref = useRef<() => void>(() => {});
  useEffect(() => {
    selectedSiteRef.current = selectedSite;
    reqRender2Ref.current();
  }, [selectedSite]);

  // 2D Sandbox 1: RAS Subtype & Timeline
  const [rasType, setRasType] = useState<'minor' | 'major' | 'herpetiform' | 'severe-minor'>('minor');
  const [rasDay, setRasDay] = useState<number>(4);

  // 2D Sandbox 2: Biopsy Edge Picker
  const [biopsyZone, setBiopsyZone] = useState<'center' | 'edge' | 'distant'>('edge');

  // 2D Sandbox 3: Therapeutic & Drug Safety Lab
  const [drugStep, setDrugStep] = useState<'topical' | 'dapsone' | 'prednisone' | 'thalidomide'>('dapsone');
  const [g6pdDeficient, setG6pdDeficient] = useState<boolean>(false);
  const [pregnantRisk, setPregnantRisk] = useState<boolean>(false);

  // 2D Sandbox 4: Behcet & Single Ulcer Triage
  const [behcetChecks, setBehcetChecks] = useState<{
    oral: boolean;
    genital: boolean;
    ocular: boolean;
    pathergy: boolean;
  }>({ oral: true, genital: true, ocular: false, pathergy: true });
  const [ulcerDurationWk, setUlcerDurationWk] = useState<number>(3);
  const [induratedEdge, setInduratedEdge] = useState<boolean>(true);

  const setupCleavage3D = (ctx: ThreeSceneContext): ThreeSceneController => {
    reqRender1Ref.current = ctx.requestRender;
    ctx.camera.position.set(3.4, 2.3, 4.6);
    ctx.controls.target.set(0, 0.2, 0);

    const root = new THREE.Group();
    ctx.scene.add(root);

    // 1. Lamina Propria / Submucosa (Base)
    const submucosa = new THREE.Mesh(
      new THREE.BoxGeometry(4.2, 0.9, 2.6),
      new THREE.MeshStandardMaterial({ color: 0xc26378, roughness: 0.72, metalness: 0.04 })
    );
    submucosa.position.y = -1.0;
    submucosa.receiveShadow = true;
    root.add(submucosa);

    // Blood vessels inside submucosa
    const vesselMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.45 });
    for (let i = -1.4; i <= 1.4; i += 0.7) {
      const v = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.55, 12), vesselMat);
      v.rotation.x = Math.PI / 2;
      v.position.set(i, -0.9, 0);
      root.add(v);
    }

    // 2. Lamina Densa & Type VII Anchoring Fibrils
    const laminaDensa = new THREE.Mesh(
      new THREE.BoxGeometry(4.2, 0.12, 2.6),
      new THREE.MeshStandardMaterial({ color: 0x6b21a8, roughness: 0.5, emissive: 0x000000 })
    );
    laminaDensa.position.y = -0.45;
    root.add(laminaDensa);

    // Anchoring fibrils (Type VII collagen)
    const fibrilGroup = new THREE.Group();
    const fibrilMat = new THREE.MeshStandardMaterial({ color: 0xa855f7, roughness: 0.35 });
    for (let x = -1.6; x <= 1.6; x += 0.53) {
      const fib = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.24, 10), fibrilMat);
      fib.position.set(x, -0.58, 0.9);
      fibrilGroup.add(fib);
    }
    root.add(fibrilGroup);

    // 3. Lamina Lucida + Hemidesmosomes (BP180 / BP230)
    const laminaLucida = new THREE.Mesh(
      new THREE.BoxGeometry(4.2, 0.1, 2.6),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.45, emissive: 0x000000 })
    );
    laminaLucida.position.y = -0.32;
    root.add(laminaLucida);

    // 4. Basal Cell Row ("Tombstones" in Pemphigus)
    const basalGroup = new THREE.Group();
    const basalMat = new THREE.MeshStandardMaterial({ color: 0xd9777f, roughness: 0.55 });
    for (let x = -1.75; x <= 1.75; x += 0.5) {
      for (let z = -0.8; z <= 0.8; z += 0.8) {
        const cell = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.26, 6, 12), basalMat);
        cell.position.set(x, 0.02, z);
        cell.castShadow = true;
        basalGroup.add(cell);
      }
    }
    root.add(basalGroup);

    // 5. Suprabasilar Spinous & Superficial Epithelium
    const upperEpiGroup = new THREE.Group();
    const epiMat = new THREE.MeshStandardMaterial({
      color: 0xeeb0b6,
      roughness: 0.48,
      metalness: 0.02,
    });
    const upperBlock = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.85, 2.6), epiMat);
    upperBlock.position.y = 0.82;
    upperBlock.castShadow = true;
    upperEpiGroup.add(upperBlock);

    // Desmosome connectors (DSG3/DSG1)
    const dsgMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.3,
      roughness: 0.3,
    });
    const dsgNodes: THREE.Mesh[] = [];
    for (let x = -1.5; x <= 1.5; x += 0.6) {
      const node = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 12), dsgMat);
      node.position.set(x, 0.34, 1.25);
      upperEpiGroup.add(node);
      dsgNodes.push(node);
    }
    root.add(upperEpiGroup);

    // 6. Subepithelial / Intraepithelial Fluid Blister Mesh
    const fluidMat = new THREE.MeshStandardMaterial({
      color: 0xfde047,
      transparent: true,
      opacity: 0.52,
      depthWrite: false,
      roughness: 0.22,
    });
    const fluidMesh = new THREE.Mesh(new THREE.SphereGeometry(1.35, 24, 18), fluidMat);
    fluidMesh.scale.set(1.2, 0.25, 0.75);
    root.add(fluidMesh);

    return {
      update: () => {
        const d = diseaseRef.current;
        const s = shearRef.current / 100;
        const dif = showDifRef.current;

        // Reset positions
        upperEpiGroup.position.set(0, 0, 0);
        basalGroup.position.set(0, 0, 0);
        laminaLucida.position.y = -0.32;
        laminaDensa.position.y = -0.45;
        fluidMesh.visible = d !== 'normal';

        // Reset emissives
        dsgMat.emissive.setHex(0x0ea5e9);
        dsgMat.emissiveIntensity = 0.2;
        (laminaLucida.material as THREE.MeshStandardMaterial).emissive.setHex(0x000000);
        (laminaDensa.material as THREE.MeshStandardMaterial).emissive.setHex(0x000000);

        if (d === 'pemphigus') {
          const lift = 0.18 + s * 0.68;
          upperEpiGroup.position.set(s * 0.45, lift, 0);
          fluidMesh.position.set(s * 0.1, 0.32 + lift * 0.4, 0);
          fluidMesh.scale.set(1.15, 0.15 + s * 0.28, 0.72);
          dsgMat.emissive.setHex(dif ? 0x22c55e : 0xef4444);
          dsgMat.emissiveIntensity = dif ? 1.4 : 0.7;
        } else if (d === 'bp' || d === 'mmp') {
          const lift = 0.22 + s * 0.55;
          upperEpiGroup.position.set(0, lift, 0);
          basalGroup.position.set(0, lift, 0);
          fluidMesh.position.set(0, -0.22 + lift * 0.45, 0);
          fluidMesh.scale.set(1.1, 0.18 + s * 0.25, 0.72);
          (laminaLucida.material as THREE.MeshStandardMaterial).emissive.setHex(
            dif ? 0x22c55e : 0xf59e0b
          );
          (laminaLucida.material as THREE.MeshStandardMaterial).emissiveIntensity = dif ? 1.4 : 0.5;
        } else if (d === 'eba') {
          const lift = 0.2 + s * 0.5;
          upperEpiGroup.position.set(0, lift, 0);
          basalGroup.position.set(0, lift, 0);
          laminaLucida.position.y = -0.32 + lift;
          laminaDensa.position.y = -0.45 + lift;
          fluidMesh.position.set(0, -0.52 + lift * 0.45, 0);
          fluidMesh.scale.set(1.1, 0.18 + s * 0.22, 0.72);
          (laminaDensa.material as THREE.MeshStandardMaterial).emissive.setHex(
            dif ? 0x22c55e : 0xa855f7
          );
          (laminaDensa.material as THREE.MeshStandardMaterial).emissiveIntensity = dif ? 1.4 : 0.6;
        }
      },
    };
  };

  const setupOralAtlas3D = (ctx: ThreeSceneContext): ThreeSceneController => {
    reqRender2Ref.current = ctx.requestRender;
    ctx.camera.position.set(0, 2.3, 4.9);
    ctx.controls.target.set(0, 0.1, 0.2);

    const group = new THREE.Group();
    ctx.scene.add(group);

    // Lower jaw / Mandibular arch base
    const archMat = new THREE.MeshStandardMaterial({ color: 0xe6a1a8, roughness: 0.6 });
    const palateMat = new THREE.MeshStandardMaterial({ color: 0xd98993, roughness: 0.55 });
    const toothMat = new THREE.MeshStandardMaterial({ color: 0xfaf6ec, roughness: 0.22, metalness: 0.05 });

    // U-shaped mandibular mucosal floor
    const floorDisc = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.55, 0.35, 32), archMat);
    floorDisc.position.y = -0.45;
    group.add(floorDisc);

    // Hard & Soft Palate dome vaulted horizontally above oral cavity
    const palate = new THREE.Mesh(
      new THREE.SphereGeometry(1.55, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.42),
      new THREE.MeshStandardMaterial({ color: 0xd98993, roughness: 0.55, side: THREE.DoubleSide })
    );
    palate.scale.set(0.95, 0.55, 1.05);
    palate.position.set(0, 0.74, -0.15);
    group.add(palate);

    // Upper alveolar arch reference & crowns
    for (let i = -3.5; i <= 3.5; i += 1) {
      const ang = (i / 4.2) * 1.25;
      const uCrown = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.3, 0.24), toothMat);
      uCrown.position.set(Math.sin(ang) * 1.42, 0.7, Math.cos(ang) * 1.3 - 0.1);
      uCrown.rotation.y = ang;
      group.add(uCrown);
    }

    // Lower Dental Arch (8 composite crowns)
    for (let i = -3.5; i <= 3.5; i += 1) {
      const ang = (i / 4.2) * 1.25;
      const crown = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.38, 0.26), toothMat);
      crown.position.set(Math.sin(ang) * 1.45, -0.1, Math.cos(ang) * 1.35 - 0.1);
      crown.rotation.y = ang;
      group.add(crown);
    }

    // Tongue composite body
    const tongue = new THREE.Mesh(
      new THREE.SphereGeometry(0.95, 24, 18),
      new THREE.MeshStandardMaterial({ color: 0xd66b78, roughness: 0.65 })
    );
    tongue.scale.set(0.82, 0.36, 1.12);
    tongue.position.set(0, -0.12, -0.05);
    group.add(tongue);

    // Active gold selection halo ring
    const selHalo = new THREE.Mesh(
      new THREE.TorusGeometry(0.26, 0.032, 10, 26),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xc9a24b, emissiveIntensity: 1.0 })
    );
    group.add(selHalo);

    // Clickable anatomical lesion nodes
    const markers: { key: OralSiteKey; mesh: THREE.Mesh }[] = [];
    const specs: { key: OralSiteKey; pos: [number, number, number]; hex: number }[] = [
      { key: 'ras-minor', pos: [0.0, -0.14, 1.56], hex: 0xfacc15 },
      { key: 'ras-major', pos: [0.46, 0.96, -0.82], hex: 0xf97316 },
      { key: 'mmp-gingiva', pos: [-1.05, -0.04, 1.15], hex: 0xef4444 },
      { key: 'nec-palate', pos: [-0.42, 1.24, -0.1], hex: 0xa855f7 },
      { key: 'riga-tongue', pos: [0.64, 0.08, 0.38], hex: 0x38bdf8 },
    ];

    specs.forEach((s) => {
      const mat = new THREE.MeshStandardMaterial({
        color: s.hex,
        emissive: s.hex,
        emissiveIntensity: 0.4,
        roughness: 0.25,
      });
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.16, 18, 18), mat);
      m.position.set(...s.pos);
      m.userData.siteKey = s.key;
      group.add(m);
      markers.push({ key: s.key, mesh: m });
    });

    ctx.setPickables(markers.map((m) => m.mesh));

    return {
      onSelect: (obj) => {
        const key = obj.userData.siteKey as OralSiteKey | undefined;
        if (key) setSelectedSite(key);
      },
      update: (_dt, elapsed) => {
        const active = selectedSiteRef.current;
        markers.forEach((m) => {
          const isSel = m.key === active;
          const pulse = isSel ? 1.28 + Math.sin(elapsed * 4) * 0.12 : 0.95;
          m.mesh.scale.setScalar(pulse);
          const mat = m.mesh.material as THREE.MeshStandardMaterial;
          mat.emissiveIntensity = isSel ? 1.25 : 0.35;
          if (isSel) {
            selHalo.position.copy(m.mesh.position);
            selHalo.rotation.x = Math.PI / 2 + Math.sin(elapsed * 2) * 0.25;
            selHalo.rotation.y = elapsed * 1.1;
          }
        });
      },
    };
  };

  const info1 = CLEAVAGE_DATA[disease];
  const siteInfo = ORAL_SITE_INFO[selectedSite];

  // RAS Subtype computed details
  const rasDetails = {
    minor: { name: 'RAS Minor (80%)', size: '3–10 mm', count: '1–5 ulcers', heal: '10–14 days', scar: 'No scarring', maxDay: 14 },
    major: { name: 'RAS Major (Sutton)', size: '10–30 mm', count: '1–10 deep ulcers', heal: '2–6+ weeks', scar: 'Heals with scar', maxDay: 42 },
    herpetiform: { name: 'Herpetiform RAS', size: '1–2 mm crops', count: '10–100 coalescing', heal: '10–14 days', scar: 'Rare scarring', maxDay: 14 },
    'severe-minor': { name: 'Severe Minor RAS', size: '3–10 mm', count: 'Continuous overlapping crops', heal: 'Chronic cycles', scar: 'No scarring', maxDay: 28 },
  }[rasType];

  const rasPhase =
    rasDay <= 2
      ? 'Prodrome (2–48 h): Tingling/burning premonitory sensation before mucosal break'
      : rasDay <= 4
      ? 'Pre-ulcerative / Early Ulcer: Localized erythematous macule → white papule → epithelial breakdown'
      : rasDay <= Math.round(rasDetails.maxDay * 0.7)
      ? 'Ulcerative Peak: Yellow-grey fibrinous pseudomembrane with intense pain & erythematous halo'
      : rasDay <= rasDetails.maxDay
      ? 'Re-epithelialization: Peripheral migration; pain subsides cleanly'
      : `Resolution Complete (${rasDetails.scar})`;

  const behcetScore =
    (behcetChecks.oral ? 2 : 0) +
    (behcetChecks.genital ? 2 : 0) +
    (behcetChecks.ocular ? 2 : 0) +
    (behcetChecks.pathergy ? 1 : 0);

  return (
    <LectureScaffold
      meta={meta}
      onQuizCompleted={onQuizCompleted}
      sandboxes3d={
        <>
          <SandboxShell
            kind="3D"
            indexNumber={1}
            title={meta.sandbox3dTitles[0]}
            subtitle="Autoantibody cleavage planes & Nikolsky shear"
            pearl="Pemphigus vulgaris targets desmoglein-3/1 inside the epithelium (suprabasilar acantholysis); Pemphigoid and EBA target basement membrane zone hemidesmosomes or Type VII collagen."
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <div className="lg:col-span-8">
                <ThreeViewport
                  title="3D Epithelial Cleavage Plane"
                  isDark={isDark}
                  hasAnimation={false}
                  fallbackSummary="3D layered oral mucosa showing intraepithelial vs subepithelial blister separation."
                  dockControls={
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap gap-1.5">
                        {(Object.keys(CLEAVAGE_DATA) as CleavageDisease[]).map((k) => (
                          <button
                            key={k}
                            type="button"
                            onClick={() => setDisease(k)}
                            className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold cursor-pointer touch-manipulation border ${
                              disease === k
                                ? 'bg-[#1B3A8C] text-[#FAF8F3] border-[#C9A24B]'
                                : 'bg-white dark:bg-[#071330] text-[#0F1B33] dark:text-[#E2E8F0] border-[#E6E8EC] dark:border-[#1E3A7A]'
                            }`}
                          >
                            {CLEAVAGE_DATA[k].label}
                          </button>
                        ))}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
                        <label className="text-xs font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">
                          Tangential Nikolsky Shear: <span className="font-mono-tabular text-[#C9A24B]">{shear}%</span>
                          <input
                            type="range"
                            min={0}
                            max={100}
                            value={shear}
                            onChange={(e) => setShear(Number(e.target.value))}
                            className="pd-slider mt-1"
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() => setShowDif((v) => !v)}
                          className={`min-h-[40px] px-3 rounded-lg border text-xs font-bold cursor-pointer touch-manipulation ${
                            showDif
                              ? 'bg-emerald-600 text-white border-emerald-500'
                              : 'bg-white dark:bg-[#071330] text-[#0B1F4D] dark:text-[#FAF8F3] border-[#E6E8EC] dark:border-[#1E3A7A]'
                          }`}
                        >
                          DIF Green Fluorescence: {showDif ? 'ON' : 'OFF'}
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-[#4B5873] dark:text-[#CBD5E1] pt-1">
                        <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-sky-400" />DSG3/1 Desmosomes</span>
                        <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-amber-500" />Lamina Lucida (BP180)</span>
                        <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-purple-600" />Lamina Densa / Type VII</span>
                      </div>
                    </div>
                  }
                  onSetup={setupCleavage3D}
                />
              </div>
              <div className="lg:col-span-4 rounded-xl border border-[#E6E8EC] dark:border-[#1E3A7A] bg-[#FAF8F3] dark:bg-[#071330] p-4 space-y-3 text-xs">
                <div className="text-sm font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
                  {info1.label}
                </div>
                <div>
                  <span className="font-bold text-[#1B3A8C] dark:text-[#DFB85E]">Target Antigen: </span>
                  <span className="text-[#4B5873] dark:text-[#CBD5E1]">{info1.target}</span>
                </div>
                <div>
                  <span className="font-bold text-[#1B3A8C] dark:text-[#DFB85E]">Histologic Plane: </span>
                  <span className="text-[#4B5873] dark:text-[#CBD5E1]">{info1.plane}</span>
                </div>
                <div>
                  <span className="font-bold text-[#1B3A8C] dark:text-[#DFB85E]">DIF Pattern: </span>
                  <span className="text-[#4B5873] dark:text-[#CBD5E1]">{info1.dif}</span>
                </div>
                <div>
                  <span className="font-bold text-[#1B3A8C] dark:text-[#DFB85E]">Nikolsky Sign: </span>
                  <span className="text-[#4B5873] dark:text-[#CBD5E1]">{info1.nikolsky}</span>
                </div>
                <div>
                  <span className="font-bold text-[#1B3A8C] dark:text-[#DFB85E]">Oral Frequency: </span>
                  <span className="text-[#4B5873] dark:text-[#CBD5E1]">{info1.oralPct}</span>
                </div>
              </div>
            </div>
          </SandboxShell>

          <SandboxShell
            kind="3D"
            indexNumber={2}
            title={meta.sandbox3dTitles[1]}
            subtitle="Click 3D anatomical markers to inspect ulceration patterns"
            pearl="Necrotizing sialometaplasia on the hard palate closely mimics squamous cell carcinoma clinically and histologically yet heals spontaneously in 3–12 weeks."
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <div className="lg:col-span-8">
                <ThreeViewport
                  title="3D Oral Cavity Ulcer Atlas"
                  isDark={isDark}
                  hasAnimation={true}
                  legendText="Tap glowing spheres"
                  fallbackSummary="3D oral cavity arch, tongue, and hard palate with interactive markers for RAS minor/major, MMP gingivitis, necrotizing sialometaplasia, and Riga-Fede traumatic ulcers."
                  dockControls={
                    <div className="flex flex-wrap gap-1.5">
                      {(Object.keys(ORAL_SITE_INFO) as OralSiteKey[]).map((k) => (
                        <button
                          key={k}
                          type="button"
                          onClick={() => setSelectedSite(k)}
                          className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold cursor-pointer touch-manipulation border ${
                            selectedSite === k
                              ? 'bg-[#1B3A8C] text-[#FAF8F3] border-[#C9A24B]'
                              : 'bg-white dark:bg-[#071330] text-[#0F1B33] dark:text-[#E2E8F0] border-[#E6E8EC] dark:border-[#1E3A7A]'
                          }`}
                        >
                          {ORAL_SITE_INFO[k].title.split(' (')[0]}
                        </button>
                      ))}
                    </div>
                  }
                  onSetup={setupOralAtlas3D}
                />
              </div>
              <div className="lg:col-span-4 rounded-xl border border-[#E6E8EC] dark:border-[#1E3A7A] bg-[#FAF8F3] dark:bg-[#071330] p-4 space-y-3 text-xs">
                <div className="text-sm font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
                  {siteInfo.title}
                </div>
                <div>
                  <span className="font-bold text-[#1B3A8C] dark:text-[#DFB85E]">Predilection Site: </span>
                  <span className="text-[#4B5873] dark:text-[#CBD5E1]">{siteInfo.site}</span>
                </div>
                <div>
                  <span className="font-bold text-[#1B3A8C] dark:text-[#DFB85E]">Appearance: </span>
                  <span className="text-[#4B5873] dark:text-[#CBD5E1]">{siteInfo.morphology}</span>
                </div>
                <div>
                  <span className="font-bold text-[#1B3A8C] dark:text-[#DFB85E]">Clinical Management: </span>
                  <span className="text-[#4B5873] dark:text-[#CBD5E1]">{siteInfo.action}</span>
                </div>
              </div>
            </div>
          </SandboxShell>
        </>
      }
      sandboxes2d={
        <>
          {/* 2D Sandbox 1 */}
          <SandboxShell
            kind="2D"
            indexNumber={1}
            title={meta.sandbox2dTitles[0]}
            subtitle="Explore morphology, healing span, and smoking/nutrient links"
            pearl="Tobacco smoking shows an inverse correlation with RAS due to increased mucosal keratinization, whereas B12, iron, folate deficiencies, and celiac disease lower the threshold."
          >
            <div className="space-y-4">
              <div className="flex flex-wrap gap-1.5">
                {(['minor', 'major', 'herpetiform', 'severe-minor'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setRasType(t)}
                    className={`min-h-[40px] px-3 rounded-lg text-xs font-semibold border cursor-pointer touch-manipulation ${
                      rasType === t
                        ? 'bg-[#1B3A8C] text-[#FAF8F3] border-[#C9A24B]'
                        : 'bg-[#FAF8F3] dark:bg-[#071330] text-[#0F1B33] dark:text-[#E2E8F0] border-[#E6E8EC] dark:border-[#1E3A7A]'
                    }`}
                  >
                    {t === 'minor'
                      ? 'RAS Minor'
                      : t === 'major'
                      ? 'RAS Major'
                      : t === 'herpetiform'
                      ? 'Herpetiform'
                      : 'Severe Minor'}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                <div className="rounded-xl p-2.5 bg-[#FAF8F3] dark:bg-[#071330] border border-[#E6E8EC] dark:border-[#1E3A7A]">
                  <div className="text-[10px] uppercase text-[#4B5873] dark:text-[#A9B8D8]">Size</div>
                  <div className="font-mono-tabular font-bold text-[#0B1F4D] dark:text-[#FAF8F3] mt-0.5">{rasDetails.size}</div>
                </div>
                <div className="rounded-xl p-2.5 bg-[#FAF8F3] dark:bg-[#071330] border border-[#E6E8EC] dark:border-[#1E3A7A]">
                  <div className="text-[10px] uppercase text-[#4B5873] dark:text-[#A9B8D8]">Lesions</div>
                  <div className="font-bold text-[#0B1F4D] dark:text-[#FAF8F3] mt-0.5">{rasDetails.count}</div>
                </div>
                <div className="rounded-xl p-2.5 bg-[#FAF8F3] dark:bg-[#071330] border border-[#E6E8EC] dark:border-[#1E3A7A]">
                  <div className="text-[10px] uppercase text-[#4B5873] dark:text-[#A9B8D8]">Healing</div>
                  <div className="font-mono-tabular font-bold text-[#1B3A8C] dark:text-[#DFB85E] mt-0.5">{rasDetails.heal}</div>
                </div>
                <div className="rounded-xl p-2.5 bg-[#FAF8F3] dark:bg-[#071330] border border-[#E6E8EC] dark:border-[#1E3A7A]">
                  <div className="text-[10px] uppercase text-[#4B5873] dark:text-[#A9B8D8]">Outcome</div>
                  <div className="font-bold text-[#0B1F4D] dark:text-[#FAF8F3] mt-0.5">{rasDetails.scar}</div>
                </div>
              </div>

              <label className="block text-xs font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">
                Day Post-Onset: <span className="font-mono-tabular text-[#C9A24B]">Day {rasDay}</span>
                <input
                  type="range"
                  min={0}
                  max={42}
                  value={rasDay}
                  onChange={(e) => setRasDay(Number(e.target.value))}
                  className="pd-slider mt-1"
                />
              </label>

              <div className="rounded-xl p-3 bg-[#FAF8F3] dark:bg-[#071330] border border-[#E6E8EC] dark:border-[#1E3A7A] text-xs text-[#0F1B33] dark:text-[#E2E8F0]">
                {rasPhase}
              </div>
            </div>
          </SandboxShell>

          {/* 2D Sandbox 2 */}
          <SandboxShell
            kind="2D"
            indexNumber={2}
            title={meta.sandbox2dTitles[1]}
            subtitle="Interactive tissue zone sampler for H&E and DIF accuracy"
            pearl="Always biopsy the intact perilesional margin (two specimens or split sample: formalin for H&E, Michel’s transport medium or fresh-frozen for DIF)."
          >
            <div className="space-y-4">
              <svg viewBox="0 0 420 150" className="w-full h-36 rounded-xl bg-[#FAF8F3] dark:bg-[#071330] border border-[#E6E8EC] dark:border-[#1E3A7A]">
                {/* Submucosa */}
                <rect x="10" y="95" width="400" height="45" rx="6" fill="#be5a70" opacity="0.55" />
                {/* Epithelium flanks */}
                <path d="M10,45 L140,45 Q158,45 165,95 L10,95 Z" fill="#e5989b" />
                <path d="M410,45 L280,45 Q262,45 255,95 L410,95 Z" fill="#e5989b" />
                {/* Ulcer crater */}
                <path d="M165,95 Q210,110 255,95" fill="none" stroke="#eab308" strokeWidth="5" />
                {/* Clickable biopsy zones */}
                <g className="cursor-pointer" onClick={() => setBiopsyZone('distant')}>
                  <rect x="28" y="32" width="76" height="72" rx="6" fill="transparent" stroke={biopsyZone === 'distant' ? '#C9A24B' : '#94a3b8'} strokeWidth={biopsyZone === 'distant' ? 3 : 1.5} strokeDasharray="4 3" />
                  <text x="66" y="25" textAnchor="middle" fontSize="10" fill="currentColor" className="fill-[#0B1F4D] dark:fill-[#FAF8F3] font-bold">Normal</text>
                </g>
                <g className="cursor-pointer" onClick={() => setBiopsyZone('edge')}>
                  <rect x="122" y="32" width="60" height="72" rx="6" fill="transparent" stroke={biopsyZone === 'edge' ? '#10b981' : '#94a3b8'} strokeWidth={biopsyZone === 'edge' ? 3 : 1.5} strokeDasharray="4 3" />
                  <text x="152" y="25" textAnchor="middle" fontSize="10" fill="#10b981" className="font-bold">Edge ✓</text>
                </g>
                <g className="cursor-pointer" onClick={() => setBiopsyZone('center')}>
                  <rect x="190" y="65" width="60" height="50" rx="6" fill="transparent" stroke={biopsyZone === 'center' ? '#ef4444' : '#94a3b8'} strokeWidth={biopsyZone === 'center' ? 3 : 1.5} strokeDasharray="4 3" />
                  <text x="220" y="58" textAnchor="middle" fontSize="10" fill="#ef4444" className="font-bold">Center ✕</text>
                </g>
              </svg>

              <div className="flex flex-wrap gap-2">
                {(['edge', 'center', 'distant'] as const).map((z) => (
                  <button
                    key={z}
                    type="button"
                    onClick={() => setBiopsyZone(z)}
                    className={`min-h-[40px] px-3 rounded-lg text-xs font-semibold border cursor-pointer touch-manipulation ${
                      biopsyZone === z
                        ? 'bg-[#1B3A8C] text-[#FAF8F3] border-[#C9A24B]'
                        : 'bg-[#FAF8F3] dark:bg-[#071330] text-[#0F1B33] dark:text-[#E2E8F0] border-[#E6E8EC] dark:border-[#1E3A7A]'
                    }`}
                  >
                    {z === 'edge' ? 'Perilesional Edge' : z === 'center' ? 'Ulcer Center' : 'Distant Normal'}
                  </button>
                ))}
              </div>

              <div className="rounded-xl p-3 bg-[#FAF8F3] dark:bg-[#071330] border border-[#E6E8EC] dark:border-[#1E3A7A] text-xs leading-relaxed">
                {biopsyZone === 'edge' && (
                  <span className="text-emerald-700 dark:text-emerald-300 font-semibold">
                    Optimal Diagnostic Yield: Intact epithelium transitions into the advancing split, preserving acantholysis or BMZ separation for H&amp;E and full DIF fluorescence.
                  </span>
                )}
                {biopsyZone === 'center' && (
                  <span className="text-rose-700 dark:text-rose-300 font-semibold">
                    Non-Diagnostic Specimen: Surface epithelium has sloughed off; only nonspecific granulation tissue and fibrin remain, masking pemphigus or pemphigoid.
                  </span>
                )}
                {biopsyZone === 'distant' && (
                  <span className="text-amber-700 dark:text-amber-300 font-semibold">
                    Suboptimal for H&amp;E: Distant uninvolved tissue may still show DIF autoantibodies, but lacks active blister cleavage morphology on H&amp;E.
                  </span>
                )}
              </div>
            </div>
          </SandboxShell>

          {/* 2D Sandbox 3 */}
          <SandboxShell
            kind="2D"
            indexNumber={3}
            title={meta.sandbox2dTitles[2]}
            subtitle="Stepwise therapy and contraindication safety simulator"
            pearl="Thalidomide requires strict REMS contraception compliance (severe teratogenicity + peripheral neuropathy); dapsone requires G6PD check and Fe2+→Fe3+ methemoglobin monitoring."
          >
            <div className="space-y-4">
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ['topical', 'Topical / Splint'],
                    ['dapsone', 'Dapsone (MMP)'],
                    ['prednisone', 'Systemic Steroid (PV)'],
                    ['thalidomide', 'Thalidomide (Severe RAS)'],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setDrugStep(id)}
                    className={`min-h-[40px] px-3 rounded-lg text-xs font-semibold border cursor-pointer touch-manipulation ${
                      drugStep === id
                        ? 'bg-[#1B3A8C] text-[#FAF8F3] border-[#C9A24B]'
                        : 'bg-[#FAF8F3] dark:bg-[#071330] text-[#0F1B33] dark:text-[#E2E8F0] border-[#E6E8EC] dark:border-[#1E3A7A]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap gap-3">
                <label className="min-h-[40px] px-3 py-2 rounded-lg border border-[#E6E8EC] dark:border-[#1E3A7A] bg-[#FAF8F3] dark:bg-[#071330] flex items-center gap-2 text-xs font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={g6pdDeficient}
                    onChange={(e) => setG6pdDeficient(e.target.checked)}
                    className="w-4 h-4 accent-[#1B3A8C]"
                  />
                  <span>Patient has G6PD Deficiency</span>
                </label>
                <label className="min-h-[40px] px-3 py-2 rounded-lg border border-[#E6E8EC] dark:border-[#1E3A7A] bg-[#FAF8F3] dark:bg-[#071330] flex items-center gap-2 text-xs font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pregnantRisk}
                    onChange={(e) => setPregnantRisk(e.target.checked)}
                    className="w-4 h-4 accent-[#1B3A8C]"
                  />
                  <span>Pregnancy / No Contraception</span>
                </label>
              </div>

              <div className="rounded-xl p-3.5 bg-[#FAF8F3] dark:bg-[#071330] border border-[#E6E8EC] dark:border-[#1E3A7A] text-xs space-y-1.5">
                {drugStep === 'topical' && (
                  <p>
                    <strong>First-Line Local Control:</strong> Potent topical corticosteroids in Orabase or under gauze/soft vacuum-formed gingival splint (MMP); amlexanox or tetracycline rinse for RAS.
                  </p>
                )}
                {drugStep === 'dapsone' && (
                  <p className={g6pdDeficient ? 'text-rose-700 dark:text-rose-300 font-semibold' : ''}>
                    {g6pdDeficient
                      ? '⚠ CONTRAINDICATION ALERT: G6PD deficiency places patient at severe hemolytic anemia risk on dapsone! Choose doxycycline/nicotinamide or steroid-sparing alternative.'
                      : 'MMP Systemic Option: Dapsone suppresses neutrophil chemotaxis. Monitor CBC, reticulocytes, and methemoglobinemia (Fe2+ → Fe3+ oxidation).'}
                  </p>
                )}
                {drugStep === 'prednisone' && (
                  <p>
                    <strong>Pemphigus Vulgaris Induction:</strong> Systemic corticosteroids (1–2 mg/kg/day) paired with steroid-sparing mycophenolate, azathioprine, cyclophosphamide, rituximab, or IVIG.
                  </p>
                )}
                {drugStep === 'thalidomide' && (
                  <p className={pregnantRisk ? 'text-rose-700 dark:text-rose-300 font-semibold' : ''}>
                    {pregnantRisk
                      ? '⚠ ABSOLUTE CONTRAINDICATION: Thalidomide is strictly forbidden in pregnancy (phocomelia teratogenicity); requires REMS registry.'
                      : 'Severe Refractory RAS / Behçet: TNF-α inhibitor thalidomide requires REMS contraception protocol and monitoring for peripheral sensory neuropathy.'}
                  </p>
                )}
              </div>
            </div>
          </SandboxShell>

          {/* 2D Sandbox 4 */}
          <SandboxShell
            kind="2D"
            indexNumber={4}
            title={meta.sandbox2dTitles[3]}
            subtitle="Behçet multisystem tally & solitary chronic ulcer screening"
            pearl="Any solitary oral ulcer failing to heal within 2 weeks after removing suspected trauma requires biopsy to exclude squamous cell carcinoma or CD30+ lymphoma."
          >
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    ['oral', 'Recurrent Oral Aphthae (+2)'],
                    ['genital', 'Genital Ulcers (+2)'],
                    ['ocular', 'Uveitis / Retinal Vasculitis (+2)'],
                    ['pathergy', 'Positive Pathergy Test (+1)'],
                  ] as const
                ).map(([key, label]) => (
                  <label
                    key={key}
                    className="min-h-[40px] px-3 py-2 rounded-lg border border-[#E6E8EC] dark:border-[#1E3A7A] bg-[#FAF8F3] dark:bg-[#071330] flex items-center gap-2 text-xs font-medium cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={behcetChecks[key]}
                      onChange={(e) =>
                        setBehcetChecks((prev) => ({ ...prev, [key]: e.target.checked }))
                      }
                      className="w-4 h-4 accent-[#1B3A8C]"
                    />
                    <span>{label}</span>
                  </label>
                ))}
              </div>

              <div className="rounded-xl p-2.5 bg-[#1B3A8C]/10 dark:bg-[#C9A24B]/15 text-xs font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">
                Educational Behçet Index: <span className="font-mono-tabular">{behcetScore} pts</span> —{' '}
                {behcetScore >= 4
                  ? 'Meets multisystem Behçet pattern (HLA-B51 / IL-8 / IL-17 / TNF-α vasculitis; urgent ophthalmology referral if ocular).'
                  : 'Below multi-organ threshold; monitor oral/systemic manifestations.'}
              </div>

              <div className="pt-2 border-t border-[#E6E8EC] dark:border-[#1E3A7A] space-y-2">
                <label className="block text-xs font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">
                  Solitary Ulcer Duration: <span className="font-mono-tabular text-[#C9A24B]">{ulcerDurationWk} weeks</span>
                  <input
                    type="range"
                    min={1}
                    max={8}
                    value={ulcerDurationWk}
                    onChange={(e) => setUlcerDurationWk(Number(e.target.value))}
                    className="pd-slider mt-1"
                  />
                </label>
                <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={induratedEdge}
                    onChange={(e) => setInduratedEdge(e.target.checked)}
                    className="w-4 h-4 accent-[#1B3A8C]"
                  />
                  <span>Rolled / Indurated Margin Present</span>
                </label>
                <div className="text-xs font-semibold text-[#4B5873] dark:text-[#CBD5E1]">
                  {ulcerDurationWk >= 2 || induratedEdge
                    ? '▲ Biopsy Mandatory: Rule out Oral SCC, CD30+ T-cell lymphoma (TUGSE mimic), deep mycosis, or Necrotizing Sialometaplasia.'
                    : '● Acute (<2 wk, soft margin): Remove suspected mechanical/chemical/thermal source and re-evaluate in 10–14 days.'}
                </div>
              </div>
            </div>
          </SandboxShell>
        </>
      }
    />
  );
}
