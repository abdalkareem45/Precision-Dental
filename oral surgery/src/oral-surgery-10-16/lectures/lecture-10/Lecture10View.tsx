import React, { useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { ThreeViewport } from '../../components/ThreeViewport';
import { createContactShadow, createTrabecularBoneTexture } from '../../utils/threeHelpers';
import { Play, Pause, RotateCcw, ShieldCheck, AlertTriangle } from 'lucide-react';

interface Props {
  isDark: boolean;
  section?: 'all' | '3d' | '2d';
}

type LaserTypeId =
  | 'co2'
  | 'eryag'
  | 'waterlase'
  | 'ndyag'
  | 'diode'
  | 'argon'
  | 'ktp'
  | 'hene'
  | 'excimer'
  | 'electrosurgery';

interface LaserSpec {
  id: LaserTypeId;
  name: string;
  wavelength: string;
  mode: string;
  beamHex: number;
  beamCss: string;
  primaryTarget: 'water' | 'pigment' | 'hard' | 'nonspecific' | 'aiming';
  penetrationDepth: number; // 0.1 - 1.0 normalized
  damagedLayers: string;
  effectType: string;
  uses: string;
  implantSafe: boolean;
}

const LASERS: LaserSpec[] = [
  {
    id: 'co2',
    name: 'CO₂ Laser',
    wavelength: '10,600 nm IR',
    mode: 'Cont., pulsed, or Q-switched',
    beamHex: 0xf97316,
    beamCss: '#F97316',
    primaryTarget: 'water',
    penetrationDepth: 0.16,
    damagedLayers: 'Very shallow (~2–5 layers)',
    effectType: 'Water boiling, protein denaturation, hemostasis & lymphatic sealing',
    uses: 'Biopsy, benign/premalignant excision, gingivectomy, frenectomy, implant exposure, denture hyperplasia',
    implantSafe: true,
  },
  {
    id: 'eryag',
    name: 'Er:YAG Laser',
    wavelength: '2,940 nm IR',
    mode: 'Pulsed',
    beamHex: 0x38bdf8,
    beamCss: '#38BDF8',
    primaryTarget: 'hard',
    penetrationDepth: 0.22,
    damagedLayers: 'Minimal thermal collateral',
    effectType: 'Photoablative high affinity for hydroxyapatite & water',
    uses: 'Caries removal, cavity preparation, apicoectomy, cutting enamel, dentine & bone, peri-implantitis',
    implantSafe: true,
  },
  {
    id: 'waterlase',
    name: 'Waterlase (Er,Cr:YSGG)',
    wavelength: '2,780 nm IR',
    mode: 'Pulsed hydrokinetic',
    beamHex: 0x0ea5e9,
    beamCss: '#0EA5E9',
    primaryTarget: 'hard',
    penetrationDepth: 0.2,
    damagedLayers: 'Minimal collateral + biostimulation',
    effectType: 'Hard & soft tissue ablation with minimal/no anesthesia',
    uses: 'Cavity prep, gingivectomy, frenectomy, biopsy, peri-implantitis decontamination',
    implantSafe: true,
  },
  {
    id: 'ndyag',
    name: 'Nd:YAG Laser',
    wavelength: '1,060 nm IR',
    mode: 'Cont., pulsed, or Q-switched',
    beamHex: 0xef4444,
    beamCss: '#EF4444',
    primaryTarget: 'pigment',
    penetrationDepth: 0.72,
    damagedLayers: 'Deep pigment penetration',
    effectType: 'High absorption by melanin & hemoglobin; soft tissue cutting/coagulation',
    uses: 'Gingivectomy, peri-implantitis, excision of hypertrophic tissue',
    implantSafe: false,
  },
  {
    id: 'diode',
    name: 'Dual Diode Laser',
    wavelength: '810 nm & 980 nm IR',
    mode: 'Pulsed or continuous (10 W)',
    beamHex: 0xdc2626,
    beamCss: '#DC2626',
    primaryTarget: 'pigment',
    penetrationDepth: 0.45,
    damagedLayers: 'Max 2–5 cell layers',
    effectType: '810 nm coagulation + 980 nm ablation; poorly absorbed by water/HA',
    uses: 'Aphthous ulcer, denture sore, flap incision, gingivectomy, frenectomy, peri-implantitis',
    implantSafe: true,
  },
  {
    id: 'argon',
    name: 'Argon Laser',
    wavelength: '488–515 nm Blue-Green',
    mode: 'Continuous',
    beamHex: 0x2563eb,
    beamCss: '#2563EB',
    primaryTarget: 'pigment',
    penetrationDepth: 0.35,
    damagedLayers: 'Selective vascular',
    effectType: 'Passes through water; absorbed by melanin & hemoglobin',
    uses: 'Vascular lesions (port-wine naevus), composite curing',
    implantSafe: false,
  },
  {
    id: 'ktp',
    name: 'KTP Laser',
    wavelength: '532 nm Green',
    mode: 'Pulsed',
    beamHex: 0x22c55e,
    beamCss: '#22C55E',
    primaryTarget: 'pigment',
    penetrationDepth: 0.38,
    damagedLayers: 'Selective vascular/pigment',
    effectType: 'Hemoglobin & pigment absorption',
    uses: 'Telangiectasia, tonsillectomy, tattoo removal',
    implantSafe: false,
  },
  {
    id: 'hene',
    name: 'Helium-Neon (Low-Energy)',
    wavelength: '633 nm Red',
    mode: 'Continuous (Low-energy)',
    beamHex: 0xf43f5e,
    beamCss: '#F43F5E',
    primaryTarget: 'aiming',
    penetrationDepth: 0.12,
    damagedLayers: 'Non-destructive biostimulation',
    effectType: 'Photochemical biostimulation (no thermal cutting)',
    uses: 'Aiming beams, pointers, caries detector, wound healing stimulation',
    implantSafe: true,
  },
  {
    id: 'excimer',
    name: 'Excimer Laser',
    wavelength: '190–351 nm UV',
    mode: 'Pulsed',
    beamHex: 0xa855f7,
    beamCss: '#A855F7',
    primaryTarget: 'water',
    penetrationDepth: 0.08,
    damagedLayers: 'Ultra-superficial UV',
    effectType: 'Photoablative UV surface modification',
    uses: 'Dentine hypersensitivity',
    implantSafe: false,
  },
  {
    id: 'electrosurgery',
    name: 'Electrosurgery (Cautery)',
    wavelength: 'RF Electrical Current',
    mode: 'Nonspecific thermal cautery',
    beamHex: 0xfacc15,
    beamCss: '#EAB308',
    primaryTarget: 'nonspecific',
    penetrationDepth: 0.95,
    damagedLayers: 'Minimum 200–400 cell layers',
    effectType: 'Absolutely nonspecific thermal spread & delayed healing',
    uses: 'Conventional cautery comparator (contraindicated near titanium implants/bone)',
    implantSafe: false,
  },
];

interface CryoAgent {
  id: string;
  name: string;
  boilingPoint: string;
  surfaceTemp: string;
  freezeRate: number;
  notes: string;
}

const CRYO_AGENTS: CryoAgent[] = [
  {
    id: 'ln2-spray',
    name: 'Liquid Nitrogen Spray',
    boilingPoint: '-196 °C',
    surfaceTemp: '-196 °C',
    freezeRate: 1.35,
    notes: 'Fastest and deepest freeze; preferred for bone cavity after curettage of OKC or CGCG (protect mucosal flap).',
  },
  {
    id: 'ln2-probe',
    name: 'Liquid Nitrogen Probe',
    boilingPoint: '-196 °C',
    surfaceTemp: '-150 °C',
    freezeRate: 1.15,
    notes: 'Rapid cell injury & necrosis at ~-150 °C contact temperature.',
  },
  {
    id: 'n2o',
    name: 'Nitrous Oxide',
    boilingPoint: '-89 °C',
    surfaceTemp: '-75 °C',
    freezeRate: 0.85,
    notes: 'Commonly available in hospitals; suitable for most oral mucosal applications.',
  },
  {
    id: 'co2',
    name: 'Carbon Dioxide',
    boilingPoint: '-78 °C',
    surfaceTemp: '-50 °C',
    freezeRate: 0.65,
    notes: 'Moderate superficial freezing temperature (-50 °C).',
  },
  {
    id: 'argon',
    name: 'Liquefied Argon Gas',
    boilingPoint: 'Cryo-probe unit',
    surfaceTemp: '-40 °C',
    freezeRate: 0.55,
    notes: 'Modern cryoprobe gas forming an ice ball at -40 °C.',
  },
];

export const Lecture10View: React.FC<Props> = ({ isDark, section = 'all' }) => {
  // 3D Sandbox 1 state
  const [selectedLaserId, setSelectedLaserId] = useState<LaserTypeId>('co2');
  const [beamFocus, setBeamFocus] = useState<'focused' | 'defocused'>('focused');
  const [showImplantZone, setShowImplantZone] = useState(false);

  const selectedLaser = useMemo(
    () => LASERS.find((l) => l.id === selectedLaserId) || LASERS[0],
    [selectedLaserId]
  );

  const laserStateRef = useRef({
    laser: selectedLaser,
    focus: beamFocus,
    showImplant: showImplantZone,
  });
  laserStateRef.current = {
    laser: selectedLaser,
    focus: beamFocus,
    showImplant: showImplantZone,
  };

  // 3D Sandbox 2 state
  const [cryoAgentId, setCryoAgentId] = useState<string>('ln2-probe');
  const [cryoTarget, setCryoTarget] = useState<'hemangioma' | 'nerve' | 'okc'>('hemangioma');
  const [compressed, setCompressed] = useState(true);
  const [cryoPlaying, setCryoPlaying] = useState(true);
  const [cycleStage, setCycleStage] = useState<'freeze' | 'thaw'>('freeze');

  const cryoAgent = useMemo(
    () => CRYO_AGENTS.find((a) => a.id === cryoAgentId) || CRYO_AGENTS[1],
    [cryoAgentId]
  );

  const cryoRef = useRef({
    agent: cryoAgent,
    target: cryoTarget,
    compressed,
    playing: cryoPlaying,
    iceProgress: 0.35,
    phase: 'freeze' as 'freeze' | 'thaw',
  });
  cryoRef.current.agent = cryoAgent;
  cryoRef.current.target = cryoTarget;
  cryoRef.current.compressed = compressed;
  cryoRef.current.playing = cryoPlaying;

  // 2D Sandbox 1 state: Spectrum & Wave Physics
  const [waveMode, setWaveMode] = useState<'laser' | 'bulb'>('laser');
  const [pulseMode, setPulseMode] = useState<'cw' | 'pulsed' | 'qswitched'>('qswitched');
  const [spectrumNm, setSpectrumNm] = useState<number>(2940);

  // 2D Sandbox 2 state: Collateral Cell Damage
  const [compareTool, setCompareTool] = useState<'diode' | 'co2' | 'eryag' | 'cautery'>('diode');

  // 2D Sandbox 3 state: OR Safety & Cryo Protocol
  const [safetyChecks, setSafetyChecks] = useState({
    wetTowels: true,
    eyewear: true,
    sandblasted: false,
    vacuumPlume: false,
  });
  const [lesionProtocol, setLesionProtocol] = useState<'small' | 'benign' | 'premalignant' | 'capillary'>('benign');

  const spectrumMatch = useMemo(() => {
    if (spectrumNm < 400) return 'Excimer UV (190–351 nm): Dentine hypersensitivity';
    if (spectrumNm <= 520) return 'Argon Blue-Green (488–515 nm): Vascular lesions, composite curing';
    if (spectrumNm <= 560) return 'KTP Green (532 nm): Telangiectasia, tattoo removal';
    if (spectrumNm <= 645) return 'He-Ne Red (633 nm): Guiding beam, caries detector, biostimulation';
    if (spectrumNm <= 990) return 'Diode / Dual Diode IR (650–980 nm): Soft tissue ablation & coagulation';
    if (spectrumNm <= 1200) return 'Nd:YAG IR (1,060 nm): Deep pigment & hemoglobin cutting/coagulation';
    if (spectrumNm <= 3200) return 'Erbium IR (2,780–2,940 nm): Hard tissue (enamel, dentine, bone) & peri-implantitis';
    return 'CO₂ Far-IR (10,600 nm): Rapid water-rich soft tissue vaporization & hemostasis';
  }, [spectrumNm]);

  const allSafe =
    safetyChecks.wetTowels &&
    safetyChecks.eyewear &&
    safetyChecks.sandblasted &&
    safetyChecks.vacuumPlume;

  return (
    <div className="space-y-8">
      {(section === 'all' || section === '3d') && (
        <section aria-label="Interactive 3D Sandboxes" className="space-y-6">
          <div className="flex items-baseline justify-between gap-4 border-b border-[#D4D8E2] dark:border-[#1E3368] pb-2">
            <h2 className="font-display text-lg sm:text-xl font-bold text-[#0B1F4D] dark:text-white">
              01. Interactive 3D Anatomical & Surgical Sandboxes
            </h2>
            <span className="text-xs text-[#475569] dark:text-[#94A3B8] font-mono-tabular">
              2 Real-Time WebGL Labs
            </span>
          </div>
          {/* 3D SANDBOX 1 */}
      <ThreeViewport
        title="3D Laser-Tissue Chromophore & Penetration Sandbox"
        subtitle="Switch wavelengths & focus modes across epithelium, blood vessels, bone & titanium"
        isDark={isDark}
        animated={true}
        presets={[
          { id: 'iso', label: 'Surgical Isometric', position: [5.6, 4.2, 6.2], target: [0, 0.2, 0] },
          { id: 'cross', label: 'Cross-Section', position: [0.2, 1.4, 7.6], target: [0, 0.1, 0] },
          { id: 'top', label: 'Surface Crater', position: [0.1, 7.4, 2.2], target: [0, 0, 0] },
        ]}
        legendItems={[
          { color: '#E89B9B', label: 'Oral Epithelium' },
          { color: '#DC2626', label: 'Vascular Lamina Propria (Hemoglobin)' },
          { color: '#E9DEC8', label: 'Alveolar Bone (Hydroxyapatite)' },
          { color: '#94A3B8', label: 'Titanium Implant Fixture' },
          { color: '#1F2937', label: 'Thermal / Carbonization Zone' },
        ]}
        statusReadout={
          <div>
            <div className="font-semibold text-[#1B3A8C] dark:text-[#DFB860]">
              {selectedLaser.name} ({selectedLaser.wavelength}) · {beamFocus === 'focused' ? 'Focused Scalpel' : 'Defocused Vaporization'}
            </div>
            <div className="mt-0.5 text-[11px] opacity-90">
              Damage Zone: {selectedLaser.damagedLayers} · {selectedLaser.effectType}
            </div>
          </div>
        }
        fallbackDescription="3D tissue block showing oral epithelium, blood vessels, hydroxyapatite bone, and titanium implant interaction depth across CO2, Erbium, Nd:YAG, Diode, Argon, and Electrosurgery."
        onBuildScene={({ scene }) => {
          const root = new THREE.Group();
          scene.add(root);
          root.add(createContactShadow(4.8, 0.25));

          const boneTex = createTrabecularBoneTexture();

          // 1. Alveolar bone base (Hydroxyapatite)
          const boneMat = new THREE.MeshStandardMaterial({
            map: boneTex,
            roughness: 0.75,
            metalness: 0.02,
          });
          const boneMesh = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.1, 3.4), boneMat);
          boneMesh.position.set(0, -1.1, 0);
          boneMesh.castShadow = true;
          boneMesh.receiveShadow = true;
          root.add(boneMesh);

          // 2. Lamina propria (Vascular & pigmented submucosa)
          const subMat = new THREE.MeshStandardMaterial({
            color: 0xb93848,
            roughness: 0.45,
            metalness: 0.04,
          });
          const subMesh = new THREE.Mesh(new THREE.BoxGeometry(5.22, 0.65, 3.42), subMat);
          subMesh.position.set(0, -0.22, 0);
          subMesh.receiveShadow = true;
          root.add(subMesh);

          // Embedded blood vessels (3 tubes)
          const vesselMat = new THREE.MeshPhysicalMaterial({
            color: 0x991b1b,
            roughness: 0.25,
            clearcoat: 0.7,
          });
          for (let i = -1; i <= 1; i++) {
            const curve = new THREE.CatmullRomCurve3([
              new THREE.Vector3(-2.5, -0.22, i * 0.85),
              new THREE.Vector3(0, -0.18 + (i === 0 ? 0.06 : 0), i * 0.75),
              new THREE.Vector3(2.5, -0.24, i * 0.85),
            ]);
            const vessel = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.09, 10, false), vesselMat);
            root.add(vessel);
          }

          // Melanin granules cluster
          const melaninGroup = new THREE.Group();
          const melMat = new THREE.MeshStandardMaterial({ color: 0x3b2314, roughness: 0.8 });
          const melGeo = new THREE.SphereGeometry(0.08, 10, 10);
          for (let i = 0; i < 14; i++) {
            const m = new THREE.Mesh(melGeo, melMat);
            m.position.set(-1.1 + (i % 5) * 0.55, 0.08, -0.8 + Math.floor(i / 5) * 0.75);
            melaninGroup.add(m);
          }
          root.add(melaninGroup);

          // 3. Oral Epithelium layer
          const epiMat = new THREE.MeshPhysicalMaterial({
            color: 0xea9a9d,
            roughness: 0.32,
            clearcoat: 0.55,
            clearcoatRoughness: 0.25,
          });
          const epiMesh = new THREE.Mesh(new THREE.BoxGeometry(5.24, 0.44, 3.44), epiMat);
          epiMesh.position.set(0, 0.32, 0);
          epiMesh.castShadow = true;
          epiMesh.receiveShadow = true;
          root.add(epiMesh);

          // 4. Optional Titanium Implant (for Peri-implantitis mode)
          const implantGroup = new THREE.Group();
          const tiMat = new THREE.MeshPhysicalMaterial({
            color: 0x9ca3af,
            metalness: 0.92,
            roughness: 0.22,
            anisotropy: 0.7,
          });
          const tiBody = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.24, 1.9, 24), tiMat);
          tiBody.position.set(0, -0.45, 0);
          implantGroup.add(tiBody);
          for (let t = 0; t < 6; t++) {
            const thread = new THREE.Mesh(new THREE.TorusGeometry(0.31 - t * 0.01, 0.035, 8, 24), tiMat);
            thread.rotation.x = Math.PI / 2;
            thread.position.set(0, 0.1 - t * 0.24, 0);
            implantGroup.add(thread);
          }
          const abutment = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.32, 0.45, 24), tiMat);
          abutment.position.set(0, 0.72, 0);
          implantGroup.add(abutment);
          root.add(implantGroup);

          // 5. Laser Handpiece Assembly (multi-part metallic handpiece)
          const handpiece = new THREE.Group();
          const bodyMat = new THREE.MeshPhysicalMaterial({
            color: 0xd1d5db,
            metalness: 0.88,
            roughness: 0.18,
          });
          const goldRingMat = new THREE.MeshPhysicalMaterial({
            color: 0xc9a24b,
            metalness: 0.9,
            roughness: 0.2,
          });
          const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 1.9, 20), bodyMat);
          grip.position.set(0, 3.1, 0);
          handpiece.add(grip);
          const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.16, 20), goldRingMat);
          collar.position.set(0, 2.25, 0);
          handpiece.add(collar);
          const nozzle = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.65, 20), bodyMat);
          nozzle.rotation.x = Math.PI;
          nozzle.position.set(0, 1.88, 0);
          handpiece.add(nozzle);
          handpiece.rotation.z = -0.18;
          handpiece.position.set(-0.35, 0.45, 0);
          root.add(handpiece);

          // 6. Dynamic Laser Beam & Penetration Zone
          const beamMat = new THREE.MeshBasicMaterial({
            color: 0xf97316,
            transparent: true,
            opacity: 0.78,
          });
          const beamMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.2, 16), beamMat);
          root.add(beamMesh);

          // Thermal/Ablative zone cylinder + glowing ring
          const zoneMat = new THREE.MeshStandardMaterial({
            color: 0x1f2937,
            emissive: 0xf97316,
            emissiveIntensity: 0.45,
            roughness: 0.8,
            transparent: true,
            opacity: 0.85,
          });
          const zoneMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.14, 0.6, 24), zoneMat);
          root.add(zoneMesh);

          // Carbonization / steam particles
          const particleCount = 24;
          const particleGeo = new THREE.SphereGeometry(0.035, 8, 8);
          const particleMat = new THREE.MeshBasicMaterial({ color: 0x111827 });
          const particles = new THREE.InstancedMesh(particleGeo, particleMat, particleCount);
          const dummy = new THREE.Object3D();
          root.add(particles);

          return {
            onFrame: (_dt, elapsed) => {
              const { laser, focus, showImplant } = laserStateRef.current;
              implantGroup.visible = showImplant;

              const isDefocused = focus === 'defocused';
              const topRadius = isDefocused ? 0.14 : 0.04;
              const hitRadius = isDefocused ? 0.44 : 0.12;
              const depth = laser.penetrationDepth * 1.95;

              beamMat.color.setHex(laser.beamHex);
              beamMesh.position.set(0, 1.55 - depth * 0.25, 0);
              beamMesh.scale.set(isDefocused ? 3.2 : 1.0, 1 + depth * 0.35, isDefocused ? 3.2 : 1.0);

              zoneMat.emissive.setHex(laser.beamHex);
              zoneMat.color.setHex(laser.id === 'electrosurgery' ? 0x3f2305 : 0x1e293b);
              zoneMesh.position.set(0, 0.54 - depth * 0.5, 0);
              zoneMesh.scale.set(
                (hitRadius / 0.2) * (1 + Math.sin(elapsed * 5) * 0.04),
                Math.max(0.2, depth),
                (hitRadius / 0.2) * (1 + Math.sin(elapsed * 5) * 0.04)
              );

              // Subtle handpiece sweep
              handpiece.position.x = -0.35 + Math.sin(elapsed * 1.4) * 0.08;
              beamMesh.position.x = Math.sin(elapsed * 1.4) * 0.05;
              zoneMesh.position.x = Math.sin(elapsed * 1.4) * 0.05;

              // Plume / carbonization particles rising
              for (let i = 0; i < particleCount; i++) {
                const phase = (elapsed * 1.2 + i * 0.19) % 1;
                const angle = i * 2.4 + elapsed;
                const r = 0.1 + phase * topRadius * 2.8;
                dummy.position.set(
                  Math.cos(angle) * r,
                  0.58 + phase * 1.45,
                  Math.sin(angle) * r
                );
                const s = (1 - phase) * (laser.id === 'hene' ? 0.2 : 1.0);
                dummy.scale.setScalar(Math.max(0.01, s));
                dummy.updateMatrix();
                particles.setMatrixAt(i, dummy.matrix);
              }
              particles.instanceMatrix.needsUpdate = true;
            },
          };
        }}
        renderControls={() => (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-1.5">
              {LASERS.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => setSelectedLaserId(l.id)}
                  className={`px-2.5 py-1.5 text-xs font-semibold rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                    selectedLaserId === l.id
                      ? 'border-[#C9A24B] bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#061029]'
                      : 'border-[#D4D8E2] dark:border-[#243E7E] bg-[#FAF8F3] dark:bg-[#081536] text-[#0B1F4D] dark:text-[#E2E8F0] hover:border-[#1B3A8C]'
                  }`}
                >
                  {l.name}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-[#E6E8EC] dark:border-[#1B3166]">
              <div>
                <div className="text-xs font-semibold text-[#0B1F4D] dark:text-[#E2E8F0] mb-1.5">
                  Beam Focus Mode
                </div>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => setBeamFocus('focused')}
                    className={`flex-1 px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                      beamFocus === 'focused'
                        ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#061029]'
                        : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#14295E] dark:text-[#CBD5E1]'
                    }`}
                  >
                    Focused (Bloodless Scalpel)
                  </button>
                  <button
                    type="button"
                    onClick={() => setBeamFocus('defocused')}
                    className={`flex-1 px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                      beamFocus === 'defocused'
                        ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#061029]'
                        : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#14295E] dark:text-[#CBD5E1]'
                    }`}
                  >
                    Defocused (Vaporize)
                  </button>
                </div>
              </div>

              <div>
                <div className="text-xs font-semibold text-[#0B1F4D] dark:text-[#E2E8F0] mb-1.5">
                  Peri-Implantitis Target
                </div>
                <button
                  type="button"
                  onClick={() => setShowImplantZone((v) => !v)}
                  className={`w-full px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer border ${
                    showImplantZone
                      ? 'border-[#C9A24B] bg-[#1B3A8C]/10 text-[#1B3A8C] dark:bg-[#C9A24B]/20 dark:text-[#DFB860]'
                      : 'border-[#D4D8E2] dark:border-[#243E7E] text-[#475569] dark:text-[#CBD5E1]'
                  }`}
                >
                  {showImplantZone ? 'Titanium Implant Visible (Click to Hide)' : 'Show Titanium Implant Fixture'}
                </button>
              </div>

              <div className="text-xs text-[#334155] dark:text-[#CBD5E1] space-y-1">
                <div>
                  <span className="font-semibold text-[#0B1F4D] dark:text-white">Clinical Uses: </span>
                  {selectedLaser.uses}
                </div>
                <div>
                  <span className="font-semibold text-[#0B1F4D] dark:text-white">Titanium Implant Safety: </span>
                  <span className={selectedLaser.implantSafe ? 'text-emerald-700 dark:text-emerald-400 font-semibold' : 'text-amber-700 dark:text-amber-400 font-semibold'}>
                    {selectedLaser.implantSafe
                      ? 'Does not disturb titanium surface (Er:YAG / CO2 / Diode)'
                      : 'Not preferred for titanium implant decontamination'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      />

      {/* 3D SANDBOX 2 */}
      <ThreeViewport
        title="3D Cryoprobe Ice-Ball & Cryonecrosis Sandbox"
        subtitle="Test liquid nitrogen, nitrous oxide, CO₂ & argon refrigerants across oral lesions"
        isDark={isDark}
        animated={true}
        presets={[
          { id: 'front', label: 'Clinical View', position: [4.8, 3.6, 5.4], target: [0, 0, 0] },
          { id: 'side', label: 'Ice-Ball Depth', position: [6.2, 1.4, 0.5], target: [0, 0, 0] },
          { id: 'top', label: 'Surface Spread', position: [0.1, 6.8, 1.6], target: [0, 0, 0] },
        ]}
        legendItems={[
          { color: '#60A5FA', label: 'Expanding Ice-Ball Front' },
          { color: '#DC2626', label: 'Vascular Hemangioma / Lesion' },
          { color: '#FACC15', label: 'Trigeminal Nerve Branch' },
          { color: '#E9DEC8', label: 'Curetted Bone Cavity (OKC / CGCG)' },
        ]}
        statusReadout={
          <div>
            <div className="font-semibold text-[#1B3A8C] dark:text-[#DFB860]">
              {cryoAgent.name} · Boiling {cryoAgent.boilingPoint} · Surface {cryoAgent.surfaceTemp}
            </div>
            <div className="mt-0.5 text-[11px]">
              Cycle: {cycleStage === 'freeze' ? 'FREEZING (Probe Adherent — Do Not Pull Away)' : 'RAPID THAW (Release Probe Safely)'}
            </div>
          </div>
        }
        fallbackDescription="3D cryosurgery simulator showing cryoprobe tip contact, ice crystal ball expansion, vascular compression ischemia, nerve freezing, and bone cavity liquid nitrogen spray."
        onBuildScene={({ scene }) => {
          const root = new THREE.Group();
          scene.add(root);
          root.add(createContactShadow(4.2, 0.25));

          // Tissue bed
          const bedMat = new THREE.MeshStandardMaterial({ color: 0xd98a8e, roughness: 0.45 });
          const bedMesh = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.9, 3.2), bedMat);
          bedMesh.position.set(0, -0.75, 0);
          bedMesh.receiveShadow = true;
          root.add(bedMesh);

          // Target 1: Vascular Hemangioma (cluster of lobules)
          const hemGroup = new THREE.Group();
          const hemMat = new THREE.MeshPhysicalMaterial({
            color: 0xb91c1c,
            roughness: 0.25,
            clearcoat: 0.8,
          });
          const hemOffsets: Array<[number, number, number, number]> = [
            [0, -0.22, 0, 0.55],
            [-0.4, -0.26, 0.2, 0.36],
            [0.38, -0.26, -0.18, 0.38],
            [0.15, -0.25, 0.36, 0.3],
          ];
          for (const [x, y, z, r] of hemOffsets) {
            const lob = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 16), hemMat);
            lob.position.set(x, y, z);
            lob.scale.set(1.1, 0.55, 1.1);
            hemGroup.add(lob);
          }
          root.add(hemGroup);

          // Target 2: Trigeminal nerve trunk
          const nerveGroup = new THREE.Group();
          const nerveMat = new THREE.MeshPhysicalMaterial({ color: 0xfacc15, roughness: 0.35, clearcoat: 0.4 });
          const nerveCurve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(-2.1, -0.2, 0.2),
            new THREE.Vector3(-0.7, -0.18, 0.05),
            new THREE.Vector3(0.6, -0.2, -0.05),
            new THREE.Vector3(2.1, -0.22, -0.2),
          ]);
          const nerveTrunk = new THREE.Mesh(new THREE.TubeGeometry(nerveCurve, 32, 0.14, 14, false), nerveMat);
          nerveGroup.add(nerveTrunk);
          root.add(nerveGroup);

          // Target 3: OKC Bone Cavity
          const okcGroup = new THREE.Group();
          const boneRimMat = new THREE.MeshStandardMaterial({
            map: createTrabecularBoneTexture(),
            roughness: 0.72,
          });
          const rim = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.28, 16, 32), boneRimMat);
          rim.rotation.x = Math.PI / 2;
          rim.position.y = -0.22;
          okcGroup.add(rim);
          const gelMat = new THREE.MeshPhysicalMaterial({
            color: 0x38bdf8,
            transparent: true,
            opacity: 0.45,
            roughness: 0.1,
          });
          const gelPool = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.45, 0.18, 24), gelMat);
          gelPool.position.y = -0.28;
          okcGroup.add(gelPool);
          root.add(okcGroup);

          // Cryoprobe Assembly
          const probeGroup = new THREE.Group();
          const steelMat = new THREE.MeshPhysicalMaterial({
            color: 0xcbd5e1,
            metalness: 0.9,
            roughness: 0.18,
          });
          const insulMat = new THREE.MeshStandardMaterial({ color: 0x1b3a8c, roughness: 0.4 });
          const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 1.8, 20), insulMat);
          handle.position.y = 1.65;
          probeGroup.add(handle);
          const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 1.0, 20), steelMat);
          shaft.position.y = 0.55;
          probeGroup.add(shaft);
          const tip = new THREE.Mesh(new THREE.SphereGeometry(0.22, 20, 16), steelMat);
          tip.scale.set(1.2, 0.65, 1.2);
          tip.position.y = 0.08;
          probeGroup.add(tip);
          root.add(probeGroup);

          // Ice-Ball Mesh
          const iceMat = new THREE.MeshPhysicalMaterial({
            color: 0xbae6fd,
            emissive: 0x0284c7,
            emissiveIntensity: 0.2,
            transparent: true,
            opacity: 0.62,
            roughness: 0.15,
            clearcoat: 1.0,
          });
          const iceBall = new THREE.Mesh(new THREE.SphereGeometry(0.95, 28, 22), iceMat);
          iceBall.position.set(0, -0.15, 0);
          root.add(iceBall);

          return {
            onFrame: (dt) => {
              const st = cryoRef.current;
              hemGroup.visible = st.target === 'hemangioma';
              nerveGroup.visible = st.target === 'nerve';
              okcGroup.visible = st.target === 'okc';

              // Probe compression lowers probe into vascular lesion
              const targetY = st.compressed && st.target === 'hemangioma' ? -0.15 : 0.0;
              probeGroup.position.y = THREE.MathUtils.lerp(probeGroup.position.y, targetY, 0.15);

              // Narrow probe visual for nerve
              tip.scale.set(st.target === 'nerve' ? 0.65 : 1.25, 0.65, st.target === 'nerve' ? 0.65 : 1.25);

              if (st.playing && dt > 0) {
                const speed = 0.28 * st.agent.freezeRate * (st.compressed ? 1.25 : 1.0);
                if (st.phase === 'freeze') {
                  st.iceProgress += dt * speed;
                  if (st.iceProgress >= 1) {
                    st.iceProgress = 1;
                    st.phase = 'thaw';
                    setCycleStage('thaw');
                  }
                } else {
                  st.iceProgress -= dt * 0.45;
                  if (st.iceProgress <= 0.15) {
                    st.iceProgress = 0.15;
                    st.phase = 'freeze';
                    setCycleStage('freeze');
                  }
                }
              }

              const scaleFactor = 0.2 + st.iceProgress * (st.agent.freezeRate * 0.72);
              iceBall.scale.set(scaleFactor, scaleFactor * 0.75, scaleFactor);
              iceMat.opacity = 0.25 + st.iceProgress * 0.48;
            },
          };
        }}
        renderControls={() => (
          <div className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div>
                <div className="text-xs font-semibold text-[#0B1F4D] dark:text-[#E2E8F0] mb-1.5">
                  Cryogen / Refrigerant System
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {CRYO_AGENTS.map((ag) => (
                    <button
                      key={ag.id}
                      type="button"
                      onClick={() => setCryoAgentId(ag.id)}
                      className={`px-2.5 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                        cryoAgentId === ag.id
                          ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#061029]'
                          : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#14295E] dark:text-[#CBD5E1]'
                      }`}
                    >
                      {ag.name} ({ag.surfaceTemp})
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-xs font-semibold text-[#0B1F4D] dark:text-[#E2E8F0] mb-1.5">
                  Clinical Target Tissue
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { id: 'hemangioma', label: 'Vascular Hemangioma' },
                    { id: 'nerve', label: 'Trigeminal Nerve' },
                    { id: 'okc', label: 'OKC Bone Cavity + Gel' },
                  ].map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setCryoTarget(t.id as 'hemangioma' | 'nerve' | 'okc')}
                      className={`px-2.5 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                        cryoTarget === t.id
                          ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#061029]'
                          : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#14295E] dark:text-[#CBD5E1]'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-semibold text-[#0B1F4D] dark:text-[#E2E8F0]">
                  Freeze/Thaw & Vascular Compression
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setCryoPlaying((p) => !p)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#061029] cursor-pointer"
                  >
                    {cryoPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    <span>{cryoPlaying ? 'Pause Cycle' : 'Resume Cycle'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setCompressed((c) => !c)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md border cursor-pointer ${
                      compressed
                        ? 'border-[#C9A24B] bg-[#C9A24B]/15 text-[#0B1F4D] dark:text-[#DFB860]'
                        : 'border-[#D4D8E2] dark:border-[#243E7E] text-[#475569] dark:text-[#CBD5E1]'
                    }`}
                  >
                    {compressed ? 'Probe Compressed (↓ Blood Flow)' : 'Light Contact'}
                  </button>
                </div>
                <p className="text-xs text-[#475569] dark:text-[#94A3B8]">{cryoAgent.notes}</p>
              </div>
            </div>
          </div>
        )}
      />
        </section>
      )}

      {(section === 'all' || section === '2d') && (
        <section aria-label="Interactive 2D Labs" className="space-y-6">
          <div className="flex items-baseline justify-between gap-4 border-b border-[#D4D8E2] dark:border-[#1E3368] pb-2">
            <h2 className="font-display text-lg sm:text-xl font-bold text-[#0B1F4D] dark:text-white">
              02. Interactive 2D Visualizers, Timelines & Clinical Decision Labs
            </h2>
            <span className="text-xs text-[#475569] dark:text-[#94A3B8] font-mono-tabular">
              3 Interactive 2D Modules
            </span>
          </div>
          {/* 2D SANDBOX 1: Laser Wave Physics & Electromagnetic Spectrum */}
      <div className="rounded-xl border border-[#D4D8E2] dark:border-[#1E3368] bg-white dark:bg-[#0B1B42] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-medium text-[#1B3A8C] dark:text-[#DFB860]">
              2D Interactive Sandbox 01 · Laser Physics & Spectrum
            </div>
            <h3 className="font-display text-lg font-bold text-[#0B1F4D] dark:text-white">
              Coherent Beam Physics & Therapeutic Wavelength Spectrum
            </h3>
          </div>
          <div className="flex gap-1.5 p-1 rounded-lg bg-[#FAF8F3] dark:bg-[#071330] border border-[#E6E8EC] dark:border-[#1B3166]">
            <button
              type="button"
              onClick={() => setWaveMode('laser')}
              className={`px-3 py-1 text-xs font-semibold rounded-md cursor-pointer ${
                waveMode === 'laser'
                  ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#061029]'
                  : 'text-[#0B1F4D] dark:text-[#CBD5E1]'
              }`}
            >
              60 W Laser Beam
            </button>
            <button
              type="button"
              onClick={() => setWaveMode('bulb')}
              className={`px-3 py-1 text-xs font-semibold rounded-md cursor-pointer ${
                waveMode === 'bulb'
                  ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#061029]'
                  : 'text-[#0B1F4D] dark:text-[#CBD5E1]'
              }`}
            >
              60 W Ordinary Light Bulb
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-center">
          {/* SVG Wave Interference Visualizer */}
          <div className="rounded-lg border border-[#E6E8EC] dark:border-[#1B3166] bg-[#FAF8F3] dark:bg-[#071330] p-4">
            <svg viewBox="0 0 420 150" className="w-full h-36" role="img" aria-label="Wave coherence comparison">
              <text x="12" y="18" className="fill-[#0B1F4D] dark:fill-[#E2E8F0] text-[11px] font-semibold">
                {waveMode === 'laser'
                  ? 'Coherent (in-phase), Monochromatic, Unidirectional — Zero Interference Loss'
                  : 'Random Phases, Mixed Wavelengths, Divergent — Energy Lost by Interference'}
              </text>
              {waveMode === 'laser' ? (
                <>
                  {[48, 75, 102].map((yPos) => (
                    <path
                      key={yPos}
                      d={`M 20 ${yPos} Q 45 ${yPos - 14}, 70 ${yPos} T 120 ${yPos} T 170 ${yPos} T 220 ${yPos} T 270 ${yPos} T 320 ${yPos} T 370 ${yPos}`}
                      fill="none"
                      stroke="#1B3A8C"
                      strokeWidth="2.8"
                    />
                  ))}
                  <line x1="376" y1="35" x2="376" y2="120" stroke="#C9A24B" strokeWidth="4" />
                  <text x="275" y="138" className="fill-[#1B3A8C] dark:fill-[#DFB860] text-[10px] font-semibold">
                    Cuts tissue / metal at 60 W
                  </text>
                </>
              ) : (
                <>
                  <path
                    d="M 20 75 Q 50 38, 95 62 T 210 34 T 350 22"
                    fill="none"
                    stroke="#EF4444"
                    strokeWidth="2"
                    strokeDasharray="4 3"
                  />
                  <path
                    d="M 20 75 Q 65 110, 120 82 T 240 118 T 360 130"
                    fill="none"
                    stroke="#22C55E"
                    strokeWidth="2"
                  />
                  <path
                    d="M 20 75 Q 40 60, 80 88 T 185 68 T 335 84"
                    fill="none"
                    stroke="#3B82F6"
                    strokeWidth="2"
                  />
                  <text x="220" y="140" className="fill-[#64748B] text-[10px] font-semibold">
                    Diffuse light & heat only at 60 W
                  </text>
                </>
              )}
            </svg>
          </div>

          {/* Pulse Duration & Wavelength Slider */}
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="text-[#0B1F4D] dark:text-[#E2E8F0]">Wavelength Explorer</span>
                <span className="font-mono-tabular text-[#1B3A8C] dark:text-[#DFB860]">
                  {spectrumNm} nm
                </span>
              </div>
              <input
                type="range"
                min={190}
                max={10600}
                step={10}
                value={spectrumNm}
                onChange={(e) => setSpectrumNm(Number(e.target.value))}
                className="pd-slider w-full"
                aria-label="Laser wavelength in nanometers"
              />
              <div className="mt-1.5 flex justify-between text-[11px] font-mono-tabular text-[#475569] dark:text-[#94A3B8]">
                <span>190 nm UV</span>
                <span>532 nm Green</span>
                <span>2,940 nm Er:YAG</span>
                <span>10,600 nm CO₂</span>
              </div>
              <div className="mt-2 rounded-md border border-[#E6E8EC] dark:border-[#1B3166] bg-[#FAF8F3] dark:bg-[#071330] px-3 py-2 text-xs text-[#0B1F4D] dark:text-[#E2E8F0]">
                {spectrumMatch}
              </div>
            </div>

            <div>
              <div className="text-xs font-semibold text-[#0B1F4D] dark:text-[#E2E8F0] mb-1.5">
                Output Wave Emission Mode
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { id: 'cw', label: 'Continuous Wave' },
                  { id: 'pulsed', label: 'Pulsed (≤ 0.1 s)' },
                  { id: 'qswitched', label: 'Q-Switched (< 1 µs)' },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setPulseMode(m.id as 'cw' | 'pulsed' | 'qswitched')}
                    className={`px-2 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                      pulseMode === m.id
                        ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#061029]'
                        : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#14295E] dark:text-[#CBD5E1]'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
              <p className="mt-1.5 text-xs text-[#475569] dark:text-[#94A3B8]">
                {pulseMode === 'qswitched'
                  ? 'Q-switched lasers produce pulses < 1 µs, delivering very high peak energy without generating excessive heat.'
                  : pulseMode === 'pulsed'
                    ? 'Pulsed mode limits thermal buildup with pulse durations of 0.1 second or less.'
                    : 'Continuous wave maintains steady uninterrupted output energy.'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 2D SANDBOX 2: Electrosurgery vs Laser Cell-Layer Damage */}
      <div className="rounded-xl border border-[#D4D8E2] dark:border-[#1E3368] bg-white dark:bg-[#0B1B42] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-medium text-[#1B3A8C] dark:text-[#DFB860]">
              2D Interactive Sandbox 02 · Histology & Peri-Implantitis Comparator
            </div>
            <h3 className="font-display text-lg font-bold text-[#0B1F4D] dark:text-white">
              Collateral Cell-Layer Damage: Laser Specificity vs. Electrosurgery
            </h3>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'diode', label: 'Diode (2–5 layers)' },
              { id: 'co2', label: 'CO₂ (Shallow water)' },
              { id: 'eryag', label: 'Er:YAG (HA + Water)' },
              { id: 'cautery', label: 'Electrosurgery (200–400)' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setCompareTool(t.id as 'diode' | 'co2' | 'eryag' | 'cautery')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                  compareTool === t.id
                    ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#061029]'
                    : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#14295E] dark:text-[#CBD5E1]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-center">
          <div className="rounded-lg border border-[#E6E8EC] dark:border-[#1B3166] bg-[#FAF8F3] dark:bg-[#071330] p-4">
            <div className="text-xs font-semibold text-[#0B1F4D] dark:text-white mb-2">
              Lateral Thermal Damage Zone (Cell Layers)
            </div>
            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span>Selected Modality Collateral Spread</span>
                  <span className="font-mono-tabular font-bold">
                    {compareTool === 'cautery' ? '200–400 cell layers' : '2–5 cell layers'}
                  </span>
                </div>
                <div className="h-5 rounded-md bg-[#E6E8EC] dark:bg-[#13295E] overflow-hidden">
                  <div
                    className={`h-full transition-all duration-300 ${
                      compareTool === 'cautery' ? 'bg-rose-600 w-full' : 'bg-emerald-600 w-[4%]'
                    }`}
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2 pt-2 text-center text-xs">
                <div className="rounded border border-[#D4D8E2] dark:border-[#1E3368] p-2">
                  <div className="text-[11px] text-[#475569] dark:text-[#94A3B8]">Specificity</div>
                  <div className="font-semibold mt-0.5">
                    {compareTool === 'cautery' ? 'Nonspecific' : 'Chromophore-Specific'}
                  </div>
                </div>
                <div className="rounded border border-[#D4D8E2] dark:border-[#1E3368] p-2">
                  <div className="text-[11px] text-[#475569] dark:text-[#94A3B8]">Healing Speed</div>
                  <div className="font-semibold mt-0.5">
                    {compareTool === 'cautery' ? 'Slower / Scarring' : 'Faster Healing'}
                  </div>
                </div>
                <div className="rounded border border-[#D4D8E2] dark:border-[#1E3368] p-2">
                  <div className="text-[11px] text-[#475569] dark:text-[#94A3B8]">Titanium Surface</div>
                  <div className="font-semibold mt-0.5">
                    {compareTool === 'cautery' ? 'Thermal Arc Risk' : 'Preserved (Safe)'}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="text-sm text-[#334155] dark:text-[#CBD5E1] space-y-2 leading-relaxed">
            <p>
              <strong className="text-[#0B1F4D] dark:text-white">Peri-Implantitis Note:</strong> Er:YAG, CO₂, and Diode lasers eliminate bacteria on titanium dental implants without disturbing the titanium surface.
            </p>
            <p className="text-xs text-[#475569] dark:text-[#94A3B8]">
              Clinical takeaway from lecture: Combining bone graft and implant decontamination is more favorable for peri-implantitis than nonsurgical decontamination alone.
            </p>
          </div>
        </div>
      </div>

      {/* 2D SANDBOX 3: OR Safety & Cryo Protocol */}
      <div className="rounded-xl border border-[#D4D8E2] dark:border-[#1E3368] bg-white dark:bg-[#0B1B42] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-medium text-[#1B3A8C] dark:text-[#DFB860]">
              2D Interactive Sandbox 03 · Safety & Protocol Planner
            </div>
            <h3 className="font-display text-lg font-bold text-[#0B1F4D] dark:text-white">
              OR Laser Hazard Checklist & Cryosurgery Freeze-Thaw Protocol
            </h3>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* OR Safety Checklist */}
          <div className="rounded-lg border border-[#E6E8EC] dark:border-[#1B3166] bg-[#FAF8F3] dark:bg-[#071330] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#0B1F4D] dark:text-white">
                Pre-Activation Laser Safety Verification
              </span>
              <span
                className={`inline-flex items-center gap-1 text-xs font-semibold ${
                  allSafe ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-400'
                }`}
              >
                {allSafe ? <ShieldCheck className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
                {allSafe ? 'OR Cleared' : 'Hazards Present'}
              </span>
            </div>

            <div className="space-y-2 text-xs">
              {[
                {
                  key: 'wetTowels' as const,
                  label: 'Wet towels protecting GA endotracheal tube, teeth & lips (prevents fatal airway ignition)',
                },
                {
                  key: 'eyewear' as const,
                  label: 'Wavelength-specific protective eyewear worn by all OR personnel (cornea/lens/retina shield)',
                },
                {
                  key: 'sandblasted' as const,
                  label: 'Non-reflective sandblasted instruments (prevents beam reflection off shiny metal)',
                },
                {
                  key: 'vacuumPlume' as const,
                  label: 'High-vacuum smoke plume evacuator active (face mask alone fails against HPV & toxic aerosols)',
                },
              ].map((item) => (
                <label
                  key={item.key}
                  className="flex items-start gap-2.5 p-2 rounded-md border border-[#D4D8E2] dark:border-[#1E3368] bg-white dark:bg-[#0B1B42] cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={safetyChecks[item.key]}
                    onChange={(e) =>
                      setSafetyChecks((prev) => ({ ...prev, [item.key]: e.target.checked }))
                    }
                    className="mt-0.5 accent-[#1B3A8C]"
                  />
                  <span className="text-[#0B1F4D] dark:text-[#E2E8F0]">{item.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Cryosurgery Protocol Builder */}
          <div className="rounded-lg border border-[#E6E8EC] dark:border-[#1B3166] bg-[#FAF8F3] dark:bg-[#071330] p-4 space-y-3">
            <div className="text-xs font-bold text-[#0B1F4D] dark:text-white">
              Cryosurgery Freeze/Thaw Protocol Selector
            </div>
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'small', label: 'Small Lesion' },
                { id: 'benign', label: 'Benign Mucosal' },
                { id: 'capillary', label: 'Skin Capillary Hemangioma' },
                { id: 'premalignant', label: 'Premalignant (Caution)' },
              ].map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setLesionProtocol(p.id as typeof lesionProtocol)}
                  className={`px-2.5 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                    lesionProtocol === p.id
                      ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#061029]'
                      : 'bg-white dark:bg-[#0B1B42] text-[#0B1F4D] dark:text-[#CBD5E1] border border-[#D4D8E2] dark:border-[#243E7E]'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div className="rounded-md border border-[#D4D8E2] dark:border-[#1E3368] bg-white dark:bg-[#0B1B42] p-3 text-xs space-y-1.5">
              {lesionProtocol === 'small' && (
                <>
                  <div className="font-bold text-[#1B3A8C] dark:text-[#DFB860]">Protocol: 20–30 second freeze/thaw cycle</div>
                  <p>Adequate for small benign surface lesions (viral warts, small papillomas). Rapid thaw before releasing probe.</p>
                </>
              )}
              {lesionProtocol === 'benign' && (
                <>
                  <div className="font-bold text-[#1B3A8C] dark:text-[#DFB860]">Protocol: 1–2 minute freeze/thaw cycle</div>
                  <p>Hold probe firmly until ice ball forms (~1 min), rapid thaw, then 1–2 repeat applications after 1 min.</p>
                </>
              )}
              {lesionProtocol === 'capillary' && (
                <>
                  <div className="font-bold text-[#1B3A8C] dark:text-[#DFB860]">Protocol: Multiple short 10-second freezes at fortnightly intervals</div>
                  <p>Used for capillary hemangioma of the skin to minimize hypertrophic scarring and pigment loss.</p>
                </>
              )}
              {lesionProtocol === 'premalignant' && (
                <>
                  <div className="font-bold text-amber-700 dark:text-amber-400">
                    Lecture Protocol Note (3 × 2-min cycles) + Clinical Warning
                  </div>
                  <p>
                    Although 3 × 2-min cycles are described historically, the lecture explicitly warns that dysplastic changes and tumor growth can be potentiated and no specimen remains for histopathology—excision/laser biopsy is preferred for premalignant/malignant lesions.
                  </p>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
        </section>
      )}
    </div>
  );
};
