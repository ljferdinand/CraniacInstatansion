/** What a place is made of, and the scenery that several share. Everything in room units; grain in pixels, two to a unit. */
import { type Light } from '../../roto/figure.ts';
import type { Live } from '../live.ts';
import { type Paint, S, STUFF, type Stuff, chance, cloud } from '../paint.ts';

export type { Light };
export interface Layer {
  /** How far it slides as the camera moves: 1 with the floor, less for what's far away. */
  depth: number;
  /** Its painter gets the width it has to fill. */
  paint: (p: Paint, w: number) => void;
}
/** A lamp, as people feel it when they walk by. */
export interface Glow { x: number; y: number; r: number; color: string; power?: number }

export interface Art {
  layers: Layer[];
  light: Light;
  /** Lamps that fall on people. */
  lamps?: Glow[];
  /** Objects by id: how each looks in state 1 and up, painted where it stands. There's room for what sticks out of its box. */
  objects?: Record<string, (p: Paint, state: number) => void>;
  /** Whatever moves by itself, behind the people, and in front of everything. `t` is in seconds, x from the left of the room. */
  live?: (l: Live, t: number, states: Record<string, number>) => void;
  over?: (l: Live, t: number, states: Record<string, number>) => void;
  /** Nobody has a shadow behind a counter. */
  noShadows?: boolean;
  /** Paint for the night around it, for the sounds: see sound.ts. */
  air?: string;
}

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
/** Between two tones, the way skies are done: a weave that thins out evenly. */
export const weave = (v: number, x: number, y: number): number => Math.floor(v + (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16);
/** Rough clouds of several sizes, 0 to 1. */
export const haze = (x: number, y: number, seed: number): number => cloud(x, y, seed) * 0.55 + cloud(x * 2.1, y * 2.1, seed + 1) * 0.28 + cloud(x * 4.3, y * 4.3, seed + 2) * 0.17;

const HIGH = ['#060820', '#090d2c', '#0d1339', '#131a48', '#1a2158', '#232867', '#2f2f74', '#3d3580'];
const LOW = ['#3d3580', '#503a87', '#67408a', '#824a8a', '#a05885', '#c06c7e', '#dc8774', '#f2aa72'];
const CLOUD = ['#14143c', '#211c50', '#332560', '#4c306e', '#6e3f78', '#9a5480', '#c87280', '#f09c80'];

/** A night with a town's light somewhere under it. Fills the sky down to the given row, and below. */
export function sky(p: Paint, w: number, ground: number, { stars = 1, moon = null as [number, number, number] | null, clouds = 1 } = {}): void {
  const halo = (x: number, y: number) => { if (!moon) return 0; const d = Math.hypot(x / S - moon[0], y / S - moon[1]) / moon[2]; return d < 7 ? ((7 - d) / 7) ** 2 * 3.4 : 0; };
  const tone = (x: number, y: number) => { const v = y / S / ground; return v * 16.5 - 0.6 + halo(x, y) * (1 - v); };
  p.fill([0, 0, w, 0, w, 136, 0, 136], HIGH, (x, y) => Math.min(7, weave(Math.min(7.4, tone(x, y)), x, y)));
  p.fill([0, 0, w, 0, w, 136, 0, 136], LOW, (x, y) => Math.min(7, weave(Math.max(0, tone(x, y) - 7.5), x, y)), { holes: (x, y) => tone(x, y) < 7.5 });
  for (let i = 0; i < w * 0.55 * stars; i++) {
    const [x, y, big] = [Math.floor(chance(i, 1, 41) * w * S), Math.floor(chance(i, 2, 41) ** 1.5 * ground * 0.72 * S), chance(i, 3, 41)];
    if (halo(x, y) > 1.6) continue;
    const c = chance(i, 4, 41) > 0.7 ? '#ffd9b0' : chance(i, 4, 41) > 0.35 ? '#dfe4ff' : '#9fb0ff';
    p.px(x, y, c, big > 0.8 ? 6 : big > 0.45 ? 4 : 2, true);
    if (big > 0.955) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) p.px(x + a, y + b, c, 2, true);
  }
  if (moon) {
    const [mx, my, r] = moon;
    p.oval(mx, my, r, r, ['#a98a9a', '#c4a8a4', '#dcc4ac', '#eedcb8', '#f8eac8', '#fdf3d6', '#fffae6', '#ffffff'], (_x, _y, u, v) => {
      const [a, b] = [u * 2 - 1, v * 2 - 1];
      let n = 5.4 - Math.max(0, a * 0.8 + b * 0.9) * 2.2;
      for (const [cx, cy, s] of [[-0.35, -0.3, 0.3], [0.28, 0.1, 0.36], [-0.25, 0.42, 0.22], [0.45, -0.48, 0.17], [0.05, -0.62, 0.13], [0.1, 0.7, 0.14]]) { const d = Math.hypot(a - cx, b - cy) / s; if (d < 1) n -= 1.3; else if (d < 1.25 && a > cx) n += 0.7; }
      return n;
    }, { glows: true });
  }
  // Long clouds, lit from underneath.
  if (clouds) {
    const thick = (x: number, y: number) => { const v = y / S / ground; return haze(x / 74, y / 11 + 40, 17) + 0.16 * Math.sin(v * Math.PI * 1.1) - (v < 0.22 ? 0.25 : 0) - 0.7 + 0.04 * clouds; };
    p.fill([0, 8, w, 8, w, ground, 0, ground], CLOUD, (x, y) => {
      const v = y / S / ground;
      const lit = Math.max(0, thick(x, y) - thick(x, y + 3)) * 16 + Math.max(0, thick(x, y) - thick(x - 2, y - 2)) * (moon ? 6 : 0);
      return weave(Math.min(7, 0.4 + v * 4.6 + lit - thick(x, y) * 9), x, y);
    }, { holes: (x, y) => thick(x, y) < 0 || (thick(x, y) < 0.018 && ((x + y) & 1) === 0) });
  }
}

/** A line of hills, with a few lights on them. */
export function hills(p: Paint, w: number, ground: number, stuff: Stuff, height: number, seed: number, lights = 0): void {
  const top = (x: number) => ground - height * (0.55 + 0.45 * cloud(x / 64, 0, seed)) - cloud(x / 15, 0, seed + 3) * height * 0.14 - cloud(x / 2.2, 0, seed + 4) * 1.1;
  const pts: number[] = [0, 136];
  for (let x = 0; x <= w; x += 0.5) pts.push(x, Math.round(top(x) * 2) / 2);
  pts.push(w, 136);
  p.fill(pts, stuff, (x, y) => { const d = y / S - top(x / S); return (d < 0.9 ? 5 : d < 2.5 ? 4 : 3.2) - d / 14 + (cloud(x / 7, y / 2.5, seed) - 0.5) * 2; });
  for (let i = 0; i < lights; i++) {
    const x = Math.floor(chance(i, 5, seed) * w * S);
    const y = Math.floor((top(x / S) + 3 + chance(i, 6, seed) * height * 0.5) * S);
    p.px(x, y, chance(i, 7, seed) > 0.3 ? '#ffc56a' : '#ff8a70', 4 + Math.round(chance(i, 8, seed) * 2), true);
  }
}

/** One clump of leaves, lit from above. */
export function clump(p: Paint, x: number, y: number, r: number, stuff: Stuff, mid: number, seed: number, flat = 0.8): void {
  p.fill([x - r, y - r * flat, x + r, y - r * flat, x + r, y + r * flat, x - r, y + r * flat], stuff, (a, b, u, v) => {
    const [i, j] = [u * 2 - 1, v * 2 - 1];
    const leaf = chance(a >> 1, (b + (a >> 1 & 1)) >> 1, seed);
    return mid - i * 1 - j * 1.7 + (leaf - 0.5) * 1.9 + (((a + b * 2 + seed) % 5) === 0 ? 0.6 : 0);
  }, { holes: (a, b) => { const [i, j] = [(a / S - x) / r, (b / S - y) / (r * flat)]; return Math.hypot(i, j) > 0.7 + 0.42 * chance(Math.round(Math.atan2(j, i) * r * 0.9), 0, seed) - 0.1 * chance(a, b, seed); } });
}

/** Treetops, clump by clump, and the odd pine. */
export function trees(p: Paint, w: number, ground: number, height: number, stuff: Stuff, seed: number, { mid = 3, pines = 1, x = 0 } = {}): void {
  const top = (a: number) => ground - height * (0.45 + 0.4 * cloud(a / 23, 0, seed) + 0.16 * cloud(a / 7, 1, seed));
  const pts: number[] = [x, ground + 2];
  for (let a = x; a <= x + w; a += 1) pts.push(a, top(a) + 2);
  pts.push(x + w, ground + 2);
  for (let a = x + chance(seed, 1) * 40; pines && a < x + w; a += (34 + chance(Math.round(a), 2, seed) * 80) / pines) pine(p, a, ground, height * (1 + chance(Math.round(a), 3, seed) * 0.5), stuff, mid, seed + Math.round(a));
  p.fill(pts, stuff, 0.6);
  const size = Math.max(2.4, height * 0.17);
  for (let row = 0; row < 5; row++) for (let a = x - size; a < x + w + size; a += size * 1.15) {
    const n = Math.round(a * 7 + row * 91);
    const at = a + (chance(n, 1, seed) - 0.5) * size * 1.6;
    const y = top(at) + 1 + row * size * 0.95 + chance(n, 2, seed) * size;
    if (y < ground - size * 0.3) clump(p, at, y, size * (0.8 + chance(n, 3, seed) * 0.7), stuff, mid - row * 0.5 + (chance(n, 4, seed) - 0.5) * 1, seed + n);
  }
}
export function pine(p: Paint, x: number, ground: number, h: number, stuff: Stuff, mid: number, seed: number): void {
  p.box(x - 0.5, ground - h * 0.4, 1, h * 0.4, stuff, 1);
  const rows = Math.round(h * S);
  for (let j = 0; j < rows; j++) {
    const v = j / rows;
    const tier = (v * 9) % 1;
    const half = (0.5 + v * 0.95 * h * 0.24 * (0.45 + tier * 0.75)) * S;
    const y = Math.round((ground - h) * S) + j;
    for (let a = -Math.round(half * (0.8 + chance(j, 1, seed) * 0.4)); a <= half * (0.8 + chance(j, 2, seed) * 0.4); a++) p.px(Math.round(x * S) + a, y, stuff, mid + 0.8 - tier * 2.2 - (a / half) * 1 + (chance(a, j, seed) - 0.5) * 1.4);
  }
}

/** Chain link, and the posts that hold it up. */
export function fence(p: Paint, x1: number, x2: number, ground: number, tall = 15): void {
  p.box(x1, ground - tall, x2 - x1, tall, STUFF.steel, (x, y) => 2.6 + (chance(x >> 3, y >> 3, 5) > 0.7 ? 1 : 0), { holes: (x, y) => (x + y) % 7 !== 0 && (x - y + 7000) % 7 !== 0 });
  p.box(x1, ground - tall - 0.5, x2 - x1, 1.5, STUFF.steel, (_, y) => 5 - (y & 1) * 1.5 - (y % 3 === 0 ? 1 : 0));
  for (let x = x1 + 4; x < x2; x += 34) p.box(x - 0.5, ground - tall - 2, 2.5, tall + 2, STUFF.steel, (_, __, u) => 5.4 - u * 4, { ink: true }).box(x - 1, ground - tall - 2.5, 3.5, 1, STUFF.steel, 6, { ink: true });
}

/** Ground that was gravel once. Stones get bigger toward us. */
export function gravel(p: Paint, w: number, ground: number, stuff: Stuff = STUFF.dirt, seed = 9): void {
  p.box(0, ground, w, 136 - ground, stuff, (x, y, _, v) => 3.7 - Math.abs(v - 0.3) * 1.5 - (v < 0.05 ? 1 : 0) + (haze(x / (30 + v * 60), y / (5 + v * 12), seed) - 0.5) * 4.2);
  const n = Math.round(w * 2.6);
  for (let i = 0; i < n; i++) {
    const v = chance(i, 1, seed) ** 0.85;
    const x = Math.floor(chance(i, 2, seed) * w * S);
    const y = Math.floor((ground + 1 + v * (134 - ground)) * S);
    const big = v * (0.4 + chance(i, 3, seed) ** 3 * 1.2);
    const t = 4.5 + chance(i, 4, seed) * 1.4 - v * 0.4;
    if (big < 0.35) { p.px(x, y, stuff, chance(i, 5, seed) > 0.4 ? t : 1.6); continue; }
    const wide = 2 + Math.round(big * 3);
    for (let a = 0; a < wide; a++) { p.px(x + a, y, stuff, t + (a < wide / 2 ? 0.7 : 0)); p.px(x + a, y + 1, stuff, t - 1.5); if (big > 0.9 && a > 0 && a < wide - 1) p.px(x + a, y - 1, stuff, t + 1.2); p.px(x + a + (big > 0.6 ? 1 : 0), y + 2, stuff, 0.8); }
  }
}
/** Two lines that cars wore into the ground. */
export function rut(p: Paint, pts: readonly number[], wide: number, by = 1.2): void {
  const up = pts.map((v, i) => (i % 2 ? v - wide / 2 : v));
  const down: number[] = [];
  for (let i = pts.length - 2; i >= 0; i -= 2) down.push(pts[i], pts[i + 1] + wide / 2);
  p.tone([...up, ...down], (x, y, _, __) => -by * (0.6 + 0.8 * cloud(x / 40, y / 3, 77)) + (((x >> 1) + y) % 6 === 0 ? 0.7 : 0));
}

/** Tall grass along a fence or a wall. */
export function grass(p: Paint, x1: number, x2: number, y: number, tall: number, seed = 3, stuff: Stuff = STUFF.leaf, mid = 3): void {
  const n = Math.round((x2 - x1) * 1.5);
  for (let i = 0; i < n; i++) {
    const x = Math.floor((x1 + chance(i, 1, seed) * (x2 - x1)) * S);
    const h = Math.round(tall * S * (0.25 + 0.95 * chance(i, 2, seed) * (0.35 + 0.65 * cloud(x / 26, 1, seed))));
    const lean = (chance(i, 3, seed) - 0.5) * 0.8;
    const base = Math.round(y * S) + Math.floor(chance(i, 4, seed) * 3);
    const t = mid + (chance(i, 5, seed) - 0.5) * 1.6;
    for (let k = 0; k < h; k++) p.px(x + Math.round(lean * (k * k) / h), base - k, stuff, t - 1.4 + (k / h) * 2.6);
  }
}

/** A plank on a post that says where things are. */
export function signpost(p: Paint, x: number, y: number, words: string, ground: number, arrow: -1 | 0 | 1 = 0): void {
  const w = Math.max(20, words.length * 4.4 + 8);
  p.shadow(x + w / 2, ground, 10, 2, 2);
  p.box(x + w / 2 - 1.5, y + 3, 3, ground - y - 3, STUFF.wood, (a, b, u) => 4.5 - u * 3 + (chance(a, b >> 3, 2) - 0.5), { ink: true });
  const [l, r] = [x, x + w];
  const pts = arrow > 0 ? [l, y, r - 2, y, r + 4, y + 6, r - 2, y + 12, l, y + 12] : arrow < 0 ? [l + 2, y, r, y, r, y + 12, l + 2, y + 12, l - 4, y + 6] : [l, y, r, y, r, y + 12, l, y + 12];
  p.fill(pts, STUFF.cream, (a, b) => 4.2 + (cloud(a / 22, b / 1.5, 31) > 0.68 ? -1.1 : 0) - (Math.floor(b - y * S) === 12 ? 1.6 : 0), { edge: 1.3, ink: true });
  for (const [a, b] of [[l + 3, y + 2], [r - 3, y + 2], [l + 3, y + 10], [r - 3, y + 10]]) p.dot(a, b, STUFF.steel, 1);
  p.text(words, x + w / 2 + arrow * 0.5, y + 6, STUFF.brick, 0.6);
}
