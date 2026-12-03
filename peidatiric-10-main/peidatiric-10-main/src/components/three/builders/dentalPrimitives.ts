import * as THREE from 'three';

export interface PartMetadata {
  id: string;
  label: string;
  clinicalRole: string;
}

export interface Built3DScene {
  root: THREE.Group;
  update: (state: {
    mode: string;
    slider: number;
    time: number;
    isDark: boolean;
  }) => void;
  getStatusReadout: (mode: string, slider: number) => string;
}

export function tagPart<T extends THREE.Object3D>(
  obj: T,
  id: string,
  label: string,
  clinicalRole: string,
): T {
  const meta: PartMetadata = { id, label, clinicalRole };
  obj.userData.partInfo = meta;
  obj.traverse((child) => {
    if (!child.userData.partInfo) {
      child.userData.partInfo = meta;
    }
  });
  return obj;
}

export function createClinicalBasePlate(
  radius = 3.1,
  isDark = false,
): THREE.Mesh {
  const geo = new THREE.CylinderGeometry(radius, radius * 1.04, 0.14, 48);
  const mat = new THREE.MeshStandardMaterial({
    color: isDark ? 0x102454 : 0xe6e8ec,
    roughness: 0.72,
    metalness: 0.08,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.y = -1.65;
  mesh.receiveShadow = true;
  return mesh;
}

export function createRimRing(radius = 3.05): THREE.Mesh {
  const geo = new THREE.TorusGeometry(radius, 0.035, 12, 64);
  const mat = new THREE.MeshStandardMaterial({
    color: 0xc9a24b,
    roughness: 0.28,
    metalness: 0.85,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.x = Math.PI / 2;
  mesh.position.y = -1.58;
  return mesh;
}

export function buildSculptedTooth(options: {
  enamelColor?: number;
  dentinColor?: number;
  pulpColor?: number;
  rootCount?: 1 | 2 | 3;
  crownScale?: [number, number, number];
  enamelOpacity?: number;
  pulpScale?: number;
  bulbousCrown?: boolean;
  taurodontBody?: number;
}): THREE.Group {
  const {
    enamelColor = 0xfaf6eb,
    dentinColor = 0xe9cf92,
    pulpColor = 0xd64550,
    rootCount = 2,
    crownScale = [1, 1, 1],
    enamelOpacity = 1,
    pulpScale = 1,
    bulbousCrown = false,
    taurodontBody = 0,
  } = options;

  const tooth = new THREE.Group();

  // Crown Enamel shell (beveled rounded box + 4 cusps for molar look or smooth incisal)
  const crownGeo = new THREE.CylinderGeometry(
    bulbousCrown ? 0.85 : 0.72,
    bulbousCrown ? 0.56 : 0.62,
    1.05 + taurodontBody * 0.45,
    24,
  );
  const enamelMat = new THREE.MeshPhysicalMaterial({
    color: enamelColor,
    roughness: 0.24,
    metalness: 0.02,
    clearcoat: 0.65,
    clearcoatRoughness: 0.2,
    transparent: enamelOpacity < 1,
    opacity: enamelOpacity,
    depthWrite: enamelOpacity >= 0.98,
  });
  const crown = new THREE.Mesh(crownGeo, enamelMat);
  crown.position.y = 0.55 - taurodontBody * 0.15;
  crown.scale.set(...crownScale);
  crown.castShadow = true;
  crown.receiveShadow = true;
  tagPart(
    crown,
    'enamel-crown',
    'Enamel Crown',
    'Outer mineralized enamel cap protecting underlying dentin and coronal pulp.',
  );
  tooth.add(crown);

  // Cuspal domes
  const cuspOffsets: [number, number][] =
    rootCount === 1
      ? [
          [-0.24, 0],
          [0.24, 0],
        ]
      : [
          [-0.28, -0.24],
          [0.28, -0.24],
          [-0.28, 0.24],
          [0.28, 0.24],
        ];
  cuspOffsets.forEach(([cx, cz], idx) => {
    const cuspGeo = new THREE.SphereGeometry(rootCount === 1 ? 0.28 : 0.31, 16, 16);
    const cusp = new THREE.Mesh(cuspGeo, enamelMat);
    cusp.scale.set(1.1 * crownScale[0], 0.55 * crownScale[1], 1.0 * crownScale[2]);
    cusp.position.set(cx * crownScale[0], 1.02 * crownScale[1], cz * crownScale[2]);
    cusp.castShadow = true;
    tooth.add(cusp);
    if (idx === 0) {
      tagPart(
        cusp,
        'occlusal-cusp',
        'Occlusal / Incisal Table',
        'Functional masticatory surface shaped by ameloblast matrix deposition.',
      );
    }
  });

  // Dentin core (visible on cutaway / translucent enamel)
  const dentinGeo = new THREE.CylinderGeometry(
    0.58,
    0.49,
    0.92 + taurodontBody * 0.4,
    20,
  );
  const dentinMat = new THREE.MeshStandardMaterial({
    color: dentinColor,
    roughness: 0.5,
    metalness: 0.04,
  });
  const dentin = new THREE.Mesh(dentinGeo, dentinMat);
  dentin.position.y = 0.48 - taurodontBody * 0.15;
  dentin.scale.set(crownScale[0] * 0.94, crownScale[1] * 0.94, crownScale[2] * 0.94);
  tagPart(
    dentin,
    'dentin-core',
    'Dentin Layer',
    'Resilient tubular dentin complex supporting enamel and housing pulp horns.',
  );
  tooth.add(dentin);

  // Coronal Pulp Chamber
  const pulpGeo = new THREE.CylinderGeometry(
    0.32 * pulpScale,
    0.26 * pulpScale,
    (0.55 + taurodontBody * 0.55) * Math.max(0.4, pulpScale),
    16,
  );
  const pulpMat = new THREE.MeshStandardMaterial({
    color: pulpColor,
    roughness: 0.35,
    emissive: pulpColor,
    emissiveIntensity: 0.14,
  });
  const pulp = new THREE.Mesh(pulpGeo, pulpMat);
  pulp.position.y = 0.42 - taurodontBody * 0.25;
  tagPart(
    pulp,
    'pulp-chamber',
    'Pulp Chamber',
    'Vital neurovascular dental pulp; note high pulp horns in primary teeth and elongated chamber in taurodontism.',
  );
  tooth.add(pulp);

  // Roots
  const rootMat = new THREE.MeshStandardMaterial({
    color: 0xe6d4a8,
    roughness: 0.55,
    metalness: 0.02,
  });
  const rootLen = Math.max(0.42, 1.05 - taurodontBody * 0.52);
  const rootY = -0.38 - taurodontBody * 0.28;
  const rootOffsets: [number, number, number][] =
    rootCount === 1
      ? [[0, 0, 0]]
      : rootCount === 2
        ? [
            [-0.28, 0, -0.14],
            [0.28, 0, 0.14],
          ]
        : [
            [-0.3, -0.18, -0.1],
            [0.3, -0.18, 0.1],
            [0, 0.26, 0],
          ];

  rootOffsets.forEach(([rx, rz, tilt]) => {
    const rGeo = new THREE.ConeGeometry(0.24, rootLen, 16);
    const rootMesh = new THREE.Mesh(rGeo, rootMat);
    rootMesh.rotation.x = Math.PI;
    rootMesh.rotation.z = tilt;
    rootMesh.position.set(rx, rootY, rz);
    rootMesh.castShadow = true;
    tagPart(
      rootMesh,
      'root-cementum',
      'Root & Cementum',
      'Root dentin covered by cementum anchoring periodontal ligament fibers.',
    );
    tooth.add(rootMesh);
  });

  return tooth;
}

export function buildGingivalArchSegment(width = 4.6, isDark = false): THREE.Group {
  const group = new THREE.Group();
  const boneMat = new THREE.MeshStandardMaterial({
    color: isDark ? 0x9aa3b2 : 0xdcd3bf,
    roughness: 0.78,
  });
  const gingivaMat = new THREE.MeshPhysicalMaterial({
    color: 0xe48996,
    roughness: 0.42,
    clearcoat: 0.35,
  });

  const bone = new THREE.Mesh(new THREE.BoxGeometry(width, 0.9, 1.35), boneMat);
  bone.position.y = -0.95;
  bone.receiveShadow = true;
  tagPart(
    bone,
    'alveolar-bone',
    'Alveolar Bone',
    'Supporting alveolar crest and trabecular housing surrounding the roots.',
  );
  group.add(bone);

  const gingiva = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.08, 0.36, 1.48),
    gingivaMat,
  );
  gingiva.position.y = -0.38;
  gingiva.receiveShadow = true;
  tagPart(
    gingiva,
    'gingival-collar',
    'Gingiva & Mucosa',
    'Free and attached gingiva; in children more vascular, thinner, and rounded during eruption.',
  );
  group.add(gingiva);

  return group;
}

export function disposeSceneResources(root: THREE.Object3D): void {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    if (mesh.material) {
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      mats.forEach((m) => {
        Object.values(m).forEach((val) => {
          if (val && typeof val === 'object' && 'isTexture' in val) {
            (val as THREE.Texture).dispose();
          }
        });
        m.dispose();
      });
    }
  });
}
