/** The band. Every instrument is worked out one note at a time, from how the real one makes its sound. */
import { chance } from './chance.ts';

export interface Played {
  hz: number;
  /** Until it's let go. It may ring on. */
  seconds: number;
  rate: number;
  seed: number;
  /** The note before, for instruments that slide. */
  from?: number;
}
export type Instrument = (note: Played) => Float32Array;

const TAU = 2 * Math.PI;
const room = (n: Played, tail: number) => new Float32Array(Math.ceil((n.seconds + tail) * n.rate));
/** Up in `a` seconds, and after `off` down in `r`. */
const swell = (t: number, a: number, off: number, r: number) => Math.min(1, t / a) * (t < off ? 1 : Math.max(0, 1 - (t - off) / r) ** 2);

/** Two poles and two zeros, for anything that needs a tone control. */
export function filter(kind: 'low' | 'high' | 'band' | 'peak', hz: number, q: number, rate: number, gain = 0): (x: number) => number {
  const w = (TAU * Math.min(hz, rate * 0.45)) / rate;
  const [c, alpha, A] = [Math.cos(w), Math.sin(w) / (2 * q), 10 ** (gain / 40)];
  let [b0, b1, b2, a0, a1, a2] = [0, 0, 0, 1 + alpha, -2 * c, 1 - alpha];
  if (kind === 'low') [b0, b1, b2] = [(1 - c) / 2, 1 - c, (1 - c) / 2];
  else if (kind === 'high') [b0, b1, b2] = [(1 + c) / 2, -1 - c, (1 + c) / 2];
  else if (kind === 'band') [b0, b1, b2] = [alpha, 0, -alpha];
  else [b0, b1, b2, a0, a2] = [1 + alpha * A, -2 * c, 1 - alpha * A, 1 + alpha / A, 1 - alpha / A];
  let [x1, x2, y1, y2] = [0, 0, 0, 0];
  return (x) => {
    const y = (b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0;
    x2 = x1; x1 = x; y2 = y1; y1 = y;
    return y;
  };
}

/** A saw without the whistle. */
function saw(rate: number): (hz: number) => number {
  let phase = 0;
  return (hz) => {
    const step = hz / rate;
    phase += step;
    if (phase >= 1) phase -= 1;
    let y = 2 * phase - 1;
    if (phase < step) { const u = phase / step; y -= u + u - u * u - 1; }
    else if (phase > 1 - step) { const u = (phase - 1) / step; y -= u * u + u + u + 1; }
    return y;
  };
}

// ---- Strings that are plucked ----

interface String_ {
  /** Seconds the string rings. High strings ring shorter by themselves. */
  ring: number;
  /** How dull it gets as it rings, 0 to 0.5. */
  dull: number;
  /** Where along the string it's plucked, and how bright the pick is. */
  at: number;
  pick: number;
  /** Seconds to fall silent once let go. */
  damp: number;
}
/** After Karplus and Strong (1983), and what Jaffe and Smith added to it the same year: a burst of noise, going round and round. */
function string(n: Played, { ring, dull, at, pick, damp }: String_): Float32Array {
  const { hz, rate } = n;
  const out = room(n, damp * 2.5);
  const roll = chance(n.seed + Math.round(hz * 7));
  const period = rate / hz;
  const whole = Math.floor(period - dull - 0.2);
  const rest = period - dull - whole;
  const tune = (1 - rest) / (1 + rest);
  const loop = new Float32Array(whole);
  let low = 0;
  for (let i = 0; i < whole; i++) loop[i] = low += (roll() * 2 - 1 - low) * pick;
  const notch = Math.max(1, Math.round(whole * at));
  const comb = loop.map((x, i) => x - loop[(i - notch + whole) % whole]);
  const mean = comb.reduce((a, b) => a + b, 0) / whole;
  const peak = Math.max(...comb.map(Math.abs), 1e-6);
  loop.set(comb.map((x) => (x - mean) / peak));
  const held = 10 ** (-3 / (hz * ring * Math.min(1.6, (220 / hz) ** 0.35)));
  const let_ = 10 ** (-3 / (hz * damp));
  const off = n.seconds * rate;
  let [before, x1, y1] = [0, 0, 0];
  for (let i = 0, k = 0; i < out.length; i++, k = (k + 1) % whole) {
    const x = loop[k];
    out[i] = x;
    const s = (i < off ? held : let_) * ((1 - dull) * x + dull * before);
    before = x;
    const y = tune * s + x1 - tune * y1;
    x1 = s; y1 = y;
    loop[k] = y;
  }
  return out;
}
const shaped = (s: Float32Array, ...fs: ((x: number) => number)[]) => {
  for (let i = 0; i < s.length; i++) for (const f of fs) s[i] = f(s[i]);
  return s;
};

/** A solid guitar with the treble up, picked near the bridge: wet and lonely. */
export const surf: Instrument = (n) => {
  const s = string(n, { ring: 3.4, dull: 0.28, at: 0.13, pick: 0.72, damp: 0.16 });
  return shaped(s, filter('peak', 2500, 1, n.rate, 7), filter('high', 130, 0.7, n.rate), filter('low', 5200, 0.8, n.rate), (x) => Math.tanh(x * 1.6) * 0.75);
};
/** The same guitar, strummed further up the neck. */
export const rhythm: Instrument = (n) => {
  const s = string(n, { ring: 1.6, dull: 0.38, at: 0.24, pick: 0.6, damp: 0.09 });
  return shaped(s, filter('high', 220, 0.7, n.rate), filter('peak', 1800, 0.9, n.rate, 4), (x) => x * 0.6);
};
/** A double bass: gut, wood, and a finger. */
export const upright: Instrument = (n) => {
  const s = string(n, { ring: 1.5, dull: 0.47, at: 0.31, pick: 0.22, damp: 0.11 });
  const roll = chance(n.seed);
  const body = filter('peak', 110, 1.4, n.rate, 5);
  const thump = filter('band', 260, 1.2, n.rate);
  return s.map((x, i) => Math.tanh(body(x) * 1.1 + thump(roll() * 2 - 1) * Math.exp((-i / n.rate) * 70) * 0.9) * 0.95);
};
/** An electric bass through a small amplifier. */
export const electric: Instrument = (n) => {
  const s = string(n, { ring: 2.6, dull: 0.42, at: 0.18, pick: 0.4, damp: 0.08 });
  return shaped(s, filter('low', 1500, 0.8, n.rate), filter('peak', 95, 1, n.rate, 4), (x) => Math.tanh(x * 1.7) * 0.8);
};
/** Something with a gourd for a body. */
export const lute: Instrument = (n) => {
  const s = string(n, { ring: 0.9, dull: 0.3, at: 0.09, pick: 0.85, damp: 0.14 });
  return shaped(s, filter('peak', 420, 2, n.rate, 8), filter('peak', 2900, 1.5, n.rate, 5), filter('high', 160, 0.7, n.rate), (x) => x * 0.5);
};
/** Quills on wire, two strings to a key, and no way to play it softly. */
export const harpsichord: Instrument = (n) => {
  const s = string(n, { ring: 0.96, dull: 0.1, at: 0.07, pick: 0.95, damp: 0.1 });
  const high = string({ ...n, hz: n.hz * 2.003, seed: n.seed + 5 }, { ring: 0.9, dull: 0.12, at: 0.1, pick: 0.95, damp: 0.1 });
  for (let i = 0; i < s.length && i < high.length; i++) s[i] += high[i] * 0.4;
  return shaped(s, filter('high', 170, 0.7, n.rate), filter('peak', 3300, 1.2, n.rate, 5), (x) => Math.tanh(x * 0.5));
};
/** Violins, plucked by people trying not to be heard. */
export const pizzicato: Instrument = (n) => {
  const s = string({ ...n, seconds: Math.min(n.seconds, 0.35) }, { ring: 0.42, dull: 0.44, at: 0.2, pick: 0.42, damp: 0.12 });
  return shaped(s, filter('peak', 480, 1.6, n.rate, 6), filter('high', 90, 0.7, n.rate), (x) => x * 0.95);
};

/** A harp: long gut strings, plucked in the middle with the soft part of a finger, and nobody stops them. */
export const harp: Instrument = (n) => {
  const s = string({ ...n, seconds: n.seconds + 0.9 }, { ring: 3.6, dull: 0.4, at: 0.42, pick: 0.34, damp: 0.5 });
  const second = string({ ...n, hz: n.hz * 1.0015, seconds: n.seconds + 0.9, seed: n.seed + 9 }, { ring: 3, dull: 0.44, at: 0.3, pick: 0.28, damp: 0.5 });
  for (let i = 0; i < s.length && i < second.length; i++) s[i] += second[i] * 0.5;
  return shaped(s, filter('peak', 240, 1.1, n.rate, 4), filter('peak', 1400, 0.9, n.rate, 2.5), filter('high', 70, 0.7, n.rate), (x) => Math.tanh(x * 1.1) * 0.95);
};

// ---- Bows, breath and hands in the air ----


/** Six players who almost agree, with a wooden box each. */
const bowed = (attack: number, open: number, shake: number, tremble = 0): Instrument => (n) => {
  const out = room(n, 0.45);
  const { rate, hz } = n;
  const roll = chance(n.seed);
  const players = Array.from({ length: 6 }, (_, i) => ({ play: saw(rate), off: 2 ** (((i - 2.5) * 5 + roll() * 4) / 1200), turn: roll() * TAU, fast: 5 + roll() * 0.9, late: roll() * 0.05 }));
  const fs = [filter('low', open, 0.7, rate), filter('peak', 300, 1.5, rate, 4), filter('peak', 1100, 1.2, rate, 3), filter('high', Math.min(120, hz * 0.8), 0.7, rate)];
  const bow = filter('band', 3200, 0.8, rate);
  for (let i = 0; i < out.length; i++) {
    const t = i / rate;
    const lean = Math.min(1, t / 0.35);
    let x = 0;
    for (const p of players) x += p.play(hz * p.off * (1 + shake * 0.004 * lean * Math.sin(TAU * p.fast * t + p.turn))) * Math.min(1, Math.max(0, t - p.late) / attack);
    x = x / 6 + bow(roll() * 2 - 1) * 0.05;
    for (const f of fs) x = f(x);
    out[i] = x * swell(t, attack * 0.6, n.seconds, 0.45) * (tremble ? 1 - tremble * (0.5 + 0.5 * Math.sin(TAU * 11 * t)) : 1) * 1.5;
  }
  return out;
};
export const violins = bowed(0.09, 4200, 1);
export const cellos = bowed(0.12, 1500, 0.7);
/** For when something is about to happen, or already has. */
export const shivers = bowed(0.7, 900, 0.8, 0.45);

/** Two aerials and nobody touching anything. It slides into every note. */
export const theremin: Instrument = (n) => {
  const out = room(n, 0.22);
  const from = n.from ?? n.hz * 0.94;
  let turn = 0;
  for (let i = 0; i < out.length; i++) {
    const t = i / n.rate;
    const hz = n.hz * (from / n.hz) ** Math.exp(-t / 0.045) * 2 ** ((0.38 * Math.min(1, t / 0.3) * Math.sin(TAU * 5.8 * t)) / 12);
    turn += (TAU * hz) / n.rate;
    out[i] = (Math.sin(turn) + 0.32 * Math.sin(2 * turn + 0.4) + 0.13 * Math.sin(3 * turn) + 0.05 * Math.sin(4 * turn)) * swell(t, 0.05, n.seconds, 0.22) * (0.8 + 0.2 * Math.sin(TAU * 5.8 * t + 1)) * 0.55;
  }
  return out;
};
/** A reed with a snake's worth of attitude. */
export const reed: Instrument = (n) => {
  const out = room(n, 0.12);
  const roll = chance(n.seed);
  const play = saw(n.rate);
  const fs = [filter('peak', 1150, 2.2, n.rate, 11), filter('peak', 2800, 2, n.rate, 7), filter('low', 5200, 0.7, n.rate), filter('high', 260, 0.7, n.rate)];
  for (let i = 0; i < out.length; i++) {
    const t = i / n.rate;
    let x = play(n.hz * (1 - 0.03 * Math.exp(-t * 28)) * (1 + 0.006 * Math.min(1, t / 0.25) * Math.sin(TAU * 5.5 * t))) * 0.3 + (roll() - 0.5) * 0.03;
    for (const f of fs) x = f(x);
    out[i] = Math.tanh(x * swell(t, 0.025, n.seconds, 0.12)) * 0.6;
  }
  return out;
};
/** A tuba: round, slow to start and very sure of itself. */
export const tuba: Instrument = (n) => {
  const out = room(n, 0.12);
  for (let i = 0; i < out.length; i++) {
    const t = i / n.rate;
    const e = swell(t, 0.03, n.seconds, 0.12) * (0.75 + 0.25 * Math.exp(-t * 7));
    const turn = TAU * n.hz * (t - 0.0006 * Math.exp(-t * 40));
    let x = 0;
    for (let k = 1; k <= 9; k++) x += Math.sin(k * turn + k * 0.3) * k ** 0.35 * Math.exp(-((k - 1) * (0.62 - 0.3 * e)));
    out[i] = Math.tanh(x * e * 0.7) * 0.8;
  }
  return out;
};
/** Trombones, hitting it. */
export const brass: Instrument = (n) => {
  const out = room(n, 0.14);
  const roll = chance(n.seed);
  const players = [0, 7, -6].map((c) => ({ play: saw(n.rate), off: 2 ** ((c + roll() * 3) / 1200) }));
  let [l1, l2] = [0, 0];
  for (let i = 0; i < out.length; i++) {
    const t = i / n.rate;
    const e = swell(t, 0.035, n.seconds, 0.14);
    let x = 0;
    for (const p of players) x += p.play(n.hz * p.off * (1 - 0.02 * Math.exp(-t * 30)));
    // Louder is brighter: that's all brass is.
    const c = 1 - Math.exp((-TAU * (300 + 3000 * e * (0.5 + 0.5 * Math.exp(-t * 6)))) / n.rate);
    l1 += (x / 3 - l1) * c;
    l2 += (l1 - l2) * c;
    out[i] = Math.tanh(l2 * 2 * e) * 0.7;
  }
  return out;
};
/** People at the far end of a very large room, saying "ooh". */
export const choir: Instrument = (n) => {
  const out = room(n, 1.2);
  const roll = chance(n.seed);
  const voices = Array.from({ length: 7 }, () => ({ play: saw(n.rate), off: 2 ** ((roll() * 28 - 14) / 1200), turn: roll() * TAU, fast: 4.4 + roll() * 1.6 }));
  const [a, b, c] = [filter('band', 330, 3.5, n.rate), filter('band', 800, 5, n.rate), filter('band', 2500, 6, n.rate)];
  for (let i = 0; i < out.length; i++) {
    const t = i / n.rate;
    let x = 0;
    for (const v of voices) x += v.play(n.hz * v.off * (1 + 0.006 * Math.sin(TAU * v.fast * t + v.turn)));
    x = x / 7 + (roll() - 0.5) * 0.12;
    out[i] = (a(x) * 2.2 + b(x) * 1.3 + c(x) * 0.25) * swell(t, 0.8, n.seconds, 1.2) * 1.6;
  }
  return out;
};
/** Wet fingers on the rims of glasses. A note doesn't start, so much as turn out to have been there. */
export const glasses: Instrument = (n) => {
  const out = room(n, 1.3);
  const roll = chance(n.seed + Math.round(n.hz));
  const rim = filter('band', Math.min(9000, n.hz * 4.2), 5, n.rate);
  const [beat, turn] = [0.7 + roll() * 0.9, roll() * TAU];
  for (let i = 0; i < out.length; i++) {
    const t = i / n.rate;
    const p = TAU * n.hz * t;
    // A glass is never quite round, so each one has two notes that are nearly the same.
    const x = Math.sin(p) + 0.45 * Math.sin(p * (1 + beat / n.hz) + turn) + 0.1 * Math.sin(2 * p + 1) + 0.16 * Math.sin(2.76 * p) * Math.min(1, t / 0.5) + rim(roll() * 2 - 1) * 0.16;
    out[i] = x * swell(t, 0.34, n.seconds, 1.3) * (0.9 + 0.1 * Math.sin(TAU * (3.1 + beat) * t + turn)) * 0.45;
  }
  return out;
};
/** Two strings and a wheel that rubs them, somewhere under the floor: the note, and the one a fifth above it. */
export const bourdon: Instrument = (n) => {
  const out = room(n, 1.1);
  const roll = chance(n.seed);
  const strings = [[1, 1], [1.0024, 0.8], [1.5, 0.34], [2.003, 0.3]].map(([k, loud]) => ({ k, loud, play: saw(n.rate) }));
  const fs = [filter('low', 760, 0.7, n.rate), filter('peak', 210, 1.2, n.rate, 5), filter('high', 34, 0.7, n.rate)];
  const wheel = filter('band', 900, 0.9, n.rate);
  for (let i = 0; i < out.length; i++) {
    const t = i / n.rate;
    let x = 0;
    for (const s of strings) x += s.play(n.hz * s.k) * s.loud;
    x = x * 0.3 + wheel(roll() * 2 - 1) * 0.05 * (0.6 + 0.4 * Math.sin(TAU * 1.3 * t));
    for (const f of fs) x = f(x);
    out[i] = Math.tanh(x * 1.1) * swell(t, 0.7, n.seconds, 1.1) * (0.88 + 0.12 * Math.sin(TAU * 0.41 * t + n.seed)) * 0.9;
  }
  return out;
};
/** A harp that the wind plays. It only ever finds the notes that were in the string already. */
export const windHarp: Instrument = (n) => {
  const out = room(n, 1.8);
  const roll = chance(n.seed + Math.round(n.hz));
  const tones = [1, 2, 3, 4, 5].map((k) => ({ f: [filter('band', n.hz * k, 90, n.rate), filter('band', n.hz * k * 1.002, 90, n.rate)], at: roll() * TAU, fast: 0.3 + roll() * 0.5, loud: [1, 0.9, 0.7, 0.35, 0.2][k - 1] }));
  for (let i = 0; i < out.length; i++) {
    const t = i / n.rate;
    const gust = roll() * 2 - 1;
    let x = 0;
    for (const o of tones) x += (o.f[0](gust) + o.f[1](gust)) * o.loud * (0.5 + 0.5 * Math.sin(TAU * o.fast * t + o.at));
    out[i] = Math.tanh(x * 3.4) * swell(t, 0.5, n.seconds, 1.8) * 0.8;
  }
  return out;
};
/** A whistle with a small steam engine behind it, not entirely in tune any more. */
export const calliope: Instrument = (n) => {
  const out = room(n, 0.07);
  const roll = chance(n.seed + Math.round(n.hz));
  const sour = 2 ** ((roll() * 44 - 22) / 1200);
  const air = filter('band', n.hz * 2, 3, n.rate);
  let turn = 0;
  for (let i = 0; i < out.length; i++) {
    const t = i / n.rate;
    turn += (TAU * n.hz * sour * (1 - 0.05 * Math.exp(-t * 40)) * (1 + 0.007 * Math.sin(TAU * 3.1 * t))) / n.rate;
    out[i] = (Math.sin(turn) + 0.22 * Math.sin(2 * turn) + 0.16 * Math.sin(3 * turn) + air(roll() * 2 - 1) * 0.5) * swell(t, 0.02, n.seconds, 0.07) * 0.5;
  }
  return out;
};

/** A squeezebox: three reeds for every button, one of them flat and one of them sharp, and a bellows with a patch on it. */
export const squeezebox: Instrument = (n) => {
  const out = room(n, 0.16);
  const roll = chance(n.seed);
  const reeds = [[-13, 0.8], [0, 1], [11, 0.8]].map(([c, loud]) => ({ off: 2 ** ((c + roll() * 3) / 1200), loud, play: saw(n.rate), second: saw(n.rate) }));
  const fs = [filter('peak', 620, 1.1, n.rate, 5), filter('peak', 2100, 1.4, n.rate, 6), filter('low', 4600, 0.7, n.rate), filter('high', 130, 0.7, n.rate)];
  const air = filter('band', 1500, 0.7, n.rate);
  for (let i = 0; i < out.length; i++) {
    const t = i / n.rate;
    let x = 0;
    // Two saws, a little apart, make the thin square sound of a reed that's shut most of the time.
    for (const r of reeds) { const hz = n.hz * r.off * (1 - 0.006 * Math.exp(-t * 30)); x += (r.play(hz) - 0.45 * r.second(hz * 2)) * r.loud; }
    x = x * 0.2 + air(roll() * 2 - 1) * (0.05 + 0.22 * Math.exp(-t * 60));
    for (const f of fs) x = f(x);
    // Whoever is playing leans into the long ones.
    out[i] = Math.tanh(x * swell(t, 0.03, n.seconds, 0.16) * (0.82 + 0.18 * Math.sin(Math.min(1, t / 0.5) * Math.PI))) * 0.75;
  }
  return out;
};
/** A great deal of water, finding a small hole. */
export const gurgles: Instrument = (n) => {
  const out = room(n, 0.5);
  const roll = chance(n.seed + Math.round(n.hz));
  const f = filter('band', 420, 1.2, n.rate);
  const pops = Array.from({ length: 5 }, (_, k) => ({ at: k * 0.05 + roll() * 0.06, hz: n.hz * (1 + roll() * 1.6), up: 3 + roll() * 7, loud: 0.4 + roll() * 0.6 }));
  for (let i = 0; i < out.length; i++) {
    const t = i / n.rate;
    let x = Math.sin(TAU * n.hz * t * (1 - 0.14 * Math.min(1, t * 3))) * Math.exp(-t * 6) * 0.8;
    for (const p of pops) if (t > p.at) { const u = t - p.at; x += Math.sin(TAU * p.hz * (u + p.up * u * u)) * Math.min(1, u / 0.006) * Math.exp(-u * 19) * p.loud; }
    out[i] = Math.tanh((x + f(roll() * 2 - 1) * Math.exp(-t * 5) * 0.8) * 0.8) * Math.min(1, (out.length - i) / (0.1 * n.rate)) * 0.8;
  }
  return out;
};
/** Something very large, asleep. In, and then out. */
export const breath: Instrument = (n) => {
  const out = room(n, 1.4);
  const roll = chance(n.seed);
  const [a, b, c] = [filter('band', 130, 1.4, n.rate), filter('band', 310, 2, n.rate), filter('band', 760, 2.4, n.rate)];
  let turn = 0;
  for (let i = 0; i < out.length; i++) {
    const t = i / n.rate;
    const e = Math.sin(Math.min(1, t / (n.seconds + 1.4)) * Math.PI) ** 1.5;
    const x = roll() * 2 - 1;
    turn += (TAU * (31 + 7 * e)) / n.rate;
    out[i] = Math.tanh((a(x) * 3.4 + b(x) * 2 * e + c(x) * e ** 3) * e * (0.85 + 0.15 * Math.sin(TAU * 17 * t)) + Math.sin(turn) ** 3 * e * 0.5) * 0.85;
  }
  return out;
};

// ---- Keys, bars and bells ----

/** Drawbars, a click at the start, and a speaker going round. */
export const organ: Instrument = (n) => {
  const out = room(n, 0.05);
  const bars: [number, number][] = [[0.5, 0.6], [1, 1], [1.5, 0.45], [2, 0.7], [3, 0.35], [4, 0.3], [6, 0.12], [8, 0.1]];
  const roll = chance(n.seed);
  for (let i = 0; i < out.length; i++) {
    const t = i / n.rate;
    const round = Math.sin(TAU * 6.4 * t);
    let x = 0;
    for (const [k, loud] of bars) if (n.hz * k < 7000) x += loud * Math.sin(TAU * n.hz * k * t + k * 0.11 * round);
    out[i] = Math.tanh((x * 0.24 + (roll() - 0.5) * 0.5 * Math.exp(-t * 400)) * (1 + 0.12 * round)) * swell(t, 0.004, n.seconds, 0.05) * 0.8;
  }
  return out;
};
/** Pipes, some of them in the walls. Each one takes a breath before it speaks, and they don't all agree on the note. */
export const pipes: Instrument = (n) => {
  const out = room(n, 0.3);
  const roll = chance(n.seed);
  const air = filter('band', Math.min(5000, n.hz * 3), 1.2, n.rate);
  const ranks: [number, number, number][] = [[0.5, 0.5, 0.09], [1, 1, 0.05], [1.004, 0.6, 0.06], [2, 0.5, 0.035], [2.994, 0.22, 0.03], [4.01, 0.24, 0.02], [6, 0.08, 0.02]];
  for (let i = 0; i < out.length; i++) {
    const t = i / n.rate;
    const shake = 1 + 0.06 * Math.sin(TAU * 5.3 * t);
    let x = 0;
    for (const [k, loud, late] of ranks) if (n.hz * k < 7000) { const p = TAU * n.hz * k * t; x += loud * Math.min(1, t / late) * (Math.sin(p) + 0.24 * Math.sin(2 * p) + 0.12 * Math.sin(3 * p)); }
    out[i] = Math.tanh((x * 0.25 * shake + air(roll() * 2 - 1) * (0.03 + 0.3 * Math.exp(-t * 40)))) * swell(t, 0.02, n.seconds, 0.2) * 0.8;
  }
  return out;
};
/** Bars of metal that were hit just hard enough. */
const bars = (parts: [ratio: number, loud: number, ring: number][], hit: number, shake = 0, tail = 1.6): Instrument => (n) => {
  const out = room(n, tail);
  const roll = chance(n.seed);
  const pitch = Math.min(1.5, (520 / n.hz) ** 0.4);
  // Turned round instead of worked out, since a sine is slow and there are many.
  const tones = parts.filter(([k]) => n.hz * k < 15000).map(([k, loud, ring]) => ({ c: 2 * Math.cos((TAU * n.hz * k) / n.rate), y1: 0, y2: -Math.sin((TAU * n.hz * k) / n.rate) * loud, fade: Math.exp(-1 / (ring * pitch * n.rate)), e: 1 }));
  for (let i = 0; i < out.length; i++) {
    const t = i / n.rate;
    let x = 0;
    for (const o of tones) {
      const y = o.c * o.y1 - o.y2;
      o.y2 = o.y1; o.y1 = y;
      x += y * (o.e *= o.fade);
    }
    x += (roll() - 0.5) * hit * Math.exp(-t * 260);
    out[i] = x * (shake ? 1 - shake * (0.5 + 0.5 * Math.sin(TAU * 5.2 * t)) : 1) * Math.min(1, (out.length - i) / (0.1 * n.rate)) * (t > n.seconds ? Math.exp(-(t - n.seconds) * 3) : 1) * 0.6;
  }
  return out;
};
export const vibes = bars([[1, 1, 0.9], [4, 0.28, 0.25], [10, 0.06, 0.05]], 0.25, 0.4, 0.8);
export const glockenspiel = bars([[2, 0.7, 0.7], [5.5, 0.25, 0.2], [10.8, 0.1, 0.08]], 0.2);
export const musicBox = bars([[1, 0.9, 1.1], [2.01, 0.12, 0.5], [6.2, 0.22, 0.14], [12, 0.05, 0.05]], 0.35, 0, 2.2);
export const toyPiano = bars([[1, 0.8, 0.28], [2.76, 0.5, 0.2], [5.4, 0.3, 0.09], [8.9, 0.1, 0.04]], 0.8, 0, 0.5);
/** A bell in a town that isn't there any more. */
export const bell = bars([[0.5, 0.5, 2.6], [1, 0.8, 1.8], [1.19, 0.5, 1.4], [1.5, 0.25, 1], [2, 0.5, 0.9], [2.74, 0.25, 0.5], [4.1, 0.15, 0.3]], 0.2, 0, 2.8);

/** Long tubes on cords, struck once with something soft. */
export const tubes = bars([[1, 0.9, 2.2], [2.76, 0.32, 0.9], [5.4, 0.14, 0.4], [8.93, 0.06, 0.16]], 0.14, 0, 2.6);
/** The great bell: as much iron as four people could pull up a tower. It hums a long time after it has stopped. */
export const tenor = bars([[0.5, 0.7, 5], [1, 0.8, 3], [1.2, 0.6, 2.4], [1.5, 0.3, 1.6], [2, 0.6, 1.5], [2.5, 0.2, 0.9], [2.67, 0.22, 0.8], [3.01, 0.2, 0.7], [4.17, 0.2, 0.45], [5.43, 0.12, 0.3]], 0.5, 0, 5);

/** Something big and electrical that ought to be off. */
export const mains: Instrument = (n) => {
  const out = room(n, 1.1);
  const roll = chance(n.seed);
  let grit = 0;
  for (let i = 0; i < out.length; i++) {
    const t = i / n.rate;
    const turn = TAU * n.hz * t;
    let x = 0;
    for (let k = 1; k <= 14; k++) x += (Math.sin(k * turn + k * k) / k ** 0.9) * (k % 2 ? 1 : 0.6) * (1 + 0.5 * Math.sin(TAU * (0.13 + k * 0.071) * t + k));
    if (roll() < 0.0004) grit = roll();
    grit *= 0.99;
    out[i] = Math.tanh(x * 0.5 + grit * (roll() - 0.5)) * swell(t, 0.9, n.seconds, 1.1) * 0.6;
  }
  return out;
};
/** Only the ground. */
export const ground: Instrument = (n) => {
  const out = room(n, 1.1);
  const roll = chance(n.seed);
  const [a, b] = [filter('low', 95, 0.8, n.rate), filter('low', 260, 0.6, n.rate)];
  for (let i = 0; i < out.length; i++) {
    const t = i / n.rate;
    const x = roll() * 2 - 1;
    out[i] = Math.tanh(a(x) * 9 * (0.7 + 0.3 * Math.sin(TAU * 0.9 * t) * Math.sin(TAU * 0.37 * t)) + b(x) * 0.8) * swell(t, 0.9, n.seconds, 1.1) * 0.8;
  }
  return out;
};

// ---- Things to hit ----

export type Kit = Record<string, (rate: number, seed: number) => Float32Array>;
type Drum = Kit[string];

const skin = (hz: number, bend: number, ring: number, slap: number): Drum => (rate, seed) => {
  const out = new Float32Array(Math.ceil(rate * ring * 5));
  const roll = chance(seed);
  const stick = filter('low', 2600, 0.7, rate);
  let turn = 0;
  for (let i = 0; i < out.length; i++) {
    const t = i / rate;
    turn += (TAU * hz * (1 + bend * Math.exp(-t * 38))) / rate;
    const e = Math.exp(-t / ring) * Math.min(1, (out.length - i) / 400);
    out[i] = Math.tanh((Math.sin(turn) + 0.35 * Math.sin(turn * 1.59 + 1) * Math.exp(-t * 14) + 0.2 * Math.sin(turn * 2.14) * Math.exp(-t * 20)) * e * 1.3 + stick(roll() * 2 - 1) * slap * Math.exp(-t * 130)) * 0.85;
  }
  return out;
};
const wires = (hz: number, ring: number, sizzle: number, loud = 1): Drum => (rate, seed) => {
  const out = new Float32Array(Math.ceil(rate * ring * 5));
  const roll = chance(seed);
  const [a, b] = [filter('high', 1700, 0.7, rate), filter('low', 9500, 0.7, rate)];
  for (let i = 0; i < out.length; i++) {
    const t = i / rate;
    const drum = Math.sin(TAU * hz * t * (1 + 0.12 * Math.exp(-t * 60))) * Math.exp(-t * 24) + 0.6 * Math.sin(TAU * hz * 1.78 * t) * Math.exp(-t * 32);
    out[i] = Math.tanh(drum * 0.7 + b(a(roll() * 2 - 1)) * sizzle * Math.exp(-t / ring)) * loud * Math.min(1, (out.length - i) / 400) * 0.75;
  }
  return out;
};
const metal = (ring: number, bright: number, loud: number, soft = 0.0006): Drum => (rate, seed) => {
  const out = new Float32Array(Math.ceil(rate * ring * 6));
  const roll = chance(seed);
  const plates = [2.0, 3.0, 4.16, 5.43, 6.79, 8.21].map((k) => [k * 540, roll()]);
  const high = [filter('high', bright, 0.8, rate), filter('high', bright, 0.8, rate)];
  for (let i = 0; i < out.length; i++) {
    const t = i / rate;
    let x = roll() * 1.6 - 0.8;
    for (const [hz, p] of plates) x += ((hz * t + p) % 1 < 0.5 ? 1 : -1) * 0.18;
    out[i] = high[1](high[0](x)) * Math.exp(-t / ring) * Math.min(1, t / soft) * Math.min(1, (out.length - i) / 300) * loud;
  }
  return out;
};
const wood = (hz: number, ring: number, loud: number): Drum => (rate, seed) => {
  const out = new Float32Array(Math.ceil(rate * ring * 7));
  const roll = chance(seed);
  for (let i = 0; i < out.length; i++) {
    const t = i / rate;
    out[i] = ((Math.sin(TAU * hz * t) + 0.5 * Math.sin(TAU * hz * 2.42 * t)) * Math.exp(-t / ring) + (roll() - 0.5) * Math.exp(-t * 600)) * loud * Math.min(1, (out.length - i) / 200);
  }
  return out;
};
/** Many small dry things, a moment apart. */
const jingle = (loud: number): Drum => (rate, seed) => {
  const out = new Float32Array(Math.ceil(rate * 0.3));
  for (const at of [0, 0.012, 0.027]) {
    const one = metal(0.045, 6500, loud, 0.001)(rate, seed + at * 1000);
    const k = Math.floor(at * rate);
    for (let i = 0; i < one.length && k + i < out.length; i++) out[k + i] += one[i] * (1 - at * 14);
  }
  return out;
};
const spark = (loud: number): Drum => (rate, seed) => {
  const roll = chance(seed);
  const out = new Float32Array(Math.ceil(rate * 0.2));
  const f = filter('band', 1800 + roll() * 3000, 0.7, rate);
  let k = 0;
  for (let i = 0; i < out.length; i++) {
    if (roll() < 0.004 * Math.exp((-i / rate) * 16)) k = roll() * 2 - 1;
    out[i] = Math.tanh(f(k) * 3) * loud;
    k *= 0.8;
  }
  return out;
};

/** A garage, a reverb tank and a two-car audience. */
export const garage: Kit = { kick: skin(56, 1.5, 0.13, 0.7), snare: wires(192, 0.11, 0.9), hat: metal(0.035, 7000, 0.42), dum: skin(98, 0.4, 0.2, 0.5), tek: wires(330, 0.03, 0.5, 0.7) };
/** Brushes, and a gentleman who has done four weddings today. */
export const lounge: Kit = { kick: skin(62, 0.6, 0.09, 0.25), snare: wires(210, 0.09, 0.5, 0.5), hat: metal(0.055, 5200, 0.26, 0.012), dum: skin(130, 0.3, 0.16, 0.2), tek: wood(1150, 0.018, 0.5) };
/** Hands, on goat. */
export const hands: Kit = { kick: skin(66, 0.5, 0.2, 0.5), snare: jingle(0.6), hat: jingle(0.3), dum: skin(82, 0.35, 0.26, 0.8), tek: skin(410, 0.1, 0.035, 2.4) };
/** Somebody's heart, from the inside. */
export const heart: Kit = { ...garage, kick: skin(43, 0.35, 0.12, 0.05) };
/** A parade of one. */
export const parade: Kit = { ...garage, dum: skin(64, 0.25, 0.3, 0.9), snare: wires(240, 0.13, 1.1) };
export const toys: Kit = { ...lounge, kick: skin(120, 0.2, 0.05, 0.6), tek: wood(1900, 0.012, 0.5) };
export const claws: Kit = { ...lounge, tek: wood(2600, 0.005, 0.7), hat: wood(3300, 0.004, 0.5) };
export const loose: Kit = { ...garage, hat: spark(0.8), tek: spark(1.2) };
/** A clock in a hall: one side of the swing, and then the other. */
export const clock: Kit = { ...lounge, tek: wood(1500, 0.011, 0.55), hat: wood(1980, 0.008, 0.45) };
export const pots: Kit = { ...lounge, tek: metal(0.05, 2600, 0.4, 0.01), hat: wood(2500, 0.006, 0.5) };
/** Fists, and then the plumbing. */
export const cellar: Kit = { ...garage, kick: skin(74, 0.9, 0.16, 1.1), dum: skin(48, 0.5, 0.4, 0.3), tek: metal(0.12, 1500, 0.35, 0.02) };
/** Two of them, and one never looks up. */
export const typists: Kit = { ...lounge, tek: wood(2900, 0.005, 1.1), snare: jingle(0.5) };

/** Boots on a deck, and somebody's spoons. */
export const deckhands: Kit = { ...lounge, kick: skin(70, 0.5, 0.1, 1.4), dum: skin(84, 0.5, 0.11, 1.2), tek: wood(1750, 0.01, 0.6), hat: wood(2350, 0.007, 0.34), snare: wires(200, 0.08, 0.6, 0.7) };
/** A halyard against a mast. It isn't keeping time. */
export const halyard: Kit = { ...lounge, hat: metal(0.07, 3000, 0.4, 0.001) };
/** One of these is a door, miles down. */
export const abyss: Kit = { ...garage, dum: skin(33, 0.7, 0.62, 0.12) };
