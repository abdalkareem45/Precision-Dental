import * as THREE from 'three';

/**
 * Generates a subtle procedural dentin/enamel micro-grain CanvasTexture in SRGBColorSpace.
 */
export function createDentalSurfaceTexture(
  baseHex: string,
  grainHex: string,
  maxAnisotropy = 4,
  striations = 24
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 256, 256);

    ctx.strokeStyle = grainHex;
    ctx.globalAlpha = 0.14;
    for (let i = 0; i < striations; i++) {
      const y = (i / striations) * 256;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(85, y + (i % 2 === 0 ? 3 : -3), 170, y - 2, 256, y);
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}

/**
 * Generates a procedural brushed metal / fiber-post weave CanvasTexture.
 */
export function createPostTexture(
  kind: 'metal' | 'fiber' | 'threaded',
  maxAnisotropy = 4
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    if (kind === 'fiber') {
      ctx.fillStyle = '#e7e2d4';
      ctx.fillRect(0, 0, 256, 256);
      ctx.strokeStyle = '#b9b09a';
      ctx.lineWidth = 2;
      for (let i = -256; i < 512; i += 12) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i + 256, 256);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(i + 256, 0);
        ctx.lineTo(i, 256);
        ctx.stroke();
      }
    } else if (kind === 'threaded') {
      ctx.fillStyle = '#bfc6d1';
      ctx.fillRect(0, 0, 256, 256);
      for (let y = 0; y < 256; y += 16) {
        ctx.fillStyle = '#737d8c';
        ctx.fillRect(0, y, 256, 6);
        ctx.fillStyle = '#eceff5';
        ctx.fillRect(0, y + 6, 256, 4);
      }
    } else {
      ctx.fillStyle = '#cbd2dc';
      ctx.fillRect(0, 0, 256, 256);
      ctx.strokeStyle = '#9aa4b2';
      for (let y = 0; y < 256; y += 3) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(256, y);
        ctx.stroke();
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}

/**
 * Builds a single-rooted tooth root LatheGeometry (cutaway optional via phiLength).
 */
export function createRootLatheGeometry(phiLength = Math.PI * 2): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.05, -2.0),
    new THREE.Vector2(0.14, -1.85),
    new THREE.Vector2(0.28, -1.4),
    new THREE.Vector2(0.42, -0.7),
    new THREE.Vector2(0.55, 0.0),
    new THREE.Vector2(0.62, 0.38),
    new THREE.Vector2(0.58, 0.52),
  ];
  return new THREE.LatheGeometry(pts, 40, 0, phiLength);
}

/**
 * Builds an anatomical crown LatheGeometry for premolar/incisor specimens.
 */
export function createCrownLatheGeometry(phiLength = Math.PI * 2): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.62, 0.36),
    new THREE.Vector2(0.78, 0.55),
    new THREE.Vector2(0.84, 0.95),
    new THREE.Vector2(0.75, 1.38),
    new THREE.Vector2(0.55, 1.6),
    new THREE.Vector2(0.22, 1.66),
    new THREE.Vector2(0.0, 1.62),
  ];
  return new THREE.LatheGeometry(pts, 40, 0, phiLength);
}
