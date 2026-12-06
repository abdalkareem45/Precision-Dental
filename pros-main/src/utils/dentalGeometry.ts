import * as THREE from 'three';

/**
 * Generates an anatomical U-shaped / tapered / ovoid alveolar ridge mesh
 * along a parabolic dental arch curve.
 */
export function createArchCurve(
  archForm: 'square' | 'ovoid' | 'tapered' = 'ovoid',
  widthScale = 1,
  depthScale = 1
): THREE.CatmullRomCurve3 {
  const pts: THREE.Vector3[] = [];
  const steps = 16;

  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * 2 - 1; // -1 to +1
    let x = t * 2.1 * widthScale;
    let z = 0;

    if (archForm === 'square') {
      // Flatter anterior, sharper canine corners, parallel posterior
      const absT = Math.abs(t);
      z = absT < 0.35 ? -1.45 * depthScale : (-1.45 + Math.pow((absT - 0.35) / 0.65, 1.45) * 3.1) * depthScale;
      x = Math.sign(t) * Math.pow(absT, 0.85) * 2.2 * widthScale;
    } else if (archForm === 'tapered') {
      // Narrow V-shaped anterior
      z = (-1.8 + Math.pow(Math.abs(t), 1.3) * 3.4) * depthScale;
      x = t * 1.9 * widthScale;
    } else {
      // Smooth ovoid parabola
      z = (-1.55 + t * t * 3.2) * depthScale;
    }

    pts.push(new THREE.Vector3(x, 0, z));
  }

  return new THREE.CatmullRomCurve3(pts);
}

/**
 * Builds an extruded or tube-based arch ridge with custom height and width.
 */
export function createRidgeMesh(
  curve: THREE.CatmullRomCurve3,
  radiusX: number,
  height: number,
  material: THREE.Material,
  radialSegments = 16,
  tubularSegments = 48
): THREE.Mesh {
  const geom = new THREE.TubeGeometry(curve, tubularSegments, radiusX, radialSegments, false);
  geom.scale(1, height / Math.max(radiusX, 0.05), 1);
  const mesh = new THREE.Mesh(geom, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

/**
 * Creates a stylized anatomical tooth (incisor, canine, premolar, molar)
 * for denture / occlusion / implant assemblies.
 */
export function createToothCrown(
  type: 'incisor' | 'canine' | 'premolar' | 'molar',
  material: THREE.Material,
  scale = 1
): THREE.Group {
  const group = new THREE.Group();

  if (type === 'incisor') {
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.28 * scale, 0.42 * scale, 0.14 * scale), material);
    body.position.y = 0.21 * scale;
    const bevel = new THREE.Mesh(new THREE.CylinderGeometry(0.06 * scale, 0.09 * scale, 0.28 * scale, 10), material);
    bevel.rotation.z = Math.PI / 2;
    bevel.position.set(0, 0.4 * scale, 0);
    group.add(body, bevel);
  } else if (type === 'canine') {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.14 * scale, 0.17 * scale, 0.32 * scale, 12), material);
    base.position.y = 0.16 * scale;
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.14 * scale, 0.18 * scale, 12), material);
    tip.position.y = 0.41 * scale;
    group.add(base, tip);
  } else if (type === 'premolar') {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.19 * scale, 0.17 * scale, 0.28 * scale, 12), material);
    base.position.y = 0.14 * scale;
    const bCusp = new THREE.Mesh(new THREE.ConeGeometry(0.09 * scale, 0.13 * scale, 10), material);
    bCusp.position.set(0, 0.34 * scale, -0.07 * scale);
    const lCusp = new THREE.Mesh(new THREE.ConeGeometry(0.08 * scale, 0.11 * scale, 10), material);
    lCusp.position.set(0, 0.33 * scale, 0.07 * scale);
    group.add(base, bCusp, lCusp);
  } else {
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.38 * scale, 0.28 * scale, 0.36 * scale), material);
    base.position.y = 0.14 * scale;
    const offsets: [number, number][] = [
      [-0.09, -0.09],
      [0.09, -0.09],
      [-0.09, 0.09],
      [0.09, 0.09],
    ];
    offsets.forEach(([ox, oz]) => {
      const cusp = new THREE.Mesh(new THREE.ConeGeometry(0.085 * scale, 0.11 * scale, 10), material);
      cusp.position.set(ox * scale, 0.33 * scale, oz * scale);
      group.add(cusp);
    });
    group.add(base);
  }

  group.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });
  return group;
}

/**
 * Creates a clean 3D force vector arrow starting at origin pointing in dir.
 */
export function createForceArrow(
  color: number,
  length = 0.8,
  radius = 0.032
): THREE.Group {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.35,
    metalness: 0.15,
    emissive: color,
    emissiveIntensity: 0.15,
  });
  const shaftLen = Math.max(0.15, length * 0.72);
  const headLen = Math.max(0.12, length * 0.28);

  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, shaftLen, 10), mat);
  shaft.position.y = shaftLen / 2;

  const head = new THREE.Mesh(new THREE.ConeGeometry(radius * 2.4, headLen, 12), mat);
  head.position.y = shaftLen + headLen / 2;

  g.add(shaft, head);
  return g;
}

/**
 * Updates a force arrow's origin, unit direction, and length dynamically.
 */
export function orientForceArrow(
  arrow: THREE.Group,
  origin: THREE.Vector3,
  direction: THREE.Vector3,
  scale = 1
): void {
  arrow.position.copy(origin);
  const norm = direction.clone().normalize();
  if (norm.lengthSq() > 0.0001) {
    arrow.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), norm);
  }
  arrow.scale.set(1, Math.max(0.25, scale), 1);
}
