// @ts-nocheck -- imported game code written for looser compiler settings
import { useEffect, useRef } from 'react';
import { getCloverPixels } from './cloverSprite';

const BURST_PX = 104;
const BURST_DISPLAY = BURST_PX * 4; // 416px on screen (4x integer pixel scale)
const DURATION_MS = 960;

type RGB = readonly [number, number, number];

const WHITE: RGB = [255, 255, 245];
const GOLD_LIT: RGB = [254, 244, 152];
const GOLD: RGB = [250, 208, 64];
const EMERALD_LIT: RGB = [154, 245, 166];
const EMERALD: RGB = [64, 212, 108];
const EMERALD_DARK: RGB = [20, 96, 46];

interface PixelParticle {
  angle: number;
  speed: number;
  isClover: boolean;
  color: RGB;
  size: number;
}

const PARTICLES: readonly PixelParticle[] = [
  { angle: -Math.PI * 0.78, speed: 34, isClover: true, color: EMERALD, size: 1 },
  { angle: -Math.PI * 0.22, speed: 35, isClover: true, color: EMERALD, size: 1 },
  { angle: Math.PI * 0.76, speed: 32, isClover: true, color: EMERALD, size: 1 },
  { angle: Math.PI * 0.24, speed: 33, isClover: true, color: EMERALD, size: 1 },
  { angle: -Math.PI * 0.5, speed: 39, isClover: false, color: GOLD_LIT, size: 3 },
  { angle: Math.PI * 0.5, speed: 36, isClover: false, color: EMERALD_LIT, size: 3 },
  { angle: 0, speed: 40, isClover: false, color: GOLD_LIT, size: 3 },
  { angle: Math.PI, speed: 40, isClover: false, color: EMERALD, size: 3 },
  { angle: -Math.PI * 0.62, speed: 37, isClover: false, color: WHITE, size: 2 },
  { angle: -Math.PI * 0.38, speed: 37, isClover: false, color: GOLD, size: 2 },
  { angle: Math.PI * 0.62, speed: 35, isClover: false, color: GOLD, size: 2 },
  { angle: Math.PI * 0.38, speed: 35, isClover: false, color: WHITE, size: 2 },
  { angle: -Math.PI * 0.1, speed: 32, isClover: false, color: EMERALD_LIT, size: 2 },
  { angle: Math.PI * 0.9, speed: 32, isClover: false, color: EMERALD_LIT, size: 2 },
];

const BEAM_ANGLES = Array.from({ length: 12 }, (_, i) => (i * Math.PI * 2) / 12);

interface CloverBurstProps {
  x: number;
  y: number;
  label: string;
}

export function CloverBurst({ x, y, label }: CloverBurstProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const cloverGrid = getCloverPixels();
    const start = performance.now();
    let rafId = 0;

    const drawFrame = (now: number) => {
      const t = Math.min(1, (now - start) / DURATION_MS);
      const img = ctx.createImageData(BURST_PX, BURST_PX);
      const data = img.data;
      const cx = BURST_PX / 2;
      const cy = BURST_PX / 2;

      const setPx = (px: number, py: number, rgb: RGB, alpha = 255) => {
        const ix = Math.floor(px);
        const iy = Math.floor(py);
        if (ix < 0 || iy < 0 || ix >= BURST_PX || iy >= BURST_PX) return;
        const idx = (iy * BURST_PX + ix) * 4;
        data[idx] = rgb[0];
        data[idx + 1] = rgb[1];
        data[idx + 2] = rgb[2];
        data[idx + 3] = alpha;
      };

      // 1. Pixelated radiating emerald & gold sunburst beams!
      const beamAlpha = t < 0.78 ? 1 : Math.max(0, 1 - (t - 0.78) / 0.22);
      const easeOut = 1 - (1 - t) ** 3.2;
      const spin = t * 0.36;

      if (beamAlpha > 0.02) {
        const innerR = Math.max(0, (t - 0.34) * 56);
        const maxR = 14 + easeOut * 37;

        for (let py = 0; py < BURST_PX; py++) {
          for (let px = 0; px < BURST_PX; px++) {
            const dx = px + 0.5 - cx;
            const dy = py + 0.5 - cy;
            const r = Math.hypot(dx, dy);
            if (r < innerR || r > maxR) continue;

            // Check distance to nearest beam axis for crisp pixelated sunbeams (360° normalized)
            const twoPi = Math.PI * 2;
            const ang = (((Math.atan2(dy, dx) - spin) % twoPi) + twoPi) % twoPi;
            let bestDiff = Math.PI;
            let bestIdx = 0;
            for (let b = 0; b < BEAM_ANGLES.length; b++) {
              let diff = Math.abs(ang - BEAM_ANGLES[b]);
              if (diff > Math.PI) diff = twoPi - diff;
              if (diff < bestDiff) {
                bestDiff = diff;
                bestIdx = b;
              }
            }

            const isMajor = bestIdx % 2 === 0;
            const beamHalfAngle = (isMajor ? 0.155 : 0.095) * (1 - t * 0.42);
            const tipLimit = isMajor ? maxR : maxR * 0.82;
            if (r > tipLimit || bestDiff > beamHalfAngle) continue;

            // Ordered checkerboard dissolve near the end of the burst
            if (t > 0.62 && ((px + py) & 1) === 0 && (t - 0.62) / 0.38 > 0.5) continue;

            const edgeFrac = bestDiff / beamHalfAngle;
            let color: RGB;
            if (r < innerR + 5 || edgeFrac < 0.25) {
              color = isMajor ? WHITE : GOLD_LIT;
            } else if (edgeFrac < 0.62) {
              color = isMajor ? (r < maxR * 0.58 ? GOLD_LIT : EMERALD_LIT) : EMERALD_LIT;
            } else if (edgeFrac < 0.86) {
              color = EMERALD;
            } else {
              color = EMERALD_DARK;
            }
            setPx(px, py, color, Math.round(255 * beamAlpha));
          }
        }
      }

      // 2. Pixelated expanding octagon/circle shockwave ring
      if (t < 0.72) {
        const ringT = t / 0.72;
        const ringR = 8 + (1 - (1 - ringT) ** 2.4) * 40;
        const ringFade = ringT < 0.65 ? 1 : 1 - (ringT - 0.65) / 0.35;
        for (let py = 0; py < BURST_PX; py++) {
          for (let px = 0; px < BURST_PX; px++) {
            const d = Math.hypot(px + 0.5 - cx, py + 0.5 - cy);
            const delta = Math.abs(d - ringR);
            if (delta <= 1.25) {
              if (ringT > 0.5 && ((px + py) & 1) === 1) continue;
              const col = delta < 0.55 ? GOLD_LIT : d < ringR ? EMERALD_LIT : EMERALD_DARK;
              setPx(px, py, col, Math.round(255 * ringFade));
            }
          }
        }
      }

      // 3. Crisp pixel diamond flash core at the moment of consumption
      if (t < 0.36) {
        const coreR = Math.round((1 - t / 0.36) * 14);
        for (let dy = -coreR; dy <= coreR; dy++) {
          for (let dx = -coreR; dx <= coreR; dx++) {
            const manhattan = Math.abs(dx) + Math.abs(dy);
            if (manhattan > coreR) continue;
            const c = manhattan <= coreR * 0.45 ? WHITE : manhattan <= coreR * 0.78 ? GOLD_LIT : EMERALD_LIT;
            setPx(cx + dx, cy + dy, c);
          }
        }
      }

      // 4. Pixelated flying clovers & chunky square pixel sparks
      const partEase = 1 - (1 - t) ** 2.4;
      const partFade = t < 0.68 ? 1 : Math.max(0, 1 - (t - 0.68) / 0.32);

      if (partFade > 0.04) {
        for (const p of PARTICLES) {
          const dist = 3 + partEase * p.speed;
          const ox = Math.round(cx + Math.cos(p.angle) * dist);
          const oy = Math.round(cy + Math.sin(p.angle) * dist);

          if (p.isClover) {
            // Draw half-scale 8x8 pixel clover from the shared clover sprite!
            const half = 4;
            for (let sy = 0; sy < 8; sy++) {
              for (let sx = 0; sx < 8; sx++) {
                const rgb = cloverGrid[sy * 2][sx * 2];
                if (!rgb) continue;
                setPx(ox - half + sx, oy - half + sy, rgb, Math.round(255 * partFade));
              }
            }
          } else {
            const half = Math.floor(p.size / 2);
            // Dark pixel rim around each spark
            for (let dy = -half - 1; dy <= half + 1; dy++) {
              for (let dx = -half - 1; dx <= half + 1; dx++) {
                if (Math.abs(dx) === half + 1 && Math.abs(dy) === half + 1) continue;
                const isCenter = Math.abs(dx) <= half && Math.abs(dy) <= half;
                setPx(ox + dx, oy + dy, isCenter ? p.color : EMERALD_DARK, Math.round(255 * partFade));
              }
            }
          }
        }
      }

      ctx.putImageData(img, 0, 0);
      if (t < 1) rafId = requestAnimationFrame(drawFrame);
    };

    rafId = requestAnimationFrame(drawFrame);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <div
      aria-hidden="true"
      className="clover-burst"
      style={{ left: x, top: y }}
    >
      <canvas
        ref={canvasRef}
        width={BURST_PX}
        height={BURST_PX}
        className="pixel-canvas pointer-events-none block"
        style={{
          position: 'absolute',
          left: -BURST_DISPLAY / 2,
          top: -BURST_DISPLAY / 2,
          width: BURST_DISPLAY,
          height: BURST_DISPLAY,
        }}
      />
      <div className="clover-float-text font-pixel">{label}</div>
    </div>
  );
}
