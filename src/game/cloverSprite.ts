// @ts-nocheck -- imported game code written for looser compiler settings
// 16x16 shaded four-leaf clover, shared by the luck counter and the Lucky Clover card.
export const CLOVER_SIZE = 16;

type RGB = readonly [number, number, number];

const OUT: RGB = [14, 46, 26];
const DARK: RGB = [32, 104, 50];
const MID: RGB = [56, 154, 70];
const LIGHT: RGB = [108, 202, 98];
const HIGH: RGB = [190, 242, 150];
const GLINT: RGB = [246, 255, 230];
const VEIN: RGB = [40, 122, 56];
const STEM: RGB = [44, 112, 46];
const STEM_LIT: RGB = [92, 168, 70];

let cache: (RGB | null)[][] | null = null;

// One heart-shaped leaf pointing down at the clover's center; rotated four times.
// O = outline, f = leaf fill (shaded later from global light), v = center vein.
const LEAF: readonly string[] = [
  '.OOO..OOO.',
  'OfffOOfffO',
  'OffffvfffO',
  'OffffvfffO',
  '.Offfvff O'.replace(' ', 'O'),
  '..OffvfO..',
  '...OfvO...',
  '....OO....',
];

type Cell = { kind: 'O' | 'f' | 'v'; leaf: number };

export function getCloverPixels(): (RGB | null)[][] {
  if (cache) return cache;
  const cells: (Cell | null)[][] = Array.from({ length: CLOVER_SIZE }, () => Array(CLOVER_SIZE).fill(null));
  const rot = (x: number, y: number, k: number): [number, number] => {
    let gx = x;
    let gy = y;
    for (let i = 0; i < k; i++) [gx, gy] = [15 - gy, gx];
    return [gx, gy];
  };

  for (let k = 0; k < 4; k++) {
    LEAF.forEach((row, ty) => {
      [...row].forEach((ch, tx) => {
        if (ch === '.') return;
        const [gx, gy] = rot(3 + tx, ty, k);
        const prev = cells[gy][gx];
        // Fill beats outline so neighbouring leaves share one clean seam.
        if (prev && prev.kind !== 'O' && ch === 'O') return;
        cells[gy][gx] = { kind: ch as Cell['kind'], leaf: k };
      });
    });
  }

  // Leaf centres in grid space, used for per-leaf dome shading under one top-left light.
  const centres = [0, 1, 2, 3].map((k) => rot(7.5, 3.6, k));
  const grid: (RGB | null)[][] = cells.map((row, y) =>
    row.map((cell, x) => {
      if (!cell) return null;
      if (cell.kind === 'O') return OUT;
      if (cell.kind === 'v') return VEIN;
      const [cx, cy] = centres[cell.leaf];
      const lit = -(((x + 0.5 - cx) / 3.4) * 0.62 + ((y + 0.5 - cy) / 3.4) * 0.78);
      if (lit > 0.5) return HIGH;
      if (lit > 0.08) return LIGHT;
      if (lit > -0.45) return MID;
      return DARK;
    })
  );

  // Dark knot where the leaves meet.
  for (const [x, y] of [[7, 7], [8, 7], [7, 8], [8, 8]] as const) grid[y][x] = DARK;

  // Little stem curling out between the right and bottom leaves.
  const stem: [number, number, RGB][] = [
    [13, 13, STEM_LIT],
    [14, 14, STEM],
    [14, 15, STEM],
  ];
  for (const [x, y, c] of stem) {
    grid[y][x] = c;
    for (const [nx, ny] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]] as const) {
      if (nx >= 0 && ny >= 0 && nx < CLOVER_SIZE && ny < CLOVER_SIZE && !grid[ny][nx]) grid[ny][nx] = OUT;
    }
  }

  // Specular glints on the top and left leaves.
  for (const [x, y] of [[5, 2], [9, 2], [2, 5], [2, 9]] as const) {
    if (grid[y][x] && grid[y][x] !== OUT) grid[y][x] = GLINT;
  }

  cache = grid;
  return grid;
}

export function drawClover(ctx: CanvasRenderingContext2D, x: number, y: number, px: number): void {
  const grid = getCloverPixels();
  for (let gy = 0; gy < CLOVER_SIZE; gy++) {
    for (let gx = 0; gx < CLOVER_SIZE; gx++) {
      const c = grid[gy][gx];
      if (!c) continue;
      ctx.fillStyle = `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
      ctx.fillRect(x + gx * px, y + gy * px, px, px);
    }
  }
}
