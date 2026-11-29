// @ts-nocheck -- imported game code written for looser compiler settings
import { useEffect, useRef, useState } from 'react';
import { Sprite } from './Sprite';
import { BASKET_H, BASKET_W, drawBasket } from './basketSprite';
import { PACK_PX_H, PACK_PX_W } from './boosterPackSprite';
import { PACKS, PACK_KINDS, getPackOdds } from './game';
import type { PackKind } from './game';
import { STAGE_H, STAGE_W, drawShopSparkles, drawShopStage } from './shopStage';
import { playClick } from './sound';
import {
  drawCloverSprite,
  drawCoinSprite,
  drawDeluxePackSprite,
  drawPackSprite,
} from './sprites';

interface ShopProps {
  money: number;
  luck: number;
  /** True while the pack on the table still has cards inside. */
  packBusy: boolean;
  prices: Record<PackKind, number>;
  onBuy: (kind: PackKind) => void;
  onClose: () => void;
}

export function Shop({ money, luck, packBusy, prices, onBuy, onClose }: ShopProps) {
  const [kind, setKind] = useState<PackKind>('standard');
  const stageRef = useRef<HTMLCanvasElement | null>(null);
  const sparkleRef = useRef<HTMLCanvasElement | null>(null);

  // Animate the display stage: marquee bulbs blink and sparkles twinkle over the pack.
  useEffect(() => {
    const stage = stageRef.current?.getContext('2d');
    const sparkles = sparkleRef.current?.getContext('2d');
    if (!stage || !sparkles) return;
    let frame = 0;
    const draw = () => {
      drawShopStage(stage, frame);
      drawShopSparkles(sparkles, frame);
      frame += 1;
    };
    draw();
    const id = window.setInterval(draw, 160);
    return () => window.clearInterval(id);
  }, []);

  const def = PACKS[kind];
  const price = prices[kind];
  const odds = getPackOdds(luck, kind);
  const percent = (value: number) => `${Math.round(value * 100)}%`;
  const canBuy = money >= price && !packBusy;
  const isDeluxe = kind === 'deluxe';

  const rows: { key: string; label: string; className: string; value: number }[] = [
    { key: 'common', label: 'Common', className: 'odds-common', value: odds.common },
    { key: 'uncommon', label: 'Uncommon', className: 'odds-uncommon', value: odds.uncommon },
    { key: 'rare', label: 'Rare', className: 'odds-rare', value: odds.rare },
    { key: 'epic', label: 'Epic', className: 'odds-epic', value: odds.epic },
    { key: 'legendary', label: 'Legendary', className: 'odds-legendary', value: odds.legendary },
    { key: 'mythic', label: 'Mythic', className: 'odds-mythic', value: odds.mythic },
  ].filter((row) => row.value > 0.0005);

  return (
    <div
      className="modal-backdrop z-50"
      onPointerDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <section role="dialog" aria-modal="true" aria-label="Shop" className="shop-window px-panel font-pixel">
        <header className="shop-header">
          <Sprite w={BASKET_W} h={BASKET_H} scale={2} draw={drawBasket} />
          <h2 className="text-[28px] leading-none font-bold">Shop</h2>
          <div className="shop-wallet">
            <Sprite w={16} h={16} scale={1.5} draw={drawCoinSprite} />
            <span className="tabular-nums">${money.toLocaleString()}</span>
          </div>
          <button
            type="button"
            aria-label="Close shop"
            onClick={() => {
              playClick();
              onClose();
            }}
            className="shop-close px-dark-button font-pixel"
          >
            <svg viewBox="0 0 7 7" width="14" height="14" shapeRendering="crispEdges" aria-hidden="true">
              <path
                d="M0 0h2v1h1v1h1V1h1V0h2v2H6v1H5v1h1v1h1v2H5V6H4V5H3v1H2v1H0V5h1V4h1V3H1V2H0z"
                fill="currentColor"
              />
            </svg>
          </button>
        </header>

        {/* Pack picker: Standard vs Deluxe */}
        <div className="shop-tabs" role="tablist" aria-label="Pack type">
          {PACK_KINDS.map((option) => {
            const optionDef = PACKS[option];
            const active = option === kind;
            return (
              <button
                key={option}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  playClick();
                  setKind(option);
                }}
                className={`shop-tab font-pixel ${option === 'deluxe' ? 'shop-tab-deluxe' : ''} ${active ? 'is-active' : ''}`}
              >
                <Sprite
                  w={PACK_PX_W}
                  h={PACK_PX_H}
                  scale={0.75}
                  draw={option === 'deluxe' ? drawDeluxePackSprite : drawPackSprite}
                />
                <span className="shop-tab-copy">
                  <strong>{optionDef.name}</strong>
                  <small>${prices[option].toLocaleString()}</small>
                </span>
              </button>
            );
          })}
        </div>

        <div className="shop-body">
          <div className={`shop-stage ${isDeluxe ? 'shop-stage-deluxe' : ''}`}>
            <canvas ref={stageRef} width={STAGE_W} height={STAGE_H} aria-hidden="true" className="pixel-canvas shop-stage-art" />
            <Sprite
              w={PACK_PX_W}
              h={PACK_PX_H}
              draw={isDeluxe ? drawDeluxePackSprite : drawPackSprite}
              fluid
              className={`shop-pack ${isDeluxe ? 'shop-pack-deluxe' : ''}`}
              label={def.name}
            />
            <canvas
              ref={sparkleRef}
              width={STAGE_W}
              height={STAGE_H}
              aria-hidden="true"
              className="pixel-canvas shop-stage-art pointer-events-none"
            />
            <span className={`shop-plaque ${isDeluxe ? 'shop-plaque-deluxe' : ''}`}>Featured</span>
          </div>

          <div className="flex min-w-0 flex-col gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-[30px] leading-none font-bold">{def.name}</h3>
                {def.guarantee && <span className="shop-guarantee">{def.guarantee}</span>}
              </div>
              <p className="mt-2 text-[17px] leading-snug text-[#5b4a33]">{def.blurb}</p>
            </div>

            <ul className="shop-odds">
              {rows.map((row) => (
                <li key={row.key}>
                  <span className={`odds-swatch ${row.className}`} aria-hidden="true" />
                  <span>{row.label}</span>
                  <b>{percent(row.value)}</b>
                </li>
              ))}
              {odds.clover > 0.0005 && (
                <li>
                  <Sprite w={16} h={16} scale={1.25} draw={drawCloverSprite} />
                  <span>Lucky Clover</span>
                  <b>{percent(odds.clover)}</b>
                </li>
              )}
            </ul>
            <p className="text-[15px] leading-snug text-[#24823f]">Your luck x{luck.toFixed(1)} boosts the rare odds.</p>

            <div className="mt-auto flex items-stretch gap-3">
              <div className="shop-price">
                <Sprite w={16} h={16} scale={1.5} draw={drawCoinSprite} />
                <span className="tabular-nums">${price.toLocaleString()}</span>
              </div>
              <button
                type="button"
                onClick={() => onBuy(kind)}
                disabled={!canBuy}
                className="px-buy font-pixel flex-1"
              >
                Buy {isDeluxe ? 'Deluxe' : 'Pack'}
              </button>
            </div>
            <p className="min-h-[20px] text-[15px] leading-tight text-[#8a3a2a]" aria-live="polite">
              {packBusy
                ? 'Open your current pack first.'
                : money < price
                  ? `You need $${(price - money).toLocaleString()} more.`
                  : ''}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
