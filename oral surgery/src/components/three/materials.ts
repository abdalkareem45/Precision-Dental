import * as THREE from 'three';

/**
 * Generates a subtle procedural normal/roughness canvas texture so bone, enamel, and soft tissue
 * have tactile surface variation rather than flat plastic shading.
 */
function createMicroGrainTexture(
  baseRgb: [number, number, number],
  variance: number,
  size = 128,
  isColor = true
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const img = ctx.createImageData(size, size);
    let seed = 1337;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < img.data.length; i += 4) {
      const delta = (rand() - 0.5) * variance;
      img.data[i] = Math.max(0, Math.min(255, baseRgb[0] + delta));
      img.data[i + 1] = Math.max(0, Math.min(255, baseRgb[1] + delta));
      img.data[i + 2] = Math.max(0, Math.min(255, baseRgb[2] + delta));
      img.data[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export interface AnatomicalMaterials {
  boneCortical: THREE.MeshStandardMaterial;
  boneCorticalTranslucent: THREE.MeshPhysicalMaterial;
  boneCancellous: THREE.MeshStandardMaterial;
  enamel: THREE.MeshPhysicalMaterial;
  dentin: THREE.MeshStandardMaterial;
  pulp: THREE.MeshStandardMaterial;
  mucosa: THREE.MeshStandardMaterial;
  muscle: THREE.MeshStandardMaterial;
  cartilage: THREE.MeshStandardMaterial;
  nerveGold: THREE.MeshStandardMaterial;
  nerveActive: THREE.MeshStandardMaterial;
  artery: THREE.MeshStandardMaterial;
  vein: THREE.MeshStandardMaterial;
  titanium: THREE.MeshPhysicalMaterial;
  steelWire: THREE.MeshPhysicalMaterial;
  acrylicSplint: THREE.MeshPhysicalMaterial;
  cystFluid: THREE.MeshPhysicalMaterial;
  keratinMatter: THREE.MeshStandardMaterial;
  sinusSpace: THREE.MeshPhysicalMaterial;
  dispose: () => void;
}

export function createAnatomicalMaterials(
  isSoftwareGl: boolean,
  maxAnisotropy = 4
): AnatomicalMaterials {
  const boneMap = createMicroGrainTexture([234, 226, 206], 24, 128, true);
  boneMap.anisotropy = maxAnisotropy;

  const cancellousMap = createMicroGrainTexture([206, 168, 138], 52, 128, true);
  cancellousMap.anisotropy = maxAnisotropy;

  const mucosaMap = createMicroGrainTexture([212, 118, 126], 20, 128, true);
  mucosaMap.anisotropy = maxAnisotropy;

  const boneCortical = new THREE.MeshStandardMaterial({
    color: 0xf0e7d4,
    map: boneMap,
    roughness: 0.62,
    metalness: 0.04,
  });

  const boneCorticalTranslucent = new THREE.MeshPhysicalMaterial({
    color: 0xe6dcc8,
    roughness: 0.45,
    metalness: 0.02,
    transparent: true,
    opacity: 0.36,
    depthWrite: false,
  });

  const boneCancellous = new THREE.MeshStandardMaterial({
    color: 0xd49c7c,
    map: cancellousMap,
    roughness: 0.85,
    metalness: 0.02,
  });

  const enamel = new THREE.MeshPhysicalMaterial({
    color: 0xfbfaf5,
    roughness: 0.18,
    metalness: 0.02,
    clearcoat: 0.85,
    clearcoatRoughness: 0.14,
  });

  const dentin = new THREE.MeshStandardMaterial({
    color: 0xe8d59e,
    roughness: 0.48,
    metalness: 0.04,
  });

  const pulp = new THREE.MeshStandardMaterial({
    color: 0xd93848,
    emissive: 0x3b0810,
    emissiveIntensity: 0.35,
    roughness: 0.35,
  });

  const mucosa = new THREE.MeshStandardMaterial({
    color: 0xd87782,
    map: mucosaMap,
    roughness: 0.36,
    metalness: 0.02,
  });

  const muscle = new THREE.MeshStandardMaterial({
    color: 0xa63c46,
    roughness: 0.54,
    metalness: 0.04,
  });

  const cartilage = new THREE.MeshPhysicalMaterial({
    color: 0xb9d0e6,
    roughness: 0.34,
    metalness: 0.04,
    clearcoat: 0.4,
  });

  const nerveGold = new THREE.MeshStandardMaterial({
    color: 0xc9a24b,
    emissive: 0x5c4610,
    emissiveIntensity: 0.25,
    roughness: 0.34,
    metalness: 0.15,
  });

  const nerveActive = new THREE.MeshStandardMaterial({
    color: 0xffd257,
    emissive: 0xe09f1f,
    emissiveIntensity: 0.75,
    roughness: 0.25,
    metalness: 0.2,
  });

  const artery = new THREE.MeshStandardMaterial({
    color: 0xc92a37,
    roughness: 0.35,
    metalness: 0.05,
  });

  const vein = new THREE.MeshStandardMaterial({
    color: 0x1b3a8c,
    roughness: 0.38,
    metalness: 0.06,
  });

  const titanium = new THREE.MeshPhysicalMaterial({
    color: 0xc2ccd9,
    metalness: 0.9,
    roughness: 0.2,
    anisotropy: isSoftwareGl ? 0 : 0.75,
    clearcoat: 0.2,
  });

  const steelWire = new THREE.MeshPhysicalMaterial({
    color: 0xdbe3ee,
    metalness: 0.94,
    roughness: 0.14,
  });

  const acrylicSplint = new THREE.MeshPhysicalMaterial({
    color: 0xeaf2ff,
    roughness: 0.15,
    metalness: 0.05,
    transparent: true,
    opacity: isSoftwareGl ? 0.55 : 0.72,
    clearcoat: 0.9,
    depthWrite: false,
  });

  const cystFluid = new THREE.MeshPhysicalMaterial({
    color: 0x3b82f6,
    emissive: 0x1b3a8c,
    emissiveIntensity: 0.25,
    roughness: 0.18,
    metalness: 0.05,
    transparent: true,
    opacity: 0.62,
    depthWrite: false,
  });

  const keratinMatter = new THREE.MeshStandardMaterial({
    color: 0xe9dfc0,
    roughness: 0.72,
    metalness: 0.02,
  });

  const sinusSpace = new THREE.MeshPhysicalMaterial({
    color: 0x38bdf8,
    roughness: 0.25,
    transparent: true,
    opacity: 0.24,
    depthWrite: false,
  });

  const allMats: THREE.Material[] = [
    boneCortical,
    boneCorticalTranslucent,
    boneCancellous,
    enamel,
    dentin,
    pulp,
    mucosa,
    muscle,
    cartilage,
    nerveGold,
    nerveActive,
    artery,
    vein,
    titanium,
    steelWire,
    acrylicSplint,
    cystFluid,
    keratinMatter,
    sinusSpace,
  ];

  return {
    boneCortical,
    boneCorticalTranslucent,
    boneCancellous,
    enamel,
    dentin,
    pulp,
    mucosa,
    muscle,
    cartilage,
    nerveGold,
    nerveActive,
    artery,
    vein,
    titanium,
    steelWire,
    acrylicSplint,
    cystFluid,
    keratinMatter,
    sinusSpace,
    dispose: () => {
      boneMap.dispose();
      cancellousMap.dispose();
      mucosaMap.dispose();
      allMats.forEach((m) => m.dispose());
    },
  };
}
