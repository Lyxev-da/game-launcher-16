// @ts-nocheck -- imported game code written for looser compiler settings
import type { IncomeCardId } from './lemonadeCardSprite';

export const PACK_SIZE = 3;

// Binder layout: every spread shows two pages ("sides") of four card pockets.
export const SLOTS_PER_SIDE = 4;
export const SPREAD_COUNT = 6;
export const SIDE_COUNT = SPREAD_COUNT * 2;
export const TOTAL_SLOTS = SIDE_COUNT * SLOTS_PER_SIDE;

export const STARTER_PACK: readonly IncomeCardId[] = ['lemonade', 'flower', 'carwash'];

export type PackKind = 'standard' | 'deluxe';

export interface PackDefinition {
  kind: PackKind;
  name: string;
  blurb: string;
  basePrice: number;
  growth: number;
  /** Rarity floor shown as a badge in the shop. */
  guarantee: string;
  accent: string;
}

export const PACKS: Record<PackKind, PackDefinition> = {
  standard: {
    kind: 'standard',
    name: 'Booster Pack',
    blurb: '3 random business cards in every pack.',
    basePrice: 25,
    growth: 1.45,
    guarantee: '',
    accent: '#3b82f6',
  },
  deluxe: {
    kind: 'deluxe',
    name: 'Deluxe Pack',
    blurb: '3 cards, every one Uncommon or better.',
    basePrice: 150,
    growth: 1.3,
    guarantee: 'Uncommon+',
    accent: '#c9a227',
  },
};

export const PACK_KINDS: readonly PackKind[] = ['standard', 'deluxe'];

const COMMON_POOL: readonly IncomeCardId[] = [
  'lemonade',
  'flower',
  'carwash',
  'icecream',
  'hotdog',
  'newsstand',
];
const UNCOMMON_POOL: readonly IncomeCardId[] = [
  'pizza',
  'arcade',
  'bakery',
  'coffee',
  'bookstore',
];
const RARE_POOL: readonly IncomeCardId[] = [
  'sushi',
  'cinema',
  'toyshop',
  'aquarium',
  'planetarium',
];
const EPIC_POOL: readonly IncomeCardId[] = ['hotel', 'resort', 'stadium'];
const LEGENDARY_POOL: readonly IncomeCardId[] = ['casino', 'themepark', 'skyscraper', 'yacht'];
const MYTHIC_POOL: readonly IncomeCardId[] = ['spacestation', 'diamondmine', 'palace'];

export interface PackOdds {
  common: number;
  uncommon: number;
  rare: number;
  epic: number;
  legendary: number;
  mythic: number;
  clover: number;
}

/** Per-card odds for a pack. Deluxe packs never roll a Common. */
export function getPackOdds(luck: number, kind: PackKind = 'standard'): PackOdds {
  const safeLuck = Math.max(1, luck);
  const bonus = safeLuck - 1;

  if (kind === 'deluxe') {
    // Weighted table: every card is Uncommon or better, with Legendary & Mythic chances.
    const weights = {
      mythic: 3 * safeLuck ** 0.9,
      legendary: 9 * safeLuck ** 0.8,
      epic: 22 + bonus * 2,
      rare: 28 + bonus * 1.5,
      uncommon: 30,
      clover: 8 + bonus * 2,
    };
    const total = Object.values(weights).reduce((sum, w) => sum + w, 0);
    const toShare = (w: number) => w / total;
    return {
      common: 0,
      uncommon: toShare(weights.uncommon),
      rare: toShare(weights.rare),
      epic: toShare(weights.epic),
      legendary: toShare(weights.legendary),
      mythic: toShare(weights.mythic),
      clover: toShare(weights.clover),
    };
  }

  // Standard pack: keeps the original feel, with no Legendary or Mythic cards.
  const clover = Math.min(0.24, 0.1 + bonus * 0.035);
  const epic = Math.min(0.22, 0.03 * safeLuck ** 1.15);
  const rare = Math.min(0.34, 0.12 * safeLuck ** 0.85);
  const uncommon = Math.min(0.36, 0.25 + bonus * 0.04);
  const highSum = clover + epic + rare + uncommon;
  if (highSum >= 0.94) {
    const k = 0.94 / highSum;
    return {
      common: 0.06,
      uncommon: uncommon * k,
      rare: rare * k,
      epic: epic * k,
      legendary: 0,
      mythic: 0,
      clover: clover * k,
    };
  }
  return {
    common: 1 - highSum,
    uncommon,
    rare,
    epic,
    legendary: 0,
    mythic: 0,
    clover,
  };
}

function pick<T>(pool: readonly T[]): T {
  return pool[Math.floor(Math.random() * pool.length)];
}

export function rollPack(luck: number, kind: PackKind = 'standard'): IncomeCardId[] {
  const odds = getPackOdds(luck, kind);
  return Array.from({ length: PACK_SIZE }, () => {
    const r = Math.random();
    let acc = odds.clover;
    if (r < acc) return 'clover';
    acc += odds.mythic;
    if (r < acc) return pick(MYTHIC_POOL);
    acc += odds.legendary;
    if (r < acc) return pick(LEGENDARY_POOL);
    acc += odds.epic;
    if (r < acc) return pick(EPIC_POOL);
    acc += odds.rare;
    if (r < acc) return pick(RARE_POOL);
    acc += odds.uncommon;
    if (r < acc) return pick(UNCOMMON_POOL);
    return pick(COMMON_POOL);
  });
}

/** Price of the next pack of a given kind; each one bought makes that kind pricier. */
export function getPackPrice(bought: number, kind: PackKind = 'standard'): number {
  const def = PACKS[kind];
  return Math.round((def.basePrice * def.growth ** bought) / 5) * 5;
}

/** Coins needed to unlock binder page `side` (0-based). The first page is free; each one after costs more. */
export function getSideCost(side: number): number {
  if (side <= 0) return 0;
  return Math.round((40 * 1.55 ** (side - 1)) / 5) * 5;
}
