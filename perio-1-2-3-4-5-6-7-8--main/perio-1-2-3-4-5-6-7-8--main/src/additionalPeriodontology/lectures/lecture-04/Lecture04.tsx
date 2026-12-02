import { useCallback, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { SandboxShell } from '../../components/SandboxShell';
import { ThreeViewport, type ThreeSceneContext } from '../../components/ThreeViewport';
import { createCpiProbeTexture, createDentalMaterialSet, disposeObject3D } from '../../three/dentalMaterials';
import type { ThreeCameraPreset } from '../../types/lecture';

/* ============================================================================
 * 3D SANDBOX 1: CPITN 6-SEXTANT ARCH & CPI BALL-TIP PROBE (3.5–5.5 / 8.5 / 11.5 mm)
 * ==========================================================================*/
function CpitnProbe3D() {
  const [pocketMm, setPocketMm] = useState(4.5);
  const [calculusOrOverhang, setCalculusOrOverhang] = useState(true);
  const [bleeding, setBleeding] = useState(true);
  const [activeSextant, setActiveSextant] = useState(1);

  const stateRef = useRef({ pocketMm, calculusOrOverhang, bleeding, activeSextant });
  stateRef.current = { pocketMm, calculusOrOverhang, bleeding, activeSextant };

  const cameraPresets: ThreeCameraPreset[] = useMemo(
    () => [
      { id: 'arch', label: '6 Sextant Arch', position: [0, 3.8, 4.6], target: [0, 0.2, 0] },
      { id: 'probe', label: 'CPI Probe Band', position: [2.2, 1.4, 3.2], target: [0.4, 0.2, 0.8] },
      { id: 'side', label: 'Pocket Depth Side', position: [3.8, 1.2, 0.6], target: [0, 0.1, 0] },
    ],
    [],
  );

  const setupScene = useCallback((ctx: ThreeSceneContext) => {
    const mats = createDentalMaterialSet(ctx.renderer, ctx.isSoftwareGl);
    const maxAniso = ctx.renderer.capabilities.getMaxAnisotropy();
    const probeTex = createCpiProbeTexture(maxAniso);

    const root = new THREE.Group();
    ctx.scene.add(root);

    // Horseshoe mandibular arch bone base + gingiva
    const archGroup = new THREE.Group();
    const sextantToothMeshes: THREE.Mesh[] = [];

    const toothPositions: Array<{ x: number; z: number; sextant: number }> = [];
    for (let i = 0; i < 12; i += 1) {
      const angle = THREE.MathUtils.lerp(-Math.PI * 0.42, Math.PI * 0.42, i / 11);
      const x = Math.sin(angle) * 2.1;
      const z = -Math.cos(angle) * 1.6 + 0.7;
      const sextant = i < 4 ? 0 : i < 8 ? 1 : 2;
      toothPositions.push({ x, z, sextant });
    }

    toothPositions.forEach((tp) => {
      const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 0.85, 16), mats.enamel.clone());
      crown.position.set(tp.x, 0.15, tp.z);
      crown.userData.sextant = tp.sextant;
      crown.castShadow = true;
      archGroup.add(crown);
      sextantToothMeshes.push(crown);
    });

    // Alveolar arch gum ridge
    const ridgeCurve = new THREE.CatmullRomCurve3(
      toothPositions.map((tp) => new THREE.Vector3(tp.x, -0.35, tp.z)),
    );
    const ridgeGeo = new THREE.TubeGeometry(ridgeCurve, 32, 0.42, 14, false);
    const ridge = new THREE.Mesh(ridgeGeo, mats.gingiva);
    archGroup.add(ridge);
    root.add(archGroup);

    // Special CPI Probe with 0.5 mm ball tip + black band (3.5-5.5 mm) + 8.5 & 11.5 mm rings
    const probeGroup = new THREE.Group();
    const probeMat = new THREE.MeshStandardMaterial({
      map: probeTex,
      roughness: 0.25,
      metalness: 0.75,
    });
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.032, 1.8, 16), probeMat);
    shaft.position.y = 0.9;
    const ballTip = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 16), mats.stainlessSteel);
    ballTip.position.y = 0.0;
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.07, 1.4, 16), mats.goldAccent);
    handle.position.y = 2.45;
    probeGroup.add(ballTip, shaft, handle);
    probeGroup.rotation.z = -0.18;
    const initAnchor = toothPositions[5];
    probeGroup.position.set(initAnchor.x + 0.22, 0.07 - (4.5 / 12) * 1.8, initAnchor.z + 0.15);
    root.add(probeGroup);

    return {
      update: (dt: number) => {
        const { pocketMm: ppd, activeSextant: sex } = stateRef.current;

        // Highlight active sextant teeth
        sextantToothMeshes.forEach((mesh) => {
          const m = mesh.material as THREE.MeshPhysicalMaterial;
          if (mesh.userData.sextant === sex) {
            m.emissive.setHex(0x1b3a8c);
            m.emissiveIntensity = 0.35;
          } else {
            m.emissive.setHex(0x000000);
            m.emissiveIntensity = 0;
          }
        });

        const anchor = sex === 0 ? toothPositions[1] : sex === 1 ? toothPositions[5] : toothPositions[10];
        probeGroup.position.x = THREE.MathUtils.damp(probeGroup.position.x, anchor.x + 0.22, 8, dt);
        probeGroup.position.z = THREE.MathUtils.damp(probeGroup.position.z, anchor.z + 0.15, 8, dt);

        // 1.8 units shaft = 12 mm => 0.15 units per mm; gingival crest sits at y = 0.07
        const insertDepth = (ppd / 12) * 1.8;
        const targetY = 0.07 - insertDepth;
        probeGroup.position.y = THREE.MathUtils.damp(probeGroup.position.y, targetY, 8, dt);
      },
      dispose: () => {
        probeTex.dispose();
        disposeObject3D(root);
        mats.dispose();
        ctx.scene.remove(root);
      },
    };
  }, []);

  const code =
    pocketMm >= 6
      ? 4
      : pocketMm >= 3.5
        ? 3
        : calculusOrOverhang
          ? 2
          : bleeding
            ? 1
            : 0;

  const tn = code === 0 ? 'TN 0 (Healthy · No therapy)' : code === 1 ? 'TN 1 (Improved oral hygiene)' : code <= 3 ? 'TN 2 (Scaling, overhang removal & OHI)' : 'TN 3 (Complex / advanced periodontal therapy)';

  return (
    <ThreeViewport
      title="CPITN Sextants & CPI Ball-Tip Probe 3D Inspector"
      ariaDescription="Interactive 3D dental arch showing sextant grouping and a calibrated CPI probe (0.5 mm ball tip, 3.5–5.5 mm black band, 8.5 mm and 11.5 mm rings). Adjusting pocket depth, calculus, and bleeding computes CPITN Codes 0–4 and Treatment Needs TN 0–3."
      cameraPresets={cameraPresets}
      statusReadout={`Sextant ${activeSextant + 1} · Code ${code} · ${tn}`}
      legendItems={[
        { label: 'Active Sextant', colorHex: '#1B3A8C' },
        { label: 'CPI Band (3.5–5.5 mm)', colorHex: '#0B1F4D' },
        { label: 'Probe Handle', colorHex: '#C9A24B' },
      ]}
      setupScene={setupScene}
      controlsContent={
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div>
            <span className="block text-[#CBD5E1] font-medium mb-1.5">Inspect Arch Sextant</span>
            <div className="flex gap-1.5">
              {[
                [0, 'Right Post.'],
                [1, 'Anterior'],
                [2, 'Left Post.'],
              ].map(([id, lbl]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveSextant(Number(id))}
                  className={`px-2.5 py-1.5 rounded-md font-medium ${
                    activeSextant === id ? 'bg-[#C9A24B] text-[#0B1F4D] font-semibold' : 'bg-white/10 text-[#E6E8EC]'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col justify-center">
            <label htmlFor="l4-ppd" className="flex justify-between text-[#CBD5E1] font-medium mb-1.5">
              <span>Probing Depth (CPI Scale)</span>
              <span className="font-mono tabular-nums text-[#E6C775]">{pocketMm.toFixed(1)} mm</span>
            </label>
            <input
              id="l4-ppd"
              type="range"
              min={1}
              max={8}
              step={0.5}
              value={pocketMm}
              onChange={(e) => setPocketMm(Number(e.target.value))}
              className="pd-slider w-full"
            />
          </div>

          <div className="flex flex-wrap items-center justify-start md:justify-end gap-2">
            <button
              type="button"
              onClick={() => setCalculusOrOverhang((v) => !v)}
              className={`px-2.5 py-1.5 rounded-md font-semibold ${
                calculusOrOverhang ? 'bg-[#1B3A8C] text-white ring-1 ring-[#C9A24B]' : 'bg-white/10 text-[#E6E8EC]'
              }`}
            >
              Calculus: {calculusOrOverhang ? 'Yes' : 'No'}
            </button>
            <button
              type="button"
              onClick={() => setBleeding((v) => !v)}
              className={`px-2.5 py-1.5 rounded-md font-semibold ${
                bleeding ? 'bg-rose-600 text-white' : 'bg-white/10 text-[#E6E8EC]'
              }`}
            >
              BOP: {bleeding ? 'Yes' : 'No'}
            </button>
          </div>
        </div>
      }
    />
  );
}

/* ============================================================================
 * 3D SANDBOX 2: RAMFJORD PDI (IRREVERSIBLE ATTACHMENT LOSS) & BONE CREST 3D
 * ==========================================================================*/
function PdiAndBoneLoss3D() {
  const [pdiScore, setPdiScore] = useState(4);

  const stateRef = useRef({ pdiScore });
  stateRef.current = { pdiScore };

  const cameraPresets: ThreeCameraPreset[] = useMemo(
    () => [
      { id: 'cej', label: 'CEJ & Bone Crest', position: [3.2, 1.5, 4.0], target: [0, 0.0, 0] },
      { id: 'pdl', label: 'PDL & Lamina Dura', position: [3.8, 0.2, 1.5], target: [0, -0.35, 0] },
    ],
    [],
  );

  const setupScene = useCallback((ctx: ThreeSceneContext) => {
    const mats = createDentalMaterialSet(ctx.renderer, ctx.isSoftwareGl);
    const root = new THREE.Group();
    ctx.scene.add(root);

    // Tooth crown + root with visible CEJ gold collar
    const rootMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.32, 2.1, 28), mats.cementum);
    rootMesh.position.y = -0.35;
    root.add(rootMesh);

    const crownMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.68, 1.15, 28), mats.enamel);
    crownMesh.position.y = 1.25;
    root.add(crownMesh);

    const cejRing = new THREE.Mesh(new THREE.TorusGeometry(0.69, 0.025, 10, 32), mats.goldAccent);
    cejRing.rotation.x = Math.PI / 2;
    cejRing.position.y = 0.68;
    root.add(cejRing);

    // Alveolar bone collar & lamina dura
    const boneCollar = new THREE.Mesh(
      new THREE.CylinderGeometry(1.35, 1.45, 1.6, 28, 1, false, 0, Math.PI * 1.45),
      mats.bone,
    );
    boneCollar.position.y = -0.45;
    root.add(boneCollar);

    // Gingival tissue
    const gingivaMat = mats.gingiva.clone();
    gingivaMat.transparent = true;
    gingivaMat.opacity = 0.72;
    const gingivaCollar = new THREE.Mesh(
      new THREE.CylinderGeometry(1.18, 1.32, 1.0, 28, 1, false, 0, Math.PI * 1.45),
      gingivaMat,
    );
    gingivaCollar.position.y = 0.55;
    root.add(gingivaCollar);

    return {
      update: (dt: number) => {
        const score = stateRef.current.pdiScore;
        // Attachment loss begins at score 4 (<=3mm), 5 (3-6mm), 6 (>6mm)
        const lossFactor = score <= 3 ? 0 : score === 4 ? 0.35 : score === 5 ? 0.72 : 1.1;
        const targetBoneY = -0.45 - lossFactor * 0.65;
        boneCollar.position.y = THREE.MathUtils.damp(boneCollar.position.y, targetBoneY, 7, dt);

        // Gingiva redness scales for scores 1..3
        if (score === 0) gingivaMat.color.setHex(0xe899a4);
        else if (score <= 2) gingivaMat.color.setHex(0xd95f76);
        else gingivaMat.color.setHex(0xbe123c);
      },
      dispose: () => {
        disposeObject3D(root);
        mats.dispose();
        ctx.scene.remove(root);
      },
    };
  }, []);

  const pdiLabels = [
    'Score 0 · Healthy gingiva, no inflammation or attachment loss',
    'Score 1 · Mild–moderate gingivitis at some gingival margin sites',
    'Score 2 · Mild–moderate gingivitis encircling entire tooth',
    'Score 3 · Advanced gingivitis: severe erythema, hemorrhage, ulceration',
    'Score 4 · Irreversible Periodontitis: up to 3 mm attachment loss from CEJ',
    'Score 5 · Irreversible Periodontitis: 3–6 mm attachment loss from CEJ',
    'Score 6 · Irreversible Periodontitis: >6 mm attachment loss from CEJ',
  ];

  return (
    <ThreeViewport
      title="Ramfjord PDI & Radiographic Bone Crest 3D Model"
      ariaDescription="Interactive 3D tooth, CEJ gold marker, gingiva, and alveolar bone cutaway illustrating Ramfjord's Periodontal Disease Index (PDI Scores 0–6). Scores 0–3 measure reversible gingivitis, while Scores 4–6 measure irreversible attachment loss apical to the CEJ."
      cameraPresets={cameraPresets}
      statusReadout={pdiLabels[pdiScore]}
      legendItems={[
        { label: 'CEJ Reference', colorHex: '#C9A24B' },
        { label: 'Alveolar Bone', colorHex: '#E9DEC4' },
        { label: 'Gingiva', colorHex: '#E48B98' },
      ]}
      setupScene={setupScene}
      controlsContent={
        <div className="space-y-2 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[#CBD5E1] font-medium">Select Ramfjord PDI Score (0–3 Gingiva · 4–6 Periodontium)</span>
            <span className="font-mono text-[#E6C775]">
              {pdiScore >= 4 ? 'Irreversible Attachment Loss' : 'Gingivitis / Health'}
            </span>
          </div>
          <div className="grid grid-cols-7 gap-1.5">
            {[0, 1, 2, 3, 4, 5, 6].map((score) => (
              <button
                key={score}
                type="button"
                onClick={() => setPdiScore(score)}
                className={`py-1.5 rounded-md font-mono font-semibold transition-colors ${
                  pdiScore === score
                    ? 'bg-[#C9A24B] text-[#0B1F4D]'
                    : 'bg-white/10 text-[#E6E8EC] hover:bg-white/20'
                }`}
              >
                {score}
              </button>
            ))}
          </div>
        </div>
      }
    />
  );
}

/* ============================================================================
 * 2D SANDBOX 1: EPIDEMIOLOGY METRICS CALCULATOR (PREVALENCE, RISK, ODDS, INCIDENCE)
 * ==========================================================================*/
function MetricsCalculator2D() {
  const [cases, setCases] = useState(40);
  const [population, setPopulation] = useState(100);
  const [preset, setPreset] = useState<'custom' | 'iraq' | 'nhanes' | 'puberty' | 'hiv'>('iraq');

  const applyPreset = (p: 'iraq' | 'nhanes' | 'puberty' | 'hiv') => {
    setPreset(p);
    if (p === 'iraq') {
      setCases(40);
      setPopulation(100);
    } else if (p === 'nhanes') {
      setCases(9);
      setPopulation(100);
    } else if (p === 'puberty') {
      setCases(42);
      setPopulation(100);
    } else if (p === 'hiv') {
      setCases(3);
      setPopulation(1000);
    }
  };

  const prob = population > 0 ? cases / population : 0;
  const pct = (prob * 100).toFixed(2);
  const odds = prob < 1 ? (prob / (1 - prob)).toFixed(4) : '∞';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-6 space-y-4">
        <div className="flex flex-wrap gap-1.5">
          {[
            ['iraq', 'Iraq Periodontitis (40%)'],
            ['puberty', 'Age 18–20 Gingivitis (42%)'],
            ['nhanes', 'US NHANES Severe (9%)'],
            ['hiv', 'HIV Needlestick (3/1000)'],
          ].map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => applyPreset(id as 'iraq' | 'nhanes' | 'puberty' | 'hiv')}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold ${
                preset === id ? 'bg-[#1B3A8C] text-white' : 'bg-[#FAF8F3] border border-[#D8DDE6] text-[#0B1F4D]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="rounded-xl border border-[#E6E8EC] bg-white p-4 space-y-3 text-xs">
          <div>
            <div className="flex justify-between font-semibold text-[#0B1F4D] mb-1">
              <span>Affected Cases / Events</span>
              <span className="font-mono tabular-nums">{cases}</span>
            </div>
            <input
              type="range"
              aria-label="Affected cases"
              min={1}
              max={population - 1}
              value={Math.min(cases, population - 1)}
              onChange={(e) => {
                setPreset('custom');
                setCases(Number(e.target.value));
              }}
              className="pd-slider w-full"
            />
          </div>
          <div>
            <div className="flex justify-between font-semibold text-[#0B1F4D] mb-1">
              <span>Population Examined / Exposed</span>
              <span className="font-mono tabular-nums">{population}</span>
            </div>
            <input
              type="range"
              aria-label="Population examined"
              min={10}
              max={1000}
              step={10}
              value={population}
              onChange={(e) => {
                const nextPop = Number(e.target.value);
                setPreset('custom');
                setPopulation(nextPop);
                if (cases >= nextPop) setCases(nextPop - 1);
              }}
              className="pd-slider w-full"
            />
          </div>
        </div>
      </div>

      <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-3 gap-3 text-center">
        <div className="rounded-xl border border-[#E6E8EC] bg-[#FAF8F3] p-4">
          <div className="text-xs font-semibold text-[#52607A]">Prevalence / Risk</div>
          <div className="text-2xl font-mono font-bold text-[#1B3A8C] tabular-nums mt-1">{pct}%</div>
          <div className="text-[11px] font-mono text-[#64748B] mt-1">p = {prob.toFixed(3)}</div>
        </div>
        <div className="rounded-xl border border-[#E6E8EC] bg-[#FAF8F3] p-4">
          <div className="text-xs font-semibold text-[#52607A]">Odds [p / (1 − p)]</div>
          <div className="text-2xl font-mono font-bold text-[#0B1F4D] tabular-nums mt-1">{odds}</div>
          <div className="text-[11px] text-[#64748B] mt-1">Range: 0 to ∞</div>
        </div>
        <div className="rounded-xl border border-[#E6E8EC] bg-[#0B1F4D] text-white p-4">
          <div className="text-xs font-semibold text-[#E6C775]">Incidence Note</div>
          <div className="text-sm font-semibold mt-1">New Cases Over Time</div>
          <div className="text-[11px] text-[#CBD5E1] mt-1">e.g. 17% peri-implantitis in 5 yrs</div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 2D SANDBOX 2: PERIODONTAL INDICES WORKBENCH (GI, PI, GSBI, RUSSELL PI)
 * ==========================================================================*/
function IndicesWorkbench2D() {
  const [gi, setGi] = useState(2);
  const [plaque, setPlaque] = useState(2);
  const [russell, setRussell] = useState(6);

  const giDesc = [
    '0 — Normal gingiva',
    '1 — Slight color change, edema, no bleeding on probing',
    '2 — Redness, edema, and bleeding on probing',
    '3 — Marked redness, edema, ulceration, spontaneous bleeding',
  ][gi];

  const piDesc = [
    '0 — No plaque',
    '1 — Plaque recognized only by running probe across tooth surface',
    '2 — Visible plaque',
    '3 — Abundance of plaque',
  ][plaque];

  const russellMap: Record<number, string> = {
    0: '0 — Tooth with healthy periodontium',
    1: '1 — Gingivitis around only part of tooth circumference',
    2: '2 — Gingivitis encircling the tooth',
    6: '6 — Pocket formation',
    8: '8 — Loss of function due to excessive tooth mobility',
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
      <div className="rounded-xl border border-[#E6E8EC] bg-white p-4 space-y-2.5">
        <h4 className="font-bold text-[#0B1F4D]">Gingival Index (Loe 1967)</h4>
        <div className="grid grid-cols-4 gap-1.5">
          {[0, 1, 2, 3].map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => setGi(v)}
              className={`py-1.5 rounded font-mono font-bold ${
                gi === v ? 'bg-[#1B3A8C] text-white' : 'bg-[#FAF8F3] border border-[#D8DDE6] text-[#0B1F4D]'
              }`}
            >
              {v}
            </button>
          ))}
        </div>
        <p className="text-[#4A5568] leading-relaxed">{giDesc}</p>
      </div>

      <div className="rounded-xl border border-[#E6E8EC] bg-white p-4 space-y-2.5">
        <h4 className="font-bold text-[#0B1F4D]">Plaque Index (Silness & Loe 1964)</h4>
        <div className="grid grid-cols-4 gap-1.5">
          {[0, 1, 2, 3].map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => setPlaque(v)}
              className={`py-1.5 rounded font-mono font-bold ${
                plaque === v ? 'bg-[#1B3A8C] text-white' : 'bg-[#FAF8F3] border border-[#D8DDE6] text-[#0B1F4D]'
              }`}
            >
              {v}
            </button>
          ))}
        </div>
        <p className="text-[#4A5568] leading-relaxed">{piDesc}</p>
      </div>

      <div className="rounded-xl border border-[#E6E8EC] bg-white p-4 space-y-2.5">
        <h4 className="font-bold text-[#0B1F4D]">Russell Periodontal Index (1956)</h4>
        <div className="grid grid-cols-5 gap-1">
          {[0, 1, 2, 6, 8].map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => setRussell(v)}
              className={`py-1.5 rounded font-mono font-bold ${
                russell === v ? 'bg-[#C9A24B] text-[#0B1F4D]' : 'bg-[#FAF8F3] border border-[#D8DDE6] text-[#0B1F4D]'
              }`}
            >
              {v}
            </button>
          ))}
        </div>
        <p className="text-[#4A5568] leading-relaxed">{russellMap[russell]}</p>
      </div>
    </div>
  );
}

/* ============================================================================
 * 2D SANDBOX 3: RISK FACTORS vs INDICATORS vs PROGNOSTIC PREDICTORS
 * ==========================================================================*/
function RiskClassifier2D() {
  const [group, setGroup] = useState<'true' | 'determinants' | 'indicators' | 'predictors'>('true');

  const content = {
    true: {
      heading: 'True Risk Factors (Modifiable · Related to Disease Onset)',
      items: [
        'Specific Microbiota: A. actinomycetemcomitans, Porphyromonas gingivalis, Tannerella forsythia',
        'Cigarette Smoking (major modifiable risk factor altering vasculature, immunity & colonization)',
        'Diabetes Mellitus (two-way relationship with periodontal destruction & metabolic control)',
        'Obesity & Osteopenia/Osteoporosis',
      ],
    },
    determinants: {
      heading: 'Risk Determinants (Non-Modifiable Background Factors)',
      items: [
        'Age (cumulative effect of prolonged exposure to true risk factors)',
        'Sex (no established susceptibility difference, though men often show worse hygiene)',
        'Race / Ethnicity',
        'Gene Polymorphisms (severity markers; insufficient evidence as true risk factors)',
        'Socioeconomic status & psychosocial stress',
      ],
    },
    indicators: {
      heading: 'Putative Risk Factors (Risk Indicators — Under Testing)',
      items: [
        'HIV / AIDS (late 1980s studies suggested high severity; no recent consensus)',
        'Osteoporosis (putative until proven in longitudinal causality)',
        'Infrequent dental visits',
      ],
    },
    predictors: {
      heading: 'Prognostic Factors / Predictors (Predict Progression, Not Onset)',
      items: [
        'Baseline alveolar bone loss',
        'Number of teeth present at baseline',
        'Previous history of periodontal disease',
        'Bleeding on probing (BOP)',
      ],
    },
  }[group];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {(
          [
            ['true', 'True Risk Factors'],
            ['determinants', 'Risk Determinants'],
            ['indicators', 'Risk Indicators'],
            ['predictors', 'Prognostic Predictors'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setGroup(id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
              group === id ? 'bg-[#1B3A8C] text-white' : 'bg-[#FAF8F3] border border-[#D8DDE6] text-[#0B1F4D]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="rounded-xl border border-[#E6E8EC] bg-white p-4">
        <h4 className="text-sm font-bold text-[#0B1F4D] mb-2">{content.heading}</h4>
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs text-[#374151]">
          {content.items.map((item) => (
            <li key={item} className="bg-[#FAF8F3] border border-[#E6E8EC] rounded-lg px-3 py-2">
              {item}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* ============================================================================
 * 2D SANDBOX 4: EPIDEMIOLOGIC STUDY DESIGNS VISUAL SIMULATOR
 * ==========================================================================*/
function StudyDesigns2D() {
  const [design, setDesign] = useState<'rct' | 'cross' | 'cohort' | 'casecontrol'>('rct');

  const specs = {
    rct: {
      title: 'Randomized Controlled Trial (Interventional)',
      direction: 'Sample Population → Random Allocation (Dice) → Group 1 (New Tx) vs. Group 2 (Control) → Outcomes',
      strength: 'ONLY study design providing a probabilistic basis for causal inference between an intervention and outcome.',
    },
    cross: {
      title: 'Cross-Sectional Study (Observational Snapshot)',
      direction: 'Point-in-time Snapshot → Simultaneous assessment of Disease/No Disease & Exposure',
      strength: 'Measures prevalence at a single point in time; CANNOT answer questions about disease causes or intervention results.',
    },
    cohort: {
      title: 'Cohort Study (Exposure-Based Longitudinal)',
      direction: 'Screen healthy disease-free subjects → Classify Exposed vs. Unexposed → Follow forward in time → New Cases',
      strength: 'Identifies incidence and etiologic exposures prospectively (e.g., smoking, diabetes).',
    },
    casecontrol: {
      title: 'Case–Control Study (Outcome-Based Retrospective)',
      direction: 'Select Cases (Outcome+) & Controls (Outcome−) at study onset → Look backward to Past Exposure',
      strength: 'Efficiently uncovers past exposure differences in chronic or rare diseases (e.g., food poisoning outbreak).',
    },
  }[design];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {(
          [
            ['rct', 'Randomized Controlled Trial'],
            ['cross', 'Cross-Sectional'],
            ['cohort', 'Prospective Cohort'],
            ['casecontrol', 'Case–Control'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setDesign(id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
              design === id ? 'bg-[#C9A24B] text-[#0B1F4D]' : 'bg-[#FAF8F3] border border-[#D8DDE6] text-[#0B1F4D]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="rounded-xl border border-[#E6E8EC] bg-white p-4 space-y-2">
        <h4 className="text-sm font-bold text-[#0B1F4D]">{specs.title}</h4>
        <div className="rounded-lg bg-[#0B1F4D] text-[#FAF8F3] px-4 py-3 font-mono text-xs leading-relaxed">
          {specs.direction}
        </div>
        <p className="text-xs sm:text-sm text-[#4A5568] leading-relaxed">{specs.strength}</p>
      </div>
    </div>
  );
}

export default function Lecture04() {
  return (
    <div className="space-y-8">
      <SandboxShell
        id="l4-3d-1"
        kind="3D Sandbox"
        indexLabel="1 / 2"
        title="CPITN 6-Sextant Arch & CPI Probe 3D Inspector"
        subtitle="Probe sextants using the 0.5 mm ball-tip CPI probe (3.5–5.5 mm black band; 8.5 & 11.5 mm rings) to assign CPITN Codes 0–4 and Treatment Needs TN 0–3."
        learningPoint="Code 0 (TN 0) · Code 1 BOP (TN 1) · Code 2 calculus / Code 3 4–5 mm (TN 2) · Code 4 ≥6 mm (TN 3)."
      >
        <CpitnProbe3D />
      </SandboxShell>

      <SandboxShell
        id="l4-3d-2"
        kind="3D Sandbox"
        indexLabel="2 / 2"
        title="Ramfjord PDI & Radiographic Alveolar Bone Crest 3D"
        subtitle="Step through Ramfjord's Periodontal Disease Index (0–3 reversible gingivitis vs. 4–6 irreversible attachment loss from the CEJ)."
        learningPoint="PDI measures loss of attachment from the CEJ rather than pocket depth, making Scores 4–6 irreversible."
      >
        <PdiAndBoneLoss3D />
      </SandboxShell>

      <SandboxShell
        id="l4-2d-1"
        kind="2D Sandbox"
        indexLabel="1 / 4"
        title="Prevalence, Risk, Odds & Incidence Calculator"
        subtitle="Load real lecture benchmarks (40% Iraq periodontitis, 42% puberty gingivitis, 9% NHANES severe, 0.003 HIV needlestick) or vary numerator/denominator."
        learningPoint="When probability p is small, Risk (p) and Odds [p/(1−p)] are nearly identical."
      >
        <MetricsCalculator2D />
      </SandboxShell>

      <SandboxShell
        id="l4-2d-2"
        kind="2D Sandbox"
        indexLabel="2 / 4"
        title="Periodontal Indices Workbench (GI, PI, Russell PI)"
        subtitle="Score gingival inflammation, plaque deposits, and periodontal support loss side by side and review intra- vs. inter-examiner calibration."
        learningPoint="Indices require Reliability, Validity, Quantifiability, Sensitivity, Clarity, Acceptability, and Practicality."
      >
        <IndicesWorkbench2D />
      </SandboxShell>

      <SandboxShell
        id="l4-2d-3"
        kind="2D Sandbox"
        indexLabel="3 / 4"
        title="Risk Factors vs. Determinants vs. Prognostic Predictors"
        subtitle="Classify causal exposures (Smoking, Diabetes, A.a./P.g./T.f.), non-modifiable determinants, putative indicators, and progression predictors."
        learningPoint="Baseline bone loss and BOP predict progression of existing disease rather than disease onset."
      >
        <RiskClassifier2D />
      </SandboxShell>

      <SandboxShell
        id="l4-2d-4"
        kind="2D Sandbox"
        indexLabel="4 / 4"
        title="Epidemiologic Study Designs Simulator"
        subtitle="Compare timeline direction and causal strength across Randomized Controlled Trials, Cross-Sectional, Cohort, and Case–Control designs."
        learningPoint="Only RCTs establish causal inference for interventions; Cross-sectional surveys measure prevalence only."
      >
        <StudyDesigns2D />
      </SandboxShell>
    </div>
  );
}
