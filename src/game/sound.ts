// @ts-nocheck -- imported game code written for looser compiler settings
import type { Rarity } from './lemonadeCardSprite';

const MUTE_KEY = 'foil_fortune_muted_v1';

let audioCtx: AudioContext | null = null;
let noiseBuffer: AudioBuffer | null = null;
let muted = loadMutePref();

function loadMutePref(): boolean {
  try {
    return window.localStorage.getItem(MUTE_KEY) === '1';
  } catch {
    return false;
  }
}

export function isSoundMuted(): boolean {
  return muted;
}

export function setSoundMuted(next: boolean): void {
  muted = next;
  try {
    window.localStorage.setItem(MUTE_KEY, next ? '1' : '0');
  } catch {
    // Ignore storage errors
  }
  if (!next) {
    playClick();
  }
}

function getCtx(): AudioContext | null {
  if (muted || typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioCtor =
      window.AudioContext ||
      (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtor) return null;
    try {
      audioCtx = new AudioCtor();
    } catch {
      return null;
    }
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => undefined);
  }
  return audioCtx;
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) return noiseBuffer;
  const len = Math.floor(ctx.sampleRate * 1.2);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  noiseBuffer = buf;
  return buf;
}

function tone(
  ctx: AudioContext,
  opts: {
    type?: OscillatorType;
    freq: number;
    endFreq?: number;
    start?: number;
    duration: number;
    gain: number;
    attack?: number;
  }
): void {
  const now = ctx.currentTime + (opts.start ?? 0);
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = opts.type ?? 'triangle';
  osc.frequency.setValueAtTime(opts.freq, now);
  if (opts.endFreq !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, opts.endFreq), now + opts.duration);
  }

  const attack = opts.attack ?? 0.008;
  amp.gain.setValueAtTime(0.0001, now);
  amp.gain.linearRampToValueAtTime(opts.gain, now + attack);
  amp.gain.exponentialRampToValueAtTime(0.0001, now + opts.duration);

  osc.connect(amp);
  amp.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + opts.duration + 0.02);
}

function noiseBurst(
  ctx: AudioContext,
  opts: {
    start?: number;
    duration: number;
    gain: number;
    filterType: BiquadFilterType;
    freq: number;
    endFreq?: number;
    q?: number;
    attack?: number;
  }
): void {
  const now = ctx.currentTime + (opts.start ?? 0);
  const src = ctx.createBufferSource();
  src.buffer = getNoiseBuffer(ctx);
  const filter = ctx.createBiquadFilter();
  filter.type = opts.filterType;
  filter.frequency.setValueAtTime(opts.freq, now);
  if (opts.endFreq !== undefined) {
    filter.frequency.exponentialRampToValueAtTime(Math.max(40, opts.endFreq), now + opts.duration);
  }
  filter.Q.value = opts.q ?? 1.2;

  const amp = ctx.createGain();
  const attack = opts.attack ?? 0.01;
  amp.gain.setValueAtTime(0.0001, now);
  amp.gain.linearRampToValueAtTime(opts.gain, now + attack);
  amp.gain.exponentialRampToValueAtTime(0.0001, now + opts.duration);

  src.connect(filter);
  filter.connect(amp);
  amp.connect(ctx.destination);
  src.start(now);
  src.stop(now + opts.duration + 0.03);
}

/** Crisp tactile UI button click. */
export function playClick(): void {
  const ctx = getCtx();
  if (!ctx) return;
  const jitter = 0.97 + Math.random() * 0.06;
  tone(ctx, { type: 'triangle', freq: 520 * jitter, endFreq: 310 * jitter, duration: 0.048, gain: 0.09, attack: 0.003 });
  tone(ctx, { type: 'sine', freq: 1040 * jitter, endFreq: 760 * jitter, duration: 0.032, gain: 0.04, attack: 0.002 });
}

/** Gentle error / locked bonk. */
export function playError(): void {
  const ctx = getCtx();
  if (!ctx) return;
  tone(ctx, { type: 'triangle', freq: 195, endFreq: 135, duration: 0.11, gain: 0.11, attack: 0.005 });
  tone(ctx, { type: 'sine', freq: 150, endFreq: 110, start: 0.055, duration: 0.1, gain: 0.08, attack: 0.005 });
}

/** Subtle rising tick while holding a pack or clover to charge. */
export function playChargeTick(progress: number, isClover = false): void {
  const ctx = getCtx();
  if (!ctx) return;
  const p = Math.max(0, Math.min(1, progress));
  if (isClover) {
    const base = 440 * Math.pow(2, p * 0.95);
    tone(ctx, { type: 'sine', freq: base, endFreq: base * 1.06, duration: 0.075, gain: 0.055 + p * 0.045, attack: 0.004 });
    tone(ctx, { type: 'triangle', freq: base * 1.5, duration: 0.05, gain: 0.025 + p * 0.025, attack: 0.004 });
  } else {
    // Crisp crinkle tension pulse while pressing pack
    noiseBurst(ctx, { duration: 0.035, gain: 0.03 + p * 0.04, filterType: 'bandpass', freq: 1800 + p * 2000, q: 2.2, attack: 0.004 });
    tone(ctx, { type: 'triangle', freq: 240 + p * 260, endFreq: 280 + p * 290, duration: 0.04, gain: 0.035 + p * 0.03, attack: 0.004 });
  }
}

/** Realistic crisp metallic foil rip across the booster pack + pop snap at release. */
export function playPackTear(): void {
  const ctx = getCtx();
  if (!ctx) return;
  // Series of brisk crinkle bursts sweeping upward like tearing Mylar foil
  const steps = [0, 0.09, 0.19, 0.3, 0.42, 0.55];
  steps.forEach((offset, idx) => {
    const f = 2200 + idx * 420;
    noiseBurst(ctx, {
      start: offset,
      duration: 0.13,
      gain: 0.085 + idx * 0.008,
      filterType: 'bandpass',
      freq: f,
      endFreq: f * 1.35,
      q: 1.8,
      attack: 0.008,
    });
  });
  // Crisp snap release at TEAR_RELEASE (~0.68s)
  noiseBurst(ctx, {
    start: 0.66,
    duration: 0.075,
    gain: 0.15,
    filterType: 'highpass',
    freq: 3400,
    q: 1.0,
    attack: 0.003,
  });
  tone(ctx, { type: 'triangle', freq: 420, endFreq: 860, start: 0.66, duration: 0.09, gain: 0.09, attack: 0.004 });
}

/** Card sliding out of the pack + rarity-tailored reveal chime. */
export function playCardPull(rarity: Rarity, isLuck = false): void {
  const ctx = getCtx();
  if (!ctx) return;
  // Crisp cardstock whoosh
  noiseBurst(ctx, { duration: 0.14, gain: 0.08, filterType: 'bandpass', freq: 1100, endFreq: 2400, q: 1.1, attack: 0.01 });

  if (isLuck) {
    // Emerald lucky harp sparkle
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      tone(ctx, { type: 'sine', freq: n, start: 0.05 + i * 0.055, duration: 0.28, gain: 0.085, attack: 0.006 });
      tone(ctx, { type: 'triangle', freq: n * 2, start: 0.06 + i * 0.055, duration: 0.16, gain: 0.025, attack: 0.006 });
    });
    return;
  }

  if (rarity === 'epic') {
    // Royal 4-note fanfare arpeggio
    const notes = [392.0, 493.88, 587.33, 783.99, 987.77];
    notes.forEach((n, i) => {
      tone(ctx, { type: 'triangle', freq: n, start: 0.04 + i * 0.065, duration: 0.42, gain: 0.095, attack: 0.007 });
      tone(ctx, { type: 'sine', freq: n * 2, start: 0.045 + i * 0.065, duration: 0.25, gain: 0.032, attack: 0.008 });
    });
  } else if (rarity === 'rare') {
    // Bright crystal triad
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((n, i) => {
      tone(ctx, { type: 'triangle', freq: n, start: 0.04 + i * 0.06, duration: 0.3, gain: 0.085, attack: 0.006 });
      tone(ctx, { type: 'sine', freq: n * 2, start: 0.05 + i * 0.06, duration: 0.18, gain: 0.025, attack: 0.006 });
    });
  } else if (rarity === 'uncommon') {
    // Pleasant 2-note chime
    tone(ctx, { type: 'triangle', freq: 493.88, start: 0.04, duration: 0.18, gain: 0.08, attack: 0.005 });
    tone(ctx, { type: 'sine', freq: 659.25, start: 0.1, duration: 0.24, gain: 0.085, attack: 0.005 });
  } else {
    // Clean tactile pop-chime
    tone(ctx, { type: 'triangle', freq: 440, endFreq: 587.33, start: 0.04, duration: 0.12, gain: 0.075, attack: 0.005 });
  }
}

/** Soft lift blip when grabbing a card or pack. */
export function playPickup(): void {
  const ctx = getCtx();
  if (!ctx) return;
  tone(ctx, { type: 'sine', freq: 290, endFreq: 420, duration: 0.055, gain: 0.055, attack: 0.004 });
}

/** Gentle desk thud when releasing a card or pack. */
export function playDrop(): void {
  const ctx = getCtx();
  if (!ctx) return;
  tone(ctx, { type: 'sine', freq: 185, endFreq: 95, duration: 0.065, gain: 0.065, attack: 0.003 });
  noiseBurst(ctx, { duration: 0.04, gain: 0.025, filterType: 'lowpass', freq: 520, attack: 0.003 });
}

/** Classic satisfying double-coin chime when buying a pack or unlocking a page. */
export function playCoinBuy(): void {
  const ctx = getCtx();
  if (!ctx) return;
  tone(ctx, { type: 'triangle', freq: 987.77, start: 0, duration: 0.12, gain: 0.1, attack: 0.004 });
  tone(ctx, { type: 'sine', freq: 1975.5, start: 0, duration: 0.09, gain: 0.035, attack: 0.004 });
  tone(ctx, { type: 'triangle', freq: 1318.5, start: 0.085, duration: 0.32, gain: 0.11, attack: 0.004 });
  tone(ctx, { type: 'sine', freq: 2637.0, start: 0.085, duration: 0.22, gain: 0.04, attack: 0.004 });
}

/** Warm book open/close leather rustle. */
export function playBinderToggle(open: boolean): void {
  const ctx = getCtx();
  if (!ctx) return;
  noiseBurst(ctx, {
    duration: 0.13,
    gain: 0.06,
    filterType: 'bandpass',
    freq: open ? 750 : 1200,
    endFreq: open ? 1500 : 520,
    q: 0.9,
    attack: 0.012,
  });
  tone(ctx, {
    type: 'triangle',
    freq: open ? 260 : 340,
    endFreq: open ? 390 : 200,
    duration: 0.1,
    gain: 0.065,
    attack: 0.006,
  });
}

/** Crisp paper page flip inside the binder. */
export function playPageTurn(): void {
  const ctx = getCtx();
  if (!ctx) return;
  noiseBurst(ctx, {
    duration: 0.16,
    gain: 0.075,
    filterType: 'bandpass',
    freq: 1400,
    endFreq: 2800,
    q: 1.4,
    attack: 0.015,
  });
  noiseBurst(ctx, {
    start: 0.11,
    duration: 0.1,
    gain: 0.055,
    filterType: 'bandpass',
    freq: 2200,
    endFreq: 900,
    q: 1.1,
    attack: 0.01,
  });
}

/** Snug binder pocket card place / take out. */
export function playSlotPlace(): void {
  const ctx = getCtx();
  if (!ctx) return;
  noiseBurst(ctx, { duration: 0.07, gain: 0.05, filterType: 'bandpass', freq: 1700, endFreq: 2600, q: 1.5, attack: 0.006 });
  tone(ctx, { type: 'triangle', freq: 440, start: 0.02, duration: 0.1, gain: 0.08, attack: 0.004 });
  tone(ctx, { type: 'sine', freq: 659.25, start: 0.075, duration: 0.16, gain: 0.085, attack: 0.004 });
}

export function playSlotRemove(): void {
  const ctx = getCtx();
  if (!ctx) return;
  noiseBurst(ctx, { duration: 0.07, gain: 0.05, filterType: 'bandpass', freq: 2400, endFreq: 1300, q: 1.5, attack: 0.006 });
  tone(ctx, { type: 'triangle', freq: 520, endFreq: 340, duration: 0.09, gain: 0.07, attack: 0.004 });
}

/** Hollow metallic trash bin drop thud. */
export function playTrash(): void {
  const ctx = getCtx();
  if (!ctx) return;
  tone(ctx, { type: 'triangle', freq: 210, endFreq: 82, duration: 0.14, gain: 0.11, attack: 0.004 });
  noiseBurst(ctx, { duration: 0.11, gain: 0.07, filterType: 'bandpass', freq: 880, endFreq: 420, q: 2.0, attack: 0.005 });
}

/** Magical shimmering emerald burst when consuming a Lucky Clover card! */
export function playCloverConsume(): void {
  const ctx = getCtx();
  if (!ctx) return;
  // Crisp sparkle burst
  noiseBurst(ctx, { duration: 0.18, gain: 0.065, filterType: 'highpass', freq: 3800, q: 1.0, attack: 0.005 });
  // Rising major-9th lucky chime cascade (C5, E5, G5, B5, D6, G6)
  const chord = [523.25, 659.25, 783.99, 987.77, 1174.66, 1567.98];
  chord.forEach((freq, i) => {
    const start = i * 0.048;
    tone(ctx, { type: 'sine', freq, start, duration: 0.42, gain: 0.085, attack: 0.006 });
    tone(ctx, { type: 'triangle', freq: freq * 2, start: start + 0.01, duration: 0.22, gain: 0.028, attack: 0.005 });
  });
}

/** Welcoming upbeat jingle when entering the game or creating an account. */
export function playSuccess(): void {
  const ctx = getCtx();
  if (!ctx) return;
  const notes = [440, 554.37, 659.25, 880];
  notes.forEach((freq, i) => {
    tone(ctx, { type: 'triangle', freq, start: i * 0.055, duration: 0.24, gain: 0.08, attack: 0.005 });
  });
}
