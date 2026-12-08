import * as THREE from 'three';

function createProceduralNoiseTexture(
  baseHex: string,
  veinHex: string,
  scale = 256
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = scale;
  canvas.height = scale;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, scale, scale);

    // Subtle organic grain & stippling
    for (let i = 0; i < 650; i++) {
      const x = (Math.sin(i * 12.9898) * 43758.5453) % 1;
      const y = (Math.cos(i * 78.233) * 24634.6345) % 1;
      const px = Math.abs(x) * scale;
      const py = Math.abs(y) * scale;
      const r = 0.6 + (i % 4) * 0.45;
      ctx.fillStyle = veinHex;
      ctx.globalAlpha = 0.08 + (i % 5) * 0.015;
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

export interface DentalMaterialSet {
  corticalBone: THREE.MeshStandardMaterial;
  trabecularBone: THREE.MeshStandardMaterial;
  attachedMucosa: THREE.MeshPhysicalMaterial;
  unattachedMucosa: THREE.MeshStandardMaterial;
  flabbyTissue: THREE.MeshStandardMaterial;
  acrylicBase: THREE.MeshPhysicalMaterial;
  acrylicBaseTranslucent: THREE.MeshPhysicalMaterial;
  enamelTooth: THREE.MeshPhysicalMaterial;
  porcelainTooth: THREE.MeshPhysicalMaterial;
  attritedDentin: THREE.MeshStandardMaterial;
  precisionGold: THREE.MeshPhysicalMaterial;
  amalgamStop: THREE.MeshStandardMaterial;
  castMetalBase: THREE.MeshPhysicalMaterial;
  muscleFiber: THREE.MeshStandardMaterial;
  dispose: () => void;
}

export function createDentalMaterials(): DentalMaterialSet {
  const boneTex = createProceduralNoiseTexture('#E8DEC8', '#C6B79B');
  const gingivaTex = createProceduralNoiseTexture('#D47A86', '#B35461');
  const acrylicTex = createProceduralNoiseTexture('#DE7E8D', '#C45C6E');

  const corticalBone = new THREE.MeshStandardMaterial({
    map: boneTex,
    color: 0xf4ecda,
    roughness: 0.62,
    metalness: 0.04,
  });

  const trabecularBone = new THREE.MeshStandardMaterial({
    map: boneTex,
    color: 0xd3b899,
    roughness: 0.84,
    metalness: 0.02,
  });

  const attachedMucosa = new THREE.MeshPhysicalMaterial({
    map: gingivaTex,
    color: 0xe38a96,
    roughness: 0.36,
    metalness: 0.0,
    clearcoat: 0.45,
    clearcoatRoughness: 0.25,
  });

  const unattachedMucosa = new THREE.MeshStandardMaterial({
    color: 0xc24b5d,
    roughness: 0.48,
    metalness: 0.0,
  });

  const flabbyTissue = new THREE.MeshStandardMaterial({
    color: 0xd9485f,
    roughness: 0.55,
    metalness: 0.0,
  });

  const acrylicBase = new THREE.MeshPhysicalMaterial({
    map: acrylicTex,
    color: 0xdc7686,
    roughness: 0.22,
    metalness: 0.0,
    clearcoat: 0.8,
    clearcoatRoughness: 0.14,
  });

  const acrylicBaseTranslucent = new THREE.MeshPhysicalMaterial({
    color: 0xe88a99,
    roughness: 0.2,
    metalness: 0.0,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
    clearcoat: 0.75,
  });

  const enamelTooth = new THREE.MeshPhysicalMaterial({
    color: 0xf6f1e2,
    roughness: 0.18,
    metalness: 0.0,
    clearcoat: 0.85,
    clearcoatRoughness: 0.12,
  });

  const porcelainTooth = new THREE.MeshPhysicalMaterial({
    color: 0xfbf8ef,
    roughness: 0.09,
    metalness: 0.02,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
  });

  const attritedDentin = new THREE.MeshStandardMaterial({
    color: 0xd8b878,
    roughness: 0.48,
    metalness: 0.04,
  });

  const precisionGold = new THREE.MeshPhysicalMaterial({
    color: 0xd7ae52,
    roughness: 0.18,
    metalness: 0.94,
    clearcoat: 0.3,
  });

  const amalgamStop = new THREE.MeshStandardMaterial({
    color: 0x8b95a3,
    roughness: 0.26,
    metalness: 0.88,
  });

  const castMetalBase = new THREE.MeshPhysicalMaterial({
    color: 0xb7c4d6,
    roughness: 0.18,
    metalness: 0.92,
    clearcoat: 0.35,
  });

  const muscleFiber = new THREE.MeshStandardMaterial({
    color: 0xa63a49,
    roughness: 0.68,
    metalness: 0.02,
  });

  return {
    corticalBone,
    trabecularBone,
    attachedMucosa,
    unattachedMucosa,
    flabbyTissue,
    acrylicBase,
    acrylicBaseTranslucent,
    enamelTooth,
    porcelainTooth,
    attritedDentin,
    precisionGold,
    amalgamStop,
    castMetalBase,
    muscleFiber,
    dispose: () => {
      boneTex.dispose();
      gingivaTex.dispose();
      acrylicTex.dispose();
      corticalBone.dispose();
      trabecularBone.dispose();
      attachedMucosa.dispose();
      unattachedMucosa.dispose();
      flabbyTissue.dispose();
      acrylicBase.dispose();
      acrylicBaseTranslucent.dispose();
      enamelTooth.dispose();
      porcelainTooth.dispose();
      attritedDentin.dispose();
      precisionGold.dispose();
      amalgamStop.dispose();
      castMetalBase.dispose();
      muscleFiber.dispose();
    },
  };
}
