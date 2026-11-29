// @ts-nocheck -- imported game code written for looser compiler settings
import { useEffect, useRef } from 'react';
import { Sprite } from './Sprite';
import { PACK_PX_H, PACK_PX_W, renderBoosterPack } from './boosterPackSprite';
import { CLOVER_SIZE } from './cloverSprite';
import { COIN_SIZE } from './coinSprite';
import { CARD_CANVAS_H, CARD_CANVAS_W, getCardSpec, renderIncomeCard } from './lemonadeCardSprite';
import { playClick, playSuccess } from './sound';
import { drawCloverSprite, drawCoinSprite } from './sprites';
import type { AccountRecord, SaveSummary } from './storage';
import {
  SPEAKER_H,
  SPEAKER_W,
  USER_ICON_H,
  USER_ICON_W,
  drawSpeakerOff,
  drawSpeakerOn,
  drawUserIcon,
} from './uiSprites';

interface TitleScreenProps {
  account: AccountRecord | null;
  summary: SaveSummary;
  fontsReady: boolean;
  muted: boolean;
  onToggleMute: () => void;
  onPlay: () => void;
  onOpenAccount: () => void;
}

export function TitleScreen({
  account,
  summary,
  fontsReady,
  muted,
  onToggleMute,
  onPlay,
  onOpenAccount,
}: TitleScreenProps) {
  const packCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const leftCardRef = useRef<HTMLCanvasElement | null>(null);
  const rightCardRef = useRef<HTMLCanvasElement | null>(null);

  // Paint fanned hero showcase cards (Grand Hotel Epic + Lucky Clover)
  useEffect(() => {
    const leftCtx = leftCardRef.current?.getContext('2d');
    if (leftCtx) renderIncomeCard(leftCtx, getCardSpec('hotel'), -2, 3);
    const rightCtx = rightCardRef.current?.getContext('2d');
    if (rightCtx) renderIncomeCard(rightCtx, getCardSpec('clover'), -2, -3);
  }, [fontsReady]);

  // Animate a gentle foil shimmer across the centerpiece booster pack
  useEffect(() => {
    const ctx = packCanvasRef.current?.getContext('2d');
    if (!ctx) return;
    let rafId = 0;
    let lastDraw = 0;
    const loop = (now: number) => {
      if (now - lastDraw >= 45) {
        lastDraw = now;
        const tiltY = Math.sin(now / 900) * 9;
        const tiltX = Math.cos(now / 1200) * 5;
        renderBoosterPack(ctx, tiltX, tiltY);
      }
      rafId = requestAnimationFrame(loop);
    };
    renderBoosterPack(ctx, 0, 0);
    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const hasProgress =
    summary.hasSave &&
    (summary.money > 0 ||
      summary.boundCount > 0 ||
      summary.packsBought > 0 ||
      summary.luck > 1 ||
      summary.tableCards > 0);

  return (
    <div className="title-screen font-pixel relative flex h-screen w-screen flex-col items-center justify-center overflow-hidden p-5">
      {/* Top bar: Signed-in badge + Sound button */}
      <div className="absolute top-5 right-5 left-5 z-20 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            playClick();
            onOpenAccount();
          }}
          className="px-panel px-button font-pixel flex items-center gap-2.5 px-3 py-2 text-base leading-none font-bold"
        >
          <Sprite w={USER_ICON_W} h={USER_ICON_H} scale={1.5} draw={drawUserIcon} />
          <span>{account ? account.username : 'Guest'}</span>
        </button>

        <button
          type="button"
          aria-label={muted ? 'Unmute sound' : 'Mute sound'}
          onClick={onToggleMute}
          className="px-panel px-button flex h-11 w-12 items-center justify-center"
        >
          <Sprite w={SPEAKER_W} h={SPEAKER_H} scale={2} draw={muted ? drawSpeakerOff : drawSpeakerOn} />
        </button>
      </div>

      {/* Main centered title showcase */}
      <div className="relative z-10 flex w-full max-w-[660px] flex-col items-center gap-6">
        {/* Hero Art Trio: Epic Grand Hotel + Shimmering Booster Pack + Lucky Clover */}
        <div className="title-hero" aria-hidden="true">
          <span className="title-star title-star-1" />
          <span className="title-star title-star-2" />
          <span className="title-star title-star-3" />
          <span className="title-star title-star-4" />

          <div className="title-card title-card-left">
            <canvas ref={leftCardRef} width={CARD_CANVAS_W} height={CARD_CANVAS_H} className="block h-full w-full" />
          </div>

          <div className="title-pack">
            <canvas
              ref={packCanvasRef}
              width={PACK_PX_W}
              height={PACK_PX_H}
              className="pixel-canvas block h-full w-full"
            />
          </div>

          <div className="title-card title-card-right">
            <canvas ref={rightCardRef} width={CARD_CANVAS_W} height={CARD_CANVAS_H} className="block h-full w-full" />
          </div>
        </div>

        {/* Chunky pixel-art title emblem: FOIL & FORTUNE */}
        <div className="title-emblem px-panel">
          <div className="title-emblem-ribbon">
            <Sprite w={COIN_SIZE} h={COIN_SIZE} scale={1.25} draw={drawCoinSprite} />
            <span>COLLECTIBLE CARD TYCOON</span>
            <Sprite w={CLOVER_SIZE} h={CLOVER_SIZE} scale={1.25} draw={drawCloverSprite} />
          </div>

          <h1 className="title-wordmark" aria-label="Foil & Fortune">
            <span className="title-word-foil">FOIL</span>
            <span className="title-amp">&amp;</span>
            <span className="title-word-fortune">FORTUNE</span>
          </h1>
        </div>

        {/* Save preview strip if active user has saved progress */}
        {hasProgress && (
          <div className="px-panel flex flex-wrap items-center justify-center gap-4 px-4 py-2 text-base leading-none font-bold">
            <span className="flex items-center gap-1.5">
              <Sprite w={COIN_SIZE} h={COIN_SIZE} scale={1.35} draw={drawCoinSprite} />
              <span className="tabular-nums">${summary.money.toLocaleString()}</span>
            </span>
            <span className="opacity-35">|</span>
            <span className="flex items-center gap-1.5 text-[#24823f]">
              <Sprite w={CLOVER_SIZE} h={CLOVER_SIZE} scale={1.35} draw={drawCloverSprite} />
              <span>x{summary.luck.toFixed(1)}</span>
            </span>
            <span className="opacity-35">|</span>
            <span className="tabular-nums text-[#5b4a33]">{summary.boundCount} in Binder</span>
          </div>
        )}

        {/* Primary Play / Account Buttons */}
        <div className="flex w-full max-w-[300px] flex-col gap-3.5">
          <button
            type="button"
            onClick={() => {
              playSuccess();
              onPlay();
            }}
            className="px-buy title-play-btn font-pixel w-full"
          >
            {hasProgress ? 'Continue' : 'Play'}
          </button>

          <button
            type="button"
            onClick={() => {
              playClick();
              onOpenAccount();
            }}
            className="px-panel px-button font-pixel flex w-full items-center justify-center gap-2.5 py-3 text-xl leading-none font-bold"
          >
            <Sprite w={USER_ICON_W} h={USER_ICON_H} scale={1.5} draw={drawUserIcon} />
            <span>{account ? `Account: ${account.username}` : 'Account'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
