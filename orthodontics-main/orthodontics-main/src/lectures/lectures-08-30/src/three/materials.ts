import * as THREE from 'three';

export interface OrthodonticPaletteMaterials {
  enamel: THREE.MeshPhysicalMaterial;
  deciduousEnamel: THREE.MeshPhysicalMaterial;
  rootDentin: THREE.MeshStandardMaterial;
  gingiva: THREE.MeshPhysicalMaterial;
  bone: THREE.MeshPhysicalMaterial;
  corticalBone: THREE.MeshPhysicalMaterial;
  steelBracket: THREE.MeshStandardMaterial;
  archwire: THREE.MeshStandardMaterial;
  goldHardware: THREE.MeshStandardMaterial;
  acrylicPink: THREE.MeshPhysicalMaterial;
  acrylicBlue: THREE.MeshPhysicalMaterial;
  elasticBlue: THREE.MeshStandardMaterial;
  alertRed: THREE.MeshStandardMaterial;
  warnAmber: THREE.MeshStandardMaterial;
  goodTeal: THREE.MeshStandardMaterial;
  softTissueSkin: THREE.MeshPhysicalMaterial;
  discCartilage: THREE.MeshStandardMaterial;
  dispose: () => void;
}

export function detectSoftwareWebGL(renderer: THREE.WebGLRenderer): boolean {
  try {
    const gl = renderer.getContext();
    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
    const rendererStr = debugInfo
      ? String(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL))
      : String(gl.getParameter(gl.RENDERER));
    return /swiftshader|llvmpipe|software|warp|mesa offscreen/i.test(rendererStr);
  } catch {
    return false;
  }
}

export function createOrthodonticMaterials(isDark: boolean): OrthodonticPaletteMaterials {
  const created: THREE.Material[] = [];
  const track = <T extends THREE.Material>(m: T): T => {
    created.push(m);
    return m;
  };

  const enamel = track(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#FAF6EC'),
      roughness: 0.16,
      metalness: 0.02,
      clearcoat: 0.75,
      clearcoatRoughness: 0.14,
    })
  );

  const deciduousEnamel = track(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#F3F5FA'),
      roughness: 0.22,
      metalness: 0.0,
      clearcoat: 0.5,
      clearcoatRoughness: 0.2,
    })
  );

  const rootDentin = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#E8D7B2'),
      roughness: 0.55,
      metalness: 0.02,
    })
  );

  const gingiva = track(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#D47B86'),
      roughness: 0.42,
      metalness: 0.0,
      clearcoat: 0.35,
      clearcoatRoughness: 0.35,
    })
  );

  const bone = track(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(isDark ? '#A5B4CF' : '#D9D3C5'),
      roughness: 0.65,
      metalness: 0.0,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
    })
  );

  const corticalBone = track(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(isDark ? '#CFD6E3' : '#EFECE4'),
      roughness: 0.6,
      metalness: 0.02,
      transparent: true,
      opacity: 0.72,
    })
  );

  const steelBracket = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#D7DEE8'),
      roughness: 0.22,
      metalness: 0.88,
    })
  );

  const archwire = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#9AA7BC'),
      roughness: 0.18,
      metalness: 0.92,
    })
  );

  const goldHardware = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#C9A24B'),
      roughness: 0.24,
      metalness: 0.85,
    })
  );

  const acrylicPink = track(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#E38FA0'),
      roughness: 0.15,
      metalness: 0.0,
      transparent: true,
      opacity: 0.68,
      clearcoat: 0.85,
      clearcoatRoughness: 0.12,
    })
  );

  const acrylicBlue = track(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#2B58C9'),
      roughness: 0.14,
      metalness: 0.05,
      transparent: true,
      opacity: 0.55,
      clearcoat: 0.85,
      clearcoatRoughness: 0.12,
    })
  );

  const elasticBlue = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#1B3A8C'),
      roughness: 0.4,
      metalness: 0.05,
    })
  );

  const alertRed = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#DC4C4C'),
      roughness: 0.35,
      metalness: 0.1,
    })
  );

  const warnAmber = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#E09F3E'),
      roughness: 0.35,
      metalness: 0.15,
    })
  );

  const goodTeal = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#1E9E89'),
      roughness: 0.35,
      metalness: 0.1,
    })
  );

  const softTissueSkin = track(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(isDark ? '#8FA3C8' : '#E3B9A4'),
      roughness: 0.55,
      metalness: 0.0,
      transparent: true,
      opacity: 0.35,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );

  const discCartilage = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#3F7DE8'),
      roughness: 0.35,
      metalness: 0.1,
    })
  );

  return {
    enamel,
    deciduousEnamel,
    rootDentin,
    gingiva,
    bone,
    corticalBone,
    steelBracket,
    archwire,
    goldHardware,
    acrylicPink,
    acrylicBlue,
    elasticBlue,
    alertRed,
    warnAmber,
    goodTeal,
    softTissueSkin,
    discCartilage,
    dispose: () => {
      created.forEach((m) => m.dispose());
    },
  };
}

export function disposeObject3D(root: THREE.Object3D): void {
  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh || obj instanceof THREE.Line || obj instanceof THREE.Points) {
      obj.geometry.dispose();
      if (Array.isArray(obj.material)) {
        obj.material.forEach((mat) => mat.dispose());
      } else if (obj.material) {
        obj.material.dispose();
      }
    }
  });
}

/**
 * Builds an anatomically sculpted multi-part tooth (crown + cusp/incisal contour + root + optional bracket)
 */
export function buildSculptedTooth(
  type: 'incisor' | 'canine' | 'premolar' | 'molar',
  mats: OrthodonticPaletteMaterials,
  opts: {
    width?: number;
    crownHeight?: number;
    rootLength?: number;
    upper?: boolean;
    deciduous?: boolean;
    withBracket?: boolean;
    enamelOverride?: THREE.Material;
  } = {}
): THREE.Group {
  const group = new THREE.Group();
  const isUpper = opts.upper ?? true;
  const dir = isUpper ? 1 : -1; // root extends +y for upper, -y for lower

  const defaultWidth =
    type === 'incisor' ? 0.58 : type === 'canine' ? 0.62 : type === 'premolar' ? 0.64 : 0.92;
  const w = opts.width ?? defaultWidth;
  const ch = opts.crownHeight ?? (type === 'molar' ? 0.68 : 0.85);
  const rl = opts.rootLength ?? (type === 'canine' ? 1.45 : 1.15);

  const crownMat =
    opts.enamelOverride ?? (opts.deciduous ? mats.deciduousEnamel : mats.enamel);

  // Crown sculpted silhouette
  let crownGeo: THREE.BufferGeometry;
  if (type === 'incisor') {
    crownGeo = new THREE.BoxGeometry(w, ch, 0.34, 4, 4, 3);
    const pos = crownGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      const z = pos.getZ(i);
      const normY = (y * -dir) / (ch * 0.5); // -1 at CEJ, +1 at incisal edge
      if (normY > 0.2) {
        pos.setZ(i, z * (1 - 0.55 * (normY - 0.2)));
      }
      // slight labial convexity
      if (z > 0) pos.setZ(i, pos.getZ(i) + 0.04 * (1 - normY * normY));
    }
    crownGeo.computeVertexNormals();
  } else if (type === 'canine') {
    crownGeo = new THREE.ConeGeometry(w * 0.55, ch, 12);
    crownGeo.scale(1, 1, 0.78);
    if (!isUpper) crownGeo.rotateZ(0);
    else crownGeo.rotateZ(Math.PI);
  } else if (type === 'premolar') {
    crownGeo = new THREE.CylinderGeometry(w * 0.44, w * 0.48, ch, 14);
    crownGeo.scale(0.95, 1, 1.05);
  } else {
    crownGeo = new THREE.BoxGeometry(w, ch, w * 0.92, 3, 2, 3);
  }

  const crownMesh = new THREE.Mesh(crownGeo, crownMat);
  crownMesh.position.y = -dir * (ch * 0.5);
  crownMesh.castShadow = true;
  crownMesh.receiveShadow = true;
  group.add(crownMesh);

  // Occlusal cusps on premolars & molars
  if (type === 'premolar' || type === 'molar') {
    const cuspCount = type === 'molar' ? 4 : 2;
    const cuspGeo = new THREE.SphereGeometry(type === 'molar' ? 0.16 : 0.14, 10, 8);
    for (let c = 0; c < cuspCount; c++) {
      const cusp = new THREE.Mesh(cuspGeo, crownMat);
      const cx = cuspCount === 4 ? (c % 2 === 0 ? -0.2 : 0.2) : 0;
      const cz = cuspCount === 4 ? (c < 2 ? -0.18 : 0.18) : c === 0 ? -0.15 : 0.15;
      cusp.position.set(cx, -dir * (ch - 0.02), cz);
      group.add(cusp);
    }
  }

  // Root(s)
  if (type === 'molar') {
    const roots = isUpper ? 3 : 2;
    const rGeo = new THREE.ConeGeometry(0.16, rl, 10);
    if (!isUpper) rGeo.rotateZ(Math.PI);
    for (let r = 0; r < roots; r++) {
      const rMesh = new THREE.Mesh(rGeo, mats.rootDentin);
      const rx = roots === 3 ? (r === 2 ? 0 : r === 0 ? -0.22 : 0.22) : r === 0 ? -0.22 : 0.22;
      const rz = roots === 3 ? (r === 2 ? -0.18 : 0.16) : 0;
      rMesh.position.set(rx, dir * (rl * 0.45), rz);
      group.add(rMesh);
    }
  } else {
    const rGeo = new THREE.ConeGeometry(w * 0.34, rl, 10);
    if (!isUpper) rGeo.rotateZ(Math.PI);
    const rootMesh = new THREE.Mesh(rGeo, mats.rootDentin);
    rootMesh.position.y = dir * (rl * 0.46);
    group.add(rootMesh);
  }

  // Optional edgewise bracket on labial surface
  if (opts.withBracket) {
    const bGroup = new THREE.Group();
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 0.08), mats.steelBracket);
    const wing1 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.26, 0.12), mats.steelBracket);
    wing1.position.x = -0.07;
    const wing2 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.26, 0.12), mats.steelBracket);
    wing2.position.x = 0.07;
    bGroup.add(base, wing1, wing2);
    bGroup.position.set(0, -dir * (ch * 0.48), type === 'molar' ? w * 0.48 : 0.22);
    bGroup.name = 'bracket';
    group.add(bGroup);
  }

  return group;
}
