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

type NerveBranch = 'V1' | 'V2' | 'V3' | 'CNVII' | 'CNIX';

const BRANCH_INFO: Record<
  NerveBranch,
  { name: string; territory: string; neuralgia: string }
> = {
  V1: {
    name: 'Ophthalmic Division (CN V1)',
    territory: 'Forehead, orbit, cornea',
    neuralgia: 'Rare in Classic TN; affected in >80% of trigeminal Herpes Zoster (sight-threatening keratitis risk) & Cluster/Paroxysmal Hemicrania.',
  },
  V2: {
    name: 'Maxillary Division (CN V2)',
    territory: 'Maxillary canine trigger zone, cheek, upper lip, palate',
    neuralgia: 'Very common in Classical TN (>85% SCA root compression); triggers electric shocks <2 min with latency & refractory period.',
  },
  V3: {
    name: 'Mandibular Division (CN V3)',
    territory: 'Mandibular mental trigger zone, lower lip, anterior tongue',
    neuralgia: 'Most common site alongside V2 in TN; post-implant (1–8%) or 3rd molar/orthognathic (5–30%) trauma causes PTTN.',
  },
  CNVII: {
    name: 'Nervus Intermedius (CN VII)',
    territory: 'External auditory canal, auricle, soft palate, anterior tongue taste',
    neuralgia: 'Geniculate neuralgia & Ramsay Hunt Syndrome (VZV oticus): ear/palate pain + auricular vesicles + ipsilateral facial palsy.',
  },
  CNIX: {
    name: 'Glossopharyngeal Nerve (CN IX)',
    territory: 'Tonsillar fossa, posterior pharynx, base of tongue, inner ear',
    neuralgia: 'Glossopharyngeal Neuralgia: triggered by swallowing; topical pharyngeal anesthetic abolishes pain; risk of vagal bradycardia/syncope.',
  },
};

export default function Lecture16_17({ isDark, onQuizCompleted }: LectureProps) {
  const meta = LECTURES_META[4];

  // 3D Sandbox 1: Trigeminal Root SCA Compression & CN Map
  const [branch, setBranch] = useState<NerveBranch>('V2');
  const [compression, setCompression] = useState<number>(75);
  const branchRef = useRef(branch);
  const compRef = useRef(compression);
  const req1Ref = useRef<() => void>(() => {});
  useEffect(() => {
    branchRef.current = branch;
    compRef.current = compression;
    req1Ref.current();
  }, [branch, compression]);

  // 3D Sandbox 2: 5-Phase Pain Pathway & Modulation
  const [sensitization, setSensitization] = useState<'normal' | 'primary-hyper' | 'allodynia'>('allodynia');
  const [endorphinBlock, setEndorphinBlock] = useState<boolean>(false);
  const sensRef = useRef(sensitization);
  const blockRef = useRef(endorphinBlock);
  const req2Ref = useRef<() => void>(() => {});
  useEffect(() => {
    sensRef.current = sensitization;
    blockRef.current = endorphinBlock;
    req2Ref.current();
  }, [sensitization, endorphinBlock]);

  // 2D Sandbox 1: Paroxysmal vs Continuous Profiler
  const [painEntity, setPainEntity] = useState<'tn' | 'ptn' | 'gn' | 'bms' | 'pttn' | 'afp'>('tn');

  // 2D Sandbox 2: Neurovascular Headaches
  const [headacheType, setHeadacheType] = useState<'cluster' | 'ph' | 'migraine'>('cluster');

  // 2D Sandbox 3: Red-Flag Non-Odontogenic Screener
  const [redFlagCase, setRedFlagCase] = useState<'gca' | 'cardiac' | 'sinusitis'>('gca');

  // 2D Sandbox 4: Pharmacotherapy Lab
  const [rxTopic, setRxTopic] = useState<'cbz' | 'hz' | 'bms'>('cbz');
  const [cbzDose, setCbzDose] = useState<number>(600);

  const setupTrigeminal3D = (ctx: ThreeSceneContext): ThreeSceneController => {
    req1Ref.current = ctx.requestRender;
    ctx.camera.position.set(1.2, 1.8, 5.4);
    ctx.controls.target.set(0, 0, 0);

    const root = new THREE.Group();
    ctx.scene.add(root);

    // Brainstem Pons & Trigeminal Ganglion
    const pons = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.7, 1.35, 8, 18),
      new THREE.MeshStandardMaterial({ color: 0xe2c9b8, roughness: 0.65 })
    );
    pons.position.set(-1.6, 0.1, -0.3);
    root.add(pons);

    const ganglion = new THREE.Mesh(
      new THREE.SphereGeometry(0.45, 18, 16),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 })
    );
    ganglion.scale.set(1.1, 0.85, 0.65);
    ganglion.position.set(0, 0.15, 0.1);
    root.add(ganglion);

    // Nerve Root from Pons to Ganglion
    const rootCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.2, 0.15, -0.15),
      new THREE.Vector3(-0.6, 0.15, 0.0),
      new THREE.Vector3(0, 0.15, 0.1),
    ]);
    const rootNerve = new THREE.Mesh(
      new THREE.TubeGeometry(rootCurve, 20, 0.14, 12, false),
      new THREE.MeshStandardMaterial({ color: 0xfde047, roughness: 0.4 })
    );
    root.add(rootNerve);

    // Superior Cerebellar Artery (SCA) loop compressing root
    const scaCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.75, 1.35, -0.45),
      new THREE.Vector3(-0.65, 0.42, 0.12),
      new THREE.Vector3(-0.55, -1.1, -0.25),
    ]);
    const scaMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.35 });
    const sca = new THREE.Mesh(new THREE.TubeGeometry(scaCurve, 28, 0.12, 12, false), scaMat);
    root.add(sca);

    // Clickable Cranial Nerve Branches
    const branchConfigs: { key: NerveBranch; pts: THREE.Vector3[] }[] = [
      { key: 'V1', pts: [new THREE.Vector3(0, 0.25, 0.1), new THREE.Vector3(1.1, 0.95, 0.35), new THREE.Vector3(2.2, 1.35, 0.55)] },
      { key: 'V2', pts: [new THREE.Vector3(0, 0.15, 0.1), new THREE.Vector3(1.15, 0.2, 0.45), new THREE.Vector3(2.25, 0.15, 0.65)] },
      { key: 'V3', pts: [new THREE.Vector3(0, 0.05, 0.1), new THREE.Vector3(1.0, -0.65, 0.35), new THREE.Vector3(2.1, -1.15, 0.5)] },
      { key: 'CNVII', pts: [new THREE.Vector3(-1.3, -0.25, -0.2), new THREE.Vector3(-0.2, -0.85, -0.4), new THREE.Vector3(0.95, -1.2, -0.6)] },
      { key: 'CNIX', pts: [new THREE.Vector3(-1.35, -0.65, -0.25), new THREE.Vector3(-0.2, -1.35, -0.25), new THREE.Vector3(1.1, -1.65, -0.1)] },
    ];

    const branchMeshes: { key: NerveBranch; mesh: THREE.Mesh }[] = [];
    const branchCurves = new Map<NerveBranch, THREE.CatmullRomCurve3>();
    branchConfigs.forEach((cfg) => {
      const c = new THREE.CatmullRomCurve3(cfg.pts);
      branchCurves.set(cfg.key, c);
      const mat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0x000000, roughness: 0.35 });
      const m = new THREE.Mesh(new THREE.TubeGeometry(c, 22, 0.09, 10, false), mat);
      m.userData.branch = cfg.key;
      root.add(m);
      branchMeshes.push({ key: cfg.key, mesh: m });
    });

    // Focal demyelination / vascular compression halo at SCA-nerve root contact
    const compHaloMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xdc2626,
      emissiveIntensity: 0.9,
      transparent: true,
      opacity: 0.75,
    });
    const compHalo = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.035, 10, 24), compHaloMat);
    compHalo.position.set(-0.62, 0.16, 0.02);
    compHalo.rotation.y = Math.PI / 2;
    root.add(compHalo);

    // Firing electric pulse sphere
    const spark = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 12, 12),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x38bdf8, emissiveIntensity: 1.5 })
    );
    root.add(spark);

    ctx.setPickables(branchMeshes.map((b) => b.mesh));

    return {
      onSelect: (obj) => {
        const b = obj.userData.branch as NerveBranch | undefined;
        if (b) setBranch(b);
      },
      update: (_dt, elapsed) => {
        const comp = compRef.current / 100;
        const active = branchRef.current;
        // Move SCA closer to groove the nerve root
        sca.position.y = -comp * 0.22;
        sca.position.z = -0.08 + comp * 0.08;

        compHalo.visible = comp > 0.12;
        compHalo.scale.setScalar(0.75 + comp * 0.6);
        compHaloMat.emissiveIntensity = 0.35 + comp * 1.1;

        branchMeshes.forEach((b) => {
          const mat = b.mesh.material as THREE.MeshStandardMaterial;
          const isSel = b.key === active;
          mat.color.setHex(isSel ? 0x38bdf8 : 0xfde047);
          mat.emissive.setHex(isSel ? 0x0284c7 : 0x000000);
          mat.emissiveIntensity = isSel ? 0.85 : 0;
        });

        const curve = branchCurves.get(active) ?? branchCurves.get('V2')!;
        const speed = 0.6 + comp * 1.4;
        const rawT = ((elapsed * speed) % 1 + 1) % 1;
        const t = Math.min(Math.max(1 - rawT, 0.001), 0.999);
        spark.position.copy(curve.getPointAt(t));
        spark.visible = comp > 0.1;
      },
    };
  };

  const setupPainPathway3D = (ctx: ThreeSceneContext): ThreeSceneController => {
    req2Ref.current = ctx.requestRender;
    ctx.camera.position.set(0, 1.5, 5.6);
    ctx.controls.target.set(0, 0.2, 0);

    const root = new THREE.Group();
    ctx.scene.add(root);

    // 4 anatomical stations: Peripheral Mucosa -> Spinal Cord -> Brainstem -> Thalamus/Cortex
    const mucosa = new THREE.Mesh(
      new THREE.BoxGeometry(1.0, 0.55, 1.0),
      new THREE.MeshStandardMaterial({ color: 0xe6959c, roughness: 0.6 })
    );
    mucosa.position.set(-2.2, -0.7, 0);

    const spinal = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.45, 0.7, 16),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.5 })
    );
    spinal.position.set(-0.7, -0.1, 0);

    const brainstem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.36, 0.85, 16),
      new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.5 })
    );
    brainstem.position.set(0.75, 0.65, 0);

    const cortex = new THREE.Mesh(
      new THREE.SphereGeometry(0.68, 22, 18),
      new THREE.MeshStandardMaterial({ color: 0xd9b39c, roughness: 0.55 })
    );
    cortex.scale.set(1.25, 0.85, 1.0);
    cortex.position.set(2.1, 1.35, 0);

    root.add(mucosa, spinal, brainstem, cortex);

    const pathCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-2.2, -0.45, 0),
      new THREE.Vector3(-0.7, 0.1, 0),
      new THREE.Vector3(0.75, 0.85, 0),
      new THREE.Vector3(2.1, 1.4, 0),
    ]);
    const wire = new THREE.Mesh(
      new THREE.TubeGeometry(pathCurve, 32, 0.055, 10, false),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, transparent: true, opacity: 0.55 })
    );
    root.add(wire);

    // Enkephalin (spinal) & Endorphin (brainstem) inhibitory rings
    const enkpRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.55, 0.06, 10, 24),
      new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x059669, emissiveIntensity: 0.9 })
    );
    enkpRing.position.set(-0.7, 0.1, 0);
    const endoRing = enkpRing.clone();
    endoRing.position.set(0.75, 0.85, 0);
    root.add(enkpRing, endoRing);

    const signals: THREE.Mesh[] = [];
    const sigMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 1.0 });
    for (let i = 0; i < 5; i++) {
      const s = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 12), sigMat);
      root.add(s);
      signals.push(s);
    }

    return {
      update: (_dt, elapsed) => {
        const mode = sensRef.current;
        const blocked = blockRef.current;
        enkpRing.visible = blocked;
        endoRing.visible = blocked;

        (mucosa.material as THREE.MeshStandardMaterial).color.setHex(
          mode === 'allodynia' ? 0xc084fc : mode === 'primary-hyper' ? 0xf87171 : 0xe6959c
        );

        const speed = mode === 'allodynia' ? 1.15 : mode === 'primary-hyper' ? 0.85 : 0.45;
        sigMat.color.setHex(mode === 'allodynia' ? 0xa855f7 : mode === 'primary-hyper' ? 0xef4444 : 0xfacc15);

        signals.forEach((s, i) => {
          const t = Math.min(Math.max(((elapsed * speed + i / 5) % 1 + 1) % 1, 0.001), 0.999);
          s.position.copy(pathCurve.getPointAt(t));
          const attenuated = blocked && t > 0.35 ? 0.45 : mode === 'allodynia' ? 1.3 : 1.0;
          s.scale.setScalar(attenuated);
        });
      },
    };
  };

  const bInfo = BRANCH_INFO[branch];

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
            subtitle="Inspect SCA root grooving & select CN V1/V2/V3/VII/IX"
            pearl=">85% of Classical Trigeminal Neuralgia stems from atherosclerotic blood vessel compression (typically the Superior Cerebellar Artery) causing focal demyelination."
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <div className="lg:col-span-8">
                <ThreeViewport
                  title="3D Trigeminal & Cranial Nerve Map"
                  isDark={isDark}
                  hasAnimation={true}
                  legendText="Tap nerve branches"
                  fallbackSummary="3D brainstem pons, trigeminal ganglion, V1/V2/V3/VII/IX branches, and Superior Cerebellar Artery compression loop."
                  dockControls={
                    <div className="space-y-2">
                      <div className="flex flex-wrap gap-1.5">
                        {(Object.keys(BRANCH_INFO) as NerveBranch[]).map((k) => (
                          <button
                            key={k}
                            type="button"
                            onClick={() => setBranch(k)}
                            className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold border cursor-pointer ${
                              branch === k
                                ? 'bg-[#1B3A8C] text-[#FAF8F3] border-[#C9A24B]'
                                : 'bg-white dark:bg-[#071330] border-[#E6E8EC] dark:border-[#1E3A7A]'
                            }`}
                          >
                            {k}
                          </button>
                        ))}
                      </div>
                      <label className="block text-xs font-semibold">
                        SCA Vascular Compression &amp; Demyelination: <span className="font-mono-tabular text-[#C9A24B]">{compression}%</span>
                        <input
                          type="range"
                          min={0}
                          max={100}
                          value={compression}
                          onChange={(e) => setCompression(Number(e.target.value))}
                          className="pd-slider mt-1"
                        />
                      </label>
                    </div>
                  }
                  onSetup={setupTrigeminal3D}
                />
              </div>
              <div className="lg:col-span-4 rounded-xl border border-[#E6E8EC] dark:border-[#1E3A7A] bg-[#FAF8F3] dark:bg-[#071330] p-4 space-y-2.5 text-xs">
                <div className="text-sm font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">{bInfo.name}</div>
                <p><strong>Territory:</strong> {bInfo.territory}</p>
                <p className="text-[#4B5873] dark:text-[#CBD5E1] leading-relaxed">{bInfo.neuralgia}</p>
              </div>
            </div>
          </SandboxShell>

          <SandboxShell
            kind="3D"
            indexNumber={2}
            title={meta.sandbox3dTitles[1]}
            subtitle="5-phase nociception, central sensitization & endogenous opiates"
            pearl="Enkephalins block ascending pain signals at the spinal cord, whereas endorphins inhibit pain principally at the brainstem."
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <div className="lg:col-span-8">
                <ThreeViewport
                  title="3D Pain Pathway & Modulation"
                  isDark={isDark}
                  hasAnimation={true}
                  fallbackSummary="3D ascending pain pathway from C/A-delta mucosal receptors through spinal cord enkephalin and brainstem endorphin gates to thalamus/cortex."
                  dockControls={
                    <div className="space-y-2">
                      <div className="flex flex-wrap gap-1.5">
                        {(
                          [
                            ['normal', 'Normal Nociception'],
                            ['primary-hyper', 'Primary Hyperalgesia'],
                            ['allodynia', 'Central Allodynia'],
                          ] as const
                        ).map(([k, lbl]) => (
                          <button
                            key={k}
                            type="button"
                            onClick={() => setSensitization(k)}
                            className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold border cursor-pointer ${
                              sensitization === k
                                ? 'bg-[#1B3A8C] text-[#FAF8F3] border-[#C9A24B]'
                                : 'bg-white dark:bg-[#071330] border-[#E6E8EC] dark:border-[#1E3A7A]'
                            }`}
                          >
                            {lbl}
                          </button>
                        ))}
                      </div>
                      <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                        <input
                          type="checkbox"
                          checked={endorphinBlock}
                          onChange={(e) => setEndorphinBlock(e.target.checked)}
                          className="w-4 h-4 accent-[#1B3A8C]"
                        />
                        <span>Activate Spinal Enkephalin &amp; Brainstem Endorphin Modulation</span>
                      </label>
                    </div>
                  }
                  onSetup={setupPainPathway3D}
                />
              </div>
              <div className="lg:col-span-4 rounded-xl border border-[#E6E8EC] dark:border-[#1E3A7A] bg-[#FAF8F3] dark:bg-[#071330] p-4 space-y-2 text-xs leading-relaxed">
                <div className="text-sm font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">Sensory State</div>
                <p><strong>5 Phases:</strong> 1. Transduction (C &amp; Aδ fibers) → 2. Conduction → 3. Transmission → 4. Modulation → 5. Perception (Thalamus/Cortex).</p>
                <p>
                  {sensitization === 'allodynia'
                    ? 'Allodynia: Central sensitization causes normally non-painful light touch to fire painful signals.'
                    : sensitization === 'primary-hyper'
                    ? 'Primary Hyperalgesia: Histamine, bradykinin, and prostaglandins lower nociceptor thresholds directly at the injured site.'
                    : 'Physiologic acute warning signal triggers protective reflex withdrawal.'}
                </p>
              </div>
            </div>
          </SandboxShell>
        </>
      }
      sandboxes2d={
        <>
          <SandboxShell
            kind="2D"
            indexNumber={1}
            title={meta.sandbox2dTitles[0]}
            subtitle="Compare paroxysmal neuralgias vs chronic neuropathic syndromes"
            pearl="Pretrigeminal neuralgia (18% of TN cases) mimics pulpal toothache early on and responds to regional anesthesia—causing needless root canals before classic flashes emerge."
          >
            <div className="space-y-4">
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ['tn', 'Classical TN'],
                    ['ptn', 'Pretrigeminal (18%)'],
                    ['gn', 'Glossopharyngeal'],
                    ['bms', 'Burning Mouth (BMS)'],
                    ['pttn', 'Posttraumatic (PTTN)'],
                    ['afp', 'Atypical Facial Pain'],
                  ] as const
                ).map(([k, lbl]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setPainEntity(k)}
                    className={`min-h-[38px] px-2.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                      painEntity === k
                        ? 'bg-[#1B3A8C] text-[#FAF8F3] border-[#C9A24B]'
                        : 'bg-[#FAF8F3] dark:bg-[#071330] border-[#E6E8EC] dark:border-[#1E3A7A]'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
              <svg viewBox="0 0 380 86" className="w-full h-22 rounded-xl bg-[#FAF8F3] dark:bg-[#071330] border border-[#E6E8EC] dark:border-[#1E3A7A]">
                <line x1="20" y1="68" x2="360" y2="68" stroke="#64748b" strokeWidth="1.5" />
                {(painEntity === 'tn' || painEntity === 'gn') && (
                  <>
                    <path d="M25,68 L55,68 L62,16 L69,68 L145,68 L152,18 L159,68 L265,68 L272,15 L279,68 L355,68" stroke="#ef4444" strokeWidth="2.5" fill="none" />
                    <text x="190" y="16" textAnchor="middle" fontSize="9.5" className="fill-[#0B1F4D] dark:fill-[#FAF8F3] font-bold">Paroxysmal Electric Spikes (&lt;2 min) + Refractory Period</text>
                  </>
                )}
                {(painEntity === 'ptn' || painEntity === 'bms' || painEntity === 'afp') && (
                  <>
                    <path
                      d={painEntity === 'bms' ? 'M25,58 Q190,48 355,26' : 'M25,40 L355,40'}
                      stroke="#f59e0b"
                      strokeWidth="3"
                      fill="none"
                    />
                    <text x="190" y="18" textAnchor="middle" fontSize="9.5" className="fill-[#0B1F4D] dark:fill-[#FAF8F3] font-bold">
                      {painEntity === 'bms' ? 'Continuous Burning Rising Toward Evening' : 'Continuous Unremitting Background Pain'}
                    </text>
                  </>
                )}
                {painEntity === 'pttn' && (
                  <>
                    <path d="M25,45 L130,45 L137,20 L144,45 L240,45 L247,18 L254,45 L355,45" stroke="#a855f7" strokeWidth="2.5" fill="none" />
                    <text x="190" y="16" textAnchor="middle" fontSize="9.5" className="fill-[#0B1F4D] dark:fill-[#FAF8F3] font-bold">Continuous Burning + Superimposed Paroxysmal Flashes</text>
                  </>
                )}
              </svg>
              <div className="rounded-xl p-3.5 bg-[#FAF8F3] dark:bg-[#071330] border border-[#E6E8EC] dark:border-[#1E3A7A] text-xs space-y-1.5 leading-relaxed">
                {painEntity === 'tn' && <p><strong>Classical TN:</strong> Fraction of a second to &lt;2 min electric shocks; latency &amp; refractory period; maxillary canine/mandibular mental triggers; ~20% daily attacks; rule out CPA tumor or MS plaque via brain MRI.</p>}
                {painEntity === 'ptn' && <p><strong>Pretrigeminal Neuralgia (18%):</strong> Dull continuous jaw ache (days–years) sometimes throbbing/thermal-triggered mimicking odontogenic pain; exquisitely responsive to carbamazepine.</p>}
                {painEntity === 'gn' && <p><strong>Glossopharyngeal Neuralgia:</strong> Tonsillar/pharyngeal triggers during swallowing; up to 25% bilateral; topical pharyngeal anesthetic abolishes pain; monitor for vagal bradycardia/syncope.</p>}
                {painEntity === 'bms' && <p><strong>BMS (Stomatodynia):</strong> Postmenopausal women; anterior 2/3 tongue burning increasing toward evening + metallic dysgeusia (&gt;2/3). Exclude Secondary BMS (Candida, B12/iron/folate, DM, meds) before Primary BMS.</p>}
                {painEntity === 'pttn' && <p><strong>PTTN:</strong> Persistent unilateral burning/stabbing pain (VAS 5–9) post-RCT, implants (1–8% sensory), orthognathic (5–30%), or 3rd molar extraction; shows allodynia/hyperalgesia.</p>}
                {painEntity === 'afp' && <p><strong>Atypical Facial Pain:</strong> Constant dull ache crossing anatomical/midline boundaries (&gt;80% women 4th–5th decade), often after dental surgery; no trigger zones. Reassure and avoid invasive dental procedures.</p>}
              </div>
            </div>
          </SandboxShell>

          <SandboxShell
            kind="2D"
            indexNumber={2}
            title={meta.sandbox2dTitles[1]}
            subtitle="Circadian, autonomic & spreading cortical mechanisms"
            pearl="During Cluster Headache attacks >80% of patients pace restlessly (unlike Migraine patients who seek a dark quiet room), and attacks wake patients ~90 minutes into REM sleep."
          >
            <div className="space-y-4">
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ['cluster', 'Cluster Headache (CH)'],
                    ['ph', 'Paroxysmal Hemicrania (PH)'],
                    ['migraine', 'Migraine (CSD + CGRP)'],
                  ] as const
                ).map(([k, lbl]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setHeadacheType(k)}
                    className={`min-h-[40px] px-3 rounded-lg text-xs font-semibold border cursor-pointer ${
                      headacheType === k
                        ? 'bg-[#1B3A8C] text-[#FAF8F3] border-[#C9A24B]'
                        : 'bg-[#FAF8F3] dark:bg-[#071330] border-[#E6E8EC] dark:border-[#1E3A7A]'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-3 gap-2 text-center text-[11px] font-mono-tabular">
                <div className={`p-2 rounded-lg border ${headacheType === 'ph' ? 'bg-[#1B3A8C] text-[#FAF8F3] border-[#C9A24B]' : 'bg-[#FAF8F3] dark:bg-[#071330] border-[#E6E8EC] dark:border-[#1E3A7A]'}`}>
                  <div className="font-bold">PH: 2–30 min</div>
                  <div className="opacity-80">8–30/day · Indomethacin</div>
                </div>
                <div className={`p-2 rounded-lg border ${headacheType === 'cluster' ? 'bg-[#1B3A8C] text-[#FAF8F3] border-[#C9A24B]' : 'bg-[#FAF8F3] dark:bg-[#071330] border-[#E6E8EC] dark:border-[#1E3A7A]'}`}>
                  <div className="font-bold">CH: 15–180 min</div>
                  <div className="opacity-80">1–8/day · 100% O₂</div>
                </div>
                <div className={`p-2 rounded-lg border ${headacheType === 'migraine' ? 'bg-[#1B3A8C] text-[#FAF8F3] border-[#C9A24B]' : 'bg-[#FAF8F3] dark:bg-[#071330] border-[#E6E8EC] dark:border-[#1E3A7A]'}`}>
                  <div className="font-bold">Migraine: 4–72 h</div>
                  <div className="opacity-80">Dark room · Triptan</div>
                </div>
              </div>
              <div className="rounded-xl p-3.5 bg-[#FAF8F3] dark:bg-[#071330] border border-[#E6E8EC] dark:border-[#1E3A7A] text-xs space-y-1.5 leading-relaxed">
                {headacheType === 'cluster' && (
                  <>
                    <p><strong>Pattern:</strong> 15–180 min excruciating periorbital ("hot metal rod"), 1 every other day to 8/d in 6–12 wk seasonal clusters; ipsilateral lacrimation/ptosis/miosis/nasal congestion; 90-min REM nocturnal link; hypothalamus suprachiasmatic clock.</p>
                    <p><strong>Therapy:</strong> Abortive = 100% O₂ inhalation + SC sumatriptan. Prophylaxis = Verapamil or topiramate.</p>
                  </>
                )}
                {headacheType === 'ph' && (
                  <>
                    <p><strong>Pattern:</strong> V1 lateralized attacks 8–30 times/24h lasting 2–30 min with ipsilateral cranial autonomic signs.</p>
                    <p><strong>Diagnostic Therapy:</strong> Complete resolution within 24 hours on Indomethacin (75 mg → 150 mg/d).</p>
                  </>
                )}
                {headacheType === 'migraine' && (
                  <>
                    <p><strong>Pattern:</strong> Classic aura (fortification spectra / scotoma) spreads across visual cortex at 2–3 mm/min (cortical spreading depression) followed by unilateral throbbing pain (up to 72h), bilateral photo/phonophobia, nausea, CGRP/substance P release.</p>
                    <p><strong>Therapy:</strong> Abortive = Sumatriptan/ergotamine (caution CV hypertension); Prophylaxis (&gt;3/mo) = Propranolol, verapamil, TCAs.</p>
                  </>
                )}
              </div>
            </div>
          </SandboxShell>

          <SandboxShell
            kind="2D"
            indexNumber={3}
            title={meta.sandbox2dTitles[2]}
            subtitle="Urgent recognition of Temporal Arteritis, Angina & Sinusitis"
            pearl="Never delay systemic corticosteroids while awaiting temporal artery biopsy in suspected Cranial Arteritis (>50 yrs, jaw claudication, ESR 50–100)—blindness strikes up to 50%."
          >
            <div className="space-y-4">
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ['gca', 'Cranial / Temporal Arteritis'],
                    ['cardiac', 'Cardiac Toothache'],
                    ['sinusitis', 'Acute Maxillary Sinusitis'],
                  ] as const
                ).map(([k, lbl]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setRedFlagCase(k)}
                    className={`min-h-[40px] px-3 rounded-lg text-xs font-semibold border cursor-pointer ${
                      redFlagCase === k
                        ? 'bg-[#1B3A8C] text-[#FAF8F3] border-[#C9A24B]'
                        : 'bg-[#FAF8F3] dark:bg-[#071330] border-[#E6E8EC] dark:border-[#1E3A7A]'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
              <div className="rounded-xl p-3.5 bg-[#FAF8F3] dark:bg-[#071330] border border-[#E6E8EC] dark:border-[#1E3A7A] text-xs leading-relaxed">
                {redFlagCase === 'gca' &&
                  'Age >50 (often women), polymyalgia rheumatica, masticatory jaw claudication, swollen tender temporal artery, elevated ESR (50–100) + CRP. Start Prednisone 40–60 mg/day immediately and confirm with temporal artery biopsy.'}
                {redFlagCase === 'cardiac' &&
                  'Angina or acute MI can refer pain to the left jaw/teeth. Pain worsens on physical exertion and resolves with nitroglycerin. Administer aspirin and arrange immediate emergency hospital transport.'}
                {redFlagCase === 'sinusitis' &&
                  'Simultaneous percussion/biting tenderness across multiple adjacent maxillary posterior teeth, cheek pressure, nasal congestion, and pain markedly worse when tilting head forward/downward.'}
              </div>
            </div>
          </SandboxShell>

          <SandboxShell
            kind="2D"
            indexNumber={4}
            title={meta.sandbox2dTitles[3]}
            subtitle="Carbamazepine monitoring, <72h Herpes Zoster & BMS protocols"
            pearl="Carbamazepine requires periodic CBC, hepatic, and renal labs due to leucopenia, aplastic anemia, hyponatremia, and life-threatening antiepileptic drug hypersensitivity syndrome."
          >
            <div className="space-y-4">
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ['cbz', 'Carbamazepine (TN)'],
                    ['hz', 'Herpes Zoster & PHN'],
                    ['bms', 'BMS Protocols'],
                  ] as const
                ).map(([k, lbl]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setRxTopic(k)}
                    className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold border cursor-pointer ${
                      rxTopic === k
                        ? 'bg-[#1B3A8C] text-[#FAF8F3] border-[#C9A24B]'
                        : 'bg-[#FAF8F3] dark:bg-[#071330] border-[#E6E8EC] dark:border-[#1E3A7A]'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
              {rxTopic === 'cbz' && (
                <div className="space-y-2.5 text-xs">
                  <label className="block font-semibold">
                    Titration Dose: <span className="font-mono-tabular text-[#C9A24B]">{cbzDose} mg/day</span>
                    <input type="range" min={100} max={1200} step={100} value={cbzDose} onChange={(e) => setCbzDose(Number(e.target.value))} className="pd-slider" />
                  </label>
                  <p className="rounded-xl p-3 bg-[#FAF8F3] dark:bg-[#071330] border border-[#E6E8EC] dark:border-[#1E3A7A]">
                    Start 100 mg with food, titrate 100–200 mg alternate days to target 800–1200 mg/day. Stop immediately if fever/rash/lymphadenopathy (AHS), severe hyponatremia, diplopia/ataxia, or blood dyscrasia develops. Add baclofen or lamotrigine/gabapentin if needed.
                  </p>
                </div>
              )}
              {rxTopic === 'hz' && (
                <p className="rounded-xl p-3 bg-[#FAF8F3] dark:bg-[#071330] border border-[#E6E8EC] dark:border-[#1E3A7A] text-xs leading-relaxed">
                  Initiate famciclovir (500 mg TID × 7–10d) or acyclovir (200 mg 5×/d × 7–10d) within 72 hours of rash onset to reduce PHN (&gt;3 mo neuropathic pain). Established PHN: amitriptyline/nortriptyline, gabapentin/pregabalin, topical lidocaine patches. Ramsay Hunt: high-dose steroid 2–3 wks + acyclovir.
                </p>
              )}
              {rxTopic === 'bms' && (
                <p className="rounded-xl p-3 bg-[#FAF8F3] dark:bg-[#071330] border border-[#E6E8EC] dark:border-[#1E3A7A] text-xs leading-relaxed">
                  Topical clonazepam 1 mg sucked and spat out TID (ideal in elderly/medically compromised); Alpha-lipoic acid 600 mg/d + gabapentin 300 mg/d synergy; SSRIs (paroxetine 20 mg / sertraline 50 mg) + CBT when refractory.
                </p>
              )}
            </div>
          </SandboxShell>
        </>
      }
    />
  );
}
