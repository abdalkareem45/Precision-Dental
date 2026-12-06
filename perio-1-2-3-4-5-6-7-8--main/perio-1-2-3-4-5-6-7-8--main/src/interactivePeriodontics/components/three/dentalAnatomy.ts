import * as THREE from 'three';

/**
 * Generates subtle organic procedural CanvasTexture maps so clinical tissues
 * (bone trabeculae, gingiva stippling, enamel sheen) read cleanly without flat plastic shaders.
 */
export function createStippledTexture(
  baseHex: string,
  speckHex: string,
  count = 420,
  size = 256
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, size, size);
    let seed = 1337;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < count; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const r = 1 + rand() * 3.2;
      ctx.fillStyle = speckHex;
      ctx.globalAlpha = 0.12 + rand() * 0.16;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export interface ToothMaterials {
  enamel: THREE.MeshPhysicalMaterial;
  cementum: THREE.MeshStandardMaterial;
  pulp: THREE.MeshStandardMaterial;
  pdl: THREE.MeshStandardMaterial;
  gingiva: THREE.MeshPhysicalMaterial;
  alveolarMucosa: THREE.MeshPhysicalMaterial;
  corticalBone: THREE.MeshStandardMaterial;
  cancellousBone: THREE.MeshStandardMaterial;
}

export function createPeriodontalMaterials(): {
  materials: ToothMaterials;
  disposeTextures: () => void;
} {
  const gingivaTex = createStippledTexture('#e58b94', '#cf6e78', 480);
  const boneTex = createStippledTexture('#ebe4cf', '#cbbd9f', 620);

  const enamel = new THREE.MeshPhysicalMaterial({
    color: 0xf7f3e8,
    roughness: 0.18,
    metalness: 0.0,
    clearcoat: 0.65,
    clearcoatRoughness: 0.15,
  });

  const cementum = new THREE.MeshStandardMaterial({
    color: 0xe3d3aa,
    roughness: 0.62,
    metalness: 0.02,
  });

  const pulp = new THREE.MeshStandardMaterial({
    color: 0xc93b4b,
    roughness: 0.45,
  });

  const pdl = new THREE.MeshStandardMaterial({
    color: 0xc9a24b,
    roughness: 0.55,
    transparent: true,
    opacity: 0.85,
  });

  const gingiva = new THREE.MeshPhysicalMaterial({
    color: 0xe98f99,
    map: gingivaTex,
    roughness: 0.42,
    clearcoat: 0.25,
    clearcoatRoughness: 0.35,
  });

  const alveolarMucosa = new THREE.MeshPhysicalMaterial({
    color: 0xc65363,
    roughness: 0.38,
    clearcoat: 0.3,
  });

  const corticalBone = new THREE.MeshStandardMaterial({
    color: 0xf0eadb,
    roughness: 0.56,
  });

  const cancellousBone = new THREE.MeshStandardMaterial({
    color: 0xdccbb0,
    map: boneTex,
    roughness: 0.78,
  });

  return {
    materials: {
      enamel,
      cementum,
      pulp,
      pdl,
      gingiva,
      alveolarMucosa,
      corticalBone,
      cancellousBone,
    },
    disposeTextures: () => {
      gingivaTex.dispose();
      boneTex.dispose();
    },
  };
}

/**
 * Builds a multi-part single-rooted tooth (Enamel Crown + Cementum Root + Pulp Core + PDL Collar).
 */
export function buildSingleRootedTooth(mats: ToothMaterials, scale = 1): THREE.Group {
  const group = new THREE.Group();

  // Crown via Lathe profile
  const crownPts: THREE.Vector2[] = [
    new THREE.Vector2(0.01, 1.48),
    new THREE.Vector2(0.26, 1.46),
    new THREE.Vector2(0.46, 1.24),
    new THREE.Vector2(0.52, 0.85),
    new THREE.Vector2(0.48, 0.42),
    new THREE.Vector2(0.39, 0.04),
    new THREE.Vector2(0.01, 0.04),
  ];
  const crownGeo = new THREE.LatheGeometry(crownPts, 28);
  const crown = new THREE.Mesh(crownGeo, mats.enamel);
  crown.name = 'EnamelCrown';
  crown.castShadow = true;
  crown.receiveShadow = true;
  group.add(crown);

  // Root via Lathe profile (CEJ at y=0.04 down to apex at y=-1.85)
  const rootPts: THREE.Vector2[] = [
    new THREE.Vector2(0.01, 0.04),
    new THREE.Vector2(0.38, 0.04),
    new THREE.Vector2(0.34, -0.5),
    new THREE.Vector2(0.26, -1.1),
    new THREE.Vector2(0.16, -1.62),
    new THREE.Vector2(0.06, -1.86),
    new THREE.Vector2(0.01, -1.88),
  ];
  const rootGeo = new THREE.LatheGeometry(rootPts, 28);
  const root = new THREE.Mesh(rootGeo, mats.cementum);
  root.name = 'CementumRoot';
  root.castShadow = true;
  root.receiveShadow = true;
  group.add(root);

  // Subtle CEJ ring indicator
  const cejGeo = new THREE.TorusGeometry(0.385, 0.014, 10, 32);
  const cejMat = new THREE.MeshStandardMaterial({ color: 0xc9a24b, roughness: 0.4 });
  const cej = new THREE.Mesh(cejGeo, cejMat);
  cej.rotation.x = Math.PI / 2;
  cej.position.y = 0.04;
  group.add(cej);

  // Pulp core visible in cutaway views
  const pulpPts: THREE.Vector2[] = [
    new THREE.Vector2(0.01, 0.92),
    new THREE.Vector2(0.13, 0.65),
    new THREE.Vector2(0.11, 0.05),
    new THREE.Vector2(0.05, -1.55),
    new THREE.Vector2(0.01, -1.78),
  ];
  const pulpGeo = new THREE.LatheGeometry(pulpPts, 16);
  const pulp = new THREE.Mesh(pulpGeo, mats.pulp);
  pulp.name = 'PulpCore';
  group.add(pulp);

  group.scale.setScalar(scale);
  return group;
}

/**
 * Builds a multi-rooted molar (Broad Crown + Mesial/Distal Roots + Furcation Dome).
 */
export function buildMolarTooth(mats: ToothMaterials, scale = 1): THREE.Group {
  const group = new THREE.Group();

  // Occlusal table + bulbous crown
  const crownGeo = new THREE.CylinderGeometry(0.68, 0.56, 1.15, 24);
  crownGeo.scale(1.12, 1, 0.96);
  const crown = new THREE.Mesh(crownGeo, mats.enamel);
  crown.position.y = 0.64;
  crown.castShadow = true;
  group.add(crown);

  // 4 cusps
  const cuspOffsets: [number, number][] = [
    [-0.28, -0.22],
    [0.28, -0.22],
    [-0.28, 0.22],
    [0.28, 0.22],
  ];
  cuspOffsets.forEach(([cx, cz]) => {
    const cuspGeo = new THREE.SphereGeometry(0.24, 14, 12);
    cuspGeo.scale(1.15, 0.72, 1.0);
    const cusp = new THREE.Mesh(cuspGeo, mats.enamel);
    cusp.position.set(cx, 1.2, cz);
    group.add(cusp);
  });

  // Root trunk
  const trunkGeo = new THREE.CylinderGeometry(0.54, 0.48, 0.36, 20);
  trunkGeo.scale(1.1, 1, 0.9);
  const trunk = new THREE.Mesh(trunkGeo, mats.cementum);
  trunk.position.y = -0.06;
  group.add(trunk);

  // Mesial & Distal roots creating clear furcation
  const mesialRoot = new THREE.Mesh(
    new THREE.ConeGeometry(0.24, 1.55, 18),
    mats.cementum
  );
  mesialRoot.rotation.z = Math.PI - 0.14;
  mesialRoot.position.set(-0.34, -0.92, 0);
  group.add(mesialRoot);

  const distalRoot = new THREE.Mesh(
    new THREE.ConeGeometry(0.23, 1.5, 18),
    mats.cementum
  );
  distalRoot.rotation.z = Math.PI + 0.14;
  distalRoot.position.set(0.34, -0.9, 0);
  group.add(distalRoot);

  group.scale.setScalar(scale);
  return group;
}

/**
 * Builds a stepped titanium dental implant with micro-threads, collar, and prosthetic crown.
 */
export function buildDentalImplant(enamelMat: THREE.Material): THREE.Group {
  const group = new THREE.Group();

  const titaniumMat = new THREE.MeshStandardMaterial({
    color: 0xb6bec8,
    roughness: 0.28,
    metalness: 0.85,
  });

  const goldAbutmentMat = new THREE.MeshStandardMaterial({
    color: 0xc9a24b,
    roughness: 0.25,
    metalness: 0.88,
  });

  // Core fixture body
  const fixture = new THREE.Mesh(
    new THREE.CylinderGeometry(0.34, 0.27, 2.0, 24),
    titaniumMat
  );
  fixture.position.y = -1.0;
  group.add(fixture);

  // 8 helical thread rings
  for (let i = 0; i < 8; i++) {
    const y = -0.32 - i * 0.2;
    const radius = 0.34 - i * 0.008;
    const thread = new THREE.Mesh(
      new THREE.TorusGeometry(radius, 0.025, 8, 24),
      titaniumMat
    );
    thread.rotation.x = Math.PI / 2;
    thread.position.y = y;
    group.add(thread);
  }

  // Polished collar + abutment
  const collar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.36, 0.34, 0.22, 24),
    goldAbutmentMat
  );
  collar.position.y = 0.1;
  group.add(collar);

  // Prosthetic crown
  const crown = new THREE.Mesh(
    new THREE.CylinderGeometry(0.56, 0.4, 1.15, 24),
    enamelMat
  );
  crown.position.y = 0.82;
  group.add(crown);

  return group;
}

/**
 * Builds a rounded cutaway alveolar bone block (cortical outer shell + cancellous interior).
 */
export function buildAlveolarBoneBlock(
  mats: ToothMaterials,
  width = 2.6,
  height = 1.9,
  depth = 1.5
): THREE.Group {
  const group = new THREE.Group();

  const inner = new THREE.Mesh(
    new THREE.BoxGeometry(width - 0.12, height - 0.08, depth - 0.12),
    mats.cancellousBone
  );
  inner.receiveShadow = true;
  group.add(inner);

  const outerShell = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, depth),
    new THREE.MeshStandardMaterial({
      color: mats.corticalBone.color,
      roughness: 0.52,
      transparent: true,
      opacity: 0.42,
    })
  );
  outerShell.receiveShadow = true;
  group.add(outerShell);

  return group;
}
