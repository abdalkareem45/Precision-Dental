import { useCallback, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { SandboxShell } from '../../components/SandboxShell';
import { ThreeViewport, type ThreeSceneContext } from '../../components/ThreeViewport';
import { createDentalMaterialSet, disposeObject3D } from '../../three/dentalMaterials';
import type { ThreeCameraPreset } from '../../types/lecture';

/* ============================================================================
 * 3D SANDBOX 1: NATURAL TOOTH vs TITANIUM IMPLANT MUCOSA INTERFACE 3D
 * ==========================================================================*/
function ToothVsImplant3D() {
  const [explode, setExplode] = useState(0.2);
  const [probingForceN, setProbingForceN] = useState(0.2);
  const [kmWidthMm, setKmWidthMm] = useState(2.5);

  const stateRef = useRef({ explode, probingForceN, kmWidthMm });
  stateRef.current = { explode, probingForceN, kmWidthMm };

  const cameraPresets: ThreeCameraPreset[] = useMemo(
    () => [
      { id: 'split', label: 'Split Comparison', position: [0, 2.0, 5.8], target: [0, 0.2, 0] },
      { id: 'tooth', label: 'Natural Tooth (2 mm BW)', position: [-2.6, 1.8, 3.8], target: [-1.4, 0.2, 0] },
      { id: 'implant', label: 'Implant (3–4 mm BW)', position: [2.6, 1.8, 3.8], target: [1.4, 0.2, 0] },
    ],
    [],
  );

  const setupScene = useCallback((ctx: ThreeSceneContext) => {
    const mats = createDentalMaterialSet(ctx.renderer, ctx.isSoftwareGl);
    const root = new THREE.Group();
    ctx.scene.add(root);

    // LEFT (-1.45): NATURAL TOOTH
    const toothGroup = new THREE.Group();
    toothGroup.position.set(-1.45, 0, 0);
    const tRoot = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.22, 1.8, 24), mats.cementum);
    tRoot.position.y = -0.35;
    const tCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.46, 1.05, 24), mats.enamel);
    tCrown.position.y = 1.05;
    const tBone = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.2, 1.6), mats.bone);
    tBone.position.y = -0.95;

    // Perpendicular Sharpey's collagen fibers (tooth)
    const perpFibers = new THREE.Group();
    for (let i = 0; i < 6; i += 1) {
      const f = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.45, 8), mats.pdlFiber);
      f.rotation.z = Math.PI / 2;
      f.position.set(0.55, -0.25 + i * 0.14, 0.25);
      perpFibers.add(f);
    }

    const tGingivaMat = mats.gingiva.clone();
    tGingivaMat.transparent = true;
    tGingivaMat.opacity = 0.72;
    const tGingiva = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.9, 1.5), tGingivaMat);
    tGingiva.position.set(0.18 + 0.2 * 0.7, 0.15, 0);
    toothGroup.add(tRoot, tCrown, tBone, perpFibers, tGingiva);
    root.add(toothGroup);

    // RIGHT (+1.45): TITANIUM IMPLANT
    const implantGroup = new THREE.Group();
    implantGroup.position.set(1.45, 0, 0);

    // Threaded titanium fixture + abutment + crown
    const fixture = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.32, 1.65, 24), mats.titanium);
    fixture.position.y = -0.45;
    const abutment = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.38, 0.65, 24), mats.titanium);
    abutment.position.y = 0.7;
    const iCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.46, 0.9, 24), mats.enamel);
    iCrown.position.y = 1.45;
    const iBone = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.1, 1.6), mats.bone);
    iBone.position.y = -1.0;

    // Parallel collagen fibers (running parallel to implant surface)
    const parallelFibers = new THREE.Group();
    for (let i = 0; i < 6; i += 1) {
      const f = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.75, 8), mats.pdlFiber);
      f.position.set(-0.52 + (i % 2) * -0.08, 0.05, -0.3 + i * 0.12);
      parallelFibers.add(f);
    }

    const iMucosaMat = mats.gingiva.clone();
    iMucosaMat.transparent = true;
    iMucosaMat.opacity = 0.72;
    const iMucosa = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.15, 1.5), iMucosaMat);
    iMucosa.position.set(-0.18 - 0.2 * 0.7, 0.18, 0);

    // Periodontal probe testing PIE seal resistance
    const probe = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.018, 1.25, 12), mats.stainlessSteel);
    probe.position.set(-0.46, 0.95, 0.32);
    probe.rotation.z = -0.15;

    implantGroup.add(fixture, abutment, iCrown, iBone, parallelFibers, iMucosa, probe);
    root.add(implantGroup);

    return {
      update: (dt: number) => {
        const { explode: exp, probingForceN: force, kmWidthMm: km } = stateRef.current;

        tGingiva.position.x = THREE.MathUtils.damp(tGingiva.position.x, 0.18 + exp * 0.7, 7, dt);
        iMucosa.position.x = THREE.MathUtils.damp(iMucosa.position.x, -0.18 - exp * 0.7, 7, dt);

        // Excessive probing force (>0.25 N) penetrates deeper into weaker PIE seal
        const probeY = force > 0.25 ? 0.52 : 0.95;
        probe.position.y = THREE.MathUtils.damp(probe.position.y, probeY, 8, dt);

        // Keratinized mucosa thickness visual tint (<2mm movable mucosa vs >=2mm firm pink collar)
        iMucosaMat.color.setHex(km >= 2 ? 0xe48b98 : 0xd94662);
      },
      dispose: () => {
        disposeObject3D(root);
        mats.dispose();
        ctx.scene.remove(root);
      },
    };
  }, []);

  return (
    <ThreeViewport
      title="Natural Tooth vs. Dental Implant Soft-Tissue Seal 3D"
      ariaDescription="Side-by-side 3D comparison of natural tooth (perpendicular Sharpey's fibers, 2 mm biological width, strong JE seal) versus dental implant (parallel collagen fibers, 3–4 mm biological width, weaker PIE seal requiring probing force <= 0.25 N and >= 2 mm keratinized mucosa)."
      cameraPresets={cameraPresets}
      statusReadout={`Probing: ${probingForceN.toFixed(2)} N ${probingForceN <= 0.25 ? '(Safe ≤0.25 N)' : '(EXCESSIVE — Penetrates PIE!)'} · KM: ${kmWidthMm.toFixed(1)} mm`}
      legendItems={[
        { label: 'Tooth / Crown', colorHex: '#FBF9F2' },
        { label: 'Titanium', colorHex: '#B6BECA' },
        { label: 'Collagen Fibers', colorHex: '#D96B78' },
      ]}
      setupScene={setupScene}
      controlsContent={
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div>
            <label htmlFor="l5-probe" className="flex justify-between text-[#CBD5E1] font-medium mb-1">
              <span>Probing Force (Max 0.25 N)</span>
              <span className="font-mono tabular-nums text-[#E6C775]">{probingForceN.toFixed(2)} N</span>
            </label>
            <input
              id="l5-probe"
              type="range"
              min={0.1}
              max={0.5}
              step={0.05}
              value={probingForceN}
              onChange={(e) => setProbingForceN(Number(e.target.value))}
              className="pd-slider w-full"
            />
          </div>

          <div>
            <label htmlFor="l5-km" className="flex justify-between text-[#CBD5E1] font-medium mb-1">
              <span>Keratinized Mucosa (EFP ≥2 mm)</span>
              <span className="font-mono tabular-nums text-[#E6C775]">{kmWidthMm.toFixed(1)} mm</span>
            </label>
            <input
              id="l5-km"
              type="range"
              min={0.5}
              max={4.0}
              step={0.5}
              value={kmWidthMm}
              onChange={(e) => setKmWidthMm(Number(e.target.value))}
              className="pd-slider w-full"
            />
          </div>

          <div>
            <label htmlFor="l5-exp" className="flex justify-between text-[#CBD5E1] font-medium mb-1">
              <span>Explode Soft Tissue</span>
              <span className="font-mono tabular-nums text-[#E6C775]">{Math.round(explode * 100)}%</span>
            </label>
            <input
              id="l5-exp"
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={explode}
              onChange={(e) => setExplode(Number(e.target.value))}
              className="pd-slider w-full"
            />
          </div>
        </div>
      }
    />
  );
}

/* ============================================================================
 * 3D SANDBOX 2: MICRO-GAP BONE RESORPTION & OCCLUSAL OVERLOAD 3D
 * ==========================================================================*/
function MicroGapAndOverload3D() {
  const [stage, setStage] = useState<'placement' | 'resorption' | 'overload'>('resorption');

  const stateRef = useRef({ stage });
  stateRef.current = { stage };

  const cameraPresets: ThreeCameraPreset[] = useMemo(
    () => [
      { id: 'junction', label: 'Abutment–Fixture Micro-Gap', position: [2.8, 1.6, 3.6], target: [0, 0.2, 0] },
      { id: 'crest', label: 'Marginal Bone Level', position: [3.6, 0.7, 2.0], target: [0, -0.2, 0] },
    ],
    [],
  );

  const setupScene = useCallback((ctx: ThreeSceneContext) => {
    const mats = createDentalMaterialSet(ctx.renderer, ctx.isSoftwareGl);
    const root = new THREE.Group();
    ctx.scene.add(root);

    const fixture = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.36, 1.7, 28), mats.titanium);
    fixture.position.y = -0.65;
    const abutment = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.85, 28), mats.titanium);
    abutment.position.y = 0.66;
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.46, 0.85, 28), mats.enamel);
    crown.position.y = 1.48;

    // Micro-gap indicator ring at fixture-abutment junction (y = 0.22)
    const gapMat = new THREE.MeshStandardMaterial({
      color: 0xf43f5e,
      emissive: 0xbe123c,
      emissiveIntensity: 0.65,
    });
    const gapRing = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.032, 12, 32), gapMat);
    gapRing.rotation.x = Math.PI / 2;
    gapRing.position.y = 0.22;

    const boneCollar = new THREE.Mesh(
      new THREE.CylinderGeometry(1.35, 1.45, 1.35, 28, 1, false, 0, Math.PI * 1.4),
      mats.bone,
    );
    boneCollar.position.y = -0.82;

    root.add(fixture, abutment, crown, gapRing, boneCollar);

    return {
      update: (dt: number, elapsed: number) => {
        const s = stateRef.current.stage;
        const targetBoneY = s === 'placement' ? -0.45 : s === 'resorption' ? -0.82 : -1.05;
        boneCollar.position.y = THREE.MathUtils.damp(boneCollar.position.y, targetBoneY, 7, dt);

        gapRing.visible = s !== 'placement';
        gapMat.emissiveIntensity = s === 'overload' ? 0.95 + 0.35 * Math.sin(elapsed * 7) : 0.55;
      },
      dispose: () => {
        disposeObject3D(root);
        mats.dispose();
        ctx.scene.remove(root);
      },
    };
  }, []);

  const stageText = {
    placement: 'Fig. 3(a) · Implant placed flush with surrounding alveolar bone crest.',
    resorption: 'Fig. 3(b–c) · Bone resorbs near micro-gap, creating space for PIE & CT biological width.',
    overload: 'Occlusal Overload · Rigid implant cannot intrude → microstrains, microfractures & bone loss.',
  }[stage];

  return (
    <ThreeViewport
      title="Micro-Gap Bone Remodeling & Overload 3D Model"
      ariaDescription="3D implant fixture, abutment, and alveolar bone crest demonstrating Fig. 3 micro-gap vertical bone resorption to establish biological width, plus rigid occlusal overload microstrain without a periodontal ligament."
      cameraPresets={cameraPresets}
      statusReadout={stageText}
      legendItems={[
        { label: 'Fixture & Abutment', colorHex: '#B6BECA' },
        { label: 'Micro-Gap / Stress', colorHex: '#F43F5E' },
        { label: 'Alveolar Bone', colorHex: '#E9DEC4' },
      ]}
      setupScene={setupScene}
      controlsContent={
        <div className="flex flex-wrap gap-2 text-xs">
          {(
            [
              ['placement', 'a. Initial Flush Placement'],
              ['resorption', 'b–c. Micro-Gap Bone Resorption'],
              ['overload', 'Occlusal Overload Microstrain'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setStage(id)}
              className={`px-3 py-1.5 rounded-md font-semibold transition-colors ${
                stage === id ? 'bg-[#C9A24B] text-[#0B1F4D]' : 'bg-white/10 text-[#E6E8EC] hover:bg-white/20'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      }
    />
  );
}

/* ============================================================================
 * 2D SANDBOX 1: ELECTRON MICROSCOPY BASAL COMPLEX & LAMININ-322 EXPLORER
 * ==========================================================================*/
function BasalComplexEM2D() {
  const [surface, setSurface] = useState<'tooth' | 'implant'>('tooth');

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 bg-[#FAF8F3] border border-[#E6E8EC] rounded-xl p-4 space-y-3">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setSurface('tooth')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
              surface === 'tooth' ? 'bg-[#1B3A8C] text-white' : 'bg-white border border-[#D8DDE6] text-[#0B1F4D]'
            }`}
          >
            Natural Tooth (JE–Enamel)
          </button>
          <button
            type="button"
            onClick={() => setSurface('implant')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
              surface === 'implant' ? 'bg-[#1B3A8C] text-white' : 'bg-white border border-[#D8DDE6] text-[#0B1F4D]'
            }`}
          >
            Titanium Implant (PIE–Ti)
          </button>
        </div>

        <svg viewBox="0 0 540 220" className="w-full h-auto bg-white rounded-lg border border-[#E6E8EC]">
          {/* Enamel or Titanium block */}
          <rect
            x="30"
            y="20"
            width="105"
            height="180"
            rx="4"
            fill={surface === 'tooth' ? '#FEF9C3' : '#CBD5E1'}
            stroke="#0B1F4D"
            strokeWidth="1.5"
          />
          <text x="82" y="114" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0B1F4D">
            {surface === 'tooth' ? 'Enamel' : 'Titanium'}
          </text>

          {/* IBL: Lamina Densa & Lamina Lucida */}
          <rect
            x="135"
            y={surface === 'tooth' ? 25 : 120}
            width="16"
            height={surface === 'tooth' ? 170 : 75}
            fill="#C9A24B"
          />
          <rect
            x="151"
            y={surface === 'tooth' ? 25 : 120}
            width="14"
            height={surface === 'tooth' ? 170 : 75}
            fill="#E0F2FE"
          />

          {/* Hemidesmosomes */}
          {(surface === 'tooth' ? [45, 75, 105, 135, 165] : [138, 165, 185]).map((y) => (
            <circle key={y} cx="172" cy={y} r="6.5" fill="#1B3A8C" />
          ))}

          {/* Epithelial cell layer */}
          <rect x="180" y="25" width="160" height="170" rx="6" fill="#FBCFE8" stroke="#BE185D" strokeWidth="1.2" />
          <text x="260" y="105" textAnchor="middle" fontSize="12" fontWeight="700" fill="#831843">
            {surface === 'tooth' ? 'JE Cells (3–4+ layers)' : 'PIE Cells (3–4 layers)'}
          </text>
          <text x="260" y="124" textAnchor="middle" fontSize="10" fill="#9D174D">
            {surface === 'tooth' ? 'Dual-layer Ln-322 throughout' : 'Ln-322 scarcely expressed coronally'}
          </text>

          <text x="435" y="55" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0B1F4D">
            IBL Components:
          </text>
          <text x="435" y="75" textAnchor="middle" fontSize="10" fill="#475569">• Lamina Lucida (LL)</text>
          <text x="435" y="92" textAnchor="middle" fontSize="10" fill="#475569">• Lamina Densa (LD)</text>
          <text x="435" y="109" textAnchor="middle" fontSize="10" fill="#475569">• Type IV Collagen &amp; Fibronectin</text>
          <text x="435" y="126" textAnchor="middle" fontSize="10" fill="#475569">• Laminin-322 Adhesive Layer</text>
        </svg>
      </div>

      <div className="lg:col-span-5 rounded-xl border border-[#E6E8EC] bg-white p-4 space-y-3 text-xs sm:text-sm text-[#374151]">
        <h4 className="font-bold text-[#0B1F4D]">
          {surface === 'tooth' ? 'Strong JE–Enamel Attachment' : 'Weaker Apical PIE–Titanium Seal'}
        </h4>
        <p className="leading-relaxed">
          {surface === 'tooth'
            ? 'In natural teeth, hemidesmosomes and the internal basement lamina (LL & LD) are present throughout the entire JE–tooth interface, giving strong resistance to probing.'
            : 'In dental implants, hemidesmosomes and IBL form predominantly in the lower (apical) region of the PIE–titanium interface. Lower electrostatic/ion adhesion reduces sealing capacity and probing resistance.'}
        </p>
      </div>
    </div>
  );
}

/* ============================================================================
 * 2D SANDBOX 2: COLLAGEN FIBER ORIENTATION & BLOOD SUPPLY MAP (FIG. 4)
 * ==========================================================================*/
function FibersAndVessels2D() {
  const [mode, setMode] = useState<'fibers' | 'vessels'>('fibers');

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setMode('fibers')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
            mode === 'fibers' ? 'bg-[#1B3A8C] text-white' : 'bg-[#FAF8F3] border border-[#D8DDE6] text-[#0B1F4D]'
          }`}
        >
          Collagen Fiber Orientation
        </button>
        <button
          type="button"
          onClick={() => setMode('vessels')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
            mode === 'vessels' ? 'bg-[#1B3A8C] text-white' : 'bg-[#FAF8F3] border border-[#D8DDE6] text-[#0B1F4D]'
          }`}
        >
          Vascular & Nutrient Supply
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        <div className="rounded-xl border border-[#E6E8EC] bg-white p-4">
          <div className="font-bold text-[#1B3A8C] mb-1">Natural Tooth</div>
          {mode === 'fibers' ? (
            <p className="text-[#374151] leading-relaxed">
              <strong>Perpendicular Sharpey’s Fibers:</strong> Insert directly into root cementum, providing a robust physical barrier against bacterial invasion.
            </p>
          ) : (
            <p className="text-[#374151] leading-relaxed">
              <strong>Rich Multi-Source Blood Supply:</strong> Vessels run through the periodontal ligament, periosteum, and gingival connective tissue.
            </p>
          )}
        </div>

        <div className="rounded-xl border border-[#E6E8EC] bg-[#FAF8F3] p-4">
          <div className="font-bold text-[#0B1F4D] mb-1">Dental Implant</div>
          {mode === 'fibers' ? (
            <p className="text-[#374151] leading-relaxed">
              <strong>Parallel Fiber Cuff (Weak Seal):</strong> Absence of cementum and PDL forces collagen fibers to extend from bone and run parallel to the implant surface, accelerating horizontal recession.
            </p>
          ) : (
            <p className="text-[#374151] leading-relaxed">
              <strong>Limited Bone-Dependent Supply:</strong> Lacks PDL vascular plexus; peri-implant mucosa relies solely on connective tissue vessels and underlying alveolar bone.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 2D SANDBOX 3: PROBING FORCE & KERATINIZED MUCOSA RISK SIMULATOR
 * ==========================================================================*/
function ProbingAndKm2D() {
  const [force, setForce] = useState(0.22);
  const [km, setKm] = useState(2.0);
  const [graft, setGraft] = useState<'auto' | 'xeno'>('auto');

  const safeForce = force <= 0.25;
  const sufficientKm = km >= 2.0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-6 space-y-4">
        <div className="rounded-xl border border-[#E6E8EC] bg-white p-4 space-y-3 text-xs">
          <div className="flex justify-between font-semibold text-[#0B1F4D]">
            <label htmlFor="km-force">Implant Probing Force</label>
            <span className="font-mono tabular-nums">{force.toFixed(2)} N</span>
          </div>
          <input
            id="km-force"
            type="range"
            min={0.1}
            max={0.5}
            step={0.05}
            value={force}
            onChange={(e) => setForce(Number(e.target.value))}
            className="pd-slider w-full"
          />
          <div className={`rounded-lg px-3 py-2 border ${safeForce ? 'bg-emerald-50 border-emerald-400 text-emerald-950' : 'bg-rose-50 border-rose-400 text-rose-950'}`}>
            {safeForce
              ? 'Within safe threshold (≤ 0.25 N): minimizes disruption of delicate PIE seal.'
              : 'Exceeds 0.25 N: high risk of probe penetrating apical PIE into connective tissue.'}
          </div>
        </div>

        <div className="rounded-xl border border-[#E6E8EC] bg-white p-4 space-y-3 text-xs">
          <div className="flex justify-between font-semibold text-[#0B1F4D]">
            <label htmlFor="km-width">Keratinized Mucosa Width (2023 EFP S3)</label>
            <span className="font-mono tabular-nums">{km.toFixed(1)} mm</span>
          </div>
          <input
            id="km-width"
            type="range"
            min={0}
            max={4}
            step={0.5}
            value={km}
            onChange={(e) => setKm(Number(e.target.value))}
            className="pd-slider w-full"
          />
          <div className={`rounded-lg px-3 py-2 border ${sufficientKm ? 'bg-emerald-50 border-emerald-400 text-emerald-950' : 'bg-amber-50 border-amber-400 text-amber-950'}`}>
            {sufficientKm
              ? '≥ 2 mm keratinized mucosa: reduces peri-implantitis risk by 40% in high-risk patients.'
              : '< 2 mm (non-keratinized movable mucosa): increases brushing discomfort and biofilm retention.'}
          </div>
        </div>
      </div>

      <div className="lg:col-span-6 rounded-xl border border-[#E6E8EC] bg-[#FAF8F3] p-4 space-y-3">
        <h4 className="text-xs font-bold text-[#0B1F4D]">Soft Tissue Augmentation Options</h4>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setGraft('auto')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold ${
              graft === 'auto' ? 'bg-[#1B3A8C] text-white' : 'bg-white border border-[#D8DDE6] text-[#0B1F4D]'
            }`}
          >
            Autogenous Grafts
          </button>
          <button
            type="button"
            onClick={() => setGraft('xeno')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold ${
              graft === 'xeno' ? 'bg-[#1B3A8C] text-white' : 'bg-white border border-[#D8DDE6] text-[#0B1F4D]'
            }`}
          >
            Xenografts / ADM
          </button>
        </div>
        <p className="text-xs sm:text-sm text-[#374151] leading-relaxed">
          {graft === 'auto'
            ? 'Autogenous soft-tissue grafts are the gold standard for thickening and anchoring keratinized mucosa to underlying periosteum.'
            : 'Xenografts and acellular dermal matrices (ADM) offer a minimally invasive alternative for soft-tissue augmentation.'}
        </p>
      </div>
    </div>
  );
}

/* ============================================================================
 * 2D SANDBOX 4: TOOTH vs IMPLANT CLINICAL BIOMECHANICS MATRIX
 * ==========================================================================*/
function ClinicalComparisonMatrix2D() {
  const [topic, setTopic] = useState<'proprioception' | 'mobility' | 'growth' | 'adjacent'>('proprioception');

  const data = {
    proprioception: {
      tooth: 'Periodontal ligament mechanoreceptors provide tactile sensitivity and protective jaw reflexes.',
      implant: 'Absent PDL eliminates proprioception, increasing risk of undetected occlusal overload (especially with bilateral fixed implant prostheses).',
    },
    mobility: {
      tooth: 'Physiological movement lets teeth intrude or migrate to compensate for premature occlusal contacts.',
      implant: 'Rigid osseointegration (no movement). Occlusal disharmony damages the restoration–implant connection or bone–implant interface.',
    },
    growth: {
      tooth: 'Natural teeth continue to erupt and migrate during craniofacial growth.',
      implant: 'Static ankylotic behavior contraindicate implants in growing individuals prior to completion of growth.',
    },
    adjacent: {
      tooth: 'Mobile teeth deflect under occlusal forces.',
      implant: 'Placing an implant next to very mobile teeth shifts the entire functional occlusal load onto the rigid implant, risking microfractures.',
    },
  }[topic];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {(
          [
            ['proprioception', 'Proprioception'],
            ['mobility', 'Mobility & Compensation'],
            ['growth', 'Growing Individuals'],
            ['adjacent', 'Adjacent Mobile Teeth'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTopic(id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
              topic === id ? 'bg-[#C9A24B] text-[#0B1F4D]' : 'bg-[#FAF8F3] border border-[#D8DDE6] text-[#0B1F4D]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
        <div className="rounded-xl border border-[#E6E8EC] bg-white p-4">
          <div className="font-bold text-[#1B3A8C] mb-1">Natural Tooth</div>
          <p className="text-[#374151] leading-relaxed">{data.tooth}</p>
        </div>
        <div className="rounded-xl border border-[#E6E8EC] bg-[#FAF8F3] p-4">
          <div className="font-bold text-[#0B1F4D] mb-1">Osseointegrated Dental Implant</div>
          <p className="text-[#374151] leading-relaxed">{data.implant}</p>
        </div>
      </div>
    </div>
  );
}

export default function Lecture05() {
  return (
    <div className="space-y-8">
      <SandboxShell
        id="l5-3d-1"
        kind="3D Sandbox"
        indexLabel="1 / 2"
        title="Natural Tooth vs. Dental Implant Mucosa Interface 3D"
        subtitle="Compare biological width (2 mm tooth vs. 3–4 mm implant), collagen fiber orientation (perpendicular vs. parallel), probing force (≤0.25 N), and keratinized mucosa."
        learningPoint="PIE has lower sealing capacity than JE; probe implants with ≤0.25 N and preserve ≥2 mm keratinized mucosa."
      >
        <ToothVsImplant3D />
      </SandboxShell>

      <SandboxShell
        id="l5-3d-2"
        kind="3D Sandbox"
        indexLabel="2 / 2"
        title="Micro-Gap Bone Resorption & Overload 3D Model"
        subtitle="Step through initial bone-level placement, vertical bone resorption below the abutment–fixture micro-gap, and occlusal overload microstrain."
        learningPoint="Vertical bone resorption near the micro-gap creates space for PIE biological width formation."
      >
        <MicroGapAndOverload3D />
      </SandboxShell>

      <SandboxShell
        id="l5-2d-1"
        kind="2D Sandbox"
        indexLabel="1 / 4"
        title="Basal Complex & Laminin-322 Electron Microscopy Explorer"
        subtitle="Inspect Internal Basal Lamina (Lamina Lucida & Lamina Densa) and hemidesmosomes across the JE–enamel versus PIE–titanium interface."
        learningPoint="Hemidesmosomes and IBL form only in the lower (apical) PIE region, weakening the coronal seal."
      >
        <BasalComplexEM2D />
      </SandboxShell>

      <SandboxShell
        id="l5-2d-2"
        kind="2D Sandbox"
        indexLabel="2 / 4"
        title="Collagen Fiber & Blood Supply Comparator (Fig. 4)"
        subtitle="Toggle between connective tissue fiber orientation and vascular nutrient supply in periodontal versus peri-implant soft tissues."
        learningPoint="Parallel fibers and absence of PDL blood supply make peri-implant mucosa more prone to horizontal recession."
      >
        <FibersAndVessels2D />
      </SandboxShell>

      <SandboxShell
        id="l5-2d-3"
        kind="2D Sandbox"
        indexLabel="3 / 4"
        title="Probing Force & 2023 EFP Keratinized Mucosa Simulator"
        subtitle="Test probing force safety thresholds and explore how ≥2 mm keratinized mucosa reduces peri-implantitis risk by 40% in high-risk patients."
        learningPoint="Autogenous grafts remain the gold standard; xenografts/ADM offer minimally invasive augmentation."
      >
        <ProbingAndKm2D />
      </SandboxShell>

      <SandboxShell
        id="l5-2d-4"
        kind="2D Sandbox"
        indexLabel="4 / 4"
        title="Clinical Biomechanics: Tooth vs. Implant Decision Matrix"
        subtitle="Analyze clinical consequences of lacking a PDL across proprioception, occlusal compensation, growing patients, and adjacent mobile teeth."
        learningPoint="Implants are contraindicated in growing patients because they remain static while natural teeth erupt."
      >
        <ClinicalComparisonMatrix2D />
      </SandboxShell>
    </div>
  );
}
