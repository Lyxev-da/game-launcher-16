// @ts-nocheck -- imported game code written for looser compiler settings
// Scene illustrations for the business cards. Each scene is a 40x27 grid that fills
// the card's art window (card macro-pixels x 6..45, y 13..39).

type RGB = readonly [number, number, number];
type Grid = RGB[][];

export type SceneArt =
  | 'carwash'
  | 'icecream'
  | 'pizza'
  | 'arcade'
  | 'hotdog'
  | 'newsstand'
  | 'bakery'
  | 'coffee'
  | 'bookstore'
  | 'sushi'
  | 'cinema'
  | 'toyshop'
  | 'hotel'
  | 'aquarium'
  | 'planetarium'
  | 'resort'
  | 'stadium'
  | 'casino'
  | 'themepark'
  | 'skyscraper'
  | 'yacht'
  | 'spacestation'
  | 'diamondmine'
  | 'palace';

const W = 40;
const H = 27;
const O: RGB = [12, 18, 36];

const SKY: RGB[] = [[204, 238, 254], [162, 218, 250], [124, 196, 244], [92, 172, 236]];
const SUN: RGB = [254, 230, 92];
const SUN_LIT: RGB = [255, 248, 180];
const CLOUD: RGB = [255, 252, 242];
const GRASS: RGB[] = [[124, 208, 102], [82, 182, 82], [52, 148, 66]];
const ROAD: RGB = [104, 110, 122];
const ROAD_DARK: RGB = [78, 84, 96];
const LINE: RGB = [250, 236, 160];

function blank(): Grid {
  return Array.from({ length: H }, () => Array.from({ length: W }, () => SKY[0]));
}
function fill(g: Grid, x0: number, y0: number, x1: number, y1: number, c: RGB) {
  for (let y = Math.max(0, y0); y <= Math.min(H - 1, y1); y++)
    for (let x = Math.max(0, x0); x <= Math.min(W - 1, x1); x++) g[y][x] = c;
}
function px(g: Grid, x: number, y: number, c: RGB) {
  if (x >= 0 && y >= 0 && x < W && y < H) g[y][x] = c;
}
function frame(g: Grid, x0: number, y0: number, x1: number, y1: number, c: RGB = O) {
  fill(g, x0, y0, x1, y0, c);
  fill(g, x0, y1, x1, y1, c);
  fill(g, x0, y0, x0, y1, c);
  fill(g, x1, y0, x1, y1, c);
}
function disc(g: Grid, cx: number, cy: number, r: number, c: RGB) {
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) if (Math.hypot(x - cx, y - cy) <= r) g[y][x] = c;
}
function sky(g: Grid, bottom: number) {
  for (let y = 0; y <= bottom; y++) fill(g, 0, y, W - 1, y, SKY[Math.min(3, Math.floor((y / (bottom + 1)) * 4))]);
}
function sun(g: Grid, x: number, y: number) {
  disc(g, x, y, 2.3, SUN);
  disc(g, x - 0.6, y - 0.6, 1, SUN_LIT);
}
function cloud(g: Grid, x: number, y: number) {
  fill(g, x + 1, y, x + 4, y, CLOUD);
  fill(g, x, y + 1, x + 6, y + 1, CLOUD);
}
function wheel(g: Grid, cx: number, cy: number) {
  disc(g, cx, cy, 1.9, O);
  px(g, cx, cy, [168, 174, 186]);
}

function carWash(): Grid {
  const g = blank();
  sky(g, 18);
  sun(g, 35, 3);
  cloud(g, 2, 2);
  fill(g, 0, 19, W - 1, H - 1, ROAD);
  fill(g, 0, 19, W - 1, 19, ROAD_DARK);
  for (let x = 1; x < W; x += 6) fill(g, x, 24, x + 2, 24, LINE);

  fill(g, 4, 7, 35, 19, [184, 204, 224]);
  fill(g, 4, 7, 35, 8, [64, 98, 150]);
  fill(g, 5, 9, 5, 18, [220, 234, 246]);
  frame(g, 4, 7, 35, 19);
  fill(g, 10, 2, 29, 5, [255, 214, 72]);
  fill(g, 11, 3, 28, 3, [255, 240, 150]);
  frame(g, 10, 2, 29, 5);
  for (const x of [14, 19, 24]) {
    px(g, x, 3, [44, 130, 220]);
    fill(g, x - 1, 4, x + 1, 4, [44, 130, 220]);
  }
  fill(g, 13, 6, 13, 6, O);
  fill(g, 26, 6, 26, 6, O);
  fill(g, 13, 11, 26, 19, [26, 36, 66]);
  frame(g, 12, 10, 27, 19);
  for (let x = 14; x <= 25; x++) fill(g, x, 11, x, 14, x % 2 ? [70, 170, 236] : [40, 120, 200]);
  fill(g, 15, 15, 24, 19, [226, 54, 54]);
  fill(g, 17, 14, 22, 15, [226, 54, 54]);
  fill(g, 18, 14, 21, 14, [176, 226, 250]);
  fill(g, 15, 17, 24, 17, [250, 120, 110]);
  px(g, 15, 18, SUN);
  px(g, 24, 18, SUN);
  frame(g, 15, 15, 24, 19);
  wheel(g, 17, 20);
  wheel(g, 22, 20);
  for (const [x, y] of [[8, 11], [31, 10], [30, 14], [9, 15], [33, 16]] as const) {
    disc(g, x, y, 1.2, [236, 248, 255]);
    px(g, x - 1, y - 1, [255, 255, 255]);
    px(g, x + 1, y + 1, [150, 200, 236]);
  }
  return g;
}

function iceCream(): Grid {
  const g = blank();
  sky(g, 18);
  sun(g, 4, 3);
  cloud(g, 28, 3);
  fill(g, 0, 19, W - 1, 20, GRASS[1]);
  fill(g, 0, 19, W - 1, 19, GRASS[0]);
  fill(g, 0, 21, W - 1, H - 1, ROAD);
  for (let x = 2; x < W; x += 7) fill(g, x, 24, x + 3, 24, LINE);

  fill(g, 4, 9, 27, 21, [252, 248, 238]);
  fill(g, 27, 13, 34, 21, [252, 248, 238]);
  fill(g, 4, 18, 34, 19, [246, 120, 160]);
  fill(g, 5, 10, 26, 10, [255, 255, 255]);
  fill(g, 28, 14, 32, 16, [150, 210, 246]);
  px(g, 28, 14, [230, 246, 255]);
  frame(g, 4, 9, 27, 21);
  frame(g, 27, 13, 34, 21);
  px(g, 34, 19, SUN);
  fill(g, 8, 12, 20, 16, [40, 30, 52]);
  fill(g, 9, 15, 19, 16, [236, 180, 120]);
  frame(g, 8, 12, 20, 16);
  for (let x = 7; x <= 21; x++) px(g, x, 11, Math.floor((x - 7) / 2) % 2 ? [255, 255, 255] : [240, 84, 130]);
  disc(g, 16, 3, 2.6, [250, 150, 186]);
  disc(g, 15, 2, 1, [255, 212, 228]);
  for (let y = 5; y <= 8; y++) fill(g, 16 - (8 - y) + 1, y, 16 + (8 - y) - 1, y, [214, 150, 70]);
  px(g, 16, 8, [178, 112, 44]);
  px(g, 15, 6, [178, 112, 44]);
  px(g, 17, 7, [178, 112, 44]);
  px(g, 19, 2, [120, 60, 30]);
  wheel(g, 10, 21);
  wheel(g, 29, 21);
  return g;
}

function pizza(): Grid {
  const g = blank();
  sky(g, 19);
  cloud(g, 30, 1);
  fill(g, 0, 20, W - 1, H - 1, [198, 186, 168]);
  for (let x = 0; x < W; x += 5) fill(g, x, 20, x, H - 1, [172, 160, 142]);

  fill(g, 3, 4, 36, 20, [178, 72, 52]);
  for (let y = 5; y <= 20; y += 2) {
    fill(g, 3, y, 36, y, [146, 54, 40]);
    for (let x = 3 + (y % 4 ? 0 : 3); x <= 36; x += 6) px(g, x, y + 1, [146, 54, 40]);
  }
  fill(g, 30, 1, 33, 4, [120, 60, 50]);
  frame(g, 30, 1, 33, 4);
  frame(g, 3, 4, 36, 20);
  fill(g, 9, 5, 30, 8, [252, 244, 220]);
  frame(g, 9, 5, 30, 8);
  for (let i = 0; i < 3; i++) fill(g, 18 + i, 6 + i, 22 - i, 6 + i, [250, 196, 70]);
  px(g, 19, 6, [214, 54, 40]);
  px(g, 21, 6, [214, 54, 40]);
  fill(g, 12, 6, 15, 7, [214, 54, 40]);
  fill(g, 25, 6, 28, 7, [60, 150, 70]);
  const stripes: RGB[] = [[60, 150, 70], [252, 248, 238], [214, 54, 40]];
  for (let x = 4; x <= 35; x++) fill(g, x, 10, x, 11, stripes[Math.floor((x - 4) / 2) % 3]);
  for (let x = 4; x <= 35; x += 2) px(g, x, 12, O);
  fill(g, 6, 13, 18, 19, [40, 34, 46]);
  frame(g, 6, 13, 18, 19, [92, 54, 30]);
  disc(g, 12, 16, 2.6, [250, 196, 70]);
  disc(g, 12, 16, 1.7, [236, 120, 60]);
  for (const [x, y] of [[11, 15], [13, 17], [13, 15]] as const) px(g, x, y, [190, 40, 40]);
  fill(g, 24, 13, 31, 20, [120, 70, 40]);
  fill(g, 25, 14, 30, 16, [176, 220, 240]);
  px(g, 30, 18, SUN);
  frame(g, 24, 13, 31, 20);
  return g;
}

function arcade(): Grid {
  const g = blank();
  for (let y = 0; y < H; y++) fill(g, 0, y, W - 1, y, y < 6 ? [34, 22, 70] : [48, 30, 92]);
  for (const [x, y] of [[2, 1], [9, 3], [37, 2], [33, 5], [5, 5], [20, 0]] as const) px(g, x, y, [255, 246, 200]);
  fill(g, 0, 21, W - 1, H - 1, [30, 28, 46]);
  fill(g, 0, 21, W - 1, 21, [72, 60, 110]);

  fill(g, 3, 7, 36, 21, [70, 44, 120]);
  fill(g, 3, 7, 36, 7, [255, 92, 196]);
  frame(g, 3, 6, 36, 21);
  fill(g, 11, 1, 28, 5, [24, 14, 48]);
  frame(g, 11, 1, 28, 5, [255, 92, 196]);
  fill(g, 13, 4, 17, 4, [90, 240, 255]);
  fill(g, 15, 2, 15, 3, [90, 240, 255]);
  px(g, 15, 2, [255, 230, 90]);
  for (const x of [20, 23, 26]) px(g, x, 3, [90, 240, 255]);
  fill(g, 6, 10, 33, 19, [16, 10, 34]);
  frame(g, 5, 9, 34, 20, [90, 240, 255]);
  const screens: RGB[] = [[90, 240, 255], [255, 120, 210], [255, 230, 90]];
  [9, 17, 25].forEach((x, i) => {
    fill(g, x, 11, x + 5, 19, [44, 30, 90]);
    fill(g, x + 1, 12, x + 4, 14, screens[i]);
    px(g, x + 1, 12, [255, 255, 255]);
    fill(g, x + 1, 16, x + 4, 16, [24, 18, 50]);
    px(g, x + 2, 15, [255, 70, 90]);
    px(g, x + 4, 16, screens[(i + 1) % 3]);
    frame(g, x, 11, x + 5, 19);
  });
  return g;
}

// --- 2 NEW COMMON CARDS ---

function hotDog(): Grid {
  const g = blank();
  sky(g, 18);
  sun(g, 34, 3);
  cloud(g, 3, 2);
  // Distant park trees
  for (let x = 0; x < W; x++) {
    const h = 15 + Math.round(Math.sin(x * 0.45) * 1.4);
    fill(g, x, h, x, 19, GRASS[2]);
  }
  fill(g, 0, 19, W - 1, 21, [204, 194, 174]);
  fill(g, 0, 22, W - 1, H - 1, ROAD);
  for (let x = 2; x < W; x += 6) fill(g, x, 24, x + 2, 24, LINE);

  // Umbrella pole
  fill(g, 19, 8, 20, 14, [110, 118, 130]);
  // Striped blue & yellow umbrella canopy
  for (let y = 3; y <= 8; y++) {
    const half = y === 3 ? 4 : y === 4 ? 8 : y === 5 ? 11 : 13;
    for (let x = 20 - half; x <= 20 + half; x++) {
      const band = Math.floor((x - 7) / 3) % 2 === 0;
      const c: RGB = band ? [42, 118, 214] : [252, 208, 48];
      const lit: RGB = band ? [96, 164, 242] : [255, 236, 120];
      px(g, x, y, y <= 4 ? lit : c);
    }
    px(g, 20 - half - 1, y, O);
    px(g, 20 + half + 1, y, O);
  }
  fill(g, 16, 2, 24, 2, O);
  fill(g, 7, 9, 33, 9, O);

  // Stainless steel cart + red front skirt
  fill(g, 10, 14, 29, 21, [196, 206, 218]);
  fill(g, 11, 14, 28, 15, [236, 242, 248]);
  fill(g, 11, 16, 28, 20, [212, 46, 46]);
  // Hot dog emblem on cart front
  fill(g, 15, 17, 24, 19, [242, 194, 112]);
  fill(g, 14, 18, 25, 18, [176, 58, 36]);
  for (let x = 16; x <= 23; x += 2) px(g, x, 18, [254, 224, 62]);
  frame(g, 10, 14, 29, 21);

  // Push handle on left
  fill(g, 7, 13, 9, 13, O);
  px(g, 9, 14, O);

  // Countertop props: red ketchup, yellow mustard, steaming grill
  fill(g, 13, 11, 14, 13, [224, 44, 44]);
  px(g, 13, 10, [252, 248, 238]);
  fill(g, 16, 11, 17, 13, [250, 206, 32]);
  px(g, 16, 10, [250, 206, 32]);
  fill(g, 22, 12, 27, 13, [120, 130, 142]);
  px(g, 24, 10, CLOUD);
  px(g, 26, 11, CLOUD);

  wheel(g, 14, 22);
  wheel(g, 25, 22);
  return g;
}

function newsstand(): Grid {
  const g = blank();
  sky(g, 18);
  cloud(g, 2, 2);
  sun(g, 35, 3);
  // Warm city sidewalk
  fill(g, 0, 20, W - 1, H - 1, [196, 188, 174]);
  for (let x = 0; x < W; x += 6) fill(g, x, 20, x, H - 1, [168, 160, 148]);
  fill(g, 0, 20, W - 1, 20, [142, 134, 124]);

  // Slanted dark green kiosk roof
  for (let y = 4; y <= 8; y++) {
    const pad = Math.max(0, 7 - y);
    fill(g, 5 + pad, y, 34 - pad, y, y <= 5 ? [56, 140, 86] : [36, 104, 64]);
    px(g, 5 + pad, y, O);
    px(g, 34 - pad, y, O);
  }
  fill(g, 8, 3, 31, 3, O);
  fill(g, 5, 8, 34, 8, O);
  // Roof headline plaque
  fill(g, 12, 5, 27, 7, [250, 242, 214]);
  frame(g, 12, 5, 27, 7);
  for (let x = 14; x <= 25; x += 2) px(g, x, 6, O);

  // Kiosk body
  fill(g, 7, 9, 32, 20, [42, 114, 72]);
  frame(g, 7, 9, 32, 20);
  // Inner counter window
  fill(g, 10, 10, 29, 15, [48, 38, 34]);
  frame(g, 9, 9, 30, 15);
  // Warm hanging lamp
  fill(g, 19, 10, 20, 11, SUN_LIT);
  // Colorful magazines hanging along top rack
  const mags: RGB[] = [[232, 68, 56], [64, 160, 240], [250, 206, 48], [186, 98, 224], [84, 196, 110]];
  mags.forEach((c, i) => {
    const mx = 11 + i * 3 + (i > 1 ? 2 : 0);
    fill(g, mx, 12, mx + 2, 14, c);
    px(g, mx + 1, 12, CLOUD);
  });

  // Front newspaper stacks on lower wooden shelf
  fill(g, 9, 16, 30, 16, [186, 130, 68]);
  for (const sx of [11, 17, 23]) {
    fill(g, sx, 17, sx + 4, 19, [242, 238, 226]);
    fill(g, sx, 18, sx + 4, 18, [182, 178, 168]);
    px(g, sx + 1, 17, [74, 84, 98]);
    px(g, sx + 3, 17, [74, 84, 98]);
  }
  return g;
}

// --- 3 NEW UNCOMMON CARDS ---

function bakery(): Grid {
  const g = blank();
  sky(g, 19);
  cloud(g, 29, 2);
  sun(g, 5, 3);
  fill(g, 0, 20, W - 1, H - 1, [206, 194, 174]);
  for (let x = 0; x < W; x += 5) fill(g, x, 20, x, H - 1, [178, 166, 146]);

  // Chimney with warm baking steam
  fill(g, 29, 2, 32, 5, [154, 86, 62]);
  frame(g, 29, 2, 32, 5);
  px(g, 31, 0, CLOUD);
  px(g, 30, 1, CLOUD);

  // Cream plaster storefront
  fill(g, 4, 5, 35, 20, [246, 230, 196]);
  fill(g, 5, 6, 34, 6, [255, 246, 224]);
  frame(g, 4, 5, 35, 20);
  // Roof trim
  fill(g, 3, 4, 36, 5, [142, 82, 46]);
  frame(g, 3, 4, 36, 5);

  // Croissant / bread signboard
  fill(g, 13, 6, 26, 8, [112, 62, 32]);
  fill(g, 16, 7, 23, 7, [244, 182, 74]);
  px(g, 17, 7, [255, 220, 128]);
  px(g, 22, 7, [255, 220, 128]);

  // Chocolate & cream striped awning
  for (let x = 5; x <= 34; x++) {
    const brown = Math.floor((x - 5) / 3) % 2 === 0;
    fill(g, x, 10, x, 11, brown ? [152, 84, 44] : [255, 246, 226]);
  }
  for (let x = 5; x <= 34; x += 2) px(g, x, 12, O);

  // Warm display window with cake & loaves
  fill(g, 7, 13, 21, 19, [254, 228, 166]);
  frame(g, 6, 12, 22, 19, [112, 62, 32]);
  // Pink-frosted two-tier cake
  fill(g, 9, 17, 13, 18, [255, 248, 236]);
  fill(g, 9, 16, 13, 16, [246, 132, 168]);
  fill(g, 10, 15, 12, 15, [255, 248, 236]);
  px(g, 11, 14, [224, 44, 54]); // cherry
  // Golden loaves
  fill(g, 16, 17, 19, 18, [218, 146, 56]);
  px(g, 17, 17, [246, 194, 96]);

  // Wooden door
  fill(g, 25, 13, 32, 20, [142, 82, 46]);
  fill(g, 26, 14, 31, 16, [254, 232, 178]);
  px(g, 30, 18, SUN);
  frame(g, 25, 13, 32, 20);
  return g;
}

function coffee(): Grid {
  const g = blank();
  sky(g, 19);
  cloud(g, 3, 2);
  sun(g, 35, 3);
  fill(g, 0, 20, W - 1, H - 1, [184, 178, 170]);
  fill(g, 0, 20, W - 1, 20, [146, 140, 132]);

  // Roasted espresso brick café
  fill(g, 4, 6, 35, 20, [118, 72, 46]);
  for (let y = 7; y <= 19; y += 2) {
    fill(g, 4, y, 35, y, [94, 54, 34]);
  }
  frame(g, 4, 6, 35, 20);

  // Rooftop steaming coffee cup sign
  fill(g, 16, 2, 22, 5, [252, 248, 238]);
  fill(g, 17, 3, 21, 3, [112, 64, 34]);
  px(g, 23, 3, [252, 248, 238]);
  px(g, 23, 4, [252, 248, 238]);
  frame(g, 15, 2, 23, 6);
  px(g, 18, 0, CLOUD);
  px(g, 20, 1, CLOUD);

  // Forest green & cream striped awning
  for (let x = 5; x <= 34; x++) {
    const green = Math.floor((x - 5) / 3) % 2 === 0;
    fill(g, x, 9, x, 11, green ? [34, 110, 68] : [244, 236, 212]);
  }
  fill(g, 5, 12, 34, 12, O);

  // Warm café window with espresso machine silhouette
  fill(g, 7, 13, 20, 19, [252, 216, 134]);
  fill(g, 8, 17, 19, 19, [112, 68, 38]);
  fill(g, 10, 15, 13, 17, [168, 178, 190]); // espresso machine
  px(g, 16, 16, [255, 252, 242]); // mug
  frame(g, 6, 13, 21, 19, [48, 32, 24]);

  // Glass door
  fill(g, 24, 13, 31, 20, [44, 104, 68]);
  fill(g, 25, 14, 30, 17, [252, 224, 152]);
  px(g, 29, 18, SUN);
  frame(g, 24, 13, 31, 20);

  // Cute sidewalk café table on right
  fill(g, 33, 19, 37, 19, [252, 248, 238]);
  fill(g, 35, 20, 35, 22, O);
  fill(g, 34, 22, 36, 22, O);
  return g;
}

function bookstore(): Grid {
  const g = blank();
  sky(g, 19);
  cloud(g, 28, 2);
  sun(g, 6, 3);
  // Cobblestone lane
  fill(g, 0, 20, W - 1, H - 1, [166, 162, 158]);
  for (let y = 20; y < H; y += 2) {
    for (let x = (y % 4 ? 0 : 2); x < W; x += 4) px(g, x, y, [132, 128, 126]);
  }

  // Deep slate-teal wooden bookshop
  fill(g, 4, 4, 35, 20, [46, 94, 104]);
  fill(g, 5, 5, 34, 5, [76, 134, 144]);
  frame(g, 4, 4, 35, 20);
  // Roof cornice
  fill(g, 3, 3, 36, 4, [96, 56, 36]);
  frame(g, 3, 3, 36, 4);

  // Open-book signboard centered near top
  fill(g, 15, 6, 24, 9, [252, 242, 210]);
  fill(g, 19, 6, 20, 9, [196, 176, 134]);
  frame(g, 14, 5, 25, 9, [132, 74, 38]);

  // Two golden bow windows packed with colorful book spines
  const spines: RGB[] = [[218, 60, 56], [244, 194, 54], [62, 158, 92], [72, 134, 216], [176, 92, 204]];
  for (const wx of [6, 24]) {
    fill(g, wx, 11, wx + 9, 19, [250, 220, 148]);
    // 2 shelves of tiny books
    fill(g, wx + 1, 14, wx + 8, 14, [118, 66, 28]);
    fill(g, wx + 1, 18, wx + 8, 18, [118, 66, 28]);
    for (let bx = 0; bx < 8; bx++) {
      const c1 = spines[(bx + wx) % spines.length];
      const c2 = spines[(bx * 2 + 1) % spines.length];
      fill(g, wx + 1 + bx, 12, wx + 1 + bx, 13, c1);
      fill(g, wx + 1 + bx, 16, wx + 1 + bx, 17, c2);
    }
    frame(g, wx, 11, wx + 9, 19, [96, 56, 36]);
  }

  // Center mahogany door with arched window
  fill(g, 17, 12, 22, 20, [122, 64, 34]);
  fill(g, 18, 13, 21, 15, [252, 228, 164]);
  px(g, 21, 17, SUN);
  frame(g, 17, 12, 22, 20);
  return g;
}

// --- 3 NEW RARE CARDS (Light Blue Outline) ---

function sushiBar(): Grid {
  const g = blank();
  // Soft sunset twilight sky
  for (let y = 0; y <= 19; y++) {
    const c: RGB =
      y < 6 ? [78, 96, 156] : y < 12 ? [136, 126, 186] : y < 16 ? [216, 156, 170] : [248, 202, 164];
    fill(g, 0, y, W - 1, y, c);
  }
  fill(g, 0, 20, W - 1, H - 1, [82, 86, 102]);
  fill(g, 0, 20, W - 1, 20, [56, 60, 74]);

  // Curved Japanese dark-slate tiled roof
  fill(g, 2, 6, 37, 8, [46, 56, 82]);
  fill(g, 5, 4, 34, 6, [62, 74, 104]);
  fill(g, 9, 3, 30, 4, [82, 98, 134]);
  px(g, 1, 7, [46, 56, 82]);
  px(g, 38, 7, [46, 56, 82]);
  frame(g, 2, 6, 37, 8);
  fill(g, 8, 2, 31, 2, O);

  // Warm cedar facade
  fill(g, 5, 9, 34, 20, [224, 180, 122]);
  fill(g, 5, 9, 7, 20, [142, 88, 46]);
  fill(g, 32, 9, 34, 20, [142, 88, 46]);
  frame(g, 5, 9, 34, 20);

  // Glowing counter window with nigiri plates
  fill(g, 8, 11, 31, 19, [255, 230, 158]);
  fill(g, 8, 16, 31, 19, [166, 108, 56]); // wooden bar
  // Tiny salmon & tuna sushi pieces
  for (const sx of [11, 18, 25]) {
    fill(g, sx, 15, sx + 3, 15, [252, 250, 244]); // rice
    fill(g, sx, 14, sx + 3, 14, sx === 18 ? [220, 56, 56] : [250, 132, 78]); // tuna/salmon
  }

  // Indigo noren curtains hanging along top of window
  for (const nx of [9, 15, 21, 27]) {
    fill(g, nx, 9, nx + 3, 12, [34, 64, 128]);
    px(g, nx + 1, 10, [242, 246, 255]);
    px(g, nx + 2, 11, [242, 246, 255]);
  }

  // Glowing red paper lanterns on both eaves
  for (const lx of [5, 33]) {
    fill(g, lx, 10, lx + 1, 13, [238, 62, 54]);
    px(g, lx, 11, [255, 192, 120]);
    px(g, lx, 9, O);
    px(g, lx + 1, 9, O);
    px(g, lx, 14, O);
    px(g, lx + 1, 14, O);
  }
  return g;
}

function cinema(): Grid {
  const g = blank();
  // Evening blue sky with stars
  for (let y = 0; y <= 20; y++) fill(g, 0, y, W - 1, y, y < 8 ? [24, 34, 72] : [42, 58, 108]);
  for (const [x, y] of [[3, 2], [9, 4], [35, 2], [31, 5], [20, 1]] as const) px(g, x, y, SUN_LIT);
  fill(g, 0, 21, W - 1, H - 1, [68, 68, 84]);
  // Red carpet runner
  fill(g, 15, 21, 24, H - 1, [196, 36, 48]);
  fill(g, 16, 21, 23, H - 1, [224, 54, 64]);

  // Art-deco cream & crimson theater facade
  fill(g, 4, 5, 35, 21, [164, 42, 56]);
  fill(g, 6, 6, 33, 10, [224, 196, 144]);
  frame(g, 4, 5, 35, 21);
  // Stepped crown top
  fill(g, 12, 2, 27, 5, [196, 48, 60]);
  fill(g, 15, 3, 24, 4, [252, 214, 78]);
  frame(g, 12, 2, 27, 5);

  // Projecting glowing marquee canopy
  fill(g, 3, 9, 36, 13, [254, 244, 194]);
  frame(g, 3, 9, 36, 13, [196, 38, 48]);
  // Golden chasing bulbs along marquee rim
  for (let x = 4; x <= 35; x += 2) {
    px(g, x, 9, SUN_LIT);
    px(g, x, 13, SUN_LIT);
  }
  // Bold pixel "FILM" bars on marquee
  fill(g, 8, 11, 13, 11, O);
  fill(g, 16, 11, 23, 11, [206, 42, 52]);
  fill(g, 26, 11, 31, 11, O);

  // Two framed movie posters + glowing center ticket booth
  fill(g, 7, 15, 11, 19, [78, 166, 242]);
  px(g, 9, 17, SUN);
  frame(g, 6, 14, 12, 20, [250, 206, 64]);

  fill(g, 28, 15, 32, 19, [168, 92, 230]);
  px(g, 30, 17, [255, 160, 210]);
  frame(g, 27, 14, 33, 20, [250, 206, 64]);

  // Ticket booth
  fill(g, 16, 15, 23, 21, [120, 24, 36]);
  fill(g, 17, 16, 22, 18, [255, 236, 154]);
  px(g, 19, 17, [60, 40, 32]);
  px(g, 20, 17, [60, 40, 32]);
  frame(g, 16, 15, 23, 21, [240, 190, 56]);
  return g;
}

function toyShop(): Grid {
  const g = blank();
  sky(g, 19);
  sun(g, 35, 3);
  cloud(g, 3, 2);
  fill(g, 0, 20, W - 1, H - 1, [216, 204, 184]);
  for (let x = 0; x < W; x += 4) fill(g, x, 20, x, H - 1, [188, 176, 158]);

  // Storybook blue & gold toy emporium
  fill(g, 3, 5, 36, 20, [56, 134, 212]);
  fill(g, 4, 6, 35, 6, [104, 182, 246]);
  frame(g, 3, 5, 36, 20);
  // Peaked red gable roof with golden star
  for (let y = 1; y <= 5; y++) {
    const pad = (5 - y) * 2;
    fill(g, 3 + pad, y, 36 - pad, y, y <= 2 ? [242, 84, 76] : [206, 46, 52]);
    px(g, 3 + pad, y, O);
    px(g, 36 - pad, y, O);
  }
  fill(g, 19, 2, 20, 3, SUN_LIT);
  px(g, 18, 3, SUN);
  px(g, 21, 3, SUN);

  // Rainbow-accented banner stripe
  const flags: RGB[] = [[242, 74, 74], [254, 212, 56], [76, 204, 108], [168, 106, 240]];
  for (let x = 5; x <= 34; x++) fill(g, x, 8, x, 9, flags[Math.floor((x - 5) / 3) % flags.length]);
  fill(g, 4, 10, 35, 10, [252, 214, 74]);

  // Left showcase window: pixel teddy bear & blocks
  fill(g, 6, 12, 16, 19, [254, 244, 210]);
  frame(g, 5, 11, 17, 19, [250, 204, 68]);
  fill(g, 8, 15, 11, 18, [186, 120, 62]); // teddy bear
  px(g, 8, 14, [186, 120, 62]);
  px(g, 11, 14, [186, 120, 62]);
  px(g, 9, 16, O);
  px(g, 10, 16, O);
  fill(g, 13, 17, 15, 18, [232, 62, 62]); // toy block
  fill(g, 14, 15, 15, 16, [64, 186, 98]);

  // Right showcase window: shiny toy robot
  fill(g, 23, 12, 33, 19, [254, 244, 210]);
  frame(g, 22, 11, 34, 19, [250, 204, 68]);
  fill(g, 26, 13, 30, 14, [164, 180, 200]); // robot head
  px(g, 28, 12, [240, 60, 60]); // antenna
  px(g, 27, 14, [70, 236, 255]);
  px(g, 29, 14, [70, 236, 255]);
  fill(g, 26, 15, 30, 18, [118, 136, 162]); // body
  px(g, 28, 16, SUN);

  // Arched bright red door in center
  fill(g, 18, 13, 21, 20, [218, 48, 56]);
  fill(g, 19, 14, 20, 16, [255, 242, 182]);
  frame(g, 18, 13, 21, 20);
  return g;
}

// --- 1 NEW EPIC CARD (Purple Outline) ---

function grandHotel(): Grid {
  const g = blank();
  // Royal purple-indigo starry night sky
  for (let y = 0; y <= 21; y++) {
    const c: RGB =
      y < 6 ? [28, 18, 56] : y < 12 ? [44, 26, 84] : y < 17 ? [68, 36, 112] : [96, 50, 136];
    fill(g, 0, y, W - 1, y, c);
  }
  for (const [x, y] of [[2, 2], [6, 5], [11, 1], [36, 2], [32, 6], [28, 1], [4, 10], [36, 9]] as const) {
    px(g, x, y, [255, 246, 196]);
  }
  // Marble plaza & grand red carpet
  fill(g, 0, 22, W - 1, H - 1, [64, 58, 86]);
  fill(g, 0, 22, W - 1, 22, [118, 108, 146]);
  fill(g, 16, 22, 23, H - 1, [196, 30, 58]);
  fill(g, 17, 22, 22, H - 1, [232, 52, 78]);

  // Side hotel wings (left & right)
  fill(g, 3, 11, 11, 22, [218, 204, 230]);
  fill(g, 28, 11, 36, 22, [218, 204, 230]);
  fill(g, 3, 10, 11, 11, [128, 70, 182]);
  fill(g, 28, 10, 36, 11, [128, 70, 182]);
  frame(g, 3, 10, 11, 22);
  frame(g, 28, 10, 36, 22);

  // Main central luxury tower
  fill(g, 11, 5, 28, 22, [242, 232, 248]);
  fill(g, 12, 6, 13, 21, [255, 250, 255]); // lit left face
  fill(g, 26, 6, 27, 21, [202, 186, 218]); // shaded right face
  frame(g, 11, 5, 28, 22);

  // Ornate purple & gold penthouse roof + spire
  fill(g, 13, 3, 26, 5, [112, 54, 174]);
  fill(g, 15, 2, 24, 3, [148, 78, 214]);
  fill(g, 12, 5, 27, 5, [246, 198, 62]); // gold frieze
  fill(g, 19, 0, 20, 2, [255, 230, 108]); // golden spire
  frame(g, 13, 3, 26, 5);

  // Glowing golden rows of hotel windows on tower & wings
  for (const wy of [7, 10, 13]) {
    for (const wx of [14, 18, 21, 24]) {
      fill(g, wx, wy, wx + 1, wy + 1, wy === 7 ? SUN_LIT : [252, 212, 92]);
    }
  }
  for (const wy of [13, 17]) {
    for (const wx of [5, 8, 30, 33]) {
      fill(g, wx, wy, wx + 1, wy + 1, [252, 212, 92]);
    }
  }

  // Grand gold-trimmed entrance canopy & glowing lobby doors
  fill(g, 14, 16, 25, 17, [196, 36, 66]);
  fill(g, 14, 16, 25, 16, [252, 208, 72]);
  frame(g, 14, 16, 25, 17);
  fill(g, 15, 18, 24, 22, [255, 232, 138]);
  fill(g, 19, 18, 20, 22, [132, 86, 32]); // door frame divider
  frame(g, 15, 18, 24, 22, [132, 86, 32]);
  // Tiny flanking golden lamp posts
  px(g, 13, 19, SUN_LIT);
  fill(g, 13, 20, 13, 22, O);
  px(g, 26, 19, SUN_LIT);
  fill(g, 26, 20, 26, 22, O);
  return g;
}

// --- 2 MORE RARE CARDS ---

function aquarium(): Grid {
  const g = blank();
  for (let y = 0; y <= 18; y++) {
    fill(g, 0, y, W - 1, y, y < 8 ? [38, 50, 96] : y < 14 ? [70, 92, 148] : [118, 146, 194]);
  }
  const stars: ReadonlyArray<readonly [number, number]> = [[3, 2], [9, 4], [34, 2], [28, 6], [17, 1]];
  for (const [x, y] of stars) px(g, x, y, [255, 246, 196]);

  fill(g, 3, 6, 36, 21, [32, 60, 90]);
  fill(g, 3, 6, 36, 7, [92, 138, 176]);
  frame(g, 3, 6, 36, 21);

  fill(g, 11, 2, 28, 5, [252, 238, 172]);
  frame(g, 11, 2, 28, 5, [56, 74, 110]);
  fill(g, 14, 3, 17, 4, [58, 156, 220]);
  px(g, 13, 3, [58, 156, 220]);
  px(g, 13, 4, [58, 156, 220]);
  fill(g, 21, 3, 24, 4, [240, 120, 96]);
  px(g, 20, 3, [240, 120, 96]);
  px(g, 20, 4, [240, 120, 96]);

  fill(g, 5, 9, 34, 20, [24, 80, 124]);
  fill(g, 5, 9, 34, 9, [86, 190, 226]);
  fill(g, 5, 19, 34, 20, [38, 112, 124]);
  frame(g, 4, 8, 35, 20, [20, 42, 64]);

  for (let x = 7; x <= 31; x += 6) {
    for (let y = 10; y <= 18; y++) px(g, x + Math.floor((y - 10) * 0.7), y, [96, 196, 232]);
  }

  const fish: ReadonlyArray<readonly [number, number, RGB]> = [
    [8, 13, [250, 196, 70]],
    [16, 11, [250, 112, 92]],
    [24, 15, [246, 236, 140]],
    [29, 11, [124, 220, 180]],
  ];
  for (const [fx, fy, c] of fish) {
    fill(g, fx, fy, fx + 3, fy, c);
    px(g, fx + 4, fy - 1, c);
    px(g, fx + 4, fy + 1, c);
    px(g, fx + 1, fy, O);
  }

  fill(g, 6, 19, 33, 20, [204, 176, 118]);
  const coral: ReadonlyArray<readonly [number, number, RGB]> = [
    [8, 3, [240, 108, 132]],
    [12, 4, [246, 146, 102]],
    [28, 3, [232, 96, 150]],
    [31, 2, [252, 170, 120]],
  ];
  for (const [cx, ch, cc] of coral) {
    for (let i = 0; i < ch; i++) px(g, cx + (i % 2), 18 - i, cc);
  }
  const bubbles: ReadonlyArray<readonly [number, number]> = [[10, 16], [20, 13], [26, 17], [32, 14]];
  for (const [bx, by] of bubbles) disc(g, bx, by, 0.7, [224, 246, 255]);
  return g;
}

function planetarium(): Grid {
  const g = blank();
  for (let y = 0; y < 20; y++) {
    fill(g, 0, y, W - 1, y, y < 7 ? [22, 18, 54] : y < 13 ? [44, 32, 94] : [78, 56, 138]);
  }
  const stars: ReadonlyArray<readonly [number, number]> = [
    [3, 2], [8, 5], [33, 2], [29, 4], [36, 7], [13, 1], [21, 3], [5, 9], [35, 11], [2, 14],
  ];
  for (const [x, y] of stars) px(g, x, y, [255, 248, 200]);
  for (let i = 0; i < 16; i++) {
    const x = (i * 7 + 3) % 37;
    const y = 2 + Math.floor(i * 0.8);
    if (y < 18) px(g, x, y, [188, 176, 240]);
  }

  disc(g, 30, 6, 3.2, [240, 168, 110]);
  disc(g, 29, 5, 1.2, [255, 210, 160]);
  fill(g, 24, 6, 36, 6, [214, 226, 252]);
  px(g, 23, 6, [214, 226, 252]);
  px(g, 37, 6, [214, 226, 252]);

  fill(g, 0, 20, W - 1, H - 1, [50, 46, 88]);
  fill(g, 0, 20, W - 1, 20, [92, 84, 140]);

  for (let y = 8; y <= 20; y++) {
    const half = Math.round(Math.sqrt(Math.max(0, 144 - (20 - y) ** 2)));
    if (half <= 0) continue;
    fill(g, 20 - half, y, 20 + half, y, [206, 216, 236]);
    px(g, 20 - half, y, O);
    px(g, 20 + half, y, O);
    if (half > 2) fill(g, 21, y, 21 + half - 2, y, [232, 240, 252]);
  }
  fill(g, 7, 20, 33, 20, [232, 240, 252]);
  fill(g, 7, 21, 33, 21, O);
  fill(g, 8, 22, 32, 22, [110, 104, 158]);

  for (let i = 0; i < 9; i++) {
    px(g, 20 - Math.floor(i * 0.5), 12 - Math.floor(i * 0.9), [40, 48, 82]);
  }
  fill(g, 13, 4, 16, 5, [70, 82, 120]);
  px(g, 12, 3, [70, 82, 120]);

  fill(g, 17, 18, 23, 22, [32, 36, 64]);
  fill(g, 18, 19, 22, 21, [126, 206, 246]);

  px(g, 12, 22, [240, 206, 150]);
  px(g, 12, 23, [60, 120, 200]);
  px(g, 28, 22, [240, 206, 150]);
  px(g, 28, 23, [200, 80, 90]);
  return g;
}

// --- 2 MORE EPIC CARDS ---

function resort(): Grid {
  const g = blank();
  sky(g, 15);
  sun(g, 34, 3);
  cloud(g, 3, 2);
  cloud(g, 24, 4);

  for (let y = 16; y <= 19; y++) {
    fill(g, 0, y, W - 1, y, y === 16 ? [70, 170, 226] : [46, 138, 204]);
  }
  for (let x = 2; x < W; x += 7) px(g, x, 18, [214, 244, 255]);

  fill(g, 0, 20, W - 1, H - 1, [244, 220, 168]);
  fill(g, 0, 20, W - 1, 20, [252, 236, 196]);

  fill(g, 8, 6, 31, 19, [252, 250, 242]);
  fill(g, 8, 6, 31, 7, [64, 176, 186]);
  fill(g, 8, 6, 8, 19, [230, 228, 220]);
  frame(g, 8, 6, 31, 19);

  fill(g, 13, 3, 26, 5, [252, 226, 132]);
  frame(g, 13, 3, 26, 5, [60, 148, 160]);
  fill(g, 15, 4, 24, 4, [64, 176, 186]);

  for (const wy of [9, 12, 15]) {
    fill(g, 9, wy + 2, 30, wy + 2, [222, 240, 240]);
    for (let wx = 10; wx <= 28; wx += 4) {
      fill(g, wx, wy, wx + 2, wy + 1, [126, 208, 244]);
      px(g, wx, wy, [236, 250, 255]);
    }
  }

  fill(g, 17, 17, 22, 19, [64, 176, 186]);
  fill(g, 18, 18, 21, 19, [244, 214, 120]);

  const palm = (tx: number, ty: number) => {
    fill(g, tx, ty, tx, H - 3, [150, 100, 56]);
    px(g, tx + 1, ty + 2, [150, 100, 56]);
    const fronds: ReadonlyArray<readonly [number, number]> = [
      [-3, -2], [-2, -3], [0, -3], [2, -3], [3, -2], [-4, -1], [4, -1], [0, -4],
    ];
    for (const [dx, dy] of fronds) {
      px(g, tx + dx, ty + dy, [58, 154, 82]);
      px(g, tx + dx * 2, ty + dy + 1, [42, 122, 66]);
    }
    px(g, tx + 1, ty - 1, [120, 190, 110]);
  };
  palm(4, 11);
  palm(35, 12);

  fill(g, 24, 22, 36, 25, [126, 216, 240]);
  frame(g, 23, 21, 37, 26, [236, 250, 255]);
  fill(g, 25, 23, 27, 23, [236, 250, 255]);
  px(g, 31, 24, [244, 246, 252]);

  fill(g, 4, 22, 10, 22, [232, 76, 96]);
  fill(g, 5, 21, 9, 21, [252, 132, 148]);
  fill(g, 7, 22, 7, 24, [240, 240, 244]);
  return g;
}

function stadium(): Grid {
  const g = blank();
  sky(g, 15);
  cloud(g, 2, 2);
  cloud(g, 30, 3);

  const tower = (x: number) => {
    fill(g, x, 3, x, 13, [120, 128, 142]);
    fill(g, x - 2, 1, x + 2, 2, [70, 76, 90]);
    for (let i = -2; i <= 2; i++) px(g, x + i, 2, [255, 246, 180]);
  };
  tower(6);
  tower(33);

  fill(g, 0, 20, W - 1, H - 1, [78, 112, 84]);
  fill(g, 0, 20, W - 1, 20, [110, 150, 108]);

  for (let y = 9; y <= 22; y++) {
    const half = Math.round(18 * Math.sqrt(Math.max(0, 1 - ((y - 21) / 13) ** 2)));
    if (half <= 0) continue;
    const l = 20 - half;
    const r = 20 + half;
    fill(g, l, y, l + 2, y, [206, 64, 64]);
    fill(g, r - 2, y, r, y, [206, 64, 64]);
    if (y <= 12) fill(g, l, y, r, y, [176, 52, 56]);
    px(g, l, y, O);
    px(g, r, y, O);
    if (y >= 13 && y <= 19) {
      for (let x = l + 3; x < r - 2; x += 3) px(g, x, y, (x + y) % 2 ? [246, 220, 140] : [232, 240, 250]);
    }
  }

  for (let y = 15; y <= 24; y++) {
    const half = Math.round(13 * Math.sqrt(Math.max(0, 1 - ((y - 24) / 12) ** 2)));
    if (half <= 0) continue;
    fill(g, 20 - half, y, 20 + half, y, y === 15 ? [96, 196, 112] : [62, 170, 88]);
  }
  fill(g, 12, 19, 28, 19, [240, 248, 232]);
  for (let y = 19; y <= 24; y++) {
    px(g, 12, y, [240, 248, 232]);
    px(g, 28, y, [240, 248, 232]);
  }
  fill(g, 16, 20, 24, 20, [240, 248, 232]);
  for (let y = 20; y <= 24; y++) {
    px(g, 16, y, [240, 248, 232]);
    px(g, 24, y, [240, 248, 232]);
  }

  fill(g, 15, 6, 25, 9, [30, 34, 52]);
  frame(g, 15, 6, 25, 9, [110, 118, 136]);
  for (let x = 17; x <= 23; x += 2) px(g, x, 7, [255, 220, 90]);
  fill(g, 18, 9, 18, 11, [120, 128, 142]);
  fill(g, 22, 9, 22, 11, [120, 128, 142]);
  return g;
}

// --- 4 LEGENDARY CARDS (Golden/Yellow Border) ---

function casino(): Grid {
  const g = blank();
  for (let y = 0; y <= 18; y++) {
    fill(g, 0, y, W - 1, y, y < 8 ? [40, 18, 54] : y < 14 ? [70, 30, 80] : [110, 58, 100]);
  }
  const stars: ReadonlyArray<readonly [number, number]> = [[2, 2], [8, 4], [36, 2], [31, 5], [18, 1]];
  for (const [x, y] of stars) px(g, x, y, [255, 236, 168]);

  fill(g, 0, 19, W - 1, H - 1, [46, 30, 40]);
  fill(g, 0, 19, W - 1, 19, [96, 60, 60]);

  fill(g, 4, 7, 35, 21, [196, 144, 36]);
  fill(g, 4, 7, 35, 8, [252, 214, 96]);
  fill(g, 5, 9, 5, 20, [252, 226, 128]);
  fill(g, 34, 9, 34, 20, [150, 98, 18]);
  frame(g, 4, 7, 35, 21, [70, 40, 8]);

  fill(g, 10, 2, 29, 6, [40, 18, 54]);
  frame(g, 10, 2, 29, 6, [252, 200, 70]);
  for (let x = 12; x <= 27; x += 3) px(g, x, 3, [255, 226, 110]);
  for (let x = 12; x <= 27; x += 3) px(g, x, 5, [255, 226, 110]);
  fill(g, 15, 4, 24, 4, [252, 96, 120]);

  for (let x = 6; x <= 33; x += 2) {
    px(g, x, 9, [255, 238, 150]);
    px(g, x, 20, [255, 238, 150]);
  }

  fill(g, 14, 12, 25, 21, [46, 24, 40]);
  for (let y = 12; y <= 21; y++) {
    const half = y === 12 ? 2 : y === 13 ? 4 : 5;
    fill(g, 20 - half, y, 19 + half, y, [70, 34, 54]);
  }
  fill(g, 15, 14, 24, 21, [252, 190, 90]);
  fill(g, 16, 15, 23, 21, [255, 224, 150]);
  frame(g, 14, 12, 25, 21, [70, 40, 8]);

  disc(g, 9, 23, 2.2, [232, 60, 72]);
  disc(g, 9, 23, 1.2, [255, 246, 236]);
  px(g, 8, 23, [232, 60, 72]);
  px(g, 10, 23, [232, 60, 72]);
  disc(g, 31, 23, 2.2, [60, 108, 210]);
  disc(g, 31, 23, 1.2, [255, 246, 236]);

  fill(g, 18, 23, 21, 25, [252, 250, 240]);
  frame(g, 18, 23, 21, 25, [70, 40, 8]);
  px(g, 19, 24, O);
  px(g, 20, 24, O);

  const glints: ReadonlyArray<readonly [number, number]> = [[12, 10], [27, 14], [8, 15], [32, 10]];
  for (const [x, y] of glints) {
    px(g, x, y, [255, 252, 214]);
    px(g, x - 1, y, [255, 236, 150]);
    px(g, x + 1, y, [255, 236, 150]);
  }
  return g;
}

function themePark(): Grid {
  const g = blank();
  for (let y = 0; y <= 20; y++) {
    fill(g, 0, y, W - 1, y, y < 6 ? [30, 24, 72] : y < 12 ? [66, 42, 108] : y < 17 ? [130, 70, 120] : [200, 120, 110]);
  }
  const stars: ReadonlyArray<readonly [number, number]> = [[3, 2], [9, 4], [34, 2], [29, 6], [20, 1], [14, 8]];
  for (const [x, y] of stars) px(g, x, y, [255, 244, 190]);

  fill(g, 0, 21, W - 1, H - 1, [58, 38, 62]);
  fill(g, 0, 21, W - 1, 21, [98, 62, 96]);

  const burst = (cx: number, cy: number, c: RGB) => {
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      px(g, cx + Math.round(Math.cos(a) * 2), cy + Math.round(Math.sin(a) * 2), c);
      px(g, cx + Math.round(Math.cos(a) * 3.4), cy + Math.round(Math.sin(a) * 3.4), [255, 246, 214]);
    }
  };
  burst(6, 4, [255, 160, 200]);
  burst(33, 5, [160, 226, 255]);

  disc(g, 14, 14, 9.4, [250, 210, 100]);
  disc(g, 14, 14, 8.2, [48, 32, 76]);
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    for (let r = 1; r <= 8; r++) px(g, 14 + Math.round(Math.cos(a) * r), 14 + Math.round(Math.sin(a) * r), [206, 158, 74]);
  }
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const cx = 14 + Math.round(Math.cos(a) * 8.6);
    const cy = 14 + Math.round(Math.sin(a) * 8.6);
    fill(g, cx - 1, cy, cx + 1, cy + 1, i % 2 ? [236, 92, 120] : [96, 186, 240]);
    px(g, cx, cy - 1, [250, 210, 100]);
  }
  fill(g, 13, 23, 14, 26, [120, 82, 48]);
  fill(g, 15, 23, 16, 26, [96, 62, 36]);

  for (let x = 24; x <= 38; x++) {
    const y = 22 - Math.round(3 * Math.sin((x - 24) * 0.55));
    px(g, x, y, [236, 108, 140]);
    if (x % 2 === 0) fill(g, x, y + 1, x, 26, [88, 56, 92]);
  }

  fill(g, 24, 18, 38, 19, [252, 208, 96]);
  fill(g, 26, 19, 36, 26, [46, 28, 56]);
  fill(g, 27, 20, 35, 26, [252, 178, 92]);
  fill(g, 29, 20, 33, 26, [36, 22, 48]);
  frame(g, 25, 17, 37, 26, [128, 70, 42]);
  px(g, 30, 18, [252, 240, 180]);
  return g;
}

function skyscraper(): Grid {
  const g = blank();
  for (let y = 0; y <= 18; y++) {
    fill(g, 0, y, W - 1, y, y < 5 ? [86, 62, 138] : y < 10 ? [186, 104, 122] : y < 14 ? [238, 150, 110] : [252, 204, 140]);
  }
  sun(g, 32, 8);
  cloud(g, 2, 3);
  cloud(g, 22, 5);

  fill(g, 0, 19, W - 1, H - 1, [70, 62, 90]);
  fill(g, 0, 19, W - 1, 19, [110, 100, 132]);

  fill(g, 13, 8, 26, 26, [236, 190, 88]);
  fill(g, 13, 8, 14, 26, [252, 224, 142]);
  fill(g, 25, 8, 26, 26, [184, 132, 44]);
  fill(g, 15, 5, 24, 8, [240, 200, 104]);
  fill(g, 17, 3, 22, 5, [246, 214, 128]);
  fill(g, 19, 0, 20, 3, [255, 240, 168]);
  px(g, 19, 0, [255, 252, 224]);
  frame(g, 13, 8, 26, 26, [96, 60, 18]);
  frame(g, 15, 5, 24, 8, [96, 60, 18]);
  frame(g, 17, 3, 22, 5, [96, 60, 18]);

  for (let wy = 10; wy <= 24; wy += 2) {
    for (let wx = 16; wx <= 23; wx += 2) {
      px(g, wx, wy, (wx + wy) % 4 ? [252, 244, 176] : [124, 96, 64]);
    }
  }

  fill(g, 5, 14, 12, 26, [214, 166, 78]);
  fill(g, 27, 14, 34, 26, [196, 146, 64]);
  frame(g, 5, 14, 12, 26, [96, 60, 18]);
  frame(g, 27, 14, 34, 26, [96, 60, 18]);
  for (let wy = 16; wy <= 24; wy += 2) {
    for (const wx of [6, 8, 10, 28, 30, 32]) px(g, wx, wy, (wx + wy) % 4 ? [252, 236, 160] : [112, 86, 56]);
  }

  fill(g, 17, 22, 22, 26, [120, 80, 36]);
  fill(g, 18, 23, 21, 26, [252, 240, 190]);
  px(g, 19, 12, [252, 250, 228]);
  px(g, 8, 9, [80, 70, 80]);
  px(g, 9, 9, [80, 70, 80]);
  return g;
}

function yacht(): Grid {
  const g = blank();
  sky(g, 12);
  sun(g, 6, 3);
  cloud(g, 20, 2);
  cloud(g, 30, 5);

  for (let y = 13; y <= 20; y++) fill(g, 0, y, W - 1, y, y < 16 ? [58, 150, 210] : [36, 116, 180]);
  for (let x = 1; x < W; x += 5) px(g, x, 16, [212, 242, 255]);
  for (let x = 3; x < W; x += 7) px(g, x, 19, [150, 216, 250]);
  for (let x = 0; x < W; x++) px(g, x, 13, [96, 152, 168]);

  for (let y = 17; y <= 22; y++) {
    const inset = Math.max(0, y - 19) * 2;
    fill(g, 4 + inset, y, 35 - inset, y, y === 17 ? [255, 255, 250] : y === 18 ? [244, 246, 250] : [222, 228, 240]);
  }
  fill(g, 4, 17, 35, 17, [255, 255, 252]);
  fill(g, 6, 20, 33, 20, [252, 208, 86]);
  fill(g, 8, 22, 31, 22, [58, 66, 86]);
  frame(g, 4, 17, 35, 22, [28, 36, 56]);
  fill(g, 35, 18, 38, 21, [252, 252, 248]);
  px(g, 38, 20, [28, 36, 56]);

  fill(g, 10, 13, 27, 16, [250, 250, 246]);
  fill(g, 10, 13, 27, 13, [255, 255, 252]);
  fill(g, 12, 11, 21, 13, [246, 248, 252]);
  frame(g, 10, 13, 27, 16, [40, 50, 66]);
  frame(g, 12, 11, 21, 13, [40, 50, 66]);
  for (let x = 13; x <= 25; x += 3) fill(g, x, 14, x + 1, 14, [110, 178, 224]);
  for (let x = 13; x <= 20; x += 3) fill(g, x, 12, x + 1, 12, [110, 178, 224]);
  fill(g, 10, 16, 27, 16, [252, 214, 96]);

  fill(g, 24, 5, 24, 13, [180, 140, 80]);
  fill(g, 25, 5, 28, 7, [232, 64, 82]);
  px(g, 25, 6, [252, 150, 160]);

  for (let x = 8; x <= 30; x += 4) px(g, x, 19, [120, 176, 210]);
  for (let x = 2; x <= 12; x += 2) px(g, x, 23, [226, 246, 255]);

  px(g, 15, 4, [70, 80, 96]);
  px(g, 16, 3, [70, 80, 96]);
  px(g, 17, 4, [70, 80, 96]);
  return g;
}

// --- 3 MYTHIC CARDS (Red Border) ---

function spaceStation(): Grid {
  const g = blank();
  for (let y = 0; y < H; y++) fill(g, 0, y, W - 1, y, y < 10 ? [12, 10, 34] : y < 18 ? [22, 16, 52] : [34, 20, 62]);
  const starPts: ReadonlyArray<readonly [number, number]> = [
    [2, 2], [7, 5], [13, 2], [19, 4], [25, 1], [31, 3], [37, 6], [5, 10], [34, 11], [28, 8], [10, 8], [22, 7],
  ];
  for (const [x, y] of starPts) px(g, x, y, [255, 250, 220]);

  disc(g, 28, 21, 9, [206, 78, 62]);
  disc(g, 27, 19, 5, [236, 118, 88]);
  fill(g, 19, 20, 37, 20, [252, 160, 120]);
  fill(g, 20, 22, 36, 22, [178, 58, 54]);
  fill(g, 15, 21, 41, 21, [252, 196, 156]);

  fill(g, 7, 13, 22, 18, [226, 232, 242]);
  fill(g, 7, 13, 22, 13, [255, 255, 255]);
  fill(g, 9, 15, 20, 16, [96, 108, 130]);
  frame(g, 7, 13, 22, 18, [30, 36, 56]);
  fill(g, 17, 10, 23, 14, [236, 80, 72]);
  frame(g, 17, 10, 23, 14, [72, 22, 24]);
  fill(g, 19, 10, 21, 10, [255, 212, 120]);

  for (const wy of [9, 13]) {
    fill(g, 1, wy, 6, wy + 3, [56, 92, 168]);
    fill(g, 1, wy, 6, wy, [120, 172, 236]);
    for (let x = 2; x <= 5; x += 2) fill(g, x, wy, x, wy + 3, [34, 56, 110]);
    frame(g, 1, wy, 6, wy + 3, [28, 38, 66]);
  }

  fill(g, 24, 4, 24, 10, [190, 200, 216]);
  disc(g, 24, 3, 1.6, [236, 242, 250]);
  px(g, 24, 1, [255, 120, 110]);

  fill(g, 4, 19, 8, 20, [120, 200, 250]);
  px(g, 6, 21, [230, 250, 255]);
  return g;
}

function diamondMine(): Grid {
  const g = blank();
  for (let y = 0; y < H; y++) fill(g, 0, y, W - 1, y, y < 4 ? [38, 28, 30] : [62, 44, 42]);
  for (let x = 0; x < W; x += 4) {
    for (let y = 1; y < H; y += 3) px(g, x + (y % 2), y, [48, 34, 34]);
  }

  disc(g, 20, 15, 11, [26, 18, 24]);
  disc(g, 20, 16, 9, [52, 26, 34]);

  fill(g, 16, 9, 24, 9, [255, 168, 176]);
  fill(g, 15, 10, 25, 12, [240, 92, 112]);
  fill(g, 16, 13, 24, 13, [204, 52, 82]);
  fill(g, 17, 14, 23, 15, [166, 30, 62]);
  fill(g, 18, 16, 22, 17, [120, 16, 44]);
  fill(g, 17, 10, 19, 11, [255, 226, 232]);
  px(g, 20, 8, [255, 240, 244]);
  px(g, 21, 9, [255, 200, 210]);
  frame(g, 15, 9, 25, 12, [90, 10, 34]);

  const glints: ReadonlyArray<readonly [number, number]> = [[13, 8], [27, 11], [12, 16], [28, 18], [20, 4]];
  for (const [x, y] of glints) {
    px(g, x, y, [255, 250, 220]);
    px(g, x - 1, y, [255, 200, 210]);
    px(g, x + 1, y, [255, 200, 210]);
    px(g, x, y - 1, [255, 200, 210]);
  }

  for (let x = 4; x <= 36; x += 2) px(g, x, 23, [130, 100, 76]);
  for (let x = 4; x <= 36; x += 2) px(g, x, 24, [86, 62, 48]);

  fill(g, 8, 20, 15, 23, [126, 92, 66]);
  fill(g, 9, 21, 14, 21, [206, 60, 74]);
  fill(g, 9, 19, 14, 19, [252, 170, 90]);
  px(g, 10, 19, [255, 226, 140]);
  px(g, 13, 19, [255, 226, 140]);
  frame(g, 8, 18, 15, 23, [54, 34, 24]);

  const lanterns: ReadonlyArray<readonly [number, number]> = [[5, 12], [34, 14]];
  for (const [lx, ly] of lanterns) {
    px(g, lx, ly - 1, [90, 80, 76]);
    fill(g, lx - 1, ly, lx + 1, ly + 1, [252, 200, 96]);
    px(g, lx, ly, [255, 248, 200]);
  }

  const spikes: ReadonlyArray<readonly [number, number]> = [[3, 3], [9, 2], [31, 4], [36, 2]];
  for (const [x, h] of spikes) {
    for (let i = 0; i < h; i++) px(g, x, i, [84, 60, 56]);
  }
  return g;
}

function palace(): Grid {
  const g = blank();
  for (let y = 0; y <= 16; y++) {
    fill(g, 0, y, W - 1, y, y < 5 ? [70, 26, 70] : y < 10 ? [150, 54, 96] : y < 13 ? [226, 112, 110] : [252, 178, 130]);
  }
  sun(g, 6, 4);
  cloud(g, 27, 3);

  for (let y = 20; y < H; y++) fill(g, 0, y, W - 1, y, y < 22 ? [120, 96, 168] : [84, 62, 128]);
  for (let x = 2; x < W; x += 6) px(g, x, 22, [190, 176, 224]);

  fill(g, 4, 11, 35, 21, [186, 38, 54]);
  fill(g, 4, 11, 35, 12, [252, 206, 96]);
  frame(g, 4, 11, 35, 21, [82, 16, 28]);

  fill(g, 13, 8, 26, 21, [204, 48, 62]);
  fill(g, 13, 8, 26, 9, [252, 214, 112]);
  frame(g, 13, 8, 26, 21, [82, 16, 28]);

  const dome = (cx: number, cy: number, r: number, c: RGB, lit: RGB) => {
    for (let y = cy - r; y <= cy; y++) {
      const t = (cy - y) / r;
      const half = Math.max(0, Math.round(r * Math.sqrt(Math.max(0, 1 - (1 - t) ** 2))));
      fill(g, cx - half, y, cx + half, y, c);
      if (half > 0) {
        px(g, cx - half, y, lit);
        px(g, cx + half, y, lit);
      }
    }
    fill(g, cx, cy - r - 3, cx, cy - r - 1, [252, 214, 112]);
    px(g, cx, cy - r - 4, [255, 236, 160]);
  };
  dome(20, 8, 5, [252, 198, 84], [255, 236, 150]);
  dome(8, 11, 4, [236, 160, 62], [255, 216, 120]);
  dome(32, 11, 4, [236, 160, 62], [255, 216, 120]);

  for (const wx of [6, 10, 30, 34]) fill(g, wx, 14, wx + 1, 16, [252, 226, 150]);
  for (const wx of [16, 18, 22, 24]) fill(g, wx, 12, wx + 1, 13, [252, 232, 168]);

  for (let y = 15; y <= 21; y++) {
    const half = y === 15 ? 1 : y === 16 ? 2 : 3;
    fill(g, 20 - half, y, 19 + half, y, [70, 12, 26]);
  }
  fill(g, 18, 18, 21, 21, [252, 214, 130]);
  frame(g, 17, 15, 22, 21, [82, 16, 28]);

  fill(g, 12, 12, 12, 17, [90, 14, 28]);
  fill(g, 27, 12, 27, 17, [90, 14, 28]);
  fill(g, 11, 12, 13, 13, [252, 206, 96]);
  fill(g, 26, 12, 28, 13, [252, 206, 96]);

  for (let x = 14; x <= 25; x++) px(g, x, 23, [196, 120, 128]);
  return g;
}

const BUILDERS: Record<SceneArt, () => Grid> = {
  carwash: carWash,
  icecream: iceCream,
  pizza,
  arcade,
  hotdog: hotDog,
  newsstand,
  bakery,
  coffee,
  bookstore,
  sushi: sushiBar,
  cinema,
  toyshop: toyShop,
  hotel: grandHotel,
  aquarium,
  planetarium,
  resort,
  stadium,
  casino,
  themepark: themePark,
  skyscraper,
  yacht,
  spacestation: spaceStation,
  diamondmine: diamondMine,
  palace,
};
const cache = new Map<SceneArt, Grid>();

/** Local art pixel at (lx 0..39, ly 0..26). */
export function getSceneArtPixel(art: SceneArt, lx: number, ly: number): RGB {
  let g = cache.get(art);
  if (!g) {
    g = BUILDERS[art]();
    cache.set(art, g);
  }
  return g[Math.max(0, Math.min(H - 1, ly))][Math.max(0, Math.min(W - 1, lx))];
}
