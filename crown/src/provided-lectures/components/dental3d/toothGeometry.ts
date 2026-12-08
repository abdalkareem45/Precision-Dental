import * as THREE from 'three';

/**
 * Shared procedural PBR material factory for Precision Dental 3D scenes.
 */
export function createDentalMaterials(isSoftwareGl = false) {
  const enamel = new THREE.MeshPhysicalMaterial({
    color: 0xf4efe3,
    roughness: 0.22,
    metalness: 0.0,
    clearcoat: 0.85,
    clearcoatRoughness: 0.12,
    ior: 1.56,
  });

  const porcelain = new THREE.MeshPhysicalMaterial({
    color: 0xfbf8f0,
    roughness: 0.14,
    metalness: 0.0,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
    ior: 1.52,
  });

  const dentin = new THREE.MeshStandardMaterial({
    color: 0xe6cfa1,
    roughness: 0.58,
    metalness: 0.0,
  });

  const pulp = new THREE.MeshStandardMaterial({
    color: 0xc93b4b,
    roughness: 0.42,
    metalness: 0.0,
    emissive: 0x3b0910,
    emissiveIntensity: 0.25,
  });

  const goldAlloy = new THREE.MeshPhysicalMaterial({
    color: 0xd6b057,
    roughness: 0.2,
    metalness: 0.92,
    clearcoat: 0.25,
  });

  const chromeAlloy = new THREE.MeshPhysicalMaterial({
    color: 0xc7cedb,
    roughness: 0.22,
    metalness: 0.9,
  });

  const acrylicResin = new THREE.MeshStandardMaterial({
    color: 0xf2ead7,
    roughness: 0.35,
    metalness: 0.02,
  });

  const gingiva = new THREE.MeshPhysicalMaterial({
    color: 0xd9848f,
    roughness: 0.45,
    metalness: 0.0,
    clearcoat: 0.4,
    clearcoatRoughness: 0.3,
  });

  const alveolarBone = new THREE.MeshStandardMaterial({
    color: 0xe3d8c4,
    roughness: 0.78,
    metalness: 0.0,
    transparent: true,
    opacity: isSoftwareGl ? 0.42 : 0.38,
    depthWrite: false,
  });

  const rootCementum = new THREE.MeshStandardMaterial({
    color: 0xdfc490,
    roughness: 0.55,
    metalness: 0.02,
  });

  const highlightRoyal = new THREE.MeshStandardMaterial({
    color: 0x1b3a8c,
    roughness: 0.35,
    metalness: 0.15,
    emissive: 0x0f2561,
    emissiveIntensity: 0.25,
  });

  const warningRed = new THREE.MeshStandardMaterial({
    color: 0xd9383a,
    roughness: 0.4,
    metalness: 0.1,
    emissive: 0x6b1113,
    emissiveIntensity: 0.35,
  });

  return {
    enamel,
    porcelain,
    dentin,
    pulp,
    goldAlloy,
    chromeAlloy,
    acrylicResin,
    gingiva,
    alveolarBone,
    rootCementum,
    highlightRoyal,
    warningRed,
  };
}

/**
 * Generates an anatomical molar/premolar crown mesh with sculpted cusps and occlusal fossa.
 */
export function createSculptedCrownGeometry(
  width = 1.0,
  height = 1.1,
  depth = 0.95,
  radialSegs = 36
): THREE.BufferGeometry {
  const profile: THREE.Vector2[] = [
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(0.36, 0.03),
    new THREE.Vector2(0.46, 0.25),
    new THREE.Vector2(0.50, 0.55),
    new THREE.Vector2(0.47, 0.85),
    new THREE.Vector2(0.36, 0.97),
    new THREE.Vector2(0.01, 0.90),
  ];

  const geo = new THREE.LatheGeometry(profile, radialSegs);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const r = Math.hypot(x, z);
    const theta = Math.atan2(z, x);

    // Sculpt 4 cusps near the occlusal table (y > 0.7)
    let cuspMod = 0;
    if (y > 0.72) {
      const topBlend = Math.min(1, (y - 0.72) / 0.25);
      const fourCusps = Math.cos(theta * 2) * Math.cos(theta * 2) * 0.11;
      const centralGroove = r < 0.2 ? -0.1 * (1 - r / 0.2) : 0;
      cuspMod = topBlend * (fourCusps + centralGroove);
    }

    pos.setXYZ(i, x * width, (y + cuspMod) * height, z * depth);
  }

  geo.computeVertexNormals();
  return geo;
}

/**
 * Generates a prepared abutment tooth stump with chamfer finish line margin.
 */
export function createPreparedAbutmentGeometry(
  baseRadius = 0.44,
  height = 0.95,
  taperRatio = 0.76
): THREE.BufferGeometry {
  const topR = baseRadius * taperRatio;
  const profile: THREE.Vector2[] = [
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(baseRadius * 1.06, 0.02), // Chamfer margin shoulder
    new THREE.Vector2(baseRadius, 0.09),
    new THREE.Vector2(THREE.MathUtils.lerp(baseRadius, topR, 0.5), height * 0.5),
    new THREE.Vector2(topR, height * 0.92),
    new THREE.Vector2(topR * 0.78, height),
    new THREE.Vector2(0.01, height * 0.96),
  ];
  const geo = new THREE.LatheGeometry(profile, 32);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Generates an anatomical single or multi-rooted base.
 */
export function createToothRootGroup(
  type: 'elliptic' | 'circular' | 'parallel-grooved' | 'conical' | 'curved-apex' | 'multi-separated' | 'multi-conjoined',
  material: THREE.Material
): THREE.Group {
  const group = new THREE.Group();

  const makeSingleRoot = (
    scaleX: number,
    scaleZ: number,
    length: number,
    tipRatio: number,
    curveApex = false,
    grooved = false
  ) => {
    const pts: THREE.Vector2[] = [];
    const steps = 10;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const r = THREE.MathUtils.lerp(0.38, 0.38 * tipRatio, Math.pow(t, 1.35));
      pts.push(new THREE.Vector2(Math.max(0.02, r), -t * length));
    }
    const geo = new THREE.LatheGeometry(pts, 28);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      let x = pos.getX(i) * scaleX;
      const y = pos.getY(i);
      let z = pos.getZ(i) * scaleZ;
      const depthFrac = Math.abs(y) / length;

      if (grooved && depthFrac > 0.15 && depthFrac < 0.85) {
        const angle = Math.atan2(z, x);
        const groove = Math.abs(Math.cos(angle)) > 0.85 ? 0.82 : 1.0;
        x *= groove;
      }

      if (curveApex && depthFrac > 0.65) {
        const bend = Math.pow((depthFrac - 0.65) / 0.35, 2) * 0.35;
        x += bend;
      }

      pos.setXYZ(i, x, y, z);
    }
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  };

  if (type === 'elliptic') {
    group.add(makeSingleRoot(0.72, 1.28, 1.85, 0.45, false, true));
  } else if (type === 'circular') {
    group.add(makeSingleRoot(0.95, 0.95, 1.75, 0.32, false, false));
  } else if (type === 'parallel-grooved') {
    group.add(makeSingleRoot(0.92, 1.1, 1.9, 0.72, false, true));
  } else if (type === 'conical') {
    group.add(makeSingleRoot(0.9, 0.9, 1.55, 0.18, false, false));
  } else if (type === 'curved-apex') {
    group.add(makeSingleRoot(0.85, 1.05, 1.9, 0.35, true, false));
  } else if (type === 'multi-separated') {
    const mesial = makeSingleRoot(0.52, 0.82, 1.85, 0.35, true, false);
    mesial.position.set(-0.24, 0, 0);
    mesial.rotation.z = -0.14;
    const distal = makeSingleRoot(0.52, 0.82, 1.85, 0.35, false, false);
    distal.position.set(0.24, 0, 0);
    distal.rotation.z = 0.14;
    group.add(mesial, distal);
  } else {
    // multi-conjoined
    const mesial = makeSingleRoot(0.46, 0.72, 1.65, 0.25, false, false);
    mesial.position.set(-0.11, 0, 0);
    const distal = makeSingleRoot(0.46, 0.72, 1.65, 0.25, false, false);
    distal.position.set(0.11, 0, 0);
    group.add(mesial, distal);
  }

  return group;
}

/**
 * Generates a realistic alveolar arch segment bed with gingiva & trabecular bone base.
 */
export function createGingivaBlock(
  lengthX = 4.6,
  heightY = 0.65,
  depthZ = 1.65,
  gingivaMat: THREE.Material,
  saddleIndent = false
): THREE.Group {
  const group = new THREE.Group();
  const shape = new THREE.Shape();
  const hw = lengthX / 2;
  shape.moveTo(-hw, -heightY);
  shape.lineTo(hw, -heightY);
  shape.lineTo(hw, 0);

  if (saddleIndent) {
    shape.lineTo(0.75, 0);
    shape.quadraticCurveTo(0, -0.22, -0.75, 0);
  }

  shape.lineTo(-hw, 0);
  shape.closePath();

  const extrudeGeo = new THREE.ExtrudeGeometry(shape, {
    depth: depthZ,
    bevelEnabled: true,
    bevelThickness: 0.14,
    bevelSize: 0.12,
    bevelSegments: 4,
  });
  extrudeGeo.translate(0, 0, -depthZ / 2);
  extrudeGeo.computeVertexNormals();

  const mesh = new THREE.Mesh(extrudeGeo, gingivaMat);
  mesh.receiveShadow = true;
  mesh.castShadow = true;
  group.add(mesh);

  return group;
}
