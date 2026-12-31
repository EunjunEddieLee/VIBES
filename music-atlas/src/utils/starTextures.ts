import * as THREE from 'three';

function createRadialGlowTexture(
  stops: Array<[number, string]>,
  size = 256
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const center = size / 2;
    const gradient = ctx.createRadialGradient(center, center, 0, center, center, center);
    for (const [offset, color] of stops) {
      gradient.addColorStop(offset, color);
    }
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

function createStarGlintTexture(colorRgb: string, size = 256): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const center = size / 2;
    ctx.clearRect(0, 0, size, size);

    // Delicate 4-point astronomical diffraction spikes
    const drawSpike = (angle: number, length: number, width: number) => {
      ctx.save();
      ctx.translate(center, center);
      ctx.rotate(angle);

      const grad = ctx.createLinearGradient(-length, 0, length, 0);
      grad.addColorStop(0, `rgba(${colorRgb}, 0)`);
      grad.addColorStop(0.42, `rgba(${colorRgb}, 0.22)`);
      grad.addColorStop(0.5, `rgba(255, 255, 255, 0.85)`);
      grad.addColorStop(0.58, `rgba(${colorRgb}, 0.22)`);
      grad.addColorStop(1, `rgba(${colorRgb}, 0)`);

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(0, 0, length, width, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    drawSpike(0, size * 0.46, size * 0.012);
    drawSpike(Math.PI / 2, size * 0.46, size * 0.012);
    drawSpike(Math.PI / 4, size * 0.22, size * 0.008);
    drawSpike(-Math.PI / 4, size * 0.22, size * 0.008);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

export interface StarTextureSet {
  jpopGlow: THREE.CanvasTexture;
  kbandGlow: THREE.CanvasTexture;
  jpopGlint: THREE.CanvasTexture;
  kbandGlint: THREE.CanvasTexture;
  dustDot: THREE.CanvasTexture;
}

let cachedTextures: StarTextureSet | null = null;

export function getStarTextures(): StarTextureSet {
  if (cachedTextures) return cachedTextures;

  // J-Pop: cool blue-white starlight (#93c5fd core / #3b82f6 halo)
  const jpopGlow = createRadialGlowTexture([
    [0.0, 'rgba(240, 249, 255, 1.0)'],
    [0.14, 'rgba(147, 197, 253, 0.92)'],
    [0.34, 'rgba(59, 130, 246, 0.45)'],
    [0.62, 'rgba(59, 130, 246, 0.14)'],
    [1.0, 'rgba(59, 130, 246, 0.0)'],
  ]);

  // Korean Band: warm amber & rose-gold starlight (#fde68a core / #f59e0b & #fb7185 halo)
  const kbandGlow = createRadialGlowTexture([
    [0.0, 'rgba(255, 251, 235, 1.0)'],
    [0.14, 'rgba(253, 230, 138, 0.92)'],
    [0.34, 'rgba(245, 158, 11, 0.44)'],
    [0.58, 'rgba(251, 113, 133, 0.16)'],
    [1.0, 'rgba(251, 113, 133, 0.0)'],
  ]);

  const jpopGlint = createStarGlintTexture('147, 197, 253');
  const kbandGlint = createStarGlintTexture('253, 230, 138');

  const dustDot = createRadialGlowTexture(
    [
      [0.0, 'rgba(255, 255, 255, 0.95)'],
      [0.35, 'rgba(226, 232, 240, 0.55)'],
      [0.75, 'rgba(148, 163, 184, 0.12)'],
      [1.0, 'rgba(148, 163, 184, 0.0)'],
    ],
    64
  );

  cachedTextures = {
    jpopGlow,
    kbandGlow,
    jpopGlint,
    kbandGlint,
    dustDot,
  };

  return cachedTextures;
}
