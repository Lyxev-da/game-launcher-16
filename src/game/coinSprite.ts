// @ts-nocheck -- imported game code written for looser compiler settings
// 16x16 hand-shaded gold coin: dark rim outline, a thick 3D edge underneath,
// a bevelled rim, an engraved groove, and a stamped "$" in the middle.

export const COIN_SIZE = 16;

type RGB = readonly [number, number, number];

const OUT: RGB = [58, 32, 10];
const EDGE_L: RGB = [190, 120, 24];
const EDGE_D: RGB = [132, 78, 14];
const RIM_HI: RGB = [255, 232, 128];
const RIM: RGB = [246, 194, 58];
const RIM_SH: RGB = [208, 142, 30];
const GROOVE: RGB = [170, 106, 18];
const FIELD: RGB = [240, 178, 42];
const FIELD_HI: RGB = [250, 204, 74];
const STAMP: RGB = [150, 88, 14];
const STAMP_LIT: RGB = [255, 238, 156];
const GLINT: RGB = [255, 253, 230];

// Engraved dollar sign, 5x7, sits inside the field.
const DOLLAR: readonly string[] = [
  '..#..',
  '.####',
  '#.#..',
  '.###.',
  '..#.#',
  '####.',
  '..#..',
];

let cache: (RGB | null)[][] | null = null;

export function getCoinPixels(): (RGB | null)[][] {
  if (cache) return cache;
  const R = 7.3;
  const fx = 8;
  const fy = 7.4;
  const ey = 8.8;
  const grid: (RGB | null)[][] = [];

  for (let y = 0; y < COIN_SIZE; y++) {
    const row: (RGB | null)[] = [];
    for (let x = 0; x < COIN_SIZE; x++) {
      const px = x + 0.5;
      const py = y + 0.5;
      const dFace = Math.hypot(px - fx, py - fy);
      const dEdge = Math.hypot(px - fx, py - ey);
      if (dFace > R && dEdge > R) {
        row.push(null);
        continue;
      }
      if (dFace > R - 1 && dEdge > R - 1) {
        row.push(OUT);
        continue;
      }
      if (dFace > R - 1) {
        row.push(px < fx ? EDGE_L : EDGE_D);
        continue;
      }
      const lit = -((px - fx) / R) * 0.55 - ((py - fy) / R) * 0.85;
      if (dFace > R - 2.6) {
        row.push(lit > 0.35 ? RIM_HI : lit < -0.35 ? RIM_SH : RIM);
        continue;
      }
      if (dFace > R - 3.4) {
        row.push(GROOVE);
        continue;
      }
      row.push(lit > 0.45 ? FIELD_HI : FIELD);
    }
    grid.push(row);
  }

  // Stamp: dark engraved strokes with a lit lower-right lip so it reads as pressed in.
  const sx = 6;
  const sy = 4;
  DOLLAR.forEach((line, r) => {
    [...line].forEach((ch, c) => {
      if (ch !== '#') return;
      const lx = sx + c + 1;
      const ly = sy + r + 1;
      const below = DOLLAR[r + 1]?.[c + 1] === '#';
      if (!below && grid[ly]?.[lx] && grid[ly][lx] !== OUT && grid[ly][lx] !== GROOVE) {
        grid[ly][lx] = STAMP_LIT;
      }
    });
  });
  DOLLAR.forEach((line, r) => {
    [...line].forEach((ch, c) => {
      if (ch === '#') grid[sy + r][sx + c] = STAMP;
    });
  });

  for (const [x, y] of [[4, 3], [3, 4], [5, 2]] as const) {
    if (grid[y][x] && grid[y][x] !== OUT) grid[y][x] = GLINT;
  }

  cache = grid;
  return grid;
}

/** Draws the coin with each sprite pixel as a `px`-sized square at (x, y). */
export function drawCoin(ctx: CanvasRenderingContext2D, x: number, y: number, px: number): void {
  const grid = getCoinPixels();
  for (let gy = 0; gy < COIN_SIZE; gy++) {
    for (let gx = 0; gx < COIN_SIZE; gx++) {
      const rgb = grid[gy][gx];
      if (!rgb) continue;
      ctx.fillStyle = `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
      ctx.fillRect(x + gx * px, y + gy * px, px, px);
    }
  }
}
