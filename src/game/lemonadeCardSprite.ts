// @ts-nocheck -- imported game code written for looser compiler settings
import { getSceneArtPixel } from './cardArt';
import type { SceneArt } from './cardArt';
import { drawClover } from './cloverSprite';
import { drawCoin } from './coinSprite';

export const CARD_PX_W = 52;
export const CARD_PX_H = 72;
export const CARD_SUB = 8;
export const CARD_CANVAS_W = CARD_PX_W * CARD_SUB; // 416
export const CARD_CANVAS_H = CARD_PX_H * CARD_SUB; // 576
// Displayed cards fit inside the 46x72 pack silhouette.
export const CARD_DISPLAY_RATIO = 0.85;

export type IncomeCardId =
  | 'lemonade'
  | 'flower'
  | 'carwash'
  | 'icecream'
  | 'hotdog'
  | 'newsstand'
  | 'pizza'
  | 'arcade'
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
  | 'palace'
  | 'clover';
export type Rarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary' | 'mythic';
export type CardKind = 'income' | 'luck';

export interface IncomeCardSpec {
  id: IncomeCardId;
  name: string;
  rate: string;
  perSecond: number;
  luck: number;
  kind: CardKind;
  rarity: Rarity;
  ribbon: string;
  description: string;
  number: string;
}

export const INCOME_CARDS: readonly IncomeCardSpec[] = [
  // Common (6 total)
  {
    id: 'lemonade', name: 'Lemonade Stand', rate: '$2/s', perSecond: 2, luck: 0,
    kind: 'income', rarity: 'common', ribbon: 'Fresh Squeezed Daily',
    description: 'Ice-cold lemonade for every thirsty neighbor.', number: '#001',
  },
  {
    id: 'flower', name: 'Flower Cart', rate: '$5/s', perSecond: 5, luck: 0,
    kind: 'income', rarity: 'common', ribbon: 'Fresh Flowers Daily',
    description: 'Hand-tied bouquets brighten the whole neighborhood.', number: '#002',
  },
  {
    id: 'carwash', name: 'Car Wash', rate: '$3/s', perSecond: 3, luck: 0,
    kind: 'income', rarity: 'common', ribbon: 'Suds & Shine',
    description: 'Bubbles, brushes, and a sparkling finish every time.', number: '#003',
  },
  {
    id: 'icecream', name: 'Ice Cream Truck', rate: '$4/s', perSecond: 4, luck: 0,
    kind: 'income', rarity: 'common', ribbon: 'Summer Jingle',
    description: 'That jingle means a sprinkle-topped cone is near.', number: '#004',
  },
  {
    id: 'hotdog', name: 'Hot Dog Stand', rate: '$3/s', perSecond: 3, luck: 0,
    kind: 'income', rarity: 'common', ribbon: 'Street Classic',
    description: 'Steaming hot dogs topped with mustard on the go.', number: '#005',
  },
  {
    id: 'newsstand', name: 'Newsstand', rate: '$4/s', perSecond: 4, luck: 0,
    kind: 'income', rarity: 'common', ribbon: 'Extra! Extra!',
    description: 'Fresh papers and glossy magazines every morning.', number: '#006',
  },

  // Uncommon (5 income total)
  {
    id: 'pizza', name: 'Pizza Parlor', rate: '$9/s', perSecond: 9, luck: 0,
    kind: 'income', rarity: 'uncommon', ribbon: 'Wood-Fired Ovens',
    description: 'Cheesy slices fly out the door all day long.', number: '#007',
  },
  {
    id: 'arcade', name: 'Neon Arcade', rate: '$12/s', perSecond: 12, luck: 0,
    kind: 'income', rarity: 'uncommon', ribbon: 'Insert Coin',
    description: 'Glowing cabinets swallow quarters until closing time.', number: '#008',
  },
  {
    id: 'bakery', name: 'Cozy Bakery', rate: '$8/s', perSecond: 8, luck: 0,
    kind: 'income', rarity: 'uncommon', ribbon: 'Warm From The Oven',
    description: 'Golden croissants and frosted cakes fill the air.', number: '#009',
  },
  {
    id: 'coffee', name: 'Coffee Shop', rate: '$10/s', perSecond: 10, luck: 0,
    kind: 'income', rarity: 'uncommon', ribbon: 'Freshly Roasted',
    description: 'Steaming espressos keep the whole block awake.', number: '#010',
  },
  {
    id: 'bookstore', name: 'Bookstore', rate: '$11/s', perSecond: 11, luck: 0,
    kind: 'income', rarity: 'uncommon', ribbon: 'Quiet Corner',
    description: 'Tall shelves packed with stories waiting to be read.', number: '#011',
  },

  // Rare (3 total - Light Blue Outline)
  {
    id: 'sushi', name: 'Sushi Bar', rate: '$22/s', perSecond: 22, luck: 0,
    kind: 'income', rarity: 'rare', ribbon: "Chef's Special",
    description: 'Fresh nigiri rolls glide past on wooden boats.', number: '#012',
  },
  {
    id: 'cinema', name: 'Cinema', rate: '$28/s', perSecond: 28, luck: 0,
    kind: 'income', rarity: 'rare', ribbon: 'Now Showing',
    description: 'Bright marquee lights draw crowds every evening.', number: '#013',
  },
  {
    id: 'toyshop', name: 'Toy Emporium', rate: '$34/s', perSecond: 34, luck: 0,
    kind: 'income', rarity: 'rare', ribbon: 'Wonder & Play',
    description: 'Wind-up robots and plush bears fill every window.', number: '#014',
  },

  // Epic (1 total - Purple Outline)
  {
    id: 'hotel', name: 'Grand Hotel', rate: '$75/s', perSecond: 75, luck: 0,
    kind: 'income', rarity: 'epic', ribbon: 'Five-Star Luxury',
    description: 'Marble halls and penthouse suites shine all night.', number: '#015',
  },

  // More Rare (light blue)
  {
    id: 'aquarium', name: 'Aquarium', rate: '$24/s', perSecond: 24, luck: 0,
    kind: 'income', rarity: 'rare', ribbon: 'Under The Sea',
    description: 'Glowing tanks where friendly fish drift all day.', number: '#017',
  },
  {
    id: 'planetarium', name: 'Planetarium', rate: '$30/s', perSecond: 30, luck: 0,
    kind: 'income', rarity: 'rare', ribbon: 'To The Stars',
    description: 'A domed theater that maps out the whole night sky.', number: '#018',
  },

  // More Epic (purple)
  {
    id: 'resort', name: 'Beach Resort', rate: '$60/s', perSecond: 60, luck: 0,
    kind: 'income', rarity: 'epic', ribbon: 'Sun & Sand',
    description: 'Palms, pools, and ocean views for every guest.', number: '#019',
  },
  {
    id: 'stadium', name: 'Mega Stadium', rate: '$90/s', perSecond: 90, luck: 0,
    kind: 'income', rarity: 'epic', ribbon: 'Game Day',
    description: 'Floodlights blaze as the home crowd roars.', number: '#020',
  },

  // Legendary (golden/yellow border) - Deluxe Packs only
  {
    id: 'casino', name: 'Golden Casino', rate: '$120/s', perSecond: 120, luck: 0,
    kind: 'income', rarity: 'legendary', ribbon: 'High Roller',
    description: 'Jackpots ring out beneath a marquee of gold bulbs.', number: '#021',
  },
  {
    id: 'themepark', name: 'Theme Park', rate: '$150/s', perSecond: 150, luck: 0,
    kind: 'income', rarity: 'legendary', ribbon: 'Ride All Day',
    description: 'Ferris wheels spin while fireworks light the sky.', number: '#022',
  },
  {
    id: 'skyscraper', name: 'Fortuna Tower', rate: '$180/s', perSecond: 180, luck: 0,
    kind: 'income', rarity: 'legendary', ribbon: 'Top Floor View',
    description: 'A golden tower that touches every corner of the city.', number: '#023',
  },
  {
    id: 'yacht', name: 'Luxury Yacht', rate: '$210/s', perSecond: 210, luck: 0,
    kind: 'income', rarity: 'legendary', ribbon: 'Ocean Royalty',
    description: 'Gilded decks cruise the bay from sunrise to sunset.', number: '#024',
  },

  // Mythic (red border) - Deluxe Packs only
  {
    id: 'spacestation', name: 'Orbit Station', rate: '$320/s', perSecond: 320, luck: 0,
    kind: 'income', rarity: 'mythic', ribbon: 'Beyond Orbit',
    description: 'A fortress in orbit with no limit on visitors.', number: '#025',
  },
  {
    id: 'diamondmine', name: 'Diamond Mine', rate: '$420/s', perSecond: 420, luck: 0,
    kind: 'income', rarity: 'mythic', ribbon: 'Buried Treasure',
    description: 'A flawless crimson gem worth more than the town.', number: '#026',
  },
  {
    id: 'palace', name: 'Crimson Palace', rate: '$550/s', perSecond: 550, luck: 0,
    kind: 'income', rarity: 'mythic', ribbon: 'Royal Fortune',
    description: 'Crowns, domes, and vaults of gold behind ruby gates.', number: '#027',
  },

  // Luck Consumable
  {
    id: 'clover', name: 'Lucky Clover', rate: '+0.5x', perSecond: 0, luck: 0.5,
    kind: 'luck', rarity: 'uncommon', ribbon: '',
    description: 'Hold to use: +0.5x luck forever.', number: '#028',
  },
];

export function getCardSpec(id: IncomeCardId): IncomeCardSpec {
  return INCOME_CARDS.find((card) => card.id === id) ?? INCOME_CARDS[0];
}

type RGB = readonly [number, number, number];

// Shared pixel-art outline & ordered dithering matching boosterPackSprite.ts
const OUTLINE: RGB = [12, 18, 36];
const INK_DARK: RGB = [15, 22, 42];
const INK_MONEY: RGB = [14, 88, 42];
const INK_MUTED: RGB = [84, 90, 96];
const INK_COMMON: RGB = [80, 89, 94];
const PAPER_SHADOW: RGB = [206, 210, 212];

// A muted silver-gray cut edge marks both cards as Common, not foil.
const COMMON_EDGE: readonly RGB[] = [
  [51, 59, 64],
  [85, 94, 99],
  [137, 147, 151],
  [179, 188, 190],
];

const UNCOMMON_EDGE: readonly RGB[] = [
  [30, 92, 50],
  [54, 136, 74],
  [110, 192, 118],
  [170, 230, 164],
];
const UNCOMMON_BORDER: readonly RGB[] = [
  [70, 136, 84],
  [106, 176, 114],
  [144, 208, 144],
  [176, 228, 170],
  [214, 246, 206],
];
const UNCOMMON_FRAME: readonly RGB[] = [
  [36, 88, 50],
  [62, 126, 76],
  [116, 182, 120],
  [184, 228, 178],
];
const INK_UNCOMMON: RGB = [36, 122, 62];

// Rare: crisp light-blue cardstock outline & border
const RARE_EDGE: readonly RGB[] = [
  [26, 74, 122],
  [44, 114, 178],
  [92, 168, 228],
  [162, 214, 250],
];
const RARE_BORDER: readonly RGB[] = [
  [64, 126, 184],
  [100, 164, 218],
  [138, 198, 242],
  [174, 220, 250],
  [214, 240, 255],
];
const RARE_FRAME: readonly RGB[] = [
  [30, 76, 124],
  [54, 114, 174],
  [104, 170, 224],
  [174, 218, 248],
];
const INK_RARE: RGB = [28, 102, 176];

// Epic: rich purple cardstock outline & border
const EPIC_EDGE: readonly RGB[] = [
  [66, 28, 108],
  [104, 52, 164],
  [154, 98, 214],
  [208, 168, 246],
];
const EPIC_BORDER: readonly RGB[] = [
  [108, 62, 164],
  [142, 92, 198],
  [176, 128, 228],
  [202, 164, 242],
  [230, 206, 252],
];
const EPIC_FRAME: readonly RGB[] = [
  [64, 30, 104],
  [102, 54, 158],
  [152, 102, 206],
  [202, 166, 240],
];
const INK_EPIC: RGB = [116, 52, 182];


// Legendary: golden/yellow cardstock outline & border
const LEGENDARY_EDGE: readonly RGB[] = [
  [94, 60, 8],
  [146, 96, 14],
  [212, 154, 34],
  [250, 216, 104],
];
const LEGENDARY_BORDER: readonly RGB[] = [
  [132, 84, 14],
  [180, 124, 26],
  [222, 166, 44],
  [246, 206, 92],
  [255, 240, 156],
];
const LEGENDARY_FRAME: readonly RGB[] = [
  [90, 54, 10],
  [140, 92, 18],
  [200, 144, 34],
  [250, 210, 104],
];
const INK_LEGENDARY: RGB = [146, 94, 10];

// Mythic: red cardstock outline & border
const MYTHIC_EDGE: readonly RGB[] = [
  [92, 14, 20],
  [150, 28, 36],
  [212, 54, 60],
  [250, 126, 118],
];
const MYTHIC_BORDER: readonly RGB[] = [
  [126, 20, 28],
  [172, 34, 42],
  [212, 58, 64],
  [238, 106, 104],
  [254, 166, 152],
];
const MYTHIC_FRAME: readonly RGB[] = [
  [86, 14, 22],
  [130, 26, 34],
  [184, 44, 50],
  [240, 114, 106],
];
const INK_MYTHIC: RGB = [190, 30, 42];

const LUCK_GLOW: readonly RGB[] = [
  [92, 168, 90],
  [126, 194, 110],
  [162, 216, 136],
  [200, 236, 174],
  [234, 250, 214],
];

const BAYER_2X2 = [
  [-0.22, 0.22],
  [0.12, -0.12],
];

// Matte cardstock & illustration color ramps (no foil flash or mirror glare)
const BORDER_YELLOW: readonly RGB[] = [
  [92, 98, 104],
  [128, 134, 139],
  [160, 166, 170],
  [186, 191, 194],
  [216, 220, 222],
];

const CARD_FACE: readonly RGB[] = [
  [204, 208, 210],
  [218, 221, 223],
  [230, 232, 233],
  [240, 241, 242],
];

const PARCHMENT_BOX: readonly RGB[] = [
  [232, 234, 235],
  [243, 244, 245],
  [250, 250, 251],
];

const FRAME_AMBER: readonly RGB[] = [
  [56, 62, 68],
  [92, 98, 104],
  [140, 146, 150],
  [196, 200, 203],
];


// One place to look up how a rarity paints its card frame.
const RARITY_STYLE: Record<
  Rarity,
  { edge: readonly RGB[]; border: readonly RGB[]; frame: readonly RGB[]; ink: RGB }
> = {
  common: { edge: COMMON_EDGE, border: BORDER_YELLOW, frame: FRAME_AMBER, ink: INK_COMMON },
  uncommon: { edge: UNCOMMON_EDGE, border: UNCOMMON_BORDER, frame: UNCOMMON_FRAME, ink: INK_UNCOMMON },
  rare: { edge: RARE_EDGE, border: RARE_BORDER, frame: RARE_FRAME, ink: INK_RARE },
  epic: { edge: EPIC_EDGE, border: EPIC_BORDER, frame: EPIC_FRAME, ink: INK_EPIC },
  legendary: { edge: LEGENDARY_EDGE, border: LEGENDARY_BORDER, frame: LEGENDARY_FRAME, ink: INK_LEGENDARY },
  mythic: { edge: MYTHIC_EDGE, border: MYTHIC_BORDER, frame: MYTHIC_FRAME, ink: INK_MYTHIC },
};

const SKY_BLUE: readonly RGB[] = [
  [92, 172, 236],
  [124, 196, 244],
  [162, 218, 250],
  [204, 238, 254],
];

const GRASS_GREEN: readonly RGB[] = [
  [32, 114, 50],
  [52, 148, 66],
  [82, 182, 82],
  [124, 208, 102],
];

const PATH_SAND: readonly RGB[] = [
  [136, 118, 84],  // cast ground shadow
  [188, 166, 122],
  [216, 196, 150],
  [236, 220, 178],
];

const WOOD_BROWN: readonly RGB[] = [
  [78, 42, 16],
  [118, 66, 28],
  [162, 98, 44],
  [202, 138, 68],
  [234, 178, 102],
];

const AWNING_RED: readonly RGB[] = [
  [144, 28, 28],
  [192, 44, 38],
  [228, 68, 56],
  [246, 112, 96],
];

const AWNING_CREAM: readonly RGB[] = [
  [194, 186, 166],
  [226, 218, 200],
  [248, 243, 228],
  [255, 252, 242],
];

const LEMON_YELLOW: readonly RGB[] = [
  [176, 124, 8],
  [224, 172, 14],
  [250, 206, 24],
  [254, 240, 118],
];

const GLASS_CYAN: readonly RGB[] = [
  [124, 182, 214],
  [182, 224, 244],
  [234, 248, 255],
];

const CART_TEAL: readonly RGB[] = [
  [27, 63, 69],
  [38, 93, 97],
  [61, 134, 132],
  [102, 175, 160],
];

const ROSE_PINK: readonly RGB[] = [
  [122, 42, 76],
  [184, 70, 110],
  [231, 112, 146],
  [251, 174, 190],
];

const LILAC_PURPLE: readonly RGB[] = [
  [76, 48, 107],
  [120, 76, 156],
  [171, 117, 197],
  [218, 171, 225],
];

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

function sampleRamp(ramp: readonly RGB[], t: number, x: number, y: number, dither = true): RGB {
  const scaled = clamp(t, 0, 1) * (ramp.length - 1);
  const offset = dither ? BAYER_2X2[y & 1][x & 1] * 0.5 : 0;
  const idx = clamp(Math.round(scaled + offset), 0, ramp.length - 1);
  return ramp[idx];
}

function isInsideCard(x: number, y: number): boolean {
  if (x < 0 || x >= CARD_PX_W || y < 0 || y >= CARD_PX_H) return false;
  const dx = Math.min(x, CARD_PX_W - 1 - x);
  const dy = Math.min(y, CARD_PX_H - 1 - y);
  if ((dx === 0 && dy <= 2) || (dy === 0 && dx <= 2) || (dx === 1 && dy === 1)) {
    return false;
  }
  return true;
}

function isCardOutline(x: number, y: number): boolean {
  if (!isInsideCard(x, y)) return false;
  return (
    !isInsideCard(x - 1, y) ||
    !isInsideCard(x + 1, y) ||
    !isInsideCard(x, y - 1) ||
    !isInsideCard(x, y + 1)
  );
}

// Pixel-art Lemonade Stand illustration helper for inner window x = 6..45, y = 13..39
function getArtworkPixel(x: number, y: number, matteShift: number): RGB {
  // 1. Stand Awning (y = 15..21, sloped roof widening from x = 14..37 to x = 12..39)
  if (y >= 15 && y <= 21) {
    const inset = y <= 19 ? Math.floor((19 - y) * 0.55) : 0;
    const left = 12 + inset;
    const right = 39 - inset;

    if (x >= left && x <= right) {
      const stripeIdx = Math.floor((x - 12) / 3);
      const isRed = stripeIdx % 2 === 0;

      // Scalloped bottom valance at y = 21
      if (y === 21) {
        const inScallop = (x - 12) % 3 === 1;
        if (!inScallop) {
          // Bottom outline of awning between scallops
          return OUTLINE;
        }
        return OUTLINE;
      }

      // Awning silhouette outline
      if (
        y === 15 ||
        x === left ||
        x === right ||
        (y === 20 && ((x - 12) % 3 === 0 || (x - 12) % 3 === 2))
      ) {
        return OUTLINE;
      }

      // Awning stripes with sloped matte shading
      const roofSlope = 0.78 - (y - 16) * 0.14 + matteShift;
      const valanceShade = y === 20 ? -0.18 : 0;
      const ramp = isRed ? AWNING_RED : AWNING_CREAM;
      return sampleRamp(ramp, roofSlope + valanceShade, x, y, true);
    }
  }

  // 2. Countertop Overhang Bar (y = 28..29, x = 12..39)
  if (y >= 28 && y <= 29 && x >= 12 && x <= 39) {
    if (x === 12 || x === 39 || y === 28) {
      if (y === 28 && x > 12 && x < 39) {
        // Crisp dark outline on outer corners, warm lit oak top inside
        return x === 13 || x === 38 ? OUTLINE : WOOD_BROWN[4];
      }
      return OUTLINE;
    }
    return sampleRamp(WOOD_BROWN, 0.72 + matteShift, x, y, false);
  }
  // Top crisp outline directly above countertop where nothing sits
  if (
    y === 27 &&
    x >= 12 &&
    x <= 39 &&
    !(x >= 14 && x <= 15) &&
    !(x >= 36 && x <= 37) &&
    !(x >= 18 && x <= 20) &&
    !(x >= 23 && x <= 28) &&
    !(x >= 31 && x <= 34)
  ) {
    return OUTLINE;
  }

  // 3. Wooden Booth Plank Base (y = 30..37, x = 14..37)
  if (y >= 30 && y <= 37 && x >= 14 && x <= 37) {
    if (x === 14 || x === 37 || y === 37) return OUTLINE;

    // Mini front signboard (x = 21..30, y = 31..35) with painted pixel lemon
    if (x >= 21 && x <= 30 && y >= 31 && y <= 35) {
      if (x === 21 || x === 30 || y === 31 || y === 35) {
        return WOOD_BROWN[0];
      }
      // Tiny painted lemon icon in center of signboard (x = 24..27, y = 32..34)
      if (y === 33 && x >= 24 && x <= 27) {
        return x === 24 ? LEMON_YELLOW[3] : LEMON_YELLOW[2];
      }
      if (y === 32 && (x === 25 || x === 26)) {
        return x === 26 ? GRASS_GREEN[2] : LEMON_YELLOW[3];
      }
      if (y === 34 && (x === 25 || x === 26)) {
        return LEMON_YELLOW[1];
      }
      return AWNING_CREAM[2];
    }

    // Under-counter shadow at y = 30
    if (y === 30) return WOOD_BROWN[0];

    // Vertical wood planks
    if (x === 18 || x === 22 || x === 29 || x === 33) {
      return WOOD_BROWN[1];
    }
    const woodTone = 0.56 - (x - 14) * 0.008 + matteShift;
    return sampleRamp(WOOD_BROWN, woodTone, x, y, true);
  }

  // 4. Left & Right Awning Support Posts (x = 14..15 and x = 36..37, y = 21..27)
  if (y >= 21 && y <= 27 && ((x >= 14 && x <= 15) || (x >= 36 && x <= 37))) {
    if (y === 21) return WOOD_BROWN[0];
    const isLeftEdge = x === 14 || x === 36;
    return isLeftEdge ? WOOD_BROWN[3] : WOOD_BROWN[1];
  }

  // 5. Countertop Props (y = 22..27)
  // A) Red-striped straw + cup of lemonade (x = 18..20, y = 23..27)
  if (x === 19 && (y === 23 || y === 24)) {
    return y === 23 ? AWNING_RED[2] : AWNING_CREAM[3];
  }
  if (x >= 18 && x <= 20 && y >= 25 && y <= 27) {
    if (x === 18) return GLASS_CYAN[2];
    if (x === 20) return GLASS_CYAN[0];
    return y === 25 ? GLASS_CYAN[2] : LEMON_YELLOW[2];
  }

  // B) Clear glass pitcher of fresh lemonade (x = 23..28, y = 22..27)
  if (x === 22 && y === 22) {
    return LEMON_YELLOW[2]; // little lemon wheel garnish on pitcher rim
  }
  if (x === 28 && y >= 23 && y <= 25) {
    // Curved glass pitcher handle
    return y === 24 ? SKY_BLUE[2] : [58, 108, 148];
  }
  if (x >= 23 && x <= 27 && y >= 22 && y <= 27) {
    const glassRim: RGB = [52, 98, 138];
    if (y === 22) {
      return x === 23 ? LEMON_YELLOW[3] : x <= 26 ? GLASS_CYAN[2] : glassRim;
    }
    if (x === 23 || x === 27) return glassRim;
    if (y === 23) return x === 24 ? GLASS_CYAN[2] : GLASS_CYAN[1];
    // Bright yellow lemonade inside pitcher + ice gleam
    if (x === 24 && (y === 24 || y === 25)) return LEMON_YELLOW[3];
    return sampleRamp(LEMON_YELLOW, 0.76 - (x - 24) * 0.12, x, y, false);
  }

  // C) Fresh lemons piled on right side of counter (x = 31..34, y = 25..27)
  if (x === 32 && y === 25) return GRASS_GREEN[2]; // little green leaf
  if (y === 26 && x >= 31 && x <= 33) {
    return x === 32 ? LEMON_YELLOW[3] : LEMON_YELLOW[2];
  }
  if (y === 27 && x >= 31 && x <= 34) {
    return x % 2 === 1 ? LEMON_YELLOW[2] : LEMON_YELLOW[1];
  }

  // 6. Scenery Background: Sun, Clouds, Sky, Hedge, Grass, Sidewalk
  // Sun in upper-right sky (center 40, 16)
  const sunDist = Math.hypot(x - 40, y - 16);
  if (sunDist <= 2.3) {
    return sunDist <= 1.4 ? LEMON_YELLOW[3] : LEMON_YELLOW[2];
  }

  // Fluffy pixel clouds
  const inLeftCloud =
    (y === 16 && x >= 8 && x <= 11) ||
    (y === 17 && x >= 7 && x <= 12);
  const inRightCloud =
    (y === 16 && x >= 30 && x <= 33) ||
    (y === 17 && x >= 29 && x <= 35);
  if (inLeftCloud || inRightCloud) {
    return y === 16 ? AWNING_CREAM[3] : SKY_BLUE[3];
  }

  // Sidewalk path at foreground (y = 37..39)
  if (y >= 37) {
    if (y === 38 && x >= 13 && x <= 38) {
      return PATH_SAND[0]; // booth ground shadow
    }
    return sampleRamp(PATH_SAND, 0.72 - (y - 37) * 0.14 + matteShift, x, y, true);
  }

  // Grassy park lawn (y = 32..36)
  if (y >= 32) {
    const shade = x >= 13 && x <= 38 && y <= 34 ? -0.15 : 0;
    return sampleRamp(GRASS_GREEN, 0.7 - (y - 32) * 0.08 + shade + matteShift, x, y, true);
  }

  // Distant leafy bushes along horizon (y = 29..31)
  if (y >= 29) {
    const bushWave = Math.sin(x * 0.75) * 0.6;
    if (y >= 29.6 + bushWave) {
      return sampleRamp(GRASS_GREEN, 0.36 + (31 - y) * 0.16 + matteShift, x, y, true);
    }
  }

  // Sunny summer sky (y = 13..30)
  const skyT = (y - 13) / 17 + matteShift;
  return sampleRamp(SKY_BLUE, skyT, x, y, true);
}

function getFlowerCartPixel(x: number, y: number, matteShift: number): RGB {
  // The second illustration uses the same 40x27 window and matte stepped shading.
  if (y >= 16 && y <= 21 && x >= 12 && x <= 39) {
    const inset = y <= 19 ? Math.floor((19 - y) * 0.55) : 0;
    const left = 12 + inset;
    const right = 39 - inset;
    if (x >= left && x <= right) {
      if (y === 16 || x === left || x === right) return OUTLINE;
      if (y === 21) {
        return (x - 12) % 3 === 1 ? ROSE_PINK[2] : OUTLINE;
      }
      const stripe = Math.floor((x - 12) / 3) % 2 === 0;
      const ramp = stripe ? ROSE_PINK : AWNING_CREAM;
      return sampleRamp(ramp, 0.76 - (y - 17) * 0.14 + matteShift, x, y);
    }
  }

  // Little painted wagon wheels and their golden hubs.
  for (const wheelX of [18, 34]) {
    const dx = x - wheelX;
    const dy = y - 35;
    if (y >= 33 && y <= 38 && Math.abs(dx) <= 2 && Math.abs(dy) <= 2) {
      if (Math.abs(dx) === 2 && Math.abs(dy) === 2) continue;
      if (dx === 0 && dy === 0) return LEMON_YELLOW[2];
      if (Math.abs(dx) === 1 && Math.abs(dy) === 1) return WOOD_BROWN[2];
      return OUTLINE;
    }
  }

  // Wagon counter, shutter detail and wood-framed flower sign.
  if (y >= 28 && y <= 34 && x >= 12 && x <= 39) {
    if (y === 28 && x >= 12 && x <= 39) {
      return x === 12 || x === 39 ? OUTLINE : WOOD_BROWN[4];
    }
    if (x === 13 || x === 38 || y === 34) return OUTLINE;
    if (y === 29) return WOOD_BROWN[0];
    if (x >= 23 && x <= 29 && y >= 30 && y <= 33) {
      if (x === 23 || x === 29 || y === 30 || y === 33) return WOOD_BROWN[1];
      if (x === 26 && y === 31) return ROSE_PINK[2];
      return AWNING_CREAM[2];
    }
    if (x === 20 || x === 32) return CART_TEAL[0];
    return sampleRamp(CART_TEAL, 0.66 - (x - 13) * 0.008 + matteShift, x, y);
  }

  // Three overlapping flower bouquets above the counter.
  const bouquets: readonly { cx: number; cy: number; petal: readonly RGB[] }[] = [
    { cx: 20, cy: 24, petal: ROSE_PINK },
    { cx: 26, cy: 23, petal: LILAC_PURPLE },
    { cx: 32, cy: 24, petal: LEMON_YELLOW },
  ];
  for (const flower of bouquets) {
    const dx = x - flower.cx;
    const dy = y - flower.cy;
    if (Math.abs(dx) + Math.abs(dy) <= 2) {
      if (dx === 0 && dy === 0) return LEMON_YELLOW[3];
      return sampleRamp(flower.petal, 0.65 - dy * 0.1 + matteShift, x, y, true);
    }
    if (x === flower.cx && y > flower.cy + 1 && y <= 27) return GRASS_GREEN[1];
    if (y === 27 && (x === flower.cx - 1 || x === flower.cx + 1)) return GRASS_GREEN[2];
    if (y === 27 && Math.abs(dx) <= 2) return WOOD_BROWN[3];
  }

  if (y >= 21 && y <= 27 && ((x >= 14 && x <= 15) || (x >= 36 && x <= 37))) {
    return x === 14 || x === 36 ? WOOD_BROWN[3] : WOOD_BROWN[1];
  }

  // A few petals on the path continue the hand-drawn pixel-art texture.
  if (y >= 36 && ((x === 9 && y === 37) || (x === 42 && y === 38))) {
    return ROSE_PINK[2];
  }
  if (y === 38 && x >= 13 && x <= 39) return PATH_SAND[0];
  if (y >= 36) {
    return sampleRamp(PATH_SAND, 0.7 - (y - 36) * 0.08 + matteShift, x, y);
  }
  if (y >= 31) {
    return sampleRamp(GRASS_GREEN, 0.55 - (y - 31) * 0.12 + matteShift, x, y);
  }
  if (y >= 29 && Math.sin(x * 0.8) > -0.3) return GRASS_GREEN[1];

  const sun = Math.hypot(x - 40, y - 17);
  if (sun <= 2.1) return sun < 1.2 ? LEMON_YELLOW[3] : LEMON_YELLOW[2];
  if ((y === 16 && x >= 7 && x <= 10) || (y === 17 && x >= 7 && x <= 12)) {
    return AWNING_CREAM[3];
  }
  return sampleRamp(SKY_BLUE, (y - 13) / 18 + matteShift * 0.5, x, y);
}

// Card type uses the Pixelify Sans pixel font (loaded via @fontsource).
export const CARD_FONT = '"Pixel Digits", "Pixelify Sans", ui-monospace, monospace';

function rgb(c: RGB): string {
  return `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
}

function fitFont(ctx: CanvasRenderingContext2D, text: string, weight: number, start: number, maxW: number): number {
  let size = start;
  while (size > 10) {
    ctx.font = `${weight} ${size}px ${CARD_FONT}`;
    if (ctx.measureText(text).width <= maxW) break;
    size -= 1;
  }
  return size;
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(' ')) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width <= maxW || !line) line = next;
    else {
      lines.push(line);
      line = word;
    }
  }
  if (line) lines.push(line);
  return lines;
}

// Energy-card style body for the Lucky Clover: a tall glowing panel with a medallion.
function getLuckBodyPixel(
  x: number,
  y: number,
  shift: number,
  frame: readonly RGB[],
  border: readonly RGB[]
): RGB {
  if (x >= 5 && x <= 46 && y >= 12 && y <= 53) {
    if (x === 5 || x === 46 || y === 12 || y === 53) return y === 12 || x === 5 ? frame[3] : frame[1];
    const dx = x - 25.5;
    const dy = y - 32.5;
    const d = Math.hypot(dx, dy);
    if (d <= 11.7 && d > 10.6) return [22, 72, 40];
    if (d <= 10.6) {
      const lit = -(dx * 0.55 + dy * 0.85) / 10;
      return lit > 0.4 ? [250, 255, 242] : lit < -0.45 ? [212, 236, 202] : [238, 249, 228];
    }
    if (d <= 12.8) return [255, 250, 214];
    const ang = Math.atan2(dy, dx);
    const ray = Math.floor((ang + Math.PI) / (Math.PI / 8)) % 2 === 0 ? 0.1 : -0.04;
    return sampleRamp(LUCK_GLOW, 0.9 - d / 30 + ray + shift, x, y, true);
  }
  if (x >= 5 && x <= 46 && y >= 55 && y <= 65) {
    if (x === 5 || x === 46 || y === 55 || y === 65) return y === 55 || x === 5 ? border[1] : border[3];
    return sampleRamp(PARCHMENT_BOX, 0.86 - ((y - 56) / 9) * 0.2 + shift, x, y, true);
  }
  const faceGrad = 0.74 - ((x - 4) / 44) * 0.22 - ((y - 4) / 64) * 0.24 + shift;
  return sampleRamp(CARD_FACE, faceGrad, x, y, true);
}

export function renderIncomeCard(
  ctx: CanvasRenderingContext2D,
  card: IncomeCardSpec,
  tiltXDeg = 0,
  tiltYDeg = 0
): void {
  const imgData = ctx.createImageData(CARD_CANVAS_W, CARD_CANVAS_H);
  const data = imgData.data;

  // Very gentle matte paper diffuse lighting shift (no shiny glare!)
  const isLuck = card.kind === 'luck';
  const style = RARITY_STYLE[card.rarity] ?? RARITY_STYLE.common;
  const edge = style.edge;
  const border = style.border;
  const frame = style.frame;
  const matteShift = clamp(-tiltYDeg * 0.004 + tiltXDeg * 0.004, -0.06, 0.06);

  const setMacroPixel = (mx: number, my: number, rgb: RGB) => {
    const startX = mx * CARD_SUB;
    const startY = my * CARD_SUB;
    for (let dy = 0; dy < CARD_SUB; dy++) {
      const rowOffset = (startY + dy) * CARD_CANVAS_W;
      for (let dx = 0; dx < CARD_SUB; dx++) {
        const idx = (rowOffset + startX + dx) * 4;
        data[idx] = rgb[0];
        data[idx + 1] = rgb[1];
        data[idx + 2] = rgb[2];
        data[idx + 3] = 255;
      }
    }
  };

  // Shared matte 52x72 card template, with a gray Common cut edge.
  for (let y = 0; y < CARD_PX_H; y++) {
    for (let x = 0; x < CARD_PX_W; x++) {
      if (!isInsideCard(x, y)) continue;

      if (isCardOutline(x, y)) {
        const edgeTone = y <= 1 || x <= 1 ? 2 : y >= 70 || x >= 50 ? 0 : 1;
        setMacroPixel(x, y, edge[edgeTone]);
        continue;
      }

      // Outer 3px matte yellow Pokemon-style card border
      const inOuterBorder = x <= 3 || x >= 48 || y <= 3 || y >= 68;
      if (inOuterBorder) {
        // 3D cardstock edge bevel: sunlit top/left edge, warm thicker cardstock bottom/right edge
        if (x === 50 || y === 70) {
          setMacroPixel(x, y, border[0]);
          continue;
        }
        if (x === 1 || y === 1) {
          setMacroPixel(x, y, border[4]);
          continue;
        }
        const paperGrad =
          0.62 - ((x - 4) / 48) * 0.16 - ((y - 4) / 68) * 0.16 + matteShift;
        setMacroPixel(x, y, sampleRamp(border, paperGrad, x, y, true));
        continue;
      }

      if (isLuck) {
        setMacroPixel(x, y, getLuckBodyPixel(x, y, matteShift, frame, border));
        continue;
      }

      // Artwork window shared by both business cards (x = 5..46, y = 12..40)
      if (x >= 5 && x <= 46 && y >= 12 && y <= 40) {
        if (x === 5 || x === 46 || y === 12 || y === 40) {
          const isLitBevel = y === 12 || x === 5;
          setMacroPixel(
            x,
            y,
            isLitBevel ? frame[3] : frame[1]
          );
          continue;
        }
        setMacroPixel(
          x,
          y,
          card.id === 'flower'
            ? getFlowerCartPixel(x, y, matteShift)
            : card.id === 'lemonade'
              ? getArtworkPixel(x, y, matteShift)
              : getSceneArtPixel(card.id as SceneArt, x - 6, y - 13)
        );
        continue;
      }

      // Pokemon-style narrow info ribbon directly beneath artwork (x = 7..44, y = 41..43)
      if (x >= 7 && x <= 44 && y >= 41 && y <= 43) {
        setMacroPixel(x, y, x === 7 || x === 44 ? border[1] : border[4]);
        continue;
      }

      // Bottom Recessed Description Box (x = 5..46, y = 45..65)
      if (x >= 5 && x <= 46 && y >= 45 && y <= 65) {
        if (x === 5 || x === 46 || y === 45 || y === 65) {
          const recessedTopLeft = y === 45 || x === 5;
          setMacroPixel(
            x,
            y,
            recessedTopLeft ? border[1] : border[3]
          );
          continue;
        }
        const boxTone = 0.85 - ((y - 46) / 20) * 0.22 + matteShift;
        setMacroPixel(x, y, sampleRamp(PARCHMENT_BOX, boxTone, x, y, true));
        continue;
      }

      // Tiny collector rarity dot at bottom-right (x = 45, y = 66)
      if (x === 45 && y === 66) {
        setMacroPixel(x, y, edge[1]);
        continue;
      }

      // Inner sunny matte cardstock face
      const faceGrad =
        0.74 - ((x - 4) / 44) * 0.22 - ((y - 4) / 64) * 0.24 + matteShift;
      setMacroPixel(x, y, sampleRamp(CARD_FACE, faceGrad, x, y, true));
    }
  }

  ctx.putImageData(imgData, 0, 0);
  drawCardText(ctx, card);
}

// All card type is drawn at full canvas resolution in Pixelify Sans so the letterforms stay clean.
function drawCardText(ctx: CanvasRenderingContext2D, card: IncomeCardSpec): void {
  const S = CARD_SUB; // canvas px per card macro-pixel
  ctx.save();
  ctx.textBaseline = 'alphabetic';

  const isLuck = card.kind === 'luck';
  const rarityInk = (RARITY_STYLE[card.rarity] ?? RARITY_STYLE.common).ink;

  // Header: icon on the far right, rate beside it, name filling the rest.
  if (isLuck) drawClover(ctx, 39 * S, 4 * S, S / 2);
  else drawCoin(ctx, 39 * S, 4 * S, S / 2);

  ctx.textAlign = 'right';
  ctx.font = `600 34px ${CARD_FONT}`;
  const rateRight = 38 * S - 4;
  const rateW = ctx.measureText(card.rate).width;
  ctx.fillStyle = rgb(PAPER_SHADOW);
  ctx.fillText(card.rate, rateRight, 72 + 2);
  ctx.fillStyle = rgb(isLuck ? INK_UNCOMMON : INK_MONEY);
  ctx.fillText(card.rate, rateRight, 72);

  ctx.textAlign = 'left';
  const nameX = 5 * S;
  const nameSize = fitFont(ctx, card.name, 600, 34, rateRight - rateW - 12 - nameX);
  ctx.font = `600 ${nameSize}px ${CARD_FONT}`;
  ctx.fillStyle = rgb(PAPER_SHADOW);
  ctx.fillText(card.name, nameX, 72 + 2);
  ctx.fillStyle = rgb(INK_DARK);
  ctx.fillText(card.name, nameX, 72);

  if (isLuck) {
    drawClover(ctx, 18 * S, 25 * S, S);
    ctx.textAlign = 'center';
    ctx.font = `500 22px ${CARD_FONT}`;
    ctx.fillStyle = rgb(INK_DARK);
    const luckLines = wrapLines(ctx, card.description, 36 * S);
    luckLines.forEach((line, i) => {
      ctx.fillText(line, (CARD_PX_W * S) / 2, 59 * S + 4 + i * 26 - (luckLines.length - 1) * 13);
    });
    drawFooter(ctx, card, rarityInk);
    ctx.restore();
    return;
  }

  // Caption ribbon under the art.
  ctx.textAlign = 'center';
  const ribbonSize = fitFont(ctx, card.ribbon, 600, 17, 34 * S);
  ctx.font = `600 ${ribbonSize}px ${CARD_FONT}`;
  ctx.fillStyle = rgb(INK_DARK);
  ctx.fillText(card.ribbon, (CARD_PX_W * S) / 2, 41 * S + 18);

  // Description replaces the attack/moves box.
  ctx.textAlign = 'left';
  const boxL = 7 * S;
  const boxW = 38 * S;
  const boxTop = 46 * S;
  const boxH = 19 * S;
  let size = 22;
  let lines: string[] = [];
  while (size >= 14) {
    ctx.font = `400 ${size}px ${CARD_FONT}`;
    lines = wrapLines(ctx, card.description, boxW);
    if (lines.length * size * 1.18 <= boxH - 12) break;
    size -= 1;
  }
  const lineH = Math.round(size * 1.18);
  let baseline = boxTop + Math.round((boxH - lines.length * lineH) / 2) + Math.round(size * 0.82);
  ctx.fillStyle = rgb(INK_DARK);
  for (const line of lines) {
    ctx.fillText(line, boxL, baseline);
    baseline += lineH;
  }

  drawFooter(ctx, card, rarityInk);
  ctx.restore();
}

function drawFooter(ctx: CanvasRenderingContext2D, card: IncomeCardSpec, rarityInk: RGB): void {
  const S = CARD_SUB;
  ctx.font = `600 16px ${CARD_FONT}`;
  ctx.textAlign = 'left';
  ctx.fillStyle = rgb(INK_MUTED);
  ctx.fillText(card.number, 5 * S, 67 * S + 3);
  ctx.textAlign = 'right';
  ctx.fillStyle = rgb(rarityInk);
  const label = card.kind === 'luck' ? 'CONSUMABLE' : card.rarity.toUpperCase();
  ctx.fillText(label, 47 * S - 2, 67 * S + 3);
}
