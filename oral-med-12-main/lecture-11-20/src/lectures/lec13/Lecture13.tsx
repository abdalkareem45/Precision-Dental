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

type ThyroidState = 'euthyroid' | 'hyper' | 'primary-hypo' | 'secondary-hypo';

export default function Lecture13({ isDark, onQuizCompleted }: LectureProps) {
  const meta = LECTURES_META[2];

  // 3D Sandbox 1: HPT Thyroid Axis
  const [thyroidState, setThyroidState] = useState<ThyroidState>('euthyroid');
  const [estrogenTrap, setEstrogenTrap] = useState<boolean>(false);
  const thyroidRef = useRef(thyroidState);
  const estrogenRef = useRef(estrogenTrap);
  const req1Ref = useRef<() => void>(() => {});
  useEffect(() => {
    thyroidRef.current = thyroidState;
    estrogenRef.current = estrogenTrap;
    req1Ref.current();
  }, [thyroidState, estrogenTrap]);

  // 3D Sandbox 2: Hepatitis Virion vs Nephron
  const [bioMode, setBioMode] = useState<'hbv' | 'nephron'>('hbv');
  const [egfrValue, setEgfrValue] = useState<number>(98);
  const bioModeRef = useRef(bioMode);
  const egfrRef = useRef(egfrValue);
  const req2Ref = useRef<() => void>(() => {});
  useEffect(() => {
    bioModeRef.current = bioMode;
    egfrRef.current = egfrValue;
    req2Ref.current();
  }, [bioMode, egfrValue]);

  // 2D Sandbox 1: Glycemic Interpreter
  const [fpg, setFpg] = useState<number>(95);
  const [a1c, setA1c] = useState<number>(5.4);
  const [ogtt, setOgtt] = useState<number>(130);
  const [hasAnemia, setHasAnemia] = useState<boolean>(false);

  // 2D Sandbox 2: Thyroid Panel
  const [antiTpo, setAntiTpo] = useState<boolean>(false);

  // 2D Sandbox 3: Viral Hepatitis Serology Decoder
  const [hbsag, setHbsag] = useState<boolean>(false);
  const [hbcIgm, setHbcIgm] = useState<boolean>(false);
  const [hbcTotal, setHbcTotal] = useState<boolean>(false);
  const [hbsab, setHbsab] = useState<boolean>(true);
  const [hbeag, setHbeag] = useState<boolean>(false);

  // 2D Sandbox 4: Liver + Renal Checker
  const [bilirubin, setBilirubin] = useState<number>(0.9);
  const [altVal, setAltVal] = useState<number>(28);
  const [astVal, setAstVal] = useState<number>(26);
  const [alpVal, setAlpVal] = useState<number>(85);

  const setupThyroid3D = (ctx: ThreeSceneContext): ThreeSceneController => {
    req1Ref.current = ctx.requestRender;
    ctx.camera.position.set(0, 1.4, 5.8);
    ctx.controls.target.set(0, 0, 0);

    const root = new THREE.Group();
    ctx.scene.add(root);

    // 1. Pituitary Gland (Top node)
    const pitMat = new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.35, emissive: 0x1d4ed8, emissiveIntensity: 0.25 });
    const pituitary = new THREE.Mesh(new THREE.SphereGeometry(0.42, 22, 18), pitMat);
    pituitary.position.set(0, 1.55, 0);
    root.add(pituitary);

    // Stalk
    const stalk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.14, 0.55, 12),
      new THREE.MeshStandardMaterial({ color: 0x93c5fd, roughness: 0.5 })
    );
    stalk.position.set(0, 2.0, 0);
    root.add(stalk);

    // 2. Bilobed Butterfly Thyroid Gland (Bottom)
    const thyMat = new THREE.MeshStandardMaterial({ color: 0xc9a24b, roughness: 0.4, emissive: 0x000000 });
    const leftLobe = new THREE.Mesh(new THREE.CapsuleGeometry(0.36, 0.7, 8, 16), thyMat);
    leftLobe.position.set(-0.75, -0.55, 0);
    leftLobe.rotation.z = 0.22;
    const rightLobe = new THREE.Mesh(new THREE.CapsuleGeometry(0.36, 0.7, 8, 16), thyMat);
    rightLobe.position.set(0.75, -0.55, 0);
    rightLobe.rotation.z = -0.22;
    const isthmus = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.26, 0.28), thyMat);
    isthmus.position.set(0, -0.6, 0);
    root.add(leftLobe, rightLobe, isthmus);

    // Trachea reference rings behind thyroid
    const trachMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.55 });
    for (let y = -1.2; y <= 0.2; y += 0.28) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.06, 10, 24), trachMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.set(0, y, -0.45);
      root.add(ring);
    }

    // 3. Hormone Conduit Curves (TSH descending left, T4 negative feedback ascending right)
    const tshCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.3, 1.3, 0),
      new THREE.Vector3(-1.35, 0.5, 0.25),
      new THREE.Vector3(-0.85, -0.2, 0.1),
    ]);
    const tshTube = new THREE.Mesh(
      new THREE.TubeGeometry(tshCurve, 24, 0.045, 8, false),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.5 })
    );
    const t4Curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.85, -0.2, 0.1),
      new THREE.Vector3(1.35, 0.5, 0.25),
      new THREE.Vector3(0.3, 1.3, 0),
    ]);
    const t4Tube = new THREE.Mesh(
      new THREE.TubeGeometry(t4Curve, 24, 0.045, 8, false),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.5 })
    );
    root.add(tshTube, t4Tube);

    // Animated particles for TSH and T4
    const tshSpheres: THREE.Mesh[] = [];
    const t4Spheres: THREE.Mesh[] = [];
    const tshPMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 0.8 });
    const t4PMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xd97706, emissiveIntensity: 0.8 });
    for (let i = 0; i < 6; i++) {
      const a = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 10), tshPMat);
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 10), t4PMat);
      root.add(a, b);
      tshSpheres.push(a);
      t4Spheres.push(b);
    }

    // Estrogen TBG carrier ring around T4 particles
    const tbgRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.95, 0.04, 10, 32),
      new THREE.MeshStandardMaterial({ color: 0xa855f7, emissive: 0x9333ea, emissiveIntensity: 0.6 })
    );
    tbgRing.position.set(1.2, 0.5, 0.2);
    tbgRing.rotation.y = Math.PI / 3;
    root.add(tbgRing);

    return {
      update: (_dt, elapsed) => {
        const st = thyroidRef.current;
        tbgRing.visible = estrogenRef.current;

        const tshSpeed = st === 'primary-hypo' ? 1.5 : st === 'euthyroid' ? 0.55 : 0.16;
        const t4Speed = st === 'hyper' ? 1.6 : st === 'euthyroid' ? 0.55 : 0.16;

        pituitary.scale.setScalar(st === 'secondary-hypo' ? 0.72 : st === 'primary-hypo' ? 1.18 : 1.0);
        thyMat.color.setHex(st === 'hyper' ? 0xef4444 : st === 'primary-hypo' ? 0x64748b : 0xc9a24b);

        for (let i = 0; i < 6; i++) {
          const t1 = Math.min(Math.max(((elapsed * tshSpeed + i / 6) % 1 + 1) % 1, 0.001), 0.999);
          tshSpheres[i].position.copy(tshCurve.getPointAt(t1));
          tshSpheres[i].scale.setScalar(st === 'hyper' || st === 'secondary-hypo' ? 0.55 : st === 'primary-hypo' ? 1.25 : 0.9);

          const t2 = Math.min(Math.max(((elapsed * t4Speed + i / 6) % 1 + 1) % 1, 0.001), 0.999);
          t4Spheres[i].position.copy(t4Curve.getPointAt(t2));
          t4Spheres[i].scale.setScalar(st === 'hyper' ? 1.25 : st === 'euthyroid' ? 0.9 : 0.55);
        }
      },
    };
  };

  const setupHepatitisNephron3D = (ctx: ThreeSceneContext): ThreeSceneController => {
    req2Ref.current = ctx.requestRender;
    ctx.camera.position.set(0, 1.5, 5.4);
    ctx.controls.target.set(0, 0, 0);

    // Group A: HBV Virion
    const hbvGroup = new THREE.Group();
    ctx.scene.add(hbvGroup);

    const envShell = new THREE.Mesh(
      new THREE.SphereGeometry(1.15, 28, 22, 0, Math.PI * 1.45),
      new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.4, side: THREE.DoubleSide })
    );
    hbvGroup.add(envShell);

    // HBsAg surface spikes
    const spikeMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.25 });
    for (let i = 0; i < 16; i++) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / 16);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const sp = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.34, 10), spikeMat);
      const x = Math.sin(phi) * Math.cos(theta);
      const y = Math.cos(phi);
      const z = Math.sin(phi) * Math.sin(theta);
      sp.position.set(x * 1.28, y * 1.28, z * 1.28);
      sp.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(x, y, z));
      hbvGroup.add(sp);
    }

    // Core (HBcAg icosahedral inner shell)
    const core = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.68, 1),
      new THREE.MeshStandardMaterial({ color: 0x1b3a8c, roughness: 0.35 })
    );
    hbvGroup.add(core);

    // DNA + Polymerase inside
    const dnaRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.32, 0.07, 10, 24),
      new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x16a34a, emissiveIntensity: 0.4 })
    );
    hbvGroup.add(dnaRing);

    // Group B: Glomerular Nephron Chamber
    const nephGroup = new THREE.Group();
    ctx.scene.add(nephGroup);

    const bowman = new THREE.Mesh(
      new THREE.SphereGeometry(1.35, 28, 22, 0, Math.PI * 1.5),
      new THREE.MeshStandardMaterial({
        color: 0x93c5fd,
        transparent: true,
        opacity: 0.34,
        depthWrite: false,
        roughness: 0.25,
        side: THREE.DoubleSide,
      })
    );
    nephGroup.add(bowman);

    // Glomerular capillary tuft
    const tuftCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.8, 0.3, 0),
      new THREE.Vector3(-0.5, 0.45, 0.45),
      new THREE.Vector3(0.25, -0.35, -0.4),
      new THREE.Vector3(0.55, 0.35, 0.3),
      new THREE.Vector3(-0.2, -0.45, 0.45),
      new THREE.Vector3(1.8, 0.25, 0),
    ]);
    const tuft = new THREE.Mesh(
      new THREE.TubeGeometry(tuftCurve, 48, 0.16, 12, false),
      new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.45 })
    );
    nephGroup.add(tuft);

    // Filtered urine droplets descending into proximal tubule
    const drops: THREE.Mesh[] = [];
    const dropMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.5 });
    for (let i = 0; i < 6; i++) {
      const dr = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10), dropMat);
      nephGroup.add(dr);
      drops.push(dr);
    }

    return {
      update: (_dt, elapsed) => {
        const mode = bioModeRef.current;
        hbvGroup.visible = mode === 'hbv';
        nephGroup.visible = mode === 'nephron';

        if (mode === 'hbv') {
          hbvGroup.rotation.y = elapsed * 0.28;
        } else {
          const rate = Math.max(egfrRef.current / 100, 0.15);
          for (let i = 0; i < 6; i++) {
            const p = (elapsed * rate * 0.7 + i / 6) % 1;
            drops[i].position.set(Math.sin(i * 1.4) * 0.35, -0.25 - p * 1.45, Math.cos(i) * 0.25);
            drops[i].scale.setScalar(rate > 0.6 ? 1.0 : 0.55);
          }
        }
      },
    };
  };

  // Glycemic computed categories
  const fpgClass = fpg <= 99 ? 'Normal (≤99)' : fpg <= 125 ? 'Prediabetes (100–125)' : 'Diabetes (≥126)';
  const a1cClass = a1c < 5.7 ? 'Normal (<5.7%)' : a1c <= 6.4 ? 'Prediabetes (5.7–6.4%)' : 'Diabetes (≥6.5%)';
  const ogttClass = ogtt <= 139 ? 'Normal (≤139)' : ogtt <= 199 ? 'Prediabetes (140–199)' : 'Diabetes (≥200)';

  // HBV Serology Decoder
  const decodeHbv = () => {
    if (!hbsag && !hbcTotal && !hbsab) {
      return 'Susceptible (Never Infected, Unvaccinated) — Offer HBV vaccination.';
    }
    if (!hbsag && !hbcTotal && hbsab) {
      return 'Immune via Hepatitis B Vaccination (Anti-HBs positive alone).';
    }
    if (!hbsag && hbcTotal && hbsab) {
      return 'Immune due to Resolved Natural HBV Infection (Anti-HBc + Anti-HBs positive).';
    }
    if (hbsag && hbcIgm) {
      return `Acute HBV Infection${hbeag ? ' (HBeAg+ = High infectivity / replication)' : ''}. Standard precautions + avoid elective aerosol dental care during acute phase.`;
    }
    if (hbsag && !hbcIgm && hbcTotal) {
      return `Chronic HBV Carrier${hbeag ? ' (HBeAg+ High infectivity; check HDV superinfection risk)' : ' (Low HBeAg replication)'}.`;
    }
    if (!hbsag && hbcIgm && !hbsab) {
      return 'Core Window Period of resolving acute HBV (HBsAg cleared before Anti-HBs rises).';
    }
    return 'Atypical serology pattern — correlate with HBV DNA PCR and repeat panel.';
  };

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
            subtitle="Pituitary TSH vs Thyroid T4 negative feedback & Estrogen TBG trap"
            pearl="During pregnancy or oral contraceptive therapy, estrogens raise thyroid-binding globulin (total T4 rises falsely)—always pair TSH with Free T4."
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <div className="lg:col-span-8">
                <ThreeViewport
                  title="3D Pituitary-Thyroid Axis"
                  isDark={isDark}
                  hasAnimation={true}
                  fallbackSummary="3D pituitary gland and bilobed thyroid over tracheal rings showing TSH (blue) and T4 (gold) feedback particle flow."
                  dockControls={
                    <div className="space-y-2">
                      <div className="flex flex-wrap gap-1.5">
                        {(
                          [
                            ['euthyroid', 'Normal (Euthyroid)'],
                            ['hyper', 'Hyperthyroidism'],
                            ['primary-hypo', 'Primary Hypothyroid'],
                            ['secondary-hypo', 'Secondary (Pituitary) Hypo'],
                          ] as const
                        ).map(([k, lbl]) => (
                          <button
                            key={k}
                            type="button"
                            onClick={() => setThyroidState(k)}
                            className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold border cursor-pointer touch-manipulation ${
                              thyroidState === k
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
                          checked={estrogenTrap}
                          onChange={(e) => setEstrogenTrap(e.target.checked)}
                          className="w-4 h-4 accent-[#1B3A8C]"
                        />
                        <span>Show Pregnancy / OCP Binding Protein (TBG) Trap</span>
                      </label>
                    </div>
                  }
                  onSetup={setupThyroid3D}
                />
              </div>
              <div className="lg:col-span-4 rounded-xl border border-[#E6E8EC] dark:border-[#1E3A7A] bg-[#FAF8F3] dark:bg-[#071330] p-4 space-y-2.5 text-xs">
                <div className="text-sm font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
                  Expected Hormone Readout
                </div>
                <div className="grid grid-cols-2 gap-2 font-mono-tabular">
                  <div className="p-2.5 rounded-lg bg-white dark:bg-[#0B1F4D] border border-[#E6E8EC] dark:border-[#1E3A7A]">
                    <div className="text-[10px] text-[#4B5873] dark:text-[#A9B8D8]">Pituitary TSH</div>
                    <div className="font-bold text-sm text-[#1B3A8C] dark:text-[#DFB85E]">
                      {thyroidState === 'euthyroid'
                        ? 'Normal'
                        : thyroidState === 'primary-hypo'
                        ? '▲ HIGH'
                        : '▼ LOW'}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-lg bg-white dark:bg-[#0B1F4D] border border-[#E6E8EC] dark:border-[#1E3A7A]">
                    <div className="text-[10px] text-[#4B5873] dark:text-[#A9B8D8]">Free T4 / T3</div>
                    <div className="font-bold text-sm text-[#C9A24B]">
                      {thyroidState === 'euthyroid'
                        ? 'Normal'
                        : thyroidState === 'hyper'
                        ? '▲ HIGH'
                        : '▼ LOW'}
                    </div>
                  </div>
                </div>
                <p className="text-[#4B5873] dark:text-[#CBD5E1] leading-relaxed">
                  {estrogenTrap
                    ? 'Estrogens elevate Total T4 by increasing binding proteins, while Free T4 remains accurate to true metabolic status.'
                    : 'T4 is converted peripherally to active T3. Low TSH with high T4 defines hyperthyroidism; high TSH with low T4 defines primary thyroid failure.'}
                </p>
              </div>
            </div>
          </SandboxShell>

          <SandboxShell
            kind="3D"
            indexNumber={2}
            title={meta.sandbox3dTitles[1]}
            subtitle="Switch between Hepatitis B antigen structure and glomerular eGFR filtration"
            pearl="Serum creatinine reflects muscle mass as well as renal function; eGFR (<60 mL/min indicates kidney damage vs normal 90–120) adjusts for age and body profile."
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <div className="lg:col-span-8">
                <ThreeViewport
                  title="3D HBV Virion & Glomerular Nephron"
                  isDark={isDark}
                  hasAnimation={true}
                  fallbackSummary="3D cutaway of Hepatitis B virion (HBsAg envelope, HBcAg core, DNA) and glomerular Bowman capsule filtration."
                  dockControls={
                    <div className="space-y-2">
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => setBioMode('hbv')}
                          className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold border cursor-pointer ${
                            bioMode === 'hbv'
                              ? 'bg-[#1B3A8C] text-[#FAF8F3] border-[#C9A24B]'
                              : 'bg-white dark:bg-[#071330] border-[#E6E8EC] dark:border-[#1E3A7A]'
                          }`}
                        >
                          HBV Virion Antigens
                        </button>
                        <button
                          type="button"
                          onClick={() => setBioMode('nephron')}
                          className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold border cursor-pointer ${
                            bioMode === 'nephron'
                              ? 'bg-[#1B3A8C] text-[#FAF8F3] border-[#C9A24B]'
                              : 'bg-white dark:bg-[#071330] border-[#E6E8EC] dark:border-[#1E3A7A]'
                          }`}
                        >
                          Nephron eGFR Filtration
                        </button>
                      </div>
                      {bioMode === 'nephron' && (
                        <label className="block text-xs font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">
                          Simulated eGFR: <span className="font-mono-tabular text-[#C9A24B]">{egfrValue} mL/min</span>
                          <input
                            type="range"
                            min={15}
                            max={120}
                            value={egfrValue}
                            onChange={(e) => setEgfrValue(Number(e.target.value))}
                            className="pd-slider mt-1"
                          />
                        </label>
                      )}
                    </div>
                  }
                  onSetup={setupHepatitisNephron3D}
                />
              </div>
              <div className="lg:col-span-4 rounded-xl border border-[#E6E8EC] dark:border-[#1E3A7A] bg-[#FAF8F3] dark:bg-[#071330] p-4 space-y-2.5 text-xs">
                {bioMode === 'hbv' ? (
                  <>
                    <div className="text-sm font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">HBV Virion Layers</div>
                    <p><strong>Gold Envelope Spikes (HBsAg):</strong> Surface antigen detected first in infection &amp; targeted by vaccine immunity.</p>
                    <p><strong>Blue Icosahedral Core (HBcAg / HBeAg):</strong> Core antibodies (IgM vs Total) separate acute vs chronic exposure; HBeAg signals active viral replication.</p>
                  </>
                ) : (
                  <>
                    <div className="text-sm font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">Glomerular Filtration Status</div>
                    <p className="font-mono-tabular font-bold text-[#1B3A8C] dark:text-[#DFB85E]">
                      {egfrValue >= 90
                        ? '● Normal eGFR (90–120 mL/min)'
                        : egfrValue >= 60
                        ? '▲ Mildly Reduced (60–89 mL/min)'
                        : '▲ Kidney Damage (<60 mL/min) — Adjust renally cleared dental drugs'}
                    </p>
                  </>
                )}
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
            subtitle="Interactive FPG, HbA1c, OGTT & anemia interference lab"
            pearl="HbA1c reflects ~3-month mean glucose (target <7% lowers microvascular complications) but is unreliable in hemolytic anemia or altered erythrocyte turnover."
          >
            <div className="space-y-3">
              <label className="block text-xs font-semibold">
                Fasting Plasma Glucose (FPG): <span className="font-mono-tabular text-[#C9A24B]">{fpg} mg/dL</span> →{' '}
                <span className="text-[#1B3A8C] dark:text-[#DFB85E]">{fpgClass}</span>
                <input type="range" min={65} max={180} value={fpg} onChange={(e) => setFpg(Number(e.target.value))} className="pd-slider" />
              </label>
              <label className="block text-xs font-semibold">
                HbA1c (%): <span className="font-mono-tabular text-[#C9A24B]">{a1c.toFixed(1)}%</span> →{' '}
                <span className="text-[#1B3A8C] dark:text-[#DFB85E]">{a1cClass}</span>
                <input type="range" min={4.5} max={10.5} step={0.1} value={a1c} onChange={(e) => setA1c(Number(e.target.value))} className="pd-slider" />
              </label>
              <label className="block text-xs font-semibold">
                2-Hour OGTT: <span className="font-mono-tabular text-[#C9A24B]">{ogtt} mg/dL</span> →{' '}
                <span className="text-[#1B3A8C] dark:text-[#DFB85E]">{ogttClass}</span>
                <input type="range" min={90} max={260} value={ogtt} onChange={(e) => setOgtt(Number(e.target.value))} className="pd-slider" />
              </label>
              <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                <input type="checkbox" checked={hasAnemia} onChange={(e) => setHasAnemia(e.target.checked)} className="w-4 h-4 accent-[#1B3A8C]" />
                <span>Simulate Concurrent Anemia / Blood Disorder</span>
              </label>
              <div className="rounded-xl p-3 bg-[#FAF8F3] dark:bg-[#071330] border border-[#E6E8EC] dark:border-[#1E3A7A] text-xs">
                {hasAnemia
                  ? '⚠ Anemia Alert: HbA1c cannot be relied upon alone to diagnose diabetes in anemia; rely on repeat FPG/OGTT/RPG.'
                  : 'Repeat abnormal screening on a second day to confirm diagnosis unless classic symptoms with RPG ≥200 mg/dL are present. Gestational screening uses 1h challenge (≥135–140 mg/dL) at 24–28 weeks.'}
              </div>
            </div>
          </SandboxShell>

          <SandboxShell
            kind="2D"
            indexNumber={2}
            title={meta.sandbox2dTitles[1]}
            subtitle="Autoantibody & radioactive iodine uptake interpretation"
            pearl="Anti-TPO and anti-thyroglobulin antibodies point toward autoimmune Hashimoto thyroiditis, while RAIU distinguishes hyperthyroid Graves uptake from thyroiditis."
          >
            <div className="space-y-4">
              <div className="overflow-x-auto">
                <table className="w-full text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-[#E6E8EC] dark:border-[#1E3A7A] text-left">
                      <th className="py-2 pr-2">Condition</th>
                      <th className="py-2 pr-2">TSH</th>
                      <th className="py-2 pr-2">Free T4</th>
                      <th className="py-2">Key Pearl</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E6E8EC] dark:divide-[#1E3A7A]">
                    <tr className={thyroidState === 'euthyroid' ? 'bg-[#C9A24B]/15 font-semibold' : ''}>
                      <td className="py-2 pr-2">Normal</td>
                      <td className="py-2 pr-2 font-mono-tabular">Normal</td>
                      <td className="py-2 pr-2 font-mono-tabular">Normal</td>
                      <td className="py-2">Intact feedback</td>
                    </tr>
                    <tr className={thyroidState === 'hyper' ? 'bg-[#C9A24B]/15 font-semibold' : ''}>
                      <td className="py-2 pr-2">Hyperthyroid</td>
                      <td className="py-2 pr-2 font-mono-tabular">Low</td>
                      <td className="py-2 pr-2 font-mono-tabular">High</td>
                      <td className="py-2">Check T3 if Free T4 normal</td>
                    </tr>
                    <tr className={thyroidState === 'primary-hypo' ? 'bg-[#C9A24B]/15 font-semibold' : ''}>
                      <td className="py-2 pr-2">1° Hypothyroid</td>
                      <td className="py-2 pr-2 font-mono-tabular">High</td>
                      <td className="py-2 pr-2 font-mono-tabular">Low</td>
                      <td className="py-2">Most common (Hashimoto)</td>
                    </tr>
                    <tr className={thyroidState === 'secondary-hypo' ? 'bg-[#C9A24B]/15 font-semibold' : ''}>
                      <td className="py-2 pr-2">2° Hypothyroid</td>
                      <td className="py-2 pr-2 font-mono-tabular">Low</td>
                      <td className="py-2 pr-2 font-mono-tabular">Low</td>
                      <td className="py-2">Pituitary dysfunction</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                <input type="checkbox" checked={antiTpo} onChange={(e) => setAntiTpo(e.target.checked)} className="w-4 h-4 accent-[#1B3A8C]" />
                <span>Anti-TPO / Anti-Tg Autoantibodies Positive</span>
              </label>
              <div className="rounded-xl p-3 bg-[#FAF8F3] dark:bg-[#071330] border border-[#E6E8EC] dark:border-[#1E3A7A] text-xs">
                {antiTpo
                  ? 'Positive Anti-TPO / Anti-Thyroglobulin supports autoimmune Hashimoto thyroiditis (or Graves overlap).'
                  : 'Negative thyroid antibodies reduce likelihood of classic autoimmune thyroiditis.'}
              </div>
            </div>
          </SandboxShell>

          <SandboxShell
            kind="2D"
            indexNumber={3}
            title={meta.sandbox2dTitles[2]}
            subtitle="Toggle HBV markers & needlestick risk stratification"
            pearl="HAV is self-limiting fecal-oral without a chronic carrier state (IgM = acute, Total without IgM = immune); HBV/HCV pose occupational bloodborne needlestick hazards."
          >
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {(
                  [
                    ['HBsAg', hbsag, setHbsag],
                    ['Anti-HBc IgM', hbcIgm, setHbcIgm],
                    ['Anti-HBc Total', hbcTotal, setHbcTotal],
                    ['Anti-HBs', hbsab, setHbsab],
                    ['HBeAg', hbeag, setHbeag],
                  ] as const
                ).map(([lbl, val, setter]) => (
                  <button
                    key={lbl}
                    type="button"
                    onClick={() => setter(!val)}
                    className={`min-h-[40px] px-2.5 rounded-lg border text-xs font-bold cursor-pointer touch-manipulation ${
                      val
                        ? 'bg-[#1B3A8C] text-[#FAF8F3] border-[#C9A24B]'
                        : 'bg-[#FAF8F3] dark:bg-[#071330] text-[#4B5873] dark:text-[#CBD5E1] border-[#E6E8EC] dark:border-[#1E3A7A]'
                    }`}
                  >
                    {lbl}: {val ? '(+)' : '(-)'}
                  </button>
                ))}
              </div>
              <div className="rounded-xl p-3.5 bg-[#FAF8F3] dark:bg-[#071330] border border-[#E6E8EC] dark:border-[#1E3A7A] text-xs font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">
                {decodeHbv()}
              </div>
              <div className="text-xs text-[#4B5873] dark:text-[#CBD5E1]">
                Needlestick Protocol Summary: Wash immediately with soap/water, document source HBV/HCV/HIV status, verify clinician Anti-HBs titer, and arrange rapid PEP/HBIG assessment.
              </div>
            </div>
          </SandboxShell>

          <SandboxShell
            kind="2D"
            indexNumber={4}
            title={meta.sandbox2dTitles[3]}
            subtitle="ALT specificity, cholestatic ALP, jaundice ≥3.0 & PT"
            pearl="ALT (SGPT) is more liver-specific than AST (SGOT), because AST also spikes in myocardial/cardiac arrest or skeletal muscle injury."
          >
            <div className="space-y-3">
              <label className="block text-xs font-semibold">
                Total Serum Bilirubin: <span className="font-mono-tabular text-[#C9A24B]">{bilirubin.toFixed(1)} mg/dL</span>
                <input type="range" min={0.3} max={6.0} step={0.1} value={bilirubin} onChange={(e) => setBilirubin(Number(e.target.value))} className="pd-slider" />
              </label>
              <div className="grid grid-cols-3 gap-2">
                <label className="text-xs font-semibold">
                  ALT (U/L)
                  <input type="number" min={5} max={800} value={altVal} onChange={(e) => setAltVal(Math.max(0, Number(e.target.value) || 0))} className="mt-1 w-full rounded-lg border border-[#E6E8EC] dark:border-[#1E3A7A] bg-[#FAF8F3] dark:bg-[#071330] text-[#0F1B33] dark:text-[#FAF8F3] px-2.5 py-2 font-mono-tabular" />
                </label>
                <label className="text-xs font-semibold">
                  AST (U/L)
                  <input type="number" min={5} max={800} value={astVal} onChange={(e) => setAstVal(Math.max(0, Number(e.target.value) || 0))} className="mt-1 w-full rounded-lg border border-[#E6E8EC] dark:border-[#1E3A7A] bg-[#FAF8F3] dark:bg-[#071330] text-[#0F1B33] dark:text-[#FAF8F3] px-2.5 py-2 font-mono-tabular" />
                </label>
                <label className="text-xs font-semibold">
                  ALP (U/L)
                  <input type="number" min={20} max={800} value={alpVal} onChange={(e) => setAlpVal(Math.max(0, Number(e.target.value) || 0))} className="mt-1 w-full rounded-lg border border-[#E6E8EC] dark:border-[#1E3A7A] bg-[#FAF8F3] dark:bg-[#071330] text-[#0F1B33] dark:text-[#FAF8F3] px-2.5 py-2 font-mono-tabular" />
                </label>
              </div>
              <div className="rounded-xl p-3 bg-[#FAF8F3] dark:bg-[#071330] border border-[#E6E8EC] dark:border-[#1E3A7A] text-xs space-y-1">
                <div>
                  <strong>Jaundice Threshold:</strong>{' '}
                  {bilirubin >= 3.0 ? '▲ Visible clinical jaundice expected (≥3.0 mg/dL).' : '● Below 3.0 mg/dL visible tissue icterus threshold.'}
                </div>
                <div>
                  <strong>Enzyme Pattern:</strong>{' '}
                  {altVal > 50 && altVal >= alpVal
                    ? 'Hepatocellular pattern (ALT > ALP).'
                    : alpVal > 140
                    ? 'Cholestatic / Biliary (or Bone remodeling) ALP elevation — confirm hepatic origin with GGT.'
                    : astVal > 50 && altVal <= 45
                    ? 'Isolated AST rise — consider cardiac or skeletal muscle injury alongside liver.'
                    : 'Balanced baseline liver enzyme profile; check Albumin & PT before oral surgery.'}
                </div>
              </div>
            </div>
          </SandboxShell>
        </>
      }
    />
  );
}
