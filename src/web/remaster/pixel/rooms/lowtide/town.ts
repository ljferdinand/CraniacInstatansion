/** What the places of Slack Harbor share: a cold sky with a light under it, mud that still has the sea in it, and boards that have been out in both. */
import { type Paint, S, STUFF, type Stuff, chance, cloud, measure } from '../../paint.ts';
import { type Live, drift } from '../../live.ts';
import { type Light, haze, weave } from '../art.ts';

// ---- The colors only this town comes in ----

export const MUD = ['#0b0c18', '#191624', '#2a2430', '#3f363c', '#5a4e4c', '#7a6c60', '#a89a80', '#dccfa8'];
export const POOL = ['#0a1630', '#102846', '#18405c', '#245c74', '#3a7e8a', '#62a69e', '#a0d0b4', '#eefad8'];
export const SEA = ['#070f2a', '#0b1b3e', '#122c56', '#1b446e', '#2a6484', '#4a8e9a', '#8cc4b4', '#e8f8dc'];
/** Boards that were painted once, by salt. */
export const DRIFT = ['#10101e', '#1f1d2c', '#34303e', '#4e484e', '#6c645e', '#8c8272', '#b2a68c', '#e0d6b4'];
export const PITCH = ['#0a0a16', '#151320', '#241e2a', '#382c34', '#50403e', '#6e5a4c', '#96805e', '#c8b080'];
export const WEED = ['#071418', '#0c2222', '#14362a', '#225030', '#3a6e38', '#5e9044', '#94b85c', '#d4e48c'];
export const ROPE = ['#2c1c26', '#4c3230', '#73503e', '#9c7450', '#c09a66', '#dcbc84', '#f0dcaa', '#fff6d8'];
export const BRASS = STUFF.gold;
export const IRON = ['#08090f', '#11141e', '#1c2230', '#2c3444', '#40495a', '#5a6474', '#808b96', '#b8c2c4'];
export const SHELL = ['#3a3048', '#5e5066', '#877684', '#ae9c9e', '#d0beb2', '#eadcc6', '#faf2de', '#ffffff'];
export const WHITEWASH = ['#1e2440', '#343e5c', '#525e78', '#788693', '#a0acb0', '#c6cec6', '#e6e8d8', '#fffff0'];
export const BARN = ['#1c0818', '#340f20', '#541a28', '#782a30', '#9c4038', '#bc5c46', '#dc8660', '#f8c090'];
export const SEAGREEN = ['#07161e', '#0d262c', '#153c3c', '#20584c', '#34785e', '#549a72', '#8cc08c', '#d2e8b0'];
export const DUSK = ['#100a26', '#1c133c', '#2e2056', '#443270', '#5e4a8a', '#7f6aa6', '#aa98c4', '#dcd0e6'];
export const NAVY = ['#070a1e', '#0c1230', '#141e48', '#1f2f62', '#30487e', '#4c6a9a', '#7c9aba', '#bcd4dc'];
export const ICE = ['#16284a', '#254668', '#3c6c88', '#5c94a4', '#86bcbc', '#b4dcd0', '#e0f6e6', '#ffffff'];
export const PAPER = ['#3c3040', '#665452', '#927c68', '#bca482', '#dcc8a0', '#f0e2c0', '#fbf4de', '#ffffff'];

/** How people look out of doors here: a moon behind them, and the town in front. */
export const OUT: Light = { tint: '#cfe0e6', shade: '#6e84ba', rim: '#d8f4e4', from: 1, ground: 0.5 };

// ---- The sky ----

const HIGH = ['#04071a', '#071024', '#0b1a33', '#102642', '#163551', '#1d4660', '#27596d', '#346e7a'];
const LOW = ['#346e7a', '#488486', '#629a90', '#82b09a', '#a6c4a2', '#c8d4ac', '#e4e0b8', '#f6eac8'];
const BANK = ['#0c1a34', '#132a48', '#1d3e5c', '#2c566e', '#44727e', '#66928e', '#96b49e', '#d0d8b4'];
/** An evening with the sea's own color in it, and nothing under that to explain it. */
export function harborSky(p: Paint, w: number, ground: number, { stars = 1, moon = null as readonly [number, number] | null, glow = 1, fog = 1, seed = 17 } = {}): void {
  const halo = (x: number, y: number) => (moon ? Math.exp(-Math.hypot(x / S - moon[0], (y / S - moon[1]) * 1.15) / 30) * 5.4 : 0);
  const tone = (x: number, y: number) => { const v = y / S / ground; return v ** 1.35 * (8.4 + glow * 4.2) + halo(x, y) * (1 - v * 0.7); };
  p.box(0, 0, w, ground, HIGH, (x, y) => weave(Math.min(7.4, tone(x, y)), x, y), { glows: true });
  p.box(0, 0, w, ground, LOW, (x, y) => weave(Math.max(0, Math.min(7.4, tone(x, y) - 7.5)), x, y), { glows: true, holes: (x, y) => tone(x, y) < 7.5 });
  for (let i = 0; i < w * 0.5 * stars; i++) {
    const [x, y, big] = [Math.floor(chance(i, 1, 51) * w * S), Math.floor(chance(i, 2, 51) ** 1.4 * ground * 0.62 * S), chance(i, 3, 51)];
    if (halo(x, y) > 1.8) continue;
    const c = chance(i, 4, 51) > 0.6 ? '#f4ecd0' : '#a8d4dc';
    p.px(x, y, c, big > 0.8 ? 6 : big > 0.45 ? 4 : 2, true);
    if (big > 0.965) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) p.px(x + a, y + b, c, 2, true);
  }
  // Fog, in long banks, with the light on top of it.
  const thick = (x: number, y: number) => { const v = y / S / ground; return haze(x / 96, y / 9 + 20, seed) + 0.13 * v - (v < 0.3 ? 0.2 * (0.3 - v) / 0.3 : 0) - 0.67 + 0.045 * fog; };
  p.box(0, 4, w, ground - 4, BANK, (x, y) => {
    const v = y / S / ground;
    const t = thick(x, y);
    return weave(Math.min(7, 0.3 + v * 4.3 + halo(x, y) * 0.55 + Math.max(0, t - thick(x, y - 3)) * 20 - t * 5), x, y);
  }, { glows: true, holes: (x, y) => { const t = thick(x, y); return t < 0 || (t < 0.02 && ((x + y) & 1) === 0); } });
}
/** The moon. It's the only thing that came back when it said it would. */
export function moonOn(p: Paint, x: number, y: number, r: number): void {
  p.oval(x, y, r, r, ['#8f9a9a', '#aeb4a6', '#c8c8b0', '#dedabc', '#eeeaca', '#f8f6da', '#fffeec', '#ffffff'], (a, b, u, v) => {
    const [i, j] = [u * 2 - 1, v * 2 - 1];
    let n = 5.8 - Math.max(0, i * 0.7 + j * 0.9) * 1.9 - (Math.hypot(i, j) > 0.86 ? 0.8 : 0);
    for (const [cx, cy, s] of [[-0.35, -0.26, 0.32], [0.26, 0.14, 0.38], [-0.28, 0.46, 0.22], [0.46, -0.44, 0.18], [0.04, -0.62, 0.14], [0.12, 0.72, 0.15]]) { const d = Math.hypot(i - cx, j - cy) / s; if (d < 1) n -= 1.5; else if (d < 1.28 && i > cx) n += 0.8; }
    return n + (cloud(a / 3, b / 3, 5) - 0.5) * 0.9;
  }, { glows: true });
}

// ---- Where the sea was, and where it is ----

/** Mud, from the horizon down to us: ridged by the last of it going out, with pools that still have the sky in them. */
export function mudflats(p: Paint, w: number, top: number, bottom: number, { moon = -999, seed = 3, wet = 1, far = 0 } = {}): void {
  const deep = (y: number) => far + (1 - far) * Math.max(0, Math.min(1, (y / S - top) / (bottom - top)));
  const lie = (x: number, y: number) => { const d = deep(y); const s = 0.12 + d; return haze((x - w) / (64 * s + 10) + 9, Math.log(d + 0.07) * 7.5, seed); };
  const path = (x: number, y: number) => { const d = deep(y); return Math.exp(-(((x / S - moon) / (7 + d * 32)) ** 2)); };
  p.box(0, top, w, bottom - top, MUD, (x, y) => {
    const d = deep(y);
    const s = 0.12 + d;
    const ridge = Math.sin(((y / S - top) * 5.6) / (0.55 + d * 2.1) + cloud(x / (36 * s + 5), y / 10, seed + 3) * 9);
    const t = lie(x, y);
    return 3.5 - d * 0.5 + ridge * 0.72 + path(x, y) * 1.8 + (t > 0.55 && t <= 0.585 ? 1.2 : 0) + (cloud(x / (4 + d * 9), y / (1.2 + d * 3), seed + 5) - 0.5) * 2 + (chance(x, y, seed) > 0.97 ? 1.2 : 0) - (y / S - top < 1 ? 1.5 : 0);
  });
  p.box(0, top, w, bottom - top, POOL, (x, y) => {
    const d = deep(y);
    const t = lie(x, y);
    const edge = t < 0.58 + 0.01 / (d + 0.2);
    return edge ? 1 : 4 - d * 1.5 + path(x, y) * 3.6 + (cloud(x / (14 + d * 40), y / 1.6, seed + 8) > 0.63 ? 1.3 : 0) - (t - 0.56) * 6;
  }, { glows: true, holes: (x, y) => lie(x, y) < 0.6 - 0.02 * wet });
}
/** The sea, or as much of it as has come back. `state` is how far down it reaches. */
export function water(p: Paint, w: number, top: number, bottom: number, { moon = -999, end = 100 } = {}): void {
  p.box(0, top, w, bottom - top, SEA, (x, y) => {
    const d = (y / S - top) / (end - top);
    const s = 1 + d * 5;
    const wave = Math.sin(y / (0.9 + d * 1.5) + cloud(x / (20 * s), y / (3 * s), 4) * 11);
    const lit = Math.exp(-(((x / S - moon) / (6 + d * 24)) ** 2));
    const crest = cloud(x / (9 * s), y / (0.8 + d * 1.6), 9);
    return 4.6 - d * 2.6 + wave * 0.55 + (crest > 0.68 ? 1.6 : 0) + lit * (crest > 0.5 ? 3.4 : 0.9);
  }, { glows: true });
  // Where it has got to: foam, and a wet edge.
  if (bottom < end) p.box(0, bottom - 1, w, 2, ['#8cc4b4', '#d4f0dc', '#ffffff'], (x) => 4 + cloud(x / 9, 1, 3) * 3, { glows: true, holes: (x, y) => cloud(x / 13, 3, 6) * 4 < Math.abs(y - bottom * S + 0.5) - 0.3 });
}
/** Light on water, which never does the same thing twice. */
export function glitter(l: Live, t: number, x: number, w: number, top: number, bottom: number, n: number, moon = -999): void {
  for (let i = 0; i < n; i++) {
    const v = chance(i, 1, 6);
    const y = top + v * (bottom - top);
    const near = i % 2 && moon > -900;
    const a = near ? moon + (chance(i, 2, 6) - 0.5) * (14 + v * 50) : x + chance(i, 2, 6) * w;
    const on = Math.sin(t * (0.7 + chance(i, 3, 6)) + i * 2.4);
    if (on > 0.35) l.box(a + Math.sin(t * 0.5 + i) * 2, y, 1 + v * 4, 0.5, near ? '#fbfce0' : '#8cd0c4', (on - 0.35) * 1.3);
  }
}
/** Fog going by, in no hurry. */
export function fog(l: Live, t: number, w: number, y: number, h: number, a = 0.2, name = 'a', color = ['#7ea4a8', '#a4c2b8', '#c8d8c4']): void {
  for (const [k, speed] of [[0, 3], [1, 5]]) {
    const wide = 300;
    const at = ((t * speed + k * 130) % (w + wide)) - wide;
    l.put(`lt fog ${name} ${k}`, 0, 0, wide, h, (p) => p.box(0, 0, wide, h, color, (x, yy, _, v) => 5 - v * 4 + (cloud(x / 30, yy / 4, k) - 0.5) * 3, { glows: true, holes: (x, yy) => {
      const u = x / (wide * S);
      const v = yy / (h * S);
      const d = haze(x / 60, yy / 9 + k * 30, 12) * Math.sin(u * Math.PI) * Math.sin(v * Math.PI);
      return d < 0.3 + (((x + yy) & 1) ? 0.06 : 0);
    } }), { dx: at, dy: y + k * h * 0.4, a });
  }
}

// ---- Carpentry ----

const grained = (seed: number) => (x: number, y: number) => { const g = cloud(x / 30, y / 1.5, seed); return g > 0.66 ? -0.8 : g < 0.27 ? 0.6 : 0; };
/** Clapboards. What paint there is has started to leave. */
export function clapboard(p: Paint, x: number, y: number, w: number, h: number, stuff: Stuff, { mid = 3.9, row = 9, peel = 0.5, seed = 1, under = DRIFT as Stuff } = {}): void {
  const lap = (b: number) => { const f = ((b % row) + row) % row; return f === 0 ? -2 : f === 1 ? 1.1 : f === row - 1 ? -0.9 : 0; };
  const own = (a: number, b: number) => { const r = Math.floor(b / row); const long = 90 + chance(r, 1, seed) * 90; const n = Math.floor((a + chance(r, 2, seed) * 200) / long); return (chance(n, r, seed + 2) - 0.5) * 0.9 + (Math.floor(a + chance(r, 2, seed) * 200) % Math.round(long) === 0 ? -1.4 : 0); };
  p.box(x, y, w, h, stuff, (a, b, u, v) => mid + 0.4 - u * 0.5 - v * 0.9 + lap(b) + own(a, b), { grain: grained(seed + 3) });
  // Bare wood, along the grain and under the laps.
  p.box(x, y, w, h, under, (a, b) => mid - 0.3 + lap(b) + grained(seed + 9)(a, b), { holes: (a, b) => cloud(a / 15, b / 3.2, seed + 5) * 0.62 + cloud(a / 46, b / 40, seed + 6) * 0.38 < 0.72 - peel * 0.13 });
  for (let i = 0; i < (w * h) / 420; i++) { const a = x + chance(i, 1, seed + 7) * w; const b = y + chance(i, 2, seed + 7) * h * 0.7; p.fall(a, b, 0.5 + chance(i, 3, seed + 7) * 1.5, 6 + chance(i, 4, seed + 7) * 18, -1, 0); }
}
/** Posts and trim: one straight piece of wood, lit from the left. */
export const post = (p: Paint, x: number, y: number, w: number, h: number, stuff: Stuff = DRIFT, mid = 4.4): Paint => p.box(x, y, w, h, stuff, (_, __, u) => mid + 1 - u * 2.6, { ink: true, grain: (a, b) => { const g = cloud(a / 1.6, b / 26, x); return g > 0.64 ? -0.9 : g < 0.28 ? 0.6 : 0; } });
/** A board with words on it, and a nail in each corner. */
export function notice(p: Paint, x: number, y: number, w: number, h: number, stuff: Stuff = PAPER, mid = 5.2, nails = true): Paint {
  p.tone([x + 1.5, y + h, x + w + 1.5, y + h, x + w + 1.5, y + 2, x + w, y + 2, x + w, y + h + 1.5, x + 1.5, y + h + 1.5], -1.4);
  p.box(x, y, w, h, stuff, (_, __, u, v) => mid - u * 0.7 - v * 0.7, { ink: true, edge: 1.3, grain: (a, b) => (cloud(a / 26, b / 1.5, Math.round(x)) > 0.68 ? -1 : cloud(a / 11, b / 9, 7) > 0.72 ? -0.7 : 0) });
  if (nails) for (const a of [x + 1.5, x + w - 2]) for (const b of [y + 1.5, y + h - 2]) p.dot(a, b, IRON, 1).dot(a, b - 0.5, IRON, 6);
  return p;
}
/** A notice on a post that points the way. */
export function wayTo(p: Paint, x: number, y: number, words: string, ground: number, arrow: -1 | 1): void {
  const w = measure(words, 'big') / 2 + 11;
  const c = x + w / 2;
  p.shadow(c, ground, 9, 2, 2);
  post(p, c - 2, y + 4, 4, ground - y - 4, DRIFT, 4.2);
  const pts = arrow > 0 ? [x, y, x + w, y, x + w + 6, y + 7, x + w, y + 14, x, y + 14, x + 2, y + 7] : [x, y, x + w, y, x + w - 2, y + 7, x + w, y + 14, x, y + 14, x - 6, y + 7];
  p.tone(pts.map((v, i) => v + (i % 2 ? 2 : 1.5)), -1.2);
  p.fill(pts, PAPER, (_, __, u, v) => 5 - u * 0.6 - v * 0.8, { ink: true, edge: 1.4, grain: grained(Math.round(x)) }).text(words, c + 0.5, y + 7.25, NAVY, 1, { font: 'big' });
  p.dot(x + 4, y + 2, IRON, 1).dot(x + w - 4, y + 2, IRON, 1).dot(x + 4, y + 11.5, IRON, 1).dot(x + w - 4, y + 11.5, IRON, 1);
}

/** A door with a porthole in it, 40 wide and 72 high, as every door in town has. */
export function door(p: Paint, x: number, stuff: Stuff, { base = 104, frame = WHITEWASH as Stuff, lit = true, mid = 3.9, seed = Math.round(x) } = {}): void {
  const y = base - 72;
  const g = (a: number, b: number) => { const n = cloud(a / 2.2, b / 32, seed); return n > 0.66 ? -0.8 : n < 0.28 ? 0.5 : 0; };
  p.fall(x + 40, y + 3, 4, base - y - 3, -1.3, -1.1, true);
  p.box(x, y, 40, 72, frame, (_, __, u, v) => mid + 0.7 - u * 0.8 - v * 0.6, { ink: true, edge: 1, grain: (a, b) => g(a, b) + (Math.min(a - x * S, (x + 40) * S - 1 - a) === 4 ? -1.2 : 0) });
  p.box(x - 1.5, y - 2.5, 43, 4, frame, (_, __, u, v) => mid + 1.5 - v * 1.5 - u * 0.5, { ink: true, edge: 1 });
  p.box(x + 4, y + 4, 32, 68, STUFF.night, 0.8).box(x + 5, y + 5, 30, 67, stuff, (a, _, u, v) => mid + 0.5 - u * 0.9 - v * 0.7 + (a % 15 === 0 ? -1.4 : a % 15 === 1 ? 0.7 : 0), { edge: 1.3, grain: g });
  // Glass, in brass, with somebody home behind it.
  const [cx, cy] = [x + 20, y + 20];
  p.tone([cx - 9, cy + 9, cx + 11, cy + 9, cx + 9, cy + 13, cx - 6, cy + 13], -1).oval(cx, cy, 10, 10, BRASS, (a, b) => 4.3 - ((a / S - cx) + (b / S - cy)) * 0.16, { ink: true, edge: 1 }).oval(cx, cy, 7.4, 7.4, lit ? STUFF.lamp : STUFF.glass, (a, b, u, v) => (lit ? 5.8 - Math.hypot(u - 0.5, v - 0.6) * 3.4 : 1.6 + v * 1.6 + ((a + b) % 26 < 5 ? 1.8 : 0)), { glows: lit, ink: true });
  p.box(cx - 0.5, cy - 7, 1, 14, BRASS, 2).box(cx - 7, cy - 0.5, 14, 1, BRASS, 2); for (let k = 0; k < 8; k++) p.dot(cx + Math.cos(k * 0.785 + 0.39) * 8.8 - 0.25, cy + Math.sin(k * 0.785 + 0.39) * 8.8 - 0.25, BRASS, 7);
  p.box(x + 9, y + 38, 22, 27, stuff, mid - 1.7).box(x + 9.5, y + 38.5, 21, 26, stuff, (_, __, u, v) => mid + 0.1 - u * 0.5 - v * 0.5, { edge: -1.4, grain: g }).box(x + 12, y + 41, 16, 21, stuff, (_, __, u, v) => mid + 0.7 - u * 0.6 - v * 0.5, { edge: 1.3, grain: g });
  p.box(x + 30, y + 33, 3, 7, BRASS, (_, __, u) => 4.6 - u * 1.4, { ink: true, edge: 1 }).ball(x + 31.5, y + 35.4, 1.7, 1.7, BRASS, { ink: true }, 4.8);
  p.box(x + 2, base - 1.5, 36, 2, frame, (_, __, u) => 5 - Math.abs(u - 0.5) * 2, { ink: true }).tone([x, base + 0.5, x + 40, base + 0.5, x + 43, base + 3, x + 2, base + 3], -1.2);
  if (lit) p.lamp(cx, cy, 20, '#ffc060', 0.5, 1, 1);
}

/** Planks that run across, wider the nearer they are. Salt has been at them. */
export function decking(p: Paint, w: number, ground: number, stuff: Stuff = DRIFT, { seed = 3, mid = 3.8, gaps = 1, first = 3.6 } = {}): void {
  const edges = [0];
  for (let k = 0, tall = first; edges[k] < 138 - ground; k++, tall *= 1.22) edges.push(edges[k] + tall);
  p.box(0, ground, w, 136 - ground, stuff, (x, y) => {
    let k = 0;
    while (k < edges.length - 2 && y / S - ground >= edges[k + 1]) k++;
    const long = 150 + k * 30;
    const at = x + chance(k, 1, seed) * long;
    const n = Math.floor(at / long);
    const d = Math.round(y - (ground + edges[k]) * S);
    const cut = ((at % long) + long) % long;
    if (d <= 0) return mid - 3 * gaps;
    if (d === 1 && gaps > 0.9 && k > 2) return mid - 2.4;
    if (cut < 1.5) return mid - 2.4;
    const g = cloud(x / (22 + k * 6) + k * 5, y / (1 + k * 0.28), seed + 2);
    const nail = (d === 4 + (k >> 1) || d === 7 + k * 2) && ((cut < 7 && cut >= 5) || (cut > long - 6 && cut <= long - 4));
    const knot = Math.hypot((cut - long * chance(k, n, seed + 6)) / 3.4, d - 6 - k) < 1.7 && chance(n, k, seed + 7) > 0.5;
    return mid + (chance(k, n, seed + 1) - 0.5) * 1.3 + (d === 2 ? 1 : 0) + (g > 0.64 ? -1 : g < 0.28 ? 0.8 : 0) + (nail ? -2 : 0) + (knot ? -1.6 : 0);
  });
  p.fall(0, ground, w, 6, -1.6, 0).fall(0, 122, w, 14, 0, -1);
}

/** Cobbles, laid by people who expected carts. */
export function cobbles(p: Paint, w: number, ground: number, stuff: Stuff, seed = 5, mid = 3.6): void {
  p.box(0, ground, w, 136 - ground, stuff, mid - 2.4);
  for (let y = ground + 0.5, r = 0; y < 137; r++) {
    const tall = 2.4 + r * 0.72;
    const wide = tall * 2.5;
    for (let x = -chance(r, 1, seed) * wide; x < w; ) {
      const own = wide * (0.72 + chance(Math.round(x * 3), r, seed) * 0.6);
      const t = mid + (chance(Math.round(x * 3), r, seed + 1) - 0.5) * 1.7;
      const c = tall * 0.24;
      p.fill([x + c, y, x + own - c - 0.5, y, x + own - 0.5, y + c, x + own - 0.5, y + tall - c - 0.5, x + own - c - 0.5, y + tall - 0.5, x + c, y + tall - 0.5, x, y + tall - c - 0.5, x, y + c], stuff, (a, b, u, v) => t + 0.7 - v * 1.4 - u * 0.3 + (chance(a, b, seed) > 0.93 ? -0.8 : 0), { edge: 0.8 });
      x += own;
    }
    y += tall;
  }
  p.fall(0, ground, w, 7, -1.7, 0).fall(0, 124, w, 12, 0, -0.9);
}

// ---- Under a roof ----

export interface Cabin { paint: Stuff; low?: Stuff; rail?: Stuff; mid?: number; top?: number; ground?: number; seed?: number; beam?: Stuff }
/** A room built by people who build boats: upright boards, a rail, and heavier boards below it. */
export function cabin(p: Paint, w: number, { paint, low = paint, rail = BRASS, mid = 3.6, top = 72, ground = 100, seed = 1, beam = PITCH }: Cabin): void {
  const wide = 32;
  const plank = (q: number) => (x: number, y: number) => {
    const n = Math.floor(x / q);
    const f = x % q;
    const g = cloud(x / 2 + n * 5, y / 40, seed + 1);
    return (f === 0 ? -2 : f === 1 ? 1 : f === q - 1 ? -0.7 : 0) + (chance(n, 1, seed) - 0.5) * 0.8 + (g > 0.66 ? -0.7 : g < 0.28 ? 0.5 : 0);
  };
  p.box(0, 0, w, top, paint, (_, __, ___, v) => mid + 0.2 - v * 0.5, { grain: plank(wide) }).wear(0, 0, w, top, -0.9, 32, seed + 3, 0.42).wear(0, 0, w, top, 0.5, 26, seed + 7, 0.3);
  // Where the damp got in, and how high it came, once.
  for (let i = 0; i < w / 44; i++) { const x = chance(i, 1, seed + 4) * w; p.fall(x, 8, 1 + chance(i, 2, seed + 4) * 4, 12 + chance(i, 3, seed + 4) * 36, -1, 0); }
  p.box(0, top, w, ground - top, low, (_, __, ___, v) => mid - 0.5 - v * 0.5, { grain: plank(20) }).wear(0, top, w, ground - top, -0.9, 24, seed + 5, 0.45);
  p.box(0, top - 1, w, 3, rail, (x, _, __, v) => mid + 2 - v * 3.2 + (cloud(x / 20, 1, seed) > 0.66 ? 0.8 : 0), { ink: true }).fall(0, top + 2, w, 3.5, -1.6, 0);
  p.box(0, ground - 4, w, 4, low, (_, __, ___, v) => mid + 0.8 - v * 2, { ink: true }).box(0, ground - 1, w, 1, low, 0.8);
  // A beam, with the bolts showing.
  p.box(0, 0, w, 6.5, beam, (_, __, ___, v) => 4.4 - v * 2.4, { ink: true, grain: grained(seed + 8) }).fall(0, 6.5, w, 9, -2, 0);
  for (let x = 10; x < w; x += 40) p.oval(x, 3.2, 1.4, 1.4, IRON, (_, __, u, v) => 5.6 - (u + v) * 1.8, { ink: true });
}
/** What's outside, seen through a ship's window. */
export function porthole(p: Paint, x: number, y: number, r: number, metal: Stuff = BRASS): void {
  p.tone([x - r, y + r * 0.6, x + r + 2, y + r * 0.6, x + r, y + r + 3, x - r + 4, y + r + 3], -1.3).oval(x, y, r, r, metal, (a, b) => 4.4 - ((a / S - x) + (b / S - y)) * (1.6 / r), { ink: true, edge: 1.3 });
  const q = r * 0.76;
  p.oval(x, y, q, q, HIGH, (a, b, _, v) => weave(0.6 + v * 6, a, b), { glows: true, ink: true });
  const inside = (a: number, b: number) => Math.hypot(a / S - x, b / S - y) < q - 0.4;
  p.box(x - q, y + q * 0.25, q * 2, q * 0.75, MUD, (a, b) => 3.6 + (cloud(a / 9, b / 1.6, 3) - 0.5) * 3, { glows: true, holes: (a, b) => !inside(a, b) }).box(x - q, y + q * 0.25, q * 2, 0.5, POOL, 6, { glows: true, holes: (a, b) => !inside(a, b) });
  for (const [a, b] of [[-0.4, -0.5], [0.3, -0.62], [0.1, -0.2], [0.55, -0.1], [-0.62, -0.05]]) p.dot(x + a * q, y + b * q, '#dfeede', 6, true);
  p.line([x - q * 0.62, y - q * 0.1, x - q * 0.1, y - q * 0.66], ICE, 5.4, 2, { glows: true }).line([x - q * 0.4, y + q * 0.14, x + q * 0.12, y - q * 0.4], ICE, 4, 1, { glows: true });
  for (let k = 0; k < 8; k++) { const a = k * 0.785 + 0.39; p.dot(x + Math.cos(a) * r * 0.88 - 0.25, y + Math.sin(a) * r * 0.88 - 0.25, metal, 7); }
}
/** A ship's lamp, hanging from the beam. `y` is the middle of the light. */
export function hangingLamp(p: Paint, x: number, y: number, power = 0.75, color = '#ffc068', floor = 116): void {
  p.line([x, 6, x, y - 9], IRON, 4, 2).fill([x - 3, y - 7, x - 1.5, y - 10, x + 1.5, y - 10, x + 3, y - 7], IRON, (_, __, u) => 5.6 - u * 3, { ink: true });
  p.fill([x - 11, y - 1.5, x - 7.5, y - 5.6, x - 3, y - 7.4, x + 3, y - 7.4, x + 7.5, y - 5.6, x + 11, y - 1.5], SEAGREEN, (_, __, u, v) => 5.6 - u * 2.6 - v * 0.6, { ink: true, edge: 1.2 }).oval(x, y - 1.3, 10.4, 1.7, STUFF.lamp, (_, __, u) => 6.4 - Math.abs(u - 0.5) * 3, { glows: true }).ball(x, y + 0.4, 2.8, 2.6, STUFF.lamp, { glows: true }, 6);
  p.lamp(x, y, 110, color, power, 1, 1.9).lamp(x, y, 36, '#ffe8b0', power * 0.5, 1, 1).lamp(x, floor, 110, color, power * 0.65, 0.3, 1.3);
}
export const swing = (l: Live, t: number, x: number, y: number, color = '#ffc868'): void => void l.glow(x, y, 34, color, 0.16 + 0.05 * drift(t * 4, Math.round(x)));
/** Shadows gather in the corners. */
export const corners = (p: Paint, w: number, much = 0.5, color = '#040a1c'): Paint => p.wash(color, (x, y) => much * Math.max(0, Math.max(0, 1 - Math.min(x, w - x) / 60) * 0.75 + Math.max(0, (y - 112) / 40) + Math.max(0, (20 - y) / 44)));

// ---- What it left ----

/** Weed, hanging or lying: a clump of ribbons from a point. */
export function weed(p: Paint, x: number, y: number, n: number, long: number, seed = 1, down = 1, stuff: Stuff = WEED): void {
  for (let i = 0; i < n; i++) {
    const a = x + (chance(i, 1, seed) - 0.5) * n * 0.9;
    const h = long * (0.4 + chance(i, 2, seed) * 0.7);
    const pts: number[] = [];
    for (let k = 0; k <= 5; k++) pts.push(a + Math.sin(k * 1.3 + i * 2) * 1.1 + (down < 0 ? (chance(i, 3, seed) - 0.5) * k * 1.4 : 0), y + (down * h * k) / 5);
    p.line(pts, stuff, 2.2 + chance(i, 4, seed) * 3.4, 1 + (i & 1), { soft: true });
  }
}
export function barnacles(p: Paint, x: number, y: number, w: number, h: number, n: number, seed = 1): void {
  for (let i = 0; i < n; i++) { const [a, b, r] = [x + chance(i, 1, seed) * w, y + chance(i, 2, seed) * h, 0.7 + chance(i, 3, seed) * 0.9]; p.oval(a, b, r, r * 0.85, SHELL, (_, __, u, v) => 5.6 - (u + v) * 1.5, { ink: true }).dot(a, b - 0.25, STUFF.night, 1); }
}
export function starfish(p: Paint, x: number, y: number, r: number, stuff: Stuff = STUFF.red): void {
  const pts: number[] = [];
  for (let k = 0; k < 10; k++) { const a = (k / 10) * 6.2832 - 1.3; const q = k % 2 ? r * 0.36 : r; pts.push(x + Math.cos(a) * q * 1.25, y + Math.sin(a) * q * 0.72); }
  p.fill(pts, stuff, (_, __, u, v) => 5.6 - (u + v), { ink: true, edge: 1, grain: (a, b) => ((a + b) % 3 === 0 ? 0.9 : 0) });
}
/** A boat that ought to be floating, leaning over in the mud: so many units long, lower at the stern. */
export function stranded(p: Paint, x: number, y: number, s: number, paint: Stuff, lean = 1): void {
  const at = (pts: number[]) => pts.map((v, i) => (i % 2 ? y + v * s : x + v * s * lean));
  p.shadow(x, y + 8 * s, 24 * s, 2.6 * s, 2);
  p.line(at([2, -4, 7, -24]), PITCH, 4, Math.max(1, Math.round(2 * s))).line(at([7, -24, 22, -3]), IRON, 4).line(at([7, -24, -20, -5]), IRON, 4);
  p.fill(at([-4, -5, -2, -12, 8, -11, 9, -3]), WHITEWASH, (_, __, u) => 4.8 - u * 2, { ink: true }).box(x + (lean > 0 ? 0 : -6 * s), y - 9.6 * s, 2.2 * s, 2.4 * s, STUFF.night, 1);
  p.fill(at([-25, -7, -12, -4, 8, -2, 23, -5, 19, 5, 8, 9, -12, 7, -20, 1]), paint, (_, b, u, v) => 5 - u * 1.4 - v * 2 + (b % Math.max(3, Math.round(5 * s)) === 0 ? -1 : 0), { ink: true, edge: 1.1 }).line(at([-25, -7, -12, -4, 8, -2, 23, -5]), WHITEWASH, 6, Math.max(1, Math.round(2 * s)));
}
/** Rings round a dark thing, for water and for lamps. */
export const ripple = (l: Live, x: number, y: number, r: number, color: string, a: number, flat = 0.3): void => { const n = Math.round(r * 7); for (let i = 0; i < n; i++) { const q = (i / n) * 6.2832; l.dot(x + Math.cos(q) * r, y + Math.sin(q) * r * flat, color, a); } };
