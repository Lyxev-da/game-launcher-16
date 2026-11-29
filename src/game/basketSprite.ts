// @ts-nocheck -- imported game code written for looser compiler settings
// 20x17 red shopping basket with a blue carry handle (shop button icon).
export const BASKET_W = 20;
export const BASKET_H = 17;

type RGB = readonly [number, number, number];

const ART: readonly string[] = [
  '......OOOOOOOO......',
  '.....OhhhhhhhhO.....',
  '....OhBBBBBBBBbO....',
  '....OBbOOOOOObBO....',
  '....OBbO....ObBO....',
  '.OOOOBbOOOOOObBOOOO.',
  'OPLLLBbLLLLLLbBLLLLO',
  'OLIIIBbIIIIIIbBIIIrO',
  'OLIiiBbiiiiiibBiiIrO',
  'OPLLLLLLLLLLLLLLLLrO',
  'OLRRRRRRRRRRRRRRRrrO',
  '.OLRsRRsRRsRRsRRsrO.',
  '.OLRsRRsRRsRRsRRsrO.',
  '.OLRsRRsRRsRRsRRsrO.',
  '.OLRRRRRRRRRRRRRRrO.',
  '..OrrrrrrrrrrrrrrO..',
  '...OOOOOOOOOOOOOO...',
];

const COLORS: Record<string, RGB> = {
  O: [26, 12, 22],
  h: [150, 198, 236],
  B: [74, 128, 184],
  b: [42, 78, 128],
  P: [255, 170, 182],
  L: [250, 96, 120],
  R: [226, 40, 72],
  r: [164, 20, 50],
  I: [112, 12, 36],
  i: [146, 20, 46],
  s: [96, 8, 30],
};

export function drawBasket(ctx: CanvasRenderingContext2D): void {
  ctx.clearRect(0, 0, BASKET_W, BASKET_H);
  ART.forEach((row, y) => {
    [...row].forEach((ch, x) => {
      const c = COLORS[ch];
      if (!c) return;
      ctx.fillStyle = `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
      ctx.fillRect(x, y, 1, 1);
    });
  });
}
