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

type GlandType = 'parotid' | 'submandibular' | 'sublingual';
type TumorOrFrey = 'pleomorphic' | 'warthin' | 'acc' | 'frey' | 'stafne';

export default function Lecture18_19({ isDark, onQuizCompleted }: LectureProps) {
  const meta = LECTURES_META[5];

  // 3D Sandbox 1: Ducts & Sialolithiasis
  const [selectedGland, setSelectedGland] = useState<GlandType>('submandibular');
  const [stoneDist, setStoneDist] = useState<number>(55);
  const glandRef = useRef(selectedGland);
  const stoneRef = useRef(stoneDist);
  const req1Ref = useRef<() => void>(() => {});
  useEffect(() => {
    glandRef.current = selectedGland;
    stoneRef.current = stoneDist;
    req1Ref.current();
  }, [selectedGland, stoneDist]);

  // 3D Sandbox 2: Parotid Facial Nerve & Frey's
  const [parotidEntity, setParotidEntity] = useState<TumorOrFrey>('pleomorphic');
  const parotidRef = useRef(parotidEntity);
  const req2Ref = useRef<() => void>(() => {});
  useEffect(() => {
    parotidRef.current = parotidEntity;
    req2Ref.current();
  }, [parotidEntity]);

  // 2D Sandbox 1: Imaging Selector
  const [imgChoice, setImgChoice] = useState<'us' | 'sialography' | 'occlusal' | 'tc99m' | 'mri'>('sialography');
  const [acuteInfection, setAcuteInfection] = useState<boolean>(true);

  // 2D Sandbox 2: Mucocele / Ranula Recurrence
  const [ranulaTx, setRanulaTx] = useState<'marsupialization' | 'excision' | 'sublingual-gland'>('sublingual-gland');

  // 2D Sandbox 3: Xerostomia, RT & RAI 24h Rule
  const [rtDoseGy, setRtDoseGy] = useState<number>(30);
  const [raiHours, setRaiHours] = useState<number>(12);

  // 2D Sandbox 4: Mumps vs Bacterial vs Necrotizing Sialometaplasia
  const [infMode, setInfMode] = useState<'mumps' | 'bacterial' | 'nsm'>('bacterial');

  const setupSalivaryDuct3D = (ctx: ThreeSceneContext): ThreeSceneController => {
    req1Ref.current = ctx.requestRender;
    ctx.camera.position.set(2.8, 1.5, 5.2);
    ctx.controls.target.set(0.2, 0.0, 0);

    const root = new THREE.Group();
    ctx.scene.add(root);

    // Translucent mandible outline reference
    const jawCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.4, 1.3, -1.0),
      new THREE.Vector3(-1.1, -0.5, -0.4),
      new THREE.Vector3(0.4, -0.7, 1.2),
      new THREE.Vector3(1.5, -0.5, 0.3),
    ]);
    const jawRef = new THREE.Mesh(
      new THREE.TubeGeometry(jawCurve, 28, 0.16, 10, false),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.35, roughness: 0.6 })
    );
    root.add(jawRef);

    // Parotid Gland + Stensen's Duct
    const parotidMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.45 });
    const parotid = new THREE.Mesh(new THREE.SphereGeometry(0.65, 20, 16), parotidMat);
    parotid.scale.set(0.75, 1.15, 0.65);
    parotid.position.set(-1.35, 0.7, -0.55);
    const stensenCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.1, 0.75, -0.35),
      new THREE.Vector3(-0.2, 0.65, 0.45),
      new THREE.Vector3(0.55, 0.55, 0.75),
    ]);
    const stensen = new THREE.Mesh(new THREE.TubeGeometry(stensenCurve, 24, 0.075, 10, false), parotidMat);
    root.add(parotid, stensen);

    // Submandibular Gland + Tortuous Upward Wharton's Duct
    const submandMat = new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.4 });
    const submand = new THREE.Mesh(new THREE.SphereGeometry(0.54, 20, 16), submandMat);
    submand.position.set(-0.65, -0.85, -0.35);
    const whartonCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.55, -0.65, -0.25),
      new THREE.Vector3(-0.1, -0.8, 0.15),
      new THREE.Vector3(0.2, -0.25, 0.65),
      new THREE.Vector3(0.5, 0.05, 1.15),
    ]);
    const wharton = new THREE.Mesh(new THREE.TubeGeometry(whartonCurve, 30, 0.075, 10, false), submandMat);
    root.add(submand, wharton);

    // Sublingual Gland + Rivinus/Bartholin
    const sublingMat = new THREE.MeshStandardMaterial({ color: 0xa855f7, roughness: 0.45 });
    const subling = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.55, 8, 12), sublingMat);
    subling.rotation.x = Math.PI / 2.3;
    subling.position.set(0.25, -0.32, 0.65);
    root.add(subling);

    // Sialolith Stone + Saliva pooling droplet proximal to stone
    const stone = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.16, 0),
      new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.3, emissive: 0xc9a24b, emissiveIntensity: 0.4 })
    );
    const salivaPool = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 16, 14),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.45, depthWrite: false })
    );
    root.add(stone, salivaPool);

    return {
      update: (_dt, elapsed) => {
        const g = glandRef.current;
        const t = Math.min(Math.max(stoneRef.current / 100, 0.05), 0.95);

        parotidMat.emissive.setHex(g === 'parotid' ? 0xd97706 : 0x000000);
        submandMat.emissive.setHex(g === 'submandibular' ? 0x1d4ed8 : 0x000000);
        sublingMat.emissive.setHex(g === 'sublingual' ? 0x7e22ce : 0x000000);

        const activeCurve = g === 'parotid' ? stensenCurve : whartonCurve;
        stone.visible = g !== 'sublingual';
        salivaPool.visible = g !== 'sublingual';
        stone.position.copy(activeCurve.getPointAt(t));
        salivaPool.position.copy(activeCurve.getPointAt(Math.max(t - 0.14, 0.01)));

        // Mealtime swelling pulse behind obstruction
        const swell = 1.0 + (g === 'submandibular' ? 0.15 : 0.09) * (0.5 + 0.5 * Math.sin(elapsed * 2.5));
        salivaPool.scale.setScalar(0.85 + swell * 0.25);
        submand.scale.setScalar(g === 'submandibular' ? swell : 1.0);
        parotid.scale.set(0.75 * (g === 'parotid' ? swell : 1), 1.15 * (g === 'parotid' ? swell : 1), 0.65);
      },
    };
  };

  const setupParotidFrey3D = (ctx: ThreeSceneContext) => {
    req2Ref.current = ctx.requestRender;
    ctx.camera.position.set(0.5, 1.2, 4.9);
    ctx.controls.target.set(0, 0, 0);

    const root = new THREE.Group();
    ctx.scene.add(root);

    // Superficial & Deep Parotid Lobes
    const glandMat = new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
      roughness: 0.35,
    });
    const supLobe = new THREE.Mesh(new THREE.SphereGeometry(1.15, 24, 18), glandMat);
    supLobe.scale.set(0.75, 1.25, 0.5);
    supLobe.position.set(0, 0, 0.32);

    const deepLobe = new THREE.Mesh(new THREE.SphereGeometry(0.9, 20, 16), glandMat);
    deepLobe.scale.set(0.65, 1.1, 0.45);
    deepLobe.position.set(0, 0, -0.35);
    root.add(supLobe, deepLobe);

    // Subtle Mandibular Angle + Inferior Alveolar Canal (landmark for Stafne defect)
    const iacLine = new THREE.Mesh(
      new THREE.CylinderGeometry(0.045, 0.045, 1.8, 10),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.5 })
    );
    iacLine.rotation.z = Math.PI / 2;
    iacLine.position.set(0, -1.02, -0.2);
    root.add(iacLine);

    // Facial Nerve (CN VII) trunk & 5 pes anserinus branches sandwiching lobes
    const nerveMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xeab308, emissiveIntensity: 0.35 });
    const branchAngles = [0.65, 0.32, 0.0, -0.32, -0.62];
    branchAngles.forEach((ang) => {
      const c = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-1.3, 0.1, -0.05),
        new THREE.Vector3(-0.3, 0.05, 0.0),
        new THREE.Vector3(1.2, Math.sin(ang) * 1.15, 0.18),
      ]);
      const br = new THREE.Mesh(new THREE.TubeGeometry(c, 20, 0.05, 8, false), nerveMat);
      root.add(br);
    });

    // Auriculotemporal Nerve + Sweat Glands (Frey's Syndrome)
    const freyGroup = new THREE.Group();
    const sweatMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 0.75 });
    for (let i = 0; i < 6; i++) {
      const drop = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 10), sweatMat);
      drop.position.set(-0.4 + (i % 3) * 0.42, 0.85 + Math.floor(i / 3) * 0.35, 0.65);
      freyGroup.add(drop);
    }
    root.add(freyGroup);

    // Tumor nodule with optional pseudopods
    const tumorMat = new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.35 });
    const tumor = new THREE.Mesh(new THREE.SphereGeometry(0.42, 18, 16), tumorMat);
    tumor.position.set(0.15, -0.1, 0.42);
    const pseudopods = new THREE.Group();
    for (let p = 0; p < 4; p++) {
      const pod = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), tumorMat);
      pod.position.set(Math.cos(p * 1.5) * 0.42, Math.sin(p * 1.5) * 0.42, 0.05);
      pseudopods.add(pod);
    }
    tumor.add(pseudopods);
    root.add(tumor);

    return {
      update: () => {
        const ent = parotidRef.current;
        freyGroup.visible = ent === 'frey';
        tumor.visible = ent !== 'frey';
        pseudopods.visible = ent === 'pleomorphic';

        if (ent === 'pleomorphic') {
          tumor.position.set(0.15, 0.1, 0.42);
          tumorMat.color.setHex(0x3b82f6);
        } else if (ent === 'warthin') {
          tumor.position.set(0.1, -0.82, 0.38); // Inferior pole of parotid
          tumorMat.color.setHex(0x10b981);
        } else if (ent === 'acc') {
          tumor.position.set(-0.3, 0.05, 0.05); // Tracking along CN VII perineural plane
          tumorMat.color.setHex(0xef4444);
        } else if (ent === 'stafne') {
          tumor.position.set(0.0, -1.35, -0.2); // Posterior mandible inferior to canal
          tumorMat.color.setHex(0xa855f7);
        }
      },
    };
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
            subtitle="Slide sialolith along Wharton’s vs Stensen’s duct"
            pearl="80–90% of sialoliths form in the submandibular gland/Wharton’s duct due to its upward anti-gravity course, two sharp bends, narrower orifice, and viscous alkaline calcium-rich saliva."
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <div className="lg:col-span-8">
                <ThreeViewport
                  title="3D Salivary Glands & Sialolithiasis"
                  isDark={isDark}
                  hasAnimation={true}
                  fallbackSummary="3D parotid (Stensen), submandibular (Wharton), and sublingual glands with adjustable sialolith obstruction."
                  dockControls={
                    <div className="space-y-2">
                      <div className="flex flex-wrap gap-1.5">
                        {(
                          [
                            ['submandibular', 'Submandibular / Wharton (80–90%)'],
                            ['parotid', 'Parotid / Stensen (5–20%)'],
                            ['sublingual', 'Sublingual / Rivinus (<2%)'],
                          ] as const
                        ).map(([k, lbl]) => (
                          <button
                            key={k}
                            type="button"
                            onClick={() => setSelectedGland(k)}
                            className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold border cursor-pointer ${
                              selectedGland === k
                                ? 'bg-[#1B3A8C] text-[#FAF8F3] border-[#C9A24B]'
                                : 'bg-white dark:bg-[#071330] border-[#E6E8EC] dark:border-[#1E3A7A]'
                            }`}
                          >
                            {lbl}
                          </button>
                        ))}
                      </div>
                      {selectedGland !== 'sublingual' && (
                        <label className="block text-xs font-semibold">
                          Stone Position Along Duct: <span className="font-mono-tabular text-[#C9A24B]">{stoneDist}% from hilum</span>
                          <input type="range" min={5} max={95} value={stoneDist} onChange={(e) => setStoneDist(Number(e.target.value))} className="pd-slider mt-1" />
                        </label>
                      )}
                    </div>
                  }
                  onSetup={setupSalivaryDuct3D}
                />
              </div>
              <div className="lg:col-span-4 rounded-xl border border-[#E6E8EC] dark:border-[#1E3A7A] bg-[#FAF8F3] dark:bg-[#071330] p-4 space-y-2.5 text-xs leading-relaxed">
                <div className="text-sm font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
                  {selectedGland === 'submandibular'
                    ? 'Submandibular (Wharton’s Duct)'
                    : selectedGland === 'parotid'
                    ? 'Parotid (Stensen’s Duct)'
                    : 'Sublingual (Rivinus / Bartholin)'}
                </div>
                {selectedGland === 'submandibular' && (
                  <p>Mixed muco-serous gland. Classic mealtime colicky pain/swelling! Treated via ductal milking, sialendoscopy, or ESWL lithotripsy.</p>
                )}
                {selectedGland === 'parotid' && (
                  <p>Purely serous gland; Stensen’s duct pierces buccinator opposite maxillary 2nd molar. Note ~20% stone radiolucency vs ~80% radiopaque submandibular stones.</p>
                )}
                {selectedGland === 'sublingual' && (
                  <p>Predominantly mucous secretions; most common site for floor-of-mouth Ranula extravasation pseudocysts.</p>
                )}
              </div>
            </div>
          </SandboxShell>

          <SandboxShell
            kind="3D"
            indexNumber={2}
            title={meta.sandbox3dTitles[1]}
            subtitle="Inspect CN VII plane, tumor pseudopods, malignancy risk & Frey’s"
            pearl="Malignancy rises inversely with gland size: Parotid (~80% of tumors, ~20% malignant), Submandibular (~50% malignant), Sublingual (>60% malignant)."
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <div className="lg:col-span-8">
                <ThreeViewport
                  title="3D Parotid & CN VII Architecture"
                  isDark={isDark}
                  hasAnimation={false}
                  fallbackSummary="3D superficial/deep parotid lobes with facial nerve branches, pleomorphic adenoma pseudopods, Warthin inferior pole tumor, ACC perineural invasion, and Frey sweating."
                  dockControls={
                    <div className="flex flex-wrap gap-1.5">
                      {(
                        [
                          ['pleomorphic', 'Pleomorphic Adenoma'],
                          ['warthin', 'Warthin Tumor'],
                          ['acc', 'Adenoid Cystic Ca'],
                          ['frey', 'Frey’s Syndrome'],
                          ['stafne', 'Stafne Bone Defect'],
                        ] as const
                      ).map(([k, lbl]) => (
                        <button
                          key={k}
                          type="button"
                          onClick={() => setParotidEntity(k)}
                          className={`min-h-[36px] px-2.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                            parotidEntity === k
                              ? 'bg-[#1B3A8C] text-[#FAF8F3] border-[#C9A24B]'
                              : 'bg-white dark:bg-[#071330] border-[#E6E8EC] dark:border-[#1E3A7A]'
                          }`}
                        >
                          {lbl}
                        </button>
                      ))}
                    </div>
                  }
                  onSetup={setupParotidFrey3D}
                />
              </div>
              <div className="lg:col-span-4 rounded-xl border border-[#E6E8EC] dark:border-[#1E3A7A] bg-[#FAF8F3] dark:bg-[#071330] p-4 space-y-2.5 text-xs leading-relaxed">
                <div className="text-sm font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">Pathology &amp; Surgical Insight</div>
                {parotidEntity === 'pleomorphic' && <p><strong>Pleomorphic Adenoma:</strong> Most common benign salivary tumor; thin capsule pierced by microscopic pseudopods—simple enucleation leads to recurrence (use superficial parotidectomy).</p>}
                {parotidEntity === 'warthin' && <p><strong>Warthin’s Tumor:</strong> Cystadenoma lymphomatosum strongly linked to smoking; favors inferior parotid pole, bilateral in ~10%, uniquely avid ("hot") on Tc-99m scintigraphy.</p>}
                {parotidEntity === 'acc' && <p><strong>Adenoid Cystic Carcinoma:</strong> Slow-growing malignant neoplasm notorious for perineural invasion along CN VII/V causing pain or facial palsy.</p>}
                {parotidEntity === 'frey' && <p><strong>Frey’s Syndrome (Auriculotemporal):</strong> Post-parotidectomy aberrant regeneration of parasympathetic fibers onto facial sweat glands → gustatory sweating &amp; flushing during meals.</p>}
                {parotidEntity === 'stafne' && <p><strong>Stafne Bone Defect:</strong> Developmental lingual cortical depression containing submandibular gland tissue—always located <em>inferior</em> to the inferior alveolar canal (no biopsy needed).</p>}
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
            subtitle="Test acute-infection contraindications & modality strengths"
            pearl="Ultrasound is first-line for superficial glandular masses; MRI maps deep neoplasms; Labial minor gland biopsy + anti-SSA/SSB confirms Sjögren syndrome."
          >
            <div className="space-y-4">
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ['sialography', 'Sialography'],
                    ['us', 'Ultrasound'],
                    ['occlusal', '90° Occlusal Film'],
                    ['tc99m', 'Tc-99m Scintigraphy'],
                    ['mri', 'MRI / CBCT'],
                  ] as const
                ).map(([k, lbl]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setImgChoice(k)}
                    className={`min-h-[38px] px-2.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                      imgChoice === k
                        ? 'bg-[#1B3A8C] text-[#FAF8F3] border-[#C9A24B]'
                        : 'bg-[#FAF8F3] dark:bg-[#071330] border-[#E6E8EC] dark:border-[#1E3A7A]'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
              <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                <input type="checkbox" checked={acuteInfection} onChange={(e) => setAcuteInfection(e.target.checked)} className="w-4 h-4 accent-[#1B3A8C]" />
                <span>Patient has Acute Purulent Sialadenitis / Iodine Allergy</span>
              </label>
              <div className="rounded-xl p-3.5 bg-[#FAF8F3] dark:bg-[#071330] border border-[#E6E8EC] dark:border-[#1E3A7A] text-xs leading-relaxed">
                {imgChoice === 'sialography' && acuteInfection
                  ? '⚠ CONTRAINDICATED: Never perform retrograde sialography during acute infection (spreads bacteria & ruptures acini) or iodine allergy. Use Ultrasound instead.'
                  : imgChoice === 'sialography'
                  ? 'Best for ductal strictures, "sausage-string" sialectasis, and radiolucent stones once acute infection resolves.'
                  : imgChoice === 'us'
                  ? 'Safe, rapid, radiation-free first-line modality even during acute sialadenitis; detects stones >2 mm and abscesses.'
                  : imgChoice === 'occlusal'
                  ? 'Cross-sectional mandibular 90° occlusal radiograph rapidly visualizes radiopaque Wharton’s duct calculi.'
                  : imgChoice === 'tc99m'
                  ? 'Technetium-99m pertechnetate evaluates parenchymal uptake/secretion and highlights Warthin’s tumor & oncocytoma as focal hot spots.'
                  : 'MRI excels for pleomorphic adenoma vs malignant perineural spread; CBCT sialography maps 3D ductal anatomy.'}
              </div>
            </div>
          </SandboxShell>

          <SandboxShell
            kind="2D"
            indexNumber={2}
            title={meta.sandbox2dTitles[1]}
            subtitle="Extravasation vs retention & surgical recurrence rates"
            pearl="Removing the source sublingual gland cuts ranula recurrence from ~58–67% down to ~1%."
          >
            <div className="space-y-4">
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ['marsupialization', 'Marsupialization Only (67%)'],
                    ['excision', 'Ranula Wall Excision (58%)'],
                    ['sublingual-gland', 'Sublingual Gland Excision (1%)'],
                  ] as const
                ).map(([k, lbl]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setRanulaTx(k)}
                    className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold border cursor-pointer ${
                      ranulaTx === k
                        ? 'bg-[#1B3A8C] text-[#FAF8F3] border-[#C9A24B]'
                        : 'bg-[#FAF8F3] dark:bg-[#071330] border-[#E6E8EC] dark:border-[#1E3A7A]'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
              <div className="space-y-2">
                {[
                  { label: 'Marsupialization alone', pct: 67, active: ranulaTx === 'marsupialization' },
                  { label: 'Excision of ranula cyst only', pct: 58, active: ranulaTx === 'excision' },
                  { label: 'Sublingual adenectomy', pct: 1, active: ranulaTx === 'sublingual-gland' },
                ].map((row) => (
                  <div key={row.label} className="text-xs">
                    <div className="flex justify-between font-semibold mb-1">
                      <span>{row.label}</span>
                      <span className="font-mono-tabular text-[#1B3A8C] dark:text-[#DFB85E]">{row.pct}% Recurrence</span>
                    </div>
                    <div className="h-2.5 rounded-full bg-[#E6E8EC] dark:bg-[#1A2C54] overflow-hidden">
                      <div
                        className={`h-full rounded-full ${row.active ? 'bg-[#C9A24B]' : 'bg-[#1B3A8C]/60'}`}
                        style={{ width: `${Math.max(row.pct, 4)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <p className="text-xs text-[#4B5873] dark:text-[#CBD5E1]">
                Extravasation mucocele (trauma to minor lower lip duct → mucin pool without epithelial lining) accounts for the majority of lip lesions; true retention cysts have ductal epithelium.
              </p>
            </div>
          </SandboxShell>

          <SandboxShell
            kind="2D"
            indexNumber={3}
            title={meta.sandbox2dTitles[2]}
            subtitle="Radiation salivary threshold & 131I sialogogue timing"
            pearl="Over 400 medications cause xerostomia; differentiate subjective xerostomia from objective hyposalivation via unstimulated/stimulated sialometry."
          >
            <div className="space-y-3">
              <label className="block text-xs font-semibold">
                Head &amp; Neck Radiotherapy Dose: <span className="font-mono-tabular text-[#C9A24B]">{rtDoseGy} Gy</span>
                <input type="range" min={5} max={70} value={rtDoseGy} onChange={(e) => setRtDoseGy(Number(e.target.value))} className="pd-slider" />
              </label>
              <div className="text-xs font-semibold">
                {rtDoseGy >= 26
                  ? '▲ Above 24–26 Gy Threshold: Progressive, potentially irreversible serous acinar atrophy & radiation caries risk.'
                  : '● Below 24–26 Gy Threshold: Salivary function frequently recovers partially over time.'}
              </div>
              <label className="block text-xs font-semibold pt-2 border-t border-[#E6E8EC] dark:border-[#1E3A7A]">
                Hours Post-Radioactive Iodine (¹³¹I) Dose: <span className="font-mono-tabular text-[#C9A24B]">{raiHours} hours</span>
                <input type="range" min={1} max={48} value={raiHours} onChange={(e) => setRaiHours(Number(e.target.value))} className="pd-slider" />
              </label>
              <div className="text-xs font-semibold">
                {raiHours <= 24
                  ? '⚠ WAIT (>24h Rule): Avoid sour/lemon sialogogues in the first 24h—early stimulation draws higher ¹³¹I isotope concentration into salivary parenchyma.'
                  : '✓ >24h Elapsed: Gentle hydration and sialogogues help clear residual ductal activity safely.'}
              </div>
            </div>
          </SandboxShell>

          <SandboxShell
            kind="2D"
            indexNumber={4}
            title={meta.sandbox2dTitles[3]}
            subtitle="Viral mumps vs S. aureus sialadenitis & palatal ulcer mimic"
            pearl="Mumps paramyxovirus is contagious from 6 days before to 9 days after parotid swelling; acute bacterial sialadenitis exudes purulent pus from Stensen’s papilla in ~75%."
          >
            <div className="space-y-4">
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ['bacterial', 'Acute Bacterial Sialadenitis'],
                    ['mumps', 'Viral Mumps (Paramyxovirus)'],
                    ['nsm', 'Necrotizing Sialometaplasia'],
                  ] as const
                ).map(([k, lbl]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setInfMode(k)}
                    className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold border cursor-pointer ${
                      infMode === k
                        ? 'bg-[#1B3A8C] text-[#FAF8F3] border-[#C9A24B]'
                        : 'bg-[#FAF8F3] dark:bg-[#071330] border-[#E6E8EC] dark:border-[#1E3A7A]'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
              <div className="rounded-xl p-3.5 bg-[#FAF8F3] dark:bg-[#071330] border border-[#E6E8EC] dark:border-[#1E3A7A] text-xs leading-relaxed">
                {infMode === 'bacterial' && 'Favors parotid after surgery/dehydration/anticholinergics; tender warm swelling with purulent Stensen’s orifice discharge (75%), commonly β-lactamase-producing Staphylococcus aureus. Rehydrate + culture + penicillinase-resistant antibiotics.'}
                {infMode === 'mumps' && 'Contagious 6d before to 9d after swelling; unilateral or bilateral tender parotitis; complications include orchitis, oophoritis, meningitis, and pancreatitis; preventable via MMR vaccine.'}
                {infMode === 'nsm' && 'Ischemic infarction of minor palatal salivary glands creating a 1–3 cm crateriform ulcer mimicking mucoepidermoid carcinoma or SCC—biopsy confirms pseudoepitheliomatous hyperplasia; resolves in 3–12 weeks.'}
              </div>
            </div>
          </SandboxShell>
        </>
      }
    />
  );
}
