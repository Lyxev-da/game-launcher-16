// @ts-nocheck -- imported game code written for looser compiler settings
export const BUTTON_W = 20;
export const BUTTON_H = 24;

type RGB = readonly [number, number, number];

const PALETTE: Record<string, RGB> = {
  O: [12, 18, 36],     // Crisp dark outline matching pack & cards
  S: [208, 66, 56],    // Sunlit left spine ridge highlight
  s: [164, 38, 34],    // Mid shaded spine
  D: [96, 20, 24],     // Vertical spine hinge crease
  L: [224, 78, 64],    // Sunlit top-left cover bevel
  R: [188, 46, 40],    // Rich crimson hardcover leather
  r: [148, 30, 30],    // Shaded right/bottom hardcover edge
  E: [120, 24, 26],    // Embossed inner border groove
  e: [210, 66, 56],    // Subtle lit edge inside embossed border
  P: [248, 238, 206],  // Bright cream pages
  p: [226, 208, 168],  // Warm tan lower page block
  d: [182, 160, 120],  // Cast shadow under front cover overhang
  B: [138, 28, 30],    // Bottom back-cover leather lip
  b: [86, 18, 22],     // Deep shadowed back-cover & spine heel
};

// 20x24 pixel-art red hardcover book icon:
// - Rounded/chamfered top corners & vertical left spine ridge
// - Chamfered embossed inner frame on front cover
// - Recessed cream page block under overhanging front cover
// - Dark crimson back-cover lip underneath
const BOOK_ART: readonly string[] = [
  '..OOOOOOOOOOOOOOOO..',
  '.OSSDLLLLLLLLLLLLrO.',
  'OSSDLRRRRRRRRRRRRRrO',
  'OSSDLRRREEEEEEEERRrO',
  'OSSDLRREeRRRRRReERrO',
  'OSSDLREReRRRRRRReRrO',
  'OSSDLREReRRRRRRReRrO',
  'OSSDLREReRRRRRRReRrO',
  'OSSDLREReRRRRRRReRrO',
  'OSSDLREReRRRRRRReRrO',
  'OSSDLREReRRRRRRReRrO',
  'OSSDLREReRRRRRRReRrO',
  'OSSDLREReRRRRRRReRrO',
  'OSSDLRREeRRRRRReERrO',
  'OSSDLRRREEEEEEEERRrO',
  'OSSDLRRRRRRRRRRRRRrO',
  'OSSDrrrrrrrrrrrrrrrO',
  'OSSDOOOOOOOOOOOOOOOO',
  'OSSDODddddddddddddO.',
  'OssDOPPPPPPPPPPPPPO.',
  'OssDOpppppppppppppO.',
  '.OsbOOOOOOOOOOOOOOOO',
  '.ObbBBBBBBBBBBBBBBbO',
  '..OOOOOOOOOOOOOOOOO.',
];

export function drawBinderButton(ctx: CanvasRenderingContext2D): void {
  const img = ctx.createImageData(BUTTON_W, BUTTON_H);
  const data = img.data;

  for (let y = 0; y < BUTTON_H; y++) {
    const row = BOOK_ART[y];
    for (let x = 0; x < BUTTON_W; x++) {
      const ch = row[x];
      const rgb = PALETTE[ch];
      if (!rgb) continue;
      const idx = (y * BUTTON_W + x) * 4;
      data[idx] = rgb[0];
      data[idx + 1] = rgb[1];
      data[idx + 2] = rgb[2];
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
}
