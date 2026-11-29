// @ts-nocheck -- imported game code written for looser compiler settings
import { TOTAL_SLOTS } from './game';
import { INCOME_CARDS } from './lemonadeCardSprite';
import type { IncomeCardId } from './lemonadeCardSprite';

const ACCOUNTS_KEY = 'foil_fortune_accounts_v1';
const SESSION_KEY = 'foil_fortune_session_v1';
const SAVE_PREFIX = 'foil_fortune_save_v1_';
export const GUEST_KEY = '__guest__';

export interface AccountRecord {
  username: string;
  key: string;
  salt: string;
  passwordHash: string;
  createdAt: number;
}

export interface SavedCard {
  id: IncomeCardId;
  mode: 'queued' | 'free' | 'bound' | 'trashed';
  x: number;
  y: number;
  angle: number;
  zr: number;
}

export interface SavedPack {
  trashed: boolean;
  variant?: 'standard' | 'deluxe';
  tear: number;
  tearStarted: boolean;
  x: number;
  y: number;
  angle: number;
  activeIndex: number;
  zr: number;
}

export interface GameSaveV1 {
  version: 1;
  savedAt: number;
  money: number;
  packsBought: number;
  /** Deluxe packs bought; absent in older saves. */
  deluxeBought?: number;
  unlockedSides: number;
  consumedLuck: number;
  binderSpread: number;
  pack: SavedPack;
  cards: SavedCard[];
  slotCards: (number | null)[];
}

export interface SaveSummary {
  hasSave: boolean;
  money: number;
  luck: number;
  boundCount: number;
  packsBought: number;
  /** Cards sitting loose on the table. */
  tableCards: number;
  savedAt: number;
}

const VALID_CARD_IDS = new Set<string>(INCOME_CARDS.map((c) => c.id));

export function normalizeUsernameKey(username: string): string {
  return username.trim().toLowerCase();
}

function makeSalt(): string {
  const bytes = new Uint8Array(8);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

// Pure-JS salted iterative hash (works identically across https://, http://, and file://).
function hashPassword(password: string, salt: string): string {
  const input = `${salt}::foil-fortune::${password}`;
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let round = 0; round < 64; round++) {
    for (let i = 0; i < input.length; i++) {
      const ch = input.charCodeAt(i);
      h1 ^= ch + round;
      h1 = Math.imul(h1, 0x01000193);
      h2 ^= ch ^ (h1 >>> 13);
      h2 = Math.imul(h2, 0x85ebca6b);
    }
    h1 ^= h2 >>> 7;
    h2 ^= h1 >>> 11;
  }
  return `${(h1 >>> 0).toString(16).padStart(8, '0')}${(h2 >>> 0).toString(16).padStart(8, '0')}`;
}

function readAccountsMap(): Record<string, AccountRecord> {
  try {
    const raw = window.localStorage.getItem(ACCOUNTS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return {};
    return parsed as Record<string, AccountRecord>;
  } catch {
    return {};
  }
}

function writeAccountsMap(map: Record<string, AccountRecord>): void {
  try {
    window.localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(map));
  } catch {
    // Ignore quota/privacy errors
  }
}

export function getActiveAccount(): AccountRecord | null {
  try {
    const key = window.localStorage.getItem(SESSION_KEY);
    if (!key) return null;
    const accounts = readAccountsMap();
    return accounts[key] ?? null;
  } catch {
    return null;
  }
}

export function listAccounts(): AccountRecord[] {
  return Object.values(readAccountsMap()).sort((a, b) => a.createdAt - b.createdAt);
}

export function getStorageKeyForAccount(account: AccountRecord | null): string {
  return account ? account.key : GUEST_KEY;
}

export function registerAccount(
  rawUsername: string,
  password: string
): { ok: true; account: AccountRecord } | { ok: false; error: string } {
  const username = rawUsername.trim();
  if (username.length < 2) {
    return { ok: false, error: 'Username must be at least 2 characters.' };
  }
  if (username.length > 18) {
    return { ok: false, error: 'Username must be 18 characters or fewer.' };
  }
  if (!/^[a-zA-Z0-9 _-]+$/.test(username)) {
    return { ok: false, error: 'Use letters, numbers, spaces, _ or -.' };
  }
  if (password.length < 3) {
    return { ok: false, error: 'Password must be at least 3 characters.' };
  }

  const key = normalizeUsernameKey(username);
  if (key === GUEST_KEY) {
    return { ok: false, error: 'That username is reserved.' };
  }
  const accounts = readAccountsMap();
  if (accounts[key]) {
    return { ok: false, error: 'That username is already taken.' };
  }

  const salt = makeSalt();
  const account: AccountRecord = {
    username,
    key,
    salt,
    passwordHash: hashPassword(password, salt),
    createdAt: Date.now(),
  };

  accounts[key] = account;
  writeAccountsMap(accounts);
  try {
    window.localStorage.setItem(SESSION_KEY, key);
  } catch {
    // Ignore storage errors
  }
  return { ok: true, account };
}

export function loginAccount(
  rawUsername: string,
  password: string
): { ok: true; account: AccountRecord } | { ok: false; error: string } {
  const key = normalizeUsernameKey(rawUsername);
  if (!key) return { ok: false, error: 'Enter your username.' };
  if (!password) return { ok: false, error: 'Enter your password.' };

  const accounts = readAccountsMap();
  const account = accounts[key];
  if (!account) {
    return { ok: false, error: 'No account found with that username.' };
  }
  const hashed = hashPassword(password, account.salt);
  if (hashed !== account.passwordHash) {
    return { ok: false, error: 'Incorrect password.' };
  }

  try {
    window.localStorage.setItem(SESSION_KEY, key);
  } catch {
    // Ignore storage errors
  }
  return { ok: true, account };
}

export function logoutAccount(): void {
  try {
    window.localStorage.removeItem(SESSION_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function saveGameState(accountKey: string, save: GameSaveV1): void {
  try {
    window.localStorage.setItem(`${SAVE_PREFIX}${accountKey}`, JSON.stringify(save));
  } catch {
    // Ignore quota/privacy errors
  }
}

export function loadGameState(accountKey: string): GameSaveV1 | null {
  try {
    const raw = window.localStorage.getItem(`${SAVE_PREFIX}${accountKey}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<GameSaveV1>;
    if (!parsed || parsed.version !== 1) return null;
    if (!Array.isArray(parsed.cards) || !Array.isArray(parsed.slotCards) || !parsed.pack) return null;

    const cards: SavedCard[] = parsed.cards
      .filter((c): c is SavedCard => !!c && typeof c.id === 'string' && VALID_CARD_IDS.has(c.id))
      .map((c) => ({
        id: c.id,
        mode: c.mode === 'queued' || c.mode === 'free' || c.mode === 'bound' || c.mode === 'trashed' ? c.mode : 'free',
        x: Number.isFinite(c.x) ? c.x : 0,
        y: Number.isFinite(c.y) ? c.y : 0,
        angle: Number.isFinite(c.angle) ? c.angle : 0,
        zr: Number.isFinite(c.zr) ? c.zr : 1,
      }));

    const slotCards = Array.from({ length: TOTAL_SLOTS }, (_, idx) => {
      const val = parsed.slotCards?.[idx];
      return typeof val === 'number' && val >= 0 && val < cards.length ? val : null;
    });

    return {
      version: 1,
      savedAt: typeof parsed.savedAt === 'number' ? parsed.savedAt : Date.now(),
      money: typeof parsed.money === 'number' && Number.isFinite(parsed.money) ? Math.max(0, parsed.money) : 0,
      packsBought: typeof parsed.packsBought === 'number' ? Math.max(0, Math.floor(parsed.packsBought)) : 0,
      deluxeBought:
        typeof parsed.deluxeBought === 'number' ? Math.max(0, Math.floor(parsed.deluxeBought)) : 0,
      unlockedSides:
        typeof parsed.unlockedSides === 'number' ? Math.max(1, Math.min(12, Math.floor(parsed.unlockedSides))) : 1,
      consumedLuck:
        typeof parsed.consumedLuck === 'number' && Number.isFinite(parsed.consumedLuck)
          ? Math.max(0, parsed.consumedLuck)
          : 0,
      binderSpread:
        typeof parsed.binderSpread === 'number' ? Math.max(0, Math.min(5, Math.floor(parsed.binderSpread))) : 0,
      pack: {
        trashed: Boolean(parsed.pack.trashed),
        tear: typeof parsed.pack.tear === 'number' ? Math.max(0, Math.min(1, parsed.pack.tear)) : 0,
        tearStarted: Boolean(parsed.pack.tearStarted),
        x: Number.isFinite(parsed.pack.x) ? parsed.pack.x : 0,
        y: Number.isFinite(parsed.pack.y) ? parsed.pack.y : 0,
        angle: Number.isFinite(parsed.pack.angle) ? parsed.pack.angle : 0,
        activeIndex:
          typeof parsed.pack.activeIndex === 'number'
            ? Math.max(0, Math.min(cards.length, Math.floor(parsed.pack.activeIndex)))
            : 0,
        zr: Number.isFinite(parsed.pack.zr) ? parsed.pack.zr : 1,
        variant: parsed.pack.variant === 'deluxe' ? 'deluxe' : 'standard',
      },
      cards,
      slotCards,
    };
  } catch {
    return null;
  }
}

export function clearGameState(accountKey: string): void {
  try {
    window.localStorage.removeItem(`${SAVE_PREFIX}${accountKey}`);
  } catch {
    // Ignore storage errors
  }
}

export function getSaveSummary(accountKey: string): SaveSummary {
  const save = loadGameState(accountKey);
  if (!save) {
    return { hasSave: false, money: 0, luck: 1, boundCount: 0, packsBought: 0, tableCards: 0, savedAt: 0 };
  }
  const boundCount = save.slotCards.filter((id) => id !== null).length;
  return {
    hasSave: true,
    money: Math.floor(save.money),
    luck: Math.round((1 + save.consumedLuck) * 10) / 10,
    boundCount,
    packsBought: save.packsBought,
    tableCards: save.cards.filter((c) => c.mode === 'free').length,
    savedAt: save.savedAt,
  };
}
