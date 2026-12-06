import * as THREE from 'three';
import {
  BuiltDentalScene,
  SceneUpdateParams,
  _tmpDummy,
  createEnamelStriationTexture,
  disposeObjectTree,
  tagInteractable,
} from './sceneMaterials';

export function buildBiofilmMicrobiologyScene(): BuiltDentalScene {
  const root = new THREE.Group();
  const interactables: THREE.Object3D[] = [];
  const enamelTex = createEnamelStriationTexture();

  // Enamel substrate slab
  const enamelMat = new THREE.MeshPhysicalMaterial({
    color: 0xf6f2e7,
    map: enamelTex,
    roughness: 0.22,
    clearcoat: 0.75,
  });
  const enamelBase = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.55, 2.2), enamelMat);
  enamelBase.position.y = -1.1;
  enamelBase.receiveShadow = true;
  root.add(enamelBase);
  tagInteractable(enamelBase, 'smooth', interactables);

  // Acquired Pellicle Layer (0.01-1 um proteinaceous film)
  const pellicleMat = new THREE.MeshPhysicalMaterial({
    color: 0xc9a24b,
    roughness: 0.28,
    transparent: true,
    opacity: 0.65,
    clearcoat: 0.5,
  });
  const pellicle = new THREE.Mesh(new THREE.BoxGeometry(3.38, 0.14, 2.18), pellicleMat);
  pellicle.position.y = -0.74;
  root.add(pellicle);
  tagInteractable(pellicle, 'pellicle', interactables);

  // EPS Glucan / Biofilm Matrix dome
  const matrixMat = new THREE.MeshPhysicalMaterial({
    color: 0xfef3c7,
    roughness: 0.35,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
  });
  const matrixDome = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.55, 1.1, 32), matrixMat);
  matrixDome.position.y = -0.15;
  root.add(matrixDome);
  tagInteractable(matrixDome, 'glucan', interactables);

  // Bacterial Palisade Columns (Cocci chains + Rods + Filaments)
  const cocciCount = 42;
  const cocciMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.35 });
  const cocciInstanced = new THREE.InstancedMesh(new THREE.SphereGeometry(0.11, 14, 12), cocciMat, cocciCount);
  cocciInstanced.frustumCulled = false;
  root.add(cocciInstanced);
  tagInteractable(cocciInstanced, 'streptococci', interactables);

  const rodCount = 24;
  const rodMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.4 });
  const rodInstanced = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.075, 0.32, 6, 12), rodMat, rodCount);
  rodInstanced.frustumCulled = false;
  root.add(rodInstanced);
  tagInteractable(rodInstanced, 'lactobacilli', interactables);

  // Immune / Chemical effector particles (S-IgA Y-dimers / IgG / Lysozyme / CHX cations)
  const effectorCount = 28;
  const effectorMat = new THREE.MeshStandardMaterial({
    color: 0x10b981,
    roughness: 0.2,
    metalness: 0.35,
  });
  const effectorInstanced = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.095, 0), effectorMat, effectorCount);
  effectorInstanced.frustumCulled = false;
  root.add(effectorInstanced);
  tagInteractable(effectorInstanced, 'siga', interactables);

  // S-IgA Dimeric centerpiece (2 Y-shaped dimers + Secretory Component band)
  const igaCenterGroup = new THREE.Group();
  const igaArmMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.25, metalness: 0.35 });
  const scMat = new THREE.MeshStandardMaterial({ color: 0xc9a24b, roughness: 0.2, metalness: 0.8 });
  const arm1 = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.9, 14), igaArmMat);
  arm1.rotation.z = Math.PI / 2;
  const scRing = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.055, 14, 28), scMat);
  scRing.rotation.y = Math.PI / 2;
  const fab1 = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 12), igaArmMat);
  fab1.position.set(-0.48, 0.14, 0);
  const fab2 = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 12), igaArmMat);
  fab2.position.set(0.48, 0.14, 0);
  igaCenterGroup.add(arm1, scRing, fab1, fab2);
  igaCenterGroup.position.set(0, 0.85, 0);
  igaCenterGroup.visible = false;
  root.add(igaCenterGroup);
  tagInteractable(igaCenterGroup, 'igg', interactables);

  let smoothExplode = 0;

  const update = (p: SceneUpdateParams) => {
    smoothExplode = THREE.MathUtils.damp(smoothExplode, p.exploded ? 1 : 0, 6, p.delta);
    pellicle.position.y = -0.74 + smoothExplode * 0.22;
    matrixDome.position.y = -0.15 + smoothExplode * 0.52;

    const factor = THREE.MathUtils.clamp(p.primary / 100, 0.05, 1);

    if (p.variant === 'chx-substantivity') {
      const hrsNorm = p.primary / 12;
      pellicleMat.color.setHex(p.mode === 'ess-oil' ? 0x10b981 : 0x3b82f6);
      matrixDome.scale.setScalar(1.1 - (1 - hrsNorm * 0.6) * 0.45);
      effectorMat.color.setHex(p.mode === 'ess-oil' ? 0x22c55e : 0x60a5fa);
      igaCenterGroup.visible = false;
    } else if (p.variant === 'innate-defense' || p.variant === 'iga-vs-igg') {
      igaCenterGroup.visible = p.variant === 'iga-vs-igg';
      igaCenterGroup.position.y = 0.85 + Math.sin(p.elapsed * 2) * 0.08 + smoothExplode * 0.35;
      igaCenterGroup.rotation.y = p.elapsed * 0.5;
      if (p.mode === 'igg') {
        igaArmMat.color.setHex(0xef4444);
        scRing.visible = false;
      } else {
        igaArmMat.color.setHex(0x0ea5e9);
        scRing.visible = true;
      }
      effectorMat.color.setHex(p.mode === 'peroxidase' ? 0x06b6d4 : p.mode === 'lactoferrin' ? 0xf59e0b : 0x10b981);
    } else if (p.variant === 'biofilm-succession') {
      const daysNorm = p.primary / 14;
      matrixDome.scale.set(0.5 + daysNorm * 0.6, 0.3 + daysNorm * 0.9, 0.5 + daysNorm * 0.6);
      matrixMat.color.setHex(p.mode === 'calculus' ? 0x94a3b8 : 0xfef3c7);
      matrixMat.opacity = p.mode === 'calculus' ? 0.68 : 0.38;
      cocciMat.color.setHex(daysNorm > 0.6 ? 0xef4444 : 0x3b82f6);
    } else {
      // smutants-eps-ips, ecological-plaque, surface-niches
      matrixDome.scale.setScalar(0.55 + factor * 0.55);
      matrixMat.color.setHex(p.mode === 'fasting' ? 0xfbbf24 : 0xfef3c7);
      rodMat.color.setHex(p.secondary > 60 ? 0x10b981 : 0xd97706);
    }

    // Update cocci chains
    const activeCocci = p.variant === 'biofilm-succession' ? Math.max(6, Math.round((p.primary / 14) * cocciCount)) : cocciCount;
    for (let i = 0; i < cocciCount; i++) {
      const visible = i < activeCocci;
      const col = i % 7;
      const row = Math.floor(i / 7);
      const x = (col - 3) * 0.38 + Math.sin(p.elapsed + i) * 0.03;
      const y = -0.52 + row * 0.22 + smoothExplode * 0.45;
      const z = ((row % 3) - 1) * 0.48;
      _tmpDummy.position.set(x, y, z);
      _tmpDummy.scale.setScalar(visible ? 1 : 0.001);
      _tmpDummy.updateMatrix();
      cocciInstanced.setMatrixAt(i, _tmpDummy.matrix);
    }
    cocciInstanced.instanceMatrix.needsUpdate = true;

    // Update rods / Actinomyces / Lactobacilli
    const activeRods = p.variant === 'biofilm-succession' ? Math.round(Math.max(0, (p.primary - 2) / 12) * rodCount) : rodCount;
    for (let i = 0; i < rodCount; i++) {
      const visible = i < activeRods;
      const angle = (i / rodCount) * Math.PI * 2;
      const rad = 0.4 + (i % 3) * 0.36;
      _tmpDummy.position.set(Math.cos(angle) * rad, -0.25 + (i % 4) * 0.2 + smoothExplode * 0.5, Math.sin(angle) * rad);
      _tmpDummy.rotation.set(0.2 * Math.sin(p.elapsed + i), angle, 0.15);
      _tmpDummy.scale.setScalar(visible ? 1 : 0.001);
      _tmpDummy.updateMatrix();
      rodInstanced.setMatrixAt(i, _tmpDummy.matrix);
    }
    rodInstanced.instanceMatrix.needsUpdate = true;

    // Update defense / chemical effectors descending onto biofilm
    for (let i = 0; i < effectorCount; i++) {
      const a = (i / effectorCount) * Math.PI * 2 + p.elapsed * 0.85;
      const r = 0.35 + ((i * 0.23) % 1.15);
      const y = 0.55 + Math.sin(p.elapsed * 2.2 + i) * 0.35;
      _tmpDummy.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
      _tmpDummy.rotation.set(p.elapsed + i, p.elapsed * 0.7, 0);
      _tmpDummy.scale.setScalar(0.65 + factor * 0.55);
      _tmpDummy.updateMatrix();
      effectorInstanced.setMatrixAt(i, _tmpDummy.matrix);
    }
    effectorInstanced.instanceMatrix.needsUpdate = true;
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

export function buildHygieneErgonomicsScene(): BuiltDentalScene {
  const root = new THREE.Group();
  const interactables: THREE.Object3D[] = [];

  // Dental Arch Segment (3 adjacent crowns + gingiva base)
  const archGroup = new THREE.Group();
  const gingivaMat = new THREE.MeshPhysicalMaterial({ color: 0xd97384, roughness: 0.45, clearcoat: 0.3 });
  const gingivaBase = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.65, 1.15), gingivaMat);
  gingivaBase.position.y = -0.85;
  gingivaBase.receiveShadow = true;
  archGroup.add(gingivaBase);
  tagInteractable(gingivaBase, 'papilla', interactables);

  const toothMat = new THREE.MeshPhysicalMaterial({ color: 0xf8f4e8, roughness: 0.18, clearcoat: 0.85 });
  const teeth: THREE.Mesh[] = [];
  for (let i = -1; i <= 1; i++) {
    const crown = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 0.62, 10, 20), toothMat);
    crown.position.set(i * 0.96, -0.05, 0);
    crown.castShadow = true;
    archGroup.add(crown);
    teeth.push(crown);
  }
  root.add(archGroup);
  tagInteractable(teeth[1], 'sulcus', interactables);

  // Articulated Toothbrush Assembly (Handle, Shank, Head, 18 Bristle Tufts)
  const brushGroup = new THREE.Group();
  const handleMat = new THREE.MeshStandardMaterial({ color: 0x1b3a8c, roughness: 0.3, metalness: 0.25 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xc9a24b, roughness: 0.25, metalness: 0.8 });
  const bristleMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.45 });

  const handle = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.2, 0.26), handleMat);
  handle.position.set(1.25, 0, 0);
  const shank = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.6, 16), goldMat);
  shank.rotation.z = Math.PI / 2;
  shank.position.set(0.25, 0, 0);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.14, 0.34), handleMat);
  head.position.set(-0.35, 0, 0);
  brushGroup.add(handle, shank, head);

  for (let r = -2; r <= 2; r++) {
    for (let c = -1; c <= 1; c++) {
      const tuft = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 0.38, 10), bristleMat);
      tuft.position.set(-0.35 + r * 0.14, -0.24, c * 0.1);
      brushGroup.add(tuft);
    }
  }
  brushGroup.position.set(0, 0.55, 0.72);
  root.add(brushGroup);
  tagInteractable(brushGroup, 'bristles', interactables);

  // Interdental Aid / Chair Recline indicator
  const interdentalAid = new THREE.Group();
  const aidMat = new THREE.MeshStandardMaterial({ color: 0xc9a24b, roughness: 0.35 });
  const aidShaft = new THREE.Mesh(new THREE.ConeGeometry(0.11, 1.3, 3), aidMat);
  aidShaft.rotation.x = Math.PI / 2;
  interdentalAid.add(aidShaft);
  interdentalAid.position.set(0.48, -0.35, 0.3);
  interdentalAid.visible = false;
  root.add(interdentalAid);
  tagInteractable(interdentalAid, 'wooden', interactables);

  let smoothAngle = 0;

  const update = (p: SceneUpdateParams) => {
    if (p.variant === 'special-care-positioning') {
      interdentalAid.visible = false;
      brushGroup.visible = true;
      const reclineRad = THREE.MathUtils.degToRad(90 - p.primary);
      smoothAngle = THREE.MathUtils.damp(smoothAngle, reclineRad, 6, p.delta);
      archGroup.rotation.x = smoothAngle;
      handleMat.color.setHex(p.mode === 'hearing' ? 0x0ea5e9 : p.mode === 'stabilize' ? 0xc9a24b : 0x1b3a8c);
      brushGroup.position.set(0.2, 0.75 + Math.sin(p.elapsed * 2) * 0.05, 0.85);
      brushGroup.rotation.set(0.25, 0, 0);
    } else if (p.variant === 'interdental-embrasure') {
      brushGroup.visible = false;
      interdentalAid.visible = true;
      const openNorm = p.primary / 100;
      gingivaBase.position.y = -0.85 - openNorm * 0.28;
      teeth[0].position.x = -0.96 - openNorm * 0.14;
      teeth[2].position.x = 0.96 + openNorm * 0.14;
      interdentalAid.position.set(-0.48, -0.32, 0.25 + Math.sin(p.elapsed * 2.5) * 0.25);
      aidMat.color.setHex(p.mode === 'floss' ? 0xef4444 : p.mode === 'idbrush' ? 0x38bdf8 : 0xc9a24b);
      interdentalAid.scale.setScalar(p.mode === 'floss' ? 0.45 : p.mode === 'idbrush' ? 1.25 : 0.9);
    } else if (p.variant === 'adaptive-tools') {
      interdentalAid.visible = false;
      brushGroup.visible = true;
      const passNorm = p.primary / 100;
      handle.scale.set(1, p.mode === 'widehandle' ? 2.1 : 1.1, p.mode === 'widehandle' ? 2.1 : 1.1);
      head.scale.set(1, p.mode === 'superbrush' ? 1.8 : 1, p.mode === 'superbrush' ? 2.2 : 1);
      brushGroup.position.set((passNorm - 0.5) * 1.6, 0.55, 0.55);
      brushGroup.rotation.set(0.4, 0, 0);
    } else {
      // brushing-kinematics
      interdentalAid.visible = false;
      brushGroup.visible = true;
      const targetTilt = p.mode === 'charters' ? -THREE.MathUtils.degToRad(p.primary) : THREE.MathUtils.degToRad(p.primary);
      smoothAngle = THREE.MathUtils.damp(smoothAngle, targetTilt, 8, p.delta);
      const strokeX = Math.sin(p.elapsed * 6) * 0.28;
      const strokeY = p.mode === 'bass' ? Math.sin(p.elapsed * 6) * 0.05 : 0;
      brushGroup.position.set(strokeX, 0.2 + strokeY + (p.exploded ? 0.35 : 0), 0.72);
      brushGroup.rotation.set(smoothAngle, 0, 0);
      bristleMat.color.setHex(p.mode === 'scrub' && p.secondary > 60 ? 0xef4444 : 0x38bdf8);
    }
  };

  return {
    root,
    interactables,
    update,
    dispose: () => disposeObjectTree(root),
  };
}
