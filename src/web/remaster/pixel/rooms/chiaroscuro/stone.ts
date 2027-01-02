/** What the Abbey of Seven Panes is built of: violet stone, silver water, wax, lead and colored glass, and more dark than any of them. */
import { type Paint, S, STUFF, type Stuff, chance, cloud } from '../../paint.ts';
import { type Live, drift } from '../../live.ts';
import { type Light, clump, haze, weave } from '../art.ts';

// ---- The colors only this place comes in ----

export const STONE = ['#0a081c', '#15112c', '#231c42', '#362c5a', '#4e4272', '#6e6090', '#988aae', '#d4cad0'];
/** The same stone where the sea and the moon have been at it. */
export const PALE = ['#121230', '#201f48', '#343464', '#4e5080', '#70749c', '#9a9fb8', '#c8cccc', '#f4f2e0'];
export const FLAG = ['#090a1e', '#111530', '#1c2346', '#2b365e', '#415174', '#60768e', '#92aab0', '#dcecd8'];
export const OAK = ['#14091c', '#261226', '#3e1e30', '#5a2e38', '#7a4440', '#9c6048', '#c48a5a', '#f0c68a'];
export const BRONZE = ['#1a0e22', '#34192c', '#562a34', '#7e4438', '#a8663c', '#cc904a', '#ecc26a', '#fff0b4'];
export const SILVER = ['#14152e', '#282c4c', '#44496e', '#686f90', '#949cb2', '#c0c8d0', '#e6ece6', '#ffffff'];
export const LEAD = ['#06060f', '#0d0e1c', '#171a2c', '#242a40', '#363e56', '#505a72', '#788498', '#b4c0c8'];
export const WAX = ['#5a3a48', '#8a5e58', '#b88a6c', '#dab688', '#f0d8a8', '#fbecc8', '#fff9e6', '#ffffff'];
export const MOSS = ['#07101c', '#0c1c28', '#123030', '#1c4636', '#2e603c', '#4c8046', '#80a858', '#c8dc84'];
export const NIGHTSEA = ['#080a26', '#0e143a', '#172252', '#24356c', '#385486', '#5c80a4', '#9cc0c8', '#f0fce8'];
export const VELVET = ['#12061e', '#260c34', '#40164a', '#5e2460', '#823a76', '#aa5a8c', '#d48caa', '#fcd0d0'];
export const INK = ['#05040e', '#090718', '#0f0c24', '#171232', '#201a42', '#2c2454', '#3c336a', '#524a86'];
export const SILK = ['#0a0a28', '#121440', '#1c2260', '#2a3684', '#4054a4', '#6480c0', '#9cb8da', '#e4f2f4'];
export const VELLUM = ['#3a2838', '#624a4a', '#927660', '#c0a27a', '#e2c898', '#f4e2b8', '#fdf4d8', '#ffffff'];
export const CRYSTAL = ['#1a3060', '#2a5484', '#4480a4', '#6cacbe', '#9cd4d2', '#ccf0e2', '#f0fff4', '#ffffff'];
export const ASH = ['#0c0c10', '#18181d', '#28282e', '#3e3e44', '#5a5a5e', '#7e7e80', '#aaaaa8', '#dededa'];

/** The seven panes, in the order they come around: clear, sea, leaf, gold, rose, red and violet. */
export const PANES: readonly (readonly string[])[] = [
  ['#3a4a78', '#5c74a0', '#88a4c0', '#b4ccd8', '#d8e8e4', '#f0f8ee', '#ffffff', '#ffffff'],
  ['#0a2c50', '#104a74', '#1a7094', '#2e98ac', '#58bebc', '#90dccc', '#ccf6e0', '#ffffff'],
  ['#12342c', '#1e5834', '#36803c', '#5ea846', '#90c858', '#c2e07c', '#ecf6b4', '#ffffff'],
  ['#5a2a1c', '#8c4a1e', '#c07424', '#e6a034', '#f8c650', '#fee280', '#fff6c0', '#ffffff'],
  ['#4c1a40', '#7e2c58', '#b44870', '#dc6c86', '#f494a0', '#fcc0bc', '#ffe6dc', '#ffffff'],
  ['#3c0c20', '#6c1428', '#a0202e', '#d03838', '#f05c48', '#fc8e6a', '#ffc8a4', '#ffffff'],
  ['#1c1250', '#32207c', '#5038a8', '#7458cc', '#9a80e4', '#c0acf4', '#e4dcfe', '#ffffff'],
];

/** Out of doors, with a moon, and under a roof, with candles. */
export const OUT: Light = { tint: '#dcd4f0', shade: '#6a64ae', rim: '#f4ecd8', from: -1, ground: 0.5 };
export const INDOORS: Light = { tint: '#ece0e8', shade: '#585098', rim: '#ffd8a0', from: 1, ground: 0.45 };

// ---- The sky, which has been waiting for somebody to finish it ----

const HIGH = ['#07061c', '#0b0928', '#110e36', '#191446', '#231b58', '#30246a', '#40307c', '#543e8c'];
const LOW = ['#543e8c', '#6c4c96', '#875c9c', '#a46e9e', '#c0849e', '#d89e9e', '#ecbca2', '#f8dab0'];
const BANK = ['#0e0b2c', '#191344', '#29205e', '#40307a', '#5e4894', '#866cac', '#bea0c0', '#f4e4d8'];
export function vesperSky(p: Paint, w: number, ground: number, { stars = 1, moon = null as readonly [number, number] | null, glow = 1, clouds = 1, seed = 23, high = HIGH as Stuff, low = LOW as Stuff, bank = BANK as Stuff } = {}): void {
  const halo = (x: number, y: number) => (moon ? Math.exp(-Math.hypot(x / S - moon[0], (y / S - moon[1]) * 1.1) / 24) * 5 : 0);
  const tone = (x: number, y: number) => { const v = y / S / ground; return v ** 1.5 * (8.2 + glow * 4.4) + halo(x, y) * (1 - v * 0.7); };
  p.box(0, 0, w, ground, high, (x, y) => weave(Math.min(7.4, tone(x, y)), x, y), { glows: true });
  p.box(0, 0, w, ground, low, (x, y) => weave(Math.max(0, Math.min(7.4, tone(x, y) - 7.5)), x, y), { glows: true, holes: (x, y) => tone(x, y) < 7.5 });
  for (let i = 0; i < w * 0.6 * stars; i++) {
    const [x, y, big] = [Math.floor(chance(i, 1, 61) * w * S), Math.floor(chance(i, 2, 61) ** 1.3 * ground * 0.7 * S), chance(i, 3, 61)];
    if (halo(x, y) > 1.8) continue;
    const c = chance(i, 4, 61) > 0.7 ? '#ffe0b8' : chance(i, 4, 61) > 0.35 ? '#e6e0ff' : '#a8b0f0';
    p.px(x, y, c, big > 0.8 ? 6 : big > 0.45 ? 4 : 2, true);
    if (big > 0.96) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) p.px(x + a, y + b, c, 2, true);
  }
  if (!clouds) return;
  const thick = (x: number, y: number) => { const v = y / S / ground; return haze(x / 110, y / 8 + 30, seed) + 0.12 * v - (v < 0.16 ? 0.3 : 0) - 0.69 + 0.05 * clouds; };
  p.box(0, 4, w, ground - 4, bank, (x, y) => {
    const t = thick(x, y);
    const up = Math.max(0, t - thick(x, y - 3));
    return weave(Math.min(7, 0.4 + (y / S / ground) * 4 + halo(x, y) * 0.7 + up * (16 + halo(x, y) * 8) - t * 5), x, y);
  }, { glows: true, holes: (x, y) => { const t = thick(x, y); return t < 0 || (t < 0.02 && ((x + y) & 1) === 0); } });
}
/** The moon, which is what the Abbey tells the time by. */
export function moonOn(p: Paint, x: number, y: number, r: number): void {
  p.oval(x, y, r, r, ['#9c8ca4', '#bca8ac', '#d8c6b4', '#ecdcbc', '#f8ecca', '#fff6dc', '#fffdf0', '#ffffff'], (a, b, u, v) => {
    const [i, j] = [u * 2 - 1, v * 2 - 1];
    let n = 6 - Math.max(0, i * 0.7 + j * 0.9) * 2 - (Math.hypot(i, j) > 0.88 ? 0.8 : 0);
    for (const [cx, cy, s] of [[-0.32, -0.3, 0.3], [0.3, 0.1, 0.36], [-0.24, 0.44, 0.24], [0.44, -0.46, 0.17], [0.02, -0.64, 0.13], [0.14, 0.7, 0.15]]) { const d = Math.hypot(i - cx, j - cy) / s; if (d < 1) n -= 1.4; else if (d < 1.26 && i > cx) n += 0.8; }
    return n + (cloud(a / 3, b / 3, 5) - 0.5) * 0.9;
  }, { glows: true });
}
/** The sea at night, and a road on it that goes to the moon. */
export function silverSea(p: Paint, w: number, top: number, bottom: number, { moon = -999, end = 136, stuff = NIGHTSEA as Stuff, lit = 1 } = {}): void {
  p.box(0, top, w, bottom - top, stuff, (x, y) => {
    const d = (y / S - top) / (end - top);
    const s = 1 + d * 5;
    const wave = Math.sin(y / (0.8 + d * 1.5) + cloud(x / (22 * s), y / (3 * s), 4) * 11);
    const road = Math.exp(-(((x / S - moon) / (7 + d * 30)) ** 2)) * lit;
    const crest = cloud(x / (10 * s), y / (0.7 + d * 1.5), 9);
    return (y / S - top < 1 ? 4.6 : 3.2 - d * 1.6) + wave * 0.5 + (crest > 0.7 ? 1.5 : 0) + road * (crest > 0.46 ? 4.2 : 1.1);
  }, { glows: true });
}
export function glitter(l: Live, t: number, x: number, w: number, top: number, bottom: number, n: number, moon: number, color = '#fffbe4'): void {
  for (let i = 0; i < n; i++) {
    const v = chance(i, 1, 6);
    const a = i % 3 ? moon + (chance(i, 2, 6) - 0.5) * (14 + v * 50) : x + chance(i, 2, 6) * w;
    const on = Math.sin(t * (0.6 + chance(i, 3, 6)) + i * 2.4);
    if (on > 0.3 && a > x && a < x + w) l.box(a + Math.sin(t * 0.5 + i) * 1.5, top + v * (bottom - top), 1 + v * 4, 0.5, i % 3 ? color : '#a8c4e0', (on - 0.3) * 1.2);
  }
}

// ---- Masonry ----

/** Courses of cut stone, in pixels. No two are the same length, and none of them is quite new. */
export const ashlar = (tall = 18, wide = 52, seed = 1, much = 1) => (x: number, y: number): number => {
  const row = Math.floor(y / tall);
  const f = ((y % tall) + tall) % tall;
  const at = x + chance(row, 9, seed) * wide;
  const n = Math.floor(at / wide);
  const u = ((at % wide) + wide) % wide;
  const cut = Math.round(wide * (0.34 + chance(n, row, seed + 4) * 0.34));
  const k = u < cut ? 0 : 1;
  const in_ = k ? u - cut : u;
  const long = k ? wide - cut : cut;
  if (f === 0 || in_ < 1) return -1.7 * much - (f === 0 && chance(x >> 1, row, seed) > 0.8 ? 0.8 : 0);
  const own = (chance(n * 2 + k, row, seed + 1) - 0.5) * 1.5;
  const worn = Math.min(f, tall - 1 - f) + Math.min(in_, long - in_) < 2.5 ? -1 : 0;
  return (own + worn + (f === 1 ? 0.9 : f === tall - 1 ? -0.7 : 0) + (in_ < 2 ? 0.5 : in_ > long - 2 ? -0.5 : 0) + (cloud(x / 3.4, y / 2.4, seed + 2) > 0.74 ? -0.8 : 0) + (cloud(x / 9, y / 6, seed + 3) - 0.5) * 1.1) * much;
};
export function wall(p: Paint, x: number, y: number, w: number, h: number, stuff: Stuff = STONE, { mid = 3.1, tall = 18, wide = 54, seed = 1, damp = 0.45 } = {}): void {
  p.box(x, y, w, h, stuff, (_, __, ___, v) => mid + 0.3 - v * 0.6, { grain: ashlar(tall, wide, seed) });
  p.wear(x, y, w, h, -0.9, 30, seed + 5, damp);
}

/** A pointed arch: its middle, its foot, half its width, where it starts to lean in, and how much higher it goes. */
export interface Arch { x: number; base: number; half: number; spring: number; rise: number }
const radius = (a: Arch): number => (a.half ** 2 + a.rise ** 2) / (2 * a.half);
/** How far a point is outside the opening, and how far along the stones from the foot. */
export function around(a: Arch, X: number, Y: number): [out: number, along: number] {
  const d = Math.abs(X - a.x);
  if (Y >= a.spring) return [d - a.half, a.base - Y];
  const R = radius(a);
  const c = a.half - R;
  return [Math.hypot(d - c, Y - a.spring) - R, a.base - a.spring + Math.atan2(a.spring - Y, d - c) * R];
}
/** The opening, or the same a little bigger. */
export function opening(a: Arch, grow = 0, base = a.base): number[] {
  const [R, c] = [radius(a) + grow, a.half - radius(a)];
  const end = Math.acos(Math.max(-1, Math.min(1, -c / R)));
  const pts: number[] = [a.x - c - R, base];
  for (let k = 0; k <= 14; k++) { const q = (end * k) / 14; pts.push(a.x - c - Math.cos(q) * R, a.spring - Math.sin(q) * R); }
  for (let k = 14; k >= 0; k--) { const q = (end * k) / 14; pts.push(a.x + c + Math.cos(q) * R, a.spring - Math.sin(q) * R); }
  pts.push(a.x + c + R, base);
  return pts;
}
/** The stones around an opening, in as many steps as it deserves. Leaves the opening alone. */
export function archway(p: Paint, a: Arch, wide: number, stuff: Stuff = STONE, { mid = 4, steps = 2, stones = 7, seed = 1, sill = false, base = a.base } = {}): void {
  p.fill(opening(a, wide, base), stuff, (x, y) => {
    const [out, along] = around(a, (x + 0.5) / S, (y + 0.5) / S);
    const f = (out / wide) * steps;
    const k = Math.floor(f);
    const g = f - k;
    const side = (x / S - a.x) / (a.half + wide);
    const joint = Math.round(along * S + k * 3) % (stones * S);
    const own = (chance(Math.floor((along * S + k * 3) / (stones * S)) + (side > 0 ? 50 : 0), k, seed) - 0.5) * 1;
    // Each step is a roll with a hollow beside it.
    return mid + k * 0.35 + own + Math.sin(g * Math.PI * 1.5 + 0.4) * 1.3 - 0.4 - side * 0.5 * (y / S < a.spring ? 1 : 1.6) + (joint === 0 ? -1.5 : joint === 1 ? 0.5 : 0) + (cloud(x / 3, y / 3, seed) - 0.5);
  }, { ink: true, edge: 0.8, holes: (x, y) => around(a, (x + 0.5) / S, (y + 0.5) / S)[0] < 0 });
  if (sill) p.box(a.x - a.half - wide - 1, base - 1, (a.half + wide) * 2 + 2, 3, stuff, (_, __, u, v) => mid + 2 - v * 2.4 - u, { ink: true });
}
/** What's through a doorway: a passage that gets darker, with the far end a little lighter. */
export function passage(p: Paint, a: Arch, { far = '#3a2f86', lit = 1, steps = false } = {}): void {
  p.fill(opening(a), INK, (x, y, u, v) => 1.2 + Math.abs(u - 0.5) * 2.2 - v * 0.4 + ashlar(14, 40, 8, 0.6)(x, y));
  const b: Arch = { x: a.x, base: a.base - 2, half: a.half * 0.5, spring: a.spring + (a.base - a.spring) * 0.3, rise: a.rise * 0.55 };
  if (steps) {
    for (let k = 0; k < 7; k++) { const y = a.base - 4 - k * 5; if (y < a.spring + 2) break; const q = a.half - 1.5 - k * 0.9; p.box(a.x - q, y, q * 2, 5, STONE, (x, yy, u, v) => 3.7 - k * 0.42 - v * 2.4 - Math.abs(u - 0.4) + (cloud(x / 4, yy, k) - 0.5), { edge: 1 }); }
  } else {
    archway(p, b, 2, INK, { mid: 4, steps: 1 });
    p.fill(opening(b), [far, far], 0, { glows: true }).fill(opening(b), ['#1a1550', '#2a2270', '#3a3090', '#5448ac', '#7868c4', '#a894d8', '#d8c4e8', '#fff'], (x, y, u, v) => weave(0.8 + v * 2.6 * lit + (1 - Math.abs(u - 0.5) * 2) * 0.8, x, y), { glows: true });
    p.tone([a.x - b.half, a.base - 2, a.x + b.half, a.base - 2, a.x + a.half * 0.9, a.base, a.x - a.half * 0.9, a.base], 1.4);
  }
  p.fall(a.x - a.half, a.spring - a.rise, 3, a.base - a.spring + a.rise, -1, 0, true);
}
/** A pier: several shafts tied together, on a base, with leaves cut into the top. `x` is its middle. */
export function pier(p: Paint, x: number, top: number, base: number, w: number, stuff: Stuff = STONE, { mid = 3.8, seed = 1, shafts = 3, cap = 11 } = {}): void {
  const h = w / 2;
  p.fall(x + h, top + cap, 5, base - top - cap, -1.8, 0, true);
  p.box(x - h, top, w, base - top, stuff, (a, b, u) => {
    const g = (u * shafts) % 1;
    const drum = Math.round(b - top * S) % 46;
    return mid + 1 - u * 1.9 + Math.sin(g * Math.PI) * 1.9 - 1.3 - (g > 0.82 || g < 0.06 ? 1.2 : 0) + (drum === 0 ? -1.3 : drum === 1 ? 0.5 : 0) + (cloud(a / 3, b / 11, seed) - 0.5) * 1.2;
  }, { ink: true });
  // The base: rolls that spread, on a block.
  for (const [dy, more, tall] of [[13, 0.8, 2], [10.5, 1.8, 3], [7, 2.6, 3], [3.5, 3.6, 4]]) p.box(x - h - more, base - dy, w + more * 2, tall, stuff, (_, __, u, v) => mid + 1.8 - u * 2 - v * 2.2, { ink: true });
  // The capital.
  p.fill([x - h, top + cap, x - h - 1, top + cap * 0.5, x - h - 3.4, top + 3, x + h + 3.4, top + 3, x + h + 1, top + cap * 0.5, x + h, top + cap], stuff, (a, b, u, v) => mid + 1.4 - u * 1.8 - v * 0.6 + Math.sin(a * 0.9 + Math.sin(b * 0.5) * 1.4) * 1.1 * (v > 0.1 ? 1 : 0) + (Math.abs(v - 0.55) < 0.05 ? 0.9 : 0), { ink: true });
  p.box(x - h - 4, top, w + 8, 3, stuff, (_, __, u, v) => mid + 2.4 - u * 1.8 - v * 2, { ink: true }).box(x - h - 0.6, top + cap - 0.5, w + 1.2, 1.5, stuff, (_, __, u) => mid + 1.6 - u * 2, { ink: true });
}
/** Flagstones, going away. A little light always lies in them, as they have been walked on for nine hundred years. */
export function flags(p: Paint, w: number, ground: number, stuff: Stuff = FLAG, { mid = 3.1, seed = 3, shine = 1, to = w / 2, x = 0, lean = 0.2 } = {}): void {
  const edges = [0];
  for (let k = 0, tall = 3.4; edges[k] < 138 - ground; k++, tall *= 1.42) edges.push(edges[k] + tall);
  p.box(x, ground, w - x, 136 - ground, stuff, (a, b) => {
    const y = b / S - ground;
    let k = 0;
    while (k < edges.length - 2 && y >= edges[k + 1]) k++;
    const scale = 1 - lean + (y / (136 - ground)) * lean * 2;
    const long = 62;
    const at = (a - to * S) / scale + 9000 + chance(k, 1, seed) * long;
    const n = Math.floor(at / long);
    const in_ = at - n * long;
    const cut = long * (0.36 + chance(n, k, seed + 5) * 0.3);
    const side = in_ < cut ? 0 : 1;
    const from = side ? in_ - cut : in_;
    const d = b - Math.round((ground + edges[k]) * S);
    if (d <= 0 || from * scale < 1.2) return mid - 2.3;
    const own = (chance(n * 2 + side, k, seed + 1) - 0.5) * 2;
    const sheen = cloud(a / 7, b / 26, seed + 2) * 0.45 + cloud(a / 34, b / 5, seed + 7) * 0.55;
    return mid + own + (d === 1 ? 1 : 0) + (sheen > 0.64 ? 0.8 * shine : sheen < 0.3 ? -0.5 : 0) + (cloud(a / 4, b / 1.6, seed + 3) > 0.74 ? -0.8 : 0) + (from * scale < 2 ? 0.5 : 0);
  });
  p.fall(x, ground, w - x, 5, -1.7, 0).fall(x, 120, w - x, 16, 0, -1.1);
}
/** Light standing on its head in polished stone: a broken streak below whatever shines. */
export function reflect(p: Paint, x: number, y: number, w: number, h: number, stuff: Stuff, tone = 4.4): void {
  p.box(x - w, y, w * 2, h, stuff, (_, __, ___, v) => tone - v * 2.4, { glows: true, holes: (a, b) => { const u = Math.abs(a / S - x) / w; const v = (b / S - y) / h; return cloud(a / 7, b / 1.4, 6) < 0.44 + u * 0.4 + v * 0.3; } });
}

// ---- Wax and fire ----

const CORE = ['#8a2c30', '#d05a38', '#f49440', '#fcc85c', '#ffe88c', '#fff6c4', '#ffffff', '#ffffff'];
/** A flame that stands still, for the painting. */
export const flame = (p: Paint, x: number, y: number, s = 1, stuff: Stuff = CORE): Paint => p.fill([x, y - 7 * s, x + 1.2 * s, y - 4 * s, x + 1.9 * s, y - 1.8 * s, x + 1 * s, y, x - 1 * s, y, x - 1.9 * s, y - 1.8 * s, x - 1 * s, y - 4.2 * s], stuff, (_, __, u, v) => 2.6 + v * 3.6 + (1 - Math.abs(u - 0.5) * 2) * 1.4, { glows: true, soft: s > 1.5 });
/** A candle on its foot, so tall, with what has run down it. */
export function candle(p: Paint, x: number, foot: number, tall: number, w = 3, { lit = true, seed = Math.round(x), power = 0.5 } = {}): void {
  p.box(x - w / 2, foot - tall, w, tall, WAX, (a, b, u, v) => 5.8 - u * 2.4 - v * 1.1 + (cloud(a / 1.3, b / 9, seed) > 0.62 ? 0.9 : 0), { ink: true });
  p.oval(x, foot - tall, w / 2, 0.8, WAX, 6.4);
  for (const d of [-1, 1]) { const q = chance(d + 2, 1, seed); p.line([x + (d * w) / 2, foot - tall + 0.5, x + d * (w / 2 + 0.25), foot - tall + 2 + q * tall * 0.5], WAX, d < 0 ? 6 : 4.4, 1); }
  p.fill([x - w / 2 - 1, foot, x - w / 2, foot - 1.5, x + w / 2, foot - 1.5, x + w / 2 + 1.5, foot], WAX, 4.4, { ink: true });
  p.dot(x - 0.25, foot - tall - 1, STUFF.night, 0);
  if (lit) { flame(p, x, foot - tall - 0.5, w > 3 ? 1.1 : 0.8); p.lamp(x, foot - tall - 4, 36, '#ffb050', power, 1, 1.7).lamp(x, foot - tall - 4, 13, '#ffe0a0', power * 0.8, 1, 1); }
}
/** An iron arm out of a wall, with a candle in it. */
export function sconce(p: Paint, x: number, y: number, power = 0.6): void {
  p.oval(x, y + 9, 2.4, 3, LEAD, 4.4, { ink: true, edge: 1 }).line([x, y + 11, x - 3, y + 8, x - 2, y + 4, x, y + 2.5], LEAD, 5, 2, { soft: true }).line([x, y + 11, x + 3, y + 8, x + 2, y + 4, x, y + 2.5], LEAD, 3.4, 2, { soft: true });
  p.fill([x - 4, y, x + 4, y, x + 2.4, y + 2.6, x - 2.4, y + 2.6], BRONZE, (_, __, u) => 6 - u * 3, { ink: true });
  candle(p, x, y, 8, 3, { power });
  p.lamp(x, y - 10, 64, '#ff9c48', power * 0.7, 1, 1.5);
}
/** A flame that won't hold still. `s` is its size. */
export function flicker(l: Live, t: number, x: number, y: number, s = 1, color: readonly [string, string, string] = ['#ff9a3c', '#ffe08a', '#fffbe0']): void {
  const k = Math.round(x * 7 + y);
  const lean = (drift(t * 3.1, k) - 0.5) * 1.6 * s;
  const tall = (5.5 + drift(t * 5.3, k + 1) * 3) * s;
  for (let i = 0; i < tall; i += 0.5) {
    const v = i / tall;
    const w = Math.sin(Math.min(1, v * 1.5 + 0.22) * Math.PI) * 1.9 * s * (1 - v * 0.45);
    if (w < 0.25) continue;
    const c = x + lean * v * v;
    l.box(c - w, y - i, w * 2, 0.5, color[0], 0.9);
    if (w > 0.7) l.box(c - w * 0.6, y - i, w * 1.2, 0.5, color[1]);
    if (w > 1 && v < 0.5) l.box(c - w * 0.3, y - i, w * 0.6, 0.5, color[2]);
  }
  l.glow(x, y - 3 * s, 13 * s, color[0], 0.24 + 0.14 * drift(t * 4, k + 2));
}
/** Dust in the light, which comes down and is never any nearer the floor. */
export function motes(l: Live, t: number, x: number, y: number, w: number, h: number, n: number, color = '#ffe8c0', a = 0.7, down = 1): void {
  for (let i = 0; i < n; i++) {
    const v = (chance(i, 1, 14) + t * 0.018 * (0.5 + chance(i, 2, 14))) % 1;
    const b = down > 0 ? v : 1 - v;
    l.dot(x + chance(i, 3, 14) * w + Math.sin(t * 0.4 + i * 1.7) * 3, y + b * h, color, a * Math.sin(v * Math.PI) * (0.4 + 0.6 * drift(t * 0.9, i)));
  }
}

// ---- Leaves ----

/** Ivy, along a line, hanging as far as it likes. */
export function ivy(p: Paint, pts: readonly number[], hang: number, seed = 1, stuff: Stuff = MOSS, mid = 3.6, thick = 1): void {
  for (let i = 2; i < pts.length; i += 2) {
    const [x1, y1, x2, y2] = [pts[i - 2], pts[i - 1], pts[i], pts[i + 1]];
    const n = Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 2.6);
    for (let k = 0; k < n; k++) {
      const [x, y] = [x1 + ((x2 - x1) * k) / n, y1 + ((y2 - y1) * k) / n];
      const long = hang * chance(Math.round(x * 2), Math.round(y), seed) ** 1.6;
      for (let d = 0; d <= long; d += 1.9) for (let q = 0; q < thick; q++) {
        const r = chance(Math.round(x * 3 + q * 7), Math.round(d * 5), seed + 1);
        const [a, b] = [x + (r - 0.5) * 5 + Math.sin(d * 0.5 + x) * 0.8, y + d + chance(k, Math.round(d), seed + q) * 2];
        const t = mid + (r - 0.4) * 2.6 - (d / (hang + 1)) * 1.2;
        // A leaf is five dots, and a shadow.
        p.dot(a + 0.5, b + 1, stuff, t - 2).dot(a, b + 1, stuff, t - 2).dot(a - 0.5, b, stuff, t).dot(a, b, stuff, t + 0.8).dot(a + 0.5, b, stuff, t - 0.4).dot(a, b - 0.5, stuff, t + 1.3).dot(a, b + 0.5, stuff, t - 0.8);
      }
    }
  }
}
/** Something low and green along a line. */
export const bushes = (p: Paint, x: number, w: number, y: number, r: number, seed = 1, stuff: Stuff = MOSS, mid = 3): void => { for (let i = 0; i < w / r; i++) clump(p, x + (i + chance(i, 1, seed) * 0.8) * r, y - chance(i, 2, seed) * r * 0.5, r * (0.6 + chance(i, 3, seed) * 0.6), stuff, mid, seed + i); };

// ---- Glass and lead ----

/** Quarries of glass in a net of lead, each with its own idea of the light. */
export function leaded(p: Paint, pts: readonly number[], each: (i: number, j: number) => readonly string[], { size = 8, mid = 4, seed = 1, glows = true } = {}): void {
  const net = (x: number, y: number) => { const [a, b] = [x + y * 1.5, x - y * 1.5 + 3000]; return [Math.floor(a / (size * 2)), Math.floor(b / (size * 2)), ((a % (size * 2)) + size * 2) % (size * 2), b % (size * 2)]; };
  const used = new Map<readonly string[], ((x: number, y: number) => boolean)>();
  const X = pts.filter((_, i) => i % 2 === 0);
  const Y = pts.filter((_, i) => i % 2);
  for (let y = Math.min(...Y) * S; y < Math.max(...Y) * S; y += 2) for (let x = Math.min(...X) * S; x < Math.max(...X) * S; x += 2) { const [i, j] = net(x, y); const c = each(i, j); if (!used.has(c)) used.set(c, (a, b) => { const [q, r] = net(a, b); return each(q, r) !== c; }); }
  for (const [c, not] of used) p.fill(pts, c, (x, y) => { const [i, j, u, v] = net(x, y); return mid + (chance(i, j, seed) - 0.5) * 2 + (u < 4 && v > size ? 0.9 : 0) - (v < 4 ? 0.6 : 0); }, { glows, holes: not });
  p.fill(pts, LEAD, 1, { holes: (x, y) => { const [, , u, v] = net(x, y); return u >= 1.5 && v >= 1.5; } });
}
/** The rose window: seven panes around an eighth, in stone. Every pane is somebody's. */
export function rose(p: Paint, x: number, y: number, r: number, { mid = 4.2, stone = STONE as Stuff, glows = true, dim = 0 } = {}): void {
  p.oval(x, y, r, r, stone, (a, b) => {
    const [dx, dy] = [a / S - x, b / S - y];
    const d = Math.hypot(dx, dy) / r;
    const q = ((Math.atan2(dy, dx) / 6.2832 + 1) * 28) % 1;
    return 4.4 - (dx + dy) / r * 0.8 + Math.sin(d * 46) * 0.9 + (d > 0.84 && q < 0.08 ? -1.6 : 0) + (cloud(a / 3, b / 3, 2) - 0.5);
  }, { ink: true, edge: 1 });
  p.oval(x, y, r * 0.84, r * 0.84, LEAD, 1);
  for (let k = 0; k < 7; k++) {
    const q = (k / 7) * 6.2832 - 1.5708;
    const [c, s] = [Math.cos(q), Math.sin(q)];
    const at = (d: number, e: number) => [x + (c * d - s * e) * r, y + (s * d + c * e) * r];
    const petal = [...at(0.27, 0), ...at(0.4, -0.12), ...at(0.56, -0.185), ...at(0.7, -0.16), ...at(0.775, 0), ...at(0.7, 0.16), ...at(0.56, 0.185), ...at(0.4, 0.12)];
    p.fill(petal, stone, 5, { soft: true, ink: true });
    const in_ = [...at(0.31, 0), ...at(0.42, -0.085), ...at(0.56, -0.145), ...at(0.68, -0.125), ...at(0.735, 0), ...at(0.68, 0.125), ...at(0.56, 0.145), ...at(0.42, 0.085)];
    p.fill(in_, PANES[k], (a, b) => {
      const [dx, dy] = [a / S - x, b / S - y];
      const [f, e] = [(dx * c + dy * s) / r, (-dx * s + dy * c) / r];
      const [i, j] = [Math.floor(f * 11), Math.floor(e * 14 + 0.5)];
      const edge = Math.abs(f * 11 - i) < 0.16 || Math.abs(e * 14 + 0.5 - j) < 0.16;
      return edge && r > 12 ? 0 : mid - dim + (chance(i, j, k + 3) - 0.5) * 2.6 + (1 - f) * 1.2;
    }, { soft: true, glows });
    const [_a, _b] = at(0.62, 0); const m = q + 6.2832 / 14;
    if (r > 20) p.oval(x + Math.cos(m) * r * 0.66, y + Math.sin(m) * r * 0.66, r * 0.07, r * 0.07, stone, 5.4, { ink: true }).oval(x + Math.cos(m) * r * 0.66, y + Math.sin(m) * r * 0.66, r * 0.045, r * 0.045, PANES[(k + 3) % 7], 5 - dim, { glows });

  }
  p.oval(x, y, r * 0.235, r * 0.235, stone, 5, { ink: true }).oval(x, y, r * 0.18, r * 0.18, STUFF.lamp, (_, __, u, v) => 7 - dim - Math.hypot(u - 0.5, v - 0.5) * 4, { glows });
}
/** Shadows, which this place keeps in its corners for later. */
export const dusk = (p: Paint, w: number, much = 0.6, color = '#05030f'): Paint => p.wash(color, (x, y) => much * (Math.max(0, 1 - Math.min(x, w - x) / 64) * 0.8 + Math.max(0, (y - 114) / 36) + Math.max(0, (22 - y) / 36)));
