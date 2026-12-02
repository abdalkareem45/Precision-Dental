import { useCallback, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { SandboxShell } from '../../components/SandboxShell';
import { ThreeViewport, type ThreeSceneContext } from '../../components/ThreeViewport';
import { createDentalMaterialSet, disposeObject3D } from '../../three/dentalMaterials';
import type { ThreeCameraPreset } from '../../types/lecture';

type StimulusType = 'cold' | 'air' | 'acidic' | 'tactile';
type OcclusionMode = 'open' | 'smear' | 'arginine' | 'laser';
type WearType = 'attrition' | 'abrasion' | 'erosion' | 'bleaching';
type TheoryId = 'di' | 'or' | 'hydro';

const _mat4 = new THREE.Matrix4();
const _pos = new THREE.Vector3();
const _quat = new THREE.Quaternion();
const _scale = new THREE.Vector3();

/* ============================================================================
 * 3D SANDBOX 1: DENTINAL TUBULE HYDRODYNAMIC 3D CUTAWAY
 * ==========================================================================*/
function TubuleHydrodynamic3D() {
  const [stimulus, setStimulus] = useState<StimulusType>('cold');
  const [occlusion, setOcclusion] = useState<OcclusionMode>('open');
  const [explode, setExplode] = useState(0.25);

  const stateRef = useRef({ stimulus, occlusion, explode });
  stateRef.current = { stimulus, occlusion, explode };
  const syncRef = useRef<(() => void) | null>(null);

  const cameraPresets: ThreeCameraPreset[] = useMemo(
    () => [
      { id: 'overview', label: 'Cervical Block', position: [3.6, 2.2, 4.4], target: [0, 0.1, 0] },
      { id: 'lumen', label: 'Tubule Lumen', position: [0.3, 1.5, 4.2], target: [0, 0.25, 0.2] },
      { id: 'pulp', label: 'Pulp–Dentine Border', position: [-3.4, 1.4, 3.4], target: [0, -0.45, 0] },
    ],
    [],
  );

  const setupScene = useCallback((ctx: ThreeSceneContext) => {
    const mats = createDentalMaterialSet(ctx.renderer, ctx.isSoftwareGl);
    const root = new THREE.Group();
    ctx.scene.add(root);

    // 1. Pulp chamber base block (with nerve plexus fibers)
    const pulpGeo = new THREE.BoxGeometry(3.2, 0.55, 2.2);
    const pulpMesh = new THREE.Mesh(pulpGeo, mats.pulp);
    pulpMesh.position.set(0, -0.95, 0);
    pulpMesh.castShadow = true;
    pulpMesh.receiveShadow = true;
    root.add(pulpMesh);

    // Odontoblast layer sitting atop pulp
    const odontoMat = new THREE.MeshStandardMaterial({
      color: 0xe6a15c,
      roughness: 0.45,
      metalness: 0.05,
    });
    const odontoGeo = new THREE.BoxGeometry(3.15, 0.18, 2.15);
    const odontoMesh = new THREE.Mesh(odontoGeo, odontoMat);
    odontoMesh.position.set(0, -0.58, 0);
    root.add(odontoMesh);

    // 2. Dentine structural block (translucent cutaway shell so tubules shine inside)
    const dentinCutMat = new THREE.MeshPhysicalMaterial({
      color: 0xf4e3b2,
      roughness: 0.42,
      metalness: 0.0,
      transparent: true,
      opacity: 0.46,
      depthWrite: false,
    });
    const dentinBlockGeo = new THREE.BoxGeometry(3.2, 1.35, 2.2);
    const dentinBlock = new THREE.Mesh(dentinBlockGeo, dentinCutMat);
    dentinBlock.position.set(0, 0.22, 0);
    root.add(dentinBlock);

    // 3. Instanced dentinal tubules (6 x 4 grid = 24 tubules)
    const cols = 6;
    const rows = 4;
    const tubuleCount = cols * rows;
    const tubuleWallGeo = new THREE.CylinderGeometry(0.11, 0.075, 1.4, 16, 1, true);
    const tubuleWallMat = new THREE.MeshStandardMaterial({
      color: 0xd9be75,
      roughness: 0.5,
      side: THREE.DoubleSide,
    });
    const tubuleWalls = new THREE.InstancedMesh(tubuleWallGeo, tubuleWallMat, tubuleCount);
    tubuleWalls.frustumCulled = false;

    const plugGeo = new THREE.CylinderGeometry(0.105, 0.095, 0.22, 16);
    const plugMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      roughness: 0.28,
      metalness: 0.15,
    });
    const plugMeshes = new THREE.InstancedMesh(plugGeo, plugMat, tubuleCount);
    plugMeshes.frustumCulled = false;

    const coords: Array<{ x: number; z: number }> = [];
    for (let c = 0; c < cols; c += 1) {
      for (let r = 0; r < rows; r += 1) {
        const x = -1.15 + (c / (cols - 1)) * 2.3;
        const z = -0.72 + (r / (rows - 1)) * 1.44;
        coords.push({ x, z });
      }
    }

    coords.forEach((pt, idx) => {
      _pos.set(pt.x, 0.22, pt.z);
      _quat.identity();
      _scale.set(1, 1, 1);
      _mat4.compose(_pos, _quat, _scale);
      tubuleWalls.setMatrixAt(idx, _mat4);
      _pos.set(pt.x, 0.85, pt.z);
      _mat4.compose(_pos, _quat, _scale);
      plugMeshes.setMatrixAt(idx, _mat4);
    });
    tubuleWalls.instanceMatrix.needsUpdate = true;
    plugMeshes.instanceMatrix.needsUpdate = true;
    root.add(tubuleWalls);
    root.add(plugMeshes);

    // 4. Instanced fluid particles inside the tubules (3 per tubule = 72 particles)
    const particleCount = tubuleCount * 3;
    const particleGeo = new THREE.SphereGeometry(0.048, 12, 12);
    const particles = new THREE.InstancedMesh(particleGeo, mats.fluidParticle, particleCount);
    particles.frustumCulled = false;
    root.add(particles);

    // 5. Enamel + Cementum protective cap (exploded upward via slider to expose CEJ)
    const capGroup = new THREE.Group();
    const enamelCapGeo = new THREE.BoxGeometry(1.55, 0.26, 2.22);
    const enamelCap = new THREE.Mesh(enamelCapGeo, mats.enamel);
    enamelCap.position.set(-0.84, 1.05, 0);
    enamelCap.castShadow = true;

    const cementumCapGeo = new THREE.BoxGeometry(1.42, 0.14, 2.22);
    const cementumCap = new THREE.Mesh(cementumCapGeo, mats.cementum);
    cementumCap.position.set(0.9, 1.0, 0);
    cementumCap.castShadow = true;

    capGroup.add(enamelCap, cementumCap);
    root.add(capGroup);

    // 6. Nerve terminal branches inside pulp border (glow intensity varies with fluid flow)
    const nerveMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.4,
      roughness: 0.3,
    });
    const nerveGroup = new THREE.Group();
    for (let i = 0; i < 6; i += 1) {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-1.2 + i * 0.48, -0.85, -0.5),
        new THREE.Vector3(-1.1 + i * 0.48, -0.62, 0),
        new THREE.Vector3(-1.15 + i * 0.48, -0.45, 0.35),
      ]);
      const nGeo = new THREE.TubeGeometry(curve, 14, 0.028, 8, false);
      const nMesh = new THREE.Mesh(nGeo, nerveMat);
      nerveGroup.add(nMesh);
    }
    root.add(nerveGroup);

    // 7. External stimulus wave disc hovering above exposed CEJ dentine
    const stimMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.7,
      transparent: true,
      opacity: 0.65,
    });
    const stimGeo = new THREE.TorusGeometry(0.42, 0.035, 12, 32);
    const stimRing = new THREE.Mesh(stimGeo, stimMat);
    stimRing.rotation.x = Math.PI / 2;
    stimRing.position.set(0.05, 1.48, 0);
    root.add(stimRing);

    let currentExplode = stateRef.current.explode;

    return {
      update: (dt: number, elapsed: number) => {
        const { stimulus: stim, occlusion: occ, explode: targetExplode } = stateRef.current;
        currentExplode = THREE.MathUtils.damp(currentExplode, targetExplode, 7, dt);
        capGroup.position.y = currentExplode * 0.85;

        // Stimulus appearance
        const stimColor =
          stim === 'cold'
            ? 0x38bdf8
            : stim === 'air'
              ? 0xe2e8f0
              : stim === 'acidic'
                ? 0xf97316
                : 0xc9a24b;
        stimMat.color.setHex(stimColor);
        stimMat.emissive.setHex(stimColor);
        const pulse = 1 + Math.sin(elapsed * 4.2) * 0.14;
        stimRing.scale.set(pulse, pulse, 1);

        // Occlusion visibility & tubule width
        const isOccluded = occ !== 'open';
        plugMeshes.visible = isOccluded;
        if (occ === 'smear') plugMat.color.setHex(0xd4b475);
        else if (occ === 'arginine') plugMat.color.setHex(0x60a5fa);
        else if (occ === 'laser') plugMat.color.setHex(0xe2e8f0);

        const radiusScale = occ === 'open' ? 1.18 : occ === 'smear' ? 0.75 : 0.42;
        const flowSpeed =
          (occ === 'open' ? 1.0 : occ === 'smear' ? 0.42 : 0.12) *
          (stim === 'cold' ? 1.45 : stim === 'air' ? 1.25 : stim === 'acidic' ? 1.0 : 0.75);
        const outwardDir = stim === 'tactile' ? -1 : 1; // Cold/air/hypertonic = centrifugal outward

        coords.forEach((pt, idx) => {
          _pos.set(pt.x, 0.22, pt.z);
          _quat.identity();
          _scale.set(radiusScale, 1, radiusScale);
          _mat4.compose(_pos, _quat, _scale);
          tubuleWalls.setMatrixAt(idx, _mat4);
        });
        tubuleWalls.instanceMatrix.needsUpdate = true;

        // Update fluid particles
        for (let i = 0; i < particleCount; i += 1) {
          const tubuleIdx = Math.floor(i / 3);
          const subIdx = i % 3;
          const pt = coords[tubuleIdx];
          const phase = ((elapsed * flowSpeed * 0.75 * outwardDir + subIdx * 0.33 + tubuleIdx * 0.09) % 1 + 1) % 1;
          const y = -0.38 + phase * 1.2;
          _pos.set(pt.x, y, pt.z);
          _quat.identity();
          const pScale = occ === 'open' ? 1.0 : 0.55;
          _scale.set(pScale, pScale, pScale);
          _mat4.compose(_pos, _quat, _scale);
          particles.setMatrixAt(i, _mat4);
        }
        particles.instanceMatrix.needsUpdate = true;

        // Pulp nerve excitation
        const excitation = occ === 'open' ? 0.85 + 0.35 * Math.sin(elapsed * 8) : 0.18;
        nerveMat.emissiveIntensity = excitation;
      },
      dispose: () => {
        disposeObject3D(root);
        mats.dispose();
        ctx.scene.remove(root);
      },
    };
  }, []);

  const stimLabels: Record<StimulusType, string> = {
    cold: 'Cold (~75% pts) · Strong Centrifugal Flow',
    air: 'Evaporative Air Blast · Outward Dehydration',
    acidic: 'Hypertonic / Acidic · Osmotic Shift',
    tactile: 'Tactile Probe · Mechanical Compression',
  };

  return (
    <ThreeViewport
      title="Dentinal Tubule Hydrodynamic Model"
      ariaDescription="Interactive 3D cutaway of exposed cervical dentine showing enamel, cementum with CEJ gap, 24 dentinal tubules, hydrodynamic fluid particles, odontoblast border, and pulpal nerve endings. Switching stimuli alters centrifugal fluid velocity; selecting desensitizing occlusion seals tubule apertures and calms pulpal nerve firing."
      cameraPresets={cameraPresets}
      statusReadout={stimLabels[stimulus]}
      legendItems={[
        { label: 'Enamel', colorHex: '#FBF9F2' },
        { label: 'Dentine Tubules', colorHex: '#D9BE75' },
        { label: 'Fluid Flow', colorHex: '#4CC9F0' },
        { label: 'Pulp Nerves', colorHex: '#FACC15' },
      ]}
      setupScene={setupScene}
      onStateSyncRef={syncRef}
      controlsContent={
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div>
            <span className="block text-[#CBD5E1] font-medium mb-1.5">Trigger Stimulus</span>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  ['cold', 'Cold (75%)'],
                  ['air', 'Air Blast'],
                  ['acidic', 'Acidic/Sweet'],
                  ['tactile', 'Probe'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setStimulus(id)}
                  className={`px-2.5 py-1.5 rounded-md font-medium transition-colors whitespace-nowrap shrink-0 ${
                    stimulus === id
                      ? 'bg-[#1B3A8C] text-white ring-1 ring-[#C9A24B]'
                      : 'bg-white/10 text-[#E6E8EC] hover:bg-white/20'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="block text-[#CBD5E1] font-medium mb-1.5">Tubule Occlusion State</span>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  ['open', 'Open (SEM Wide)'],
                  ['smear', 'Smear Layer'],
                  ['arginine', 'Arginine/SnF₂'],
                  ['laser', 'Er:YAG Melt'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setOcclusion(id)}
                  className={`px-2.5 py-1.5 rounded-md font-medium transition-colors whitespace-nowrap shrink-0 ${
                    occlusion === id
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
            <label htmlFor="l1-explode" className="flex justify-between text-[#CBD5E1] font-medium mb-1.5">
              <span>Explode Enamel / Cementum Cap</span>
              <span className="font-mono tabular-nums text-[#E6C775]">{Math.round(explode * 100)}%</span>
            </label>
            <input
              id="l1-explode"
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
 * 3D SANDBOX 2: TOOTH WEAR MORPHOLOGY & GINGIVAL RECESSION 3D EXPLORER
 * ==========================================================================*/
function ToothWear3D() {
  const [wearType, setWearType] = useState<WearType>('abrasion');
  const [severity, setSeverity] = useState(0.65);
  const [recession, setRecession] = useState(true);

  const stateRef = useRef({ wearType, severity, recession });
  stateRef.current = { wearType, severity, recession };

  const cameraPresets: ThreeCameraPreset[] = useMemo(
    () => [
      { id: 'buccal', label: 'Buccal Cervical (90%)', position: [0.3, 1.3, 4.8], target: [0, 0.35, 0] },
      { id: 'occlusal', label: 'Occlusal Attrition', position: [2.2, 3.8, 2.8], target: [0, 0.9, 0] },
      { id: 'lateral', label: 'Profile Wedge', position: [4.4, 1.1, 1.6], target: [0, 0.2, 0] },
    ],
    [],
  );

  const setupScene = useCallback((ctx: ThreeSceneContext) => {
    const mats = createDentalMaterialSet(ctx.renderer, ctx.isSoftwareGl);
    const root = new THREE.Group();
    ctx.scene.add(root);

    // Alveolar bone base
    const boneGeo = new THREE.BoxGeometry(2.8, 1.2, 2.2);
    const boneMesh = new THREE.Mesh(boneGeo, mats.bone);
    boneMesh.position.set(0, -1.0, 0);
    boneMesh.receiveShadow = true;
    root.add(boneMesh);

    // Gingival collar (shifts apically with gingival recession)
    const gingivaGeo = new THREE.CylinderGeometry(1.05, 1.25, 0.72, 28);
    const gingivaMesh = new THREE.Mesh(gingivaGeo, mats.gingiva);
    gingivaMesh.position.set(0, -0.2, 0);
    gingivaMesh.castShadow = true;
    root.add(gingivaMesh);

    // Tooth root (cementum/dentine)
    const rootPoints = [
      new THREE.Vector2(0.01, -1.3),
      new THREE.Vector2(0.32, -1.0),
      new THREE.Vector2(0.55, -0.35),
      new THREE.Vector2(0.68, 0.25),
    ];
    const rootGeo = new THREE.LatheGeometry(rootPoints, 32);
    const rootMesh = new THREE.Mesh(rootGeo, mats.cementum);
    rootMesh.castShadow = true;
    root.add(rootMesh);

    // Crown enamel (with adjustable top height for attrition)
    const crownGeo = new THREE.CylinderGeometry(0.76, 0.69, 1.3, 32);
    const crownMesh = new THREE.Mesh(crownGeo, mats.enamel);
    crownMesh.position.set(0, 0.9, 0);
    crownMesh.castShadow = true;
    root.add(crownMesh);

    // Attrition exposed occlusal dentine core
    const occlusalDentinGeo = new THREE.CylinderGeometry(0.56, 0.56, 0.14, 28);
    const occlusalDentin = new THREE.Mesh(occlusalDentinGeo, mats.dentin);
    occlusalDentin.position.set(0, 1.52, 0);
    root.add(occlusalDentin);

    // Cervical lesion indicator (V-shaped abrasion notch vs saucer-like erosion)
    const lesionMat = new THREE.MeshStandardMaterial({
      color: 0xd99b26,
      roughness: 0.45,
    });
    const notchGeo = new THREE.CylinderGeometry(0.24, 0.04, 0.75, 16);
    const notchMesh = new THREE.Mesh(notchGeo, lesionMat);
    notchMesh.rotation.z = Math.PI / 2;
    notchMesh.position.set(0, 0.16, 0.58);
    root.add(notchMesh);

    // Bleaching porosity overlay mesh (translucent porous sparkle layer on buccal enamel)
    const porosityMat = new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      emissive: 0x0369a1,
      emissiveIntensity: 0.45,
      transparent: true,
      opacity: 0.35,
      wireframe: true,
    });
    const porosityGeo = new THREE.CylinderGeometry(0.79, 0.72, 1.32, 20, 6);
    const porosityMesh = new THREE.Mesh(porosityGeo, porosityMat);
    porosityMesh.position.set(0, 0.9, 0);
    root.add(porosityMesh);

    let smoothSev = stateRef.current.severity;

    return {
      update: (dt: number) => {
        const { wearType: wType, severity: targetSev, recession: hasRec } = stateRef.current;
        smoothSev = THREE.MathUtils.damp(smoothSev, targetSev, 8, dt);

        // Gingival margin position
        const targetGingivaY = hasRec ? -0.44 : -0.05;
        gingivaMesh.position.y = THREE.MathUtils.damp(gingivaMesh.position.y, targetGingivaY, 8, dt);

        // Reset defaults
        crownMesh.scale.y = 1;
        crownMesh.position.y = 0.9;
        occlusalDentin.visible = false;
        notchMesh.visible = false;
        porosityMesh.visible = false;

        if (wType === 'attrition') {
          const wear = 1 - smoothSev * 0.36;
          crownMesh.scale.y = wear;
          crownMesh.position.y = 0.25 + (1.3 * wear) / 2;
          occlusalDentin.visible = smoothSev > 0.2;
          occlusalDentin.position.y = 0.25 + 1.3 * wear - 0.04;
          occlusalDentin.scale.set(0.5 + smoothSev * 0.65, 1, 0.5 + smoothSev * 0.65);
        } else if (wType === 'abrasion') {
          notchMesh.visible = true;
          notchMesh.scale.set(1.2, 0.7 + smoothSev * 0.9, 0.6 + smoothSev * 0.9);
          lesionMat.color.setHex(0xd99b26);
        } else if (wType === 'erosion') {
          notchMesh.visible = true;
          notchMesh.scale.set(1.6, 1.1 + smoothSev * 0.8, 0.45 + smoothSev * 0.55);
          lesionMat.color.setHex(0xe11d48);
        } else if (wType === 'bleaching') {
          porosityMesh.visible = true;
          porosityMat.opacity = 0.15 + smoothSev * 0.45;
        }
      },
      dispose: () => {
        disposeObject3D(root);
        mats.dispose();
        ctx.scene.remove(root);
      },
    };
  }, []);

  const wearDescriptions: Record<WearType, string> = {
    attrition: 'Attrition · Occlusal wear exposing coronal dentine',
    abrasion: 'Abrasion · Deep V-shaped cervical lesion from brushing',
    erosion: 'Erosion · Acidic saucer-like / wedge destruction',
    bleaching: 'Bleaching · Transient enamel porosity & dehydration (15–65%)',
  };

  return (
    <ThreeViewport
      title="Tooth Wear & Cervical Exposure Explorer"
      ariaDescription="Interactive 3D canine/premolar model demonstrating buccal cervical gingival recession (present in 90% of DH cases) and morphological enamel loss patterns: occlusal attrition, V-shaped mechanical abrasion, acid erosion, and transient bleaching porosity."
      cameraPresets={cameraPresets}
      statusReadout={wearDescriptions[wearType]}
      legendItems={[
        { label: 'Enamel', colorHex: '#FBF9F2' },
        { label: 'Cementum/Dentine', colorHex: '#DCC58C' },
        { label: 'Gingiva', colorHex: '#E48B98' },
        { label: 'Lesion Zone', colorHex: '#D99B26' },
      ]}
      setupScene={setupScene}
      controlsContent={
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div>
            <span className="block text-[#CBD5E1] font-medium mb-1.5">Lesion Mechanism</span>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  ['abrasion', 'Abrasion'],
                  ['attrition', 'Attrition'],
                  ['erosion', 'Erosion'],
                  ['bleaching', 'Bleaching'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setWearType(id)}
                  className={`px-2.5 py-1.5 rounded-md font-medium transition-colors whitespace-nowrap shrink-0 ${
                    wearType === id
                      ? 'bg-[#1B3A8C] text-white ring-1 ring-[#C9A24B]'
                      : 'bg-white/10 text-[#E6E8EC] hover:bg-white/20'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col justify-center">
            <label htmlFor="l1-severity" className="flex justify-between text-[#CBD5E1] font-medium mb-1.5">
              <span>Lesion / Porosity Extent</span>
              <span className="font-mono tabular-nums text-[#E6C775]">{Math.round(severity * 100)}%</span>
            </label>
            <input
              id="l1-severity"
              type="range"
              min={0.1}
              max={1}
              step={0.05}
              value={severity}
              onChange={(e) => setSeverity(Number(e.target.value))}
              className="pd-slider w-full"
            />
          </div>

          <div className="flex items-center justify-between md:justify-end gap-2">
            <span className="text-[#CBD5E1] font-medium">Gingival Recession:</span>
            <button
              type="button"
              onClick={() => setRecession((v) => !v)}
              className={`px-3 py-1.5 rounded-md font-semibold transition-colors whitespace-nowrap shrink-0 ${
                recession
                  ? 'bg-[#C9A24B] text-[#0B1F4D]'
                  : 'bg-white/10 text-[#E6E8EC] hover:bg-white/20'
              }`}
            >
              {recession ? 'Exposed Root (Yes)' : 'Intact Margin (No)'}
            </button>
          </div>
        </div>
      }
    />
  );
}

/* ============================================================================
 * 2D SANDBOX 1: THREE THEORIES COMPARATOR (DI vs OR vs HYDRODYNAMIC)
 * ==========================================================================*/
function TheoriesComparator2D() {
  const [theory, setTheory] = useState<TheoryId>('hydro');

  const details: Record<
    TheoryId,
    {
      name: string;
      status: string;
      mechanism: string;
      shortcomingsOrEvidence: string[];
      accent: string;
    }
  > = {
    di: {
      name: 'Direct Innervation (DI) Theory',
      status: 'Refuted / Insufficient Evidence',
      mechanism:
        'Proposes that nerve endings penetrate dentine all the way to the dentino-enamel junction (DEJ), so direct mechanical stimulation initiates an action potential.',
      shortcomingsOrEvidence: [
        'No evidence that outer dentine (the most sensitive zone) is innervated.',
        'Pain inducers such as bradykinin fail to elicit pain when applied to dentine.',
        'Bathing dentine with local anaesthetic solutions does not block sensitivity (unlike skin).',
      ],
      accent: '#94A3B8',
    },
    or: {
      name: 'Odontoblast Receptor (OR) Theory',
      status: 'Refuted / Unsupported',
      mechanism:
        'Suggests odontoblasts act as sensory receptors themselves and relay electrical signals across synapses to pulpal nerve terminals.',
      shortcomingsOrEvidence: [
        'Majority of studies show odontoblasts are matrix-forming cells, not excitable receptor cells.',
        'No synaptic junctions have been demonstrated between odontoblasts and nerve terminals.',
      ],
      accent: '#D97706',
    },
    hydro: {
      name: 'Fluid Movement / Hydrodynamic Theory (Brännström, 1964)',
      status: 'Most Accepted Mechanism',
      mechanism:
        'Stimuli (cooling, drying, evaporation, hypertonic chemicals) trigger rapid centrifugal movement of dentinal tubule fluid away from the pulp–dentin complex, deforming and activating nerve endings.',
      shortcomingsOrEvidence: [
        'SEM confirms hypersensitive dentine contains widely open dentinal tubules.',
        'Cold is the most common trigger (~75% of patients), driving outward fluid contraction.',
        'Occluding tubules reduces hydraulic conductance and relieves pain.',
      ],
      accent: '#1B3A8C',
    },
  };

  const active = details[theory];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 bg-[#FAF8F3] border border-[#E6E8EC] rounded-xl p-4">
        <div className="flex flex-wrap gap-2 mb-4">
          {(
            [
              ['di', 'A. Direct Innervation'],
              ['or', 'B. Odontoblast Receptor'],
              ['hydro', 'C. Hydrodynamic (Brännström)'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTheory(id)}
              className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                theory === id
                  ? 'bg-[#1B3A8C] text-white'
                  : 'bg-white border border-[#D8DDE6] text-[#0B1F4D] hover:border-[#1B3A8C]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <svg viewBox="0 0 600 290" className="w-full h-auto rounded-lg bg-white border border-[#E6E8EC]" role="img" aria-label={`Schematic diagram of ${active.name}`}>
          {/* Dentine tubule wall */}
          <rect x="60" y="55" width="480" height="170" rx="8" fill="#F4E3B2" stroke="#C9A24B" strokeWidth="1.5" />
          {/* Tubule lumen */}
          <rect x="140" y="75" width="320" height="90" rx="6" fill="#E0F2FE" stroke="#7DD3FC" strokeWidth="1.5" />
          {/* Odontoblast cell body at pulp border */}
          <ellipse cx="140" cy="120" rx="34" ry="44" fill="#F59E0B" stroke="#92400E" strokeWidth="1.5" />
          <text x="140" y="124" textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFFFFF">Odontoblast</text>

          {/* Outer dentine edge */}
          <line x1="460" y1="55" x2="460" y2="225" stroke="#0B1F4D" strokeWidth="2.5" strokeDasharray="5 4" />
          <text x="468" y="72" fontSize="11" fontWeight="600" fill="#0B1F4D">Outer Dentine / Oral Cavity</text>

          {/* Stimulus arrows on right */}
          <path d="M535 120 L475 120" stroke="#DC2626" strokeWidth="3.5" />
          <polygon points="475,120 487,113 487,127" fill="#DC2626" />
          <text x="530" y="104" textAnchor="end" fontSize="11" fontWeight="700" fill="#DC2626">External Stimulus</text>

          {theory === 'di' && (
            <g>
              <path d="M55 155 Q120 150 220 140 T450 120" fill="none" stroke="#16A34A" strokeWidth="3.5" />
              <circle cx="450" cy="120" r="6" fill="#16A34A" />
              <text x="295" y="198" textAnchor="middle" fontSize="12" fontWeight="600" fill="#166534">
                Hypothesized nerve fiber extending to DEJ (lacks histological proof)
              </text>
            </g>
          )}

          {theory === 'or' && (
            <g>
              <path d="M174 120 L452 120" stroke="#D97706" strokeWidth="5" strokeLinecap="round" />
              <circle cx="100" cy="145" r="7" fill="#DC2626" />
              <path d="M55 148 L95 146" stroke="#1B3A8C" strokeWidth="3.5" />
              <text x="100" y="172" textAnchor="middle" fontSize="11" fontWeight="700" fill="#9A3412">
                No synapse found
              </text>
              <text x="310" y="198" textAnchor="middle" fontSize="12" fontWeight="600" fill="#92400E">
                Odontoblast process proposed as excitable transducer
              </text>
            </g>
          )}

          {theory === 'hydro' && (
            <g>
              {/* Centrifugal fluid arrows */}
              <path d="M210 105 L425 105" stroke="#0284C7" strokeWidth="4" />
              <polygon points="435,105 421,98 421,112" fill="#0284C7" />
              <path d="M210 135 L425 135" stroke="#0284C7" strokeWidth="4" />
              <polygon points="435,135 421,128 421,142" fill="#0284C7" />
              {/* Activated nerve terminal around odontoblast */}
              <path d="M55 150 Q90 145 112 132" fill="none" stroke="#1B3A8C" strokeWidth="4" />
              <circle cx="115" cy="130" r="7" fill="#C9A24B" stroke="#0B1F4D" strokeWidth="1.5" />
              <text x="310" y="198" textAnchor="middle" fontSize="12" fontWeight="700" fill="#1B3A8C">
                Rapid outward fluid shift activates pulpal A-delta nerve endings
              </text>
            </g>
          )}

          {/* Brain pain center box */}
          <rect x="20" y="242" width="160" height="34" rx="6" fill="#0B1F4D" />
          <text x="100" y="263" textAnchor="middle" fontSize="11" fontWeight="600" fill="#FAF8F3">
            Pain Signal → CNS
          </text>
          <path d="M75 155 L75 238" stroke="#0B1F4D" strokeWidth="2.5" />
          <polygon points="75,242 69,232 81,232" fill="#0B1F4D" />
        </svg>
      </div>

      <div className="lg:col-span-5 space-y-4">
        <div className="rounded-xl border border-[#D8DDE6] bg-white p-4">
          <div className="text-xs font-semibold text-[#1B3A8C]">{active.status}</div>
          <h4 className="text-base font-bold text-[#0B1F4D] mt-1">{active.name}</h4>
          <p className="text-sm text-[#4A5568] mt-2 leading-relaxed">{active.mechanism}</p>
        </div>

        <div className="rounded-xl border border-[#E6E8EC] bg-[#FAF8F3] p-4">
          <h5 className="text-xs font-bold text-[#0B1F4D] mb-2">
            {theory === 'hydro' ? 'Supporting Clinical & SEM Evidence' : 'Key Scientific Shortcomings'}
          </h5>
          <ul className="space-y-2 text-xs sm:text-sm text-[#374151]">
            {active.shortcomingsOrEvidence.map((item) => (
              <li key={item} className="flex gap-2 leading-relaxed">
                <span className="font-mono text-[#C9A24B] font-bold">•</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 2D SANDBOX 2: DIAGNOSTIC TESTS, VAS/SCHIFF & DIFFERENTIAL RULE-OUT
 * ==========================================================================*/
const DIFFERENTIAL_CONDITIONS = [
  'Dental caries',
  'Failed restorations',
  'Enamel / dentine fracture',
  'Cracked tooth syndrome',
  'Pulpal disease',
  'Gingivitis',
];

function DiagnosisLab2D() {
  const [testType, setTestType] = useState<'air' | 'scratch'>('air');
  const [vas, setVas] = useState(6);
  const [schiff, setSchiff] = useState(2);
  const [ruledOut, setRuledOut] = useState<string[]>([
    'Dental caries',
    'Failed restorations',
    'Cracked tooth syndrome',
  ]);

  const toggleCondition = (cond: string) => {
    setRuledOut((prev) =>
      prev.includes(cond) ? prev.filter((c) => c !== cond) : [...prev, cond],
    );
  };

  const allExcluded = ruledOut.length === DIFFERENTIAL_CONDITIONS.length;

  const schiffText = [
    '0 — No pain response to air blast',
    '1 — Responds to air stimulus; no request to stop',
    '2 — Responds and moves away / requests discontinuation',
    '3 — Severe pain; moves away immediately',
  ][schiff];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-6 space-y-4">
        <div className="rounded-xl border border-[#E6E8EC] bg-[#FAF8F3] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <span className="text-xs font-bold text-[#0B1F4D]">1. Provocation Diagnostic Tests</span>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => setTestType('air')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold ${
                  testType === 'air' ? 'bg-[#1B3A8C] text-white' : 'bg-white border border-[#D8DDE6] text-[#0B1F4D]'
                }`}
              >
                Air Burst Test
              </button>
              <button
                type="button"
                onClick={() => setTestType('scratch')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold ${
                  testType === 'scratch' ? 'bg-[#1B3A8C] text-white' : 'bg-white border border-[#D8DDE6] text-[#0B1F4D]'
                }`}
              >
                Dentine Scratch Test
              </button>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-[#4A5568] leading-relaxed">
            {testType === 'air'
              ? 'Direct a controlled stream of air from a triple syringe over exposed cervical dentine to trigger evaporative fluid movement and grade Schiff response.'
              : 'Gently move a sharp dental probe across exposed cervical dentine to assess localized tactile sensitivity.'}
          </p>
        </div>

        <div className="rounded-xl border border-[#E6E8EC] bg-white p-4 space-y-4">
          <div>
            <div className="flex justify-between text-xs font-semibold text-[#0B1F4D] mb-1.5">
              <span>Visual Analog Scale (VAS: 0 = No Pain, 10 = Worst Pain)</span>
              <span className="font-mono tabular-nums text-[#1B3A8C]">{vas} / 10</span>
            </div>
            <input
              type="range"
              aria-label="Visual Analog Scale pain rating"
              min={0}
              max={10}
              step={1}
              value={vas}
              onChange={(e) => setVas(Number(e.target.value))}
              className="pd-slider w-full"
            />
            <div className="flex justify-between text-[11px] font-mono text-[#64748B] mt-1">
              <span>0 None</span>
              <span>5 Moderate</span>
              <span>10 Worst</span>
            </div>
          </div>

          <div>
            <span className="block text-xs font-semibold text-[#0B1F4D] mb-1.5">
              Schiff’s Scale (Air Blast Response 0–3)
            </span>
            <div className="grid grid-cols-4 gap-2">
              {[0, 1, 2, 3].map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setSchiff(val)}
                  className={`py-2 rounded-lg text-xs font-mono font-semibold border transition-colors ${
                    schiff === val
                      ? 'bg-[#1B3A8C] border-[#1B3A8C] text-white'
                      : 'bg-[#FAF8F3] border-[#D8DDE6] text-[#0B1F4D] hover:border-[#1B3A8C]'
                  }`}
                >
                  Score {val}
                </button>
              ))}
            </div>
            <p className="mt-2 text-xs text-[#4A5568]">{schiffText}</p>
          </div>
        </div>
      </div>

      <div className="lg:col-span-6 rounded-xl border border-[#E6E8EC] bg-[#FAF8F3] p-4 flex flex-col justify-between space-y-4">
        <div>
          <h4 className="text-xs font-bold text-[#0B1F4D] mb-1">
            2. Differential Diagnosis Rule-Out Checklist (Diagnosis of Exclusion)
          </h4>
          <p className="text-xs text-[#4A5568] mb-3">
            DH pain cannot be ascribed to any other dental defect or pathology. Verify each condition is excluded:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {DIFFERENTIAL_CONDITIONS.map((cond) => {
              const checked = ruledOut.includes(cond);
              return (
                <button
                  key={cond}
                  type="button"
                  onClick={() => toggleCondition(cond)}
                  aria-pressed={checked}
                  className={`text-left px-3 py-2.5 rounded-lg border text-xs font-medium transition-colors flex items-center justify-between gap-2 ${
                    checked
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-950'
                      : 'bg-white border-[#D8DDE6] text-[#0B1F4D] hover:border-[#1B3A8C]'
                  }`}
                >
                  <span>{cond}</span>
                  <span className="font-mono text-[11px]">{checked ? 'Ruled out' : 'Pending'}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div
          className={`rounded-lg p-3 border text-xs leading-relaxed ${
            allExcluded
              ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
              : 'bg-amber-50 border-amber-300 text-amber-950'
          }`}
        >
          <span className="font-bold">Diagnostic Status: </span>
          {allExcluded
            ? `All ${DIFFERENTIAL_CONDITIONS.length} alternative pathologies excluded. Consistent with Dentine Hypersensitivity (VAS ${vas}/10, Schiff ${schiff}).`
            : `${DIFFERENTIAL_CONDITIONS.length - ruledOut.length} differential condition(s) still require clinical exclusion before confirming DH.`}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 2D SANDBOX 3: POST-THERAPY TIMELINE & STRESS PATHWAY MAPPER
 * ==========================================================================*/
function PostTherapyAndStress2D() {
  const [weeksPostSrp, setWeeksPostSrp] = useState(1);
  const [stressActive, setStressActive] = useState(true);

  const stageLabel =
    weeksPostSrp === 0
      ? 'Immediately post-scaling: smear layer formed on root surface partially plugs tubules.'
      : weeksPostSrp <= 2
        ? 'Days 2–14 (Peak Week 1): Smear layer dissolves → hydraulic conductance rises & bacterial elements diffuse → 16% develop peak DH.'
        : 'Weeks 3–6+: Natural occlusion of exposed dentinal tubules by salivary/mineral deposits → DH typically subsides.';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-6 rounded-xl border border-[#E6E8EC] bg-white p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-bold text-[#0B1F4D]">
            Post-Periodontal Therapy Kinetics
          </h4>
          <span className="font-mono tabular-nums text-xs font-semibold text-[#1B3A8C]">
            Week {weeksPostSrp}
          </span>
        </div>
        <p className="text-xs text-[#4A5568]">
          16% develop DH after non-surgical therapy (peaking week 1); 26% develop DH 6 months–5 years after surgical therapy.
        </p>

        <input
          type="range"
          aria-label="Weeks after non-surgical periodontal therapy"
          min={0}
          max={6}
          step={1}
          value={weeksPostSrp}
          onChange={(e) => setWeeksPostSrp(Number(e.target.value))}
          className="pd-slider w-full"
        />

        {(() => {
          const weekPoints: Array<[number, number]> = [
            [35, 105],
            [93, 26],
            [151, 56],
            [209, 82],
            [267, 98],
            [325, 107],
            [383, 112],
          ];
          const pathD = weekPoints
            .map(([x, y], idx) => (idx === 0 ? `M ${x} ${y}` : `L ${x} ${y}`))
            .join(' ');
          const [cx, cy] = weekPoints[weeksPostSrp] ?? weekPoints[0];
          return (
            <svg viewBox="0 0 420 150" className="w-full h-auto bg-[#FAF8F3] rounded-lg border border-[#E6E8EC]">
              <line x1="35" y1="125" x2="395" y2="125" stroke="#94A3B8" strokeWidth="1.5" />
              <line x1="35" y1="20" x2="35" y2="125" stroke="#94A3B8" strokeWidth="1.5" />
              {/* Pain intensity curve peaking at week 1 */}
              <path
                d={pathD}
                fill="none"
                stroke="#1B3A8C"
                strokeWidth="3"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              {/* Current week marker */}
              <circle
                cx={cx}
                cy={cy}
                r="6.5"
                fill="#C9A24B"
                stroke="#0B1F4D"
                strokeWidth="2"
              />
              <text x="93" y="16" textAnchor="middle" fontSize="10" fontWeight="700" fill="#DC2626">
                Week 1 Peak (Smear Dissolved)
              </text>
              <text x="390" y="140" textAnchor="end" fontSize="10" fill="#475569">
                Weeks Post-Scaling (0 → 6)
              </text>
            </svg>
          );
        })()}

        <div className="rounded-lg bg-[#FAF8F3] border border-[#E6E8EC] p-3 text-xs text-[#0B1F4D] leading-relaxed">
          {stageLabel}
        </div>
      </div>

      <div className="lg:col-span-6 rounded-xl border border-[#E6E8EC] bg-[#FAF8F3] p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h4 className="text-sm font-bold text-[#0B1F4D]">Stress & DH Multidirectional Pathways</h4>
          <button
            type="button"
            onClick={() => setStressActive((s) => !s)}
            className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors ${
              stressActive ? 'bg-[#1B3A8C] text-white' : 'bg-white border border-[#D8DDE6] text-[#0B1F4D]'
            }`}
          >
            {stressActive ? 'High Stress Active' : 'Stress Managed'}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
          {[
            {
              title: 'Bruxism & Clenching',
              desc: 'Triggers occlusal enamel wear & dentine exposure.',
            },
            {
              title: 'Aggressive Brushing',
              desc: 'Poor hygiene habits causing mechanical gingival recession.',
            },
            {
              title: 'Acidic Dietary Shifts',
              desc: 'Increased acidic intake accelerating chemical erosion.',
            },
            {
              title: 'Neurophysiological & Immune',
              desc: 'Lowers pain threshold & weakens immune control of periodontitis.',
            },
          ].map((node) => (
            <div
              key={node.title}
              className={`rounded-lg border p-3 transition-colors ${
                stressActive
                  ? 'bg-white border-[#C9A24B] text-[#0B1F4D]'
                  : 'bg-white/70 border-[#E6E8EC] text-[#64748B]'
              }`}
            >
              <div className="font-bold text-[#0B1F4D]">{node.title}</div>
              <p className="mt-1 leading-relaxed">{node.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 2D SANDBOX 4: THERAPEUTIC AGENTS & MANAGEMENT PLANNER
 * ==========================================================================*/
const THERAPIES = [
  {
    id: 'kno3',
    setting: 'At-Home',
    name: 'Potassium Salts (KNO₃)',
    mechanism: 'Numb nerve fibers by increasing extracellular potassium ion concentration.',
    example: 'Sensodyne toothpaste / gels',
  },
  {
    id: 'fluoride',
    setting: 'At-Home',
    name: 'Fluoride Compounds (NaF, SnF₂)',
    mechanism: 'Occlude dentinal tubules and promote mineral remineralization.',
    example: 'Stannous fluoride toothpaste',
  },
  {
    id: 'arginine',
    setting: 'At-Home',
    name: '8% Arginine-Based Paste',
    mechanism: 'Forms a calcium-rich plug layer to occlude exposed dentinal tubules.',
    example: 'Colgate Sensitive Pro-Relief',
  },
  {
    id: 'biomin',
    setting: 'At-Home',
    name: 'Bioactive Glass & Nano-HA',
    mechanism: 'Remineralize tooth surface and seal open tubule orifices.',
    example: 'BioMin® toothpaste',
  },
  {
    id: 'lllt',
    setting: 'In-Office',
    name: 'Low-Level Laser Therapy (LLLT)',
    mechanism: 'Modulates nerve activity and promotes remineralization across multiple sessions.',
    example: 'Multiple-session relief',
  },
  {
    id: 'sdf',
    setting: 'In-Office',
    name: 'Fluoride Varnishes & SDF',
    mechanism: 'Occlude tubules and reduce dentine permeability. Warn patients: SDF may cause temporary discoloration.',
    example: 'NaF varnish / Silver Diamine Fluoride',
  },
  {
    id: 'gluma',
    setting: 'In-Office',
    name: 'Resin Adhesive Agents (e.g., Gluma)',
    mechanism: 'Physically seal dentinal tubules with resin-based materials; ideal for severe sensitivity.',
    example: 'Gluma desensitizer',
  },
  {
    id: 'laser',
    setting: 'In-Office',
    name: 'Er:YAG / Nd:YAG Laser Irradiation',
    mechanism: 'Melt and recrystallize dentine to occlude tubules; use low-power settings to avoid charring.',
    example: 'High-power laser desensitizing',
  },
];

function TherapyAndManagement2D() {
  const [filter, setFilter] = useState<'All' | 'At-Home' | 'In-Office'>('All');
  const [profile, setProfile] = useState<'recession' | 'wear'>('recession');

  const visibleTherapies = THERAPIES.filter((t) => filter === 'All' || t.setting === filter);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 bg-[#FAF8F3] p-1 rounded-lg border border-[#E6E8EC]">
          {(['All', 'At-Home', 'In-Office'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                filter === tab ? 'bg-[#1B3A8C] text-white' : 'text-[#0B1F4D] hover:bg-white'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5 bg-[#FAF8F3] p-1 rounded-lg border border-[#E6E8EC]">
          <button
            type="button"
            onClick={() => setProfile('recession')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
              profile === 'recession' ? 'bg-[#C9A24B] text-[#0B1F4D]' : 'text-[#0B1F4D]'
            }`}
          >
            Pathway: Gingival Recession
          </button>
          <button
            type="button"
            onClick={() => setProfile('wear')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
              profile === 'wear' ? 'bg-[#C9A24B] text-[#0B1F4D]' : 'text-[#0B1F4D]'
            }`}
          >
            Pathway: Tooth Surface Loss
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {visibleTherapies.map((t) => (
          <div key={t.id} className="rounded-xl border border-[#E6E8EC] bg-white p-3.5 flex flex-col justify-between">
            <div>
              <div className="text-[11px] font-semibold text-[#1B3A8C]">{t.setting}</div>
              <h5 className="text-sm font-bold text-[#0B1F4D] mt-0.5">{t.name}</h5>
              <p className="text-xs text-[#4A5568] mt-1.5 leading-relaxed">{t.mechanism}</p>
            </div>
            <div className="mt-3 pt-2 border-t border-[#E6E8EC] text-[11px] font-medium text-[#52607A]">
              {t.example}
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-[#D8DDE6] bg-[#FAF8F3] p-4">
        <h5 className="text-sm font-bold text-[#0B1F4D] mb-2">
          {profile === 'recession'
            ? 'Management Strategy: Gingival Recession / Periodontal Disease'
            : 'Management Strategy: Tooth Surface Loss (Attrition / Abrasion / Erosion)'}
        </h5>
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs text-[#374151]">
          {profile === 'recession' ? (
            <>
              <li>• Avoid aggressive brushing, excessive force, hard brushes, and abrasive pastes.</li>
              <li>• Recommend single-tufted toothbrushes for targeted recession area cleaning.</li>
              <li>• Treat inflammatory periodontal disease & reduce acidic dietary intake.</li>
              <li>• Combine at-home (KNO₃, SnF₂, SrCl₂) & in-office NaF varnish; root-coverage surgery/LASER evidence remains limited.</li>
            </>
          ) : (
            <>
              <li>• Brush at least 2 hours after acidic drinks; avoid hard brushes & abrasive pastes.</li>
              <li>• Refer to medical practitioner if gastric acid reflux (GERD) or vomiting is evident.</li>
              <li>• Apply at-home & in-office desensitizing agents plus regular review.</li>
              <li>• Conservative direct adhesive composite restorations; root canal therapy only in extreme refractory cases.</li>
            </>
          )}
        </ul>
      </div>
    </div>
  );
}

export default function Lecture01() {
  return (
    <div className="space-y-8">
      <SandboxShell
        id="l1-3d-1"
        kind="3D Sandbox"
        indexLabel="1 / 2"
        title="Dentinal Tubule Hydrodynamic 3D Cutaway"
        subtitle="Explore how external thermal, evaporative, and osmotic stimuli drive rapid centrifugal fluid movement through open dentinal tubules—and how desensitizing occlusion calms pulpal nerve firing."
        learningPoint="Widely open tubules (SEM) allow Brännström fluid shifts; occlusion reduces hydraulic conductance."
      >
        <TubuleHydrodynamic3D />
      </SandboxShell>

      <SandboxShell
        id="l1-3d-2"
        kind="3D Sandbox"
        indexLabel="2 / 2"
        title="Tooth Wear Morphology & Cervical Exposure Explorer"
        subtitle="Compare occlusal attrition, V-shaped cervical abrasion, acidic saucer/wedge erosion, and post-bleaching enamel porosity alongside gingival recession."
        learningPoint="Buccal cervical regions account for 90% of DH cases; canines and 1st premolars are most affected."
      >
        <ToothWear3D />
      </SandboxShell>

      <SandboxShell
        id="l1-2d-1"
        kind="2D Sandbox"
        indexLabel="1 / 4"
        title="Mechanistic Theories Comparator (DI vs. OR vs. Hydrodynamic)"
        subtitle="Contrast Direct Innervation, Odontoblast Receptor, and Brännström's Hydrodynamic theories with their experimental evidence and shortcomings."
        learningPoint="Bradykinin & topical anaesthetics fail on dentine, refuting direct outer dentine innervation."
      >
        <TheoriesComparator2D />
      </SandboxShell>

      <SandboxShell
        id="l1-2d-2"
        kind="2D Sandbox"
        indexLabel="2 / 4"
        title="Diagnostic Provocation, Pain Scales & Exclusion Checklist"
        subtitle="Simulate air burst and dentine scratch testing with VAS (0–10) and Schiff (0–3) scoring while ruling out alternative dental pathologies."
        learningPoint="DH is a diagnosis of exclusion—caries, cracked tooth, failed restorations, and pulpitis must be ruled out."
      >
        <DiagnosisLab2D />
      </SandboxShell>

      <SandboxShell
        id="l1-2d-3"
        kind="2D Sandbox"
        indexLabel="3 / 4"
        title="Post-Therapy Kinetics & Stress Pathway Mapper"
        subtitle="Scrub through weeks 0–6 post-scaling to see smear layer dissolution (Week 1 peak) followed by natural mineral tubule occlusion, plus stress-mediated pathways."
        learningPoint="16% develop DH after non-surgical therapy; 26% 6 months–5 years after periodontal surgery."
      >
        <PostTherapyAndStress2D />
      </SandboxShell>

      <SandboxShell
        id="l1-2d-4"
        kind="2D Sandbox"
        indexLabel="4 / 4"
        title="At-Home & In-Office Desensitizing Agent Matrix"
        subtitle="Filter desensitizing therapies by mechanism (nerve numbing vs. tubule occlusion) and match management steps to gingival recession versus tooth surface loss."
        learningPoint="Wait ≥2 hours after acidic drinks before brushing; inform patients of temporary SDF discoloration."
      >
        <TherapyAndManagement2D />
      </SandboxShell>
    </div>
  );
}
