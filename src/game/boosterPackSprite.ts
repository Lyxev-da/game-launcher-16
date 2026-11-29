// @ts-nocheck -- imported game code written for looser compiler settings
export const PACK_PX_W = 46;
export const PACK_PX_H = 72;
export const TEAR_SECONDS = 1.16;
export const TEAR_RELEASE = 0.63;
export const SCRAP_PAD_LEFT = 80;
export const SCRAP_PAD_TOP = 60;
export const SCRAP_PX_W = SCRAP_PAD_LEFT + PACK_PX_W;
export const SCRAP_PX_H = SCRAP_PAD_TOP + 18;

type RGB = readonly [number, number, number];
type PixelWriter = (x: number, y: number, rgb: RGB) => void;

// Curated pixel-art palette
const OUTLINE: RGB = [12, 18, 36];
const GOLD_OUTLINE: RGB = [42, 22, 8];

const GOLD_RAMP: readonly RGB[] = [
  [69, 26, 3],     // 0: deep crimp groove
  [120, 53, 15],   // 1: dark bronze
  [180, 83, 9],    // 2: mid-dark gold
  [217, 119, 6],   // 3: warm gold
  [245, 158, 11],  // 4: bright gold
  [253, 224, 71],  // 5: specular gold
  [254, 249, 195], // 6: white-gold gleam
];

const BLUE_RAMP: readonly RGB[] = [
  [13, 21, 46],    // 0: deepest crevice / sidewall
  [23, 37, 84],    // 1: dark flank shadow
  [30, 58, 138],   // 2: shaded indigo-blue
  [29, 78, 216],   // 3: mid cobalt
  [37, 99, 235],   // 4: rich sapphire
  [59, 130, 246],  // 5: lit blue dome
  [96, 165, 250],  // 6: bright foil highlight
  [147, 197, 253], // 7: crisp specular sky
  [224, 242, 254], // 8: mirror flash
];

const RUBY_RAMP: readonly RGB[] = [
  [69, 10, 10],    // 0: deep ruby border
  [153, 27, 27],   // 1: shaded crimson
  [220, 38, 38],   // 2: mid ruby
  [248, 113, 113], // 3: lit coral-ruby
  [254, 202, 202], // 4: gem highlight
];

const CYAN_RAMP: readonly RGB[] = [
  [14, 116, 144],  // 0: deep cyan
  [6, 182, 212],   // 1: mid cyan
  [103, 232, 249], // 2: bright cyan
  [236, 254, 255], // 3: white-cyan spark
];

export type PackVariant = 'standard' | 'deluxe';

// Deluxe packs swap the sapphire foil for royal violet, with gold trim and magenta gems.
const VIOLET_RAMP: readonly RGB[] = [
  [26, 12, 44],
  [44, 22, 74],
  [66, 34, 112],
  [92, 48, 152],
  [118, 64, 196],
  [146, 90, 226],
  [176, 124, 246],
  [210, 172, 254],
  [240, 224, 255],
];
const DELUXE_GOLD_RAMP: readonly RGB[] = [
  [72, 40, 6],
  [126, 78, 12],
  [186, 126, 18],
  [226, 170, 34],
  [248, 206, 62],
  [255, 232, 120],
  [255, 250, 198],
];
const MAGENTA_RAMP: readonly RGB[] = [
  [70, 10, 50],
  [128, 20, 82],
  [186, 38, 112],
  [230, 74, 150],
  [252, 150, 200],
];
const AURORA_RAMP: readonly RGB[] = [
  [12, 98, 132],
  [18, 158, 196],
  [96, 226, 240],
  [230, 252, 255],
];

// 2x2 Bayer matrix normalized to [-0.25, 0.25] for crisp ordered dithering
const BAYER_2X2 = [
  [-0.22, 0.22],
  [0.12, -0.12],
];

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

function sampleRamp(ramp: readonly RGB[], t: number, x: number, y: number, dither = true): RGB {
  const scaled = clamp(t, 0, 1) * (ramp.length - 1);
  const offset = dither ? BAYER_2X2[y & 1][x & 1] * 0.55 : 0;
  const idx = clamp(Math.round(scaled + offset), 0, ramp.length - 1);
  return ramp[idx];
}

// 3D pillow heightfield of the puffed booster pouch (x: 2..43, y: 8..63)
function pouchHeight(x: number, y: number): number {
  if (x < 2 || x > 43 || y < 8 || y > 63) return 0;

  const u = (x - 22.5) / 20.5; // -1..1
  const v = (y - 35.5) / 27.5; // -1..1

  const au = Math.abs(u);
  const av = Math.abs(v);

  // Curved foil shoulders wrapping down from the internal card stack
  const edgeU = au > 0.56 ? (au - 0.56) / 0.44 : 0;
  const edgeV = av > 0.68 ? (av - 0.68) / 0.32 : 0;

  const profileX = 1 - Math.pow(edgeU, 1.9);
  const profileY = 1 - Math.pow(edgeV, 1.85);

  // Gentle convex pillow puff across the center of the pack
  const dome = 0.26 * (1 - u * u) * (1 - 0.45 * v * v);

  // Subtle internal card-deck rectangular plateau step
  const innerCardX = au < 0.74 ? 1 : Math.max(0, 1 - (au - 0.74) / 0.14);
  const innerCardY = av < 0.78 ? 1 : Math.max(0, 1 - (av - 0.78) / 0.12);
  const cardLift = 0.14 * innerCardX * innerCardY;

  return Math.max(0, profileX * profileY * (0.72 + dome) + cardLift);
}

// 19x23 pixel art center crest mask codes:
// '.' = transparent (show foil body)
// 'O' = dark gold outline
// 'G' = gold bezel
// 'R' = ruby faceted gem
// 'C' = cyan core spark
const CREST_H = 23;
const CREST_W = 19;
const CREST_TOP = 24;
const CREST_LEFT = 14; // x = 14..32 (centered around 23 / 22.5)

const CREST_ART: readonly string[] = [
  '........OOO........',
  '.......OGGGO.......',
  '......OGGGGGO......',
  '.....OGGGRGGGO.....',
  '....OGGGRRRGGGO....',
  '...OGGGRRRRRGGGO...',
  '..OGGGRRRRRRRGGGO..',
  '.OGGGRRCRRRCRRGGGO.',
  'OGGGRRRCCRCCRRRGGGO',
  'OGGRRRRCCCCCRRRRGGO',
  'OGGRRRCCCCCCCRRRGGO',
  'OGGRRCCCCWCCCCRRGGO',
  'OGGRRRCCCCCCCRRRGGO',
  'OGGRRRRCCCCCRRRRGGO',
  'OGGGRRRCCRCCRRRGGGO',
  '.OGGGRRCRRRCRRGGGO.',
  '..OGGGRRRRRRRGGGO..',
  '...OGGGRRRRRGGGO...',
  '....OGGGRRRGGGO....',
  '.....OGGGRGGGO.....',
  '......OGGGGGO......',
  '.......OGGGO.......',
  '........OOO........',
];

export function renderBoosterPack(
  ctx: CanvasRenderingContext2D,
  tiltXDeg: number,
  tiltYDeg: number,
  tear = 0,
  scrapCtx?: CanvasRenderingContext2D,
  frontCtx?: CanvasRenderingContext2D,
  variant: PackVariant = 'standard'
): void {
  // Palette for this pack: sapphire for standard, royal violet for deluxe.
  const BODY_RAMP = variant === 'deluxe' ? VIOLET_RAMP : BLUE_RAMP;
  const TRIM_RAMP = variant === 'deluxe' ? DELUXE_GOLD_RAMP : GOLD_RAMP;
  const GEM_RAMP = variant === 'deluxe' ? MAGENTA_RAMP : RUBY_RAMP;
  const ACCENT_RAMP = variant === 'deluxe' ? AURORA_RAMP : CYAN_RAMP;
  const imgData = ctx.createImageData(PACK_PX_W, PACK_PX_H);
  const data = imgData.data;

  // Light direction shifts subtly with real-time 3D tilt
  const lxRaw = -0.52 + (tiltYDeg / 14) * 0.48;
  const lyRaw = -0.56 - (tiltXDeg / 14) * 0.48;
  const lzRaw = 0.88;
  const lLen = Math.hypot(lxRaw, lyRaw, lzRaw);
  const lx = lxRaw / lLen;
  const ly = lyRaw / lLen;
  const lz = lzRaw / lLen;

  // Specular half-vector (view = (0, 0, 1))
  const hxRaw = lx;
  const hyRaw = ly;
  const hzRaw = lz + 1;
  const hLen = Math.hypot(hxRaw, hyRaw, hzRaw);
  const hx = hxRaw / hLen;
  const hy = hyRaw / hLen;
  const hz = hzRaw / hLen;

  // Foil sheen sweep offset based on tilt
  const sheenCenter = 0.15 + (tiltYDeg / 14) * 0.45 - (tiltXDeg / 14) * 0.35;

  const setPixel: PixelWriter = (x, y, rgb) => {
    const idx = (y * PACK_PX_W + x) * 4;
    data[idx] = rgb[0];
    data[idx + 1] = rgb[1];
    data[idx + 2] = rgb[2];
    data[idx + 3] = 255;
  };

  for (let y = 0; y < PACK_PX_H; y++) {
    for (let x = 0; x < PACK_PX_W; x++) {
      // 1. Top and bottom serrated crimp ends
      const isTopCrimp = y >= 0 && y <= 7;
      const isBottomCrimp = y >= 64 && y <= 71;

      if (isTopCrimp || isBottomCrimp) {
        if (x < 1 || x > 44) continue;

        // Serrated sawtooth edge on outer row
        if ((y === 0 || y === 71) && x % 2 === 0) {
          continue;
        }

        // Outer border pixels
        if (
          x === 1 ||
          x === 44 ||
          y === 0 ||
          y === 71 ||
          (y === 1 && x % 2 === 0) ||
          (y === 70 && x % 2 === 0)
        ) {
          setPixel(x, y, GOLD_OUTLINE);
          continue;
        }

        // Seam crease where flat crimp meets puffed body
        if (y === 7 || y === 64) {
          const seamShade = isTopCrimp ? 0.16 : 0.08;
          const u = (x - 22.5) / 21.5;
          const rib = x % 2 === 0 ? 0.1 : -0.05;
          setPixel(x, y, sampleRamp(TRIM_RAMP, seamShade + rib - u * 0.1, x, y, false));
          continue;
        }

        // Vertical 3D foil crimp ribs
        const u = (x - 22.5) / 21.5;
        const isRidge = x % 2 === 1;
        // Left-to-right metallic sheen across the crimp + tilt shift
        const tiltShift = (tiltYDeg / 14) * 0.28 - (tiltXDeg / 14) * 0.16;
        const distFromSheen = Math.abs(u - (-0.28 + tiltShift));
        const sheenBoost = Math.max(0, 1 - distFromSheen * 1.45) * 0.36;

        let t = isRidge ? 0.62 : 0.24;
        t += -u * 0.14 + sheenBoost;
        if (isBottomCrimp) t -= 0.14; // Bottom crimp sits slightly in lower shadow
        if (y === 2 || y === 65) t += 0.1; // Slight bevel lip

        setPixel(x, y, sampleRamp(TRIM_RAMP, t, x, y, true));
        continue;
      }

      // 2. Puffed pouch body (y = 8..63)
      // Taper slightly inward at the cinched middle for true foil silhouette
      const inPouch = x >= 2 && x <= 43;
      if (!inPouch) continue;

      // Crisp 1px silhouette outline around pouch sides
      if (x === 2 || x === 43) {
        setPixel(x, y, OUTLINE);
        continue;
      }

      // Compute 3D surface normal from heightfield
      const hL = pouchHeight(x - 1, y);
      const hR = pouchHeight(x + 1, y);
      const hU = pouchHeight(x, y - 1);
      const hD = pouchHeight(x, y + 1);

      const nxRaw = (hL - hR) * 3.1;
      const nyRaw = (hU - hD) * 3.1;
      const nzRaw = 1.0;
      const nLen = Math.hypot(nxRaw, nyRaw, nzRaw);
      const nx = nxRaw / nLen;
      const ny = nyRaw / nLen;
      const nz = nzRaw / nLen;

      const ndotl = Math.max(0, nx * lx + ny * ly + nz * lz);
      const ndoth = Math.max(0, nx * hx + ny * hy + nz * hz);
      const specular = Math.pow(ndoth, 12);

      // Diagonal curved foil specular streak across the puffed belly
      const u = (x - 22.5) / 20.5;
      const v = (y - 35.5) / 27.5;
      const diagCoord = u * 0.78 + v * 0.38;
      const diagDist = Math.abs(diagCoord - sheenCenter);
      const foilStreak = Math.max(0, 1 - diagDist * 3.2);
      const foilStreakTight = Math.pow(foilStreak, 2.5) * 0.42;

      // Ambient occlusion creases right next to top/bottom crimps & right sidewall
      let ao = 1.0;
      if (y === 8) ao = 0.78;
      if (y === 63) ao = 0.45;
      if (y === 62) ao = 0.68;
      if (x === 42) ao = 0.42; // 3D right thickness bevel
      if (x === 3) ao = 0.88;

      // Base surface brightness (0..1)
      let lum = (0.18 + ndotl * 0.56 + specular * 0.44 + foilStreakTight) * ao;

      // Rim highlight along top-left curved shoulder
      if (x === 4 && y >= 10 && y <= 59) lum += 0.14;
      if (y === 9 && x >= 5 && x <= 36) lum += 0.16;

      // 3. Layer printed foil graphics onto the 3D shaded surface
      // A) Center Crest Emblem
      const cx = x - CREST_LEFT;
      const cy = y - CREST_TOP;
      if (cx >= 0 && cx < CREST_W && cy >= 0 && cy < CREST_H) {
        const ch = CREST_ART[cy][cx];
        if (ch !== '.') {
          if (ch === 'O') {
            setPixel(x, y, OUTLINE);
            continue;
          }
          if (ch === 'G') {
            setPixel(x, y, sampleRamp(TRIM_RAMP, lum + 0.14, x, y, true));
            continue;
          }
          if (ch === 'R') {
            // Faceted gem shading inside the ruby
            const gemLight = lum + ((cx < 9 ? 0.16 : -0.06) + (cy < 11 ? 0.14 : -0.08));
            setPixel(x, y, sampleRamp(GEM_RAMP, gemLight, x, y, true));
            continue;
          }
          if (ch === 'C') {
            const coreLight = lum + 0.25;
            setPixel(x, y, sampleRamp(ACCENT_RAMP, coreLight, x, y, false));
            continue;
          }
          if (ch === 'W') {
            setPixel(x, y, ACCENT_RAMP[3]);
            continue;
          }
        }
      }

      // B) Horizontal gold metallic trim bands near top & bottom shoulders
      const isGoldTrim =
        y === 12 ||
        y === 13 ||
        y === 58 ||
        y === 59;

      if (isGoldTrim && x >= 4 && x <= 41) {
        const trimBias = y === 12 || y === 58 ? 0.14 : -0.04;
        setPixel(x, y, sampleRamp(TRIM_RAMP, lum + trimBias, x, y, true));
        continue;
      }

      // C) Upper foil banner bar (pixel-art crest accent, no text)
      if (y >= 16 && y <= 19 && x >= 8 && x <= 37) {
        if (y === 16 || y === 19 || x === 8 || x === 37) {
          setPixel(x, y, sampleRamp(TRIM_RAMP, lum + 0.06, x, y, false));
          continue;
        } else {
          // Inner cyan-gold gradient bar
          const barShift = x % 4 === 0 ? 0.15 : 0.05;
          setPixel(x, y, sampleRamp(ACCENT_RAMP, lum * 0.9 + barShift, x, y, true));
          continue;
        }
      }

      // D) Side chevron wings flanking the central crest
      const dyCenter = Math.abs(y - 35);
      if (
        (dyCenter === 1 || dyCenter === 2) &&
        ((x >= 5 && x <= 12) || (x >= 33 && x <= 40))
      ) {
        const stripeTint = dyCenter === 1 ? lum + 0.18 : lum + 0.02;
        setPixel(x, y, sampleRamp(TRIM_RAMP, stripeTint, x, y, true));
        continue;
      }
      if (
        dyCenter === 4 &&
        ((x >= 7 && x <= 12) || (x >= 33 && x <= 38))
      ) {
        setPixel(x, y, sampleRamp(ACCENT_RAMP, lum + 0.1, x, y, false));
        continue;
      }

      // E) Lower subtle accent bar
      if (y === 52 && x >= 12 && x <= 33) {
        setPixel(x, y, sampleRamp(TRIM_RAMP, lum + 0.08, x, y, true));
        continue;
      }
      if (y === 53 && x >= 15 && x <= 30) {
        setPixel(x, y, sampleRamp(ACCENT_RAMP, lum * 0.85, x, y, true));
        continue;
      }

      // Default sapphire foil body
      setPixel(x, y, sampleRamp(BODY_RAMP, lum, x, y, true));
    }
  }

  if (tear > 0) {
    const tip = getRipTip(tear);
    const flight = clamp((tear - TEAR_RELEASE) / (1 - TEAR_RELEASE), 0, 1);
    if (scrapCtx) drawScrap(scrapCtx, data, tip, flight);
    openAlongRip(data, setPixel, tip);
    ctx.putImageData(imgData, 0, 0);
    if (frontCtx) drawFrontPouchMask(frontCtx, data, tip);
    return;
  }

  ctx.putImageData(imgData, 0, 0);
  if (frontCtx) frontCtx.putImageData(imgData, 0, 0);
}

const RIP_LEFT = 1;
const RIP_EDGE = [
  6, 6, 7, 8, 8, 10, 10, 11, 10, 10, 11,
  12, 12, 11, 11, 12, 13, 13, 12, 12, 13, 14,
  14, 13, 13, 13, 12, 14, 13, 12, 12, 11, 11,
  10, 11, 11, 10, 10, 9, 9, 10, 8, 8, 7,
];
const RIP_RIGHT = RIP_LEFT + RIP_EDGE.length;
const RIP_KEYS = [
  [0, 0], [0.12, 4], [0.36, 16], [0.48, 19],
  [0.75, 36], [0.93, 42], [1, RIP_EDGE.length],
];

const FOIL_SHADOW: RGB = [42, 60, 88];
const FOIL_MID: RGB = [110, 137, 169];
const FOIL_LIGHT: RGB = [197, 218, 235];
const FOIL_FLASH: RGB = [246, 245, 221];
const INSIDE_DARK: RGB = [8, 13, 27];
const INSIDE_WALL: RGB = [23, 34, 55];

function smoothstep(start: number, end: number, value: number) {
  const t = clamp((value - start) / (end - start), 0, 1);
  return t * t * (3 - 2 * t);
}

function getRipTip(tear: number) {
  if (tear >= TEAR_RELEASE) return RIP_RIGHT;
  const time = tear / TEAR_RELEASE;
  for (let i = 1; i < RIP_KEYS.length; i++) {
    const [end, finish] = RIP_KEYS[i];
    if (time > end) continue;
    const [start, begin] = RIP_KEYS[i - 1];
    return RIP_LEFT + begin + (finish - begin) * ((time - start) / (end - start));
  }
  return RIP_RIGHT;
}

function openAlongRip(data: Uint8ClampedArray, paint: PixelWriter, tip: number) {
  const intact = Math.floor(tip);
  for (let x = RIP_LEFT; x < intact; x++) {
    const cut = RIP_EDGE[x - RIP_LEFT];
    for (let y = 0; y < cut; y++) data[(y * PACK_PX_W + x) * 4 + 3] = 0;
    if (x === RIP_LEFT || x === RIP_RIGHT - 1) continue;

    const tapered = Math.max(0, 1 - ((x - 22) / 20) ** 2);
    const parted = smoothstep(0, 8, tip - x - 0.5);
    const gap = Math.round(6 * tapered ** 1.5 * parted);
    const jag = RIP_EDGE[x - RIP_LEFT - 1] !== cut;
    paint(x, cut, gap ? (jag && x < 21 ? FOIL_LIGHT : FOIL_MID) : FOIL_SHADOW);
    if (!gap) continue;

    for (let depth = 1; depth <= gap; depth++) {
      paint(x, cut + depth, depth === 1 && gap > 2 ? INSIDE_WALL : INSIDE_DARK);
    }
    paint(x, cut + gap + 1, jag || x % 7 > 3 ? FOIL_LIGHT : FOIL_MID);
    paint(x, cut + gap + 2, jag && x % 3 === 0 ? FOIL_MID : FOIL_SHADOW);
  }

  if (intact < RIP_RIGHT) {
    const cut = RIP_EDGE[intact - RIP_LEFT];
    paint(intact, cut - 1, FOIL_LIGHT);
    paint(intact, cut, FOIL_SHADOW);
    if (intact + 1 < RIP_RIGHT) paint(intact + 1, cut, FOIL_SHADOW);
  }
}

export function getPackFrontLipY(x: number, tear: number): number {
  const col = clamp(Math.round(x), RIP_LEFT, RIP_RIGHT - 1);
  const tip = getRipTip(tear);
  if (col >= Math.floor(tip)) return 0;
  const cut = RIP_EDGE[col - RIP_LEFT];
  if (col <= 3 || col >= 42) return cut;
  const tapered = Math.max(0, 1 - ((col - 22) / 20) ** 2);
  const parted = smoothstep(0, 8, tip - col - 0.5);
  const gap = Math.round(6 * tapered ** 1.5 * parted);
  return gap > 0 ? cut + gap + 1 : cut;
}

function drawFrontPouchMask(
  frontCtx: CanvasRenderingContext2D,
  source: Uint8ClampedArray,
  tip: number
): void {
  const mask = frontCtx.createImageData(PACK_PX_W, PACK_PX_H);
  mask.data.set(source);
  const intact = Math.floor(tip);

  for (let x = RIP_LEFT; x < intact; x++) {
    if (x <= 3 || x >= 42) continue;
    const cut = RIP_EDGE[x - RIP_LEFT];
    const tapered = Math.max(0, 1 - ((x - 22) / 20) ** 2);
    const parted = smoothstep(0, 8, tip - x - 0.5);
    const gap = Math.round(6 * tapered ** 1.5 * parted);
    const frontY = gap > 0 ? cut + gap + 1 : cut;
    for (let y = 0; y < frontY; y++) {
      mask.data[(y * PACK_PX_W + x) * 4 + 3] = 0;
    }
  }

  frontCtx.putImageData(mask, 0, 0);
}

function drawScrap(ctx: CanvasRenderingContext2D, sealed: Uint8ClampedArray, tip: number, flight: number) {
  if (flight >= 1 || tip < RIP_LEFT + 1) {
    ctx.clearRect(0, 0, SCRAP_PX_W, SCRAP_PX_H);
    return;
  }

  const frame = ctx.createImageData(SCRAP_PX_W, SCRAP_PX_H);
  const slide = 65 * flight * (1.35 - 0.35 * flight);
  const rise = 30 * flight * (2 - flight);
  const roll = Math.sin(flight * Math.PI);
  const opacity = 1 - smoothstep(0.62, 1, flight);

  // The loose ribbon bends away from the moving tip; its uncut end never translates.
  const projectX = (x: number) => {
    const span = tip - x;
    const squeeze = 0.15 * smoothstep(3, 37, span) + roll * 0.1;
    return Math.round(tip - span * (1 - squeeze) - slide);
  };

  for (let x = RIP_LEFT; x < Math.floor(tip); x++) {
    const left = projectX(x);
    const right = projectX(x + 1);
    if (left >= right) continue;

    const cut = RIP_EDGE[x - RIP_LEFT];
    const span = tip - x - 0.5;
    const curl = smoothstep(2, 34, span);
    const lift = span * (0.29 + 0.27 * curl);
    const fold = 1 - 0.48 * curl - 0.23 * roll;
    const base = cut - lift - rise + roll * (x - 22) * 0.26;
    const bottom = Math.round(base);
    const top = Math.min(bottom - 1, Math.round(base - cut * fold));
    const glint = Math.max(0, 1 - 5 * Math.abs(curl - 0.55));
    const light = 1 - 0.3 * curl + 0.27 * glint;

    for (let y = top; y < bottom; y++) {
      const sourceY = Math.floor((y - top + 0.5) * cut / (bottom - top));
      const src = (sourceY * PACK_PX_W + x) * 4;
      if (!sealed[src + 3]) continue;

      const cutEdge = y === bottom - 1 && lift > 1;
      const metal = cutEdge && (glint > 0.5 || x % 5 === 0) ? FOIL_FLASH : FOIL_LIGHT;
      const lining = cutEdge ? 0.75 : roll * curl * (y - top) / (bottom - top) * 0.62;
      for (let outX = left; outX < right; outX++) {
        const dest = ((y + SCRAP_PAD_TOP) * SCRAP_PX_W + outX + SCRAP_PAD_LEFT) * 4;
        for (let c = 0; c < 3; c++) {
          frame.data[dest + c] = sealed[src + c] * light * (1 - lining) + metal[c] * lining;
        }
        frame.data[dest + 3] = Math.round(255 * opacity);
      }
    }
  }

  ctx.putImageData(frame, 0, 0);
}
