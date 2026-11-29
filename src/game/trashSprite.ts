// @ts-nocheck -- imported game code written for looser compiler settings
export const TRASH_W = 16;
export const TRASH_H = 20;

type RGB = readonly [number, number, number];

const INK: RGB = [18, 22, 32];
const LID: RGB = [88, 98, 112];
const LID_LIT: RGB = [168, 178, 190];
const BODY: RGB = [118, 128, 140];
const BODY_LIT: RGB = [156, 166, 176];
const BODY_DARK: RGB = [72, 80, 92];
const SLOT: RGB = [48, 54, 64];

const HOT_LID: RGB = [120, 36, 32];
const HOT_LID_LIT: RGB = [220, 96, 76];
const HOT_BODY: RGB = [196, 68, 54];
const HOT_BODY_LIT: RGB = [240, 118, 92];
const HOT_BODY_DARK: RGB = [128, 28, 26];
const HOT_SLOT: RGB = [96, 20, 24];

function px(data: Uint8ClampedArray, x: number, y: number, rgb: RGB) {
  if (x < 0 || y < 0 || x >= TRASH_W || y >= TRASH_H) return;
  const i = (y * TRASH_W + x) * 4;
  data[i] = rgb[0];
  data[i + 1] = rgb[1];
  data[i + 2] = rgb[2];
  data[i + 3] = 255;
}

function hline(data: Uint8ClampedArray, x0: number, x1: number, y: number, rgb: RGB) {
  for (let x = x0; x <= x1; x++) px(data, x, y, rgb);
}

/** Tiny top-down-ish trash can. `open` lifts the lid when something is being held; `hot` flags a drop target. */
export function drawTrashCan(ctx: CanvasRenderingContext2D, open = false, hot = false): void {
  const img = ctx.createImageData(TRASH_W, TRASH_H);
  const d = img.data;
  const lid = open ? 0 : 2;
  const lidColor = hot ? HOT_LID : LID;
  const lidLit = hot ? HOT_LID_LIT : LID_LIT;
  const body = hot ? HOT_BODY : BODY;
  const bodyLit = hot ? HOT_BODY_LIT : BODY_LIT;
  const bodyDark = hot ? HOT_BODY_DARK : BODY_DARK;
  const slot = hot ? HOT_SLOT : SLOT;

  // Handle
  hline(d, 6, 9, lid, INK);
  hline(d, 6, 9, lid + 1, lidLit);
  px(d, 6, lid + 1, INK);
  px(d, 9, lid + 1, INK);

  // Lid
  hline(d, 2, 13, lid + 2, INK);
  hline(d, 2, 13, lid + 3, lidLit);
  px(d, 2, lid + 3, INK);
  px(d, 13, lid + 3, INK);
  hline(d, 1, 14, lid + 4, INK);
  hline(d, 2, 13, lid + 4, lidColor);

  // Body
  for (let y = 7; y <= 17; y++) {
    const inset = y >= 16 ? 1 : 0;
    hline(d, 3 + inset, 12 - inset, y, y === 17 ? bodyDark : body);
    px(d, 3 + inset, y, INK);
    px(d, 12 - inset, y, INK);
    px(d, 4 + inset, y, bodyLit);
    if (y === 7) hline(d, 3, 12, y, INK);
  }
  hline(d, 4, 11, 18, INK);
  hline(d, 5, 10, 17, bodyDark);

  // Vertical slots
  for (let y = 9; y <= 15; y++) {
    px(d, 6, y, slot);
    px(d, 9, y, slot);
  }

  ctx.putImageData(img, 0, 0);
}
