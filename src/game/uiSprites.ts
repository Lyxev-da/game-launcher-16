// @ts-nocheck -- imported game code written for looser compiler settings
type RGB = readonly [number, number, number];

function paintGrid(
  ctx: CanvasRenderingContext2D,
  art: readonly string[],
  palette: Record<string, RGB>
): void {
  ctx.clearRect(0, 0, art[0].length, art.length);
  art.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      const c = palette[row[x]];
      if (!c) continue;
      ctx.fillStyle = `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
      ctx.fillRect(x, y, 1, 1);
    }
  });
}

// 16x16 standard account icon: a circle head floating above a semicircle body.
export const USER_ICON_W = 16;
export const USER_ICON_H = 16;

const USER_ART: readonly string[] = [
  '......OOOO......',
  '.....OhlllO.....',
  '....OhlllllO....',
  '....OhlllldO....',
  '....OllllldO....',
  '....OllllldO....',
  '.....OddddO.....',
  '......OOOO......',
  '................',
  '.....OOOOOO.....',
  '...OOhlllllOO...',
  '..OhlllllllllO..',
  '.OhlllllllllldO.',
  '.OllllllllllldO.',
  '.OddddddddddddO.',
  '.OOOOOOOOOOOOOO.',
];

const USER_COLORS: Record<string, RGB> = {
  O: [12, 18, 36],
  h: [248, 250, 252],
  l: [208, 218, 232],
  d: [142, 158, 180],
};

export function drawUserIcon(ctx: CanvasRenderingContext2D): void {
  paintGrid(ctx, USER_ART, USER_COLORS);
}

// 16x14 Pixel Speaker Icon (On & Muted)
export const SPEAKER_W = 16;
export const SPEAKER_H = 14;

const SPEAKER_ON_ART: readonly string[] = [
  '.......OO.......',
  '......OllO...O..',
  '.....OlllO..OgO.',
  '.OOOOllllO...OgO',
  'OlllLllllO.O..gO',
  'OllLlllllO.gO.gO',
  'OllLlllllO.gO.gO',
  'OllLlllllO.gO.gO',
  'OdddDddddO.gO.gO',
  'OdddDddddO.O..gO',
  '.OOOOddddO...OgO',
  '.....OdddO..OgO.',
  '......OddO...O..',
  '.......OO.......',
];

const SPEAKER_OFF_ART: readonly string[] = [
  '.......OO.......',
  '......OllO......',
  '.....OlllO......',
  '.OOOOllllO......',
  'OlllLllllO.r..r.',
  'OllLlllllO.rr.r.',
  'OllLlllllO..rr..',
  'OllLlllllO..rr..',
  'OdddDddddO.rr.r.',
  'OdddDddddO.r..r.',
  '.OOOOddddO......',
  '.....OdddO......',
  '......OddO......',
  '.......OO.......',
];

const SPEAKER_COLORS: Record<string, RGB> = {
  O: [12, 18, 36],
  l: [226, 232, 240],
  L: [152, 166, 184],
  d: [112, 126, 146],
  D: [74, 86, 106],
  g: [46, 174, 88],
  r: [216, 48, 76],
};

export function drawSpeakerOn(ctx: CanvasRenderingContext2D): void {
  paintGrid(ctx, SPEAKER_ON_ART, SPEAKER_COLORS);
}

export function drawSpeakerOff(ctx: CanvasRenderingContext2D): void {
  paintGrid(ctx, SPEAKER_OFF_ART, SPEAKER_COLORS);
}

// 14x14 Pixel House / Title Menu Icon
export const HOME_W = 14;
export const HOME_H = 14;

const HOME_ART: readonly string[] = [
  '......OO......',
  '.....ORRO.....',
  '....ORrrRO....',
  '...ORrRRrRO...',
  '..ORrRRRRrRO..',
  '.ORrRRRRRRrRO.',
  'ORrOOOOOOOOrrO',
  '.OOWWWWWWWWOO.',
  '..OWWWDDWWWO..',
  '..OWWDDDDWWO..',
  '..OWWDddDWWO..',
  '..OWWDdGDWWO..',
  '..OWWDddDWWO..',
  '..OOOOOOOOOO..',
];

const HOME_COLORS: Record<string, RGB> = {
  O: [12, 18, 36],
  R: [224, 58, 76],
  r: [164, 28, 46],
  W: [252, 242, 212],
  D: [148, 92, 46],
  d: [112, 64, 30],
  G: [255, 214, 78],
};

export function drawHomeIcon(ctx: CanvasRenderingContext2D): void {
  paintGrid(ctx, HOME_ART, HOME_COLORS);
}
