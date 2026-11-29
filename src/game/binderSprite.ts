// @ts-nocheck -- imported game code written for looser compiler settings
export const BINDER_PX_W = 122;
export const BINDER_PX_H = 72;

export interface BinderSlot {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}

// 4 card pockets per page (2x2 on left page, 2x2 on right page = 8 total).
// Each 18x25 pocket matches the exact 52:72 card aspect ratio with a crisp 1px welded seam.
export const BINDER_SLOTS: readonly BinderSlot[] = [
  // Left page (sheet outer seam x=12..50, y=6..58)
  { x: 13, y: 7, w: 18, h: 25 },
  { x: 32, y: 7, w: 18, h: 25 },
  { x: 13, y: 33, w: 18, h: 25 },
  { x: 32, y: 33, w: 18, h: 25 },
  // Right page (sheet outer seam x=71..109, y=6..58)
  { x: 72, y: 7, w: 18, h: 25 },
  { x: 91, y: 7, w: 18, h: 25 },
  { x: 72, y: 33, w: 18, h: 25 },
  { x: 91, y: 33, w: 18, h: 25 },
];

type RGB = readonly [number, number, number];

const OUTLINE: RGB = [12, 18, 36];
const LINE_INK: RGB = [66, 46, 32];

// Rich crimson leather hardcover matching the book icon
const COVER_DARKEST: RGB = [62, 14, 18];
const COVER_DARK: RGB = [104, 22, 24];
const COVER_MID: RGB = [152, 34, 32];
const COVER_LIT: RGB = [194, 54, 46];
const COVER_STITCH: RGB = [124, 28, 28];

// Subtle antique brass corner protectors
const BRASS_DARK: RGB = [132, 92, 28];
const BRASS_MID: RGB = [196, 152, 56];
const BRASS_LIT: RGB = [242, 212, 118];

// Warm parchment/cream binder pages & stacked page edges
const PAGE_CREST: RGB = [252, 244, 218];
const PAGE_BASE: RGB = [244, 232, 198];
const PAGE_SHADE_1: RGB = [232, 216, 178];
const PAGE_SHADE_2: RGB = [214, 194, 152];
const PAGE_SHADE_3: RGB = [184, 160, 118];
const PAGE_SHADE_4: RGB = [142, 118, 82];
const PAGE_CREASE: RGB = [98, 78, 52];
const PAGE_TICK: RGB = [198, 178, 138];

// Recessed translucent card-sleeve pockets
const POCKET_SEAM: RGB = [174, 158, 126];
const POCKET_SEAM_DOT: RGB = [146, 130, 100];
const POCKET_WELL_TOP: RGB = [232, 222, 194];
const POCKET_WELL_BOT: RGB = [222, 210, 180];
const POCKET_LIP_SHADOW: RGB = [184, 168, 136];
const POCKET_SHEEN: RGB = [248, 244, 228];
const POCKET_CORNER: RGB = [188, 174, 142];

// Metallic center spine bar & curved silver binder rings
const METAL_SHADOW: RGB = [52, 62, 76];
const METAL_DARK: RGB = [98, 112, 128];
const METAL_MID: RGB = [164, 178, 192];
const METAL_BRIGHT: RGB = [224, 234, 244];
const METAL_SPEC: RGB = [250, 253, 255];
const HOLE_DARK: RGB = [34, 28, 24];

// Bookmark ribbon
const RIBBON_MID: RGB = [192, 46, 44];
const RIBBON_LIT: RGB = [220, 74, 66];
const RIBBON_DARK: RGB = [126, 24, 26];

function pageTopY(distFromSpine: number, distFromOuter: number): number {
  let y = 2;
  if (distFromOuter === 0) y += 2;
  else if (distFromOuter === 1) y += 1;

  if (distFromSpine === 1) y = Math.max(y, 5);
  else if (distFromSpine === 2) y = Math.max(y, 4);
  else if (distFromSpine <= 4) y = Math.max(y, 3);
  return y;
}

function pageBottomY(distFromSpine: number, distFromOuter: number): number {
  let y = 61;
  if (distFromOuter === 0) y -= 1;
  if (distFromSpine === 1) y = 63;
  else if (distFromSpine === 2) y = 62;
  return y;
}

export type BinderLayer = 'all' | 'book' | 'rings';

/**
 * `book` draws the cover, pages and pockets; `rings` draws only the spine bar and rings on a
 * transparent canvas so a turning page can pass beneath them. `all` draws both.
 */
export function renderBinder(ctx: CanvasRenderingContext2D, layer: BinderLayer = 'all'): void {
  const drawBook = layer !== 'rings';
  const drawRings = layer !== 'book';
  const img = ctx.createImageData(BINDER_PX_W, BINDER_PX_H);
  const data = img.data;

  const setPx = (x: number, y: number, rgb: RGB) => {
    if (x < 0 || x >= BINDER_PX_W || y < 0 || y >= BINDER_PX_H) return;
    const idx = (y * BINDER_PX_W + x) * 4;
    data[idx] = rgb[0];
    data[idx + 1] = rgb[1];
    data[idx + 2] = rgb[2];
    data[idx + 3] = 255;
  };

  const hasPx = (x: number, y: number): boolean => {
    if (x < 0 || x >= BINDER_PX_W || y < 0 || y >= BINDER_PX_H) return false;
    return data[(y * BINDER_PX_W + x) * 4 + 3] > 0;
  };

  if (drawBook) {
  // 1. Hardcover leather base (x = 1..120, y = 4..69) + curved center spine foot (y = 70)
  for (let y = 4; y <= 70; y++) {
    for (let x = 1; x <= 120; x++) {
      // Rounded outer corners of the hardcover
      if (
        (y === 4 && (x <= 2 || x >= 119)) ||
        (y === 5 && (x === 1 || x === 120)) ||
        (y === 69 && (x <= 2 || x >= 119))
      ) {
        continue;
      }
      // Bottom row y=70 is exclusively the slight rounded spine hub at center
      if (y === 70 && (x < 57 || x > 64)) continue;

      let rgb: RGB = COVER_MID;
      if (y <= 5 || x <= 2) rgb = COVER_LIT;
      if (x >= 119 || y >= 68) rgb = COVER_DARK;
      if (y === 69 || y === 70 || (x === 120 && y >= 6)) rgb = COVER_DARKEST;

      // Subtle leather stitch ticks along outer cover overhang
      if ((x === 2 || x === 119) && y >= 8 && y <= 65 && y % 3 === 0) {
        rgb = COVER_STITCH;
      }
      if (y === 68 && x >= 6 && x <= 115 && x % 3 === 0) {
        rgb = COVER_DARKEST;
      }

      setPx(x, y, rgb);
    }
  }

  // Dark rounded spine arch tunnel at bottom center (like the open-book reference)
  for (let y = 66; y <= 69; y++) {
    for (let x = 57; x <= 64; x++) {
      const dist = Math.abs(x - 60.5);
      if (y === 66 && dist > 1.6) continue;
      if (y === 67 && dist > 2.6) continue;
      setPx(x, y, dist <= 1.6 && y <= 68 ? OUTLINE : COVER_DARKEST);
    }
  }

  // Antique brass corner protectors on the 4 outer binder corners
  const paintCorner = (cx: number, cy: number, flipX: number, flipY: number) => {
    for (let dy = 0; dy < 3; dy++) {
      for (let dx = 0; dx < 3; dx++) {
        if (dx + dy > 2) continue;
        const x = cx + dx * flipX;
        const y = cy + dy * flipY;
        if (!hasPx(x, y)) continue;
        const shade =
          flipX > 0 && flipY > 0
            ? dx + dy === 0
              ? BRASS_LIT
              : BRASS_MID
            : dx + dy === 2
              ? BRASS_DARK
              : BRASS_MID;
        setPx(x, y, shade);
      }
    }
  };
  paintCorner(2, 5, 1, 1);
  paintCorner(119, 5, -1, 1);
  paintCorner(2, 68, 1, -1);
  paintCorner(119, 68, -1, -1);

  // 2. Side thick stacked page edges (left x=4..6, right x=115..117)
  for (let y = 5; y <= 65; y++) {
    // Left vertical page stack
    setPx(4, y, y === 65 ? PAGE_SHADE_4 : PAGE_SHADE_2);
    setPx(5, y, y === 65 ? PAGE_SHADE_3 : PAGE_BASE);
    setPx(6, y, y === 65 ? PAGE_SHADE_3 : PAGE_SHADE_1);

    // Right vertical page stack (slightly darker for top-left lighting)
    setPx(115, y, y === 65 ? PAGE_SHADE_4 : PAGE_SHADE_1);
    setPx(116, y, y === 65 ? PAGE_SHADE_4 : PAGE_SHADE_2);
    setPx(117, y, y === 65 ? PAGE_CREASE : PAGE_SHADE_3);
  }

  // 3. Bottom layered page block beneath both open pages (x=6..115, y=61..66)
  for (let x = 6; x <= 115; x++) {
    const isLeft = x <= 60;
    const distFromSpine = isLeft ? 60 - x : x - 61;
    const distFromOuter = isLeft ? Math.max(0, x - 7) : Math.max(0, 114 - x);
    const topY = pageBottomY(distFromSpine, distFromOuter) + 1;
    const stackBottom = distFromSpine <= 2 ? 66 : 66;

    for (let y = topY; y <= stackBottom; y++) {
      let rgb: RGB;
      const offset = y - topY;
      if (offset === 0) rgb = PAGE_SHADE_3; // cast lip under top sheet
      else if (offset === 1) rgb = isLeft ? PAGE_BASE : PAGE_SHADE_1;
      else if (offset === 2) rgb = PAGE_SHADE_2; // page line
      else if (offset === 3) rgb = isLeft ? PAGE_SHADE_1 : PAGE_SHADE_2;
      else rgb = PAGE_SHADE_4; // deep bottom sheet shadow

      // Darken near the center spine valley and outer corners
      if (distFromSpine <= 3) {
        rgb = distFromSpine <= 1 ? PAGE_CREASE : PAGE_SHADE_4;
      } else if (distFromOuter <= 1) {
        rgb = PAGE_SHADE_3;
      }
      setPx(x, y, rgb);
    }
  }

  // 4. Open curved top-sheet cream pages (Left x=7..59, Right x=62..114)
  for (let side = 0; side < 2; side++) {
    const isLeft = side === 0;
    const startX = isLeft ? 7 : 62;
    const endX = isLeft ? 59 : 114;

    for (let x = startX; x <= endX; x++) {
      const distFromSpine = isLeft ? 60 - x : x - 61;
      const distFromOuter = isLeft ? x - 7 : 114 - x;
      const tY = pageTopY(distFromSpine, distFromOuter);
      const bY = pageBottomY(distFromSpine, distFromOuter);

      for (let y = tY; y <= bY; y++) {
        // Inner spine valley 3D curve shadow
        if (distFromSpine === 1) {
          setPx(x, y, PAGE_CREASE);
          continue;
        }
        if (distFromSpine === 2) {
          setPx(x, y, PAGE_SHADE_4);
          continue;
        }
        if (distFromSpine === 3) {
          setPx(x, y, PAGE_SHADE_3);
          continue;
        }
        if (distFromSpine === 4) {
          setPx(x, y, PAGE_SHADE_2);
          continue;
        }
        if (distFromSpine === 5) {
          setPx(x, y, PAGE_SHADE_1);
          continue;
        }

        // Crisp 1px top highlight and soft bottom/outer page rim
        if (y === tY) {
          setPx(x, y, PAGE_CREST);
          continue;
        }
        if (y === bY) {
          setPx(x, y, PAGE_SHADE_1);
          continue;
        }
        if (distFromOuter === 0) {
          setPx(x, y, isLeft ? PAGE_CREST : PAGE_SHADE_2);
          continue;
        }
        if (distFromOuter === 1) {
          setPx(x, y, isLeft ? PAGE_BASE : PAGE_SHADE_1);
          continue;
        }

        // Smooth top-down cream page surface (gentle dome peak near center-top)
        const localMid = isLeft ? 32 : 89;
        const u = Math.abs(x - localMid) / 26;
        const isSunlitCrest = u < 0.6 && y < 34;
        const isLowerShade = y > 56;
        if (isSunlitCrest) {
          setPx(x, y, PAGE_CREST);
        } else if (isLowerShade) {
          setPx(x, y, PAGE_SHADE_1);
        } else {
          setPx(x, y, PAGE_BASE);
        }
      }
    }
  }

  // Delicate pixel corner ornaments (confined strictly to page corners, like the reference)
  const paintPageCornerTicks = (lx: number, rx: number) => {
    const corners = [
      { x: lx, y: 4, dx: 1, dy: 1 },
      { x: rx, y: 4, dx: -1, dy: 1 },
      { x: lx, y: 59, dx: 1, dy: -1 },
      { x: rx, y: 59, dx: -1, dy: -1 },
    ];
    for (const c of corners) {
      setPx(c.x, c.y, PAGE_TICK);
      setPx(c.x + c.dx, c.y, PAGE_TICK);
      setPx(c.x, c.y + c.dy, PAGE_TICK);
    }
  };
  paintPageCornerTicks(9, 53);
  paintPageCornerTicks(68, 112);

  // 5. Four recessed trading-card binder pockets per page (2x2 left, 2x2 right)
  // Paint clean 1px heat-sealed borders around both 2x2 vinyl sheets first
  for (const sheetLeft of [12, 71]) {
    const sheetRight = sheetLeft + 38;
    const sheetMidX = sheetLeft + 19;
    const sheetTop = 6;
    const sheetMidY = 32;
    const sheetBot = 58;

    for (let x = sheetLeft; x <= sheetRight; x++) {
      const dot = x % 2 === 0;
      setPx(x, sheetTop, dot ? POCKET_SEAM : POCKET_SEAM_DOT);
      setPx(x, sheetMidY, dot ? POCKET_SEAM_DOT : POCKET_SEAM);
      setPx(x, sheetBot, dot ? POCKET_SEAM : POCKET_SEAM_DOT);
    }
    for (let y = sheetTop; y <= sheetBot; y++) {
      const dot = y % 2 === 0;
      setPx(sheetLeft, y, dot ? POCKET_SEAM : POCKET_SEAM_DOT);
      setPx(sheetMidX, y, dot ? POCKET_SEAM_DOT : POCKET_SEAM);
      setPx(sheetRight, y, dot ? POCKET_SEAM : POCKET_SEAM_DOT);
    }
  }

  for (const slot of BINDER_SLOTS) {

    // Pocket interior: subtle recessed clear-sleeve shading
    for (let y = slot.y; y < slot.y + slot.h; y++) {
      const relY = y - slot.y;
      for (let x = slot.x; x < slot.x + slot.w; x++) {
        const relX = x - slot.x;

        // Top opening slit shadow & highlight lip
        if (relY === 0) {
          setPx(x, y, relX === 0 || relX === slot.w - 1 ? POCKET_SEAM : POCKET_LIP_SHADOW);
          continue;
        }
        if (relY === 1 && relX >= 1 && relX <= slot.w - 2) {
          setPx(x, y, POCKET_SHEEN);
          continue;
        }

        // Subtle diagonal glossy sleeve glint in top-left of empty pocket
        if (
          (relY === 3 && (relX === 2 || relX === 3)) ||
          (relY === 4 && relX === 2) ||
          (relY === 5 && relX === 4) ||
          (relY === 6 && relX === 3)
        ) {
          setPx(x, y, POCKET_SHEEN);
          continue;
        }

        // Tiny subtle inner corner crop marks inside the empty sleeve
        const isInnerCorner =
          ((relX === 2 || relX === slot.w - 3) && (relY === 3 || relY === slot.h - 3)) ||
          ((relX === 3 || relX === slot.w - 4) && (relY === 2 || relY === slot.h - 3)) ||
          ((relX === 2 || relX === slot.w - 3) && (relY === 4 || relY === slot.h - 4));
        if (isInnerCorner && !(relY === 3 && relX === 2) && !(relY === 4 && relX === 2)) {
          setPx(x, y, POCKET_CORNER);
          continue;
        }

        setPx(x, y, relY < 13 ? POCKET_WELL_TOP : POCKET_WELL_BOT);
      }
    }
  }

  }

  // 6. Center metallic spine bar + 3 curved 3D silver binder rings
  const ringYs = [15, 33, 51];
  if (drawBook) {
    for (const ry of ringYs) {
      // Punched paper binder holes on inner margins
      for (let dy = 0; dy <= 1; dy++) {
        setPx(55, ry + dy, HOLE_DARK);
        setPx(56, ry + dy, HOLE_DARK);
        setPx(65, ry + dy, HOLE_DARK);
        setPx(66, ry + dy, HOLE_DARK);
      }
      // Soft cast shadow on paper directly underneath each ring
      for (let x = 56; x <= 65; x++) {
        if (x < 59 || x > 62) setPx(x, ry + 2, PAGE_SHADE_4);
      }
    }
  }

  if (drawRings) {
    for (let y = 5; y <= 65; y++) {
      setPx(59, y, METAL_SHADOW);
      setPx(60, y, y % 5 === 0 ? METAL_MID : METAL_DARK);
      setPx(61, y, METAL_MID);
      setPx(62, y, METAL_SHADOW);
    }
    // Top & bottom rounded spine bar rivets
    setPx(60, 6, METAL_BRIGHT);
    setPx(61, 6, METAL_DARK);
    setPx(60, 63, METAL_BRIGHT);
    setPx(61, 63, METAL_DARK);

    for (const ry of ringYs) {
      for (let x = 59; x <= 62; x++) setPx(x, ry + 2, OUTLINE);

      // Curved 3D silver binder ring spanning x = 56..65
      for (let x = 56; x <= 65; x++) {
        const isEnd = x === 56 || x === 65;
        const isHighlight = x >= 59 && x <= 61;
        if (!isEnd) {
          setPx(x, ry - 1, isHighlight ? METAL_SPEC : x === 58 || x === 62 ? METAL_BRIGHT : METAL_MID);
        }
        setPx(x, ry, isEnd ? METAL_DARK : isHighlight ? METAL_BRIGHT : METAL_MID);
        if (!isEnd) {
          setPx(x, ry + 1, x === 57 || x === 64 ? METAL_SHADOW : METAL_DARK);
        }
      }
    }
  }

  if (drawBook) {
    // 7. Small red fabric bookmark ribbon hanging from bottom of left page
    for (let y = 63; y <= 70; y++) {
      for (let x = 18; x <= 21; x++) {
        // Swallowtail V-notch at tip
        if (y === 70 && (x === 19 || x === 20)) continue;
        if (y === 63) {
          setPx(x, y, RIBBON_DARK);
        } else if (x === 18) {
          setPx(x, y, RIBBON_LIT);
        } else if (x === 21 || y >= 69) {
          setPx(x, y, RIBBON_DARK);
        } else {
          setPx(x, y, RIBBON_MID);
        }
      }
    }

    // Subtle internal vertical divider lines separating side page stacks from leather cover
    for (let y = 5; y <= 65; y++) {
      setPx(3, y, LINE_INK);
      setPx(118, y, LINE_INK);
    }

    // 8. Automatic crisp 1px outer silhouette outline (#0c1224) around entire binder
    const outlinePixels: Array<[number, number]> = [];
    for (let y = 0; y < BINDER_PX_H; y++) {
      for (let x = 0; x < BINDER_PX_W; x++) {
        if (hasPx(x, y)) continue;
        if (hasPx(x - 1, y) || hasPx(x + 1, y) || hasPx(x, y - 1) || hasPx(x, y + 1)) {
          outlinePixels.push([x, y]);
        }
      }
    }
    for (const [x, y] of outlinePixels) {
      setPx(x, y, OUTLINE);
    }
  }

  ctx.putImageData(img, 0, 0);
}
