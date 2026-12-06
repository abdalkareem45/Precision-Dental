import React, { useRef, useState } from 'react';
import * as THREE from 'three';
import { ThreeStage, ThreeStageHandle } from '../components/three/ThreeStage';
import {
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

type UnionMode = 'primary' | 'secondary' | 'tertiary';
type ProcedureMode = 'srp' | 'gingivectomy' | 'flap' | 'fgg';

export const Lecture01WoundHealing: React.FC<LectureProps> = ({ isDark }) => {
  // 3D Sandbox 1 State: Wound Closure & Timeline
  const [unionMode, setUnionMode] = useState<UnionMode>('primary');
  const [healDay, setHealDay] = useState<number>(3);

  // 3D Sandbox 2 State: Procedure Tissue Response
  const [procMode, setProcMode] = useState<ProcedureMode>('fgg');
  const [procDay, setProcDay] = useState<number>(7);

  // 2D Sandbox 1 State: Cellular Wave + Modifiers
  const [waveDay, setWaveDay] = useState<number>(5);
  const [systemicMod, setSystemicMod] = useState<'healthy' | 'diabetes' | 'malnutrition'>('healthy');

  // 2D Sandbox 2 State: GCF Clearance
  const [gcfFlow, setGcfFlow] = useState<number>(1.4);
  const [cementumPlaned, setCementumPlaned] = useState<boolean>(true);

  // 2D Sandbox 3 State: Post-op Bleeding Diagnostic
  const [bleedWindow, setBleedWindow] = useState<'primary' | 'reactionary' | 'secondary'>('reactionary');

  // 2D Sandbox 4 State: Local & Systemic Factor Lab
  const [salivaActive, setSalivaActive] = useState<boolean>(true);
  const [palateDonor, setPalateDonor] = useState<boolean>(false);
  const [smokingOn, setSmokingOn] = useState<boolean>(false);
  const [vitCDeficit, setVitCDeficit] = useState<boolean>(false);

  // 3D Refs Sandbox 1
  const s1Refs = useRef<{
    leftMargin?: THREE.Mesh;
    rightMargin?: THREE.Mesh;
    clotMesh?: THREE.Mesh;
    granulationMesh?: THREE.Mesh;
    epitheliumBridge?: THREE.Mesh;
    sutures?: THREE.Group;
    pmnGroup?: THREE.Group;
    macGroup?: THREE.Group;
    vesselsGroup?: THREE.Group;
  }>({});

  // 3D Refs Sandbox 2
  const s2Refs = useRef<{
    graftMesh?: THREE.Mesh;
    flapMesh?: THREE.Mesh;
    gingivectomyOverlay?: THREE.Mesh;
    longJeLine?: THREE.Mesh;
    vesselAnastomosis?: THREE.Group;
    palateBoneZone?: THREE.Mesh;
  }>({});

  const phaseLabel =
    healDay <= 0.5
      ? 'Hemostasis (Fibrin Clot)'
      : healDay <= 5
        ? 'Inflammation (PMN 24h → Macrophage Day 5)'
        : healDay <= 21
          ? 'Proliferation (Angiogenesis & Granulation)'
          : 'Maturation (Type III → Type I Collagen)';

  // Compute cellular curves (0–100 scale) for 2D Sandbox 1
  const calcCellularMetrics = (day: number, mod: typeof systemicMod) => {
    const modPenalty = mod === 'diabetes' ? 0.62 : mod === 'malnutrition' ? 0.7 : 1;
    const pmn = Math.max(0, 100 * Math.exp(-Math.pow((day - 1) / 1.4, 2)));
    const macrophage = Math.max(
      0,
      95 * Math.exp(-Math.pow((day - 5) / 3.2, 2)) * (mod === 'diabetes' ? 1.15 : 1)
    );
    const fibroblast =
      day < 2 ? 4 : Math.min(100, 92 * (1 - Math.exp(-(day - 1.5) / 5.5)) * modPenalty);
    const collagenI =
      day < 7 ? day * 1.5 : Math.min(100, (10 + (day - 7) * 2.15) * modPenalty);
    return {
      pmn: Math.round(pmn),
      macrophage: Math.round(macrophage),
      fibroblast: Math.round(fibroblast),
      collagenI: Math.round(collagenI),
    };
  };
  const cellStats = calcCellularMetrics(waveDay, systemicMod);

  const graftStageText =
    procMode === 'fgg'
      ? procDay <= 3
        ? 'Days 0–3: Initial / Plasmatic Circulation (avascular exudate; epithelium desquamates)'
        : procDay <= 11
          ? 'Days 2–11: Revascularization (host-graft anastomosis + fibrous union)'
          : 'Days 11–42: Maturation (vascular normalization >14d + keratinization)'
      : procMode === 'gingivectomy'
        ? procDay <= 2
          ? 'Days 1–2: Epithelial migration over fibrin clot (up to 2 mm/24h)'
          : procDay <= 14
            ? 'Days 5–14: Surface epithelialization completes (secondary intention)'
            : procDay <= 35
              ? 'Weeks 4–5: Complete epithelial repair (reduced melanosis early)'
              : 'Week 7: Complete connective tissue maturation'
        : procMode === 'flap'
          ? procDay <= 1
            ? '0–24h: Thin blood clot seals tooth-flap interface (primary intention)'
            : procDay <= 7
              ? 'Days 1–7: Epithelial migration + hemidesmosomes & basal lamina at 1 wk'
              : procDay <= 14
                ? 'Week 2: Immature collagen fibers parallel to root surface'
                : '1 Month: Fully epithelialized crevice & supracrestal fiber arrangement'
          : 'Post-SRP: GCF (0.5–2.4 ml/d) flushes detached bacteria + PMN clearance → Long JE + minimal shrinkage';

  return (
    <div className="space-y-6">
      {/* 3D Sandboxes Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        {/* 3D SANDBOX 1: Wound Closure & Cellular Phase Explorer */}
        <ThreeStage
          title="3D Wound Intention & Healing Timeline"
          subtitle="Compare Primary, Secondary, and Tertiary closure across 4 overlapping phases"
          badgeText="3D Sandbox 1A"
          isDark={isDark}
          defaultCameraPos={[3.8, 3.3, 4.6]}
          defaultTarget={[0, 0.1, 0]}
          legend={[
            { label: 'Fibrin Clot', color: '#8f1d2c' },
            { label: 'Granulation / Vessels', color: '#e04f5f' },
            { label: 'PMNs (24h)', color: '#38bdf8' },
            { label: 'Macrophages (D5)', color: '#c9a24b' },
          ]}
          accessibleSummary="Interactive 3D gingival cross-section demonstrating Primary, Secondary, and Tertiary wound closure, fibrin clot formation, neutrophil and macrophage infiltration, angiogenesis, and epithelial bridging from Day 0 to Day 49."
          onSetup={({ scene }) => {
            const { materials, disposeTextures } = createPeriodontalMaterials();

            // Base alveolar bone bed
            const boneBed = new THREE.Mesh(
              new THREE.BoxGeometry(3.8, 0.75, 2.2),
              materials.cancellousBone
            );
            boneBed.position.y = -0.55;
            scene.add(boneBed);

            // Left & Right Gingival Flap Margins
            const marginGeo = new THREE.BoxGeometry(1.55, 0.72, 2.1);
            const leftMargin = new THREE.Mesh(marginGeo, materials.gingiva);
            leftMargin.position.set(-1.12, 0.18, 0);
            scene.add(leftMargin);

            const rightMargin = new THREE.Mesh(marginGeo, materials.gingiva);
            rightMargin.position.set(1.12, 0.18, 0);
            scene.add(rightMargin);

            // Wound gap blood clot
            const clotMat = new THREE.MeshStandardMaterial({
              color: 0x8f1d2c,
              roughness: 0.35,
            });
            const clotMesh = new THREE.Mesh(
              new THREE.BoxGeometry(1.1, 0.52, 2.02),
              clotMat
            );
            clotMesh.position.set(0, 0.06, 0);
            scene.add(clotMesh);

            // Pink granulation tissue bed
            const granMat = new THREE.MeshStandardMaterial({
              color: 0xec6173,
              roughness: 0.55,
            });
            const granulationMesh = new THREE.Mesh(
              new THREE.BoxGeometry(1.08, 0.58, 2.0),
              granMat
            );
            granulationMesh.position.set(0, 0.08, 0);
            scene.add(granulationMesh);

            // Epithelial migration bridge on top
            const epiMat = new THREE.MeshPhysicalMaterial({
              color: 0xf4a6b0,
              roughness: 0.38,
              clearcoat: 0.25,
            });
            const epitheliumBridge = new THREE.Mesh(
              new THREE.BoxGeometry(1.2, 0.14, 2.04),
              epiMat
            );
            epitheliumBridge.position.set(0, 0.48, 0);
            scene.add(epitheliumBridge);

            // Sutures (Royal Blue + Gold needles look)
            const sutures = new THREE.Group();
            const sutureMat = new THREE.MeshStandardMaterial({
              color: 0x1b3a8c,
              roughness: 0.4,
            });
            [-0.55, 0, 0.55].forEach((zPos) => {
              const loop = new THREE.Mesh(
                new THREE.TorusGeometry(0.28, 0.024, 8, 24, Math.PI),
                sutureMat
              );
              loop.position.set(0, 0.44, zPos);
              sutures.add(loop);
            });
            scene.add(sutures);

            // PMN spheres (cyan-blue)
            const pmnGroup = new THREE.Group();
            const pmnMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.3 });
            const pmnGeo = new THREE.SphereGeometry(0.055, 10, 10);
            for (let i = 0; i < 14; i++) {
              const m = new THREE.Mesh(pmnGeo, pmnMat);
              m.position.set(
                ((i % 5) - 2) * 0.16,
                0.05 + (i % 3) * 0.14,
                ((i % 4) - 1.5) * 0.42
              );
              pmnGroup.add(m);
            }
            scene.add(pmnGroup);

            // Macrophage spheres (Precision Gold)
            const macGroup = new THREE.Group();
            const macMat = new THREE.MeshStandardMaterial({ color: 0xc9a24b, roughness: 0.3 });
            const macGeo = new THREE.SphereGeometry(0.07, 10, 10);
            for (let i = 0; i < 10; i++) {
              const m = new THREE.Mesh(macGeo, macMat);
              m.position.set(
                ((i % 4) - 1.5) * 0.18,
                -0.02 + (i % 3) * 0.14,
                ((i % 5) - 2) * 0.35
              );
              macGroup.add(m);
            }
            scene.add(macGroup);

            // Angiogenic capillary loops
            const vesselsGroup = new THREE.Group();
            const vesselMat = new THREE.MeshStandardMaterial({ color: 0xd92638, roughness: 0.35 });
            [-0.6, -0.2, 0.2, 0.6].forEach((zPos) => {
              const curve = new THREE.CatmullRomCurve3([
                new THREE.Vector3(-0.35, -0.25, zPos),
                new THREE.Vector3(-0.1, 0.18, zPos),
                new THREE.Vector3(0.1, 0.2, zPos),
                new THREE.Vector3(0.35, -0.25, zPos),
              ]);
              const tube = new THREE.Mesh(
                new THREE.TubeGeometry(curve, 14, 0.022, 8, false),
                vesselMat
              );
              vesselsGroup.add(tube);
            });
            scene.add(vesselsGroup);

            s1Refs.current = {
              leftMargin,
              rightMargin,
              clotMesh,
              granulationMesh,
              epitheliumBridge,
              sutures,
              pmnGroup,
              macGroup,
              vesselsGroup,
            };

            return () => {
              disposeTextures();
            };
          }}
          onUpdate={() => {
            const r = s1Refs.current;
            if (!r.leftMargin || !r.rightMargin || !r.clotMesh || !r.granulationMesh || !r.epitheliumBridge) return;

            const gapFactor = unionMode === 'primary' ? 0.18 : unionMode === 'secondary' ? 0.92 : 0.56;
            const contraction = healDay > 14 ? Math.min(0.35, (healDay - 14) * 0.012) : 0;
            const currentHalfGap = Math.max(0.08, gapFactor * (1 - contraction));

            r.leftMargin.position.x = -(0.78 + currentHalfGap * 0.5);
            r.rightMargin.position.x = 0.78 + currentHalfGap * 0.5;

            if (r.sutures) {
              r.sutures.visible =
                unionMode === 'primary' || (unionMode === 'tertiary' && healDay >= 4);
            }

            // Clot dominates Day 0-3
            const clotScaleY = healDay <= 3 ? 1 : Math.max(0.05, 1 - (healDay - 3) / 6);
            r.clotMesh.visible = healDay <= 9;
            r.clotMesh.scale.set(currentHalfGap * 1.1, clotScaleY, 1);

            // Granulation dominates Day 3-21
            const granProg = healDay < 2 ? 0.05 : healDay <= 14 ? (healDay - 1.5) / 12.5 : Math.max(0.15, 1 - (healDay - 20) / 35);
            r.granulationMesh.visible = healDay >= 2;
            r.granulationMesh.scale.set(currentHalfGap * 1.05, Math.min(1, granProg), 1);

            // Epithelial bridging (faster in primary; secondary takes ~5-14d)
            const epiThreshold = unionMode === 'primary' ? 1 : unionMode === 'secondary' ? 5 : 4;
            const epiMax = unionMode === 'primary' ? 4 : 16;
            const epiFrac = Math.max(0.08, Math.min(1, (healDay - epiThreshold + 1) / epiMax));
            r.epitheliumBridge.visible = healDay >= 1;
            r.epitheliumBridge.scale.set(Math.max(0.12, currentHalfGap * 1.15 * epiFrac), 1, 1);

            if (r.pmnGroup) {
              r.pmnGroup.visible = healDay >= 0.5 && healDay <= 4;
            }
            if (r.macGroup) {
              r.macGroup.visible = healDay >= 1.5 && healDay <= 12;
            }
            if (r.vesselsGroup) {
              r.vesselsGroup.visible = healDay >= 3 && healDay <= 28;
              const vScale = Math.min(1.1, (healDay - 2) / 9);
              r.vesselsGroup.scale.set(currentHalfGap, vScale, 1);
            }
          }}
          controls={
            <div className="space-y-3">
              <SegmentedControl
                label="Healing Intention"
                value={unionMode}
                onChange={setUnionMode}
                options={[
                  { id: 'primary', label: 'Primary Union (Sutured)' },
                  { id: 'secondary', label: 'Secondary ("Granulating-In")' },
                  { id: 'tertiary', label: 'Tertiary (Delayed)' },
                ]}
              />
              <RangeSlider
                id="l1-heal-day"
                label="Post-Injury Timeline"
                value={healDay}
                min={0}
                max={49}
                step={0.5}
                unit="days"
                onChange={setHealDay}
              />
              <div className="text-xs rounded-xl px-3 py-2 bg-white dark:bg-[#0B1F4D] border border-[#E6E8EC] dark:border-[#1E3A7A] text-[#0B1F4D] dark:text-[#FAF8F3]">
                <strong className="text-[#1B3A8C] dark:text-[#C9A24B]">Active Phase:</strong>{' '}
                {phaseLabel}
              </div>
            </div>
          }
        />

        {/* 3D SANDBOX 2: Periodontal Therapy Tissue Response */}
        <ThreeStage
          title="3D Periodontal Surgery & Graft Healing"
          subtitle="Toggle SRP, Gingivectomy, Flap (MIS), or Free Gingival Graft across clinical days"
          badgeText="3D Sandbox 1B"
          isDark={isDark}
          defaultCameraPos={[4.3, 2.9, 5.2]}
          defaultTarget={[0, 0.1, 0]}
          legend={[
            { label: 'Gingival / Graft Tissue', color: '#e58b94' },
            { label: 'Long JE / Epithelial Seal', color: '#38bdf8' },
            { label: 'Vessel Anastomosis', color: '#d92638' },
          ]}
          accessibleSummary="Interactive 3D tooth, alveolar bone, and gingival tissue cutaway comparing healing after scaling and root planing, gingivectomy, periodontal flap surgery, and free soft tissue grafting."
          onSetup={({ scene }) => {
            const { materials, disposeTextures } = createPeriodontalMaterials();
            const tooth = buildSingleRootedTooth(materials, 1.0);
            tooth.position.set(0, 0.1, 0);
            scene.add(tooth);

            // Alveolar bone collar around root
            const boneMesh = new THREE.Mesh(
              new THREE.CylinderGeometry(1.15, 1.25, 1.5, 24, 1, false, -Math.PI * 0.65, Math.PI * 1.3),
              materials.cancellousBone
            );
            boneMesh.position.y = -0.95;
            scene.add(boneMesh);

            // Gingiva wrap
            const gingivaWrap = new THREE.Mesh(
              new THREE.CylinderGeometry(1.08, 1.18, 0.72, 24, 1, false, -Math.PI * 0.65, Math.PI * 1.3),
              materials.gingiva
            );
            gingivaWrap.position.y = -0.02;
            scene.add(gingivaWrap);

            // Facial Free Gingival Graft patch
            const graftMat = new THREE.MeshPhysicalMaterial({
              color: 0xf4a5b2,
              roughness: 0.45,
            });
            const graftMesh = new THREE.Mesh(
              new THREE.BoxGeometry(1.1, 0.52, 0.18),
              graftMat
            );
            graftMesh.position.set(0, -0.22, 0.92);
            scene.add(graftMesh);

            // Flap reflection / adaptation plane
            const flapMesh = new THREE.Mesh(
              new THREE.BoxGeometry(1.25, 0.78, 0.16),
              materials.gingiva
            );
            flapMesh.position.set(0, -0.15, 0.84);
            scene.add(flapMesh);

            // Gingivectomy beveled wound overlay
            const gvOverlay = new THREE.Mesh(
              new THREE.BoxGeometry(1.3, 0.28, 0.24),
              new THREE.MeshStandardMaterial({ color: 0x991b2b, roughness: 0.4 })
            );
            gvOverlay.position.set(0, 0.14, 0.68);
            scene.add(gvOverlay);

            // Long junctional epithelium healing seal
            const longJeLine = new THREE.Mesh(
              new THREE.CylinderGeometry(0.41, 0.37, 0.65, 20, 1, true),
              new THREE.MeshStandardMaterial({
                color: 0x38bdf8,
                transparent: true,
                opacity: 0.7,
                side: THREE.DoubleSide,
              })
            );
            longJeLine.position.y = -0.18;
            scene.add(longJeLine);

            // Anastomosis vessels for Day 2-11
            const vesselAnastomosis = new THREE.Group();
            const vMat = new THREE.MeshStandardMaterial({ color: 0xd92638, roughness: 0.35 });
            [-0.35, 0, 0.35].forEach((xPos) => {
              const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.45, 8), vMat);
              seg.position.set(xPos, -0.25, 0.85);
              seg.rotation.x = 0.5;
              vesselAnastomosis.add(seg);
            });
            scene.add(vesselAnastomosis);

            // Hard palate dense bone proximity indicator
            const palateBoneZone = new THREE.Mesh(
              new THREE.BoxGeometry(1.4, 0.18, 0.4),
              materials.corticalBone
            );
            palateBoneZone.position.set(0, -0.22, -0.92);
            scene.add(palateBoneZone);

            s2Refs.current = {
              graftMesh,
              flapMesh,
              gingivectomyOverlay: gvOverlay,
              longJeLine,
              vesselAnastomosis,
              palateBoneZone,
            };

            return () => {
              disposeTextures();
            };
          }}
          onUpdate={() => {
            const r = s2Refs.current;
            if (!r.graftMesh || !r.flapMesh || !r.gingivectomyOverlay || !r.longJeLine || !r.vesselAnastomosis) return;

            r.graftMesh.visible = procMode === 'fgg';
            r.flapMesh.visible = procMode === 'flap';
            r.gingivectomyOverlay.visible = procMode === 'gingivectomy';
            r.longJeLine.visible = procMode === 'srp' || (procMode === 'flap' && procDay >= 7);

            if (procMode === 'fgg') {
              const gMat = r.graftMesh.material as THREE.MeshPhysicalMaterial;
              if (procDay <= 3) {
                gMat.color.setHex(0xeadbe0); // ischemic pale plasmatic phase
              } else if (procDay <= 11) {
                gMat.color.setHex(0xe87b8d); // revascularizing pink-red
              } else {
                gMat.color.setHex(0xf2a7b4); // mature keratinized pink
              }
              r.vesselAnastomosis.visible = procDay >= 2 && procDay <= 14;
            } else {
              r.vesselAnastomosis.visible = procMode === 'flap' && procDay >= 3 && procDay <= 14;
            }

            if (procMode === 'gingivectomy') {
              const mat = r.gingivectomyOverlay.material as THREE.MeshStandardMaterial;
              if (procDay <= 4) mat.color.setHex(0x991b2b);
              else if (procDay <= 14) mat.color.setHex(0xec6b7d);
              else mat.color.setHex(0xf4aeb8);
            }

            if (procMode === 'flap') {
              const lift = procDay < 1 ? 0.18 : 0.02;
              r.flapMesh.position.z = 0.78 + lift;
            }
          }}
          controls={
            <div className="space-y-3">
              <SegmentedControl
                label="Procedure"
                value={procMode}
                onChange={setProcMode}
                options={[
                  { id: 'srp', label: 'Blind SRP' },
                  { id: 'gingivectomy', label: 'Gingivectomy' },
                  { id: 'flap', label: 'Flap (MIS)' },
                  { id: 'fgg', label: 'Soft Tissue Graft' },
                ]}
              />
              <RangeSlider
                id="l1-proc-day"
                label="Healing Day"
                value={procDay}
                min={0}
                max={42}
                step={1}
                unit="days"
                onChange={setProcDay}
              />
              <div className="text-xs rounded-xl px-3 py-2 bg-white dark:bg-[#0B1F4D] border border-[#E6E8EC] dark:border-[#1E3A7A] text-[#0B1F4D] dark:text-[#FAF8F3]">
                {graftStageText}
              </div>
            </div>
          }
        />
      </div>

      {/* 4 Interactive 2D Sandboxes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* 2D SANDBOX 1 */}
        <Sandbox2DCard
          indexLabel="1.1"
          title="Cellular Waves & Systemic Healing Simulator"
          subtitle="Scrub Day 0–49 and apply Diabetes or Malnutrition to see PMN, Macrophage, and Collagen shifts"
        >
          <div className="grid grid-cols-4 gap-2 text-center">
            {[
              { name: 'Neutrophils', val: cellStats.pmn, color: 'text-sky-600 dark:text-sky-300', note: 'Peak 24h' },
              { name: 'Macrophages', val: cellStats.macrophage, color: 'text-[#C9A24B]', note: 'Peak Day 5' },
              { name: 'Fibroblasts', val: cellStats.fibroblast, color: 'text-rose-600 dark:text-rose-300', note: 'Day 2+' },
              { name: 'Type I Collagen', val: cellStats.collagenI, color: 'text-[#1B3A8C] dark:text-emerald-300', note: 'Remodeling' },
            ].map((stat) => (
              <div
                key={stat.name}
                className="rounded-xl p-2.5 bg-[#FAF8F3] dark:bg-[#09183D] border border-[#E6E8EC] dark:border-[#1E3A7A]"
              >
                <div className={`font-mono-num text-lg font-bold ${stat.color}`}>{stat.val}%</div>
                <div className="text-[11px] font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">{stat.name}</div>
                <div className="text-[10px] text-[#0B1F4D]/60 dark:text-[#E6E8EC]/60">{stat.note}</div>
              </div>
            ))}
          </div>

          <svg viewBox="0 0 420 135" className="w-full h-36 rounded-xl bg-[#FAF8F3] dark:bg-[#071330] border border-[#E6E8EC] dark:border-[#1E3A7A]">
            <line x1="25" y1="115" x2="400" y2="115" stroke="currentColor" strokeOpacity="0.25" />
            {/* PMN curve */}
            <path d="M 25 112 Q 36 22 65 112 L 400 112" fill="none" stroke="#38bdf8" strokeWidth="2.5" />
            {/* Macrophage curve */}
            <path d="M 25 114 Q 82 28 145 112 L 400 112" fill="none" stroke="#C9A24B" strokeWidth="2.5" />
            {/* Fibroblast / Collagen */}
            <path
              d={
                systemicMod === 'healthy'
                  ? 'M 25 114 C 70 114, 110 42, 400 28'
                  : 'M 25 114 C 90 114, 150 68, 400 58'
              }
              fill="none"
              stroke="#1B3A8C"
              strokeWidth="2.5"
            />
            {/* Playhead */}
            <line
              x1={25 + (waveDay / 49) * 375}
              y1="12"
              x2={25 + (waveDay / 49) * 375}
              y2="118"
              stroke="#e11d48"
              strokeWidth="2"
              strokeDasharray="4 3"
            />
            <text x="32" y="22" fontSize="10" fill="#38bdf8" fontWeight="600">PMN</text>
            <text x="80" y="22" fontSize="10" fill="#C9A24B" fontWeight="600">Macrophage</text>
            <text x="275" y="22" fontSize="10" fill="#1B3A8C" fontWeight="600">Collagen Remodeling</text>
          </svg>

          <RangeSlider
            id="l1-wave-day"
            label="Inspect Cellular Wave Day"
            value={waveDay}
            min={0}
            max={49}
            step={1}
            unit="days"
            onChange={setWaveDay}
          />
          <SegmentedControl
            label="Systemic Condition"
            value={systemicMod}
            onChange={setSystemicMod}
            options={[
              { id: 'healthy', label: 'Healthy Baseline' },
              { id: 'diabetes', label: 'Diabetes (AGEs / ↑MMP)' },
              { id: 'malnutrition', label: 'Vit C / Protein Deficit' },
            ]}
          />
        </Sandbox2DCard>

        {/* 2D SANDBOX 2 */}
        <Sandbox2DCard
          indexLabel="1.2"
          title="Post-SRP GCF Flushing & Cementum Clearance"
          subtitle="Adjust Gingival Crevicular Fluid rate (0.5–2.4 ml/day) and root planing status"
        >
          <div className="flex flex-col sm:flex-row gap-3 items-center bg-[#FAF8F3] dark:bg-[#09183D] rounded-xl p-3 border border-[#E6E8EC] dark:border-[#1E3A7A]">
            <svg viewBox="0 0 180 120" className="w-44 h-28 shrink-0">
              {/* Root wall */}
              <rect x="20" y="10" width="38" height="100" rx="6" fill={cementumPlaned ? '#ead8af' : '#9c7c48'} />
              {/* Gingival pocket wall */}
              <path d="M 95 25 Q 110 85 58 105 L 155 105 L 155 25 Z" fill="#e58b94" />
              {/* GCF upward flush arrows */}
              <path
                d={`M 74 96 L 74 ${Math.max(24, 88 - gcfFlow * 26)}`}
                stroke="#38bdf8"
                strokeWidth={Math.max(2, gcfFlow * 1.8)}
                strokeLinecap="round"
              />
              <polygon
                points={`74,${Math.max(16, 80 - gcfFlow * 26)} 68,${Math.max(28, 92 - gcfFlow * 26)} 80,${Math.max(28, 92 - gcfFlow * 26)}`}
                fill="#38bdf8"
              />
              <circle cx="72" cy="70" r="5" fill="#C9A24B" />
              <circle cx="80" cy="52" r="4" fill="#C9A24B" />
            </svg>
            <div className="text-xs space-y-1.5 text-[#0B1F4D] dark:text-[#FAF8F3]">
              <div>
                <strong>GCF Flow:</strong>{' '}
                <span className="font-mono-num text-[#1B3A8C] dark:text-[#C9A24B]">
                  {gcfFlow.toFixed(1)} ml/day
                </span>{' '}
                (physiologic range 0.5–2.4 ml/day flushes detached subgingival bacteria)
              </div>
              <div>
                <strong>Root Surface:</strong>{' '}
                {cementumPlaned
                  ? 'Cytotoxic calculus/endotoxin-laden cementum planed → favors Long Junctional Epithelium + minimal gingival shrinkage (optimal esthetics).'
                  : 'Retained cytotoxic cementum inhibits fibroblast attachment and sustains PMN exudate.'}
              </div>
            </div>
          </div>

          <RangeSlider
            id="l1-gcf-flow"
            label="GCF Flushing Rate"
            value={gcfFlow}
            min={0.5}
            max={2.4}
            step={0.1}
            unit="ml/day"
            onChange={setGcfFlow}
          />
          <button
            type="button"
            onClick={() => setCementumPlaned((v) => !v)}
            className="min-h-[42px] px-4 py-2 rounded-xl text-xs font-semibold border border-[#C9A24B] bg-[#1B3A8C] text-[#FAF8F3] cursor-pointer"
          >
            {cementumPlaned ? 'Cementum Status: Thoroughly Root Planed' : 'Cementum Status: Unplaned Cytotoxic Surface (Tap to Plane)'}
          </button>
        </Sandbox2DCard>

        {/* 2D SANDBOX 3 */}
        <Sandbox2DCard
          indexLabel="1.3"
          title="Post-Operative Complication Diagnostic Timeline"
          subtitle="Differentiate Primary, Reactionary (2–3h), and Secondary (<=2 wks) bleeding & swelling"
        >
          <SegmentedControl
            label="Select Complication Timing"
            value={bleedWindow}
            onChange={setBleedWindow}
            options={[
              { id: 'primary', label: 'Primary (Intra-op)' },
              { id: 'reactionary', label: 'Reactionary (2–3h)' },
              { id: 'secondary', label: 'Secondary (<=2 wks)' },
            ]}
          />
          <div className="rounded-xl p-4 bg-[#FAF8F3] dark:bg-[#09183D] border border-[#E6E8EC] dark:border-[#1E3A7A] text-xs space-y-2 text-[#0B1F4D] dark:text-[#FAF8F3]">
            {bleedWindow === 'primary' && (
              <>
                <div className="font-bold text-[#1B3A8C] dark:text-[#C9A24B]">Primary Hemorrhage — Intraoperative</div>
                <p>Occurs directly during surgery from incised gingival/osseous vessels; managed with direct gauze pressure, hemostatics, or suturing prior to closure.</p>
              </>
            )}
            {bleedWindow === 'reactionary' && (
              <>
                <div className="font-bold text-[#1B3A8C] dark:text-[#C9A24B]">Reactionary Hemorrhage — 2 to 3 Hours Post-Op</div>
                <p>Triggered as local anesthetic vasoconstrictor (e.g., epinephrine) wears off and blood pressure normalizes, reopening small capillary beds.</p>
              </>
            )}
            {bleedWindow === 'secondary' && (
              <>
                <div className="font-bold text-rose-700 dark:text-rose-300">Secondary Hemorrhage — Up to 2 Weeks Post-Op</div>
                <p>Caused by wound infection liberating bacterial toxins/free radicals that lyse the stabilizing fibrin clot. Concurrent persistent swelling can force sutures open.</p>
              </>
            )}
          </div>
        </Sandbox2DCard>

        {/* 2D SANDBOX 4 */}
        <Sandbox2DCard
          indexLabel="1.4"
          title="Local & Systemic Healing Modifier Matrix"
          subtitle="Toggle anatomical and host variables from the lecture to observe healing velocity impact"
        >
          <div className="grid grid-cols-2 gap-2">
            {[
              { label: 'Salivary EGF & Lactoferrin', active: salivaActive, toggle: () => setSalivaActive(!salivaActive), effect: '+Accelerated oral healing' },
              { label: 'Hard Palate Excisional Site', active: palateDonor, toggle: () => setPalateDonor(!palateDonor), effect: '-Thin CT on bone (slow)' },
              { label: 'Smoking / Ischemia', active: smokingOn, toggle: () => setSmokingOn(!smokingOn), effect: '-Hypoxia & dark granulation' },
              { label: 'Vit C / Protein Deficit', active: vitCDeficit, toggle: () => setVitCDeficit(!vitCDeficit), effect: '-Impaired collagen crosslink' },
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={item.toggle}
                aria-pressed={item.active}
                className={
                  item.active
                    ? 'min-h-[52px] text-left px-3 py-2 rounded-xl border border-[#C9A24B] bg-[#1B3A8C] text-[#FAF8F3] cursor-pointer'
                    : 'min-h-[52px] text-left px-3 py-2 rounded-xl border border-[#E6E8EC] dark:border-[#24438F] bg-[#FAF8F3] dark:bg-[#09183D] text-[#0B1F4D] dark:text-[#E6E8EC] cursor-pointer'
                }
              >
                <div className="text-xs font-bold">{item.label}</div>
                <div className="text-[11px] opacity-85">{item.effect}</div>
              </button>
            ))}
          </div>

          <div className="rounded-xl px-3.5 py-2.5 bg-[#FAF8F3] dark:bg-[#09183D] border border-[#E6E8EC] dark:border-[#1E3A7A] text-xs text-[#0B1F4D] dark:text-[#FAF8F3]">
            <strong>Net Educational Profile:</strong>{' '}
            {salivaActive && !palateDonor && !smokingOn && !vitCDeficit
              ? 'Optimal oral healing environment (salivary EGF/lysosomes + healthy vascularized gingiva → minimal scar).'
              : 'Delayed maturation expected: ' +
                [
                  !salivaActive ? 'reduced salivary growth factors' : null,
                  palateDonor ? 'hard palate thin CT-to-bone slow granulation' : null,
                  smokingOn ? 'microvascular ischemia & dark granulation' : null,
                  vitCDeficit ? 'defective collagen synthesis (cortisone/malnutrition pattern)' : null,
                ]
                  .filter(Boolean)
                  .join('; ') +
                '.'}
          </div>
        </Sandbox2DCard>
      </div>
    </div>
  );
};
