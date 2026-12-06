import * as THREE from 'three';

/**
 * Procedural texture and anatomical geometry helpers for Oral Medicine 3D Sandboxes.
 * Zero external file dependencies — all textures generated via HTML5 Canvas.
 */

export function createCellularTexture(
  baseHex: string,
  accentHex: string,
  granuleCount = 260
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 256, 256);

    // Subtle organic stippling
    for (let i = 0; i < granuleCount; i++) {
      const x = ((i * 73) % 256);
      const y = ((i * 137) % 256);
      const r = 1.5 + (i % 4);
      ctx.fillStyle = accentHex;
      ctx.globalAlpha = 0.08 + (i % 5) * 0.03;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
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

export function createTrabecularTexture(
  baseHex = '#E5DEC9',
  marrowHex = '#8D6E63',
  dense = false
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 256, 256);
    const step = dense ? 14 : 22;
    ctx.strokeStyle = marrowHex;
    ctx.lineWidth = dense ? 2.5 : 1.6;
    ctx.globalAlpha = dense ? 0.35 : 0.22;
    for (let x = 0; x < 256; x += step) {
      for (let y = 0; y < 256; y += step) {
        ctx.beginPath();
        ctx.ellipse(
          x + ((y % 2) * 5),
          y,
          step * 0.34,
          step * 0.24,
          (x + y) * 0.05,
          0,
          Math.PI * 2
        );
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export function createContactShadowPlane(radius = 3.2): THREE.Mesh {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 124);
    grad.addColorStop(0, 'rgba(11, 31, 77, 0.35)');
    grad.addColorStop(0.55, 'rgba(11, 31, 77, 0.14)');
    grad.addColorStop(1, 'rgba(11, 31, 77, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const geo = new THREE.PlaneGeometry(radius * 2, radius * 2);
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
    opacity: 0.55,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = -1.65;
  mesh.renderOrder = -1;
  return mesh;
}

export function tagInspectable(
  obj: THREE.Object3D,
  id: string,
  title: string,
  subtitle: string,
  detail: string,
  clinicalNote?: string
): void {
  obj.layers.enable(1);
  obj.traverse((child) => {
    child.layers.enable(1);
    child.userData.partInfo = {
      id,
      title,
      subtitle,
      detail,
      clinicalNote,
    };
  });
}

/**
 * Builds an anatomical molar/premolar crown + root assembly.
 */
export function buildToothMesh(
  crownMat: THREE.Material,
  rootMat: THREE.Material,
  scale = 1,
  multiRoot = true
): THREE.Group {
  const tooth = new THREE.Group();

  // Crown profile with LatheGeometry
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.01, 0.0),
    new THREE.Vector2(0.28, 0.05),
    new THREE.Vector2(0.36, 0.28),
    new THREE.Vector2(0.34, 0.56),
    new THREE.Vector2(0.26, 0.72),
    new THREE.Vector2(0.14, 0.76),
    new THREE.Vector2(0.0, 0.72),
  ];
  const crownGeo = new THREE.LatheGeometry(pts, 18);
  const crown = new THREE.Mesh(crownGeo, crownMat);
  crown.scale.set(1.05, 1, 0.92);
  crown.castShadow = true;
  crown.receiveShadow = true;
  tooth.add(crown);

  // Cusps (4 subtle rounded occlusal cusps)
  const cuspGeo = new THREE.SphereGeometry(0.13, 12, 10);
  const offsets: [number, number][] = [
    [-0.12, -0.1],
    [0.12, -0.1],
    [-0.12, 0.1],
    [0.12, 0.1],
  ];
  for (const [cx, cz] of offsets) {
    const cusp = new THREE.Mesh(cuspGeo, crownMat);
    cusp.position.set(cx, 0.68, cz);
    cusp.scale.set(1.0, 0.68, 1.0);
    tooth.add(cusp);
  }

  // Roots
  const rootGeo = new THREE.ConeGeometry(0.15, 0.92, 12);
  if (multiRoot) {
    const r1 = new THREE.Mesh(rootGeo, rootMat);
    r1.position.set(-0.14, -0.44, 0);
    r1.rotation.set(Math.PI, 0, -0.12);
    const r2 = new THREE.Mesh(rootGeo, rootMat);
    r2.position.set(0.14, -0.44, 0);
    r2.rotation.set(Math.PI, 0, 0.12);
    tooth.add(r1, r2);
  } else {
    const rSingle = new THREE.Mesh(rootGeo, rootMat);
    rSingle.position.set(0, -0.45, 0);
    rSingle.rotation.x = Math.PI;
    tooth.add(rSingle);
  }

  tooth.scale.setScalar(scale);
  return tooth;
}

/**
 * Builds a smooth horseshoe-shaped jaw arch using TubeGeometry / ExtrudeGeometry
 */
export function buildDentalArchCurve(radiusX = 1.65, radiusZ = 1.95): THREE.CatmullRomCurve3 {
  const points: THREE.Vector3[] = [];
  const steps = 14;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const angle = THREE.MathUtils.lerp(-Math.PI * 0.85, Math.PI * 0.85, t);
    // U-shaped dental arch
    const x = Math.sin(angle) * radiusX;
    const z = Math.cos(angle) * radiusZ * 0.72 - 0.35;
    points.push(new THREE.Vector3(x, 0, z));
  }
  return new THREE.CatmullRomCurve3(points);
}
