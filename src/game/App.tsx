// @ts-nocheck -- imported game code written for looser compiler settings
import { useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { AccountModal } from './AccountModal';
import { Binder } from './Binder';
import { CloverBurst } from './CloverBurst';
import { Shop } from './Shop';
import { Sprite } from './Sprite';
import { TitleScreen } from './TitleScreen';
import { BASKET_H, BASKET_W, drawBasket } from './basketSprite';
import { BUTTON_H, BUTTON_W, drawBinderButton } from './binderButtonSprite';
import {
  PACK_PX_H,
  PACK_PX_W,
  SCRAP_PAD_LEFT,
  SCRAP_PAD_TOP,
  SCRAP_PX_H,
  SCRAP_PX_W,
  TEAR_RELEASE,
  TEAR_SECONDS,
  getPackFrontLipY,
  renderBoosterPack,
} from './boosterPackSprite';
import { CLOVER_SIZE } from './cloverSprite';
import { COIN_SIZE } from './coinSprite';
import { STARTER_PACK, TOTAL_SLOTS, getPackPrice, getSideCost, rollPack } from './game';
import type { PackKind } from './game';
import {
  CARD_CANVAS_H,
  CARD_CANVAS_W,
  CARD_DISPLAY_RATIO,
  CARD_PX_H,
  CARD_PX_W,
  getCardSpec,
  renderIncomeCard,
} from './lemonadeCardSprite';
import type { IncomeCardSpec } from './lemonadeCardSprite';
import { beginDrag, clamp, createMotionBody, smoothstep, stepMotion, updateBodyPose } from './motion';
import type { MotionBody } from './motion';
import {
  isSoundMuted,
  playBinderToggle,
  playCardPull,
  playChargeTick,
  playClick,
  playCloverConsume,
  playCoinBuy,
  playDrop,
  playPackTear,
  playPickup,
  playSlotPlace,
  playSlotRemove,
  playTrash,
  setSoundMuted,
} from './sound';
import { drawCloverSprite, drawCoinSprite } from './sprites';
import {
  clearGameState,
  getActiveAccount,
  getSaveSummary,
  getStorageKeyForAccount,
  loadGameState,
  saveGameState,
} from './storage';
import type { AccountRecord, GameSaveV1, SavedCard } from './storage';
import { TRASH_H, TRASH_W, drawTrashCan } from './trashSprite';
import {
  HOME_H,
  HOME_W,
  SPEAKER_H,
  SPEAKER_W,
  USER_ICON_H,
  USER_ICON_W,
  drawHomeIcon,
  drawSpeakerOff,
  drawSpeakerOn,
  drawUserIcon,
} from './uiSprites';

// The stack is tucked between the back of the wrapper and its torn front lip.
const INSIDE_CARD_RATIO = 36 / CARD_PX_W;
const MIN_ZOOM = 0.5;
const MAX_ZOOM = 2.2;

type CardMode = 'queued' | 'sliding' | 'settling' | 'free' | 'consuming' | 'bound' | 'trashed';

interface Point {
  x: number;
  y: number;
}

interface CloverBurstItem {
  id: number;
  x: number;
  y: number;
  label: string;
}

/** Something lying on the table: a physics body in table coordinates. */
interface TableBody extends MotionBody {
  /** Screen position of the pointer holding it. */
  px: number;
  py: number;
  /** Stacking rank; whatever was touched last sits on top. */
  zr: number;
}

interface PackBody extends TableBody {
  visualAngle: number;
  renderedTiltX: number;
  renderedTiltY: number;
  renderedTear: number;
  tear: number;
  tearStarted: boolean;
  holdP: number;
  lastTickStep: number;
  startX: number;
  startY: number;
  moved: boolean;
  trashed: boolean;
  variant: PackKind;
}

interface CardBody extends TableBody {
  spec: IncomeCardSpec;
  mode: CardMode;
  peekTop: number;
  slideStart: number;
  slideP: number;
  settleP: number;
  fromX: number;
  fromY: number;
  fromAngle: number;
  fromScale: number;
  targetX: number;
  targetY: number;
  renderScale: number;
  renderedTiltX: number;
  renderedTiltY: number;
  startX: number;
  startY: number;
  moved: boolean;
  holdP: number;
  lastTickStep: number;
  consumeP: number;
}

interface SceneState {
  pack: PackBody;
  cards: CardBody[];
  scale: number;
  activeIndex: number;
  peekHover: number;
  peekHoverSmooth: number;
  frontCleared: boolean;
  zTop: number;
  /** Top-left corner of the screen, in table coordinates. */
  cam: Point;
  /** Current table zoom level (1 = 100%). */
  zoom: number;
  /** Where the view is gliding to after "go to your pack" or picking a card. */
  camTarget: Point | null;
  /** Size of the whole table; much larger than the screen. */
  world: { w: number; h: number };
  pan: { active: boolean; id: number; lastX: number; lastY: number; moved: number };
}

function getScaleForViewport(width: number, height: number): number {
  return Math.min(width, height) < 440 ? 3 : 4;
}

function getWorldSize(vw: number, vh: number) {
  return { w: Math.max(2800, Math.round(vw * 2.5)), h: Math.max(2000, Math.round(vh * 2.5)) };
}

function clampCam(scene: SceneState, vw: number, vh: number): void {
  const viewW = vw / scene.zoom;
  const viewH = vh / scene.zoom;
  scene.cam.x = clamp(scene.cam.x, 0, Math.max(0, scene.world.w - viewW));
  scene.cam.y = clamp(scene.cam.y, 0, Math.max(0, scene.world.h - viewH));
}

function formatCardAria(spec: IncomeCardSpec): string {
  const tier =
    spec.kind === 'luck'
      ? 'Consumable'
      : spec.rarity.charAt(0).toUpperCase() + spec.rarity.slice(1);
  return `${spec.name}, ${tier}, ${spec.rate}`;
}

function createPackBody(x: number, y: number, variant: PackKind = 'standard'): PackBody {
  return {
    ...createMotionBody(x, y),
    px: 0,
    py: 0,
    zr: 1,
    visualAngle: 0,
    renderedTiltX: 999,
    renderedTiltY: 999,
    renderedTear: -1,
    tear: 0,
    tearStarted: false,
    holdP: 0,
    lastTickStep: 0,
    startX: 0,
    startY: 0,
    moved: false,
    trashed: false,
    variant,
  };
}

function createCardBody(spec: IncomeCardSpec): CardBody {
  return {
    ...createMotionBody(),
    px: 0,
    py: 0,
    zr: 0,
    spec,
    mode: 'queued',
    peekTop: 14,
    slideStart: 14,
    slideP: 0,
    settleP: 0,
    fromX: 0,
    fromY: 0,
    fromAngle: 0,
    fromScale: INSIDE_CARD_RATIO,
    targetX: 0,
    targetY: 0,
    renderScale: 1,
    renderedTiltX: 999,
    renderedTiltY: 999,
    startX: 0,
    startY: 0,
    moved: false,
    holdP: 0,
    lastTickStep: 0,
    consumeP: 0,
  };
}

function createScene(scale: number, saved: GameSaveV1 | null): SceneState {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const world = getWorldSize(vw, vh);
  const base: SceneState = {
    pack: createPackBody(world.w / 2, world.h / 2),
    cards: STARTER_PACK.map((id) => createCardBody(getCardSpec(id))),
    scale,
    activeIndex: 0,
    peekHover: 0,
    peekHoverSmooth: 0,
    frontCleared: false,
    zTop: 1,
    cam: { x: Math.round((world.w - vw) / 2), y: Math.round((world.h - vh) / 2) },
    zoom: 1,
    camTarget: null,
    world,
    pan: { active: false, id: -1, lastX: 0, lastY: 0, moved: 0 },
  };
  if (saved) applySaveToScene(base, saved);
  return base;
}

function applySaveToScene(scene: SceneState, save: GameSaveV1 | null): void {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const world = getWorldSize(vw, vh);
  scene.world = world;
  scene.zoom = 1;
  scene.camTarget = null;
  scene.peekHover = 0;
  scene.peekHoverSmooth = 0;
  scene.frontCleared = false;
  scene.pan = { active: false, id: -1, lastX: 0, lastY: 0, moved: 0 };

  if (!save) {
    scene.pack = createPackBody(world.w / 2, world.h / 2);
    scene.cards = STARTER_PACK.map((id) => createCardBody(getCardSpec(id)));
    scene.activeIndex = 0;
    scene.zTop = 1;
    scene.cam = { x: Math.round((world.w - vw) / 2), y: Math.round((world.h - vh) / 2) };
    return;
  }

  let maxZ = Math.max(1, save.pack.zr);
  scene.cards = save.cards.map((sc) => {
    const body = createCardBody(getCardSpec(sc.id));
    body.mode = sc.mode;
    body.x = clamp(sc.x, 80, world.w - 80);
    body.y = clamp(sc.y, 80, world.h - 80);
    body.angle = sc.angle;
    body.zr = sc.zr;
    body.peekTop = save.pack.tear > 0.3 ? 3 : 14;
    if (sc.zr > maxZ) maxZ = sc.zr;
    return body;
  });

  const px = save.pack.x > 0 ? clamp(save.pack.x, 80, world.w - 80) : world.w / 2;
  const py = save.pack.y > 0 ? clamp(save.pack.y, 80, world.h - 80) : world.h / 2;
  scene.pack = createPackBody(px, py, save.pack.variant === 'deluxe' ? 'deluxe' : 'standard');
  scene.pack.trashed = save.pack.trashed;
  scene.pack.tear = save.pack.tear;
  scene.pack.tearStarted = save.pack.tearStarted;
  scene.pack.angle = save.pack.angle;
  scene.pack.visualAngle = save.pack.angle;
  scene.pack.zr = save.pack.zr;
  scene.activeIndex = clamp(save.pack.activeIndex, 0, scene.cards.length);
  scene.zTop = maxZ + 1;

  // Focus camera on the pack (if present) or the first free card or center of table
  let focusX = world.w / 2;
  let focusY = world.h / 2;
  if (!scene.pack.trashed) {
    focusX = scene.pack.x;
    focusY = scene.pack.y;
  } else {
    const firstFree = scene.cards.find((c) => c.mode === 'free');
    if (firstFree) {
      focusX = firstFree.x;
      focusY = firstFree.y;
    }
  }
  scene.cam = {
    x: clamp(focusX - vw / 2, 0, Math.max(0, world.w - vw)),
    y: clamp(focusY - vh / 2, 0, Math.max(0, world.h - vh)),
  };
}

/**
 * Finds a clear place on the table near `around` for something of the given size. Prefers spots
 * that are on screen and not hidden behind the counters, the Shop/Binder buttons or the trash can.
 */
function findOpenSpot(
  scene: SceneState,
  around: Point,
  size: { w: number; h: number },
  opts: { skipCard?: number; avoidPack?: boolean } = {}
): Point {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const { cam, zoom, world, pack, scale } = scene;
  const cw = CARD_PX_W * CARD_DISPLAY_RATIO * scale;
  const ch = CARD_PX_H * CARD_DISPLAY_RATIO * scale;
  const pw = PACK_PX_W * scale;
  const ph = PACK_PX_H * scale;
  const taken = scene.cards
    .filter((c, i) => i !== opts.skipCard && (c.mode === 'free' || c.mode === 'settling'))
    .map((c) => (c.mode === 'settling' ? { x: c.targetX, y: c.targetY } : { x: c.x, y: c.y }));
  const hud =
    vw > 700
      ? [
          { l: 0, t: 0, r: 230, b: 146 },
          { l: vw - 260, t: 0, r: vw, b: 78 },
          { l: 0, t: vh - 280, r: 120, b: vh },
          { l: vw - 104, t: vh - 110, r: vw, b: vh },
        ]
      : [];
  const stepX = Math.max(cw, size.w) + 18;
  const stepY = Math.max(ch, size.h) + 18;
  const minX = size.w / 2 + 20;
  const maxX = world.w - size.w / 2 - 20;
  const minY = size.h / 2 + 20;
  const maxY = world.h - size.h / 2 - 20;

  let best: Point | null = null;
  let bestScore = Infinity;
  for (let gy = -3; gy <= 3; gy++) {
    for (let gx = -5; gx <= 5; gx++) {
      const x = around.x + gx * stepX;
      const y = around.y + gy * stepY;
      if (x < minX || x > maxX || y < minY || y > maxY) continue;
      if (
        opts.avoidPack &&
        !pack.trashed &&
        Math.abs(x - pack.x) < (pw + size.w) / 2 + 10 &&
        Math.abs(y - pack.y) < (ph + size.h) / 2 + 10
      ) {
        continue;
      }
      if (taken.some((t) => Math.abs(t.x - x) < (cw + size.w) / 2 - 20 && Math.abs(t.y - y) < (ch + size.h) / 2 - 20)) {
        continue;
      }
      const l = (x - size.w / 2 - cam.x) * zoom;
      const t = (y - size.h / 2 - cam.y) * zoom;
      const r = (x + size.w / 2 - cam.x) * zoom;
      const b = (y + size.h / 2 - cam.y) * zoom;
      const onScreen = l >= 6 && t >= 6 && r <= vw - 6 && b <= vh - 6;
      const underHud = hud.some((z) => l < z.r && r > z.l && t < z.b && b > z.t);
      const score = Math.hypot(gx * stepX, gy * stepY * 1.3) + (onScreen ? 0 : 6000) + (underHud ? 3000 : 0);
      if (score < bestScore) {
        bestScore = score;
        best = { x, y };
      }
    }
  }
  return best ?? { x: clamp(around.x, minX, maxX), y: clamp(around.y, minY, maxY) };
}

export default function App() {
  const [account, setAccount] = useState<AccountRecord | null>(() => getActiveAccount());
  const [sessionNonce, setSessionNonce] = useState(0);
  const initialSaveRef = useRef<GameSaveV1 | null>(null);
  const initialLoadedRef = useRef(false);
  if (!initialLoadedRef.current) {
    initialLoadedRef.current = true;
    initialSaveRef.current = loadGameState(getStorageKeyForAccount(account));
  }
  const initialSave = initialSaveRef.current;

  const [scale, setScale] = useState(() => getScaleForViewport(window.innerWidth, window.innerHeight));
  const sceneRef = useRef<SceneState | null>(null);
  if (!sceneRef.current) sceneRef.current = createScene(scale, initialSave);
  const scene = sceneRef.current;

  const [screen, setScreen] = useState<'title' | 'game'>('title');
  const [accountOpen, setAccountOpen] = useState(false);
  const [muted, setMuted] = useState(() => isSoundMuted());
  const [saveBadgeKey, setSaveBadgeKey] = useState(0);

  const mainRef = useRef<HTMLElement | null>(null);
  const worldRef = useRef<HTMLDivElement | null>(null);
  const packRef = useRef<HTMLDivElement | null>(null);
  const packCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const frontCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const scrapCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const packShadowRef = useRef<HTMLDivElement | null>(null);
  const peekHitRef = useRef<HTMLDivElement | null>(null);
  const peekWrapRefs = useRef<(HTMLDivElement | null)[]>([]);
  const freeWrapRefs = useRef<(HTMLDivElement | null)[]>([]);
  const freeCanvasRefs = useRef<(HTMLCanvasElement | null)[]>([]);
  const freeShadowRefs = useRef<(HTMLDivElement | null)[]>([]);
  const moneyTextRef = useRef<HTMLSpanElement | null>(null);
  const rateChipRef = useRef<HTMLSpanElement | null>(null);
  const trashCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const trashWrapRef = useRef<HTMLDivElement | null>(null);
  const packPointerRef = useRef<HTMLButtonElement | null>(null);
  const packArrowRef = useRef<SVGSVGElement | null>(null);

  const moneyRef = useRef(initialSave?.money ?? 0);
  const hudKeyRef = useRef('');
  const camKeyRef = useRef('');
  const trashOpenRef = useRef(false);
  const trashHotRef = useRef(false);
  const burstIdRef = useRef(1);

  // Cards only have DOM while they are in the pack or on the table; bump this when that set changes.
  const [, setCardVersion] = useState(0);
  const refreshCards = () => setCardVersion((v) => v + 1);

  const [world, setWorld] = useState(scene.world);
  const [fontsReady, setFontsReady] = useState(false);
  const [binderOpen, setBinderOpen] = useState(false);
  const [binderSpread, setBinderSpread] = useState(() => initialSave?.binderSpread ?? 0);
  const [slotCards, setSlotCards] = useState<(number | null)[]>(
    () => initialSave?.slotCards ?? Array(TOTAL_SLOTS).fill(null)
  );
  const [unlockedSides, setUnlockedSides] = useState(() => initialSave?.unlockedSides ?? 1);
  const [pickerSlot, setPickerSlot] = useState<number | null>(null);
  const [shopOpen, setShopOpen] = useState(false);
  const [packsBought, setPacksBought] = useState(() => initialSave?.packsBought ?? 0);
  const [deluxeBought, setDeluxeBought] = useState(() => initialSave?.deluxeBought ?? 0);
  const [wallet, setWallet] = useState(() => Math.floor(initialSave?.money ?? 0));
  const [packBusy, setPackBusy] = useState(false);
  const [panHint, setPanHint] = useState(() => !initialSave);
  const [consumedLuck, setConsumedLuck] = useState(() => initialSave?.consumedLuck ?? 0);
  const [luckPopKey, setLuckPopKey] = useState(0);
  const [cloverBursts, setCloverBursts] = useState<CloverBurstItem[]>([]);

  const accountRef = useRef<AccountRecord | null>(account);
  const slotCardsRef = useRef(slotCards);
  const packsBoughtRef = useRef(packsBought);
  const deluxeBoughtRef = useRef(deluxeBought);
  const unlockedSidesRef = useRef(unlockedSides);
  const consumedLuckRef = useRef(consumedLuck);
  const binderSpreadRef = useRef(binderSpread);
  const pickerSlotRef = useRef<number | null>(null);
  const luckRef = useRef(1);
  const modalOpenRef = useRef(false);

  const luck = Math.round((1 + consumedLuck) * 10) / 10;
  const packPrices: Record<PackKind, number> = {
    standard: getPackPrice(packsBought, 'standard'),
    deluxe: getPackPrice(deluxeBought, 'deluxe'),
  };
  const slotSpecs = slotCards.map((id) => (id === null ? null : scene.cards[id]?.spec ?? null));

  const packW = PACK_PX_W * scale;
  const packH = PACK_PX_H * scale;
  const cardW = CARD_PX_W * CARD_DISPLAY_RATIO * scale;
  const cardH = CARD_PX_H * CARD_DISPLAY_RATIO * scale;

  const peekList: number[] = [];
  const freeList: number[] = [];
  let pickableIncomeCount = 0;
  scene.cards.forEach((card, index) => {
    if (card.mode === 'queued' || card.mode === 'sliding') peekList.push(index);
    if (card.mode === 'sliding' || card.mode === 'settling' || card.mode === 'free' || card.mode === 'consuming') {
      freeList.push(index);
    }
    if ((card.mode === 'settling' || card.mode === 'free') && card.spec.kind === 'income') {
      pickableIncomeCount += 1;
    }
  });

  useEffect(() => {
    accountRef.current = account;
  }, [account]);
  useEffect(() => {
    slotCardsRef.current = slotCards;
  }, [slotCards]);
  useEffect(() => {
    packsBoughtRef.current = packsBought;
  }, [packsBought]);
  useEffect(() => {
    deluxeBoughtRef.current = deluxeBought;
  }, [deluxeBought]);
  useEffect(() => {
    unlockedSidesRef.current = unlockedSides;
  }, [unlockedSides]);
  useEffect(() => {
    consumedLuckRef.current = consumedLuck;
  }, [consumedLuck]);
  useEffect(() => {
    binderSpreadRef.current = binderSpread;
  }, [binderSpread]);
  useEffect(() => {
    pickerSlotRef.current = pickerSlot;
  }, [pickerSlot]);
  useEffect(() => {
    luckRef.current = luck;
  }, [luck]);
  useEffect(() => {
    modalOpenRef.current = shopOpen || binderOpen || accountOpen;
  }, [shopOpen, binderOpen, accountOpen]);

  /** Serializes current game state and saves to the active account's localStorage slot. */
  const persistGame = (showIndicator = false, overrideKey?: string) => {
    const key = overrideKey ?? getStorageKeyForAccount(accountRef.current);
    const savedCards: SavedCard[] = scene.cards.map((c) => {
      let mode: SavedCard['mode'];
      let x = c.x;
      let y = c.y;
      if (c.mode === 'queued') mode = 'queued';
      else if (c.mode === 'bound') mode = 'bound';
      else if (c.mode === 'trashed' || c.mode === 'consuming') mode = 'trashed';
      else if (c.mode === 'settling') {
        mode = 'free';
        x = c.targetX;
        y = c.targetY;
      } else if (c.mode === 'sliding') {
        mode = 'free';
        x = scene.pack.x + 180;
        y = scene.pack.y;
      } else {
        mode = 'free';
      }
      return { id: c.spec.id, mode, x, y, angle: c.angle, zr: c.zr };
    });

    const payload: GameSaveV1 = {
      version: 1,
      savedAt: Date.now(),
      money: moneyRef.current,
      packsBought: packsBoughtRef.current,
      deluxeBought: deluxeBoughtRef.current,
      unlockedSides: unlockedSidesRef.current,
      consumedLuck: consumedLuckRef.current,
      binderSpread: binderSpreadRef.current,
      pack: {
        trashed: scene.pack.trashed,
        tear: scene.pack.tearStarted ? 1 : scene.pack.tear,
        tearStarted: scene.pack.tearStarted,
        x: scene.pack.x,
        y: scene.pack.y,
        angle: scene.pack.angle,
        activeIndex: scene.activeIndex,
        zr: scene.pack.zr,
        variant: scene.pack.variant,
      },
      cards: savedCards,
      slotCards: [...slotCardsRef.current],
    };

    saveGameState(key, payload);
    if (showIndicator) {
      setSaveBadgeKey((k) => k + 1);
    }
  };

  /** Hydrates the entire game state from a given save (or fresh start when null). */
  const hydrateFromSave = (save: GameSaveV1 | null) => {
    applySaveToScene(scene, save);
    moneyRef.current = save?.money ?? 0;
    hudKeyRef.current = '';
    camKeyRef.current = '';
    const nextSlots = save?.slotCards ?? Array(TOTAL_SLOTS).fill(null);
    const nextPacks = save?.packsBought ?? 0;
    const nextDeluxe = save?.deluxeBought ?? 0;
    const nextSides = save?.unlockedSides ?? 1;
    const nextLuck = save?.consumedLuck ?? 0;
    const nextSpread = save?.binderSpread ?? 0;

    slotCardsRef.current = nextSlots;
    packsBoughtRef.current = nextPacks;
    deluxeBoughtRef.current = nextDeluxe;
    unlockedSidesRef.current = nextSides;
    consumedLuckRef.current = nextLuck;
    binderSpreadRef.current = nextSpread;

    setSlotCards(nextSlots);
    setPacksBought(nextPacks);
    setDeluxeBought(nextDeluxe);
    setUnlockedSides(nextSides);
    setConsumedLuck(nextLuck);
    setBinderSpread(nextSpread);
    setWallet(Math.floor(moneyRef.current));
    setPickerSlot(null);
    setBinderOpen(false);
    setShopOpen(false);
    setCloverBursts([]);
    setWorld(scene.world);
    if (packRef.current) {
      packRef.current.style.display = scene.pack.trashed ? 'none' : '';
      packRef.current.style.pointerEvents = scene.pack.trashed ? 'none' : '';
    }
    if (packShadowRef.current) {
      packShadowRef.current.style.display = scene.pack.trashed ? 'none' : '';
    }
    scrapCanvasRef.current?.getContext('2d')?.clearRect(0, 0, SCRAP_PX_W, SCRAP_PX_H);
    setSessionNonce((n) => n + 1);
    refreshCards();
  };

  const hasCurrentProgress = () =>
    moneyRef.current > 0 ||
    packsBoughtRef.current > 0 ||
    deluxeBoughtRef.current > 0 ||
    unlockedSidesRef.current > 1 ||
    consumedLuckRef.current > 0 ||
    scene.pack.tear > 0 ||
    scene.pack.trashed ||
    scene.cards.some((c) => c.mode === 'free' || c.mode === 'consuming') ||
    slotCardsRef.current.some((s) => s !== null);

  const handleAuthChange = (nextAccount: AccountRecord | null, mode: 'login' | 'register' | 'logout') => {
    const prevAccount = accountRef.current;

    if (mode === 'register' && nextAccount) {
      if (prevAccount) {
        persistGame(false, prevAccount.key);
        hydrateFromSave(null);
      } else if (hasCurrentProgress()) {
        // Carry over active guest progress into the newly created account!
        persistGame(false, nextAccount.key);
      } else {
        hydrateFromSave(null);
      }
      accountRef.current = nextAccount;
      setAccount(nextAccount);
      persistGame(true, nextAccount.key);
      return;
    }

    // Save outgoing account/guest session before switching
    persistGame(false, getStorageKeyForAccount(prevAccount));
    accountRef.current = nextAccount;
    setAccount(nextAccount);
    const loaded = loadGameState(getStorageKeyForAccount(nextAccount));
    hydrateFromSave(loaded);
  };

  const handleResetSave = () => {
    const key = getStorageKeyForAccount(accountRef.current);
    clearGameState(key);
    hydrateFromSave(null);
  };

  const handleToggleMute = () => {
    const next = !muted;
    setMuted(next);
    setSoundMuted(next);
  };

  const drawCard = (node: HTMLCanvasElement | null, spec: IncomeCardSpec) => {
    const key = `${spec.id}:${fontsReady ? 1 : 0}`;
    if (!node || node.dataset.drawn === key) return;
    const ctx = node.getContext('2d');
    if (!ctx) return;
    renderIncomeCard(ctx, spec);
    node.dataset.drawn = key;
  };

  const applyZoom = (nextZoom: number, anchorX: number, anchorY: number) => {
    const clamped = clamp(nextZoom, MIN_ZOOM, MAX_ZOOM);
    if (Math.abs(clamped - scene.zoom) < 0.0005) return;
    const worldX = scene.cam.x + anchorX / scene.zoom;
    const worldY = scene.cam.y + anchorY / scene.zoom;
    scene.zoom = clamped;
    scene.camTarget = null;
    scene.cam.x = worldX - anchorX / clamped;
    scene.cam.y = worldY - anchorY / clamped;
    clampCam(scene, window.innerWidth, window.innerHeight);
    setPanHint(false);
  };

  const isPackBusy = () =>
    !scene.pack.trashed && scene.cards.some((c) => c.mode === 'queued' || c.mode === 'sliding');

  const spawnPack = (kind: PackKind) => {
    for (const card of scene.cards) if (card.mode === 'queued' || card.mode === 'sliding') card.mode = 'trashed';
    const start = scene.cards.length;
    for (const id of rollPack(luckRef.current, kind)) scene.cards.push(createCardBody(getCardSpec(id)));
    scene.activeIndex = start;
    scene.pack.trashed = true;
    const spot = findOpenSpot(
      scene,
      {
        x: scene.cam.x + window.innerWidth / (2 * scene.zoom),
        y: scene.cam.y + window.innerHeight / (2 * scene.zoom),
      },
      { w: PACK_PX_W * scene.scale, h: PACK_PX_H * scene.scale }
    );
    Object.assign(scene.pack, createPackBody(spot.x, spot.y, kind));
    scene.pack.z = 1.4;
    scene.pack.zr = ++scene.zTop;
    scene.frontCleared = false;
    if (packRef.current) {
      packRef.current.style.display = '';
      packRef.current.style.pointerEvents = '';
    }
    if (packShadowRef.current) packShadowRef.current.style.display = '';
    scrapCanvasRef.current?.getContext('2d')?.clearRect(0, 0, SCRAP_PX_W, SCRAP_PX_H);
    refreshCards();
  };

  const buyPack = (kind: PackKind) => {
    const price = getPackPrice(kind === 'deluxe' ? deluxeBoughtRef.current : packsBoughtRef.current, kind);
    if (moneyRef.current < price || isPackBusy()) return;
    playCoinBuy();
    moneyRef.current -= price;
    hudKeyRef.current = '';
    if (kind === 'deluxe') {
      const nextDeluxe = deluxeBoughtRef.current + 1;
      deluxeBoughtRef.current = nextDeluxe;
      setDeluxeBought(nextDeluxe);
    } else {
      const nextBought = packsBoughtRef.current + 1;
      packsBoughtRef.current = nextBought;
      setPacksBought(nextBought);
    }
    spawnPack(kind);
    setShopOpen(false);
    persistGame(true);
  };

  const unlockSide = (side: number) => {
    const cost = getSideCost(side);
    if (side !== unlockedSidesRef.current || moneyRef.current < cost) return;
    playCoinBuy();
    moneyRef.current -= cost;
    hudKeyRef.current = '';
    unlockedSidesRef.current = side + 1;
    setWallet(Math.floor(moneyRef.current));
    setUnlockedSides(side + 1);
    persistGame(true);
  };

  const triggerCloverBurst = (x: number, y: number, bonus: number) => {
    playCloverConsume();
    const id = burstIdRef.current++;
    const nextLuck = Math.round((consumedLuckRef.current + bonus) * 10) / 10;
    consumedLuckRef.current = nextLuck;
    setCloverBursts((prev) => [...prev, { id, x, y, label: `+${bonus}x LUCK!` }]);
    setConsumedLuck(nextLuck);
    setLuckPopKey((k) => k + 1);
    persistGame(true);
    window.setTimeout(() => {
      setCloverBursts((prev) => prev.filter((b) => b.id !== id));
    }, 1250);
  };

  // Auto-save interval while playing + save on tab close/background
  useEffect(() => {
    if (screen !== 'game') return;
    const interval = window.setInterval(() => {
      if (hasCurrentProgress()) persistGame(false);
    }, 3000);
    const onUnload = () => {
      if (hasCurrentProgress()) persistGame(false);
    };
    const onVisibility = () => {
      if (document.visibilityState === 'hidden' && hasCurrentProgress()) persistGame(false);
    };
    window.addEventListener('beforeunload', onUnload);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener('beforeunload', onUnload);
      document.removeEventListener('visibilitychange', onVisibility);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screen]);

  // Keep the shop, binder, and account wallets live while any modal is open.
  useEffect(() => {
    if (!shopOpen && !binderOpen && !accountOpen) return;
    const tick = () => {
      setWallet(Math.floor(moneyRef.current));
      setPackBusy(!scene.pack.trashed && scene.cards.some((c) => c.mode === 'queued' || c.mode === 'sliding'));
    };
    tick();
    const id = window.setInterval(tick, 200);
    return () => window.clearInterval(id);
  }, [shopOpen, binderOpen, accountOpen, scene]);

  // Card text uses Pixelify Sans + Jersey 15 digits; redraw every card once loaded.
  useEffect(() => {
    let alive = true;
    Promise.all([
      ...[400, 600, 700].map((w) => document.fonts.load(`${w} 20px "Pixelify Sans"`)),
      document.fonts.load('20px "Pixel Digits"', '$0123456789'),
    ])
      .catch(() => undefined)
      .then(() => {
        if (!alive) return;
        for (const card of scene.cards) card.renderedTiltX = 999;
        setFontsReady(true);
      });
    return () => {
      alive = false;
    };
  }, [scene]);

  useEffect(() => {
    if (screen !== 'game') return;
    const trash = trashCanvasRef.current?.getContext('2d');
    if (trash) drawTrashCan(trash, false);
  }, [screen]);

  // Non-passive trackpad wheel + pinch-to-zoom + Safari gesture + touch pinch support.
  useEffect(() => {
    if (screen !== 'game') return;
    const el = mainRef.current;
    if (!el) return;

    const onWheel = (e: WheelEvent) => {
      if (modalOpenRef.current) return;
      e.preventDefault();
      if (e.ctrlKey || e.metaKey) {
        const factor = clamp(Math.exp(-e.deltaY * 0.008), 0.78, 1.28);
        applyZoom(scene.zoom * factor, e.clientX, e.clientY);
        return;
      }
      if (e.deltaX === 0 && e.deltaY === 0) return;
      scene.camTarget = null;
      scene.cam.x += e.deltaX / scene.zoom;
      scene.cam.y += e.deltaY / scene.zoom;
      clampCam(scene, window.innerWidth, window.innerHeight);
      setPanHint(false);
    };

    let gestureBaseZoom = 1;
    const onGestureStart = (e: Event) => {
      if (modalOpenRef.current) return;
      e.preventDefault();
      gestureBaseZoom = scene.zoom;
    };
    const onGestureChange = (e: Event) => {
      if (modalOpenRef.current) return;
      e.preventDefault();
      const ge = e as Event & { scale?: number; clientX?: number; clientY?: number };
      if (typeof ge.scale === 'number') {
        const cx = typeof ge.clientX === 'number' ? ge.clientX : window.innerWidth / 2;
        const cy = typeof ge.clientY === 'number' ? ge.clientY : window.innerHeight / 2;
        applyZoom(gestureBaseZoom * ge.scale, cx, cy);
      }
    };

    let pinchDist = 0;
    const onTouchStart = (e: TouchEvent) => {
      if (modalOpenRef.current || e.touches.length !== 2) return;
      pinchDist = Math.hypot(
        e.touches[1].clientX - e.touches[0].clientX,
        e.touches[1].clientY - e.touches[0].clientY
      );
    };
    const onTouchMove = (e: TouchEvent) => {
      if (modalOpenRef.current || e.touches.length !== 2 || pinchDist <= 0) return;
      e.preventDefault();
      const dist = Math.hypot(
        e.touches[1].clientX - e.touches[0].clientX,
        e.touches[1].clientY - e.touches[0].clientY
      );
      const midX = (e.touches[0].clientX + e.touches[1].clientX) / 2;
      const midY = (e.touches[0].clientY + e.touches[1].clientY) / 2;
      applyZoom(scene.zoom * (dist / pinchDist), midX, midY);
      pinchDist = dist;
    };
    const onTouchEnd = (e: TouchEvent) => {
      if (e.touches.length < 2) pinchDist = 0;
    };

    el.addEventListener('wheel', onWheel, { passive: false });
    el.addEventListener('gesturestart', onGestureStart, { passive: false });
    el.addEventListener('gesturechange', onGestureChange, { passive: false });
    el.addEventListener('touchstart', onTouchStart, { passive: true });
    el.addEventListener('touchmove', onTouchMove, { passive: false });
    el.addEventListener('touchend', onTouchEnd, { passive: true });
    return () => {
      el.removeEventListener('wheel', onWheel);
      el.removeEventListener('gesturestart', onGestureStart);
      el.removeEventListener('gesturechange', onGestureChange);
      el.removeEventListener('touchstart', onTouchStart);
      el.removeEventListener('touchmove', onTouchMove);
      el.removeEventListener('touchend', onTouchEnd);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene, screen]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (accountOpen) {
          playClick();
          setAccountOpen(false);
        } else if (pickerSlotRef.current !== null) {
          playClick();
          setPickerSlot(null);
        } else if (shopOpen) {
          playClick();
          setShopOpen(false);
        } else if (binderOpen) {
          playBinderToggle(false);
          setBinderOpen(false);
        }
        return;
      }
      if (screen !== 'game' || shopOpen || binderOpen || accountOpen) return;
      if (e.key === '=' || e.key === '+') {
        applyZoom(scene.zoom * 1.15, window.innerWidth / 2, window.innerHeight / 2);
        return;
      }
      if (e.key === '-') {
        applyZoom(scene.zoom / 1.15, window.innerWidth / 2, window.innerHeight / 2);
        return;
      }
      if (e.key === '0') {
        applyZoom(1, window.innerWidth / 2, window.innerHeight / 2);
        return;
      }
      const step = 90 / scene.zoom;
      const move: Record<string, [number, number]> = {
        ArrowLeft: [-step, 0],
        ArrowRight: [step, 0],
        ArrowUp: [0, -step],
        ArrowDown: [0, step],
      };
      const delta = move[e.key];
      if (!delta) return;
      scene.camTarget = null;
      scene.cam.x += delta[0];
      scene.cam.y += delta[1];
      clampCam(scene, window.innerWidth, window.innerHeight);
      setPanHint(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screen, binderOpen, shopOpen, accountOpen, scene]);

  useEffect(() => {
    const onResize = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const nextScale = getScaleForViewport(vw, vh);
      scene.scale = nextScale;
      scene.world = getWorldSize(vw, vh);
      clampCam(scene, vw, vh);
      setScale(nextScale);
      setWorld(scene.world);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [scene]);

  const isHitOnPeekingCard = (clientX: number, clientY: number): boolean => {
    const active = scene.cards[scene.activeIndex];
    const pack = scene.pack;
    if (!active || active.mode !== 'queued' || pack.trashed || pack.tear < TEAR_RELEASE * 0.85) return false;
    const lift = 1 + pack.z * 0.065;
    const worldX = clientX / scene.zoom + scene.cam.x;
    const worldY = clientY / scene.zoom + scene.cam.y;
    const dx = (worldX - pack.x) / (scene.scale * lift);
    const dy = (worldY - pack.y) / (scene.scale * lift);
    const cos = Math.cos(-pack.visualAngle);
    const sin = Math.sin(-pack.visualAngle);
    const px = dx * cos - dy * sin + PACK_PX_W / 2;
    const py = dx * sin + dy * cos + PACK_PX_H / 2;
    if (px < 4.5 || px > 41.5) return false;
    return py >= active.peekTop - 1.5 && py <= getPackFrontLipY(px, pack.tear) + 0.8;
  };

  const extractActiveCard = () => {
    const card = scene.cards[scene.activeIndex];
    const pack = scene.pack;
    if (!card || card.mode !== 'queued' || pack.trashed || pack.tear < TEAR_RELEASE * 0.85) return;
    playCardPull(card.spec.rarity, card.spec.kind === 'luck');
    card.slideStart = card.peekTop;
    card.slideP = 0;
    card.mode = 'sliding';
    card.zr = ++scene.zTop;
    scene.peekHover = 0;
    pack.vx -= Math.sin(pack.angle) * 110;
    pack.vy += Math.cos(pack.angle) * 110;
    refreshCards();
  };

  // Physics, animation and rendering for everything on the table.
  useEffect(() => {
    if (screen !== 'game') return;
    const ctx = packCanvasRef.current?.getContext('2d');
    const frontCtx = frontCanvasRef.current?.getContext('2d') ?? undefined;
    const scrapCtx = scrapCanvasRef.current?.getContext('2d') ?? undefined;
    if (!ctx) return;

    // Reset cached keys so mounting from Title Screen paints fresh immediately
    hudKeyRef.current = '';
    camKeyRef.current = '';
    scene.pack.renderedTear = -1;
    if (packRef.current) {
      packRef.current.style.display = scene.pack.trashed ? 'none' : '';
      packRef.current.style.pointerEvents = scene.pack.trashed ? 'none' : '';
    }
    if (packShadowRef.current) {
      packShadowRef.current.style.display = scene.pack.trashed ? 'none' : '';
    }

    const drawPack = () => {
      const p = scene.pack;
      const hasStack = scene.cards.some((c) => c.mode === 'queued' || c.mode === 'sliding');
      renderBoosterPack(ctx, p.tiltX, p.tiltY, p.tear, scrapCtx, hasStack ? frontCtx : undefined, p.variant);
      if (!hasStack && frontCtx && !scene.frontCleared) {
        frontCtx.clearRect(0, 0, PACK_PX_W, PACK_PX_H);
        scene.frontCleared = true;
      }
      p.renderedTiltX = p.tiltX;
      p.renderedTiltY = p.tiltY;
      p.renderedTear = p.tear;
    };

    let rafId = 0;
    let previous = performance.now();

    const frame = (now: number) => {
      const dt = Math.min(0.032, Math.max(0.001, (now - previous) / 1000));
      previous = now;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const { cam, pack } = scene;
      const zoom = scene.zoom;
      const world = scene.world;
      const scale = scene.scale;
      const pw = PACK_PX_W * scale;
      const ph = PACK_PX_H * scale;
      const cw = CARD_PX_W * CARD_DISPLAY_RATIO * scale;
      const ch = CARD_PX_H * CARD_DISPLAY_RATIO * scale;
      const packGone = pack.trashed;
      let cardsChanged = false;
      let shouldPersist = false;

      let held: TableBody | null = !packGone && pack.dragging ? pack : null;
      const holdingPack = held !== null;
      if (!held) held = scene.cards.find((card) => card.dragging) ?? null;
      const trashRect = held ? trashWrapRef.current?.getBoundingClientRect() : undefined;
      const nearTrash =
        !!held &&
        !!trashRect &&
        held.px >= trashRect.left - 34 &&
        held.px <= trashRect.right + 34 &&
        held.py >= trashRect.top - 34 &&
        held.py <= trashRect.bottom + 34;
      if (held && !nearTrash) {
        const edge = 70;
        const ax = held.px < edge ? held.px / edge - 1 : held.px > vw - edge ? 1 - (vw - held.px) / edge : 0;
        const ay = held.py < edge ? held.py / edge - 1 : held.py > vh - edge ? 1 - (vh - held.py) / edge : 0;
        if (ax !== 0 || ay !== 0) {
          scene.camTarget = null;
          cam.x += (clamp(ax, -1, 1) * 1000 * dt) / zoom;
          cam.y += (clamp(ay, -1, 1) * 1000 * dt) / zoom;
          clampCam(scene, vw, vh);
        }
      }

      const target = scene.camTarget;
      if (target) {
        const ease = (from: number, to: number) => {
          const gap = to - from;
          const move = gap * Math.min(1, dt * 9);
          return Math.abs(gap) <= 1 ? to : from + (Math.abs(move) < 1 ? Math.sign(gap) : move);
        };
        cam.x = ease(cam.x, target.x);
        cam.y = ease(cam.y, target.y);
        if (Math.abs(cam.x - target.x) <= 0.5 && Math.abs(cam.y - target.y) <= 0.5) {
          cam.x = target.x;
          cam.y = target.y;
          scene.camTarget = null;
        }
      }

      let strain = 0;
      let liftScale = 1;
      if (!packGone) {
        if (pack.dragging) {
          pack.pointerX = pack.px / zoom + cam.x;
          pack.pointerY = pack.py / zoom + cam.y;
        }
        stepMotion(pack, dt, pw, ph, world.w, world.h, 7400);
        if (pack.dragging && !pack.moved && !pack.tearStarted) {
          pack.holdP = Math.min(1, pack.holdP + dt / 0.8);
          const tickStep = Math.floor(pack.holdP * 5);
          if (tickStep > pack.lastTickStep && pack.holdP < 1) {
            pack.lastTickStep = tickStep;
            playChargeTick(pack.holdP, false);
          }
          if (pack.holdP === 1) {
            pack.tearStarted = true;
            playPackTear();
            shouldPersist = true;
          }
        } else {
          pack.holdP = Math.max(0, pack.holdP - dt * 3);
          if (pack.holdP === 0) pack.lastTickStep = 0;
        }
        if (pack.tearStarted) pack.tear = Math.min(1, pack.tear + dt / TEAR_SECONDS);

        strain = Math.min(1, pack.tear / TEAR_RELEASE);
        const recoil = Math.max(0, (pack.tear - TEAR_RELEASE) / (1 - TEAR_RELEASE));
        const twist = -0.052 * strain ** 1.4 * Math.cos(recoil * 18) * (1 - recoil) ** 3;
        pack.visualAngle = pack.angle + twist;
        const shake = pack.tearStarted ? 0 : Math.sin(now / 28) * pack.holdP ** 2 * 2.5;
        updateBodyPose(pack, dt, pw, ph, true, shake);
        liftScale = 1 + pack.z * 0.065;
      }

      scene.peekHoverSmooth += (scene.peekHover - scene.peekHoverSmooth) * Math.min(1, dt * 16);

      for (let i = 0; i < scene.cards.length; i++) {
        const card = scene.cards[i];
        if (card.mode === 'queued') {
          const peekRise = smoothstep(0.26, 0.92, pack.tear);
          const backOffset = i > scene.activeIndex ? 2.5 : 0;
          const hoverOffset = i === scene.activeIndex ? scene.peekHoverSmooth * 2 : 0;
          const targetTop = 14 - peekRise * 11 + backOffset - hoverOffset;
          card.peekTop += (targetTop - card.peekTop) * Math.min(1, dt * 15);
        } else if (card.mode === 'sliding') {
          card.slideP = Math.min(1, card.slideP + dt / 0.42);
          const eased = 1 - (1 - card.slideP) ** 2.5;
          card.peekTop = card.slideStart + (-51 - card.slideStart) * eased;

          if (card.slideP === 1) {
            const centerY = (card.peekTop + (CARD_PX_H * CARD_DISPLAY_RATIO) / 2 - PACK_PX_H / 2) * scale;
            card.x = pack.x - centerY * Math.sin(pack.visualAngle) * liftScale;
            card.y = pack.y + centerY * Math.cos(pack.visualAngle) * liftScale;
            card.angle = pack.visualAngle;
            if (card.angle > Math.PI) card.angle -= Math.PI * 2;
            if (card.angle < -Math.PI) card.angle += Math.PI * 2;
            card.renderScale = liftScale;
            card.z = 1;
            card.fromX = card.x;
            card.fromY = card.y;
            card.fromAngle = card.angle;
            card.fromScale = card.renderScale;

            const landing = findOpenSpot(scene, pack, { w: cw, h: ch }, { skipCard: i, avoidPack: true });
            card.targetX = landing.x;
            card.targetY = landing.y;
            card.mode = 'settling';
            card.settleP = 0;
            scene.activeIndex = i + 1;
            cardsChanged = true;
            shouldPersist = true;
            drawPack();
          }
        } else if (card.mode === 'settling') {
          card.settleP = Math.min(1, card.settleP + dt / 0.46);
          const ease = 1 - (1 - card.settleP) ** 3;
          card.x = card.fromX + (card.targetX - card.fromX) * ease;
          card.y = card.fromY + (card.targetY - card.fromY) * ease;
          card.angle = card.fromAngle * (1 - ease);
          card.renderScale = card.fromScale + (1 - card.fromScale) * ease;
          card.z = 1 - smoothstep(0.45, 1, card.settleP);
          card.tiltX *= Math.exp(-12 * dt);
          card.tiltY *= Math.exp(-12 * dt);
          if (card.settleP === 1) {
            card.x = card.targetX;
            card.y = card.targetY;
            card.angle = 0;
            card.renderScale = 1;
            card.z = 0;
            card.mode = 'free';
          }
        } else if (card.mode === 'free') {
          if (card.dragging) {
            card.pointerX = card.px / zoom + cam.x;
            card.pointerY = card.py / zoom + cam.y;
          }
          stepMotion(card, dt, cw, ch, world.w, world.h, 8200);

          let consumeShake = 0;
          if (card.spec.kind === 'luck') {
            if (card.dragging && !card.moved) {
              card.holdP = Math.min(1, card.holdP + dt / 0.75);
              consumeShake = Math.sin(now / 22) * card.holdP ** 1.5 * 5.2;
              const tickStep = Math.floor(card.holdP * 5);
              if (tickStep > card.lastTickStep && card.holdP < 1) {
                card.lastTickStep = tickStep;
                playChargeTick(card.holdP, true);
              }
              if (card.holdP >= 1) {
                card.dragging = false;
                card.pointerId = -1;
                card.vx = 0;
                card.vy = 0;
                card.omega = 0;
                card.mode = 'consuming';
                card.consumeP = 0;
                triggerCloverBurst(card.x, card.y, card.spec.luck);
              }
            } else {
              card.holdP = Math.max(0, card.holdP - dt * 3.5);
              if (card.holdP === 0) card.lastTickStep = 0;
            }
          }

          updateBodyPose(card, dt, cw, ch, false, consumeShake);
          card.renderScale = 1 + card.z * 0.055 + card.holdP * 0.14;
          const freeCtx = freeCanvasRefs.current[i]?.getContext('2d');
          if (
            freeCtx &&
            (Math.abs(card.tiltX - card.renderedTiltX) > 0.6 || Math.abs(card.tiltY - card.renderedTiltY) > 0.6)
          ) {
            renderIncomeCard(freeCtx, card.spec, card.tiltX, card.tiltY);
            card.renderedTiltX = card.tiltX;
            card.renderedTiltY = card.tiltY;
          }
        } else if (card.mode === 'consuming') {
          card.consumeP = Math.min(1, card.consumeP + dt / 0.5);
          if (card.consumeP >= 1) {
            card.mode = 'trashed';
            card.holdP = 0;
            cardsChanged = true;
          }
        }
      }

      if (
        !packGone &&
        (pack.tear !== pack.renderedTear ||
          Math.abs(pack.tiltX - pack.renderedTiltX) > 0.35 ||
          Math.abs(pack.tiltY - pack.renderedTiltY) > 0.35)
      ) {
        drawPack();
      }

      const camKey = `${zoom.toFixed(4)}:${cam.x.toFixed(2)},${cam.y.toFixed(2)}`;
      if (camKey !== camKeyRef.current && worldRef.current) {
        camKeyRef.current = camKey;
        worldRef.current.style.transform = `scale(${zoom.toFixed(4)}) translate3d(${(-cam.x).toFixed(2)}px, ${(-cam.y).toFixed(2)}px, 0)`;
      }

      const packEl = packRef.current;
      if (packEl && !packGone) {
        packEl.style.zIndex = String(pack.zr * 2 + 1);
        packEl.style.transform = `translate3d(${pack.x - pw / 2}px, ${pack.y - ph / 2}px, 0) perspective(700px) rotateZ(${pack.visualAngle}rad) rotateX(${pack.tiltX.toFixed(2)}deg) rotateY(${pack.tiltY.toFixed(2)}deg) scale(${liftScale.toFixed(4)})`;
      }

      const picking = pickerSlotRef.current !== null;
      for (let i = 0; i < scene.cards.length; i++) {
        const card = scene.cards[i];
        const peekEl = peekWrapRefs.current[i];
        if (peekEl) {
          const visible = (card.mode === 'queued' && pack.tear > 0.02) || card.mode === 'sliding';
          peekEl.style.display = visible ? 'block' : 'none';
          if (visible) {
            const ratio =
              card.mode === 'sliding'
                ? INSIDE_CARD_RATIO + (CARD_DISPLAY_RATIO - INSIDE_CARD_RATIO) * smoothstep(0.45, 1, card.slideP)
                : INSIDE_CARD_RATIO;
            const width = CARD_PX_W * ratio * scale;
            const height = CARD_PX_H * ratio * scale;
            const offsetX = card.mode === 'queued' && i > scene.activeIndex ? 1.3 * scale : 0;
            peekEl.style.width = `${width}px`;
            peekEl.style.height = `${height}px`;
            peekEl.style.transform = `translate3d(${((pw - width) / 2 + offsetX).toFixed(2)}px, ${(card.peekTop * scale).toFixed(2)}px, 0)`;
          }
        }

        const freeEl = freeWrapRefs.current[i];
        const shadowEl = freeShadowRefs.current[i];
        if (!freeEl || !shadowEl) continue;

        if (card.mode === 'consuming') {
          const p = card.consumeP;
          const swell = p < 0.28 ? 1.18 + (p / 0.28) * 0.14 : 1.32 * Math.max(0, 1 - (p - 0.28) / 0.72);
          const spinDeg = p * 540;
          const risePx = p * 58;
          const op = p < 0.35 ? 1 : Math.max(0, 1 - (p - 0.35) / 0.65);

          freeEl.style.display = 'block';
          freeEl.classList.remove('card-pickable');
          freeEl.style.pointerEvents = 'none';
          freeEl.style.zIndex = String(card.zr * 2 + 5);
          freeEl.style.opacity = op.toFixed(3);
          freeEl.style.boxShadow = '';
          freeEl.style.filter = `brightness(${(1.25 + p * 2.2).toFixed(2)})`;
          freeEl.style.transform = `translate3d(${(card.x - cw / 2).toFixed(2)}px, ${(card.y - ch / 2 - risePx).toFixed(2)}px, 0) perspective(700px) rotateZ(${card.angle + p * 0.7}rad) rotateY(${spinDeg.toFixed(1)}deg) scale(${swell.toFixed(4)})`;

          shadowEl.style.display = 'block';
          shadowEl.style.opacity = (0.16 * (1 - p)).toFixed(3);
          continue;
        }

        const isFree = card.mode === 'settling' || card.mode === 'free';
        freeEl.style.display = isFree ? 'block' : 'none';
        shadowEl.style.display = isFree ? 'block' : 'none';
        if (!isFree) continue;

        freeEl.style.pointerEvents = '';
        freeEl.style.opacity = '1';
        freeEl.classList.toggle('card-pickable', picking && card.spec.kind === 'income');
        freeEl.style.zIndex = String(card.zr * 2 + 1);
        shadowEl.style.zIndex = String(card.zr * 2);

        if (card.spec.kind === 'luck' && card.holdP > 0.01) {
          const bright = (1 + card.holdP * 0.45).toFixed(2);
          freeEl.style.filter = `brightness(${bright})`;
          freeEl.style.boxShadow = `0 0 0 ${Math.ceil(2 + card.holdP * 4)}px #4ade80, 0 0 0 ${Math.ceil(5 + card.holdP * 6)}px #14532d`;
        } else {
          if (freeEl.style.filter) freeEl.style.filter = '';
          if (freeEl.style.boxShadow) freeEl.style.boxShadow = '';
        }

        const flat =
          card.mode === 'free' &&
          !card.dragging &&
          card.holdP <= 0.01 &&
          Math.hypot(card.vx, card.vy) < 0.5 &&
          Math.abs(card.angle) < 0.004 &&
          Math.abs(card.tiltX) < 0.1 &&
          Math.abs(card.tiltY) < 0.1 &&
          card.z < 0.01;
        const holdJitterX = card.holdP > 0 ? Math.sin(now / 18) * card.holdP ** 2 * 4.5 : 0;
        const holdJitterY = card.holdP > 0 ? Math.cos(now / 21) * card.holdP ** 2 * 3.0 : 0;

        freeEl.style.transform = flat
          ? `translate3d(${Math.round(card.x - cw / 2)}px, ${Math.round(card.y - ch / 2)}px, 0)`
          : `translate3d(${(card.x - cw / 2 + holdJitterX).toFixed(2)}px, ${(card.y - ch / 2 + holdJitterY).toFixed(2)}px, 0) perspective(700px) rotateZ(${card.angle}rad) rotateX(${card.tiltX.toFixed(2)}deg) rotateY(${card.tiltY.toFixed(2)}deg) scale(${card.renderScale.toFixed(4)})`;
        const sx = card.x + 3 + card.z * 11 + card.tiltY * 0.4;
        const sy = card.y + 5 + card.z * 15 - card.tiltX * 0.4;
        const shadowScale = (0.95 + card.z * 0.03) * Math.min(1, card.renderScale);
        shadowEl.style.transform = `translate3d(${(sx - cw / 2).toFixed(2)}px, ${(sy - ch / 2).toFixed(2)}px, 0) rotateZ(${card.angle}rad) scale(${shadowScale.toFixed(4)})`;
        shadowEl.style.filter = `blur(${(4 + card.z * 11).toFixed(1)}px)`;
        shadowEl.style.opacity = (0.2 - card.z * 0.05).toFixed(3);
      }

      const hitEl = peekHitRef.current;
      const active = scene.cards[scene.activeIndex];
      if (hitEl) {
        const canPull = active?.mode === 'queued' && pack.tear >= TEAR_RELEASE * 0.85 && !packGone && !picking;
        hitEl.style.display = canPull ? 'block' : 'none';
        if (active && canPull) hitEl.setAttribute('aria-label', `Pull ${active.spec.name} from pack`);
      }

      const shadow = packShadowRef.current;
      if (shadow && !packGone) {
        const sx = pack.x + 3 + pack.z * 11 + pack.tiltY * 0.45;
        const sy = pack.y + 5 + pack.z * 16 - pack.tiltX * 0.45;
        const hasCard = scene.cards.some((c) => c.mode === 'queued' || c.mode === 'sliding');
        const crop = ((ph * 10) / PACK_PX_H) * strain * (hasCard && pack.tear > 0.3 ? 0.35 : 1);
        shadow.style.zIndex = String(pack.zr * 2);
        shadow.style.transform = `translate3d(${sx - pw / 2}px, ${sy - ph / 2}px, 0) rotateZ(${pack.visualAngle}rad) scale(${(0.94 + pack.z * 0.04).toFixed(4)}) translateY(${crop / 2}px) scaleY(${1 - crop / ph})`;
        shadow.style.filter = `blur(${(5 + pack.z * 12).toFixed(1)}px)`;
        shadow.style.opacity = (0.22 - pack.z * 0.06).toFixed(3);
      }

      const pointerEl = packPointerRef.current;
      if (pointerEl) {
        const sx = (pack.x - cam.x) * zoom;
        const sy = (pack.y - cam.y) * zoom;
        const screenPw = pw * zoom;
        const screenPh = ph * zoom;
        const offScreen =
          !packGone &&
          (sx < -screenPw * 0.25 || sx > vw + screenPw * 0.25 || sy < -screenPh * 0.25 || sy > vh + screenPh * 0.25);
        if (offScreen && !modalOpenRef.current) {
          const ey = clamp(sy, vw < 700 ? 176 : 74, vh - 72);
          const ex = clamp(sx, Math.min(ey < 160 ? 300 : 190, vw / 2), Math.max(vw - 150, vw / 2));
          pointerEl.style.display = 'flex';
          pointerEl.style.left = `${Math.round(ex - 50)}px`;
          pointerEl.style.top = `${Math.round(ey - 20)}px`;
          if (packArrowRef.current) {
            packArrowRef.current.style.transform = `rotate(${Math.atan2(sy - ey, sx - ex).toFixed(3)}rad)`;
          }
        } else if (pointerEl.style.display !== 'none') {
          pointerEl.style.display = 'none';
        }
      }

      const income = slotCardsRef.current.reduce<number>((sum, id) => {
        const spec = id === null ? undefined : scene.cards[id]?.spec;
        return sum + (spec?.perSecond ?? 0);
      }, 0);
      moneyRef.current += income * dt;
      const hudKey = `${Math.floor(moneyRef.current)}:${income}`;
      if (hudKey !== hudKeyRef.current) {
        hudKeyRef.current = hudKey;
        if (moneyTextRef.current) {
          moneyTextRef.current.textContent = `$${Math.floor(moneyRef.current).toLocaleString()}`;
        }
        if (rateChipRef.current) {
          rateChipRef.current.textContent = `+$${income}/s`;
          rateChipRef.current.style.display = income > 0 ? 'inline-block' : 'none';
        }
      }

      const holding = held !== null;
      const canBin = holding && (!holdingPack || pack.tear > 0.5);
      const overTrash = nearTrash && canBin;
      const trashScale = overTrash ? 1.9 : holding ? 1.55 : 1;
      const trashEl = trashWrapRef.current;
      if (trashEl && (trashEl.dataset.scale !== String(trashScale) || trashEl.dataset.hot !== String(overTrash))) {
        trashEl.dataset.scale = String(trashScale);
        trashEl.dataset.hot = String(overTrash);
        trashEl.style.transform = `scale(${trashScale})`;
        trashEl.style.filter = overTrash
          ? 'drop-shadow(0 10px 0 rgba(153, 27, 27, 0.35))'
          : 'drop-shadow(0 4px 4px rgba(15, 23, 42, 0.18))';
      }
      if (trashOpenRef.current !== holding || trashHotRef.current !== overTrash) {
        trashOpenRef.current = holding;
        trashHotRef.current = overTrash;
        const trashCtx = trashCanvasRef.current?.getContext('2d');
        if (trashCtx) drawTrashCan(trashCtx, holding, overTrash);
      }

      if (cardsChanged) setCardVersion((v) => v + 1);
      if (shouldPersist) persistGame(false);
      rafId = requestAnimationFrame(frame);
    };

    drawPack();
    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene, screen]);

  const pointerOverTrash = (x: number, y: number) => {
    const rect = trashWrapRef.current?.getBoundingClientRect();
    if (!rect) return false;
    return x >= rect.left - 34 && x <= rect.right + 34 && y >= rect.top - 34 && y <= rect.bottom + 34;
  };

  // ---- Table: drag empty space to look around ----
  const handleWorldDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    const pan = scene.pan;
    if (e.target !== e.currentTarget || pan.active || (e.pointerType === 'mouse' && e.button !== 0)) return;
    scene.camTarget = null;
    pan.active = true;
    pan.id = e.pointerId;
    pan.lastX = e.clientX;
    pan.lastY = e.clientY;
    pan.moved = 0;
    e.currentTarget.setPointerCapture(e.pointerId);
    e.currentTarget.style.cursor = 'grabbing';
  };

  const handleWorldMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const pan = scene.pan;
    if (!pan.active || e.pointerId !== pan.id) return;
    const dx = e.clientX - pan.lastX;
    const dy = e.clientY - pan.lastY;
    pan.lastX = e.clientX;
    pan.lastY = e.clientY;
    scene.cam.x -= dx / scene.zoom;
    scene.cam.y -= dy / scene.zoom;
    clampCam(scene, window.innerWidth, window.innerHeight);
    pan.moved += Math.abs(dx) + Math.abs(dy);
    if (pan.moved > 24) setPanHint(false);
  };

  const handleWorldUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    const pan = scene.pan;
    if (!pan.active || e.pointerId !== pan.id) return;
    pan.active = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
    e.currentTarget.style.cursor = '';
  };

  const lookAt = (x: number, y: number) => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const viewW = vw / scene.zoom;
    const viewH = vh / scene.zoom;
    scene.camTarget = {
      x: clamp(x - viewW / 2, 0, Math.max(0, scene.world.w - viewW)),
      y: clamp(y - viewH / 2, 0, Math.max(0, scene.world.h - viewH)),
    };
  };

  const goToPack = () => {
    playClick();
    lookAt(scene.pack.x, scene.pack.y);
    setPanHint(false);
  };

  // ---- Booster pack ----
  const startPackDrag = (e: ReactPointerEvent<HTMLDivElement>) => {
    const pack = scene.pack;
    if (pack.dragging || pack.trashed || (e.pointerType === 'mouse' && e.button !== 0)) return;
    e.preventDefault();
    playPickup();
    pack.zr = ++scene.zTop;
    pack.px = e.clientX;
    pack.py = e.clientY;
    beginDrag(
      pack,
      e.pointerId,
      e.clientX / scene.zoom + scene.cam.x,
      e.clientY / scene.zoom + scene.cam.y,
      PACK_PX_W * scene.scale,
      PACK_PX_H * scene.scale
    );
    pack.startX = e.clientX;
    pack.startY = e.clientY;
    pack.moved = false;
    pack.holdP = 0;
    pack.lastTickStep = 0;
    if (packRef.current) {
      packRef.current.setPointerCapture(e.pointerId);
      packRef.current.style.cursor = 'grabbing';
    }
  };

  const handlePackDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if ((e.pointerType === 'mouse' && e.button !== 0) || scene.pack.trashed) return;
    if (isHitOnPeekingCard(e.clientX, e.clientY)) {
      e.preventDefault();
      extractActiveCard();
    } else {
      startPackDrag(e);
    }
  };

  const handlePackMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const pack = scene.pack;
    if (!pack.dragging) {
      const overPeek = isHitOnPeekingCard(e.clientX, e.clientY);
      scene.peekHover = overPeek ? 1 : 0;
      if (packRef.current) packRef.current.style.cursor = overPeek ? 'pointer' : 'grab';
      return;
    }
    if (e.pointerId !== pack.pointerId) return;
    pack.px = e.clientX;
    pack.py = e.clientY;
    if (Math.hypot(e.clientX - pack.startX, e.clientY - pack.startY) > 10) pack.moved = true;
  };

  const trashPack = () => {
    const pack = scene.pack;
    if (pack.trashed) return;
    playTrash();
    pack.trashed = true;
    pack.dragging = false;
    pack.pointerId = -1;
    pack.vx = 0;
    pack.vy = 0;
    pack.renderedTear = -1;
    if (packRef.current) {
      packRef.current.style.display = 'none';
      packRef.current.style.pointerEvents = 'none';
    }
    if (packShadowRef.current) packShadowRef.current.style.display = 'none';
    persistGame(true);
  };

  const handlePackUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    const pack = scene.pack;
    if (!pack.dragging || e.pointerId !== pack.pointerId) return;
    pack.dragging = false;
    pack.pointerId = -1;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
    e.currentTarget.style.cursor = 'grab';
    if (pack.tear > 0.5 && pointerOverTrash(e.clientX, e.clientY)) {
      trashPack();
    } else {
      playDrop();
      if (hasCurrentProgress()) persistGame(false);
    }
  };

  const handlePeekDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.stopPropagation();
    if (isHitOnPeekingCard(e.clientX, e.clientY)) {
      e.preventDefault();
      extractActiveCard();
    } else {
      startPackDrag(e);
    }
  };

  // ---- Binder ----
  const startPicking = (slot: number) => {
    setBinderOpen(false);
    setPickerSlot(slot);
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const cx = scene.cam.x + vw / (2 * scene.zoom);
    const cy = scene.cam.y + vh / (2 * scene.zoom);
    let nearest: CardBody | null = null;
    let nearestDist = Infinity;
    let anyInView = false;
    for (const card of scene.cards) {
      if ((card.mode !== 'free' && card.mode !== 'settling') || card.spec.kind !== 'income') continue;
      const sx = (card.x - scene.cam.x) * scene.zoom;
      const sy = (card.y - scene.cam.y) * scene.zoom;
      if (sx > 40 && sx < vw - 40 && sy > 40 && sy < vh - 40) anyInView = true;
      const dist = Math.hypot(card.x - cx, card.y - cy);
      if (dist < nearestDist) {
        nearestDist = dist;
        nearest = card;
      }
    }
    if (!anyInView && nearest) lookAt(nearest.x, nearest.y);
  };

  const placeCardInSlot = (slot: number, index: number): boolean => {
    const card = scene.cards[index];
    const slots = slotCardsRef.current;
    if (!card || card.spec.kind !== 'income' || (card.mode !== 'free' && card.mode !== 'settling')) return false;
    if (slots[slot] !== null || slots.includes(index)) return false;
    playSlotPlace();
    card.mode = 'bound';
    card.dragging = false;
    card.vx = 0;
    card.vy = 0;
    const next = [...slots];
    next[slot] = index;
    slotCardsRef.current = next;
    setSlotCards(next);
    refreshCards();
    persistGame(true);
    return true;
  };

  const finishPick = (slot: number, index: number) => {
    if (!placeCardInSlot(slot, index)) return;
    setPickerSlot(null);
    setBinderOpen(true);
  };

  const takeOutCard = (slot: number) => {
    const slots = slotCardsRef.current;
    const index = slots[slot];
    if (index === null) return;
    playSlotRemove();
    const card = scene.cards[index];
    const size = { w: CARD_PX_W * CARD_DISPLAY_RATIO * scene.scale, h: CARD_PX_H * CARD_DISPLAY_RATIO * scene.scale };
    const spot = findOpenSpot(
      scene,
      {
        x: scene.cam.x + window.innerWidth / (2 * scene.zoom),
        y: scene.cam.y + window.innerHeight / (2 * scene.zoom),
      },
      size,
      { skipCard: index, avoidPack: true }
    );
    Object.assign(card, createMotionBody(spot.x, spot.y));
    card.mode = 'free';
    card.z = 1.3;
    card.zr = ++scene.zTop;
    card.renderScale = 1;
    card.renderedTiltX = 999;
    const next = slots.map((id, i) => (i === slot ? null : id));
    slotCardsRef.current = next;
    setSlotCards(next);
    refreshCards();
    persistGame(true);
  };

  // ---- Cards on the table ----
  const trashCard = (index: number) => {
    playTrash();
    const card = scene.cards[index];
    card.mode = 'trashed';
    card.dragging = false;
    card.holdP = 0;
    card.vx = 0;
    card.vy = 0;
    refreshCards();
    persistGame(true);
  };

  const handleFreeDown = (index: number, e: ReactPointerEvent<HTMLDivElement>) => {
    const card = scene.cards[index];
    if (card.dragging || (e.pointerType === 'mouse' && e.button !== 0)) return;
    if (card.mode !== 'free' && card.mode !== 'settling') return;
    e.preventDefault();
    e.stopPropagation();
    if (pickerSlotRef.current !== null) {
      if (card.spec.kind === 'income') {
        finishPick(pickerSlotRef.current, index);
      }
      return;
    }
    playPickup();
    if (card.mode === 'settling') {
      card.mode = 'free';
      card.renderScale = 1;
    }
    card.zr = ++scene.zTop;
    card.px = e.clientX;
    card.py = e.clientY;
    card.startX = e.clientX;
    card.startY = e.clientY;
    card.moved = false;
    card.holdP = 0;
    card.lastTickStep = 0;
    beginDrag(
      card,
      e.pointerId,
      e.clientX / scene.zoom + scene.cam.x,
      e.clientY / scene.zoom + scene.cam.y,
      CARD_PX_W * CARD_DISPLAY_RATIO * scene.scale,
      CARD_PX_H * CARD_DISPLAY_RATIO * scene.scale
    );
    e.currentTarget.setPointerCapture(e.pointerId);
    e.currentTarget.style.cursor = 'grabbing';
  };

  const handleFreeMove = (index: number, e: ReactPointerEvent<HTMLDivElement>) => {
    const card = scene.cards[index];
    if (!card.dragging || e.pointerId !== card.pointerId) return;
    card.px = e.clientX;
    card.py = e.clientY;
    if (Math.hypot(e.clientX - card.startX, e.clientY - card.startY) > 10) {
      card.moved = true;
    }
  };

  const handleFreeUp = (index: number, e: ReactPointerEvent<HTMLDivElement>) => {
    const card = scene.cards[index];
    if (!card.dragging || e.pointerId !== card.pointerId) return;
    const dropInTrash = pointerOverTrash(e.clientX, e.clientY);
    card.dragging = false;
    card.pointerId = -1;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
    e.currentTarget.style.cursor = 'grab';
    if (dropInTrash) {
      trashCard(index);
    } else {
      playDrop();
      if (hasCurrentProgress()) persistGame(false);
    }
  };

  const activeSummary =
    screen === 'game'
      ? {
          hasSave: hasCurrentProgress(),
          money: Math.floor(moneyRef.current),
          luck,
          boundCount: slotCards.filter((id) => id !== null).length,
          packsBought,
          tableCards: scene.cards.filter((c) => c.mode === 'free').length,
          savedAt: Date.now(),
        }
      : getSaveSummary(getStorageKeyForAccount(account));

  return (
    <>
      {screen === 'title' ? (
        <TitleScreen
          account={account}
          summary={activeSummary}
          fontsReady={fontsReady}
          muted={muted}
          onToggleMute={handleToggleMute}
          onPlay={() => setScreen('game')}
          onOpenAccount={() => setAccountOpen(true)}
        />
      ) : (
        <main
          ref={mainRef}
          className="game-root relative h-screen w-screen bg-white select-none touch-none"
          onScroll={(e) => {
            e.currentTarget.scrollTop = 0;
            e.currentTarget.scrollLeft = 0;
          }}
        >
          {/* The table: a big surface the screen looks onto. Everything on it uses table coordinates. */}
          <div
            ref={worldRef}
            className="table-world"
            style={{
              width: world.w,
              height: world.h,
              transform: `scale(${scene.zoom}) translate3d(${-scene.cam.x}px, ${-scene.cam.y}px, 0)`,
            }}
            onPointerDown={handleWorldDown}
            onPointerMove={handleWorldMove}
            onPointerUp={handleWorldUp}
            onPointerCancel={handleWorldUp}
            onLostPointerCapture={handleWorldUp}
          >
            <div
              ref={packShadowRef}
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-0 rounded-[4px] bg-slate-900"
              style={{ width: packW, height: packH, willChange: 'transform, filter, opacity' }}
            />

            {freeList.map((index) => (
              <div
                key={`${sessionNonce}-shadow-${index}`}
                ref={(node) => {
                  freeShadowRefs.current[index] = node;
                }}
                aria-hidden="true"
                className="pointer-events-none absolute top-0 left-0 rounded-[7px] bg-slate-900"
                style={{ display: 'none', width: cardW, height: cardH, willChange: 'transform, filter, opacity' }}
              />
            ))}

            <div
              ref={packRef}
              onPointerDown={handlePackDown}
              onPointerMove={handlePackMove}
              onPointerUp={handlePackUp}
              onPointerCancel={handlePackUp}
              onLostPointerCapture={handlePackUp}
              onPointerLeave={() => {
                scene.peekHover = 0;
              }}
              onContextMenu={(e) => e.preventDefault()}
              className="absolute top-0 left-0 cursor-grab touch-none"
              style={{ width: packW, height: packH, willChange: 'transform', transformStyle: 'preserve-3d' }}
            >
              <canvas ref={packCanvasRef} width={PACK_PX_W} height={PACK_PX_H} className="pixel-canvas block h-full w-full" />

              <div className="pointer-events-none absolute inset-0" style={{ zIndex: 2 }}>
                {peekList.map((index) => {
                  const spec = scene.cards[index]?.spec;
                  if (!spec) return null;
                  return (
                    <div
                      key={`${sessionNonce}-peek-${index}`}
                      ref={(node) => {
                        peekWrapRefs.current[index] = node;
                      }}
                      aria-hidden="true"
                      className="absolute top-0 left-0"
                      style={{ display: 'none', zIndex: 100000 - index, willChange: 'transform' }}
                    >
                      <canvas
                        ref={(node) => drawCard(node, spec)}
                        width={CARD_CANVAS_W}
                        height={CARD_CANVAS_H}
                        className="block h-full w-full"
                      />
                    </div>
                  );
                })}
              </div>

              <canvas
                ref={frontCanvasRef}
                width={PACK_PX_W}
                height={PACK_PX_H}
                aria-hidden="true"
                className="pixel-canvas pointer-events-none absolute top-0 left-0 h-full w-full"
                style={{ zIndex: 3 }}
              />
              <canvas
                ref={scrapCanvasRef}
                width={SCRAP_PX_W}
                height={SCRAP_PX_H}
                aria-hidden="true"
                className="pixel-canvas pointer-events-none absolute"
                style={{
                  zIndex: 4,
                  left: -SCRAP_PAD_LEFT * scale,
                  top: -SCRAP_PAD_TOP * scale,
                  width: SCRAP_PX_W * scale,
                  height: SCRAP_PX_H * scale,
                }}
              />
              <div
                ref={peekHitRef}
                role="button"
                tabIndex={0}
                onPointerDown={handlePeekDown}
                onPointerMove={(e) => {
                  scene.peekHover = isHitOnPeekingCard(e.clientX, e.clientY) ? 1 : 0;
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    extractActiveCard();
                  }
                }}
                className="absolute cursor-pointer touch-none"
                style={{
                  display: 'none',
                  zIndex: 5,
                  left: 4 * scale,
                  top: -6 * scale,
                  width: 38 * scale,
                  height: 27 * scale,
                }}
              />
            </div>

            {freeList.map((index) => {
              const spec = scene.cards[index]?.spec;
              if (!spec) return null;
              return (
                <div
                  key={`${sessionNonce}-card-${index}`}
                  ref={(node) => {
                    freeWrapRefs.current[index] = node;
                  }}
                  aria-label={formatCardAria(spec)}
                  onPointerDown={(e) => handleFreeDown(index, e)}
                  onPointerMove={(e) => handleFreeMove(index, e)}
                  onPointerUp={(e) => handleFreeUp(index, e)}
                  onPointerCancel={(e) => handleFreeUp(index, e)}
                  onLostPointerCapture={(e) => handleFreeUp(index, e)}
                  onContextMenu={(e) => e.preventDefault()}
                  className="absolute top-0 left-0 cursor-grab touch-none"
                  style={{ display: 'none', width: cardW, height: cardH, willChange: 'transform', transformStyle: 'preserve-3d' }}
                >
                  <canvas
                    ref={(node) => {
                      freeCanvasRefs.current[index] = node;
                      drawCard(node, spec);
                    }}
                    width={CARD_CANVAS_W}
                    height={CARD_CANVAS_H}
                    className="block h-full w-full"
                  />
                </div>
              );
            })}

            {/* Fully pixelated Lucky Clover sunbeam burst & floating +0.5x LUCK! text */}
            {cloverBursts.map((burst) => (
              <CloverBurst key={burst.id} x={burst.x} y={burst.y} label={burst.label} />
            ))}
          </div>

          {/* Top-left Money + Luck HUD */}
          <div
            role="status"
            aria-label="Money"
            className="px-panel font-pixel pointer-events-none absolute top-5 left-5 z-30 flex items-center gap-3 py-2 pr-4 pl-3"
          >
            <Sprite w={COIN_SIZE} h={COIN_SIZE} scale={2} draw={drawCoinSprite} />
            <span ref={moneyTextRef} className="text-[26px] leading-none font-bold tabular-nums">
              ${Math.floor(moneyRef.current).toLocaleString()}
            </span>
            <span ref={rateChipRef} className="px-chip px-2 py-1 text-sm leading-none font-semibold" style={{ display: 'none' }} />
          </div>

          <div
            key={`luck-hud-${luckPopKey}`}
            role="status"
            aria-label={`Luck multiplier ${luck.toFixed(1)}x`}
            className={`px-panel font-pixel pointer-events-none absolute top-[86px] left-5 z-30 flex items-center gap-3 py-2 pr-4 pl-3 ${luckPopKey > 0 ? 'luck-hud-pop' : ''}`}
          >
            <Sprite w={CLOVER_SIZE} h={CLOVER_SIZE} scale={2} draw={drawCloverSprite} />
            <span className="text-[22px] leading-none font-bold">
              Luck <span className="text-[#24823f]">x{luck.toFixed(1)}</span>
            </span>
          </div>

          {/* Top-right compact pixel toolbar: Auto-save badge + Account + Title + Sound */}
          <div className="absolute top-5 right-5 z-30 flex items-center gap-3">
            {saveBadgeKey > 0 && (
              <span key={saveBadgeKey} className="save-badge font-pixel pointer-events-none hidden sm:inline-block">
                Saved
              </span>
            )}
            <button
              type="button"
              aria-label="Open account"
              onClick={() => {
                playClick();
                if (hasCurrentProgress()) persistGame(false);
                setAccountOpen(true);
              }}
              className="px-panel px-button font-pixel flex h-11 items-center gap-2 px-3 text-base leading-none font-bold"
            >
              <Sprite w={USER_ICON_W} h={USER_ICON_H} scale={1.5} draw={drawUserIcon} />
              <span className="hidden max-w-[110px] truncate sm:inline">{account ? account.username : 'Account'}</span>
            </button>
            <button
              type="button"
              aria-label="Title screen"
              onClick={() => {
                playClick();
                if (hasCurrentProgress()) persistGame(false);
                setBinderOpen(false);
                setShopOpen(false);
                setPickerSlot(null);
                setScreen('title');
              }}
              className="px-panel px-button flex h-11 w-11 items-center justify-center"
            >
              <Sprite w={HOME_W} h={HOME_H} scale={1.7} draw={drawHomeIcon} />
            </button>
            <button
              type="button"
              aria-label={muted ? 'Unmute sound' : 'Mute sound'}
              onClick={handleToggleMute}
              className="px-panel px-button flex h-11 w-12 items-center justify-center"
            >
              <Sprite w={SPEAKER_W} h={SPEAKER_H} scale={2} draw={muted ? drawSpeakerOff : drawSpeakerOn} />
            </button>
          </div>

          {/* Bottom-left Shop + Binder buttons */}
          <button
            type="button"
            aria-label="Open shop"
            onClick={() => {
              playClick();
              setShopOpen(true);
            }}
            className="px-panel px-button font-pixel absolute left-6 z-30 flex w-[84px] flex-col items-center gap-1 px-3 pt-3 pb-2"
            style={{ bottom: 158 }}
          >
            <Sprite w={BASKET_W} h={BASKET_H} scale={3} draw={drawBasket} />
            <span className="text-base leading-none font-semibold">Shop</span>
          </button>

          <button
            type="button"
            aria-label="Open binder"
            onClick={() => {
              playBinderToggle(true);
              setBinderOpen(true);
            }}
            className="px-panel px-button font-pixel absolute bottom-6 left-6 z-30 flex w-[84px] flex-col items-center gap-1 px-3 pt-3 pb-2"
          >
            <Sprite w={BUTTON_W} h={BUTTON_H} scale={3} draw={drawBinderButton} />
            <span className="text-base leading-none font-semibold">Binder</span>
          </button>

          <button
            ref={packPointerRef}
            type="button"
            aria-label="Go to your pack"
            onClick={goToPack}
            className="px-panel px-button font-pixel absolute top-0 left-0 z-30 items-center gap-2 px-3 py-2 text-base leading-none font-semibold"
            style={{ display: 'none' }}
          >
            <svg
              ref={packArrowRef}
              viewBox="0 0 9 9"
              width="16"
              height="16"
              shapeRendering="crispEdges"
              aria-hidden="true"
              fill="currentColor"
            >
              <rect x="0" y="3" width="5" height="3" />
              <rect x="5" y="1" width="1" height="7" />
              <rect x="6" y="2" width="1" height="5" />
              <rect x="7" y="3" width="1" height="3" />
              <rect x="8" y="4" width="1" height="1" />
            </svg>
            Pack
          </button>

          {panHint && pickerSlot === null && !binderOpen && !shopOpen && !accountOpen && (
            <div className="px-panel font-pixel pointer-events-none absolute top-[150px] left-1/2 z-30 flex -translate-x-1/2 items-center gap-3 px-4 py-2 sm:top-auto sm:bottom-6">
              <svg viewBox="0 0 9 9" width="18" height="18" shapeRendering="crispEdges" aria-hidden="true" fill="currentColor">
                <rect x="4" y="0" width="1" height="9" />
                <rect x="0" y="4" width="9" height="1" />
                <rect x="3" y="1" width="3" height="1" />
                <rect x="3" y="7" width="3" height="1" />
                <rect x="1" y="3" width="1" height="3" />
                <rect x="7" y="3" width="1" height="3" />
              </svg>
              <span className="text-base leading-none font-semibold whitespace-nowrap">Drag to pan • Pinch to zoom</span>
            </div>
          )}

          {binderOpen && (
            <Binder
              slots={slotSpecs}
              unlockedSides={unlockedSides}
              money={wallet}
              fontsReady={fontsReady}
              spread={binderSpread}
              onSpreadChange={(next) => {
                binderSpreadRef.current = next;
                setBinderSpread(next);
              }}
              onPickSlot={startPicking}
              onTakeOut={takeOutCard}
              onUnlock={unlockSide}
              onClose={() => {
                playBinderToggle(false);
                setBinderOpen(false);
              }}
            />
          )}

          {shopOpen && (
            <Shop
              money={wallet}
              luck={luck}
              prices={packPrices}
              packBusy={packBusy}
              onBuy={buyPack}
              onClose={() => setShopOpen(false)}
            />
          )}

          {pickerSlot !== null && (
            <div className="px-panel font-pixel absolute top-[150px] left-1/2 z-40 flex -translate-x-1/2 items-center gap-3 py-2 pr-2 pl-4 md:top-5">
              <span className="text-base leading-none font-semibold whitespace-nowrap sm:text-lg">
                {pickableIncomeCount > 0 ? 'Pick a card for your binder' : 'No income cards on the table yet'}
              </span>
              <button
                type="button"
                aria-label="Cancel choosing card"
                onClick={() => {
                  playClick();
                  setPickerSlot(null);
                }}
                className="px-dark-button font-pixel px-3 py-2 text-base leading-none font-semibold"
              >
                Cancel
              </button>
            </div>
          )}

          <div
            ref={trashWrapRef}
            aria-label="Trash"
            className="pointer-events-none absolute right-5 bottom-5 z-30 origin-bottom-right"
            style={{ transition: 'transform 160ms ease, filter 160ms ease' }}
          >
            <canvas
              ref={trashCanvasRef}
              width={TRASH_W}
              height={TRASH_H}
              className="pixel-canvas block"
              style={{ width: TRASH_W * 3, height: TRASH_H * 3 }}
            />
          </div>
        </main>
      )}

      {accountOpen && (
        <AccountModal
          account={account}
          summary={activeSummary}
          inGame={screen === 'game'}
          onAuthChange={handleAuthChange}
          onResetSave={handleResetSave}
          onClose={() => setAccountOpen(false)}
        />
      )}
    </>
  );
}
