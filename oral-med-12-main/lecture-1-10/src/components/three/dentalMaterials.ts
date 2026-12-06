import * as THREE from 'three';

export interface DentalPalette {
  enamel: THREE.MeshPhysicalMaterial;
  dentin: THREE.MeshStandardMaterial;
  mucosa: THREE.MeshPhysicalMaterial;
  keratinWhite: THREE.MeshStandardMaterial;
  erythemaRed: THREE.MeshPhysicalMaterial;
  ulcerFibrin: THREE.MeshStandardMaterial;
  bone: THREE.MeshStandardMaterial;
  cartilage: THREE.MeshPhysicalMaterial;
  skinLight: THREE.MeshPhysicalMaterial;
  skinPigment: THREE.MeshStandardMaterial;
  lymphHealthy: THREE.MeshPhysicalMaterial;
  lymphReactive: THREE.MeshPhysicalMaterial;
  lymphMalignant: THREE.MeshStandardMaterial;
  nerveGold: THREE.MeshStandardMaterial;
  veinBlue: THREE.MeshPhysicalMaterial;
  arteryRed: THREE.MeshPhysicalMaterial;
  metalChrome: THREE.MeshStandardMaterial;
  acrylicPink: THREE.MeshPhysicalMaterial;
  brandBlue: THREE.MeshStandardMaterial;
  brandGold: THREE.MeshStandardMaterial;
  salivaClear: THREE.MeshPhysicalMaterial;
}

export function createDentalPalette(): DentalPalette {
  return {
    enamel: new THREE.MeshPhysicalMaterial({
      color: 0xf7f4eb,
      roughness: 0.18,
      metalness: 0.02,
      clearcoat: 0.85,
      clearcoatRoughness: 0.12,
    }),
    dentin: new THREE.MeshStandardMaterial({
      color: 0xe8d9b5,
      roughness: 0.5,
      metalness: 0.02,
    }),
    mucosa: new THREE.MeshPhysicalMaterial({
      color: 0xd9737d,
      roughness: 0.34,
      metalness: 0.0,
      clearcoat: 0.6,
      clearcoatRoughness: 0.25,
    }),
    keratinWhite: new THREE.MeshStandardMaterial({
      color: 0xf2eee6,
      roughness: 0.72,
      metalness: 0.0,
    }),
    erythemaRed: new THREE.MeshPhysicalMaterial({
      color: 0xb82030,
      roughness: 0.28,
      metalness: 0.0,
      clearcoat: 0.55,
      clearcoatRoughness: 0.2,
    }),
    ulcerFibrin: new THREE.MeshStandardMaterial({
      color: 0xebd778,
      roughness: 0.68,
      metalness: 0.0,
    }),
    bone: new THREE.MeshStandardMaterial({
      color: 0xe6decb,
      roughness: 0.62,
      metalness: 0.02,
    }),
    cartilage: new THREE.MeshPhysicalMaterial({
      color: 0xbdd7e6,
      roughness: 0.28,
      metalness: 0.0,
      clearcoat: 0.45,
      transparent: true,
      opacity: 0.9,
    }),
    skinLight: new THREE.MeshPhysicalMaterial({
      color: 0xe5be9e,
      roughness: 0.56,
      metalness: 0.0,
      clearcoat: 0.12,
    }),
    skinPigment: new THREE.MeshStandardMaterial({
      color: 0x7c5036,
      roughness: 0.58,
      metalness: 0.0,
    }),
    lymphHealthy: new THREE.MeshPhysicalMaterial({
      color: 0x4ca37e,
      roughness: 0.35,
      clearcoat: 0.3,
    }),
    lymphReactive: new THREE.MeshPhysicalMaterial({
      color: 0xd98a2b,
      roughness: 0.32,
      clearcoat: 0.45,
    }),
    lymphMalignant: new THREE.MeshPhysicalMaterial({
      color: 0x8f2d4b,
      roughness: 0.48,
      clearcoat: 0.2,
    }),
    nerveGold: new THREE.MeshStandardMaterial({
      color: 0xe3b842,
      roughness: 0.34,
      metalness: 0.12,
      emissive: 0x3b2a06,
      emissiveIntensity: 0.35,
    }),
    veinBlue: new THREE.MeshPhysicalMaterial({
      color: 0x2a56a8,
      roughness: 0.3,
      clearcoat: 0.5,
    }),
    arteryRed: new THREE.MeshPhysicalMaterial({
      color: 0xc2272d,
      roughness: 0.3,
      clearcoat: 0.5,
    }),
    metalChrome: new THREE.MeshStandardMaterial({
      color: 0xd4dae3,
      roughness: 0.2,
      metalness: 0.9,
    }),
    acrylicPink: new THREE.MeshPhysicalMaterial({
      color: 0xc96473,
      roughness: 0.26,
      clearcoat: 0.7,
      transparent: true,
      opacity: 0.92,
    }),
    brandBlue: new THREE.MeshStandardMaterial({
      color: 0x1b3a8c,
      roughness: 0.38,
      metalness: 0.15,
    }),
    brandGold: new THREE.MeshStandardMaterial({
      color: 0xc9a24b,
      roughness: 0.28,
      metalness: 0.72,
    }),
    salivaClear: new THREE.MeshPhysicalMaterial({
      color: 0xcceeff,
      roughness: 0.08,
      metalness: 0.0,
      transmission: 0.55,
      transparent: true,
      opacity: 0.72,
      clearcoat: 1.0,
    }),
  };
}

export function tagMesh(
  mesh: THREE.Object3D,
  partId: string,
  clickableList?: THREE.Object3D[],
): void {
  mesh.userData.partId = partId;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  if (clickableList) {
    clickableList.push(mesh);
  }
}

export function makeDentalTooth(
  enamelMat: THREE.Material,
  rootMat: THREE.Material,
  scale = 1,
): THREE.Group {
  const g = new THREE.Group();
  const crownGeo = new THREE.CylinderGeometry(0.28 * scale, 0.23 * scale, 0.38 * scale, 16);
  const crown = new THREE.Mesh(crownGeo, enamelMat);
  crown.position.y = 0.22 * scale;
  crown.scale.set(1, 1, 0.86);
  g.add(crown);

  const rootGeo = new THREE.ConeGeometry(0.18 * scale, 0.48 * scale, 14);
  const root = new THREE.Mesh(rootGeo, rootMat);
  root.rotation.x = Math.PI;
  root.position.y = -0.18 * scale;
  g.add(root);

  return g;
}

export function disposeObjectTree(root: THREE.Object3D): void {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();

  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) {
      geometries.add(mesh.geometry);
    }
    if (mesh.material) {
      if (Array.isArray(mesh.material)) {
        mesh.material.forEach((m) => materials.add(m));
      } else {
        materials.add(mesh.material);
      }
    }
  });

  geometries.forEach((g) => g.dispose());
  materials.forEach((m) => {
    const std = m as THREE.MeshStandardMaterial;
    std.map?.dispose();
    std.normalMap?.dispose();
    std.roughnessMap?.dispose();
    m.dispose();
  });
}
