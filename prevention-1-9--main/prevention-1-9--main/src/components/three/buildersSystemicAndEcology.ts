import * as THREE from 'three';
import {
  BuiltDentalScene,
  SceneUpdateParams,
  _tmpDummy,
  disposeObjectTree,
  tagInteractable,
} from './sceneMaterials';

export function buildSalivaFluorideSystemicScene(): BuiltDentalScene {
  const root = new THREE.Group();
  const interactables: THREE.Object3D[] = [];

  // Primary structural group: Salivary glands / Jawbone arch / Tray rig
  const glandGroup = new THREE.Group();
  const parotidMat = new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, roughness: 0.32, clearcoat: 0.5 });
  const submandMat = new THREE.MeshPhysicalMaterial({ color: 0xc9a24b, roughness: 0.35, clearcoat: 0.5 });
  const minorMat = new THREE.MeshPhysicalMaterial({ color: 0x10b981, roughness: 0.35, clearcoat: 0.5 });

  const parotidMesh = new THREE.Mesh(new THREE.SphereGeometry(0.62, 24, 20), parotidMat);
  parotidMesh.position.set(-1.15, 0.45, 0);
  const submandMesh = new THREE.Mesh(new THREE.SphereGeometry(0.55, 24, 20), submandMat);
  submandMesh.position.set(0.05, -0.35, 0.35);
  const minorMesh = new THREE.Mesh(new THREE.SphereGeometry(0.38, 20, 16), minorMat);
  minorMesh.position.set(1.15, 0.25, 0.2);

  // Duct tubes
  const ductCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.15, 0.45, 0),
    new THREE.Vector3(-0.4, 0.3, 0.35),
    new THREE.Vector3(0.4, 0.1, 0.5),
  ]);
  const ductMat = new THREE.MeshStandardMaterial({ color: 0x93c5fd, roughness: 0.3 });
  const ductMesh = new THREE.Mesh(new THREE.TubeGeometry(ductCurve, 24, 0.065, 10, false), ductMat);

  glandGroup.add(parotidMesh, submandMesh, minorMesh, ductMesh);
  root.add(glandGroup);
  tagInteractable(parotidMesh, 'parotid', interactables);
  tagInteractable(submandMesh, 'submandibular', interactables);
  tagInteractable(minorMesh, 'minor', interactables);

  // Dentition Arch (for Fluorosis Chronology & Fluoride Tray Delivery)
  const archGroup = new THREE.Group();
  const toothMeshes: THREE.Mesh[] = [];
  for (let i = -4; i <= 4; i++) {
    const tMat = new THREE.MeshPhysicalMaterial({ color: 0xf9f5eb, roughness: 0.2, clearcoat: 0.8 });
    const t = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.44, 8, 14), tMat);
    const angle = i * 0.26;
    t.position.set(Math.sin(angle) * 1.35, 0.15, Math.cos(angle) * 1.15 - 0.5);
    archGroup.add(t);
    toothMeshes.push(t);
  }
  archGroup.visible = false;
  root.add(archGroup);
  tagInteractable(toothMeshes[4], 'incisor', interactables);
  tagInteractable(toothMeshes[1], 'premolar', interactables);

  // Fluoride Tray / Calcium Antidote Ring
  const trayMat = new THREE.MeshPhysicalMaterial({
    color: 0x3b82f6,
    roughness: 0.25,
    transparent: true,
    opacity: 0.55,
  });
  const trayMesh = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.24, 16, 40, Math.PI * 1.15), trayMat);
  trayMesh.rotation.x = Math.PI / 2;
  trayMesh.rotation.z = -Math.PI * 0.075;
  trayMesh.position.set(0, -0.05, -0.35);
  trayMesh.visible = false;
  root.add(trayMesh);
  tagInteractable(trayMesh, 'tray', interactables);

  // Fluid / Ion stream InstancedMesh
  const dropCount = 32;
  const dropMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.2, metalness: 0.3 });
  const dropInstanced = new THREE.InstancedMesh(new THREE.SphereGeometry(0.06, 10, 8), dropMat, dropCount);
  dropInstanced.frustumCulled = false;
  root.add(dropInstanced);
  tagInteractable(dropInstanced, 'chelation', interactables);

  const update = (p: SceneUpdateParams) => {
    if (p.variant === 'salivary-glands') {
      glandGroup.visible = true;
      archGroup.visible = false;
      trayMesh.visible = false;
      const flowNorm = THREE.MathUtils.clamp(p.primary / 2.0, 0.05, 1);
      const isStim = p.mode === 'stimulated';
      const isHypo = p.mode === 'hyposalivation';
      parotidMesh.scale.setScalar(isHypo ? 0.55 : isStim ? 1.35 : 0.8 + flowNorm * 0.4);
      submandMesh.scale.setScalar(isHypo ? 0.55 : isStim ? 0.95 : 1.25);
      minorMesh.scale.setScalar(0.95 + (p.exploded ? 0.25 : 0));
      dropMat.color.setHex(isHypo ? 0xef4444 : 0x38bdf8);
    } else if (p.variant === 'fluorosis-chronology') {
      glandGroup.visible = false;
      archGroup.visible = true;
      trayMesh.visible = false;
      const age = p.primary; // 0..7
      toothMeshes.forEach((m, idx) => {
        const distFromMidline = Math.abs(idx - 4); // 0=central incisor, 4=posterior molar
        const mat = m.material as THREE.MeshPhysicalMaterial;
        const affected =
          age <= 2.5 ? distFromMidline <= 2 : age <= 5 ? distFromMidline >= 1 && distFromMidline <= 3 : distFromMidline >= 2;
        mat.color.setHex(affected ? 0xffffff : 0xf2ead7);
        mat.emissive.setHex(affected ? 0x38bdf8 : 0x000000);
        mat.emissiveIntensity = affected ? 0.22 : 0;
        m.position.y = affected && p.exploded ? 0.45 : 0.15;
      });
      dropMat.color.setHex(0x93c5fd);
    } else if (p.variant === 'toxicity-antidote') {
      glandGroup.visible = true;
      archGroup.visible = false;
      trayMesh.visible = p.mode === 'skeletal';
      const doseNorm = p.primary / 100;
      parotidMesh.scale.setScalar(0.85 + doseNorm * 0.35);
      submandMesh.scale.setScalar(1.0);
      minorMesh.scale.setScalar(0.9);
      parotidMat.color.setHex(p.mode === 'skeletal' ? 0xe2e8f0 : 0x22c55e);
      submandMat.color.setHex(p.mode === 'acute-high' ? 0xef4444 : 0xc9a24b);
      dropMat.color.setHex(p.mode === 'skeletal' ? 0xf59e0b : 0x22c55e);
    } else {
      // clinical-fluoride-delivery (Lec 25)
      glandGroup.visible = false;
      archGroup.visible = true;
      trayMesh.visible = p.mode !== 'slow-release';
      const fillNorm = p.primary / 100;
      trayMesh.scale.setScalar(0.85 + fillNorm * 0.3);
      trayMat.color.setHex(fillNorm > 0.45 && p.mode === 'apf-tray' ? 0xef4444 : p.mode === 'varnish' ? 0xc9a24b : 0x38bdf8);
      dropMat.color.setHex(p.mode === 'varnish' ? 0xc9a24b : 0x38bdf8);
    }

    for (let i = 0; i < dropCount; i++) {
      const a = (i / dropCount) * Math.PI * 2 + p.elapsed * 1.1;
      const r = 0.45 + (i % 4) * 0.34;
      const y = -0.6 + ((p.elapsed * 0.7 + i * 0.14) % 1.4);
      _tmpDummy.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
      _tmpDummy.scale.setScalar(0.85);
      _tmpDummy.updateMatrix();
      dropInstanced.setMatrixAt(i, _tmpDummy.matrix);
    }
    dropInstanced.instanceMatrix.needsUpdate = true;
  };

  return {
    root,
    interactables,
    update,
    dispose: () => disposeObjectTree(root),
  };
}

export function buildCounselingDietEcologyScene(): BuiltDentalScene {
  const root = new THREE.Group();
  const interactables: THREE.Object3D[] = [];

  // 3 Concentric Rings (Soil-Seed-Sower / Keyes Concentric / Geriatric Care)
  const ringsGroup = new THREE.Group();
  const ring1Mat = new THREE.MeshStandardMaterial({ color: 0x1b3a8c, roughness: 0.3, metalness: 0.5 });
  const ring2Mat = new THREE.MeshStandardMaterial({ color: 0xc9a24b, roughness: 0.25, metalness: 0.75 });
  const ring3Mat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.3, metalness: 0.4 });

  const outerRing = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.11, 16, 56), ring1Mat);
  const middleRing = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.11, 16, 48), ring2Mat);
  const innerRing = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.11, 16, 40), ring3Mat);
  const coreSphere = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.36, 1),
    new THREE.MeshPhysicalMaterial({ color: 0xfaf8f3, roughness: 0.18, clearcoat: 0.9 }),
  );
  ringsGroup.add(outerRing, middleRing, innerRing, coreSphere);
  root.add(ringsGroup);
  tagInteractable(outerRing, 'outerRing', interactables);
  tagInteractable(middleRing, 'middleRing', interactables);
  tagInteractable(innerRing, 'innerRing', interactables);
  tagInteractable(coreSphere, 'core', interactables);

  // 7-Step Staircase / Food Pyramid Tier Group
  const stepsGroup = new THREE.Group();
  const stepMeshes: THREE.Mesh[] = [];
  for (let i = 0; i < 7; i++) {
    const sMat = new THREE.MeshStandardMaterial({ color: 0x1b3a8c, roughness: 0.35, metalness: 0.25 });
    const step = new THREE.Mesh(new THREE.BoxGeometry(1.6 - i * 0.14, 0.22, 0.95), sMat);
    step.position.set(0, -0.95 + i * 0.28, (i - 3) * 0.16);
    step.castShadow = true;
    stepsGroup.add(step);
    stepMeshes.push(step);
  }
  stepsGroup.visible = false;
  root.add(stepsGroup);
  tagInteractable(stepMeshes[0], 'step1', interactables);
  tagInteractable(stepMeshes[2], 'step3', interactables);
  tagInteractable(stepMeshes[6], 'step7', interactables);

  // Seesaw Balance Beam (Lec 11 Caries Balance)
  const seesawGroup = new THREE.Group();
  const fulcrum = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.75, 4), ring2Mat);
  fulcrum.position.y = -0.75;
  const beam = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.14, 0.5), ring1Mat);
  const riskLoad = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.55, 0.45), new THREE.MeshStandardMaterial({ color: 0xef4444 }));
  riskLoad.position.set(-1.15, 0.35, 0);
  const protectLoad = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.55, 0.45), new THREE.MeshStandardMaterial({ color: 0x10b981 }));
  protectLoad.position.set(1.15, 0.35, 0);
  beam.add(riskLoad, protectLoad);
  seesawGroup.add(fulcrum, beam);
  seesawGroup.visible = false;
  root.add(seesawGroup);
  tagInteractable(riskLoad, 'riskSide', interactables);
  tagInteractable(protectLoad, 'protectSide', interactables);
  tagInteractable(fulcrum, 'fulcrum', interactables);

  let smoothTilt = 0;

  const update = (p: SceneUpdateParams) => {
    if (p.variant === 'behavior-staircase' || p.variant === 'food-pyramid-clearance') {
      ringsGroup.visible = false;
      seesawGroup.visible = false;
      stepsGroup.visible = true;
      const activeIdx = p.variant === 'behavior-staircase' ? p.primary - 1 : Math.min(6, Math.round(p.primary));
      stepMeshes.forEach((m, i) => {
        const mat = m.material as THREE.MeshStandardMaterial;
        const lit = i <= activeIdx;
        mat.color.setHex(lit ? (i === 6 ? 0x10b981 : 0xc9a24b) : 0x1e293b);
        m.position.y = -0.95 + i * 0.28 + (p.exploded ? i * 0.08 : 0);
      });
    } else if (p.variant === 'caries-balance') {
      ringsGroup.visible = false;
      stepsGroup.visible = false;
      seesawGroup.visible = true;
      const net = p.primary - p.secondary; // positive = tilts left (risk)
      const targetTilt = THREE.MathUtils.clamp(net * 0.055, -0.38, 0.38);
      smoothTilt = THREE.MathUtils.damp(smoothTilt, targetTilt, 6, p.delta);
      beam.rotation.z = smoothTilt;
      riskLoad.scale.setScalar(0.5 + (p.primary / 9) * 0.8);
      protectLoad.scale.setScalar(0.5 + (p.secondary / 9) * 0.8);
    } else {
      // soil-seed-sower, geriatric-systemic, diet-counseling-pathway, keyes-concentric
      ringsGroup.visible = true;
      stepsGroup.visible = false;
      seesawGroup.visible = false;
      const alignNorm = p.primary / 100;
      const misalign = (1 - alignNorm) * 0.85;
      outerRing.rotation.x = Math.sin(p.elapsed * 0.6) * misalign;
      outerRing.rotation.y = p.elapsed * 0.35;
      middleRing.rotation.x = Math.cos(p.elapsed * 0.8) * misalign;
      middleRing.rotation.y = -p.elapsed * 0.45;
      innerRing.rotation.z = p.elapsed * 0.55;
      if (p.exploded) {
        outerRing.position.z = -0.5;
        innerRing.position.z = 0.5;
      } else {
        outerRing.position.z = 0;
        innerRing.position.z = 0;
      }
      ring2Mat.color.setHex(p.mode === 'jargon' ? 0xef4444 : 0xc9a24b);
    }
  };

  return {
    root,
    interactables,
    update,
    dispose: () => disposeObjectTree(root),
  };
}
