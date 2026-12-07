import * as THREE from 'three';

export interface ProceduralTextureSet {
  floorTexture: THREE.CanvasTexture;
  carpetTexture: THREE.CanvasTexture;
  oakTexture: THREE.CanvasTexture;
  stoneWallTexture: THREE.CanvasTexture;
  stainedGlassTexture: THREE.CanvasTexture;
  bookCoverTexture: THREE.CanvasTexture;
  contactShadowTexture: THREE.CanvasTexture;
  desidiaLabelTexture: THREE.CanvasTexture;
  dispose: () => void;
}

function makeCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not acquire 2D canvas context for procedural textures');
  }
  return [canvas, ctx];
}

function configureColorTexture(
  canvas: HTMLCanvasElement,
  maxAnisotropy: number,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.needsUpdate = true;
  return tex;
}

export function createProceduralTextures(renderer: THREE.WebGLRenderer): ProceduralTextureSet {
  const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy() || 1);

  // 1. Seminary marble & travertine checkerboard corridor floor
  const [floorCanvas, fCtx] = makeCanvas(512, 512);
  fCtx.fillStyle = '#e7dcc8';
  fCtx.fillRect(0, 0, 512, 512);
  const tile = 128;
  for (let y = 0; y < 4; y++) {
    for (let x = 0; x < 4; x++) {
      const dark = (x + y) % 2 === 1;
      fCtx.fillStyle = dark ? '#cfc0a6' : '#ede3d1';
      fCtx.fillRect(x * tile, y * tile, tile, tile);

      // Subtle marble veining
      fCtx.strokeStyle = dark ? 'rgba(92,76,58,0.12)' : 'rgba(130,110,85,0.1)';
      fCtx.lineWidth = 2;
      fCtx.beginPath();
      fCtx.moveTo(x * tile + 10, y * tile + 22);
      fCtx.bezierCurveTo(
        x * tile + 48,
        y * tile + 54,
        x * tile + 82,
        y * tile + 30,
        x * tile + 118,
        y * tile + 96,
      );
      fCtx.stroke();

      // Grout border
      fCtx.strokeStyle = 'rgba(85, 68, 52, 0.22)';
      fCtx.lineWidth = 2;
      fCtx.strokeRect(x * tile, y * tile, tile, tile);
    }
  }
  const floorTexture = configureColorTexture(floorCanvas, maxAniso, 3, 4);

  // 2. Crimson velvet aisle runner carpet with gold trim
  const [carpetCanvas, cCtx] = makeCanvas(256, 512);
  cCtx.fillStyle = '#78141c';
  cCtx.fillRect(0, 0, 256, 512);
  // Subtle weave lines
  cCtx.fillStyle = 'rgba(0,0,0,0.1)';
  for (let y = 0; y < 512; y += 8) {
    cCtx.fillRect(0, y, 256, 2);
  }
  // Gold embroidered border strips
  cCtx.fillStyle = '#d4a33b';
  cCtx.fillRect(10, 0, 10, 512);
  cCtx.fillRect(236, 0, 10, 512);
  cCtx.fillStyle = '#f3d279';
  cCtx.fillRect(24, 0, 3, 512);
  cCtx.fillRect(229, 0, 3, 512);
  // Repeated golden fleur / cross medallion motif down center
  cCtx.strokeStyle = 'rgba(235, 195, 102, 0.42)';
  cCtx.lineWidth = 4;
  for (let y = 64; y < 512; y += 128) {
    cCtx.beginPath();
    cCtx.arc(128, y, 26, 0, Math.PI * 2);
    cCtx.stroke();
    cCtx.beginPath();
    cCtx.moveTo(128, y - 16);
    cCtx.lineTo(128, y + 16);
    cCtx.moveTo(114, y - 4);
    cCtx.lineTo(142, y - 4);
    cCtx.stroke();
  }
  const carpetTexture = configureColorTexture(carpetCanvas, maxAniso, 1, 3);

  // 3. Carved dark oak wood texture for pews & wainscoting
  const [oakCanvas, oCtx] = makeCanvas(256, 256);
  oCtx.fillStyle = '#5c3820';
  oCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 90; i++) {
    const y = Math.random() * 256;
    oCtx.strokeStyle = i % 2 === 0 ? 'rgba(38, 20, 10, 0.25)' : 'rgba(130, 84, 46, 0.16)';
    oCtx.lineWidth = 1 + Math.random() * 2.5;
    oCtx.beginPath();
    oCtx.moveTo(0, y);
    oCtx.bezierCurveTo(85, y + (Math.random() - 0.5) * 10, 170, y + (Math.random() - 0.5) * 10, 256, y);
    oCtx.stroke();
  }
  const oakTexture = configureColorTexture(oakCanvas, maxAniso, 1, 1);

  // 4. Warm seminary limestone ashlar wall texture
  const [stoneCanvas, sCtx] = makeCanvas(512, 512);
  sCtx.fillStyle = '#d9ccb6';
  sCtx.fillRect(0, 0, 512, 512);
  const rows = 8;
  const rowH = 512 / rows;
  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * 64;
    for (let c = -1; c < 5; c++) {
      const shade = 208 + Math.floor((Math.sin(r * 7 + c * 13) * 0.5 + 0.5) * 20);
      sCtx.fillStyle = `rgb(${shade}, ${shade - 12}, ${shade - 32})`;
      sCtx.fillRect(c * 128 + offset + 2, r * rowH + 2, 124, rowH - 4);
    }
  }
  const stoneWallTexture = configureColorTexture(stoneCanvas, maxAniso, 2, 1);

  // 5. Stained glass lancet window texture
  const [glassCanvas, gCtx] = makeCanvas(256, 512);
  const grad = gCtx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#f4b942');
  grad.addColorStop(0.35, '#2b5ea8');
  grad.addColorStop(0.7, '#9e2636');
  grad.addColorStop(1, '#266d5a');
  gCtx.fillStyle = grad;
  gCtx.fillRect(0, 0, 256, 512);

  // Geometric leaded glass diamond panes
  gCtx.strokeStyle = '#1c1714';
  gCtx.lineWidth = 6;
  for (let y = -128; y < 640; y += 64) {
    gCtx.beginPath();
    gCtx.moveTo(0, y);
    gCtx.lineTo(256, y + 192);
    gCtx.moveTo(256, y);
    gCtx.lineTo(0, y + 192);
    gCtx.stroke();
  }
  // Upper rosette circle & cross
  gCtx.fillStyle = '#f8d26a';
  gCtx.beginPath();
  gCtx.arc(128, 128, 62, 0, Math.PI * 2);
  gCtx.fill();
  gCtx.strokeStyle = '#1c1714';
  gCtx.lineWidth = 8;
  gCtx.stroke();

  gCtx.fillStyle = '#c42b3b';
  gCtx.fillRect(118, 82, 20, 92);
  gCtx.fillRect(92, 114, 72, 18);

  const stainedGlassTexture = configureColorTexture(glassCanvas, maxAniso, 1, 1);
  stainedGlassTexture.wrapS = THREE.ClampToEdgeWrapping;
  stainedGlassTexture.wrapT = THREE.ClampToEdgeWrapping;

  // 6. Gold-embossed leather prayer book cover
  const [bookCanvas, bCtx] = makeCanvas(256, 256);
  bCtx.fillStyle = '#6a1720';
  bCtx.fillRect(0, 0, 256, 256);
  bCtx.strokeStyle = '#d9ac4b';
  bCtx.lineWidth = 8;
  bCtx.strokeRect(18, 18, 220, 220);
  bCtx.lineWidth = 3;
  bCtx.strokeRect(30, 30, 196, 196);
  // Central gold cross
  bCtx.fillStyle = '#e5bd5a';
  bCtx.fillRect(120, 74, 16, 108);
  bCtx.fillRect(92, 104, 72, 16);
  const bookCoverTexture = configureColorTexture(bookCanvas, maxAniso, 1, 1);

  // 7. Radial soft contact shadow texture
  const [shadowCanvas, shCtx] = makeCanvas(128, 128);
  const shGrad = shCtx.createRadialGradient(64, 64, 8, 64, 64, 60);
  shGrad.addColorStop(0, 'rgba(18, 12, 8, 0.55)');
  shGrad.addColorStop(0.6, 'rgba(18, 12, 8, 0.24)');
  shGrad.addColorStop(1, 'rgba(18, 12, 8, 0)');
  shCtx.fillStyle = shGrad;
  shCtx.fillRect(0, 0, 128, 128);
  const contactShadowTexture = new THREE.CanvasTexture(shadowCanvas);
  contactShadowTexture.colorSpace = THREE.SRGBColorSpace;
  contactShadowTexture.needsUpdate = true;

  // 8. Crisp 3D floating nameplate texture for "Desidia Espiritual"
  const [labelCanvas, lCtx] = makeCanvas(512, 128);
  lCtx.clearRect(0, 0, 512, 128);

  const plateGrad = lCtx.createLinearGradient(0, 12, 0, 116);
  plateGrad.addColorStop(0, 'rgba(30, 21, 38, 0.94)');
  plateGrad.addColorStop(1, 'rgba(18, 12, 22, 0.96)');
  lCtx.fillStyle = plateGrad;
  lCtx.fillRect(18, 18, 476, 92);

  // Outer ember-amber border & inner fine hairline
  lCtx.strokeStyle = '#f59e0b';
  lCtx.lineWidth = 4;
  lCtx.strokeRect(18, 18, 476, 92);
  lCtx.strokeStyle = 'rgba(253, 230, 138, 0.35)';
  lCtx.lineWidth = 1.5;
  lCtx.strokeRect(26, 26, 460, 76);

  // Small directional pointer notch at bottom center
  lCtx.fillStyle = 'rgba(18, 12, 22, 0.96)';
  lCtx.beginPath();
  lCtx.moveTo(242, 110);
  lCtx.lineTo(256, 124);
  lCtx.lineTo(270, 110);
  lCtx.closePath();
  lCtx.fill();
  lCtx.strokeStyle = '#f59e0b';
  lCtx.lineWidth = 3;
  lCtx.beginPath();
  lCtx.moveTo(242, 110);
  lCtx.lineTo(256, 124);
  lCtx.lineTo(270, 110);
  lCtx.stroke();

  // Crisp high-contrast serif title
  lCtx.font = '700 40px Cinzel, Georgia, serif';
  lCtx.textAlign = 'center';
  lCtx.textBaseline = 'middle';
  lCtx.shadowColor = 'rgba(0, 0, 0, 0.85)';
  lCtx.shadowBlur = 8;
  lCtx.fillStyle = '#fef3c7';
  lCtx.fillText('Desidia Espiritual', 256, 65);

  const desidiaLabelTexture = configureColorTexture(labelCanvas, maxAniso, 1, 1);
  desidiaLabelTexture.wrapS = THREE.ClampToEdgeWrapping;
  desidiaLabelTexture.wrapT = THREE.ClampToEdgeWrapping;

  return {
    floorTexture,
    carpetTexture,
    oakTexture,
    stoneWallTexture,
    stainedGlassTexture,
    bookCoverTexture,
    contactShadowTexture,
    desidiaLabelTexture,
    dispose: () => {
      floorTexture.dispose();
      carpetTexture.dispose();
      oakTexture.dispose();
      stoneWallTexture.dispose();
      stainedGlassTexture.dispose();
      bookCoverTexture.dispose();
      contactShadowTexture.dispose();
      desidiaLabelTexture.dispose();
    },
  };
}

function hexToCss(hex: number): string {
  return `#${hex.toString(16).padStart(6, '0')}`;
}

export function createSkyGradientTexture(topHex: number, horizonHex: number): {
  canvas: HTMLCanvasElement;
  texture: THREE.CanvasTexture;
} {
  const [canvas, ctx] = makeCanvas(32, 256);
  paintSkyGradientCanvas(canvas, ctx, topHex, horizonHex);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.needsUpdate = true;
  return { canvas, texture };
}

export function paintSkyGradientCanvas(
  canvas: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D,
  topHex: number,
  horizonHex: number,
): void {
  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grad.addColorStop(0, hexToCss(topHex));
  grad.addColorStop(0.18, hexToCss(topHex));
  grad.addColorStop(0.52, hexToCss(horizonHex));
  grad.addColorStop(1, hexToCss(horizonHex));
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
}
