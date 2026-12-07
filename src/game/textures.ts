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
  sandRoadTexture: THREE.CanvasTexture;
  sandTerrainTexture: THREE.CanvasTexture;
  grassTerrainTexture: THREE.CanvasTexture;
  cobbleRoadTexture: THREE.CanvasTexture;
  whiteMarbleTexture: THREE.CanvasTexture;
  darkMarbleTexture: THREE.CanvasTexture;
  lapisVaultTexture: THREE.CanvasTexture;
  terracottaTexture: THREE.CanvasTexture;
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

      fCtx.strokeStyle = dark ? 'rgba(92,76,58,0.14)' : 'rgba(130,110,85,0.12)';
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

      fCtx.strokeStyle = 'rgba(255, 250, 240, 0.28)';
      fCtx.lineWidth = 2;
      fCtx.strokeRect(x * tile + 2, y * tile + 2, tile - 4, tile - 4);

      fCtx.strokeStyle = 'rgba(85, 68, 52, 0.25)';
      fCtx.lineWidth = 2;
      fCtx.strokeRect(x * tile, y * tile, tile, tile);
    }
  }
  const floorTexture = configureColorTexture(floorCanvas, maxAniso, 3, 4);

  // 2. Crimson velvet aisle runner carpet with gold trim
  const [carpetCanvas, cCtx] = makeCanvas(256, 512);
  cCtx.fillStyle = '#78141c';
  cCtx.fillRect(0, 0, 256, 512);
  cCtx.fillStyle = 'rgba(0,0,0,0.12)';
  for (let y = 0; y < 512; y += 8) {
    cCtx.fillRect(0, y, 256, 2);
  }
  cCtx.fillStyle = '#d4a33b';
  cCtx.fillRect(10, 0, 10, 512);
  cCtx.fillRect(236, 0, 10, 512);
  cCtx.fillStyle = '#f3d279';
  cCtx.fillRect(24, 0, 3, 512);
  cCtx.fillRect(229, 0, 3, 512);
  cCtx.strokeStyle = 'rgba(235, 195, 102, 0.45)';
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
  for (let i = 0; i < 110; i++) {
    const y = (i / 110) * 256;
    oCtx.strokeStyle = i % 2 === 0 ? 'rgba(36, 18, 9, 0.28)' : 'rgba(142, 92, 50, 0.18)';
    oCtx.lineWidth = 1 + (i % 3);
    oCtx.beginPath();
    oCtx.moveTo(0, y);
    oCtx.bezierCurveTo(
      85,
      y + Math.sin(i * 1.3) * 5,
      170,
      y - Math.cos(i * 0.9) * 5,
      256,
      y,
    );
    oCtx.stroke();
  }
  const oakTexture = configureColorTexture(oakCanvas, maxAniso, 1, 1);

  // 4. Warm seminary limestone ashlar wall texture
  const [stoneCanvas, sCtx] = makeCanvas(512, 512);
  sCtx.fillStyle = '#c5b79f';
  sCtx.fillRect(0, 0, 512, 512);
  const rows = 8;
  const rowH = 512 / rows;
  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * 64;
    for (let c = -1; c < 5; c++) {
      const shade = 206 + Math.floor((Math.sin(r * 7 + c * 13) * 0.5 + 0.5) * 22);
      sCtx.fillStyle = `rgb(${shade}, ${shade - 12}, ${shade - 32})`;
      sCtx.fillRect(c * 128 + offset + 3, r * rowH + 3, 122, rowH - 6);
      sCtx.strokeStyle = 'rgba(255, 248, 232, 0.22)';
      sCtx.lineWidth = 2;
      sCtx.strokeRect(c * 128 + offset + 4, r * rowH + 4, 120, rowH - 8);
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
  bCtx.fillStyle = '#e5bd5a';
  bCtx.fillRect(120, 74, 16, 108);
  bCtx.fillRect(92, 104, 72, 16);
  const bookCoverTexture = configureColorTexture(bookCanvas, maxAniso, 1, 1);

  // 7. Radial soft contact shadow texture
  const [shadowCanvas, shCtx] = makeCanvas(128, 128);
  const shGrad = shCtx.createRadialGradient(64, 64, 8, 64, 64, 60);
  shGrad.addColorStop(0, 'rgba(18, 12, 8, 0.58)');
  shGrad.addColorStop(0.6, 'rgba(18, 12, 8, 0.25)');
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

  lCtx.strokeStyle = '#f59e0b';
  lCtx.lineWidth = 4;
  lCtx.strokeRect(18, 18, 476, 92);
  lCtx.strokeStyle = 'rgba(253, 230, 138, 0.35)';
  lCtx.lineWidth = 1.5;
  lCtx.strokeRect(26, 26, 460, 76);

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

  // 9. Judean stone-and-sand road texture (Emmaus)
  const [sandRoadCanvas, srCtx] = makeCanvas(512, 512);
  srCtx.fillStyle = '#c59d67';
  srCtx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 8; y++) {
    const off = (y % 2) * 32;
    for (let x = -1; x < 9; x++) {
      const tone = 178 + Math.floor((Math.sin(x * 11 + y * 7) * 0.5 + 0.5) * 26);
      srCtx.fillStyle = `rgb(${tone + 14}, ${tone - 14}, ${tone - 56})`;
      srCtx.fillRect(x * 64 + off + 3, y * 64 + 3, 58, 58);
      srCtx.strokeStyle = 'rgba(110, 78, 42, 0.22)';
      srCtx.lineWidth = 2;
      srCtx.strokeRect(x * 64 + off + 3, y * 64 + 3, 58, 58);
    }
  }
  srCtx.fillStyle = 'rgba(138, 98, 52, 0.18)';
  srCtx.fillRect(108, 0, 42, 512);
  srCtx.fillRect(362, 0, 42, 512);
  const sandRoadTexture = configureColorTexture(sandRoadCanvas, maxAniso, 2, 3);

  // 10. Wind-rippled desert dunes texture
  const [sandTerrCanvas, stCtx] = makeCanvas(512, 512);
  stCtx.fillStyle = '#d6b07c';
  stCtx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 16) {
    stCtx.strokeStyle = y % 32 === 0 ? 'rgba(246, 224, 184, 0.28)' : 'rgba(154, 108, 58, 0.16)';
    stCtx.lineWidth = 5;
    stCtx.beginPath();
    stCtx.moveTo(0, y);
    stCtx.bezierCurveTo(170, y + 8, 340, y - 8, 512, y);
    stCtx.stroke();
  }
  const sandTerrainTexture = configureColorTexture(sandTerrCanvas, maxAniso, 6, 3);

  // 11. Mediterranean lawn & stone garden meadow texture
  const [grassCanvas, grCtx] = makeCanvas(512, 512);
  grCtx.fillStyle = '#4e7340';
  grCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 420; i++) {
    const x = (Math.sin(i * 19.7) * 0.5 + 0.5) * 512;
    const y = (Math.cos(i * 31.3) * 0.5 + 0.5) * 512;
    grCtx.fillStyle = i % 3 === 0 ? '#628a4f' : i % 3 === 1 ? '#3e5e33' : '#739a58';
    grCtx.fillRect(x, y, 4, 10);
  }
  const grassTerrainTexture = configureColorTexture(grassCanvas, maxAniso, 8, 3);

  // 12. Ancient Roman basalt cobblestone texture
  const [cobbleCanvas, cbCtx] = makeCanvas(512, 512);
  cbCtx.fillStyle = '#383431';
  cbCtx.fillRect(0, 0, 512, 512);
  for (let row = 0; row < 10; row++) {
    const off = (row % 2) * 28;
    for (let col = -1; col < 10; col++) {
      const lum = 78 + Math.floor((Math.sin(row * 13 + col * 17) * 0.5 + 0.5) * 32);
      cbCtx.fillStyle = `rgb(${lum + 4}, ${lum}, ${lum - 3})`;
      cbCtx.beginPath();
      cbCtx.roundRect(col * 56 + off + 3, row * 51 + 3, 48, 44, 8);
      cbCtx.fill();
      cbCtx.strokeStyle = 'rgba(210, 204, 196, 0.14)';
      cbCtx.lineWidth = 1.5;
      cbCtx.stroke();
    }
  }
  const cobbleRoadTexture = configureColorTexture(cobbleCanvas, maxAniso, 2, 3);

  // 13. Polished veined white Carrara marble texture
  const [whiteMarbleCanvas, wmCtx] = makeCanvas(512, 512);
  wmCtx.fillStyle = '#f1ece4';
  wmCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 16; i++) {
    wmCtx.strokeStyle = i % 4 === 0 ? 'rgba(182, 152, 92, 0.18)' : 'rgba(130, 138, 152, 0.14)';
    wmCtx.lineWidth = 1.5 + (i % 3);
    const y0 = (i / 16) * 512;
    wmCtx.beginPath();
    wmCtx.moveTo(0, y0);
    wmCtx.bezierCurveTo(160, y0 + 38, 340, y0 - 32, 512, y0 + 18);
    wmCtx.stroke();
  }
  wmCtx.strokeStyle = 'rgba(164, 152, 136, 0.22)';
  wmCtx.lineWidth = 2;
  for (let gx = 0; gx < 512; gx += 128) {
    wmCtx.strokeRect(gx, 0, 128, 512);
  }
  const whiteMarbleTexture = configureColorTexture(whiteMarbleCanvas, maxAniso, 2, 2);

  // 14. Dark Gothic slate marble with subtle gold mineral veins
  const [darkMarbleCanvas, dmCtx] = makeCanvas(512, 512);
  dmCtx.fillStyle = '#252028';
  dmCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 14; i++) {
    dmCtx.strokeStyle = i % 3 === 0 ? 'rgba(218, 174, 72, 0.18)' : 'rgba(130, 118, 150, 0.16)';
    dmCtx.lineWidth = 1.5 + (i % 2);
    const y0 = (i / 14) * 512;
    dmCtx.beginPath();
    dmCtx.moveTo(0, y0);
    dmCtx.bezierCurveTo(180, y0 - 34, 330, y0 + 28, 512, y0 - 12);
    dmCtx.stroke();
  }
  dmCtx.strokeStyle = 'rgba(212, 175, 55, 0.12)';
  dmCtx.lineWidth = 2;
  dmCtx.strokeRect(2, 2, 508, 508);
  const darkMarbleTexture = configureColorTexture(darkMarbleCanvas, maxAniso, 2, 2);

  // 15. Celestial Lapis Lazuli star-studded Marian vault texture
  const [lapisCanvas, lpCtx] = makeCanvas(512, 512);
  lpCtx.fillStyle = '#1b4586';
  lpCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 90; i++) {
    const sx = (Math.sin(i * 41.3) * 0.5 + 0.5) * 492 + 10;
    const sy = (Math.cos(i * 27.9) * 0.5 + 0.5) * 492 + 10;
    const r = i % 5 === 0 ? 4.5 : 2.2;
    lpCtx.fillStyle = i % 4 === 0 ? '#fce38a' : 'rgba(255, 244, 200, 0.72)';
    lpCtx.beginPath();
    lpCtx.arc(sx, sy, r, 0, Math.PI * 2);
    lpCtx.fill();
  }
  const lapisVaultTexture = configureColorTexture(lapisCanvas, maxAniso, 2, 2);

  // 16. Spanish / Roman terracotta roof tile texture
  const [terraCanvas, trCtx] = makeCanvas(256, 256);
  trCtx.fillStyle = '#b45a3c';
  trCtx.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 32) {
    const g = trCtx.createLinearGradient(x, 0, x + 32, 0);
    g.addColorStop(0, 'rgba(65, 22, 10, 0.35)');
    g.addColorStop(0.5, 'rgba(235, 138, 92, 0.25)');
    g.addColorStop(1, 'rgba(65, 22, 10, 0.35)');
    trCtx.fillStyle = g;
    trCtx.fillRect(x, 0, 32, 256);
  }
  for (let y = 0; y < 256; y += 48) {
    trCtx.fillStyle = 'rgba(40, 14, 6, 0.28)';
    trCtx.fillRect(0, y, 256, 4);
  }
  const terracottaTexture = configureColorTexture(terraCanvas, maxAniso, 2, 3);

  return {
    floorTexture,
    carpetTexture,
    oakTexture,
    stoneWallTexture,
    stainedGlassTexture,
    bookCoverTexture,
    contactShadowTexture,
    desidiaLabelTexture,
    sandRoadTexture,
    sandTerrainTexture,
    grassTerrainTexture,
    cobbleRoadTexture,
    whiteMarbleTexture,
    darkMarbleTexture,
    lapisVaultTexture,
    terracottaTexture,
    dispose: () => {
      floorTexture.dispose();
      carpetTexture.dispose();
      oakTexture.dispose();
      stoneWallTexture.dispose();
      stainedGlassTexture.dispose();
      bookCoverTexture.dispose();
      contactShadowTexture.dispose();
      desidiaLabelTexture.dispose();
      sandRoadTexture.dispose();
      sandTerrainTexture.dispose();
      grassTerrainTexture.dispose();
      cobbleRoadTexture.dispose();
      whiteMarbleTexture.dispose();
      darkMarbleTexture.dispose();
      lapisVaultTexture.dispose();
      terracottaTexture.dispose();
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
  const [canvas, ctx] = makeCanvas(512, 256);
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
  const w = canvas.width;
  const h = canvas.height;
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, hexToCss(topHex));
  grad.addColorStop(0.22, hexToCss(topHex));
  grad.addColorStop(0.54, hexToCss(horizonHex));
  grad.addColorStop(1, hexToCss(horizonHex));
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Check top sky luminance to scatter crisp stars in nocturnal levels or sunlit clouds in daytime
  const r = (topHex >> 16) & 0xff;
  const g = (topHex >> 8) & 0xff;
  const b = topHex & 0xff;
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

  if (lum < 0.25) {
    // Twinkling night sky stars
    for (let i = 0; i < 120; i++) {
      const sx = (Math.sin(i * 63.7) * 0.5 + 0.5) * w;
      const sy = (Math.cos(i * 19.3) * 0.5 + 0.5) * (h * 0.44);
      const rad = i % 6 === 0 ? 1.8 : 0.9;
      ctx.fillStyle = `rgba(255, 246, 210, ${0.4 + (i % 5) * 0.12})`;
      ctx.beginPath();
      ctx.arc(sx, sy, rad, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Soft atmospheric sunlit cloud wisps
    for (let i = 0; i < 14; i++) {
      const cx = ((i * 73) % w);
      const cy = h * (0.24 + (i % 4) * 0.055);
      const cw = 64 + (i % 3) * 34;
      const ch = 12 + (i % 2) * 8;
      const cGrad = ctx.createRadialGradient(cx, cy, 4, cx, cy, cw);
      cGrad.addColorStop(0, 'rgba(255, 252, 242, 0.26)');
      cGrad.addColorStop(1, 'rgba(255, 252, 242, 0)');
      ctx.fillStyle = cGrad;
      ctx.beginPath();
      ctx.ellipse(cx, cy, cw, ch, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Celestial horizon glow (placed around -Z forward azimuth on sphere UV u ≈ 0.25 or 0.75)
  const sunX = w * 0.75;
  const sunY = h * 0.44;
  const sunGrad = ctx.createRadialGradient(sunX, sunY, 3, sunX, sunY, 90);
  sunGrad.addColorStop(0, lum < 0.25 ? 'rgba(255, 224, 158, 0.55)' : 'rgba(255, 248, 224, 0.85)');
  sunGrad.addColorStop(0.3, 'rgba(255, 220, 150, 0.28)');
  sunGrad.addColorStop(1, 'rgba(255, 220, 150, 0)');
  ctx.fillStyle = sunGrad;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 90, 0, Math.PI * 2);
  ctx.fill();
}
