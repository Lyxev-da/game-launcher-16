// @ts-nocheck -- imported game code written for looser compiler settings
import { renderBoosterPack } from './boosterPackSprite';
import { drawClover } from './cloverSprite';
import { drawCoin } from './coinSprite';

// Stable draw callbacks for <Sprite>, so icons are painted once and not on every render.
export const drawCoinSprite = (ctx: CanvasRenderingContext2D): void => drawCoin(ctx, 0, 0, 1);
export const drawCloverSprite = (ctx: CanvasRenderingContext2D): void => drawClover(ctx, 0, 0, 1);
export const drawPackSprite = (ctx: CanvasRenderingContext2D): void => renderBoosterPack(ctx, -4, 6);
export const drawDeluxePackSprite = (ctx: CanvasRenderingContext2D): void =>
  renderBoosterPack(ctx, -4, 6, 0, undefined, undefined, 'deluxe');
