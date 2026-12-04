import * as THREE from 'three';

/**
 * Generates procedural CanvasTextures in memory with proper color space and anisotropy
 * so there are zero external 404 image dependencies in 3D sandboxes.
 */
export function createBoneTrabecularTexture(baseHex = '#E9DFCA', fleckHex = '#D2C3A3'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 256, 256);

    // Subtle organic trabecular grain
    for (let i = 0; i < 650; i++) {
      const x = ((i * 73) % 256);
      const y = ((i * 137) % 256);
      const r = 1 + (i % 3);
      ctx.fillStyle = i % 2 === 0 ? fleckHex : 'rgba(255,255,255,0.22)';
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

export function createSoftTissueTexture(baseHex = '#DF8B8B', veinHex = '#C6666D'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 256, 256);

    ctx.strokeStyle = veinHex;
    ctx.lineWidth = 1.4;
    ctx.globalAlpha = 0.25;
    for (let i = 0; i < 18; i++) {
      ctx.beginPath();
      const y0 = (i * 17) % 256;
      ctx.moveTo(0, y0);
      ctx.bezierCurveTo(85, y0 + ((i % 3) - 1) * 22, 170, y0 - ((i % 3) - 1) * 18, 256, (y0 + 12) % 256);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export function createGroundGlassTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#D7CFBC';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 2400; i++) {
      const x = (i * 53 + (i % 17) * 7) % 256;
      const y = (i * 97 + (i % 13) * 11) % 256;
      ctx.fillStyle = i % 3 === 0 ? 'rgba(255,255,255,0.45)' : 'rgba(130,118,96,0.35)';
      ctx.fillRect(x, y, 2, 2);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}
