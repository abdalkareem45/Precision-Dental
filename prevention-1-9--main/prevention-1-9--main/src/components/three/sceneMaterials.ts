import * as THREE from 'three';

export interface SceneUpdateParams {
  variant: string;
  mode: string;
  primary: number;
  secondary: number;
  exploded: boolean;
  elapsed: number;
  delta: number;
  isDark: boolean;
}

export interface BuiltDentalScene {
  root: THREE.Group;
  interactables: THREE.Object3D[];
  update: (params: SceneUpdateParams) => void;
  dispose: () => void;
}

export const _tmpVec3 = new THREE.Vector3();
export const _tmpColor = new THREE.Color();
export const _tmpMatrix = new THREE.Matrix4();
export const _tmpDummy = new THREE.Object3D();

export function createRadialShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 120);
    grad.addColorStop(0, 'rgba(11, 31, 77, 0.42)');
    grad.addColorStop(0.55, 'rgba(11, 31, 77, 0.14)');
    grad.addColorStop(1, 'rgba(11, 31, 77, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createGridFloorTexture(isDark: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = isDark ? '#0B1A3D' : '#F3EFE6';
    ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = isDark ? 'rgba(221, 183, 92, 0.14)' : 'rgba(27, 58, 140, 0.1)';
    ctx.lineWidth = 2;
    const step = 64;
    for (let i = 0; i <= 512; i += step) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 512);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(512, i);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  return tex;
}

export function createEnamelStriationTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#F7F4EA';
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 6) {
      ctx.fillStyle = y % 12 === 0 ? 'rgba(201, 162, 75, 0.08)' : 'rgba(27, 58, 140, 0.04)';
      ctx.fillRect(0, y, 256, 2);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export function createMolarProfileLathe(radiusScale = 1, rootHeight = 1.4): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.0, -rootHeight),
    new THREE.Vector2(0.22 * radiusScale, -rootHeight * 0.92),
    new THREE.Vector2(0.45 * radiusScale, -rootHeight * 0.45),
    new THREE.Vector2(0.66 * radiusScale, 0.0),
    new THREE.Vector2(0.92 * radiusScale, 0.45),
    new THREE.Vector2(1.02 * radiusScale, 0.95),
    new THREE.Vector2(0.88 * radiusScale, 1.32),
    new THREE.Vector2(0.55 * radiusScale, 1.4),
    new THREE.Vector2(0.0, 1.24),
  ];
  return new THREE.LatheGeometry(pts, 40);
}

export function tagInteractable(obj: THREE.Object3D, partKey: string, list: THREE.Object3D[]): void {
  obj.userData.partKey = partKey;
  obj.traverse((child) => {
    child.userData.partKey = partKey;
  });
  list.push(obj);
}

export function disposeObjectTree(root: THREE.Object3D): void {
  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh || obj instanceof THREE.Line || obj instanceof THREE.Points || obj instanceof THREE.InstancedMesh) {
      obj.geometry?.dispose();
      const mat = obj.material;
      if (Array.isArray(mat)) {
        mat.forEach((m) => {
          disposeMaterialTextures(m);
          m.dispose();
        });
      } else if (mat) {
        disposeMaterialTextures(mat);
        mat.dispose();
      }
    }
  });
}

function disposeMaterialTextures(mat: THREE.Material): void {
  const m = mat as unknown as Record<string, unknown>;
  for (const key of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'alphaMap']) {
    const val = m[key];
    if (val instanceof THREE.Texture) {
      val.dispose();
    }
  }
}
