import * as THREE from 'three';

export interface DentalMaterialSet {
  enamel: THREE.MeshPhysicalMaterial;
  dentin: THREE.MeshStandardMaterial;
  cementum: THREE.MeshStandardMaterial;
  pulp: THREE.MeshStandardMaterial;
  gingiva: THREE.MeshPhysicalMaterial;
  bone: THREE.MeshStandardMaterial;
  titanium: THREE.MeshPhysicalMaterial;
  stainlessSteel: THREE.MeshStandardMaterial;
  biofilm: THREE.MeshStandardMaterial;
  fluidParticle: THREE.MeshStandardMaterial;
  goldAccent: THREE.MeshPhysicalMaterial;
  membrane: THREE.MeshPhysicalMaterial;
  pdlFiber: THREE.MeshStandardMaterial;
  dispose: () => void;
}

/**
 * Generates a subtle procedural trabecular/organic canvas texture for bone & dentin
 * without external file dependencies.
 */
function createOrganicNoiseTexture(
  baseHex: string,
  speckHex: string,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = speckHex;
    // Deterministic pseudo-random porous trabecular pattern
    let seed = 42;
    const nextRand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };
    for (let i = 0; i < 900; i += 1) {
      const x = nextRand() * size;
      const y = nextRand() * size;
      const r = 0.8 + nextRand() * 2.4;
      ctx.globalAlpha = 0.12 + nextRand() * 0.18;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = Math.max(1, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Creates a calibrated millimeter-band texture for CPI / periodontal probes.
 */
export function createCpiProbeTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#d9dfe8';
    ctx.fillRect(0, 0, 64, 512);
    // 0 to 12 mm scale mapped along height (bottom = tip 0mm, top = 12mm)
    const pxPerMm = 512 / 12;
    // Black band between 3.5 mm and 5.5 mm
    ctx.fillStyle = '#0B1F4D';
    ctx.fillRect(0, 512 - 5.5 * pxPerMm, 64, 2.0 * pxPerMm);
    // Ring at 8.5 mm and 11.5 mm
    ctx.fillRect(0, 512 - 8.7 * pxPerMm, 64, 0.4 * pxPerMm);
    ctx.fillRect(0, 512 - 11.7 * pxPerMm, 64, 0.4 * pxPerMm);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.max(1, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

export function createDentalMaterialSet(
  renderer: THREE.WebGLRenderer,
  isSoftwareGl: boolean,
): DentalMaterialSet {
  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const boneTex = createOrganicNoiseTexture('#e9dec4', '#c5b48f', maxAniso);
  const dentinTex = createOrganicNoiseTexture('#f1dfaa', '#d7be7a', maxAniso);

  const enamel = new THREE.MeshPhysicalMaterial({
    color: 0xfbf9f2,
    roughness: 0.16,
    metalness: 0.0,
    clearcoat: 0.9,
    clearcoatRoughness: 0.12,
    ior: 1.62,
  });

  const dentin = new THREE.MeshStandardMaterial({
    color: 0xf4e3b2,
    map: dentinTex,
    roughness: 0.48,
    metalness: 0.02,
  });

  const cementum = new THREE.MeshStandardMaterial({
    color: 0xdcc58c,
    roughness: 0.65,
    metalness: 0.0,
  });

  const pulp = new THREE.MeshStandardMaterial({
    color: 0xc83e4d,
    emissive: 0x3b0910,
    emissiveIntensity: 0.35,
    roughness: 0.38,
    metalness: 0.0,
  });

  const gingiva = new THREE.MeshPhysicalMaterial({
    color: 0xe48b98,
    roughness: 0.36,
    metalness: 0.0,
    clearcoat: isSoftwareGl ? 0.2 : 0.45,
    clearcoatRoughness: 0.3,
  });

  const bone = new THREE.MeshStandardMaterial({
    color: 0xe9dec4,
    map: boneTex,
    roughness: 0.78,
    metalness: 0.0,
  });

  const titanium = new THREE.MeshPhysicalMaterial({
    color: 0xb6beca,
    roughness: 0.24,
    metalness: 0.92,
    anisotropy: isSoftwareGl ? 0 : 0.75,
  });

  const stainlessSteel = new THREE.MeshPhysicalMaterial({
    color: 0xdbe2ec,
    roughness: 0.14,
    metalness: 0.96,
    anisotropy: isSoftwareGl ? 0 : 0.85,
  });

  const biofilm = new THREE.MeshStandardMaterial({
    color: 0x8ea83b,
    roughness: 0.72,
    metalness: 0.0,
  });

  const fluidParticle = new THREE.MeshStandardMaterial({
    color: 0x4cc9f0,
    emissive: 0x1b3a8c,
    emissiveIntensity: 0.4,
    roughness: 0.2,
    metalness: 0.1,
  });

  const goldAccent = new THREE.MeshPhysicalMaterial({
    color: 0xc9a24b,
    roughness: 0.22,
    metalness: 0.9,
  });

  const membrane = new THREE.MeshPhysicalMaterial({
    color: 0xf4f1e6,
    roughness: 0.42,
    metalness: 0.0,
    transparent: true,
    opacity: 0.78,
    side: THREE.DoubleSide,
  });

  const pdlFiber = new THREE.MeshStandardMaterial({
    color: 0xd96b78,
    roughness: 0.55,
    metalness: 0.0,
  });

  const allMaterials = [
    enamel,
    dentin,
    cementum,
    pulp,
    gingiva,
    bone,
    titanium,
    stainlessSteel,
    biofilm,
    fluidParticle,
    goldAccent,
    membrane,
    pdlFiber,
  ];

  return {
    enamel,
    dentin,
    cementum,
    pulp,
    gingiva,
    bone,
    titanium,
    stainlessSteel,
    biofilm,
    fluidParticle,
    goldAccent,
    membrane,
    pdlFiber,
    dispose: () => {
      boneTex.dispose();
      dentinTex.dispose();
      allMaterials.forEach((m) => m.dispose());
    },
  };
}

/**
 * Helper to recursively dispose all geometries and materials on a Three.js Object3D tree.
 */
export function disposeObject3D(root: THREE.Object3D): void {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();

  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) {
      geometries.add(mesh.geometry);
    }
    if (mesh.material) {
      if (Array.isArray(mesh.material)) {
        mesh.material.forEach((mat) => materials.add(mat));
      } else {
        materials.add(mesh.material);
      }
    }
  });

  geometries.forEach((geo) => geo.dispose());
  materials.forEach((mat) => mat.dispose());
}
