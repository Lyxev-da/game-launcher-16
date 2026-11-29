// @ts-nocheck -- imported game code written for looser compiler settings
// 14x16 gold padlock shown on binder pages that still need to be bought.
export const LOCK_W = 14;
export const LOCK_H = 16;

type RGB = readonly [number, number, number];

const ART: readonly string[] = [
  '....OOOOOO....',
  '...OSSSSSSO...',
  '..OSsOOOOsSO..',
  '..OSsO..OssO..',
  '..OSsO..OssO..',
  '..OSsO..OssO..',
  '.OOOOOOOOOOOO.',
  'OHHHHHHHHHHHgO',
  'OHGGGGGGGGGGgO',
  'OHGGGKKKGGGGgO',
  'OHGGGKKKGGGGgO',
  'OHGGGGKGGGGGgO',
  'OHGGGGKGGGGGgO',
  'OHGGGGGGGGGGgO',
  'OggggggggggggO',
  '.OOOOOOOOOOOO.',
];

const COLORS: Record<string, RGB> = {
  O: [40, 24, 10],
  S: [226, 234, 242],
  s: [150, 164, 182],
  H: [255, 238, 160],
  G: [246, 196, 60],
  g: [196, 138, 28],
  K: [74, 42, 10],
};

export function drawLock(ctx: CanvasRenderingContext2D): void {
  ART.forEach((row, y) => {
    [...row].forEach((ch, x) => {
      const c = COLORS[ch];
      if (!c) return;
      ctx.fillStyle = `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
      ctx.fillRect(x, y, 1, 1);
    });
  });
}
