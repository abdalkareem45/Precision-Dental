import * as THREE from 'three';

/**
 * Creates a soft radial contact shadow mesh positioned slightly above y=0
 * so 3D anatomical assemblies feel grounded rather than floating.
 */
export function createContactShadow(radius = 4.2, opacity = 0.28): THREE.Mesh {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      size * 0.08,
      size / 2,
      size / 2,
      size * 0.5
    );
    grad.addColorStop(0, `rgba(11, 31, 77, ${opacity})`);
    grad.addColorStop(0.55, `rgba(11, 31, 77, ${opacity * 0.35})`);
    grad.addColorStop(1, 'rgba(11, 31, 77, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const geo = new THREE.PlaneGeometry(radius * 2, radius * 2);
  const mat = new THREE.MeshBasicMaterial({
    map: texture,
    transparent: true,
    depthWrite: false,
  });
  const plane = new THREE.Mesh(geo, mat);
  plane.rotation.x = -Math.PI / 2;
  plane.position.y = -1.78;
  return plane;
}

/**
 * Generates a procedural cancellous/trabecular bone CanvasTexture (SRGB)
 * so cross-sectioned bone models show authentic porous trabecular detail.
 */
export function createTrabecularBoneTexture(
  baseHex = '#E9DEC8',
  poreHex = '#B89F7D'
): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, size, size);
    // Deterministic pseudo-random trabecular pores
    let seed = 42;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };
    for (let i = 0; i < 420; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const rx = 2 + rand() * 5.5;
      const ry = 1.5 + rand() * 4.5;
      ctx.fillStyle = poreHex;
      ctx.globalAlpha = 0.25 + rand() * 0.35;
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, rand() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

/**
 * Creates a sculpted composite anatomical molar/premolar tooth group (crown + root)
 */
export function createAnatomicalTooth(options: {
  crownColor?: number;
  rootColor?: number;
  scale?: number;
  multiRoot?: boolean;
}): THREE.Group {
  const {
    crownColor = 0xf4efe4,
    rootColor = 0xe3d3b6,
    scale = 1,
    multiRoot = true,
  } = options;
  const group = new THREE.Group();

  const crownMat = new THREE.MeshPhysicalMaterial({
    color: crownColor,
    roughness: 0.2,
    metalness: 0.02,
    clearcoat: 0.85,
    clearcoatRoughness: 0.15,
  });
  const rootMat = new THREE.MeshStandardMaterial({
    color: rootColor,
    roughness: 0.58,
    metalness: 0.02,
  });

  // Crown body using Lathe profile
  const crownPts = [
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(0.28, 0.06),
    new THREE.Vector2(0.36, 0.32),
    new THREE.Vector2(0.34, 0.58),
    new THREE.Vector2(0.24, 0.72),
    new THREE.Vector2(0.01, 0.68),
  ];
  const crownGeo = new THREE.LatheGeometry(crownPts, 20);
  const crownMesh = new THREE.Mesh(crownGeo, crownMat);
  crownMesh.castShadow = true;
  crownMesh.receiveShadow = true;
  group.add(crownMesh);

  // Cusps (4 occlusal lobes)
  const cuspGeo = new THREE.SphereGeometry(0.14, 14, 12);
  const offsets: Array<[number, number]> = [
    [0.14, 0.14],
    [-0.14, 0.14],
    [0.14, -0.14],
    [-0.14, -0.14],
  ];
  for (const [ox, oz] of offsets) {
    const cusp = new THREE.Mesh(cuspGeo, crownMat);
    cusp.position.set(ox, 0.65, oz);
    cusp.scale.set(1, 0.72, 1);
    group.add(cusp);
  }

  // Roots
  if (multiRoot) {
    const rootConfigs: Array<{ pos: [number, number, number]; rot: [number, number, number] }> = [
      { pos: [-0.15, -0.42, 0.12], rot: [0.14, 0, -0.16] },
      { pos: [0.15, -0.42, 0.12], rot: [0.14, 0, 0.16] },
      { pos: [0, -0.46, -0.15], rot: [-0.18, 0, 0] },
    ];
    const rootGeo = new THREE.ConeGeometry(0.11, 0.92, 14);
    rootGeo.rotateX(Math.PI);
    for (const rc of rootConfigs) {
      const root = new THREE.Mesh(rootGeo, rootMat);
      root.position.set(...rc.pos);
      root.rotation.set(...rc.rot);
      root.castShadow = true;
      group.add(root);
    }
  } else {
    const singleRootGeo = new THREE.ConeGeometry(0.2, 1.05, 16);
    singleRootGeo.rotateX(Math.PI);
    const root = new THREE.Mesh(singleRootGeo, rootMat);
    root.position.set(0, -0.48, 0);
    root.castShadow = true;
    group.add(root);
  }

  group.scale.setScalar(scale);
  return group;
}

/**
 * Builds an anatomical U-shaped mandibular arch using a CatmullRom spline TubeGeometry + Extrude.
 */
export function createMandibleBase(material: THREE.Material): THREE.Mesh {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-2.35, 1.35, -1.65), // Left condyle
    new THREE.Vector3(-2.15, 0.1, -1.2),   // Left angle/ramus
    new THREE.Vector3(-1.55, -0.35, 0.35), // Left body
    new THREE.Vector3(0, -0.42, 1.45),     // Symphysis
    new THREE.Vector3(1.55, -0.35, 0.35),  // Right body
    new THREE.Vector3(2.15, 0.1, -1.2),    // Right angle/ramus
    new THREE.Vector3(2.35, 1.35, -1.65),  // Right condyle
  ]);
  const geo = new THREE.TubeGeometry(curve, 64, 0.34, 14, false);
  const mesh = new THREE.Mesh(geo, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}
