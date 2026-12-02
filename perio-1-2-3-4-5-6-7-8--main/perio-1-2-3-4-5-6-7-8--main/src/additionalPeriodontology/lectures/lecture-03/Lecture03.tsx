import { useCallback, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { SandboxShell } from '../../components/SandboxShell';
import { ThreeViewport, type ThreeSceneContext } from '../../components/ThreeViewport';
import { createDentalMaterialSet, disposeObject3D } from '../../three/dentalMaterials';
import type { ThreeCameraPreset } from '../../types/lecture';

const _mat4 = new THREE.Matrix4();
const _pos = new THREE.Vector3();
const _quat = new THREE.Quaternion();
const _scale = new THREE.Vector3();

type DeliverySystemId = 'chx-chip' | 'chlo-site' | 'atridox' | 'plus-ab' | 'arestin';

/* ============================================================================
 * 3D SANDBOX 1: PERIODONTAL POCKET DELIVERY & GCF WASHOUT 3D SIMULATOR
 * ==========================================================================*/
function PocketDelivery3D() {
  const [system, setSystem] = useState<DeliverySystemId>('chx-chip');
  const [pocketDepthMm, setPocketDepthMm] = useState(6);
  const [showWashout, setShowWashout] = useState(true);

  const stateRef = useRef({ system, pocketDepthMm, showWashout });
  stateRef.current = { system, pocketDepthMm, showWashout };

  const cameraPresets: ThreeCameraPreset[] = useMemo(
    () => [
      { id: 'pocket', label: 'Subgingival Pocket', position: [3.2, 1.8, 4.2], target: [0, 0.15, 0] },
      { id: 'base', label: 'Pocket Base (≥5 mm)', position: [2.4, 0.4, 3.3], target: [0, -0.35, 0] },
      { id: 'top', label: 'Coronal Entrance', position: [0.3, 3.8, 2.4], target: [0, 0.4, 0] },
    ],
    [],
  );

  const setupScene = useCallback((ctx: ThreeSceneContext) => {
    const mats = createDentalMaterialSet(ctx.renderer, ctx.isSoftwareGl);
    const root = new THREE.Group();
    ctx.scene.add(root);

    // Tooth wall (-X)
    const tooth = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.8, 2.2), mats.cementum);
    tooth.position.set(-1.05, -0.1, 0);
    root.add(tooth);

    const enamel = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.0, 2.22), mats.enamel);
    enamel.position.set(-1.05, 1.1, 0);
    root.add(enamel);

    // Alveolar bone crest (moves apically with pocket depth)
    const bone = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.1, 2.2), mats.bone);
    bone.position.set(0.8, -1.05, 0);
    root.add(bone);

    // Translucent pocket gingiva wall (+X)
    const gingivaMat = mats.gingiva.clone();
    gingivaMat.transparent = true;
    gingivaMat.opacity = 0.68;
    const gingiva = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.85, 2.15), gingivaMat);
    gingiva.position.set(0.75, 0.15, 0);
    root.add(gingiva);

    // Subgingival Biofilm layer clinging to root surface
    const biofilm = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.25, 1.8), mats.biofilm);
    biofilm.position.set(-0.42, 0.0, 0);
    root.add(biofilm);

    // 1. Chlorhexidine Chip (orange-brown rectangular chip rounded at bottom end)
    const chipGroup = new THREE.Group();
    const chipMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.45 });
    const chipBody = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.65, 0.42), chipMat);
    const chipRound = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.11, 18), chipMat);
    chipRound.rotation.z = Math.PI / 2;
    chipRound.position.y = -0.32;
    chipGroup.add(chipBody, chipRound);
    chipGroup.position.set(-0.14, 0.12, 0);
    root.add(chipGroup);

    // 2. Gel / Solidifying Polymer (Chlo-Site or Atridox)
    const gelMat = new THREE.MeshPhysicalMaterial({
      color: 0xfde047,
      roughness: 0.28,
      transparent: true,
      opacity: 0.85,
    });
    const gelMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.78, 8, 16), gelMat);
    gelMesh.position.set(-0.14, 0.02, 0);
    root.add(gelMesh);

    // 3. Periodontal Plus AB Collagen Fiber + Coronal Dressing
    const fiberGroup = new THREE.Group();
    const fiberCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.18, -0.35, -0.35),
      new THREE.Vector3(-0.08, -0.1, 0),
      new THREE.Vector3(-0.2, 0.25, 0.35),
      new THREE.Vector3(-0.1, 0.45, -0.1),
    ]);
    const fiberMesh = new THREE.Mesh(
      new THREE.TubeGeometry(fiberCurve, 24, 0.05, 10, false),
      new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.65 }),
    );
    const dressingMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.22, 1.3),
      new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.55 }),
    );
    dressingMesh.position.set(-0.1, 0.85, 0);
    fiberGroup.add(fiberMesh, dressingMesh);
    root.add(fiberGroup);

    // 4. Arestin Microspheres (30 gold-yellow PGLA spheres)
    const sphereCount = 30;
    const microMeshes = new THREE.InstancedMesh(
      new THREE.SphereGeometry(0.065, 12, 12),
      mats.goldAccent,
      sphereCount,
    );
    microMeshes.frustumCulled = false;
    for (let i = 0; i < sphereCount; i += 1) {
      const a = (i / sphereCount) * Math.PI * 6;
      const y = -0.38 + (i / sphereCount) * 0.92;
      _pos.set(-0.16 + Math.cos(a) * 0.08, y, Math.sin(a) * 0.32);
      _quat.identity();
      _scale.setScalar(0.8 + (i % 3) * 0.2);
      _mat4.compose(_pos, _quat, _scale);
      microMeshes.setMatrixAt(i, _mat4);
    }
    microMeshes.instanceMatrix.needsUpdate = true;
    root.add(microMeshes);

    // Upward GCF washout stream particles
    const gcfCount = 24;
    const gcfParticles = new THREE.InstancedMesh(
      new THREE.SphereGeometry(0.04, 10, 10),
      mats.fluidParticle,
      gcfCount,
    );
    gcfParticles.frustumCulled = false;
    root.add(gcfParticles);

    return {
      update: (dt: number, elapsed: number) => {
        const { system: sys, pocketDepthMm: ppd, showWashout: wash } = stateRef.current;

        // Bone level shifts down as PPD increases (4 -> 9 mm)
        const targetBoneY = -0.85 - (ppd - 5) * 0.14;
        bone.position.y = THREE.MathUtils.damp(bone.position.y, targetBoneY, 7, dt);

        chipGroup.visible = sys === 'chx-chip';
        gelMesh.visible = sys === 'chlo-site' || sys === 'atridox';
        fiberGroup.visible = sys === 'plus-ab';
        microMeshes.visible = sys === 'arestin';

        if (sys === 'chlo-site') {
          gelMat.color.setHex(0x60a5fa);
        } else if (sys === 'atridox') {
          gelMat.color.setHex(0xfde047);
        }

        gcfParticles.visible = wash;
        if (wash) {
          for (let i = 0; i < gcfCount; i += 1) {
            const t = ((elapsed * 0.55 + i / gcfCount) % 1 + 1) % 1;
            _pos.set(-0.12 + Math.sin(i * 2.1) * 0.11, -0.45 + t * 1.65, ((i % 5) - 2) * 0.28);
            _quat.identity();
            _scale.setScalar(1);
            _mat4.compose(_pos, _quat, _scale);
            gcfParticles.setMatrixAt(i, _mat4);
          }
          gcfParticles.instanceMatrix.needsUpdate = true;
        }
      },
      dispose: () => {
        disposeObject3D(root);
        mats.dispose();
        ctx.scene.remove(root);
      },
    };
  }, []);

  const labels: Record<DeliverySystemId, string> = {
    'chx-chip': 'CHX Chip · 2.5 mg CHX in 6.9 mg Gelatin Matrix (PPD ≥ 5 mm)',
    'chlo-site': 'Chlo-Site · 1.5% CHX in 0.5 mL Xanthan Gel',
    atridox: 'Atridox · 10% Doxycycline PLA/NMP (Solidifies on GCF contact)',
    'plus-ab': 'Periodontal Plus AB · 2 mg Tetracycline Collagen Fiber + Dressing',
    arestin: 'Arestin · 1 mg Minocycline PGLA Dry Microspheres (No Dressing)',
  };

  return (
    <ThreeViewport
      title="Subgingival Pocket Controlled-Release 3D Lab"
      ariaDescription="Interactive 3D periodontal pocket cutaway showing subgingival biofilm, upward GCF washout current, and physical placement of Chlorhexidine Chip, Chlo-Site gel, Atridox solidifying polymer, Periodontal Plus AB fiber with dressing, and Arestin PGLA microspheres."
      cameraPresets={cameraPresets}
      statusReadout={labels[system]}
      legendItems={[
        { label: 'Biofilm', colorHex: '#8EA83B' },
        { label: 'GCF Flow', colorHex: '#4CC9F0' },
        { label: 'Drug Matrix', colorHex: '#C9A24B' },
      ]}
      setupScene={setupScene}
      controlsContent={
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="md:col-span-2">
            <span className="block text-[#CBD5E1] font-medium mb-1.5">Delivery Formulation</span>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  ['chx-chip', 'CHX Chip'],
                  ['chlo-site', 'Chlo-Site Gel'],
                  ['atridox', 'Atridox'],
                  ['plus-ab', 'Perio Plus AB'],
                  ['arestin', 'Arestin'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setSystem(id)}
                  className={`px-2.5 py-1.5 rounded-md font-medium transition-colors whitespace-nowrap shrink-0 ${
                    system === id
                      ? 'bg-[#C9A24B] text-[#0B1F4D] font-semibold'
                      : 'bg-white/10 text-[#E6E8EC] hover:bg-white/20'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col justify-center gap-1.5">
            <label htmlFor="l3-ppd" className="flex justify-between text-[#CBD5E1] font-medium">
              <span>Probing Depth (PPD ≥5 mm)</span>
              <span className="font-mono tabular-nums text-[#E6C775]">{pocketDepthMm} mm</span>
            </label>
            <div className="flex items-center gap-2">
              <input
                id="l3-ppd"
                type="range"
                min={5}
                max={9}
                step={1}
                value={pocketDepthMm}
                onChange={(e) => setPocketDepthMm(Number(e.target.value))}
                className="pd-slider flex-1"
              />
              <button
                type="button"
                onClick={() => setShowWashout((v) => !v)}
                className={`px-2 py-1 rounded text-[11px] font-semibold ${
                  showWashout ? 'bg-[#1B3A8C] text-white' : 'bg-white/10 text-[#CBD5E1]'
                }`}
              >
                GCF
              </button>
            </div>
          </div>
        </div>
      }
    />
  );
}

/* ============================================================================
 * 3D SANDBOX 2: BIPHASIC POLYMER BIODEGRADATION & RELEASE MATRIX (DAYS 0–30)
 * ==========================================================================*/
function BiodegradationMatrix3D() {
  const [day, setDay] = useState(3);
  const [matrixType, setMatrixType] = useState<'gelatin' | 'pgla'>('gelatin');

  const stateRef = useRef({ day, matrixType });
  stateRef.current = { day, matrixType };

  const cameraPresets: ThreeCameraPreset[] = useMemo(
    () => [
      { id: 'iso', label: 'Matrix Overview', position: [3.2, 2.2, 3.8], target: [0, 0.2, 0] },
      { id: 'micro', label: 'Micro-Release', position: [0.2, 1.2, 3.2], target: [0, 0.2, 0] },
    ],
    [],
  );

  const setupScene = useCallback((ctx: ThreeSceneContext) => {
    const mats = createDentalMaterialSet(ctx.renderer, ctx.isSoftwareGl);
    const root = new THREE.Group();
    ctx.scene.add(root);

    // Biodegradable carrier matrix block
    const carrierMat = new THREE.MeshPhysicalMaterial({
      color: 0xb45309,
      roughness: 0.4,
      transparent: true,
      opacity: 0.88,
    });
    const carrier = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.3, 0.55), carrierMat);
    carrier.position.set(0, 0.2, 0);
    root.add(carrier);

    // PGLA Microsphere cluster (alternative carrier)
    const pglaGroup = new THREE.Group();
    const pglaGeo = new THREE.SphereGeometry(0.24, 16, 16);
    const pglaMat = new THREE.MeshPhysicalMaterial({ color: 0xeab308, roughness: 0.32, transparent: true, opacity: 0.9 });
    for (let i = 0; i < 12; i += 1) {
      const m = new THREE.Mesh(pglaGeo, pglaMat);
      m.position.set(((i % 4) - 1.5) * 0.45, Math.floor(i / 4) * 0.4 - 0.2, ((i % 2) - 0.5) * 0.25);
      pglaGroup.add(m);
    }
    root.add(pglaGroup);

    // 48 released drug molecules diffusing outward over days 0 -> 30
    const molCount = 48;
    const molGeo = new THREE.SphereGeometry(0.055, 10, 10);
    const molMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.45,
      roughness: 0.2,
    });
    const molecules = new THREE.InstancedMesh(molGeo, molMat, molCount);
    molecules.frustumCulled = false;
    root.add(molecules);

    return {
      update: (dt: number, elapsed: number) => {
        const { day: d, matrixType: mType } = stateRef.current;
        const progress = d / 30;
        const integrity = Math.max(0.08, 1 - progress * 0.92);

        carrier.visible = mType === 'gelatin';
        pglaGroup.visible = mType === 'pgla';

        carrier.scale.y = THREE.MathUtils.damp(carrier.scale.y, integrity, 7, dt);
        carrierMat.opacity = 0.2 + integrity * 0.7;

        pglaGroup.children.forEach((child) => {
          child.scale.setScalar(integrity);
        });

        // Burst release in day 1 (40%), then sustained dispersion through days 7-15
        const releaseRadius = 0.35 + Math.min(1, d / 10) * 1.55;
        for (let i = 0; i < molCount; i += 1) {
          const theta = i * 2.39996 + elapsed * 0.35;
          const phi = ((i % 7) / 6 - 0.5) * Math.PI * 0.7;
          const r = releaseRadius * (0.45 + ((i % 5) / 5) * 0.75);
          _pos.set(
            Math.cos(theta) * Math.cos(phi) * r,
            0.2 + Math.sin(phi) * r * 0.8,
            Math.sin(theta) * Math.cos(phi) * r * 0.7,
          );
          _quat.identity();
          const visScale = d === 0 ? 0.25 : Math.max(0.3, 1.1 - (d / 30) * 0.65);
          _scale.setScalar(visScale);
          _mat4.compose(_pos, _quat, _scale);
          molecules.setMatrixAt(i, _mat4);
        }
        molecules.instanceMatrix.needsUpdate = true;
      },
      dispose: () => {
        disposeObject3D(root);
        mats.dispose();
        ctx.scene.remove(root);
      },
    };
  }, []);

  const phaseText =
    day <= 1
      ? `Day ${day} · Initial Burst (~40–45% CHX released in first 24 hours)`
      : day <= 10
        ? `Day ${day} · Linear Controlled-Release Phase (Sustained supra-MIC GCF levels)`
        : `Day ${day} · Matrix Bioresorption Phase (Complete degradation by ~30 days)`;

  return (
    <ThreeViewport
      title="Biphasic Drug Release & Matrix Biodegradation 3D Lab"
      ariaDescription="Interactive 3D microscopic model of controlled-release carrier degradation across Days 0 to 30, contrasting cross-linked gelatin/collagen chips with bioresorbable PGLA microspheres during initial 24-hour burst and sustained linear release."
      cameraPresets={cameraPresets}
      statusReadout={phaseText}
      legendItems={[
        { label: 'Carrier Matrix', colorHex: '#B45309' },
        { label: 'Released Drug', colorHex: '#38BDF8' },
      ]}
      setupScene={setupScene}
      controlsContent={
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div>
            <span className="block text-[#CBD5E1] font-medium mb-1.5">Bioresorbable Carrier</span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setMatrixType('gelatin')}
                className={`px-3 py-1.5 rounded-md font-semibold ${
                  matrixType === 'gelatin' ? 'bg-[#C9A24B] text-[#0B1F4D]' : 'bg-white/10 text-[#E6E8EC]'
                }`}
              >
                Gelatin / Collagen Matrix
              </button>
              <button
                type="button"
                onClick={() => setMatrixType('pgla')}
                className={`px-3 py-1.5 rounded-md font-semibold ${
                  matrixType === 'pgla' ? 'bg-[#C9A24B] text-[#0B1F4D]' : 'bg-white/10 text-[#E6E8EC]'
                }`}
              >
                PGLA Microspheres
              </button>
            </div>
          </div>

          <div className="flex flex-col justify-center">
            <label htmlFor="l3-day" className="flex justify-between text-[#CBD5E1] font-medium mb-1.5">
              <span>Timeline After Insertion</span>
              <span className="font-mono tabular-nums text-[#E6C775]">Day {day} / 30</span>
            </label>
            <input
              id="l3-day"
              type="range"
              min={0}
              max={30}
              step={1}
              value={day}
              onChange={(e) => setDay(Number(e.target.value))}
              className="pd-slider w-full"
            />
          </div>
        </div>
      }
    />
  );
}

/* ============================================================================
 * 2D SANDBOX 1: CONTROLLED-RELEASE PHARMACOKINETIC CURVE LAB
 * ==========================================================================*/
function PharmacokineticsCurve2D() {
  const [selected, setSelected] = useState<'chx' | 'chlosite' | 'ligosan' | 'atridox'>('chx');

  const specs = {
    chx: {
      title: 'Chlorhexidine Chip / PerioCol-CG (Biphasic)',
      summary: 'Releases ~40% (PerioCol-CG 40–45%) in first 24 hours, followed by linear release over 7–10 days (7–8 days for PerioCol-CG; resorbs by day 30).',
      path: 'M 40 160 L 62 32 L 210 56 L 270 152 L 440 160',
    },
    chlosite: {
      title: 'Chlo-Site (1.5% Xanthan Gel: 0.5% Digluconate + 1.0% Dihydrochloride)',
      summary: 'Achieves >100 µg/mL GCF concentration for 6–9 days and maintains effective concentration for ≥15 days; disappears in 10–30 days.',
      path: 'M 40 160 L 58 26 L 195 36 L 315 80 L 440 155',
    },
    ligosan: {
      title: 'Ligosan Slow Release (14% Doxycycline · 260 mg Cartridge)',
      summary: 'Reaches maximal GCF concentration within 5 hours and remains above 16 µg/mL for at least 12 days.',
      path: 'M 40 160 L 50 22 L 250 48 L 320 140 L 440 158',
    },
    atridox: {
      title: 'Atridox (10% Doxycycline Hyclate in PLA/NMP)',
      summary: 'Two-syringe mixed liquid solidifies upon crevicular fluid contact and delivers controlled doxycycline release over 7 days.',
      path: 'M 40 160 L 60 35 L 185 52 L 240 148 L 440 160',
    },
  }[selected];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 bg-[#FAF8F3] border border-[#E6E8EC] rounded-xl p-4 space-y-3">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              ['chx', 'CHX Chip / PerioCol'],
              ['chlosite', 'Chlo-Site'],
              ['ligosan', 'Ligosan'],
              ['atridox', 'Atridox'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setSelected(id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                selected === id ? 'bg-[#1B3A8C] text-white' : 'bg-white border border-[#D8DDE6] text-[#0B1F4D]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <svg viewBox="0 0 470 190" className="w-full h-auto bg-white rounded-lg border border-[#E6E8EC]">
          <line x1="40" y1="160" x2="445" y2="160" stroke="#94A3B8" strokeWidth="1.5" />
          <line x1="40" y1="20" x2="40" y2="160" stroke="#94A3B8" strokeWidth="1.5" />
          {/* Effective threshold line */}
          <line x1="40" y1="100" x2="445" y2="100" stroke="#C9A24B" strokeWidth="1.5" strokeDasharray="5 4" />
          <text x="440" y="94" textAnchor="end" fontSize="10" fontWeight="600" fill="#9B7523">
            Therapeutic GCF Threshold
          </text>
          {/* Non-controlled irrigation washout curve */}
          <path d="M 40 160 L 48 35 L 72 158 L 440 160" fill="none" stroke="#DC2626" strokeWidth="2" strokeDasharray="3 3" />
          {/* Controlled-release curve */}
          <path d={specs.path} fill="none" stroke="#1B3A8C" strokeWidth="3.5" />
          <text x="84" y="148" fontSize="10" fill="#DC2626">Rapid GCF Washout (Non-Controlled)</text>
          <text x="40" y="178" fontSize="10" fill="#475569">Day 0</text>
          <text x="175" y="178" fontSize="10" fill="#475569">Day 7</text>
          <text x="305" y="178" fontSize="10" fill="#475569">Day 15</text>
          <text x="430" y="178" fontSize="10" fill="#475569">Day 30</text>
        </svg>
      </div>

      <div className="lg:col-span-5 rounded-xl border border-[#E6E8EC] bg-white p-4 space-y-3">
        <div className="text-xs font-semibold text-[#1B3A8C]">Release Profile Summary</div>
        <h4 className="text-base font-bold text-[#0B1F4D]">{specs.title}</h4>
        <p className="text-sm text-[#4A5568] leading-relaxed">{specs.summary}</p>
        <div className="rounded-lg bg-[#FAF8F3] border border-[#E6E8EC] p-3 text-xs text-[#374151] leading-relaxed">
          <span className="font-bold text-[#0B1F4D]">Clinical Advantage: </span>
          Significantly more patients achieve probing pocket depth reductions ≥2 mm when controlled-release antimicrobials are used adjunctively with scaling and root planing (NSRP) versus SRP alone.
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 2D SANDBOX 2: PRODUCT FORMULATION & POST-OP INSTRUCTIONS MATRIX
 * ==========================================================================*/
const PRODUCTS_DATA = [
  {
    name: 'Chlorhexidine Chip',
    active: '2.5 mg CHX gluconate (6.9 mg chip)',
    carrier: 'Hydrolyzed gelatin (glutaraldehyde cross-linked)',
    storage: '20–25°C (excursions 15–30°C)',
    dressing: 'None (biodegrades completely)',
    postOp: 'Avoid brushing treated site ≥3 days; avoid dental floss 10 days.',
  },
  {
    name: 'PerioCol-CG',
    active: '2.5 mg CHX gluconate (10 mg chip)',
    carrier: 'Collagen matrix',
    storage: 'Shelf life 2 years',
    dressing: 'None (coronal edge degrades 10d, resorbs 30d)',
    postOp: 'Gentle eating; notify dentist if dislodged.',
  },
  {
    name: 'Chlo-Site',
    active: '1.5% CHX (0.5% digluconate + 1.0% dihydrochloride)',
    carrier: '0.5 mL xanthan gel',
    storage: 'Syringe gel',
    dressing: 'None (not easily dislodged by GCF/saliva)',
    postOp: 'Disappears from pocket in 10–30 days.',
  },
  {
    name: 'Ligosan Slow Release',
    active: '14% (w/w) Doxycycline (260 mg/cartridge)',
    carrier: 'Resorbable doxycycline gel (caulking gun)',
    storage: 'Refrigerated laminate pouch',
    dressing: 'None',
    postOp: 'Avoid mechanical oral hygiene in treated area for 7 days.',
  },
  {
    name: 'Atridox',
    active: '50 mg doxycycline hyclate (= 42.5 mg doxy, 10%)',
    carrier: '450 mg ATRIGEL (36.7% PLA + 63.3% NMP)',
    storage: 'Two-syringe mixing system',
    dressing: 'Cover pocket with periodontal dressing or cyanoacrylate adhesive',
    postOp: 'Bacteriostatic protein-synthesis inhibitor; biodegradable.',
  },
  {
    name: 'Periodontal Plus AB',
    active: '~2 mg tetracycline HCl (25 mg fiber)',
    carrier: 'Pure fibrillar collagen fiber',
    storage: 'Strip of 4 sterile packs',
    dressing: 'Retain with periodontal dressing or dental adhesive for 10 days',
    postOp: 'Fiber biodegrades inside pocket within 7 days.',
  },
  {
    name: 'Arestin',
    active: 'Minocycline HCl (= 1 mg free base)',
    carrier: 'Dry powder PGLA microspheres (spring-loaded handle)',
    storage: 'Unit-dose cartridge',
    dressing: 'No dressing, adhesive, or local anesthesia required',
    postOp: 'Avoid hard/crunchy/sticky foods 1 wk; postpone interproximal devices 10 days.',
  },
];

function FormulationMatrix2D() {
  const [selectedName, setSelectedName] = useState(PRODUCTS_DATA[0].name);
  const current = PRODUCTS_DATA.find((p) => p.name === selectedName) ?? PRODUCTS_DATA[0];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5">
        {PRODUCTS_DATA.map((p) => (
          <button
            key={p.name}
            type="button"
            onClick={() => setSelectedName(p.name)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              selectedName === p.name
                ? 'bg-[#1B3A8C] text-white'
                : 'bg-[#FAF8F3] border border-[#D8DDE6] text-[#0B1F4D] hover:border-[#1B3A8C]'
            }`}
          >
            {p.name}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
        {[
          ['Active Ingredient & Dose', current.active],
          ['Carrier / Delivery', current.carrier],
          ['Packaging / Storage', current.storage],
          ['Dressing / Retention', current.dressing],
          ['Patient Instructions', current.postOp],
        ].map(([label, val]) => (
          <div key={label} className="rounded-xl border border-[#E6E8EC] bg-white p-3.5">
            <div className="text-[11px] font-semibold text-[#C9A24B]">{label}</div>
            <p className="mt-1.5 text-[#0B1F4D] font-medium leading-relaxed">{val}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ============================================================================
 * 2D SANDBOX 3: CHX CHIP DISLODGEMENT DECISION SIMULATOR
 * ==========================================================================*/
function DislodgementProtocol2D() {
  const [hoursLost, setHoursLost] = useState(36);

  const daysLost = (hoursLost / 24).toFixed(1);
  const decision =
    hoursLost <= 48
      ? {
          status: 'Replace Immediately (≤ 48 Hours)',
          action: 'Insert a new Chlorhexidine Chip into the ≥5 mm pocket.',
          tone: 'bg-sky-50 border-sky-500 text-sky-950',
        }
      : hoursLost < 168
        ? {
            status: 'Do Not Replace (> 48 Hours to < 7 Days)',
            action: 'Do not re-insert now. Reevaluate the patient at 3 months and insert a new chip if PPD remains ≥5 mm.',
            tone: 'bg-amber-50 border-amber-500 text-amber-950',
          }
        : {
            status: 'Full Course Completed (≥ 7 Days)',
            action: 'Consider the patient to have received a full course of antimicrobial therapy.',
            tone: 'bg-emerald-50 border-emerald-500 text-emerald-950',
          };

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-[#E6E8EC] bg-[#FAF8F3] p-4 space-y-3">
        <div className="flex justify-between text-xs font-semibold text-[#0B1F4D]">
          <label htmlFor="dislodge-hours">Time Elapsed Between Chip Insertion and Dislodgement</label>
          <span className="font-mono tabular-nums text-[#1B3A8C]">
            {hoursLost} hours ({daysLost} days)
          </span>
        </div>
        <input
          id="dislodge-hours"
          type="range"
          min={6}
          max={240}
          step={6}
          value={hoursLost}
          onChange={(e) => setHoursLost(Number(e.target.value))}
          className="pd-slider w-full"
        />
        <div className="flex justify-between text-[11px] font-mono text-[#64748B]">
          <span>6h</span>
          <span>48h (2d cutoff)</span>
          <span>168h (7d full course)</span>
          <span>240h (10d)</span>
        </div>
      </div>

      <div className={`rounded-xl border p-4 ${decision.tone}`}>
        <div className="text-xs font-bold">{decision.status}</div>
        <p className="text-sm font-medium mt-1 leading-relaxed">{decision.action}</p>
      </div>
    </div>
  );
}

/* ============================================================================
 * 2D SANDBOX 4: CLINICAL INDICATIONS & SAFETY SCREENING PLANNER
 * ==========================================================================*/
function IndicationsPlanner2D() {
  const [scenario, setScenario] = useState<'nsrp' | 'surgical' | 'peri' | 'smoker' | 'allergy'>('nsrp');

  const scenarios = {
    nsrp: {
      title: '1. Adjunctive Therapy to NSRP',
      detail: 'Locally delivered controlled-release antimicrobials enhance NSRP efficacy; NSRP + adjunctive therapy is widely regarded as the best approach for pockets ≥5 mm.',
      safe: true,
    },
    surgical: {
      title: '2. Residual Pockets & Surgical Therapy',
      detail: 'Sites failing to respond adequately to NSRP with residual PPD and inflammation receive follow-up surgery; adjunctive controlled-release agents improve both regenerative and non-regenerative outcomes.',
      safe: true,
    },
    peri: {
      title: '3. Peri-Implantitis',
      detail: 'Similar to periodontitis, peri-implantitis is initiated by local microorganisms; local controlled-release antimicrobials target the peri-implant pocket microflora.',
      safe: true,
    },
    smoker: {
      title: '4. Tobacco Smokers',
      detail: 'Smoking impairs periodontal healing; adjunctive locally delivered controlled-release antimicrobials enhance SRP efficacy in smokers.',
      safe: true,
    },
    allergy: {
      title: 'Contraindication: Known Hypersensitivity',
      detail: 'Do NOT administer CHX chip in patients with known sensitivity to chlorhexidine, nor tetracycline/minocycline systems in patients allergic to ingredients. Monitor for fungal overgrowth or swelling.',
      safe: false,
    },
  }[scenario];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-5 flex flex-col gap-2">
        {(
          [
            ['nsrp', 'Adjunct to NSRP (PPD ≥ 5 mm)'],
            ['surgical', 'Surgical Follow-Up'],
            ['peri', 'Peri-Implantitis'],
            ['smoker', 'Tobacco Smoking Patient'],
            ['allergy', 'Known Ingredient Hypersensitivity'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setScenario(id)}
            className={`text-left px-3.5 py-2.5 rounded-lg border text-xs font-semibold transition-colors ${
              scenario === id
                ? 'bg-[#1B3A8C] border-[#1B3A8C] text-white'
                : 'bg-[#FAF8F3] border-[#D8DDE6] text-[#0B1F4D] hover:border-[#1B3A8C]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="lg:col-span-7 space-y-4">
        <div
          className={`rounded-xl border p-4 ${
            scenarios.safe
              ? 'bg-white border-[#D8DDE6] text-[#0B1F4D]'
              : 'bg-rose-50 border-rose-500 text-rose-950'
          }`}
        >
          <div className="text-xs font-bold text-[#1B3A8C]">
            {scenarios.safe ? 'Clinical Indication' : 'Absolute Contraindication'}
          </div>
          <h4 className="text-base font-bold mt-1">{scenarios.title}</h4>
          <p className="text-sm mt-2 leading-relaxed">{scenarios.detail}</p>
        </div>

        <div className="rounded-xl border border-[#E6E8EC] bg-[#FAF8F3] p-4 text-xs text-[#374151]">
          <span className="font-bold text-[#0B1F4D] block mb-1.5">Reported Adverse Effects to Monitor:</span>
          Hypersensitivity reactions · Overgrowth of non-susceptible microorganisms (including fungi) · Headache · Upper respiratory tract infection · Toothache / pain · Autoimmune syndromes · Local swelling/inflammation.
        </div>
      </div>
    </div>
  );
}

export default function Lecture03() {
  return (
    <div className="space-y-8">
      <SandboxShell
        id="l3-3d-1"
        kind="3D Sandbox"
        indexLabel="1 / 2"
        title="Subgingival Pocket Controlled-Release 3D Lab"
        subtitle="Inspect how five commercial controlled-release antimicrobial systems sit inside a ≥5 mm periodontal pocket and resist continuous GCF washout."
        learningPoint="Controlled-release matrices prevent rapid washout by GCF and penetrate resistant subgingival biofilms."
      >
        <PocketDelivery3D />
      </SandboxShell>

      <SandboxShell
        id="l3-3d-2"
        kind="3D Sandbox"
        indexLabel="2 / 2"
        title="Biphasic Polymer Degradation & Release 3D Matrix"
        subtitle="Scrub through Days 0–30 to observe initial 24-hour burst release (~40–45%), sustained linear elution, and complete bioresorption without surgical removal."
        learningPoint="Gelatin/collagen chips and PGLA microspheres biodegrade completely, eliminating a removal visit."
      >
        <BiodegradationMatrix3D />
      </SandboxShell>

      <SandboxShell
        id="l3-2d-1"
        kind="2D Sandbox"
        indexLabel="1 / 4"
        title="Intra-Pocket Pharmacokinetic Release Curve Lab"
        subtitle="Compare rapid GCF washout of non-controlled irrigations against sustained therapeutic concentrations across CHX Chip, Chlo-Site, Ligosan, and Atridox."
        learningPoint="Chlo-Site sustains >100 µg/mL for 6–9 days (effective ≥15 days); Ligosan stays >16 µg/mL for ≥12 days."
      >
        <PharmacokineticsCurve2D />
      </SandboxShell>

      <SandboxShell
        id="l3-2d-2"
        kind="2D Sandbox"
        indexLabel="2 / 4"
        title="Product Formulation, Storage & Post-Op Comparator"
        subtitle="Inspect active ingredients, polymer carriers, storage conditions, dressing requirements, and patient hygiene restrictions for all 7 lecture products."
        learningPoint="Every product has distinct dressing rules (e.g., Atridox & Periodontal Plus AB require dressing/adhesive; Arestin does not)."
      >
        <FormulationMatrix2D />
      </SandboxShell>

      <SandboxShell
        id="l3-2d-3"
        kind="2D Sandbox"
        indexLabel="3 / 4"
        title="CHX Chip Dislodgement Decision Simulator"
        subtitle="Adjust the hours elapsed before chip loss to determine whether to re-insert immediately, defer to 3-month reevaluation, or treat as a complete course."
        learningPoint="≤48h: insert new chip · >48h to <7d: reevaluate at 3 months · ≥7d: full course received."
      >
        <DislodgementProtocol2D />
      </SandboxShell>

      <SandboxShell
        id="l3-2d-4"
        kind="2D Sandbox"
        indexLabel="4 / 4"
        title="Clinical Indications, Contraindications & Adverse Effects"
        subtitle="Evaluate clinical scenarios (NSRP adjunct, surgical sites, peri-implantitis, smokers) alongside hypersensitivity screening."
        learningPoint="Decreased systemic off-target effects and lower microbial resistance risk compared to systemic therapy."
      >
        <IndicationsPlanner2D />
      </SandboxShell>
    </div>
  );
}
