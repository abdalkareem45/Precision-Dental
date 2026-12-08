import * as THREE from 'three';

/**
 * Generates a U-shaped parabolic dental arch curve in XZ space (Y up).
 * t ranges from -1 (left posterior) to 0 (anterior midline) to +1 (right posterior).
 */
export function archPoint(t: number, width = 2.6, depth = 3.2): THREE.Vector3 {
  const x = t * width;
  const z = depth * (1 - t * t) - depth * 0.45;
  return new THREE.Vector3(x, 0, z);
}

/**
 * Builds an anatomical sculpted dental ridge tube/extrusion along a parabolic arch
 * with customizable width, height, and buccal/palatal offsets.
 */
export function createArchRidgeGeometry(options: {
  width: number;
  depth: number;
  ridgeHeight: number;
  ridgeWidth: number;
  verticalCurve?: number;
  segments?: number;
}): THREE.BufferGeometry {
  const {
    width,
    depth,
    ridgeHeight,
    ridgeWidth,
    verticalCurve = 0,
    segments = 48,
  } = options;

  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= segments; i++) {
    const t = -1 + (2 * i) / segments;
    const p = archPoint(t, width, depth);
    p.y = verticalCurve * (1 - t * t);
    pts.push(p);
  }
  const curve = new THREE.CatmullRomCurve3(pts);

  // Cross-section profile (rounded alveolar crest)
  const hw = ridgeWidth * 0.5;
  const h = Math.max(ridgeHeight, 0.18);
  const shape = new THREE.Shape();
  shape.moveTo(-hw, 0);
  shape.lineTo(hw, 0);
  shape.quadraticCurveTo(hw * 0.92, h * 0.85, hw * 0.35, h);
  shape.quadraticCurveTo(0, h * 1.08, -hw * 0.35, h);
  shape.quadraticCurveTo(-hw * 0.92, h * 0.85, -hw, 0);

  return new THREE.ExtrudeGeometry(shape, {
    steps: segments,
    bevelEnabled: false,
    extrudePath: curve,
  });
}

/**
 * Builds an anatomical tooth crown Group (root collar + sculpted buccal/lingual cusps)
 * rather than a bare primitive box/cylinder.
 */
export function createToothCrownGroup(options: {
  type: 'incisor' | 'canine' | 'premolar' | 'molar';
  width: number;
  height: number;
  depth: number;
  material: THREE.Material;
  occlusalInsertMaterial?: THREE.Material;
  cuspless?: boolean;
  attritionFactor?: number; // 0 = intact, 1 = heavily attrited
}): THREE.Group {
  const {
    type,
    width,
    height,
    depth,
    material,
    occlusalInsertMaterial,
    cuspless = false,
    attritionFactor = 0,
  } = options;

  const group = new THREE.Group();
  const effectiveH = Math.max(height * (1 - attritionFactor * 0.38), height * 0.45);

  // Main crown body via beveled ExtrudeGeometry
  const s = new THREE.Shape();
  const hw = width * 0.46;
  const hd = depth * 0.46;
  s.moveTo(-hw * 0.8, -hd);
  s.quadraticCurveTo(0, -hd * 1.15, hw * 0.8, -hd);
  s.quadraticCurveTo(hw * 1.1, 0, hw * 0.85, hd);
  s.quadraticCurveTo(0, hd * 1.1, -hw * 0.85, hd);
  s.quadraticCurveTo(-hw * 1.1, 0, -hw * 0.8, -hd);

  const bodyGeo = new THREE.ExtrudeGeometry(s, {
    depth: effectiveH * 0.72,
    bevelEnabled: true,
    bevelThickness: Math.min(width, depth) * 0.14,
    bevelSize: Math.min(width, depth) * 0.08,
    bevelSegments: 2,
  });
  bodyGeo.rotateX(-Math.PI / 2);
  const bodyMesh = new THREE.Mesh(bodyGeo, material);
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  group.add(bodyMesh);

  // Occlusal cusps or incisal edge
  if (type === 'incisor') {
    const edgeGeo = new THREE.BoxGeometry(width * 0.88, effectiveH * 0.24, depth * 0.38);
    const edgeMesh = new THREE.Mesh(edgeGeo, material);
    edgeMesh.position.set(0, effectiveH * 0.75, depth * 0.15);
    edgeMesh.castShadow = true;
    group.add(edgeMesh);
  } else if (type === 'canine') {
    const cuspGeo = new THREE.ConeGeometry(Math.min(width, depth) * 0.42, effectiveH * 0.36, 8);
    const cuspMesh = new THREE.Mesh(cuspGeo, material);
    cuspMesh.position.set(0, effectiveH * 0.82, 0);
    cuspMesh.castShadow = true;
    group.add(cuspMesh);
  } else if (!cuspless) {
    const cuspCount = type === 'molar' ? 4 : 2;
    const cuspR = Math.min(width, depth) * 0.24;
    const cuspH = effectiveH * 0.28 * (1 - attritionFactor * 0.85);
    const offsets =
      cuspCount === 4
        ? [
            [-width * 0.2, -depth * 0.2],
            [width * 0.2, -depth * 0.2],
            [-width * 0.2, depth * 0.2],
            [width * 0.2, depth * 0.2],
          ]
        : [
            [0, -depth * 0.22],
            [0, depth * 0.22],
          ];
    offsets.forEach(([ox, oz]) => {
      const cGeo = new THREE.ConeGeometry(cuspR, Math.max(cuspH, 0.03), 10);
      const cMesh = new THREE.Mesh(cGeo, material);
      cMesh.position.set(ox, effectiveH * 0.74 + cuspH * 0.35, oz);
      cMesh.castShadow = true;
      group.add(cMesh);
    });
  }

  // Optional gold occlusal surface or amalgam stops (Lec 3)
  if (occlusalInsertMaterial && (type === 'premolar' || type === 'molar')) {
    if (cuspless) {
      const plate = new THREE.Mesh(
        new THREE.CylinderGeometry(width * 0.34, width * 0.36, 0.06, 12),
        occlusalInsertMaterial
      );
      plate.position.set(0, effectiveH * 0.78, 0);
      group.add(plate);
    } else {
      const stopGeo = new THREE.SphereGeometry(Math.min(width, depth) * 0.14, 10, 8);
      [
        [-width * 0.16, -depth * 0.16],
        [width * 0.16, depth * 0.16],
      ].forEach(([ox, oz]) => {
        const stop = new THREE.Mesh(stopGeo, occlusalInsertMaterial);
        stop.position.set(ox, effectiveH * 0.86, oz);
        stop.scale.set(1, 0.55, 1);
        group.add(stop);
      });
    }
  }

  return group;
}
