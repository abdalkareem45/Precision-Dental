import React, { useRef, useState } from 'react';
import * as THREE from 'three';
import { ThreeStage } from '../components/three/ThreeStage';
import {
  buildDentalImplant,
  buildSingleRootedTooth,
  createPeriodontalMaterials,
} from '../components/three/dentalAnatomy';
import {
  RangeSlider,
  Sandbox2DCard,
  SegmentedControl,
} from '../components/ui/SandboxShell';

interface LectureProps {
  isDark: boolean;
}

type PeriStatus = 'health' | 'mucositis' | 'peri_implantitis';
type PeriRx = 'none' | 'nonsurgical' | 'resective' | 'regenerative';

export const Lecture08PeriImplant: React.FC<LectureProps> = ({ isDark }) => {
  // 3D Sandbox 1: Natural Tooth vs Dental Implant Histology
  const [cutawayMode, setCutawayMode] = useState<'both' | 'fibers' | 'vascular'>('both');

  // 3D Sandbox 2: Peri-Implant Disease & Treatment
  const [periStatus, setPeriStatus] = useState<PeriStatus>('peri_implantitis');
  const [periRx, setPeriRx] = useState<PeriRx>('none');
  const [residualCement, setResidualCement] = useState<boolean>(true);

  // 2D Sandbox 1: 2017 Caton Classifier
  const [hasBaseline, setHasBaseline] = useState<boolean>(false);
  const [bopOn, setBopOn] = useState<boolean>(true);
  const [pdMm, setPdMm] = useState<number>(6.5);
  const [boneApicalMm, setBoneApicalMm] = useState<number>(3.5);

  // 2D Sandbox 2: Histology & Non-linear Progression
  const [histView, setHistView] = useState<'mucositis' | 'peri_implantitis'>('peri_implantitis');

  // 2D Sandbox 3: Safe Instrumentation & Recall
  const [instrumentKey, setInstrumentKey] = useState<'ti_curette' | 'plastic_us' | 'air_polish' | 'stainless'>('ti_curette');

  // 2D Sandbox 4: Risk Evidence Matrix
  const [riskTier, setRiskTier] = useState<'established' | 'limited' | 'inconclusive'>('established');

  const s1Refs = useRef<{
    toothFibers?: THREE.Group;
    implantFibers?: THREE.Group;
    toothVessels?: THREE.Group;
    implantVessels?: THREE.Group;
  }>({});

  const s2Refs = useRef<{
    mucosaCollar?: THREE.Mesh;
    saucerBoneDefect?: THREE.Mesh;
    cementRemnant?: THREE.Mesh;
    graftFill?: THREE.Group;
    polishedThreads?: THREE.Mesh;
  }>({});

  // 2017 Consensus Diagnosis Engine
  const catonDiagnosis = !bopOn
    ? 'Peri-Implant Health (No BOP/erythema/swelling/suppuration; valid even with reduced bone)'
    : hasBaseline
      ? boneApicalMm > 0.5
        ? 'Peri-Implantitis (BOP + Progressive bone loss beyond initial remodeling)'
        : 'Peri-Implant Mucositis (BOP + Inflammation with NO bone loss beyond initial remodeling)'
      : pdMm >= 6 && boneApicalMm >= 3
        ? 'Peri-Implantitis (No Baseline Triad Met: BOP + PD >=6 mm + Bone >=3 mm apical)'
        : 'Peri-Implant Mucositis / Monitor (BOP present, does not yet meet >=6 mm & >=3 mm triad)';

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        {/* 3D SANDBOX 1: Natural Tooth vs Dental Implant Histology */}
        <ThreeStage
          title="3D Natural Tooth vs. Dental Implant Interface"
          subtitle="Contrast perpendicular Sharpey’s fiber insertion & rich vascularity vs. parallel peri-implant fibers"
          badgeText="3D Sandbox 8A"
          isDark={isDark}
          defaultCameraPos={[0, 2.3, 6.2]}
          defaultTarget={[0, -0.1, 0]}
          legend={[
            { label: 'Natural Tooth (Cementum + PDL)', color: '#C9A24B' },
            { label: 'Titanium Implant (Parallel CT)', color: '#b6bec8' },
            { label: 'Vascular Plexus', color: '#e11d48' },
          ]}
          accessibleSummary="Side-by-side 3D anatomical cutaway comparing a natural tooth with cementum, perpendicular inserting PDL Sharpey fibers, and rich supracrestal vascularity against a titanium dental implant lacking cementum and PDL with parallel non-inserting collagen fibers and sparser vascularity."
          onSetup={({ scene }) => {
            const { materials, disposeTextures } = createPeriodontalMaterials();

            // Left: Natural Tooth
            const tooth = buildSingleRootedTooth(materials, 0.92);
            tooth.position.set(-1.35, 0.25, 0);
            scene.add(tooth);

            // Right: Dental Implant
            const implant = buildDentalImplant(materials.enamel);
            implant.position.set(1.35, 0.25, 0);
            scene.add(implant);

            // Alveolar bone beds
            const boneL = new THREE.Mesh(
              new THREE.BoxGeometry(2.1, 1.5, 1.3),
              materials.cancellousBone
            );
            boneL.position.set(-1.35, -1.0, 0);
            const boneR = new THREE.Mesh(
              new THREE.BoxGeometry(2.1, 1.5, 1.3),
              materials.cancellousBone
            );
            boneR.position.set(1.35, -1.0, 0);
            scene.add(boneL, boneR);

            // Perpendicular inserting PDL fibers on natural tooth (Gold)
            const toothFibers = new THREE.Group();
            const fMat = new THREE.MeshStandardMaterial({ color: 0xc9a24b, roughness: 0.4 });
            for (let i = 0; i < 6; i++) {
              const barL = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.035, 0.12), fMat);
              barL.position.set(-1.82, -0.15 - i * 0.22, 0.45);
              barL.rotation.z = 0.25;
              const barR = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.035, 0.12), fMat);
              barR.position.set(-0.88, -0.15 - i * 0.22, 0.45);
              barR.rotation.z = -0.25;
              toothFibers.add(barL, barR);
            }
            scene.add(toothFibers);

            // Parallel non-inserting collagen fibers around implant collar
            const implantFibers = new THREE.Group();
            const impFMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.4 });
            [-0.44, 0.44].forEach((xOff) => {
              const parallelFiber = new THREE.Mesh(
                new THREE.CylinderGeometry(0.035, 0.035, 0.92, 10),
                impFMat
              );
              parallelFiber.position.set(1.35 + xOff, 0.15, 0.36);
              implantFibers.add(parallelFiber);
            });
            scene.add(implantFibers);

            // Rich tooth supracrestal vascularity vs sparse implant vascularity
            const toothVessels = new THREE.Group();
            const vMat = new THREE.MeshStandardMaterial({ color: 0xe11d48 });
            for (let i = 0; i < 5; i++) {
              const v = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.85, 8), vMat);
              v.position.set(-1.75 + i * 0.2, -0.1, 0.56);
              toothVessels.add(v);
            }
            scene.add(toothVessels);

            const implantVessels = new THREE.Group();
            const vSparse = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.65, 8), vMat);
            vSparse.position.set(1.78, -0.15, 0.52);
            implantVessels.add(vSparse);
            scene.add(implantVessels);

            s1Refs.current = {
              toothFibers,
              implantFibers,
              toothVessels,
              implantVessels,
            };

            return () => {
              disposeTextures();
            };
          }}
          onUpdate={() => {
            const r = s1Refs.current;
            if (!r.toothFibers || !r.implantFibers || !r.toothVessels || !r.implantVessels) return;
            r.toothFibers.visible = cutawayMode === 'both' || cutawayMode === 'fibers';
            r.implantFibers.visible = cutawayMode === 'both' || cutawayMode === 'fibers';
            r.toothVessels.visible = cutawayMode === 'both' || cutawayMode === 'vascular';
            r.implantVessels.visible = cutawayMode === 'both' || cutawayMode === 'vascular';
          }}
          controls={
            <div className="space-y-2.5">
              <SegmentedControl
                label="Histological Overlay"
                value={cutawayMode}
                onChange={setCutawayMode}
                options={[
                  { id: 'both', label: 'Fibers + Vascularity' },
                  { id: 'fibers', label: 'Collagen Fiber Orientation' },
                  { id: 'vascular', label: 'Supracrestal Blood Supply' },
                ]}
              />
              <div className="text-xs rounded-xl px-3 py-2 bg-white dark:bg-[#0B1F4D] border border-[#E6E8EC] dark:border-[#1E3A7A] text-[#0B1F4D] dark:text-[#FAF8F3]">
                Peri-implant mucosa (3–4 mm) lacks cementum & PDL, shows parallel non-inserting fibers and sparser supracrestal vascularity—explaining deeper probing and faster non-linear progression.
              </div>
            </div>
          }
        />

        {/* 3D SANDBOX 2: Peri-Implant Disease & Resective/Regenerative Therapy */}
        <ThreeStage
          title="3D Peri-Implant Disease Progression & Surgery"
          subtitle="Switch Health, Mucositis & Peri-Implantitis; apply Implantoplasty vs. Regenerative Graft"
          badgeText="3D Sandbox 8B"
          isDark={isDark}
          defaultCameraPos={[3.8, 2.7, 4.9]}
          defaultTarget={[0, -0.1, 0]}
          legend={[
            { label: 'Healthy / Inflamed Mucosa', color: '#e58b94' },
            { label: 'Submucosal Cement', color: '#C9A24B' },
            { label: 'Regenerative Bone Graft', color: '#FAF8F3' },
          ]}
          accessibleSummary="3D dental implant model transitioning between Peri-Implant Health, Mucositis (swelling/BOP, zero bone loss), and Peri-Implantitis (saucer bone loss >=3 mm and optional submucosal cement), with Non-Surgical, Resective Implantoplasty, and Regenerative graft surgical views."
          onSetup={({ scene }) => {
            const { materials, disposeTextures } = createPeriodontalMaterials();
            const implant = buildDentalImplant(materials.enamel);
            scene.add(implant);

            const boneBase = new THREE.Mesh(
              new THREE.BoxGeometry(2.6, 1.1, 1.5),
              materials.cancellousBone
            );
            boneBase.position.set(0, -1.25, 0);
            scene.add(boneBase);

            // Crestal bone collar lost in peri-implantitis
            const saucerBoneDefect = new THREE.Mesh(
              new THREE.CylinderGeometry(1.15, 1.25, 0.72, 22, 1, false, -0.3, Math.PI * 1.3),
              materials.cancellousBone
            );
            saucerBoneDefect.position.y = -0.52;
            scene.add(saucerBoneDefect);

            // Mucosa cuff (changes color & swelling)
            const mucosaMat = new THREE.MeshPhysicalMaterial({
              color: 0xe58b94,
              roughness: 0.42,
              clearcoat: 0.25,
            });
            const mucosaCollar = new THREE.Mesh(
              new THREE.CylinderGeometry(0.88, 1.05, 0.62, 22, 1, false, -0.3, Math.PI * 1.3),
              mucosaMat
            );
            mucosaCollar.position.y = 0.08;
            scene.add(mucosaCollar);

            // Residual submucosal cement tag (Gold-white)
            const cementRemnant = new THREE.Mesh(
              new THREE.BoxGeometry(0.18, 0.22, 0.14),
              new THREE.MeshStandardMaterial({ color: 0xc9a24b, roughness: 0.5 })
            );
            cementRemnant.position.set(0.38, -0.05, 0.28);
            scene.add(cementRemnant);

            // Implantoplasty polished collar overlay
            const polishedThreads = new THREE.Mesh(
              new THREE.CylinderGeometry(0.37, 0.37, 0.68, 20),
              new THREE.MeshStandardMaterial({ color: 0xdbe2ea, metalness: 0.92, roughness: 0.12 })
            );
            polishedThreads.position.y = -0.35;
            scene.add(polishedThreads);

            // Regenerative graft particles
            const graftFill = new THREE.Group();
            const gMat = new THREE.MeshStandardMaterial({ color: 0xfaf8f3, roughness: 0.75 });
            const gGeo = new THREE.DodecahedronGeometry(0.085, 0);
            for (let i = 0; i < 14; i++) {
              const g = new THREE.Mesh(gGeo, gMat);
              const angle = (i / 14) * Math.PI * 1.4;
              g.position.set(Math.cos(angle) * 0.52, -0.45 - (i % 3) * 0.12, Math.sin(angle) * 0.52);
              graftFill.add(g);
            }
            scene.add(graftFill);

            s2Refs.current = {
              mucosaCollar,
              saucerBoneDefect,
              cementRemnant,
              graftFill,
              polishedThreads,
            };
            return () => {
              disposeTextures();
            };
          }}
          onUpdate={() => {
            const r = s2Refs.current;
            if (!r.mucosaCollar || !r.saucerBoneDefect || !r.cementRemnant || !r.graftFill || !r.polishedThreads) return;

            const mMat = r.mucosaCollar.material as THREE.MeshPhysicalMaterial;
            if (periStatus === 'health' || periRx === 'resective') {
              mMat.color.setHex(0xe58b94);
              r.mucosaCollar.scale.set(1, 1, 1);
            } else {
              mMat.color.setHex(0xb82c3e);
              r.mucosaCollar.scale.set(1.08, 1.12, 1.08);
            }

            r.saucerBoneDefect.visible = periStatus !== 'peri_implantitis';
            r.cementRemnant.visible =
              residualCement && periStatus !== 'health' && periRx === 'none';
            r.polishedThreads.visible =
              periStatus === 'peri_implantitis' && periRx === 'resective';
            r.graftFill.visible =
              periStatus === 'peri_implantitis' && periRx === 'regenerative';
          }}
          controls={
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <SegmentedControl
                  label="Clinical Status (2017)"
                  value={periStatus}
                  onChange={setPeriStatus}
                  options={[
                    { id: 'health', label: 'Health' },
                    { id: 'mucositis', label: 'Mucositis' },
                    { id: 'peri_implantitis', label: 'Peri-Implantitis' },
                  ]}
                />
                <SegmentedControl
                  label="Therapy Mode"
                  value={periRx}
                  onChange={setPeriRx}
                  options={[
                    { id: 'none', label: 'Untreated' },
                    { id: 'nonsurgical', label: 'Ti/Plastic Curette' },
                    { id: 'resective', label: 'Implantoplasty' },
                    { id: 'regenerative', label: 'Regenerative Graft' },
                  ]}
                />
              </div>
              <button
                type="button"
                onClick={() => setResidualCement((v) => !v)}
                className="min-h-[40px] w-full sm:w-auto px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-[#FAF8F3] dark:bg-[#09183D] text-[#0B1F4D] dark:text-[#FAF8F3] border border-[#C9A24B] cursor-pointer"
              >
                {residualCement ? 'Submucosal Cement Remnant: Present' : 'Submucosal Cement Remnant: Removed'}
              </button>
            </div>
          }
        />
      </div>

      {/* 4 Interactive 2D Sandboxes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* 2D SANDBOX 1 */}
        <Sandbox2DCard
          indexLabel="8.1"
          title="2017 World Workshop (Caton et al.) Case Classifier"
          subtitle="Test diagnostic thresholds with and without prior baseline radiographs/probing"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setHasBaseline((v) => !v)}
              className="min-h-[42px] px-3 py-2 rounded-xl text-xs font-semibold border border-[#C9A24B] bg-[#FAF8F3] dark:bg-[#09183D] text-[#0B1F4D] dark:text-[#FAF8F3] cursor-pointer"
            >
              Baseline Radiographs: <strong>{hasBaseline ? 'Available' : 'NOT Available'}</strong>
            </button>
            <button
              type="button"
              onClick={() => setBopOn((v) => !v)}
              className="min-h-[42px] px-3 py-2 rounded-xl text-xs font-semibold border border-[#C9A24B] bg-[#FAF8F3] dark:bg-[#09183D] text-[#0B1F4D] dark:text-[#FAF8F3] cursor-pointer"
            >
              BOP / Suppuration: <strong>{bopOn ? 'YES' : 'NO'}</strong>
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <RangeSlider
              id="l8-pd-mm"
              label="Probing Depth (Threshold >=6 mm)"
              value={pdMm}
              min={2}
              max={10}
              step={0.5}
              unit="mm"
              onChange={setPdMm}
            />
            <RangeSlider
              id="l8-bone-mm"
              label="Bone Apical to Collar (>=3 mm)"
              value={boneApicalMm}
              min={0}
              max={7}
              step={0.5}
              unit="mm"
              onChange={setBoneApicalMm}
            />
          </div>
          <div className="rounded-xl p-3.5 bg-[#FAF8F3] dark:bg-[#09183D] border border-[#C9A24B]/50 text-xs font-semibold text-[#1B3A8C] dark:text-[#C9A24B]">
            {catonDiagnosis}
          </div>
        </Sandbox2DCard>

        {/* 2D SANDBOX 2 */}
        <Sandbox2DCard
          indexLabel="8.2"
          title="Histological Infiltrate Zone & Non-Linear Progression"
          subtitle="Compare Mucositis (lateral to JE) vs. Peri-Implantitis (apical to JE) lesion spread"
        >
          <SegmentedControl
            label="Histological Lesion"
            value={histView}
            onChange={setHistView}
            options={[
              { id: 'mucositis', label: 'Peri-Implant Mucositis' },
              { id: 'peri_implantitis', label: 'Peri-Implantitis' },
            ]}
          />
          <div className="rounded-xl p-4 bg-[#FAF8F3] dark:bg-[#09183D] border border-[#E6E8EC] dark:border-[#1E3A7A] text-xs space-y-2 text-[#0B1F4D] dark:text-[#FAF8F3]">
            {histView === 'mucositis' ? (
              <p><strong>Peri-Implant Mucositis:</strong> Inflammatory lesion remains strictly <em>lateral</em> to the junctional/pocket epithelium and does NOT extend into supracrestal CT or bone. Completely reversible—takes <strong>&gt;3 weeks</strong> to resolve after plaque control.</p>
            ) : (
              <p><strong>Peri-Implantitis:</strong> Larger, poorly encapsulated lesion rich in plasma cells, macrophages & neutrophils extending <em>apical</em> to the pocket epithelium directly toward bone. Follows a <strong>non-linear, accelerating progression</strong>—typically faster than natural-tooth periodontitis.</p>
            )}
          </div>
        </Sandbox2DCard>

        {/* 2D SANDBOX 3 */}
        <Sandbox2DCard
          indexLabel="8.3"
          title="Safe Implant Instrumentation & <=6-Month Recall Lab"
          subtitle="Select non-scratching tools for titanium surfaces and supportive maintenance intervals"
        >
          <SegmentedControl
            label="Instrument Selection"
            value={instrumentKey}
            onChange={setInstrumentKey}
            options={[
              { id: 'ti_curette', label: 'Titanium Curette' },
              { id: 'plastic_us', label: 'Plastic-Sleeve Ultrasonic' },
              { id: 'air_polish', label: 'Air Polishing' },
              { id: 'stainless', label: 'Stainless Steel Scaler' },
            ]}
          />
          <div
            className={`rounded-xl p-3.5 border text-xs ${
              instrumentKey === 'stainless'
                ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-500 text-rose-950 dark:text-rose-100'
                : 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-emerald-950 dark:text-emerald-100'
            }`}
          >
            {instrumentKey === 'stainless'
              ? 'Avoid on Titanium: Hard stainless-steel curettes scratch/roughen titanium collars, accelerating biofilm retention.'
              : 'Implant-Safe Instrumentation: Titanium curettes, plastic-sleeved ultrasonics, and air polishing decontaminate without gouging titanium. Pair with OHI and supportive peri-implant maintenance intervals <=6 months (adjuncts offer minimal added benefit in mucositis).'}
          </div>
        </Sandbox2DCard>

        {/* 2D SANDBOX 4 */}
        <Sandbox2DCard
          indexLabel="8.4"
          title="2017 Etiology & Risk Factor Evidence Matrix"
          subtitle="Filter Strong/Established indicators vs. Limited vs. Inconclusive factors"
        >
          <SegmentedControl
            label="Evidence Strength Tier"
            value={riskTier}
            onChange={setRiskTier}
            options={[
              { id: 'established', label: 'Strong Evidence' },
              { id: 'limited', label: 'Limited / Emerging' },
              { id: 'inconclusive', label: 'Inconclusive' },
            ]}
          />
          <div className="rounded-xl p-4 bg-[#FAF8F3] dark:bg-[#09183D] border border-[#E6E8EC] dark:border-[#1E3A7A] text-xs text-[#0B1F4D] dark:text-[#FAF8F3]">
            {riskTier === 'established' && 'Strong Evidence (Established Risk Indicators): (1) History of severe periodontitis, (2) Poor plaque control, (3) Lack of regular supportive maintenance therapy (<=6 months).'}
            {riskTier === 'limited' && 'Limited / Emerging Evidence: Residual submucosal luting cement and implant malposition / prosthesis contours that obstruct oral hygiene access.'}
            {riskTier === 'inconclusive' && 'Inconclusive / To Be Determined: Smoking, Diabetes mellitus, Keratinized mucosa width, Occlusal overload, and Titanium wear particles (insufficient definitive consensus proof).'}
          </div>
        </Sandbox2DCard>
      </div>
    </div>
  );
};
