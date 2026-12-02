import { useCallback, useMemo, useState, useRef } from 'react';
import * as THREE from 'three';
import { SandboxShell } from '../../components/SandboxShell';
import { ThreeViewport, type ThreeSceneContext } from '../../components/ThreeViewport';
import { createDentalMaterialSet, disposeObject3D } from '../../three/dentalMaterials';
import type { ThreeCameraPreset } from '../../types/lecture';

const _mat4 = new THREE.Matrix4();
const _pos = new THREE.Vector3();
const _quat = new THREE.Quaternion();
const _scale = new THREE.Vector3();

type PashleyState = 'healthy' | 'inflamed';
type CollectionTool = 'loe' | 'brill' | 'extra' | 'washing' | 'micropipette';
type BiomarkerCategory = 'All' | 'Cellular' | 'Inorganic' | 'Organic' | 'Bacterial' | 'Enzymes';

/* ============================================================================
 * 3D SANDBOX 1: PASHLEY (1976) SULCULAR GCF TRANSUDATE vs EXUDATE MODEL
 * ==========================================================================*/
function PashleySulcus3D() {
  const [state, setState] = useState<PashleyState>('healthy');
  const [biofilmLoad, setBiofilmLoad] = useState(0.2);

  const stateRef = useRef({ state, biofilmLoad });
  stateRef.current = { state, biofilmLoad };

  const cameraPresets: ThreeCameraPreset[] = useMemo(
    () => [
      { id: 'sulcus', label: 'Sulcular V-Crevice', position: [3.2, 2.0, 4.4], target: [0, 0.1, 0] },
      { id: 'vessels', label: 'Vessels & Lymphatics', position: [4.2, 0.8, 2.8], target: [0.6, -0.35, 0] },
      { id: 'top', label: 'Crevice Entrance', position: [0.4, 4.1, 2.2], target: [0, 0.4, 0] },
    ],
    [],
  );

  const setupScene = useCallback((ctx: ThreeSceneContext) => {
    const mats = createDentalMaterialSet(ctx.renderer, ctx.isSoftwareGl);
    const root = new THREE.Group();
    ctx.scene.add(root);

    // Tooth crown & root wall on left (-X)
    const toothRootGeo = new THREE.BoxGeometry(1.1, 2.6, 2.2);
    const toothRoot = new THREE.Mesh(toothRootGeo, mats.cementum);
    toothRoot.position.set(-1.05, -0.25, 0);
    toothRoot.castShadow = true;
    root.add(toothRoot);

    const enamelGeo = new THREE.BoxGeometry(1.14, 1.15, 2.24);
    const enamel = new THREE.Mesh(enamelGeo, mats.enamel);
    enamel.position.set(-1.05, 1.05, 0);
    enamel.castShadow = true;
    root.add(enamel);

    // Alveolar bone base on right (+X)
    const boneGeo = new THREE.BoxGeometry(2.1, 1.2, 2.2);
    const boneMesh = new THREE.Mesh(boneGeo, mats.bone);
    boneMesh.position.set(0.85, -0.95, 0);
    boneMesh.receiveShadow = true;
    root.add(boneMesh);

    // Gingival tissue sloping down to form V-shaped sulcus against tooth
    const gingivaShape = new THREE.Shape();
    gingivaShape.moveTo(0.06, -0.35);
    gingivaShape.lineTo(0.32, 0.95);
    gingivaShape.lineTo(0.75, 1.05);
    gingivaShape.lineTo(1.9, 0.72);
    gingivaShape.lineTo(1.9, -0.35);
    gingivaShape.closePath();

    const gingivaGeo = new THREE.ExtrudeGeometry(gingivaShape, {
      depth: 2.1,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.04,
      bevelSegments: 2,
    });
    gingivaGeo.translate(0, 0, -1.05);
    const gingivaMat = mats.gingiva.clone();
    gingivaMat.transparent = true;
    gingivaMat.opacity = 0.72;
    const gingivaMesh = new THREE.Mesh(gingivaGeo, gingivaMat);
    root.add(gingivaMesh);

    // Blood vessel (red tube inside lamina propria)
    const vesselCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(1.5, -0.25, -0.4),
      new THREE.Vector3(1.05, 0.25, 0),
      new THREE.Vector3(0.68, 0.55, 0.2),
    ]);
    const vesselGeo = new THREE.TubeGeometry(vesselCurve, 24, 0.14, 14, false);
    const vesselMat = new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      roughness: 0.32,
      metalness: 0.05,
    });
    const vesselMesh = new THREE.Mesh(vesselGeo, vesselMat);
    root.add(vesselMesh);

    // Lymphatic drainage vessel (blue/teal cylinder)
    const lymphCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.75, 0.05, 0.35),
      new THREE.Vector3(1.2, -0.1, 0.15),
      new THREE.Vector3(1.65, -0.32, -0.2),
    ]);
    const lymphGeo = new THREE.TubeGeometry(lymphCurve, 20, 0.11, 14, false);
    const lymphMat = new THREE.MeshStandardMaterial({
      color: 0x3b82f6,
      roughness: 0.35,
    });
    const lymphMesh = new THREE.Mesh(lymphGeo, lymphMat);
    root.add(lymphMesh);

    // Dental biofilm plaque deposit at gingival sulcus entrance
    const plaqueGeo = new THREE.CapsuleGeometry(0.14, 0.8, 6, 12);
    const plaqueMesh = new THREE.Mesh(plaqueGeo, mats.biofilm);
    plaqueMesh.rotation.x = Math.PI / 2;
    plaqueMesh.position.set(-0.34, 0.85, 0);
    root.add(plaqueMesh);

    // Instanced fluid droplets: half go into lymphatics, half leak into sulcus and exit upward
    const dropCount = 36;
    const dropGeo = new THREE.SphereGeometry(0.048, 10, 10);
    const drops = new THREE.InstancedMesh(dropGeo, mats.fluidParticle, dropCount);
    drops.frustumCulled = false;
    root.add(drops);

    return {
      update: (_dt: number, elapsed: number) => {
        const { state: s, biofilmLoad: load } = stateRef.current;
        const inflamed = s === 'inflamed';

        const effectiveLoad = inflamed ? Math.max(0.55, load) : load * 0.4;
        plaqueMesh.visible = effectiveLoad > 0.08;
        plaqueMesh.scale.setScalar(0.5 + effectiveLoad * 0.9);

        // Dilate blood vessel & redden gingiva during inflammation
        vesselMesh.scale.setScalar(inflamed ? 1.26 : 0.95);
        gingivaMat.color.setHex(inflamed ? 0xd94b64 : 0xe48b98);

        for (let i = 0; i < dropCount; i += 1) {
          const t = ((elapsed * (inflamed ? 0.65 : 0.35) + i / dropCount) % 1 + 1) % 1;
          const isCreviceLeak = inflamed ? i % 4 !== 0 : i % 5 === 0;

          if (isCreviceLeak) {
            // Moves from blood vessel through permeable sulcular epithelium and up out of V-crevice
            if (t < 0.45) {
              const k = t / 0.45;
              _pos.set(
                THREE.MathUtils.lerp(0.85, -0.3, k),
                THREE.MathUtils.lerp(0.32, 0.15, k),
                Math.sin(i * 1.7) * 0.6,
              );
            } else {
              const k = (t - 0.45) / 0.55;
              _pos.set(
                THREE.MathUtils.lerp(-0.3, -0.22, k),
                THREE.MathUtils.lerp(0.15, 1.35, k),
                Math.sin(i * 1.7) * 0.6,
              );
            }
          } else {
            // Drained efficiently by lymphatic system
            _pos.set(
              THREE.MathUtils.lerp(0.82, 1.6, t),
              THREE.MathUtils.lerp(0.18, -0.28, t),
              Math.cos(i * 1.3) * 0.3,
            );
          }
          _quat.identity();
          const sFactor = inflamed && isCreviceLeak ? 1.25 : 0.85;
          _scale.setScalar(sFactor);
          _mat4.compose(_pos, _quat, _scale);
          drops.setMatrixAt(i, _mat4);
        }
        drops.instanceMatrix.needsUpdate = true;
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
      title="Pashley (1976) GCF Fluid Flow Model"
      ariaDescription="Interactive 3D anatomical cutaway of the V-shaped gingival crevice showing tooth surface, permeable sulcular epithelium, blood vessel, lymphatic vessel, and dental biofilm. In health, lymphatics drain most interstitial fluid leaving minimal transudate. During inflammation, biofilm osmotic gradient and vascular leakage exceed lymphatic capacity, driving copious inflammatory exudate up the sulcus."
      cameraPresets={cameraPresets}
      statusReadout={
        state === 'healthy'
          ? 'Health · Serum Transudate (Lymphatic Drainage Dominant)'
          : 'Periodontal Inflammation · Exudate Exceeds Lymphatic Capacity'
      }
      legendItems={[
        { label: 'Blood Vessel', colorHex: '#DC2626' },
        { label: 'Lymphatic Vessel', colorHex: '#3B82F6' },
        { label: 'GCF Flow', colorHex: '#4CC9F0' },
        { label: 'Biofilm', colorHex: '#8EA83B' },
      ]}
      setupScene={setupScene}
      controlsContent={
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div>
            <span className="block text-[#CBD5E1] font-medium mb-1.5">Gingival State (Pashley 1976)</span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setState('healthy');
                  setBiofilmLoad(0.15);
                }}
                className={`px-3 py-1.5 rounded-md font-semibold transition-colors ${
                  state === 'healthy' ? 'bg-[#C9A24B] text-[#0B1F4D]' : 'bg-white/10 text-[#E6E8EC] hover:bg-white/20'
                }`}
              >
                Healthy (Transudate)
              </button>
              <button
                type="button"
                onClick={() => {
                  setState('inflamed');
                  setBiofilmLoad(0.85);
                }}
                className={`px-3 py-1.5 rounded-md font-semibold transition-colors ${
                  state === 'inflamed' ? 'bg-[#1B3A8C] text-white ring-1 ring-[#C9A24B]' : 'bg-white/10 text-[#E6E8EC] hover:bg-white/20'
                }`}
              >
                Inflamed (Exudate)
              </button>
            </div>
          </div>

          <div className="flex flex-col justify-center">
            <label htmlFor="l2-biofilm" className="flex justify-between text-[#CBD5E1] font-medium mb-1.5">
              <span>Dental Biofilm Osmotic Load</span>
              <span className="font-mono tabular-nums text-[#E6C775]">{Math.round(biofilmLoad * 100)}%</span>
            </label>
            <input
              id="l2-biofilm"
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={biofilmLoad}
              onChange={(e) => {
                const v = Number(e.target.value);
                setBiofilmLoad(v);
                setState(v >= 0.45 ? 'inflamed' : 'healthy');
              }}
              className="pd-slider w-full"
            />
          </div>
        </div>
      }
    />
  );
}

/* ============================================================================
 * 3D SANDBOX 2: GCF COLLECTION TECHNIQUES & PERIOTRON TRANSDUCER LAB
 * ==========================================================================*/
function GcfCollection3D() {
  const [tool, setTool] = useState<CollectionTool>('brill');
  const [holdSeconds, setHoldSeconds] = useState(30);

  const stateRef = useRef({ tool, holdSeconds });
  stateRef.current = { tool, holdSeconds };

  const cameraPresets: ThreeCameraPreset[] = useMemo(
    () => [
      { id: 'crevice', label: 'Sulcus Placement', position: [3.3, 1.9, 4.1], target: [0, 0.35, 0] },
      { id: 'close', label: 'Gingival Margin', position: [1.8, 1.5, 2.8], target: [-0.2, 0.6, 0] },
      { id: 'wide', label: 'Full Apparatus', position: [0.5, 2.4, 5.4], target: [0, 0.5, 0] },
    ],
    [],
  );

  const setupScene = useCallback((ctx: ThreeSceneContext) => {
    const mats = createDentalMaterialSet(ctx.renderer, ctx.isSoftwareGl);
    const root = new THREE.Group();
    ctx.scene.add(root);

    // Tooth crown + root
    const toothGeo = new THREE.CylinderGeometry(0.85, 0.62, 2.5, 28);
    const tooth = new THREE.Mesh(toothGeo, mats.enamel);
    tooth.position.set(-0.9, 0.25, 0);
    tooth.castShadow = true;
    root.add(tooth);

    // Gingiva collar on right side forming sulcus
    const gingivaGeo = new THREE.CylinderGeometry(0.95, 1.2, 1.4, 28, 1, false, -Math.PI * 0.45, Math.PI * 0.9);
    const gingiva = new THREE.Mesh(gingivaGeo, mats.gingiva);
    gingiva.position.set(0.25, -0.35, 0);
    root.add(gingiva);

    // Paper strip (white filter strip with orange handle end)
    const stripGroup = new THREE.Group();
    const whiteTip = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, 0.95, 0.36),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.75 }),
    );
    whiteTip.position.set(0, 0.47, 0);
    const orangeTab = new THREE.Mesh(
      new THREE.BoxGeometry(0.065, 0.6, 0.36),
      new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.5 }),
    );
    orangeTab.position.set(0, 1.24, 0);
    stripGroup.add(whiteTip, orangeTab);
    stripGroup.position.set(-0.08, -0.08, 0);
    stripGroup.rotation.z = -0.25;
    root.add(stripGroup);

    // Modified two-needle crevicular washing assembly
    const needleGroup = new THREE.Group();
    const outerNeedle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.11, 1.5, 16),
      new THREE.MeshPhysicalMaterial({ color: 0x93c5fd, transparent: true, opacity: 0.55, roughness: 0.15 }),
    );
    outerNeedle.position.set(0, 1.0, 0);
    const innerNeedle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.045, 0.045, 2.0, 12),
      mats.stainlessSteel,
    );
    innerNeedle.position.set(0, 0.85, 0);
    needleGroup.add(outerNeedle, innerNeedle);
    needleGroup.position.set(-0.08, 0.2, 0);
    needleGroup.rotation.z = -0.22;
    root.add(needleGroup);

    // Capillary micropipette (glass tube)
    const pipetteGroup = new THREE.Group();
    const glassTube = new THREE.Mesh(
      new THREE.CylinderGeometry(0.065, 0.065, 2.1, 18, 1, true),
      new THREE.MeshPhysicalMaterial({
        color: 0xe0f2fe,
        roughness: 0.1,
        transparent: true,
        opacity: 0.6,
        side: THREE.DoubleSide,
      }),
    );
    glassTube.position.set(0, 1.05, 0);
    const fluidColumn = new THREE.Mesh(
      new THREE.CylinderGeometry(0.048, 0.048, 1.0, 14),
      mats.fluidParticle,
    );
    fluidColumn.position.set(0, 0.5, 0);
    pipetteGroup.add(glassTube, fluidColumn);
    pipetteGroup.position.set(-0.1, 0.35, 0);
    pipetteGroup.rotation.z = -0.28;
    root.add(pipetteGroup);

    return {
      update: (dt: number, elapsed: number) => {
        const { tool: activeTool, holdSeconds: sec } = stateRef.current;

        stripGroup.visible = activeTool === 'loe' || activeTool === 'brill' || activeTool === 'extra';
        needleGroup.visible = activeTool === 'washing';
        pipetteGroup.visible = activeTool === 'micropipette';

        if (activeTool === 'loe') {
          // Superficial at crevice entrance (minimizes irritation)
          stripGroup.position.x = THREE.MathUtils.damp(stripGroup.position.x, -0.05, 7, dt);
          stripGroup.position.y = THREE.MathUtils.damp(stripGroup.position.y, 0.38, 7, dt);
          stripGroup.rotation.z = THREE.MathUtils.damp(stripGroup.rotation.z, -0.35, 7, dt);
        } else if (activeTool === 'brill') {
          // Inserted 1-2 mm into sulcus until mild resistance
          stripGroup.position.x = THREE.MathUtils.damp(stripGroup.position.x, -0.08, 7, dt);
          stripGroup.position.y = THREE.MathUtils.damp(stripGroup.position.y, -0.08, 7, dt);
          stripGroup.rotation.z = THREE.MathUtils.damp(stripGroup.rotation.z, -0.25, 7, dt);
        } else if (activeTool === 'extra') {
          // Adapted overlying tooth, gingiva, and alveolar mucosa
          stripGroup.position.x = THREE.MathUtils.damp(stripGroup.position.x, 0.36, 7, dt);
          stripGroup.position.y = THREE.MathUtils.damp(stripGroup.position.y, -0.1, 7, dt);
          stripGroup.rotation.z = THREE.MathUtils.damp(stripGroup.rotation.z, -0.62, 7, dt);
        }

        // Wetness/capillary fill height responds to holdSeconds (5s..60s)
        const fillRatio = THREE.MathUtils.clamp(sec / 45, 0.15, 1.0);
        if (activeTool === 'micropipette') {
          const wave = 0.04 * Math.sin(elapsed * 2);
          fluidColumn.scale.y = fillRatio + wave;
          fluidColumn.position.y = 0.5 * (fillRatio + wave);
        }
      },
      dispose: () => {
        disposeObject3D(root);
        mats.dispose();
        ctx.scene.remove(root);
      },
    };
  }, []);

  const toolNotes: Record<CollectionTool, string> = {
    loe: 'Loe & Holm-Pederson · Superficial at crevice entrance (minimal irritation)',
    brill: 'Brill Technique · Inserted 1–2 mm until mild resistance for 30s',
    extra: 'Extra-crevicular · Overlying tooth, gingiva & alveolar mucosa',
    washing: 'Modified Two-Needle · Inner ejection + outer suction (healthy gingiva OK)',
    micropipette: 'Krasse & Egelberg (1962) · Undiluted native GCF via capillary action',
  };

  return (
    <ThreeViewport
      title="GCF Collection Apparatus & Placement 3D Lab"
      ariaDescription="Interactive 3D gingival sulcus demonstrating five GCF collection techniques: Loe & Holm-Pederson superficial strip, Brill 1–2 mm intra-crevicular strip, extra-crevicular strip, modified two-needle crevicular washing, and Krasse & Egelberg capillary micropipette."
      cameraPresets={cameraPresets}
      statusReadout={toolNotes[tool]}
      legendItems={[
        { label: 'Tooth', colorHex: '#FBF9F2' },
        { label: 'Gingiva', colorHex: '#E48B98' },
        { label: 'Filter Strip', colorHex: '#EA580C' },
        { label: 'GCF Fluid', colorHex: '#4CC9F0' },
      ]}
      setupScene={setupScene}
      controlsContent={
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="md:col-span-2">
            <span className="block text-[#CBD5E1] font-medium mb-1.5">Collection Technique</span>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  ['loe', 'Loe & Holm-Pederson'],
                  ['brill', 'Brill (1–2 mm)'],
                  ['extra', 'Extra-crevicular'],
                  ['washing', '2-Needle Wash'],
                  ['micropipette', 'Micropipette'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTool(id)}
                  className={`px-2.5 py-1.5 rounded-md font-medium transition-colors whitespace-nowrap shrink-0 ${
                    tool === id
                      ? 'bg-[#C9A24B] text-[#0B1F4D] font-semibold'
                      : 'bg-white/10 text-[#E6E8EC] hover:bg-white/20'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col justify-center">
            <label htmlFor="l2-hold" className="flex justify-between text-[#CBD5E1] font-medium mb-1.5">
              <span>Sampling Duration</span>
              <span className="font-mono tabular-nums text-[#E6C775]">{holdSeconds} s</span>
            </label>
            <input
              id="l2-hold"
              type="range"
              min={5}
              max={60}
              step={5}
              value={holdSeconds}
              onChange={(e) => setHoldSeconds(Number(e.target.value))}
              className="pd-slider w-full"
            />
          </div>
        </div>
      }
    />
  );
}

/* ============================================================================
 * 2D SANDBOX 1: PERIOTRON CAPACITANCE & NINHYDRIN QUANTIFIER (TABLE 2)
 * ==========================================================================*/
function PeriotronQuantifier2D() {
  const [periotron, setPeriotron] = useState(34);
  const [contaminated, setContaminated] = useState(false);

  const mapping =
    periotron <= 20
      ? { level: 'Healthy', gi: 0, badge: 'bg-emerald-50 border-emerald-500 text-emerald-950' }
      : periotron <= 40
        ? { level: 'Mild Inflammation', gi: 1, badge: 'bg-sky-50 border-sky-500 text-sky-950' }
        : periotron <= 80
          ? { level: 'Moderate Inflammation', gi: 2, badge: 'bg-amber-50 border-amber-500 text-amber-950' }
          : { level: 'Severe Inflammation', gi: 3, badge: 'bg-rose-50 border-rose-500 text-rose-950' };

  const estimatedUl = ((periotron / 200) * 2.0).toFixed(2);
  const ninhydrinMm = ((periotron / 200) * 9.5).toFixed(1);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-6 space-y-4">
        <div className="rounded-xl border border-[#E6E8EC] bg-[#FAF8F3] p-4 space-y-3">
          <div className="flex justify-between items-center text-xs font-semibold text-[#0B1F4D]">
            <label htmlFor="periotron-slider">Periotron Digital Readout (Capacitance Units)</label>
            <span className="font-mono tabular-nums text-base text-[#1B3A8C] font-bold">{periotron}</span>
          </div>
          <input
            id="periotron-slider"
            type="range"
            min={0}
            max={200}
            step={1}
            value={periotron}
            onChange={(e) => setPeriotron(Number(e.target.value))}
            className="pd-slider w-full"
          />
          <div className="flex justify-between text-[11px] font-mono text-[#64748B]">
            <span>0–20 Healthy</span>
            <span>21–40 Mild</span>
            <span>41–80 Moderate</span>
            <span>81–200 Severe</span>
          </div>
        </div>

        <div className="rounded-xl border border-[#E6E8EC] bg-white p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#0B1F4D]">Ninhydrin Staining (0.2–2% Alcoholic)</span>
            <span className="font-mono tabular-nums text-xs text-[#1B3A8C]">
              Stained Length: {ninhydrinMm} mm · Vol ~{estimatedUl} µl
            </span>
          </div>
          {/* Visual Periopaper Strip showing purple Ninhydrin stain or Blood contamination */}
          <div className="flex items-center gap-2 p-3 bg-[#FAF8F3] rounded-lg border border-[#E6E8EC]">
            <div className="h-8 flex-1 bg-white border border-[#CBD5E1] rounded overflow-hidden flex">
              <div
                className="h-full transition-all"
                style={{
                  width: `${Math.max(6, (periotron / 200) * 70)}%`,
                  backgroundColor: contaminated ? '#DC2626' : '#6D28D9',
                }}
              />
            </div>
            <div className="w-16 h-8 bg-[#EA580C] rounded text-[10px] text-white font-semibold flex items-center justify-center">
              Handle
            </div>
          </div>

          <div className="flex items-center justify-between pt-1">
            <span className="text-xs text-[#4A5568]">Simulate blood / saliva / plaque contamination:</span>
            <button
              type="button"
              onClick={() => setContaminated((c) => !c)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold border transition-colors ${
                contaminated
                  ? 'bg-rose-600 border-rose-700 text-white'
                  : 'bg-white border-[#D8DDE6] text-[#0B1F4D] hover:border-[#1B3A8C]'
              }`}
            >
              {contaminated ? 'Contaminated!' : 'Clean Sample'}
            </button>
          </div>
        </div>
      </div>

      <div className="lg:col-span-6 space-y-4">
        <div className={`rounded-xl border p-4 ${contaminated ? 'bg-rose-50 border-rose-500 text-rose-950' : mapping.badge}`}>
          <div className="text-xs font-semibold">
            {contaminated ? 'Sample Quality Alert' : 'Table 2 Translation'}
          </div>
          <div className="text-lg font-bold mt-1">
            {contaminated
              ? 'DISCARD SAMPLE — Contaminated with blood, saliva, or plaque'
              : `${mapping.level} · Gingival Index ${mapping.gi}`}
          </div>
          <p className="text-xs mt-1.5 leading-relaxed">
            {contaminated
              ? 'Lecture guideline: Contaminated GCF strips must be discarded immediately because blood/saliva proteins distort capacitance and biomarker concentrations.'
              : 'Periotron measures wetness capacitance between device jaws; standard paper strips absorb 1.2–2 µl (daily total 0.5–2.4 µl).'}
          </p>
        </div>

        <div className="overflow-x-auto rounded-lg border border-[#E6E8EC]">
          <table className="w-full text-xs">
            <thead className="bg-[#0B1F4D] text-white">
              <tr>
                <th className="text-left px-3 py-2 font-semibold">Periotron Reading</th>
                <th className="text-left px-3 py-2 font-semibold">Inflammation Level</th>
                <th className="text-right px-3 py-2 font-semibold">Gingival Index</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6E8EC] bg-white font-mono tabular-nums">
              {[
                ['0–20', 'Healthy', 0],
                ['21–40', 'Mild', 1],
                ['41–80', 'Moderate', 2],
                ['81–200', 'Severe', 3],
              ].map(([range, lvl, gi]) => {
                const active = !contaminated && mapping.gi === gi;
                return (
                  <tr key={String(gi)} className={active ? 'bg-[#C9A24B]/20 font-bold text-[#0B1F4D]' : 'text-[#374151]'}>
                    <td className="px-3 py-2">{range}</td>
                    <td className="px-3 py-2 font-sans">{lvl}</td>
                    <td className="px-3 py-2 text-right">{gi}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 2D SANDBOX 2: GCF COMPOSITION & DIAGNOSTIC BIOMARKERS EXPLORER
 * ==========================================================================*/
const GCF_COMPONENTS: Array<{
  category: Exclude<BiomarkerCategory, 'All'>;
  name: string;
  clinicalRole: string;
}> = [
  { category: 'Cellular', name: 'PMNs, Lymphocytes, Monocytes/Macrophages', clinicalRole: 'Immune phagocytosis & antibacterial defense in sulcus.' },
  { category: 'Cellular', name: 'Bacteria & Desquamated Epithelial Cells', clinicalRole: 'Reflects subgingival microbial load & epithelial turnover.' },
  { category: 'Inorganic', name: 'K⁺, Na⁺, Ca²⁺, Phosphate, Magnesium', clinicalRole: 'Osmotic balance; Ca²⁺ & phosphate participate in calculus mineralization.' },
  { category: 'Organic', name: 'Albumin, Immunoglobulins, Carbohydrates, Lipids', clinicalRole: 'Plasma proteins provide antibody activity & epithelial adhesion.' },
  { category: 'Bacterial', name: 'Endotoxins & Trypsin-like Enzyme', clinicalRole: 'Bacterial virulence factors penetrating sulcular barrier.' },
  { category: 'Enzymes', name: 'Collagenase-2 (MMP-8)', clinicalRole: 'Secreted by neutrophils/fibroblasts/pocket epithelium during tissue destruction.' },
  { category: 'Enzymes', name: 'Neutrophilic Elastase & Phospholipases', clinicalRole: 'Degrades extracellular matrix; lysosomal/microbial origin.' },
  { category: 'Enzymes', name: 'AST, Lactoferrin, Alkaline/Acid Phosphatase, PGE₂', clinicalRole: 'AST & Lactoferrin decrease after therapy; CRP & Substance-P track destruction; miRNAs regulate gene expression.' },
];

const SYSTEMIC_MARKERS = [
  { disease: 'Diabetes Mellitus', change: 'Increased glucose levels in GCF' },
  { disease: 'Kidney Disease', change: 'Elevated urea & altered protein levels' },
  { disease: 'Liver Disease', change: 'Increased lactic acid' },
  { disease: 'Hyperparathyroidism', change: 'Elevated calcium levels' },
  { disease: 'Bone Diseases (Rickets, Paget’s)', change: 'Increased alkaline phosphatase' },
];

function BiomarkersExplorer2D() {
  const [cat, setCat] = useState<BiomarkerCategory>('All');
  const filtered = GCF_COMPONENTS.filter((c) => cat === 'All' || c.category === cat);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5">
        {(['All', 'Cellular', 'Inorganic', 'Organic', 'Bacterial', 'Enzymes'] as const).map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCat(c)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              cat === c ? 'bg-[#1B3A8C] text-white' : 'bg-[#FAF8F3] border border-[#D8DDE6] text-[#0B1F4D]'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
        {filtered.map((item) => (
          <div key={item.name} className="rounded-xl border border-[#E6E8EC] bg-white p-3.5">
            <div className="text-[11px] font-semibold text-[#C9A24B]">{item.category}</div>
            <h5 className="text-xs sm:text-sm font-bold text-[#0B1F4D] mt-0.5">{item.name}</h5>
            <p className="text-xs text-[#4A5568] mt-1.5 leading-relaxed">{item.clinicalRole}</p>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-[#E6E8EC] bg-[#FAF8F3] p-4">
        <h5 className="text-xs font-bold text-[#0B1F4D] mb-2">
          GCF Composition Changes in Systemic Diseases
        </h5>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 text-xs">
          {SYSTEMIC_MARKERS.map((s) => (
            <div key={s.disease} className="bg-white border border-[#E6E8EC] rounded-lg p-2.5">
              <div className="font-bold text-[#1B3A8C]">{s.disease}</div>
              <div className="text-[#4A5568] mt-1">{s.change}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 2D SANDBOX 3: CIRCADIAN PERIODICITY & PHYSIOLOGICAL MODULATORS
 * ==========================================================================*/
function CircadianAndModifiers2D() {
  const [hour, setHour] = useState(14);
  const [pregnancy, setPregnancy] = useState(false);
  const [smoking, setSmoking] = useState(false);
  const [mastication, setMastication] = useState(false);
  const [occlusalTrauma, setOcclusalTrauma] = useState(false);

  // Circadian curve: rises gradually from 6 AM to 10 PM (22:00) and falls overnight
  const getBaseFlow = (h: number) => {
    if (h >= 6 && h <= 22) {
      return 25 + ((h - 6) / 16) * 55;
    }
    const nightOffset = h > 22 ? h - 22 : h + 2;
    return 80 - (nightOffset / 8) * 55;
  };

  const base = getBaseFlow(hour);
  // Note: trauma from occlusion does NOT increase GCF!
  const modifierBoost = (pregnancy ? 28 : 0) + (smoking ? 32 : 0) + (mastication ? 22 : 0);
  const totalIndex = Math.min(140, Math.round(base + modifierBoost));

  const formatHour = (h: number) => {
    const suffix = h >= 12 ? 'PM' : 'AM';
    const h12 = h % 12 === 0 ? 12 : h % 12;
    return `${h12}:00 ${suffix}`;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 bg-white border border-[#E6E8EC] rounded-xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-[#0B1F4D]">24-Hour Circadian GCF Periodicity</span>
          <span className="font-mono tabular-nums text-xs font-bold text-[#1B3A8C]">
            {formatHour(hour)} · Relative Flow Index: {totalIndex}
          </span>
        </div>

        <input
          type="range"
          aria-label="Time of day in hours"
          min={0}
          max={23}
          step={1}
          value={hour}
          onChange={(e) => setHour(Number(e.target.value))}
          className="pd-slider w-full"
        />

        {(() => {
          const toX = (h: number) => 35 + (h / 23) * 420;
          const toY = (h: number) => 125 - (getBaseFlow(h) / 100) * 95;
          const circadianPath = Array.from({ length: 24 }, (_, h) =>
            `${h === 0 ? 'M' : 'L'} ${toX(h).toFixed(1)} ${toY(h).toFixed(1)}`,
          ).join(' ');
          return (
            <svg viewBox="0 0 480 150" className="w-full h-auto bg-[#FAF8F3] rounded-lg border border-[#E6E8EC]">
              <line x1="35" y1="125" x2="455" y2="125" stroke="#94A3B8" strokeWidth="1.5" />
              <path
                d={circadianPath}
                fill="none"
                stroke="#1B3A8C"
                strokeWidth="3"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              <circle
                cx={toX(hour)}
                cy={toY(hour)}
                r="6"
                fill="#C9A24B"
                stroke="#0B1F4D"
                strokeWidth="2"
              />
              <text x={toX(6)} y="140" textAnchor="middle" fontSize="10" fill="#475569">6 AM (Low)</text>
              <text x={toX(22)} y="30" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1B3A8C">10 PM Peak</text>
            </svg>
          );
        })()}
      </div>

      <div className="lg:col-span-5 rounded-xl border border-[#E6E8EC] bg-[#FAF8F3] p-4 space-y-2.5">
        <h4 className="text-xs font-bold text-[#0B1F4D] mb-1">Toggle Non-Inflammatory Modulators</h4>
        {[
          { label: 'Sex Hormones (Pregnancy / Puberty / OCP)', active: pregnancy, toggle: () => setPregnancy((v) => !v), effect: '+ Increases GCF (vascular permeability)' },
          { label: 'Smoking', active: smoking, toggle: () => setSmoking((v) => !v), effect: '+ Immediate transient marked increase' },
          { label: 'Mastication / Toothbrushing / Massage', active: mastication, toggle: () => setMastication((v) => !v), effect: '+ Increases GCF flow' },
          { label: 'Trauma from Occlusion', active: occlusalTrauma, toggle: () => setOcclusalTrauma((v) => !v), effect: '0 Does NOT increase GCF production' },
        ].map((item) => (
          <button
            key={item.label}
            type="button"
            onClick={item.toggle}
            aria-pressed={item.active}
            className={`w-full text-left px-3 py-2.5 rounded-lg border text-xs transition-colors flex flex-col gap-0.5 ${
              item.active
                ? 'bg-[#1B3A8C] border-[#1B3A8C] text-white'
                : 'bg-white border-[#D8DDE6] text-[#0B1F4D] hover:border-[#1B3A8C]'
            }`}
          >
            <span className="font-semibold">{item.label}</span>
            <span className={item.active ? 'text-[#E6C775]' : 'text-[#52607A]'}>{item.effect}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ============================================================================
 * 2D SANDBOX 4: DRUG EXCRETION & GCF PITFALLS SIMULATOR
 * ==========================================================================*/
function DrugsAndPitfalls2D() {
  const [serumDose, setSerumDose] = useState(1.0);
  const [multiplier, setMultiplier] = useState(6);

  const gcfConc = (serumDose * multiplier).toFixed(1);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-6 rounded-xl border border-[#E6E8EC] bg-white p-4 space-y-4">
        <h4 className="text-sm font-bold text-[#0B1F4D]">
          Antibiotic Excretion in GCF (Tetracycline 2–10× Serum)
        </h4>
        <div className="space-y-3 text-xs">
          <div>
            <div className="flex justify-between font-medium text-[#0B1F4D] mb-1">
              <span>Relative Serum Concentration</span>
              <span className="font-mono tabular-nums">{serumDose.toFixed(1)} µg/mL</span>
            </div>
            <input
              type="range"
              aria-label="Serum concentration"
              min={0.5}
              max={3.0}
              step={0.5}
              value={serumDose}
              onChange={(e) => setSerumDose(Number(e.target.value))}
              className="pd-slider w-full"
            />
          </div>
          <div>
            <div className="flex justify-between font-medium text-[#0B1F4D] mb-1">
              <span>GCF Concentration Factor (2–10×)</span>
              <span className="font-mono tabular-nums">{multiplier}×</span>
            </div>
            <input
              type="range"
              aria-label="GCF concentration factor"
              min={2}
              max={10}
              step={1}
              value={multiplier}
              onChange={(e) => setMultiplier(Number(e.target.value))}
              className="pd-slider w-full"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 text-center">
          <div className="rounded-lg bg-[#FAF8F3] border border-[#E6E8EC] p-3">
            <div className="text-[11px] text-[#52607A]">Serum Level</div>
            <div className="text-lg font-mono font-bold text-[#0B1F4D] tabular-nums">{serumDose.toFixed(1)} µg/mL</div>
          </div>
          <div className="rounded-lg bg-[#1B3A8C] text-white p-3">
            <div className="text-[11px] text-[#E6C775]">GCF Pocket Level</div>
            <div className="text-lg font-mono font-bold tabular-nums">{gcfConc} µg/mL</div>
          </div>
        </div>

        <p className="text-xs text-[#4A5568] leading-relaxed">
          High GCF tetracycline concentration inhibits <span className="italic">Aggregatibacter actinomycetemcomitans</span> and anaerobic pathogens. Metronidazole, ampicillin, cephalexin, and rifampicin are also detected in human GCF.
        </p>
      </div>

      <div className="lg:col-span-6 rounded-xl border border-[#E6E8EC] bg-[#FAF8F3] p-4">
        <h4 className="text-sm font-bold text-[#0B1F4D] mb-3">
          5 Problems Associated with GCF Collection
        </h4>
        <ol className="space-y-2 text-xs text-[#374151]">
          {[
            ['1. Contamination', 'Blood, saliva, or plaque contamination invalidates sample — must be discarded.'],
            ['2. Small Sample Size', 'Daily collectible GCF ranges only 0.5–2.4 µl; strips hold ~1.2–2 µl.'],
            ['3. Sampling Time', 'Prolonged sampling at a site alters protein concentrations and skews results.'],
            ['4. Volume Determination', 'Evaporation during handling causes significant volume measurement error.'],
            ['5. Paper Strip Variability', 'Differences in quality/absorbency across paper strip manufacturers.'],
          ].map(([title, desc]) => (
            <li key={title} className="bg-white border border-[#E6E8EC] rounded-lg p-2.5">
              <span className="font-bold text-[#0B1F4D]">{title}: </span>
              <span>{desc}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

export default function Lecture02() {
  return (
    <div className="space-y-8">
      <SandboxShell
        id="l2-3d-1"
        kind="3D Sandbox"
        indexLabel="1 / 2"
        title="Pashley (1976) Sulcular Fluid Flow 3D Model"
        subtitle="Toggle between healthy serum transudate and biofilm-driven inflammatory exudate to observe hydrostatic pressure overcoming lymphatic drainage."
        learningPoint="In health, lymphatics drain most interstitial fluid; in disease, osmotic leakage upregulates GCF."
      >
        <PashleySulcus3D />
      </SandboxShell>

      <SandboxShell
        id="l2-3d-2"
        kind="3D Sandbox"
        indexLabel="2 / 2"
        title="GCF Collection Techniques 3D Apparatus"
        subtitle="Switch between intra-crevicular (Loe & Holm-Pederson vs. Brill 1–2 mm), extra-crevicular strips, modified two-needle washing, and capillary micropipettes."
        learningPoint="Brill's technique inserts 1–2 mm until mild resistance (30 s); micropipettes yield undiluted native GCF."
      >
        <GcfCollection3D />
      </SandboxShell>

      <SandboxShell
        id="l2-2d-1"
        kind="2D Sandbox"
        indexLabel="1 / 4"
        title="Periotron Digital Capacitance & Ninhydrin Lab (Table 2)"
        subtitle="Adjust Periotron capacitance readings (0–200) to convert strip wetness into clinical inflammation severity and Gingival Index scores, or test contamination rejection."
        learningPoint="0–20 Healthy (GI 0), 21–40 Mild (GI 1), 41–80 Moderate (GI 2), 81–200 Severe (GI 3)."
      >
        <PeriotronQuantifier2D />
      </SandboxShell>

      <SandboxShell
        id="l2-2d-2"
        kind="2D Sandbox"
        indexLabel="2 / 4"
        title="GCF Biomarkers & Systemic Disease Matrix (Table 1)"
        subtitle="Filter GCF components across cellular, inorganic, organic, bacterial, and enzymatic classes, alongside systemic disease biomarker shifts."
        learningPoint="MMP-8, Elastase, AST, Lactoferrin, CRP, Substance-P, and miRNAs track periodontal destruction & healing."
      >
        <BiomarkersExplorer2D />
      </SandboxShell>

      <SandboxShell
        id="l2-2d-3"
        kind="2D Sandbox"
        indexLabel="3 / 4"
        title="Circadian Periodicity & Physiological Modulators"
        subtitle="Explore the 6 AM to 10 PM circadian rise in GCF flow and test which physiological triggers increase GCF versus trauma from occlusion."
        learningPoint="Trauma from occlusion does NOT increase GCF; pregnancy, smoking, and coarse mastication do."
      >
        <CircadianAndModifiers2D />
      </SandboxShell>

      <SandboxShell
        id="l2-2d-4"
        kind="2D Sandbox"
        indexLabel="4 / 4"
        title="GCF Antibiotic Excretion & Collection Pitfalls"
        subtitle="Model tetracycline pocket concentration enrichment (2–10× serum) and review the 5 critical methodological pitfalls during clinical sampling."
        learningPoint="Tetracycline reaches 2–10× serum levels in GCF, targeting A. actinomycetemcomitans."
      >
        <DrugsAndPitfalls2D />
      </SandboxShell>
    </div>
  );
}
