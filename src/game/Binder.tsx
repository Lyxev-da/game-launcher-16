// @ts-nocheck -- imported game code written for looser compiler settings
import { useEffect, useRef, useState } from 'react';
import { Sprite } from './Sprite';
import { BINDER_PX_H, BINDER_PX_W, BINDER_SLOTS, renderBinder } from './binderSprite';
import { SIDE_COUNT, SLOTS_PER_SIDE, SPREAD_COUNT, getSideCost } from './game';
import { CARD_CANVAS_H, CARD_CANVAS_W, renderIncomeCard } from './lemonadeCardSprite';
import type { IncomeCardSpec } from './lemonadeCardSprite';
import { LOCK_H, LOCK_W, drawLock } from './lockSprite';
import { playClick, playPageTurn } from './sound';
import { drawCoinSprite } from './sprites';

type HalfName = 'left' | 'right';

// The top sheet of each page, in binder art pixels. The right sheet is the leaf that turns;
// it hinges on the spine (x = 61) and lands exactly on the left sheet's area.
const HALF: Record<HalfName, { x: number; y: number; w: number; h: number }> = {
  left: { x: 7, y: 2, w: 54, h: 62 },
  right: { x: 61, y: 2, w: 54, h: 62 },
};

const pct = (value: number) => `${value * 100}%`;

function halfBox(half: HalfName) {
  const r = HALF[half];
  return {
    left: pct(r.x / BINDER_PX_W),
    top: pct(r.y / BINDER_PX_H),
    width: pct(r.w / BINDER_PX_W),
    height: pct(r.h / BINDER_PX_H),
  };
}

let artCache: { book: string; rings: string } | null = null;

/** The binder is drawn once: the book itself, and the rings as a separate layer on top. */
function getBinderArt() {
  if (artCache) return artCache;
  const paint = (layer: 'book' | 'rings') => {
    const canvas = document.createElement('canvas');
    canvas.width = BINDER_PX_W;
    canvas.height = BINDER_PX_H;
    const ctx = canvas.getContext('2d');
    if (ctx) renderBinder(ctx, layer);
    return canvas.toDataURL();
  };
  artCache = { book: paint('book'), rings: paint('rings') };
  return artCache;
}

const cardUrlCache = new Map<string, string>();

function getCardUrl(spec: IncomeCardSpec, fontsReady: boolean): string {
  const key = `${spec.id}:${fontsReady ? 1 : 0}`;
  let url = cardUrlCache.get(key);
  if (!url) {
    const canvas = document.createElement('canvas');
    canvas.width = CARD_CANVAS_W;
    canvas.height = CARD_CANVAS_H;
    const ctx = canvas.getContext('2d');
    if (ctx) renderIncomeCard(ctx, spec);
    url = canvas.toDataURL();
    cardUrlCache.set(key, url);
  }
  return url;
}

interface SharedProps {
  /** Card in every binder pocket, or null when the pocket is empty. */
  slots: (IncomeCardSpec | null)[];
  /** How many pages are unlocked; pages are unlocked in order. */
  unlockedSides: number;
  money: number;
  fontsReady: boolean;
  onPickSlot: (slot: number) => void;
  onTakeOut: (slot: number) => void;
  onUnlock: (side: number) => void;
}

interface BinderProps extends SharedProps {
  spread: number;
  onSpreadChange: (spread: number) => void;
  onClose: () => void;
}

interface SideProps extends SharedProps {
  side: number;
  half: HalfName;
  interactive: boolean;
}

function PlusIcon() {
  return (
    <span className="slot-plus" aria-hidden="true">
      <svg viewBox="0 0 9 9" width="100%" height="100%" shapeRendering="crispEdges">
        <path d="M3 0h3v3h3v3H6v3H3V6H0V3h3z" fill="#fff6dc" />
        <path d="M4 1h1v3h3v1H5v3H4V5H1V4h3z" fill="currentColor" />
      </svg>
    </span>
  );
}

function Arrow({ flipped = false }: { flipped?: boolean }) {
  const rows = [5, 4, 3, 2, 1, 2, 3, 4, 5];
  return (
    <svg
      viewBox="0 0 7 9"
      width="14"
      height="18"
      shapeRendering="crispEdges"
      aria-hidden="true"
      style={flipped ? { transform: 'scaleX(-1)' } : undefined}
    >
      {rows.map((x, y) => (
        <rect key={y} x={x} y={y} width={7 - x} height={1} fill="currentColor" />
      ))}
    </svg>
  );
}

/** The four pockets of one binder page, plus the lock panel when that page isn't bought yet. */
function SideContent({
  side,
  half,
  interactive,
  slots,
  unlockedSides,
  money,
  fontsReady,
  onPickSlot,
  onTakeOut,
  onUnlock,
}: SideProps) {
  const region = HALF[half];
  const locked = side >= unlockedSides;
  const isNext = side === unlockedSides;
  const cost = getSideCost(side);

  return (
    <>
      {Array.from({ length: SLOTS_PER_SIDE }, (_, i) => {
        const slot = side * SLOTS_PER_SIDE + i;
        const geo = BINDER_SLOTS[(half === 'left' ? 0 : SLOTS_PER_SIDE) + i];
        const spec = slots[slot];
        return (
          <div
            key={slot}
            className="slot-cell"
            style={{
              left: pct((geo.x - region.x) / region.w),
              top: pct((geo.y - region.y) / region.h),
              width: pct(geo.w / region.w),
              height: pct(geo.h / region.h),
            }}
          >
            {spec ? (
              <button
                type="button"
                className="slot-card"
                disabled={!interactive}
                aria-label={`Take ${spec.name} out of slot ${slot + 1}`}
                onClick={() => onTakeOut(slot)}
              >
                <img src={getCardUrl(spec, fontsReady)} alt="" draggable={false} />
                <span className="slot-card-sheen" aria-hidden="true" />
                <span className="slot-card-hint font-pixel" aria-hidden="true">
                  Take out
                </span>
              </button>
            ) : locked ? null : (
              <button
                type="button"
                className="slot-button"
                disabled={!interactive}
                aria-label={`Choose a card for slot ${slot + 1}`}
                onClick={() => {
                  playClick();
                  onPickSlot(slot);
                }}
              >
                <PlusIcon />
              </button>
            )}
          </div>
        );
      })}

      {locked && (
        <div className="page-lock font-pixel">
          <div className="page-lock-card px-panel">
            <Sprite w={LOCK_W} h={LOCK_H} draw={drawLock} fluid className="page-lock-icon" />
            <p className="page-lock-title">Page {side + 1}</p>
            <p className="page-lock-price">
              <Sprite w={16} h={16} draw={drawCoinSprite} fluid />
              <span className="tabular-nums">${cost.toLocaleString()}</span>
            </p>
            {isNext ? (
              <>
                <button
                  type="button"
                  className="px-buy page-lock-buy font-pixel"
                  disabled={!interactive || money < cost}
                  aria-label={`Unlock page ${side + 1}`}
                  onClick={() => onUnlock(side)}
                >
                  Unlock
                </button>
                <p className="page-lock-note">
                  {money < cost ? `Need $${(cost - money).toLocaleString()} more` : '4 more card slots'}
                </p>
              </>
            ) : (
              <p className="page-lock-note">Unlock page {side} first</p>
            )}
          </div>
        </div>
      )}
    </>
  );
}

/** A cropped copy of the page artwork, used on both faces of the turning leaf. */
function FaceArt({ half, src }: { half: HalfName; src: string }) {
  const r = HALF[half];
  return (
    <img
      src={src}
      alt=""
      draggable={false}
      className="pixel-canvas binder-face-art"
      style={{
        width: pct(BINDER_PX_W / r.w),
        height: pct(BINDER_PX_H / r.h),
        left: pct(-r.x / r.w),
        top: pct(-r.y / r.h),
      }}
    />
  );
}

export function Binder({ spread, onSpreadChange, onClose, ...shared }: BinderProps) {
  const [flip, setFlip] = useState<{ from: number; to: number } | null>(null);
  const [fresh, setFresh] = useState(-1);
  const lastUnlocked = useRef(shared.unlockedSides);
  const art = getBinderArt();

  const turn = (dir: -1 | 1) => {
    if (flip) return;
    const to = spread + dir;
    if (to < 0 || to >= SPREAD_COUNT) return;
    playPageTurn();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      onSpreadChange(to);
      return;
    }
    setFlip({ from: spread, to });
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') turn(1);
      else if (e.key === 'ArrowLeft') turn(-1);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  // Pop the new pockets in when a page has just been bought.
  useEffect(() => {
    if (shared.unlockedSides <= lastUnlocked.current) {
      lastUnlocked.current = shared.unlockedSides;
      return;
    }
    lastUnlocked.current = shared.unlockedSides;
    setFresh(shared.unlockedSides - 1);
    const id = window.setTimeout(() => setFresh(-1), 700);
    return () => window.clearTimeout(id);
  }, [shared.unlockedSides]);

  // While a leaf turns: its front is the old right page (or, going back, the page being revealed)
  // and its back is the page that ends up on the left.
  const forward = flip !== null && flip.to > flip.from;
  const leftSide = flip ? (forward ? flip.from : flip.to) * 2 : spread * 2;
  const rightSide = flip ? (forward ? flip.to : flip.from) * 2 + 1 : spread * 2 + 1;
  const leafFront = flip ? (forward ? flip.from : flip.to) * 2 + 1 : -1;
  const leafBack = flip ? (forward ? flip.to : flip.from) * 2 : -1;
  const shown = flip ? flip.to : spread;

  return (
    <div
      className="modal-backdrop z-40"
      onPointerDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-full flex-col items-center gap-5">
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Card binder"
          className="binder-book"
          style={{ width: 'min(94vw, calc((100vh - 170px) * 1.694), 1040px)' }}
        >
          <img src={art.book} alt="" draggable={false} className="pixel-canvas binder-layer binder-base" />

          <div className={`binder-half ${fresh === leftSide ? 'side-unlocked' : ''}`} style={halfBox('left')}>
            <SideContent side={leftSide} half="left" interactive={!flip} {...shared} />
          </div>
          <div className={`binder-half ${fresh === rightSide ? 'side-unlocked' : ''}`} style={halfBox('right')}>
            <SideContent side={rightSide} half="right" interactive={!flip} {...shared} />
          </div>

          {flip && (
            <>
              <div className="binder-cast" aria-hidden="true" />
              <div
                aria-hidden="true"
                className={`binder-leaf ${forward ? 'leaf-next' : 'leaf-prev'}`}
                style={halfBox('right')}
                onAnimationEnd={(e) => {
                  if (e.target !== e.currentTarget) return;
                  onSpreadChange(flip.to);
                  setFlip(null);
                }}
              >
                <div className="leaf-face leaf-front">
                  <FaceArt half="right" src={art.book} />
                  <SideContent side={leafFront} half="right" interactive={false} {...shared} />
                  <div className="leaf-shade" />
                </div>
                <div className="leaf-face leaf-back">
                  <FaceArt half="left" src={art.book} />
                  <SideContent side={leafBack} half="left" interactive={false} {...shared} />
                  <div className="leaf-shade" />
                </div>
              </div>
            </>
          )}

          <img src={art.rings} alt="" draggable={false} className="pixel-canvas binder-layer binder-rings" />
        </div>

        <div className="binder-bar font-pixel">
          <button
            type="button"
            className="px-panel px-button binder-nav"
            aria-label="Previous pages"
            disabled={flip !== null || spread === 0}
            onClick={() => turn(-1)}
          >
            <Arrow />
          </button>
          <div className="px-panel binder-chip" aria-live="polite">
            Pages {shown * 2 + 1}-{shown * 2 + 2}
            <span className="opacity-50">/ {SIDE_COUNT}</span>
          </div>
          <button
            type="button"
            className="px-panel px-button binder-nav"
            aria-label="Next pages"
            disabled={flip !== null || spread === SPREAD_COUNT - 1}
            onClick={() => turn(1)}
          >
            <Arrow flipped />
          </button>
          <div className="px-panel binder-chip" aria-label="Your coins">
            <Sprite w={16} h={16} scale={1.5} draw={drawCoinSprite} />
            <span className="tabular-nums">${shared.money.toLocaleString()}</span>
          </div>
          <button type="button" aria-label="Close binder" className="px-panel px-button binder-chip" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
