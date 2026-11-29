// @ts-nocheck -- imported game code written for looser compiler settings
import { useEffect, useRef } from 'react';

interface SpriteProps {
  w: number;
  h: number;
  draw: (ctx: CanvasRenderingContext2D) => void;
  /** CSS pixels per sprite pixel. Ignored when `fluid`. */
  scale?: number;
  /** Let CSS decide the size instead of an inline width/height. */
  fluid?: boolean;
  className?: string;
  label?: string;
}

/** A small pixel-art canvas that paints itself once. */
export function Sprite({ w, h, draw, scale = 1, fluid = false, className = '', label }: SpriteProps) {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const ctx = ref.current?.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, w, h);
    draw(ctx);
  }, [draw, w, h]);

  return (
    <canvas
      ref={ref}
      width={w}
      height={h}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={`pixel-canvas block ${className}`}
      style={fluid ? undefined : { width: w * scale, height: h * scale }}
    />
  );
}
