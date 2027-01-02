/** Places that are only seen once an evening at the Abbey has ended some other way. All of them are 320 by 136. */
import { heads } from '../../../../../cast/heads.ts';
import { GROWN } from '../../../roto/cast.ts';
import type { Look } from '../../../roto/figure.ts';
import { type Paint, S, chance, cloud } from '../../paint.ts';
import { drift } from '../../live.ts';
import type { Art } from '../art.ts';
import { dark as nothing } from '../endings.ts';
import { person } from '../lowtide/people.ts';
import { abbey, corona, crag, mask, moth, veil } from './abbey.ts';
import { type Arch, BRONZE, FLAG, INK, LEAD, MOSS, NIGHTSEA, OAK, OUT, PANES, STONE, VELLUM, WAX, archway, candle, flags, flicker, glitter, leaded, moonOn, motes, opening, passage, pier, silverSea, vesperSky, wall } from './stone.ts';

export const dark = nothing;
const plain = { tint: '#ffffff', rim: '#ffffff', from: 1 };

// ---- The ridge, from where you can see all of it ----

const SHORE = 88;
function bare(p: Paint, x: number, y: number, s: number, d: number, seed: number): void {
  const grow = (a: number, b: number, q: number, long: number, wide: number, n: number): void => {
    const [c, e] = [a + Math.cos(q) * long, b + Math.sin(q) * long];
    p.line([a, b, (a + c) / 2 + Math.sin(q) * long * 0.1, (b + e) / 2, c, e], INK, 0, wide + 2, { soft: true }).line([a, b, (a + c) / 2 + Math.sin(q) * long * 0.1, (b + e) / 2, c, e], OAK, 1.8 + n * 0.4, wide, { soft: true });
    if (n <= 0) return;
    for (let i = 0; i < (n > 2 ? 3 : 2); i++) grow(a + (c - a) * (0.55 + i * 0.22), b + (e - b) * (0.55 + i * 0.22), q + (i % 2 ? 0.62 : -0.56) * (0.7 + chance(i + n * 7, 1, seed) * 0.7), long * (0.58 + chance(i + n * 5, 2, seed) * 0.16), Math.max(1, wide * 0.56), n - 1);
  };
  grow(x, y, -1.5708 + d * 0.14, 30 * s, 7 * s, 4);
}
function ridge(p: Paint): void {
  vesperSky(p, 320, SHORE, { stars: 1.4, moon: [52, 27], seed: 51 }); moonOn(p, 52, 27, 13);
  silverSea(p, 320, SHORE, 114, { moon: 52, end: 120 });
  p.air('#d4d0f0', '#504a9c');
  crag(p, 158, SHORE + 3, 128, 13, false, 12); abbey(p, 170, SHORE + 3, 0.92, 1);
  p.box(0, 98, 320, 38, MOSS, (x, y) => { const d = y / S - 98; return 3.4 - d * 0.045 + (cloud(x / 26, y / 7, 6) - 0.5) * 2 + (cloud(x / 2.5, y / 9, 7) - 0.5) * 2 + Math.exp(-(((x / S - 60) / 80) ** 2)) * 0.8; }, { holes: (x, y) => y / S < 101 + cloud(x / 34, 2, 3) * 8 - Math.exp(-(((x / S - 125) / 70) ** 2)) * 2 });
  for (let i = 0; i < 300; i++) { const [x, y] = [chance(i, 1, 8) * 320, 108 + chance(i, 2, 8) * 28]; const h = 2 + chance(i, 3, 8) * 4; p.line([x, y, x + (chance(i, 4, 8) - 0.5) * 3, y - h], MOSS, 2.4 + chance(i, 5, 8) * 3.4, 1); }
  bare(p, 15, 124, 1, 1, 5); bare(p, 306, 122, 0.95, -1, 9);
  p.wash('#06041a', (_x, y) => 0.4 * Math.max(0, (y - 116) / 24));
}
/** How much is ash, and how much of that has let go, for each of its five moments. */
const ASHEN = [[0.5, 0], [1, 0], [1, 0.35], [1, 0.7], [1, 1]] as const;
/** When it gets here: from where the lights are, outward, along the grain of the clouds. Between 0 and 1. */
const front = (x: number, y: number): number => Math.min(0.97, Math.max(0.02, Math.hypot((x / S - 196) / 230, (y / S - 60) / 130) * 0.72 + (cloud(x / 26, y / 17, 71) - 0.5) * 0.44 + (cloud(x / 6, y / 5, 72) - 0.5) * 0.12 + 0.06));
export const ashLook: Art = {
  air: 'cloister', light: { ...OUT, tint: '#c0b8e4' },
  layers: [{ depth: 1, paint: ridge }],
  objects: {
    // Every color there is, burning down to what's left of it. Then what's left comes down.
    ashen: (p, state) => {
      const [gone, fell] = ASHEN[Math.max(0, Math.min(4, state - 1))];
      ridge(p);
      p.after(([r, g, b], x, y) => {
        const f = front(x, y);
        const k = gone - f;
        if (k < 0 && gone < 1) return k > -0.02 ? [255, 214, 120] : k > -0.045 ? [236, 110, 52] : k > -0.09 ? [r * 0.7 + 70, g * 0.5 + 16, b * 0.5] : [r, g, b];
        const n = chance(x >> 1, y >> 1, 73) * 0.55 + cloud(x / 9, y / 9, 74) * 0.45;
        if (fell && n < fell * 1.05) return n > fell * 1.05 - 0.03 && fell < 1 ? [120, 116, 118] : [9, 8, 14];
        const v = (r * 0.34 + g * 0.5 + b * 0.16) * 0.74 + 12 + (chance(x, y, 75) - 0.5) * 22 - (cloud(x / 3, y / 3, 76) > 0.66 ? 14 : 0);
        return gone < 1 && k < 0.05 ? [v * 1.3 + 26, v * 0.9, v * 0.75] : [v * 1.02, v * 0.99, v];
      });
    },
  },
  live: (l, t, states) => {
    const s = states.ashen ?? 0;
    if (!s) { glitter(l, t, 0, 158, SHORE + 2, 103, 24, 52); for (let i = 0; i < 5; i++) l.glow(218 + i * 11.4, 72, 5, '#ffb050', 0.1 + 0.16 * drift(t * 1.5, i)); return; }
    // It comes down the way snow does, and isn't.
    const n = [30, 70, 130, 150, 60][Math.min(4, s - 1)];
    for (let i = 0; i < n; i++) {
      const u = (t * (0.06 + chance(i, 1, 77) * 0.08) + chance(i, 2, 77)) % 1;
      const x = chance(i, 3, 77) * 330 + Math.sin(u * 8 + i) * 6;
      const hot = s < 3 && i % 5 === 0;
      l.dot(x, hot ? 130 - u * 130 : u * 138, hot ? '#ffa04c' : ['#9c989c', '#c8c4c4', '#6c686e'][i % 3], hot ? 1 - u : 0.9, i % 4 ? 2 : 3);
    }
  },
};

// ---- Glass ----

/** Five windows, and somebody in each. The middle one is warm yet. */
function windows(p: Paint): void {
  p.air('#dcd4ec', '#4c4690');
  wall(p, 0, 0, 320, 136, STONE, { mid: 2.6, seed: 41, damp: 0.5 });
  const robes = [PANES[1], PANES[2], PANES[5], PANES[3], PANES[6]];
  const back = [PANES[1], PANES[6], ['#101a40', '#1a2858', '#284078', '#3c5c94', '#587cac', '#88a8c8', '#c0d8e4'], PANES[6]];
  for (let k = 0; k < 5; k++) {
    const x = 40 + k * 60;
    const you = k === 2;
    const a: Arch = { x, base: 122, half: 22.5, spring: 34, rise: 30 };
    archway(p, a, 5.4, STONE, { mid: you ? 4.9 : 4, steps: 3, seed: 20 + k, stones: 7 });
    const pane = opening(a);
    leaded(p, pane, (i, j) => back[Math.floor(chance(i, j, 30 + k) * 4)], { size: 7, mid: 2.5, seed: k + 3 });
    for (let i = 0; i < 7; i++) p.box(x - 22 + i * 6.3, 117, 6, 4.6, PANES[(i + k) % 7], 4.6, { ink: true, glows: true });
    const robe = robes[k];
    const at = (q: number[]) => q.map((v, i) => (i % 2 ? v : x + v));
    // A halo, which is only where the light was behind their heads at the time.
    p.oval(x, 42, 12.6, 12.6, PANES[3], (q, r) => 5.2 + (Math.abs(((Math.atan2(r / S - 42, q / S - x) / 6.2832 + 1) * 12) % 1 - 0.5) < 0.06 ? -3.6 : 0) + (you ? 1 : 0), { ink: true, glows: true });
    p.oval(x, 42, 8.8, 9.4, k % 2 ? OAK : ['#1c1024', '#3c2030', '#5c343c', '#84504c', '#b07860', '#d4a47c'], 2.2 + k * 0.3, { glows: true, ink: true });
    const shape = at([-5, 51, 5, 51, 11.6, 56, 14, 72, 13.4, 90, 17, 114, -17, 114, -13.4, 90, -14, 72, -11.6, 56]);
    p.fill(shape, robe, (q, r, u, v) => {
      const e = (q / S - x) / 15;
      const lead = Math.abs(e - Math.sin(v * 5 + k) * 0.1) < 0.02 || (v > 0.55 && Math.abs(Math.abs(e) - 0.42 - (v - 0.55) * 0.3) < 0.022) || Math.abs(v - 0.55 - Math.abs(e) * 0.1) < 0.008 || (v < 0.55 && Math.abs(Math.abs(e) - 0.56 + v * 0.1) < 0.022);
      return lead ? 0 : (you ? 5.2 : 4.3) - Math.abs(u - 0.4) * 2.6 + Math.sin(u * 22 + v * 3) * 0.9 + (cloud(q / 9, r / 9, k) - 0.5) * 1.4;
    }, { soft: true, ink: true, edge: 1, glows: true });
    p.fill(at([-16.4, 109, 16.4, 109, 17, 114, -17, 114]), PANES[3], (q) => 5.4 + (q % 8 < 4 ? 0.8 : -0.8), { ink: true, glows: true });
    p.oval(x, 43, 6.2, 7.6, ['#4c3c54', '#7c6478', '#ac909c', '#d4bcb8', '#f0e0cc', '#fff6e4', '#ffffff'], (_, __, u, v) => (you ? 5 : 4.4) - Math.abs(u - 0.4) * 2.2 - v * 0.7, { ink: true, glows: true });
    for (const d of [-2.6, 2.6]) p.line([x + d - 1.5, 42.5, x + d, 43.2, x + d + 1.5, 42.5], INK, 0, 1, { glows: true }).line([x + d - 1.6, 39.6, x + d, 38.8, x + d + 1.6, 39.6], INK, 1, 1, { glows: true });
    p.line([x, 41, x + 0.8, 45.4, x - 0.6, 45.6], OAK, 3, 1, { glows: true }).line([x - 1.5, 47.6, x + 1.5, 47.6], ['#802c3c', '#b04850'], 1, 1, { glows: true });
    // Hands together. Three of them had lanterns.
    for (const d of [-1, 1]) p.fill(at([d * 0.3, 75, d * 4.4, 73.4, d * 11, 69, d * 11.6, 77, d * 4.4, 80.6, d * 0.3, 80]), robe, d < 0 ? 5.6 : 4, { ink: true, glows: true }).oval(x + d * 1.6, 77, 2.2, 3, WAX, 5, { ink: true, glows: true });
    p.line(opening(a, 0.4), LEAD, 0, 2);
    p.lamp(x, 70, 44, robe[4], you ? 0.5 : 0.3, 1.2, 1.2);
  }
  p.box(6, 122, 308, 5, STONE, (_, __, ___, v) => 6.2 - v * 3, { ink: true, edge: 1.2 }).box(0, 127, 320, 9, STONE, 2);
  p.wash('#05030f', (x, y) => 0.45 * Math.max(0, 1 - Math.min(x, 320 - x) / 40) + 0.3 * Math.max(0, (y - 124) / 12));
}
const window: Art = {
  air: 'sanctum', light: plain, layers: [{ depth: 1, paint: windows }],
  live: (l, t) => {
    // The sun goes by on the other side of it, or something does.
    const u = (t * 0.05) % 1;
    l.beam(-60 + u * 440, 0, -30 + u * 440, 0, -80 + u * 440, 136, -120 + u * 440, 136, '#fff0d0', 0.09);
    l.glow(160, 60, 34, '#ff9070', 0.1 + 0.08 * Math.sin(t * 1.3));
    // Once in a while, one of them blinks.
    const n = Math.floor(t / 5); const k = Math.floor(chance(n, 1, 6) * 5); const q = t % 5;
    if (q > 2 && q < 2.9) for (const d of [-2.6, 2.6]) l.box(40 + k * 60 + d - 1.5, 41.5, 3, 1.5, '#fffaf0').box(40 + k * 60 + d - 0.5, 41.5, 1, 1.5, '#1c1030');
    motes(l, t, 20, 30, 280, 90, 16, '#ffe8c8', 0.5);
  },
};
export const [paneStage, glassStage] = [window, window];

// ---- Out to sea, with everybody aboard ----

export const seaStage: Art = {
  air: 'belfry', light: plain,
  layers: [{ depth: 1, paint: (p) => {
    vesperSky(p, 320, 86, { stars: 1.6, moon: [64, 33], seed: 61 }); moonOn(p, 64, 33, 16);
    silverSea(p, 320, 86, 136, { moon: 64, end: 140, lit: 1.2 });
    p.air('#d8d4f4', '#504aa0');
    // Its shadow on the water, and then the thing itself, which has let go.
    p.oval(224, 112, 66, 7, NIGHTSEA, (x, y) => 0.8 + (cloud(x / 24, y / 1.6, 5) > 0.6 ? 1.6 : 0), { glows: true, holes: (x, y) => cloud(x / 18, y / 1.5, 6) < 0.24 });
    crag(p, 162, 78, 124, 19, true, 14); abbey(p, 173, 78, 0.84, 1);
    for (let i = 0; i < 9; i++) { const x = 180 + i * 10.4; for (let k = 0; k < 8; k++) p.box(x + Math.sin(k * 1.7 + i) * 2.4, 111 + k * 3.1, 3.4 + chance(i, k, 7) * 3, 1, BRONZE, 6.4 - k * 0.4, { glows: true }); }
    // What's still coming off the bottom.
    for (let i = 0; i < 12; i++) p.ball(184 + chance(i, 1, 9) * 84, 97 + chance(i, 2, 9) * 9, 0.8 + chance(i, 3, 9) * 1.4, 0.8 + chance(i, 4, 9), STONE, { ink: true });
  } }],
  live: (l, t) => {
    glitter(l, t, 0, 320, 88, 134, 46, 64);
    for (let i = 0; i < 6; i++) l.glow(216 + i * 10.4, 61, 5, '#ffb050', 0.1 + 0.18 * drift(t * 1.5, i));
    for (let i = 0; i < 6; i++) { const u = (t * 0.45 + chance(i, 1, 6)) % 1; const x = 180 + chance(i, 2, 6) * 90; l.box(x, 97 + u * u * 16, 0.5, 2, '#a8c8e8', 0.8 * (1 - u)); if (u > 0.9) l.box(x - 2, 113, 5, 0.5, '#d8ecf4', 0.7); }
    // A bell, for whoever it passes.
    const b = (t % 4) / 1.6; if (b < 1) for (let i = 0; i < 30; i++) { const a = (i / 30) * 6.2832; l.dot(180.5 + Math.cos(a) * b * 40, 37 + Math.sin(a) * b * 24, '#ffe0a0', (1 - b) * 0.7); }
  },
};

// ---- Gloves ----

const COWL = ['#06071c', '#0c1032', '#151c50', '#202c72', '#304294', '#4c64b4', '#84a0d4', '#dce8f4'];
export const oathStage: Art = {
  air: 'nave', light: plain,
  layers: [{ depth: 1, paint: (p) => {
    p.air('#f0dcd8', '#4c4288');
    wall(p, 0, 0, 320, 110, STONE, { mid: 2.9, seed: 57, damp: 0.5 });
    archway(p, { x: 160, base: 110, half: 76, spring: 50, rise: 52 }, 7, STONE, { mid: 3.6, steps: 3, seed: 9 });
    const door: Arch = { x: 262, base: 112, half: 16, spring: 66, rise: 24 };
    passage(p, door, { far: '#5a4cb4', lit: 1.3 }); archway(p, door, 5.4, STONE, { mid: 4, steps: 2, seed: 4 });
    flags(p, 320, 110, FLAG, { mid: 3.2, seed: 33, shine: 1.2, to: 160 });
    for (const x of [22, 298]) pier(p, x, 30, 112, 15, STONE, { mid: 3.5, seed: x });
    // Whoever it was, going out by the far door, with nothing in either hand.
    person(p, { ...GROWN.keeper.look, wear: 'scribe' }, 262, 113, { yaw: 2.95, clip: 'waitOld', light: { tint: '#9c90d0', shade: '#3c3478', rim: '#c8bcff', from: 1 } });
    // You, in the color of the hour.
    const robe = [160, 15, 172, 19, 180, 31, 183, 46, 200, 56, 212, 76, 219, 112, 222, 136, 98, 136, 101, 112, 108, 76, 120, 56, 137, 46, 140, 31, 148, 19];
    p.fill(robe, COWL, (x, y, u, v) => { const e = (x / S - 160) / (20 + v * 40); return 4.1 - Math.abs(u - 0.42) * 2 + Math.sin(e * 13 + Math.sin(v * 4) * 1.4) * 1.3 * Math.min(1, v * 1.6) + (cloud(x / 14, y / 20, 5) - 0.5) * 1.2; }, { soft: true, ink: true, edge: 1.2 });
    p.fill([160, 21, 169, 25, 173, 36, 170, 47, 160, 53, 150, 47, 147, 36, 151, 25], COWL, 5.4, { soft: true, ink: true }).fill([160, 24, 167, 28, 170, 37, 167, 46, 160, 50, 153, 46, 150, 37, 153, 28], INK, (_, __, ___, v) => 0.3 + v * 0.9, { soft: true });
    for (const d of [-1, 1]) p.box(160 + d * 4.4 - 1.25, 36, 2.5, 1, BRONZE, 6, { glows: true });
    for (const d of [-1, 1]) p.line([160 + d * 15, 47, 160 + d * 8, 55, 160, 61], BRONZE, 2, 4, { soft: true }).line([160 + d * 15, 46.6, 160 + d * 8, 54.6, 160, 60.6], BRONZE, 5.8, 2, { soft: true }); for (let i = 0; i < 6; i++) p.oval(160, 65 + i * 5, 1.5, 1.5, BRONZE, 6, { ink: true });
    // The lectern, the book, and two gloves, put down at last.
    p.fill([150, 104, 170, 104, 167, 124, 176, 136, 144, 136, 153, 124], OAK, (x, _, u) => 5 - u * 2 + Math.sin(x / 2.2) * 0.5, { ink: true, edge: 1.2 });
    p.fill([112, 88, 208, 88, 216, 104, 104, 104], OAK, (x, y, u, v) => 5.6 - v * 1.2 - u * 0.8 + (cloud(x / 30, y / 2, 6) - 0.5) * 1.8, { ink: true, edge: 1.2 }).box(103, 104, 114, 4, OAK, (_, __, u, v) => 5 - v * 2.4 - u, { ink: true, edge: 1.2 });
    for (const d of [-1, 1]) p.fill([160, 90, 160 + d * 12, 88.4, 160 + d * 29, 89.6, 160 + d * 32, 101.4, 160 + d * 13, 100.4, 160, 102.4], VELLUM, (x, y, u) => 5.6 - (d > 0 ? 1 - u : u) * 1.1 + (y % 5 === 0 && Math.abs(x / S - 160) > 4 && Math.abs(x / S - 160) < 27 && chance(x >> 3, y, 4) > 0.24 ? -2.4 : 0), { soft: true, ink: true, edge: 1 });
    for (const [x, d] of [[141, 1], [180, -1]] as const) {
      for (const [k, h, w] of [[-5.4, 7, 2.8], [-2, 10, 3], [1.6, 10.4, 3], [5, 8, 2.8]]) p.line([x + k, 96, x + k * 1.25, 96 - h], WAX, 1, w * S + 2, { soft: true }).line([x + k, 96, x + k * 1.25, 96 - h], WAX, 4.8 - k * d * 0.1, w * S, { soft: true }).line([x + k - 0.6, 95, x + k * 1.25 - 0.6, 96.4 - h], WAX, 6.2, 1, { soft: true });
      p.line([x + d * 6, 99, x + d * 11, 93.6], WAX, 1, 8, { soft: true }).line([x + d * 6, 99, x + d * 11, 93.6], WAX, 4.6, 6, { soft: true });
      p.fill([x - 7, 94, x + 7, 94, x + 7.6, 102, x + 5.6, 107, x - 5.6, 107, x - 7.6, 102], WAX, (_, __, u, v) => 5.6 - u * 1.4 - v * 1.2, { soft: true, ink: true, edge: 1 }).box(x - 6.4, 104, 12.8, 3.4, BRONZE, (_, __, u) => 5.8 - u * 2, { ink: true });
    }
    for (const [x, h] of [[110, 17], [118, 9], [209, 12]] as const) candle(p, x, 92 + (x === 118 ? 4 : 0), h, 4, { power: 0.8 });
    p.lamp(160, 84, 86, '#ff9c48', 0.5, 0.9, 1.4);
    p.wash('#05030f', (x, y) => 0.6 * Math.max(0, 1 - Math.min(x, 320 - x) / 70) + 0.4 * Math.max(0, (18 - y) / 24));
  } }],
  live: (l, t) => {
    for (const [x, y] of [[110, 74.4], [118, 86.4], [209, 79.4]]) flicker(l, t, x, y, 1);
    if (t % 6 < 0.16) for (const d of [-1, 1]) l.box(160 + d * 4.4 - 1.5, 35.5, 3, 2, '#05040e');
    l.glow(160, 90, 50, '#ffa050', 0.08 + 0.07 * drift(t * 3, 4)); motes(l, t, 90, 20, 140, 80, 14, '#ffd8a0', 0.6);
  },
};

// ---- Velvet ----

export const mothStage: Art = {
  air: 'sanctum', light: plain,
  layers: [{ depth: 1, paint: (p) => {
    p.box(0, 0, 320, 136, INK, (x, y) => 1.4 - Math.hypot(x / S - 160, y / S - 70) / 110 + (cloud(x / 40, y / 30, 3) - 0.5) * 1.4);
    moth(p, 160, 64, 0.98);
    // The last one.
    p.line([156, 116, 156, 112, 160, 110, 164, 112, 164, 116], BRONZE, 5, 2, { soft: true }).box(153, 116, 14, 2, BRONZE, 5.6, { ink: true }).box(154, 118, 12, 11, ['#8c4030', '#e08c3c', '#ffd070', '#fff4c4', '#ffffff'], (_, __, u, v) => 4.4 - Math.hypot(u - 0.5, v - 0.5) * 3.4, { ink: true, glows: true }).box(159.5, 118, 1, 11, BRONZE, 3).box(153, 129, 14, 2.4, BRONZE, 4.6, { ink: true });
    p.lamp(160, 122, 76, '#ffb050', 0.8, 1, 1.8);
    p.wash('#04020c', (x, y) => 0.55 * Math.max(0, 1 - Math.min(x, 320 - x) / 46) + 0.4 * Math.max(0, (12 - y) / 16));
  } }],
  live: (l, t) => {
    flicker(l, t, 160, 127.6, 1.1); l.glow(160, 122, 40, '#ffb050', 0.22 + 0.12 * drift(t * 4, 3));
    // The wings have a tide in them.
    const a = Math.sin(t * 0.7); for (const d of [-1, 1]) l.glow(160 + d * (80 + a * 20), 52 + a * 6, 46, '#8040d0', 0.13 + 0.07 * a);
    for (let i = 0; i < 44; i++) { const u = (t * (0.05 + chance(i, 1, 8) * 0.07) + chance(i, 2, 8)) % 1; l.dot(chance(i, 3, 8) * 320 + Math.sin(u * 9 + i) * 8, u * 136, ['#c0a0e8', '#f0d8a0', '#8058b8'][i % 3], Math.sin(u * 3.14) * 0.9, i % 5 ? 1 : 2); }
  },
};

// ---- The fourth note ----

const CHOIR = [[56, 58, 1, 0], [118, 42, 0.95, 1.6], [264, 58, 1, 3.1], [196, 64, 1.18, 4.4]] as const;
export const choirStage: Art = {
  air: 'sanctum', light: plain,
  layers: [{ depth: 1, paint: (p) => {
    p.air('#b8b4e0', '#302c70');
    wall(p, 0, 0, 320, 120, STONE, { mid: 2.1, seed: 71, damp: 0.6 });
    for (const x of [-20, 76, 160, 244, 340]) archway(p, { x, base: 120, half: 36, spring: 46, rise: 40 }, 6, STONE, { mid: 2.9, steps: 3, seed: 7 });
    flags(p, 320, 116, FLAG, { mid: 2, seed: 44, shine: 1, to: 160 });
    for (const [x, y, s] of CHOIR) { p.oval(x, 129, 20 * s, 2.6, INK, 0.4, { holes: (a, b) => ((a + b) & 1) === 0 }); p.lamp(x, y, 46, x === 196 ? '#ff9070' : '#a8c8f8', 0.5, 1, 1.4); }
    p.wash('#04030e', (x, y) => 0.5 * Math.max(0, 1 - Math.min(x, 320 - x) / 60) + 0.35 * Math.max(0, (y - 104) / 32));
  } }],
  live: (l, t) => {
    for (const [i, [x, y, s, seed]] of CHOIR.entries()) {
      const bob = Math.round(Math.sin(t * 0.7 + seed) * 4) / 2;
      const sway = Math.round(Math.sin(t * 0.5 + seed) * 2);
      // The new one is a little late, still.
      const n = Math.round((0.55 + 0.45 * Math.sin(t * 0.9 - (i === 3 ? 0.9 : 0))) * 4);
      const long = Math.round(128 - y);
      l.put(`ch long veil ${i} ${sway}`, -36, 0, 72, 96, (p) => veil(p, 0, 6, s, long - 8, sway), { dx: x, dy: y + bob });
      l.put(`ch stage mask ${i} ${n}`, -20, -27, 40, 54, (p) => { mask(p, 0, 0, s, 0.3 + n / 5, i === 3); p.lamp(-8, -14, 30, i === 3 ? '#ffc0a0' : '#d8ecff', 0.3); }, { dx: x, dy: y + bob });
      for (let k = 0; k < 2; k++) { const u = (t * 0.28 + k / 2 + i * 0.13) % 1; for (let j = 0; j < 34; j++) { const a = (j / 34) * 6.2832; l.dot(x + Math.cos(a) * u * 46, y + 13 * s + bob + Math.sin(a) * u * 30, i === 3 ? '#ffb098' : '#a8c8f8', (1 - u) * 0.5); } }
    }
    motes(l, t, 20, 10, 280, 110, 18, '#c8dcff', 0.5, -1);
  },
};

// ---- From the inside ----

const PANE = [160, 67, 58] as const;
const friend = (id: string, skin: string, hair: string, wear: string): Look => ({ head: heads.find((h) => h.id === id)!, skin, hair, wear });
function lantern(p: Paint, x: number, y: number): void {
  p.line([x - 3, y - 7, x - 3, y - 10, x, y - 12, x + 3, y - 10, x + 3, y - 7], BRONZE, 5, 2, { soft: true }).box(x - 5, y - 7, 10, 1.6, BRONZE, 5.6, { ink: true }).box(x - 4.4, y - 5.4, 8.8, 10.4, ['#8c4030', '#e08c3c', '#ffd070', '#fff4c4', '#ffffff'], (_, __, u, v) => 4.6 - Math.hypot(u - 0.5, v - 0.5) * 3, { ink: true, glows: true }).box(x - 5, y + 5, 10, 1.8, BRONZE, 4.6, { ink: true });
  p.lamp(x, y, 44, '#ffb860', 0.9, 1, 1.8);
}
/** A hand, flat against glass. Only where it touches. */
function palm(p: Paint, x: number, y: number, much: number): void {
  const how = { glows: true, holes: (a: number, b: number) => chance(a, b, 31) > much * 0.8 };
  const skin = ['#8c94b4', '#a8b4cc', '#c8d4e0', '#e4ecf0'];
  p.oval(x - 0.4, y + 1.6, 4, 3.6, skin, 2.2, how).oval(x + 5.2, y - 0.4, 1.1, 2, skin, 2, how);
  for (const [dx, dy, tall] of [[-3.8, -5, 1.8], [-1.5, -6.6, 2.1], [1, -6.9, 2.1], [3.2, -5.6, 1.9]]) p.oval(x + dx, y + dy, 0.95, tall, skin, 2.6, how).oval(x + dx * 1.2, y + dy - tall * 2, 0.95, 1.2, skin, 3, how);
}
export const ecStage: Art = {
  air: 'sanctum', light: plain,
  layers: [{ depth: 1, paint: (p) => {
    const [x, y, r] = PANE;
    p.air('#f0dcd4', '#4c4084');
    wall(p, 88, 0, 144, 112, STONE, { mid: 3.2, seed: 81, damp: 0.4 }); archway(p, { x: 160, base: 112, half: 30, spring: 40, rise: 30 }, 5, STONE, { mid: 3.8, steps: 2, seed: 6 }); flags(p, 320, 110, FLAG, { mid: 3.4, seed: 5, shine: 1, to: 160 });
    const warm = { tint: '#ffe8c8', shade: '#7c5a90', rim: '#ffe0a0', from: 1 };
    person(p, friend('cateye', 'tan', 'feathered', 'candlekeeper'), 137, 125, { yaw: 0.34, clip: 'wave', at: 8, light: warm, mood: { lookX: 0.4 } });
    person(p, friend('fixer', 'brown', 'buns', 'pilgrim'), 184, 126, { yaw: -0.34, clip: 'wave', at: 9, light: { ...warm, from: -1 }, mood: { lookX: -0.4 } });
    lantern(p, 149, 92); lantern(p, 191, 91);
    // Breath on the glass, and where a sleeve has rubbed it.
    p.oval(168, 42, 25, 12, ['#8c94b4', '#a8b4cc', '#c8d4e0', '#e4ecf0'], (a, b) => 1.4 + cloud(a / 8, b / 6, 5) * 2, { glows: true, holes: (a, b) => { const d = Math.hypot((a / S - 168) / 25, (b / S - 42) / 12); return chance(a, b, 6) < 0.34 + d * 0.66 || Math.hypot((a / S - 176 - Math.sin(b / 7) * 2) / 9, (b / S - 42) / 5) < 1; } });
    // The ring of silver fire. Outside of it, nothing at all, and the other people who are in there.
    p.box(0, 0, 320, 136, INK, (a, b) => 0.3 + (cloud(a / 40, b / 30, 7) - 0.5) * 0.8, { glows: true, holes: (a, b) => Math.hypot(a / S - x, b / S - y) < r });
    for (let i = 0; i < 17; i++) { const [a, b, s] = [6 + i * 19.4 + chance(i, 1, 8) * 9, 92 + chance(i, 2, 8) * 16, 0.8 + chance(i, 3, 8) * 0.5]; if (Math.hypot(a - x, b + 20 - y) < r + 9) continue; p.fill([a - 2.6 * s, b - 3 * s, a, b - 5 * s, a + 2.6 * s, b - 3 * s, a + 2.2 * s, b + 2 * s, a + 6 * s, b + 6 * s, a + 7.4 * s, 136, a - 7.4 * s, 136, a - 6 * s, b + 6 * s, a - 2.2 * s, b + 2 * s], ['#0c0a24', '#14113a', '#1e1a52', '#2c276c', '#403a88', '#5c58a4'], (_, c, u) => 3.6 - ((c / S - b) / 40) * 2.6 - Math.abs(u - (a < x ? 0.8 : 0.2)) * 1.6, { soft: true, glows: true }); }
    corona(p, x, y, r, 17, 3);
  } }],
  live: (l, t) => {
    const [x, y, r] = PANE;
    const n = Math.floor(t * 5) % 4;
    l.put(`ch ring ${n}`, x - r - 32, y - r - 32, (r + 32) * 2, (r + 32) * 2, (p) => corona(p, x, y, r, 17, n + 3));
    l.glow(x, y, r + 36, '#a898ff', 0.08 + 0.05 * drift(t * 2, 5));
    for (const [a, b] of [[149, 92], [191, 91]]) { flicker(l, t, a, b + 4, 0.9); l.glow(a, b, 24, '#ffb860', 0.18 + 0.12 * drift(t * 4, a)); }
    // It's from this side.
    const u = (t % 7) / 7; if (u <= 0.5) return;
    const k = Math.round(Math.sin((u - 0.5) * 6.2832) * 5); if (k > 0) l.put(`ch palm ${k}`, 134, 28, 26, 30, (p) => palm(p, 147, 45, k / 5));
  },
};
export const stages: Record<string, Art> = { dark, ashLook, paneStage, glassStage, seaStage, oathStage, mothStage, choirStage, ecStage };
