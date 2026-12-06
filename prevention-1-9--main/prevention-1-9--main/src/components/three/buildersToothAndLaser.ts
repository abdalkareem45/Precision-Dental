import * as THREE from 'three';
import {
  BuiltDentalScene,
  SceneUpdateParams,
  _tmpDummy,
  createEnamelStriationTexture,
  createMolarProfileLathe,
  disposeObjectTree,
  tagInteractable,
} from './sceneMaterials';

export function buildToothCariesCrystalScene(isSoftwareGl: boolean): BuiltDentalScene {
  const root = new THREE.Group();
  const interactables: THREE.Object3D[] = [];
  const enamelTex = createEnamelStriationTexture();

  // Base clinical pedestal
  const baseMat = new THREE.MeshStandardMaterial({
    color: 0x1b3a8c,
    roughness: 0.35,
    metalness: 0.65,
  });
  const baseRing = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.85, 0.16, 48), baseMat);
  baseRing.position.y = -1.78;
  baseRing.receiveShadow = true;
  root.add(baseRing);

  // Gingiva / alveolar collar (multi-part)
  const gingivaMat = new THREE.MeshPhysicalMaterial({
    color: 0xd97384,
    roughness: 0.42,
    metalness: 0.02,
    clearcoat: 0.4,
  });
  const gingivaMesh = new THREE.Mesh(new THREE.TorusGeometry(0.84, 0.24, 20, 48), gingivaMat);
  gingivaMesh.rotation.x = Math.PI / 2;
  gingivaMesh.position.y = -0.15;
  gingivaMesh.castShadow = true;
  gingivaMesh.receiveShadow = true;
  root.add(gingivaMesh);
  tagInteractable(gingivaMesh, 'gingiva', interactables);

  // Roots (2 sculpted roots)
  const rootMat = new THREE.MeshStandardMaterial({
    color: 0xe3cf9e,
    roughness: 0.55,
    metalness: 0.05,
  });
  const rootGroup = new THREE.Group();
  const rootGeo = new THREE.ConeGeometry(0.32, 1.45, 24);
  rootGeo.rotateX(Math.PI);
  const rootLeft = new THREE.Mesh(rootGeo, rootMat);
  rootLeft.position.set(-0.34, -0.82, 0);
  rootLeft.rotation.z = -0.12;
  const rootRight = new THREE.Mesh(rootGeo, rootMat);
  rootRight.position.set(0.34, -0.82, 0);
  rootRight.rotation.z = 0.12;
  rootGroup.add(rootLeft, rootRight);
  root.add(rootGroup);
  tagInteractable(rootGroup, 'cementum', interactables);

  // Dentin core
  const dentinMat = new THREE.MeshStandardMaterial({
    color: 0xe8d08e,
    roughness: 0.48,
    metalness: 0.05,
  });
  const dentinGeo = createMolarProfileLathe(0.82, 0.4);
  const dentinMesh = new THREE.Mesh(dentinGeo, dentinMat);
  dentinMesh.position.y = -0.05;
  dentinMesh.castShadow = true;
  root.add(dentinMesh);
  tagInteractable(dentinMesh, 'dentin', interactables);

  // Pulp chamber & horns
  const pulpMat = new THREE.MeshPhysicalMaterial({
    color: 0xc92a3e,
    emissive: 0x3b0712,
    emissiveIntensity: 0.35,
    roughness: 0.3,
    metalness: 0.05,
  });
  const pulpGroup = new THREE.Group();
  const pulpCore = new THREE.Mesh(new THREE.SphereGeometry(0.38, 24, 20), pulpMat);
  pulpCore.scale.set(1, 1.25, 0.85);
  pulpCore.position.y = 0.35;
  const horn1 = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.45, 16), pulpMat);
  horn1.position.set(-0.22, 0.72, 0);
  const horn2 = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.45, 16), pulpMat);
  horn2.position.set(0.22, 0.72, 0);
  const canal1 = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.025, 1.2, 12), pulpMat);
  canal1.position.set(-0.3, -0.45, 0);
  canal1.rotation.z = -0.1;
  const canal2 = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.025, 1.2, 12), pulpMat);
  canal2.position.set(0.3, -0.45, 0);
  canal2.rotation.z = 0.1;
  pulpGroup.add(pulpCore, horn1, horn2, canal1, canal2);
  root.add(pulpGroup);
  tagInteractable(pulpGroup, 'pulp', interactables);

  // Translucent outer Enamel Crown + 4 sculpted occlusal cusps
  const enamelMat = new THREE.MeshPhysicalMaterial({
    color: 0xfaf6eb,
    map: enamelTex,
    roughness: 0.16,
    metalness: 0.02,
    clearcoat: 0.9,
    clearcoatRoughness: 0.1,
    transparent: true,
    opacity: isSoftwareGl ? 0.58 : 0.72,
    depthWrite: false,
  });
  const enamelGroup = new THREE.Group();
  const crownShell = new THREE.Mesh(createMolarProfileLathe(1.04, 0.12), enamelMat);
  enamelGroup.add(crownShell);
  const cuspGeo = new THREE.SphereGeometry(0.42, 24, 18);
  const cuspOffsets: [number, number, number][] = [
    [-0.4, 1.22, 0.36],
    [0.4, 1.22, 0.36],
    [-0.4, 1.22, -0.36],
    [0.4, 1.22, -0.36],
  ];
  cuspOffsets.forEach(([x, y, z]) => {
    const c = new THREE.Mesh(cuspGeo, enamelMat);
    c.scale.set(1, 0.65, 1);
    c.position.set(x, y, z);
    enamelGroup.add(c);
  });
  root.add(enamelGroup);
  tagInteractable(enamelGroup, 'enamel', interactables);

  // Carious Lesion / Fluorapatite / CaF2 / Restoration indicator mesh
  const lesionMat = new THREE.MeshStandardMaterial({
    color: 0xd97706,
    roughness: 0.7,
    metalness: 0.08,
    emissive: 0x451a03,
    emissiveIntensity: 0.25,
  });
  const lesionMesh = new THREE.Mesh(new THREE.SphereGeometry(0.32, 24, 18), lesionMat);
  lesionMesh.position.set(0, 1.18, 0);
  root.add(lesionMesh);
  tagInteractable(lesionMesh, 'lesion', interactables);

  // Protective / Fluoride Crystal Lattice coating (for fluoride & CPP-ACP modes)
  const shieldMat = new THREE.MeshPhysicalMaterial({
    color: 0x38bdf8,
    roughness: 0.15,
    metalness: 0.1,
    transparent: true,
    opacity: 0.38,
    clearcoat: 1.0,
    depthWrite: false,
  });
  const shieldMesh = new THREE.Mesh(createMolarProfileLathe(1.09, 0.08), shieldMat);
  shieldMesh.visible = false;
  root.add(shieldMesh);
  tagInteractable(shieldMesh, 'caf2', interactables);

  // Secondary incisor/arch satellite teeth for ECC & root-caries comparisons
  const archGroup = new THREE.Group();
  const incisorMat = new THREE.MeshPhysicalMaterial({
    color: 0xfbf8ef,
    roughness: 0.2,
    clearcoat: 0.7,
  });
  for (let i = -2; i <= 2; i++) {
    if (i === 0) continue;
    const t = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.65, 8, 16), incisorMat);
    t.position.set(i * 0.62, 0.45, -Math.abs(i) * 0.18 + 0.3);
    archGroup.add(t);
  }
  archGroup.visible = false;
  root.add(archGroup);

  // Instanced ions / mineral flux (Ca2+, PO4^3-, F-, H+)
  const ionCount = 48;
  const ionMat = new THREE.MeshStandardMaterial({
    color: 0xc9a24b,
    roughness: 0.25,
    metalness: 0.45,
  });
  const ionMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(0.055, 12, 10), ionMat, ionCount);
  ionMesh.frustumCulled = false;
  root.add(ionMesh);
  tagInteractable(ionMesh, 'ions', interactables);

  let currentExplode = 0;

  const update = (p: SceneUpdateParams) => {
    const targetExplode = p.exploded ? 1 : 0;
    currentExplode = THREE.MathUtils.damp(currentExplode, targetExplode, 6, p.delta);

    // Exploded view spreads enamel, dentin, pulp, and gingiva cleanly
    enamelGroup.position.y = currentExplode * 0.85;
    dentinMesh.position.y = -0.05 + currentExplode * 0.18;
    pulpGroup.position.z = currentExplode * 0.55;
    gingivaMesh.position.y = -0.15 - currentExplode * 0.35;
    rootGroup.position.y = -currentExplode * 0.4;

    if (p.variant === 'elderly-root-caries') {
      const ageNorm = (p.primary - 25) / 65; // 0..1
      const recNorm = p.secondary / 100;
      gingivaMesh.position.y = -0.15 - recNorm * 0.52 - currentExplode * 0.3;
      const pulpScale = THREE.MathUtils.clamp(1 - ageNorm * 0.58, 0.38, 1);
      pulpGroup.scale.set(pulpScale, pulpScale, pulpScale);
      dentinMat.color.setHex(0xe8d08e).lerp(new THREE.Color(0x9a7b4f), ageNorm * 0.7);
      enamelGroup.scale.setScalar(1 - ageNorm * 0.06);
      lesionMesh.position.set(0.68, -0.08, 0.15);
      const lesionScale = 0.35 + recNorm * 0.75;
      lesionMesh.scale.setScalar(lesionScale);

      if (p.mode === 'shallow') {
        lesionMat.color.setHex(0xd97706);
        shieldMesh.visible = true;
        shieldMat.color.setHex(0x38bdf8);
      } else if (p.mode === 'gic') {
        lesionMat.color.setHex(0xe2e8f0);
        shieldMesh.visible = true;
        shieldMat.color.setHex(0x10b981);
      } else {
        lesionMat.color.setHex(0x94a3b8);
        shieldMesh.visible = false;
      }
    } else if (p.variant === 'ecc-vulnerability') {
      archGroup.visible = true;
      const sugarNorm = p.primary / 8;
      const fluNorm = p.secondary / 100;
      lesionMesh.position.set(0, 0.85, 0.82);
      const severity = Math.max(0.15, sugarNorm * (1 - fluNorm * 0.65));
      lesionMesh.scale.set(severity * 1.4, severity * 0.9, severity * 0.7);
      lesionMat.color.setHex(p.mode === 'protected' ? 0x38bdf8 : p.mode === 'ortho' ? 0xf59e0b : 0xfef3c7);
      shieldMesh.visible = fluNorm > 0.35 || p.mode === 'protected';
      shieldMat.opacity = 0.15 + fluNorm * 0.35;
    } else if (p.variant === 'topical-fluoride-reaction') {
      const tNorm = p.primary / 4; // 0..4 min
      shieldMesh.visible = tNorm > 0.05;
      shieldMat.opacity = 0.1 + tNorm * 0.42;
      if (p.mode === 'naf') {
        shieldMat.color.setHex(0x38bdf8);
        lesionMat.color.setHex(0xfef08a);
      } else if (p.mode === 'snf2') {
        shieldMat.color.setHex(0xc9a24b);
        lesionMat.color.setHex(0x78350f);
      } else if (p.mode === 'apf') {
        shieldMat.color.setHex(0xa855f7);
        lesionMat.color.setHex(0xfb923c);
      } else {
        shieldMat.color.setHex(0x64748b);
        lesionMat.color.setHex(0x1e293b);
      }
      lesionMesh.position.set(0, 1.2, 0);
      lesionMesh.scale.setScalar(0.55 + (1 - tNorm) * 0.45);
    } else if (p.variant === 'saliva-buffer-film') {
      const phNorm = THREE.MathUtils.clamp((p.primary - 4.2) / 3.2, 0, 1);
      const filmNorm = p.secondary / 120;
      shieldMesh.visible = true;
      shieldMat.color.setHex(phNorm > 0.45 ? 0x0ea5e9 : 0xef4444);
      shieldMat.opacity = 0.12 + filmNorm * 0.42;
      lesionMesh.position.set(0, 1.24, 0);
      lesionMesh.scale.setScalar(THREE.MathUtils.clamp(1.25 - phNorm, 0.2, 1.2));
      lesionMat.color.setHex(phNorm < 0.4 ? 0xef4444 : 0xfbbf24);
    } else if (p.variant === 'dentifrice-tubules') {
      const abrasionNorm = p.primary / 100;
      lesionMesh.position.set(0.72, 0.0, 0.2);
      lesionMesh.scale.set(0.45 + abrasionNorm * 0.75, 0.35, 0.55);
      lesionMat.color.setHex(p.mode === 'cpp-acp' ? 0x38bdf8 : p.mode === 'kno3' ? 0x22c55e : 0xf59e0b);
      shieldMesh.visible = p.mode === 'cpp-acp';
      pulpMat.emissiveIntensity = p.mode === 'kno3' ? 0.12 : 0.55;
    } else if (p.variant === 'iceberg-ecm-depth') {
      const sensNorm = p.primary / 100;
      lesionMesh.position.set(0, 1.15 - sensNorm * 0.45, 0);
      lesionMesh.scale.setScalar(0.4 + sensNorm * 0.9);
      lesionMat.color.setHex(p.mode === 'ecm' ? 0x06b6d4 : p.mode === 'bitewing' ? 0x6366f1 : 0xf59e0b);
      enamelMat.opacity = p.mode === 'bitewing' ? 0.32 : 0.68;
    } else {
      // enamel-sieve-stages (Lec 23)
      const phNorm = THREE.MathUtils.clamp((p.primary - 4.5) / 2.7, 0, 1);
      const fNorm = p.secondary / 100;
      const stageDepth = p.mode === 'stage3' ? 1.1 : p.mode === 'stage2' ? 0.75 : 0.4;
      lesionMesh.position.set(0, 1.28 - stageDepth * 0.35, 0);
      lesionMesh.scale.setScalar(stageDepth * (1.15 - phNorm * 0.45));
      lesionMat.color.setHex(p.mode === 'stage3' ? 0x7c2d12 : p.mode === 'stage2' ? 0xb45309 : 0xfef9c3);
      shieldMesh.visible = fNorm > 0.2;
      shieldMat.opacity = 0.1 + fNorm * 0.35;
      shieldMat.color.setHex(0x38bdf8);
    }

    // Animate Ca2+ / PO4 / F- / H+ ions orbiting & diffusing
    const isDemineralizing =
      (p.variant === 'saliva-buffer-film' || p.variant === 'enamel-sieve-stages') && p.primary < 5.5;
    ionMat.color.setHex(isDemineralizing ? 0xef4444 : 0xc9a24b);

    for (let i = 0; i < ionCount; i++) {
      const angle = (i / ionCount) * Math.PI * 2 + p.elapsed * (isDemineralizing ? 1.3 : 0.7);
      const radialBase = isDemineralizing ? 1.15 + ((p.elapsed * 0.5 + i * 0.13) % 0.8) : 1.75 - ((p.elapsed * 0.4 + i * 0.11) % 0.7);
      const y = -0.3 + ((i % 7) / 6) * 2.1 + Math.sin(p.elapsed * 2 + i) * 0.08;
      _tmpDummy.position.set(Math.cos(angle) * radialBase, y, Math.sin(angle) * radialBase);
      _tmpDummy.scale.setScalar(0.8 + 0.3 * Math.sin(p.elapsed * 3 + i));
      _tmpDummy.updateMatrix();
      ionMesh.setMatrixAt(i, _tmpDummy.matrix);
    }
    ionMesh.instanceMatrix.needsUpdate = true;
  };

  return {
    root,
    interactables,
    update,
    dispose: () => {
      enamelTex.dispose();
      disposeObjectTree(root);
    },
  };
}

export function buildLaserOpticsScene(): BuiltDentalScene {
  const root = new THREE.Group();
  const interactables: THREE.Object3D[] = [];

  // Enamel & Dentin Optical Slab
  const enamelBlockMat = new THREE.MeshPhysicalMaterial({
    color: 0xf7f3e8,
    roughness: 0.12,
    metalness: 0.02,
    clearcoat: 0.95,
    transparent: true,
    opacity: 0.65,
  });
  const enamelBlock = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.75, 2.0), enamelBlockMat);
  enamelBlock.position.y = -0.25;
  enamelBlock.receiveShadow = true;
  root.add(enamelBlock);
  tagInteractable(enamelBlock, 'enamel', interactables);

  const dentinBlockMat = new THREE.MeshStandardMaterial({
    color: 0xe2c785,
    roughness: 0.52,
    metalness: 0.04,
  });
  const dentinBlock = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.85, 2.0), dentinBlockMat);
  dentinBlock.position.y = -1.06;
  dentinBlock.receiveShadow = true;
  root.add(dentinBlock);
  tagInteractable(dentinBlock, 'dentin', interactables);

  // Laser Handpiece Assembly (3-part composite)
  const handpieceGroup = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x1b3a8c, roughness: 0.25, metalness: 0.78 });
  const goldCollarMat = new THREE.MeshStandardMaterial({ color: 0xc9a24b, roughness: 0.2, metalness: 0.88 });
  const tipMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.18, metalness: 0.9 });

  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 1.5, 24), bodyMat);
  barrel.position.y = 0.85;
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.18, 24), goldCollarMat);
  collar.position.y = 0.15;
  const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.1, 0.45, 20), tipMat);
  tip.position.y = -0.15;
  handpieceGroup.add(barrel, collar, tip);
  handpieceGroup.position.set(-1.3, 1.35, 0);
  root.add(handpieceGroup);
  tagInteractable(handpieceGroup, 'beam', interactables);

  // Incident, Reflected, Refracted/Transmitted & Absorbed beams
  const beamMat = new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.9 });
  const incidentBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.1, 16), beamMat);
  root.add(incidentBeam);

  const reflectMat = new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.55 });
  const reflectedBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.8, 16), reflectMat);
  root.add(reflectedBeam);

  const refractMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.55 });
  const refractedBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.5, 16), refractMat);
  root.add(refractedBeam);

  // Surface thermal / crystal fusion dome
  const spotMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xd97706,
    emissiveIntensity: 0.8,
    roughness: 0.3,
  });
  const impactSpot = new THREE.Mesh(new THREE.SphereGeometry(0.22, 24, 18), spotMat);
  impactSpot.position.set(0, 0.12, 0);
  impactSpot.scale.set(1.4, 0.35, 1.4);
  root.add(impactSpot);
  tagInteractable(impactSpot, 'surface', interactables);

  // Scattered photons / trapped Ca-P-F ions
  const scatterCount = 36;
  const scatterMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xf59e0b, emissiveIntensity: 0.4 });
  const scatterMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(0.048, 10, 8), scatterMat, scatterCount);
  scatterMesh.frustumCulled = false;
  root.add(scatterMesh);
  tagInteractable(scatterMesh, 'scatter', interactables);

  // Hydroxyapatite crystal hexagons (for enamel-modification variant)
  const prismGroup = new THREE.Group();
  const prismMat = new THREE.MeshPhysicalMaterial({ color: 0xede9fe, roughness: 0.25, clearcoat: 0.8 });
  for (let gx = -2; gx <= 2; gx++) {
    for (let gz = -1; gz <= 1; gz++) {
      const hex = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.45, 6), prismMat);
      hex.position.set(gx * 0.46, 0.16, gz * 0.46);
      prismGroup.add(hex);
    }
  }
  prismGroup.visible = false;
  root.add(prismGroup);
  tagInteractable(prismGroup, 'crystals', interactables);

  let smoothAngle = 0.6;

  const update = (p: SceneUpdateParams) => {
    const angleRad = THREE.MathUtils.degToRad(p.primary);
    smoothAngle = THREE.MathUtils.damp(smoothAngle, angleRad, 8, p.delta);

    const beamColors: Record<string, number> = {
      co2: 0xef4444,
      eryag: 0x10b981,
      ndyag: 0xa855f7,
      argon: 0x3b82f6,
      foti: 0xfef08a,
      qlf: 0x2563eb,
      diagnodent: 0xdc2626,
      'co2-fusion': 0xef4444,
      'argon-trap': 0x3b82f6,
      'ruby-heat': 0xe11d48,
    };
    const hexColor = beamColors[p.mode] ?? 0xef4444;
    beamMat.color.setHex(hexColor);
    reflectMat.color.setHex(hexColor);
    spotMat.emissive.setHex(hexColor);

    const dist = 1.45;
    const hx = -Math.sin(smoothAngle) * dist;
    const hy = 0.12 + Math.cos(smoothAngle) * dist;
    handpieceGroup.position.set(hx, hy, 0);
    handpieceGroup.rotation.z = smoothAngle;

    incidentBeam.position.set(hx * 0.5, 0.12 + (hy - 0.12) * 0.5, 0);
    incidentBeam.rotation.z = smoothAngle;

    reflectedBeam.position.set(-hx * 0.45, 0.12 + (hy - 0.12) * 0.45, 0);
    reflectedBeam.rotation.z = -smoothAngle;

    // Refraction / penetration depth depends on wavelength mode
    const isDeepPenetrating = p.mode === 'ndyag' || p.mode === 'foti' || p.mode === 'ruby-heat';
    refractedBeam.visible = p.variant !== 'enamel-modification';
    refractedBeam.position.set(Math.sin(smoothAngle * 0.6) * 0.35, -0.55, 0);
    refractedBeam.rotation.z = smoothAngle * 0.58;
    refractMat.opacity = isDeepPenetrating ? 0.85 : 0.25;

    const heatPulse = 1 + Math.sin(p.elapsed * 5) * 0.12;
    const spotScale = (p.variant === 'enamel-modification' ? 1.2 + (p.primary / 100) * 0.9 : 1.0 + (p.secondary / 12) * 0.8) * heatPulse;
    impactSpot.scale.set(spotScale * 1.3, 0.35, spotScale * 1.3);

    prismGroup.visible = p.variant === 'enamel-modification';
    if (prismGroup.visible) {
      enamelBlock.position.y = -0.35 - (p.exploded ? 0.3 : 0);
      const meltNorm = p.primary / 100;
      prismMat.color.setHex(p.mode === 'ruby-heat' ? 0xfca5a5 : p.mode === 'argon-trap' ? 0xdbeafe : 0xfef3c7);
      prismGroup.children.forEach((child, idx) => {
        const gapFactor = p.mode === 'co2-fusion' ? 1 - meltNorm * 0.16 : 1;
        const col = (idx % 3) - 1;
        const row = Math.floor(idx / 3) - 2;
        child.position.set(row * 0.46 * gapFactor, 0.16, col * 0.46 * gapFactor);
      });
    } else {
      enamelBlock.position.y = -0.25 - (p.exploded ? 0.18 : 0);
      dentinBlock.position.y = -1.06 - (p.exploded ? 0.45 : 0);
    }

    // Scattered photons or trapped Ca/P/F ions
    scatterMat.color.setHex(p.mode === 'qlf' ? 0x22c55e : p.mode === 'argon-trap' ? 0x38bdf8 : 0xfbbf24);
    for (let i = 0; i < scatterCount; i++) {
      const a = (i / scatterCount) * Math.PI * 2 + p.elapsed * 0.9;
      const r = 0.25 + ((p.elapsed * 0.8 + i * 0.19) % 1.1);
      const y = 0.15 + Math.abs(Math.sin(p.elapsed * 2 + i)) * 0.65;
      _tmpDummy.position.set(Math.cos(a) * r, p.mode === 'foti' || p.mode === 'ndyag' ? y - 0.55 : y, Math.sin(a) * r * 0.7);
      _tmpDummy.scale.setScalar(0.75 + 0.3 * Math.sin(p.elapsed * 4 + i));
      _tmpDummy.updateMatrix();
      scatterMesh.setMatrixAt(i, _tmpDummy.matrix);
    }
    scatterMesh.instanceMatrix.needsUpdate = true;
  };

  return {
    root,
    interactables,
    update,
    dispose: () => disposeObjectTree(root),
  };
}
