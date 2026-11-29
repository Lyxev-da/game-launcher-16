// @ts-nocheck -- imported game code written for looser compiler settings
// Pixel-art display stage for the shop's featured item: a glowing sunburst wall, red velvet
// curtains with gold tie-backs, a scalloped valance with marquee bulbs, a wooden stage floor
// and a marble pedestal that the booster pack floats above.

export const STAGE_W = 100;
export const STAGE_H = 116;

type RGB = readonly [number, number, number];

const INK: RGB = [12, 18, 36];
const GLOW: readonly RGB[] = [
  [30, 20, 58],
  [44, 30, 82],
  [62, 42, 108],
  [88, 58, 136],
  [128, 84, 160],
  [186, 122, 160],
  [240, 180, 140],
  [255, 232, 170],
];
const CURTAIN: readonly RGB[] = [
  [84, 10, 30],
  [128, 18, 42],
  [176, 30, 56],
  [214, 52, 74],
  [244, 104, 116],
];
const GOLD: readonly RGB[] = [
  [150, 96, 20],
  [210, 150, 36],
  [250, 206, 80],
  [255, 240, 170],
];
const WOOD: readonly RGB[] = [
  [92, 54, 28],
  [128, 78, 40],
  [164, 104, 56],
  [200, 140, 80],
  [232, 182, 116],
];
const STONE: readonly RGB[] = [
  [132, 134, 160],
  [178, 182, 204],
  [222, 226, 240],
  [255, 255, 255],
];
const BAYER4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

const CX = STAGE_W / 2;
const GLOW_Y = 52;
const FLOOR_Y = 94;
const PED_TOP = 98;
const PED_BOTTOM = 107;
const PED_RX = 27;
const PED_RY = 4.6;
const SCALLOP = 10;
const TIE_Y = 60;
const CURTAIN_END = 106;

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

function emptyMask(): boolean[][] {
  return Array.from({ length: STAGE_H }, () => Array<boolean>(STAGE_W).fill(false));
}

/** Darkens the rim of a shape so it reads with the same ink outline as the rest of the game. */
function outline(grid: RGB[][], mask: boolean[][]): void {
  for (let y = 0; y < STAGE_H; y++) {
    for (let x = 0; x < STAGE_W; x++) {
      if (!mask[y][x]) continue;
      const edge =
        (x > 0 && !mask[y][x - 1]) ||
        (x < STAGE_W - 1 && !mask[y][x + 1]) ||
        (y > 0 && !mask[y - 1][x]) ||
        (y < STAGE_H - 1 && !mask[y + 1][x]);
      if (edge) grid[y][x] = INK;
    }
  }
}

function curtainWidth(y: number): number {
  if (y < TIE_Y - 4) return 15 + Math.sin(y * 0.24) * 1.4;
  if (y < TIE_Y) return 15 - (y - (TIE_Y - 4)) * 1.75;
  if (y < TIE_Y + 4) return 8;
  return Math.min(17, 8.5 + (y - (TIE_Y + 4)) * 0.28) + Math.sin(y * 0.3) * 0.7;
}

function buildStage(): RGB[][] {
  const g: RGB[][] = Array.from({ length: STAGE_H }, () => Array<RGB>(STAGE_W).fill(GLOW[0]));

  // Back wall: dithered sunburst glowing out from behind the featured pack.
  for (let y = 0; y < FLOOR_Y; y++) {
    for (let x = 0; x < STAGE_W; x++) {
      const dx = x + 0.5 - CX;
      const dy = (y + 0.5 - GLOW_Y) * 0.92;
      const d = Math.hypot(dx, dy);
      const ray = Math.floor(((Math.atan2(dy, dx) + Math.PI) / (Math.PI * 2)) * 24) % 2 === 0;
      const glow = clamp(1 - d / 72, 0, 1);
      let v = glow ** 1.15 * 6.6 + (ray ? glow * 1.6 + 0.4 : 0);
      v += (BAYER4[y & 3][x & 3] / 16 - 0.5) * 0.95;
      let idx = clamp(Math.round(v), 0, 7);
      // Tiny wallpaper studs in the dark corners.
      if (idx <= 1 && (x + ((y >> 3) & 1) * 6) % 12 === 2 && y % 8 === 3) idx += 2;
      g[y][x] = GLOW[idx];
    }
  }
  for (let x = 0; x < STAGE_W; x++) {
    g[FLOOR_Y - 2][x] = [78, 52, 122];
    g[FLOOR_Y - 1][x] = [22, 14, 40];
  }

  // Stage floor: planks widening toward the viewer, with a warm pool of light.
  for (let y = FLOOR_Y; y < STAGE_H; y++) {
    for (let x = 0; x < STAGE_W; x++) {
      const step = 24 / (y - (FLOOR_Y - 18)) / 8;
      const u = (x + 0.5 - CX) * step + 50;
      const plank = Math.floor(u);
      let tone = plank % 2 === 0 ? 2 : 1;
      const pool = ((x + 0.5 - CX) / 40) ** 2 + ((y + 0.5 - (FLOOR_Y + 9)) / 9) ** 2;
      if (pool < 1 - (BAYER4[y & 3][x & 3] / 16) * 0.4) tone += 1;
      if (u - plank < step) tone = Math.max(0, tone - 2);
      if (y === FLOOR_Y) tone = 4;
      else if (y === FLOOR_Y + 1) tone = Math.min(4, tone + 1);
      if (y === STAGE_H - 3) tone = 3;
      if (y >= STAGE_H - 2) tone = 0;
      g[y][x] = WOOD[tone];
    }
  }

  // Soft contact shadow under the pedestal.
  for (let y = FLOOR_Y; y < STAGE_H - 2; y++) {
    for (let x = 0; x < STAGE_W; x++) {
      if (((x + 0.5 - CX) / (PED_RX + 5)) ** 2 + ((y + 0.5 - (PED_BOTTOM + 2)) / 4.2) ** 2 <= 1) g[y][x] = [74, 42, 22];
    }
  }

  // Marble pedestal with a gold band.
  const ped = emptyMask();
  for (let y = 0; y < STAGE_H; y++) {
    for (let x = 0; x < STAGE_W; x++) {
      const nx = (x + 0.5 - CX) / PED_RX;
      if (Math.abs(nx) > 1) continue;
      const arc = PED_RY * Math.sqrt(1 - nx * nx);
      const py = y + 0.5;
      const inTop = Math.abs(py - PED_TOP) <= arc;
      const inSide = py > PED_TOP && py <= PED_BOTTOM + arc;
      if (!inTop && !inSide) continue;
      ped[y][x] = true;
      if (inTop) {
        const lit = -(nx * 0.55 + ((py - PED_TOP) / PED_RY) * 0.85);
        g[y][x] = lit > 0.4 ? STONE[3] : lit > -0.35 ? STONE[2] : STONE[1];
        // Shadow cast by the floating pack.
        if (((x + 0.5 - CX) / 17) ** 2 + ((py - PED_TOP) / 2.5) ** 2 <= 1) g[y][x] = [150, 152, 180];
      } else {
        const below = py - (PED_TOP + arc);
        if (below < 1) g[y][x] = STONE[3];
        else if (below >= 2 && below < 4.2) g[y][x] = nx < -0.45 ? GOLD[3] : nx < 0.35 ? GOLD[2] : GOLD[1];
        else g[y][x] = nx < -0.6 ? STONE[1] : nx < -0.05 ? STONE[2] : nx < 0.5 ? STONE[1] : STONE[0];
      }
    }
  }
  outline(g, ped);

  // Velvet curtains, gathered by gold tie-backs, mirrored left and right.
  const cur = emptyMask();
  for (let y = 6; y <= CURTAIN_END; y++) {
    const w = curtainWidth(y);
    for (let x = 0; x < w; x++) {
      const s = Math.sin((x / w) * 10 + 0.6);
      let color: RGB = CURTAIN[s > 0.72 ? 4 : s > 0.2 ? 3 : s > -0.35 ? 2 : s > -0.8 ? 1 : 0];
      if (y >= CURTAIN_END - 1) color = y === CURTAIN_END - 1 ? GOLD[2] : GOLD[0];
      if (y >= TIE_Y && y <= TIE_Y + 3) color = y === TIE_Y ? GOLD[3] : y === TIE_Y + 3 ? GOLD[0] : GOLD[2];
      for (const cx of [x, STAGE_W - 1 - x]) {
        g[y][cx] = color;
        cur[y][cx] = true;
      }
    }
  }
  outline(g, cur);
  // Tassels hanging from each tie-back.
  for (let y = TIE_Y + 4; y <= TIE_Y + 9; y++) {
    const lit = y === TIE_Y + 4 ? GOLD[3] : y === TIE_Y + 9 ? GOLD[0] : GOLD[2];
    const shade = y === TIE_Y + 9 ? GOLD[0] : GOLD[1];
    g[y][5] = lit;
    g[y][6] = shade;
    g[y][STAGE_W - 6] = lit;
    g[y][STAGE_W - 7] = shade;
  }

  // Scalloped valance on a gold rod across the top.
  for (let x = 0; x < STAGE_W; x++) {
    const uc = ((x % SCALLOP) + 0.5) / SCALLOP;
    const bottom = 7 + Math.round(3.6 * Math.sin(Math.PI * uc));
    for (let y = 0; y <= bottom; y++) {
      let tone = uc < 0.18 ? 1 : uc < 0.42 ? 3 : uc < 0.58 ? 4 : uc < 0.82 ? 2 : 1;
      if (y <= 3) tone = Math.max(0, tone - 1);
      g[y][x] = CURTAIN[tone];
    }
    g[bottom][x] = uc > 0.38 && uc < 0.62 ? GOLD[3] : GOLD[2];
    g[bottom + 1][x] = INK;
    g[0][x] = GOLD[2];
    g[1][x] = GOLD[0];
  }

  return g;
}

let staticStage: HTMLCanvasElement | null = null;

function getStaticStage(): HTMLCanvasElement {
  if (staticStage) return staticStage;
  const canvas = document.createElement('canvas');
  canvas.width = STAGE_W;
  canvas.height = STAGE_H;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const img = ctx.createImageData(STAGE_W, STAGE_H);
    const grid = buildStage();
    for (let y = 0; y < STAGE_H; y++) {
      for (let x = 0; x < STAGE_W; x++) {
        const i = (y * STAGE_W + x) * 4;
        const c = grid[y][x];
        img.data[i] = c[0];
        img.data[i + 1] = c[1];
        img.data[i + 2] = c[2];
        img.data[i + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  staticStage = canvas;
  return canvas;
}

/** Draws the stage plus its blinking marquee bulbs for animation step `frame`. */
export function drawShopStage(ctx: CanvasRenderingContext2D, frame: number): void {
  ctx.clearRect(0, 0, STAGE_W, STAGE_H);
  ctx.drawImage(getStaticStage(), 0, 0);
  for (let k = 1; k < STAGE_W / SCALLOP; k++) {
    const x = k * SCALLOP - 1;
    const lit = (k + Math.floor(frame / 3)) % 2 === 0;
    if (lit) {
      ctx.fillStyle = 'rgba(255, 236, 150, 0.4)';
      ctx.fillRect(x - 1, 8, 4, 4);
      ctx.fillStyle = 'rgb(255, 252, 214)';
    } else {
      ctx.fillStyle = 'rgb(168, 112, 36)';
    }
    ctx.fillRect(x, 9, 2, 2);
  }
}

const SPARKLES: readonly (readonly [number, number, number])[] = [
  [20, 26, 0],
  [79, 22, 5],
  [29, 80, 9],
  [72, 76, 2],
  [50, 13, 12],
  [83, 50, 7],
  [17, 52, 14],
  [68, 32, 4],
  [33, 38, 11],
  [22, 70, 16],
  [78, 64, 18],
];

/** Foreground twinkles drawn over the pack so the foil glints. */
export function drawShopSparkles(ctx: CanvasRenderingContext2D, frame: number): void {
  ctx.clearRect(0, 0, STAGE_W, STAGE_H);
  for (const [x, y, phase] of SPARKLES) {
    const t = (frame + phase * 2) % 20;
    const size = t === 0 || t === 4 ? 1 : t === 1 || t === 3 ? 2 : t === 2 ? 3 : 0;
    if (!size) continue;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x, y, 1, 1);
    if (size >= 2) {
      ctx.fillStyle = '#fff6c8';
      ctx.fillRect(x - 1, y, 1, 1);
      ctx.fillRect(x + 1, y, 1, 1);
      ctx.fillRect(x, y - 1, 1, 1);
      ctx.fillRect(x, y + 1, 1, 1);
    }
    if (size >= 3) {
      ctx.fillStyle = '#ffe58a';
      ctx.fillRect(x - 2, y, 1, 1);
      ctx.fillRect(x + 2, y, 1, 1);
      ctx.fillRect(x, y - 2, 1, 1);
      ctx.fillRect(x, y + 2, 1, 1);
    }
  }
}
